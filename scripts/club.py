"""Rebuild the two skinned club previews with Blender in background mode."""
from pathlib import Path
from math import sin, cos, pi, exp, atan2
import bpy
import sys
from mathutils import Vector

traveler = '--traveler' in sys.argv

base = Path(__file__).resolve().parent
out = base.parent/'public/town'
V = Vector

def material(name, rgb, texture=None, metal=False):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    nodes=m.node_tree.nodes
    shader=nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value=.38 if metal else .94
    shader.inputs['Metallic'].default_value=.62 if metal else 0
    shader.inputs['Base Color'].default_value=[(x/255)**2.2 for x in bytes.fromhex(rgb)]+[1]
    if texture:
        image=nodes.new('ShaderNodeTexImage')
        image.image=bpy.data.images.load(str(base/f'club-{texture}.jpg'))
        m.node_tree.links.new(image.outputs[0],shader.inputs['Base Color'])
    return m

def blend(a,b,t):
    t=max(0,min(1,t))
    t=t*t*(3-2*t)
    return {a:1-t,b:t}

def weights(part,p):
    x,y,z=p
    if part=='body':
        if abs(x)>(23 if z<80 else 19) and 53<z<124:
            suffix='L' if x>0 else 'R'
            if z>109:
                return blend('Chest','Arm'+suffix,(abs(x)-18)/10+(118-z)/16)
            return blend('Arm'+suffix,'Elbow'+suffix,(101-z)/14)
        if z<69:
            suffix='L' if x>0 else 'R'
            if z>51:
                return blend('Hips','Thigh'+suffix,(69-z)/12)
            return blend('Thigh'+suffix,'Shin'+suffix,(47-z)/15)
        return blend('Hips','Chest',(z-76)/25)
    if part=='coat':
        if z<70:
            return blend('Hips','Thigh'+('L' if x>0 else 'R'), min(1,abs(x)/9)*(70-z)/18)
        return blend('Hips','Chest',(z-76)/25)
    if part=='cape':
        return blend('Chest','Cape',(116-z)/48)
    if part.startswith('boot'):
        return blend('Shin'+part[-1],'Foot'+part[-1],(15-z)/9)
    return {part:1}

def rig():
    data=bpy.data.armatures.new('Club')
    obj=bpy.data.objects.new('Club',data)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active=obj
    bpy.ops.object.mode_set(mode='EDIT')
    def bone(name,x,y,z,parent=None):
        b=data.edit_bones.new(name)
        b.head=(x,y,z)
        b.tail=(x,y,z+6)
        if parent:b.parent=data.edit_bones[parent]
    bone('Hips',0,0,71)
    bone('Chest',0,0,87,'Hips')
    bone('Head',0,0,130,'Chest')
    bone('Cape',0,14,113,'Chest')
    for s,l in [(-1,'R'),(1,'L')]:
        bone('Arm'+l,s*24,0,116,'Chest')
        bone('Elbow'+l,s*30,0,94,'Arm'+l)
        bone('Thigh'+l,s*11,0,70,'Hips')
        bone('Shin'+l,s*12,-1,39,'Thigh'+l)
        bone('Foot'+l,s*13,0,9,'Shin'+l)
    bpy.ops.object.mode_set(mode='OBJECT')
    return obj

def mesh(name,points,faces):
    data=bpy.data.meshes.new(name)
    data.from_pydata(points,[],faces)
    data.update()
    obj=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(obj)
    return obj

# Rows run from hem to collar, with a single UV seam along the back.
def surface(rows,part,mat,strip=None,uv=None,closed=True,collect=False):
    n=len(rows[0])
    verts=[p for row in rows for p in row]
    faces=[]
    tex=[]
    for j in range(len(rows)-1):
        for i in range(n if closed else n-1):
            a=j*n+i
            b=j*n+(i+1)%n
            faces.append((a,b,b+n,a+n))
            for k,l in [(i,j),(i+1,j),(i+1,j+1),(i,j+1)]:
                u,v=k/(n if closed else n-1),l/(len(rows)-1)
                if uv:u,v=uv(verts[l*n+k%n],u,v)
                elif strip is not None:u,v=(strip+.025+.95*u)/4,.012+.98*v
                tex.append((u,v))
    if closed:
        faces.extend([tuple(range(n-1,-1,-1)),tuple(range(len(verts)-n,len(verts)))])
        tex.extend([tex[0]]*n+[tex[-1]]*n)
    if collect:
        start=len(core)
        core.extend(verts)
        shells.extend([tuple(i+start for i in f) for f in faces])
        return
    start=len(points)
    points.extend(verts)
    polygons.extend(tuple(i+start for i in f) for f in faces)
    slots.extend([materials.index(mat)]*len(faces))
    coords.extend(tex)
    influence.extend(weights(part,p) for p in verts)

def loft(rows,part,mat,strip=None,x=0,n=32,warp=None,**kwargs):
    def sample(row,i):
        z,w,d,y,*dx=row
        a=2*pi*(i/n-.5)
        p=V(((dx[0] if dx else x)+sin(a)*w,y-cos(a)*d,z))
        return warp(p,a) if warp else p
    surface([[sample(row,i) for i in range(n)] for row in rows],part,mat,strip,**kwargs)

def oval(x,y,z,w,d,h,part,mat,**kwargs):
    loft([(z+h*sin(t),w*cos(t),d*cos(t),y) for t in [(i-6)*.258 for i in range(13)]],part,mat,x=x,n=20,**kwargs)

def curve(path,steps=4):
    pts=[V(p) for p in path]
    for i in range(len(pts)-1):
        a,b,c,d=pts[max(0,i-1)],pts[i],pts[i+1],pts[min(i+2,len(pts)-1)]
        for k in range(steps):
            t=k/steps
            yield b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a)))
    yield pts[-1]

def stroke(path,part,mat,flat=1,n=10,collect=False):
    line=list(curve(path))
    rows=[]
    for i,p in enumerate(line):
        t=(line[min(i+1,len(line)-1)].xyz-line[max(i-1,0)].xyz).normalized()
        if not i:
            u=t.cross(V((0,1,0)) if abs(t.y)<.94 else V((1,0,0))).normalized()
        else:u=(u-t*u.dot(t)).normalized()
        v=t.cross(u)
        rows.append([p.xyz+max(.03,p.w)*(u*cos(a)+flat*v*sin(a)) for a in [j*2*pi/n for j in range(n)]])
    surface(rows,part,mat,collect=collect)

def fuse(part,mat,resolution):
    obj=mesh(part,core,shells)
    bpy.context.view_layer.objects.active=obj
    obj.select_set(True)
    obj.data.remesh_voxel_size=resolution
    bpy.ops.object.voxel_remesh()
    smooth=obj.modifiers.new('Polish','SMOOTH')
    smooth.factor=.85
    smooth.iterations=5
    bpy.ops.object.modifier_apply(modifier=smooth.name)
    dec=obj.modifiers.new('Game mesh','DECIMATE')
    dec.ratio=.21
    bpy.ops.object.modifier_apply(modifier=dec.name)
    start=len(points)
    for v in obj.data.vertices:
        points.append(v.co.copy())
        influence.append(weights(part,v.co))
    for f in obj.data.polygons:
        polygons.append(tuple(start+i for i in f.vertices))
        coords.extend([(0,0)]*len(f.vertices))
        slots.append(materials.index(mat))
    bpy.data.objects.remove(obj,do_unlink=True)
    core.clear()
    shells.clear()

def piping(points,part,r=.38,mat=None):
    stroke([(*p,r) for p in points],part,mat or gold,n=6)

def local_layers():
    # The open front of the waistcoat curves around a linen inset.
    rows=[]
    for z,w,d,opening in [(66,27,20,.59),(68,27,20,.54),(77,24,18,.34),
                          (89,22,17,.30),(101,24,18,.39),(114,27,19,.46),(122,23,17,.44)]:
        row=[]
        for i in range(49):
            a=opening+(2*pi-2*opening)*i/48
            row.append(V((w*sin(a),-d*cos(a),z-3*cos(a) if z<70 else z)))
        rows.append(row)
    surface(rows,'coat',cloth,0,closed=False)
    for edge in [0,-1]:
        stroke([(*row[edge],.74) for row in rows],'coat',gold)
    for s in (-1,1):
        stroke([(s*6,-16,88,.7),(s*9,-17,102,2),(s*14,-16,113,3.4),(s*13,-12,117,1)],'coat',dark,.64)
        for z in (98,105):
            stroke([(s*4,-17,z-2,.55),(-s*4,-17,z+2,.55)],'coat',dark)
            oval(s*13,-15, z,1.3,1,1.3,'coat',gold)
    loft([(79,24.7,18.8,0),(81,25,19,0),(86,24,19,0),(87,23.6,18.8,0)],'coat',cloth,2)
    oval(0,-19,83,5,1.5,4,'coat',gold)
    oval(0,-20.5,83,3.5,1,2.5,'coat',jewel)
    if traveler:
        def pleat(p,a):
            return p+V((0,2*cos(a*9),2*cos(a*5)+.07*p.x))
        loft([(58,32,4,31),(63,33,5,30),(80,32,6,25),(99,28,7,19),(111,26,7,16),(123,20,6,8)],'cape',cloth,0,warp=pleat,n=64)
        for h in (59,62):
            loft([(h,32.7,4.8,31),(h+1,32.9,4.9,31)],'cape',gold,warp=pleat,n=64)
        # Soft gusset, folded flap and clasp on the player's right hip.
        stroke([(-19,-17,82,2),(-11,-18,90,2.6),(2,-20,101,2.6),(16,-17,114,2.3)],'coat',dark,.65)
        loft([(61,7,3,-19),(63,10,5,-19),(77,10,5,-19),(81,8,4,-19)],'Hips',cloth,2,x=-17)
        loft([(70,7,2,-24),(73,10,2,-23),(79,10,3,-22),(82,8,2,-21)],'Hips',light,x=-17)
        oval(-17,-26,72,2,1,2,'Hips',gold)
    else:
        loft([(79,31,6,20),(81,31,6,20),(89,30,6,19),(109,26,7,15),(123,20,6,8)],'cape',cloth,0,warp=lambda p,a:p+V((0,1.6*cos(a*9),2*cos(a*5))))
    def drape(p,a):
        return p+V((0,0,7*cos(a)**4+1.25*sin(a*6)))
    loft([(106,40,22,0),(108,40,22,0),(114,39,21,0),(119,37,20,0),(124,31,17,0),(126,15,14,0)],'Chest',cloth,0,warp=drape,n=64)
    loft([(106,40.3,22.3,0),(107.2,40.3,22.3,0)],'Chest',gold,warp=drape,n=64)
    # Embroidered chevrons follow the scalloped edge, clear of the pawn pin.
    for s in (-1,1):
        def seam(a,h):
            p=V((s*(40.6-.12*h)*sin(a),-(22.7-.13*h)*cos(a),106+h))
            return drape(p,s*a)
        piping([seam(.18+i*.09,3) for i in range(16)],'Chest',.34)
        for i in range(4):
            a=.34+i*.27
            piping([seam(a-.095,3),seam(a,6.3),seam(a+.095,3)],'Chest',.4)
        # Leather keepers across the belt.
        loft([(78,1.5,1.2,-14),(81,1.8,1.6,-15),(87,1.7,1.4,-15),(88,1.3,1,-14)],'coat',dark,x=s*15)
        oval(15*s,-16.6,84,.85,.4,.85,'coat',gold)
    loft([(120,16,17,0),(124,20,19,0),(127,18,18,0),(129,19,17,0),(133,14,14,0)],'Chest',cloth,3)
    # Enamel club badge with a raised gold pawn.
    oval(0,-21,119,6.3,2,6.3,'Chest',gold)
    oval(0,-22.5,119,5.2,1.3,5.2,'Chest',jewel)
    oval(0,-23.8,120.6,1.65,.65,1.65,'Chest',gold)
    loft([(116,2.8,.55,-23.6),(117,2.6,.55,-23.7),(118.6,1,.55,-23.8),(119.6,1.55,.55,-23.8)],'Chest',gold)

def victor_layers():
    # A single fitted shoulder guard on the sword side, layered over leather.
    for i in (1,0):
        z=116-i*7
        x=-26-i*2
        loft([(z-4,11.3,12,0),(z-2,11.6,12.4,0),(z+5,10.3,11,0),
              (z+9,7,8,0),(z+10,3,4,0)],'ArmR',trousers,x=x,
              warp=lambda p,a:p+V((0,0,2*sin(a))))
        loft([(z-4,11.6,12.3,0),(z-2.7,11.8,12.6,0)],'ArmR',gold,x=x,
              warp=lambda p,a:p+V((0,0,2*sin(a))))
    oval(-27,-12.2,117,3.3,1.2,3.3,'ArmR',gold)
    oval(-27,-13.2,117,2.25,.8,2.25,'ArmR',jewel)
    # Two wind-swept scarf tails share the secondary-motion bone.
    for length in [0,14]:
        loft([(76+length,.5,.6,31,52-length),(82+length,7,2,30,47-length),
              (93+length,8,2,27,34-length),(108+length*.4,6,3,21,22-length*.6),
              (124,8,5,9,16)],'cape',cloth,1,warp=lambda p,a:p+V((0,1.2*sin(a*3),0)))
    loft([(112,12,17,0),(119,23,20,0),(122,25,21,0),(126,23,20,0),
          (128,24,21,0),(133,20,18,0)],'Chest',cloth,1,warp=lambda p,a:p+V((0,0,3*sin(a)-2*cos(a))))
    loft([(124,24,21,0),(126,24.5,21.5,0),(130,22,20,0)],'Chest',cloth,1,warp=lambda p,a:p+V((0,0,-3*sin(a))))
    oval(17,-14,123,6,4,5,'Chest',gold)
    oval(18,-17,123,4,2,3,'Chest',jewel)
    # Slung leather strap and diagonal sash over the long tunic.
    stroke([(-18,-10,80,2.8),(-4,-17,96,3),(9,-16,111,3),(18,-10,121,2.4)],'coat',dark,.55)
    for side in [-1,1]:
        stroke([(-15+side*2,-14,85,.27),(-4+side*2,-18.6,96,.3),(9+side*2,-17.5,111,.3),(13+side*2,-14,116,.2)],'coat',gold)
    for z in (96,101):
        oval(z-100,-19,z,1.3,1,1.3,'coat',gold)
    loft([(74,23,18,0),(76,23,18,0),(81,23,17,0),(84,22,17,0),(86,22,16,0)],'coat',cloth,1,warp=lambda p,a:p+V((0,0,5*sin(a))))
    loft([(78,23.5,18.5,0),(81,23.5,18.5,0)],'coat',dark,warp=lambda p,a:p+V((0,0,-4*sin(a))))
    oval(13,-15,80,4,2,4,'coat',gold)
    # Enamel rook on the belt, echoing the Local's pawn.
    oval(13,-16.8,80,3,.8,3,'coat',dark)
    loft([(78,1.9,.4,-17.6),(79,1.4,.4,-17.6),(81,1.2,.4,-17.6),(82,1.8,.4,-17.6)],'coat',gold,x=13,n=12)
    for sign in (-1,1):
        piping([(13+sign*1.3,-17.6,81),(13+sign*1.3,-17.6,82.6)],'coat',.46)

def build():
    # A single welded base from neck to ankles, including the shoulder girdle and hands.
    loft([(63,15,10,0),(70,20,13,0),(85,17,11,0),(108,21,14,0),(118,25,12,0),(124,16,10,0),(128,9,9,0),(139,8,8,0)],'body',skin,collect=True)
    for s,l in [(-1,'R'),(1,'L')]:
        loft([(11,5,5,0,13*s),(30,7,7,0,12*s),(40,7,7,-1,12*s),(62,10,10,0,10*s),(75,9,10,0,9*s)],'body',skin,collect=True)
        loft([(69,4,5,-5,32*s),(83,6,7,-2,31*s),(97,6,7,0,30*s),(110,8,8,0,27*s),(118,9,9,0,23*s),(122,6,6,0,20*s)],'body',skin,collect=True)
        oval(32*s,-5,69,4.3,5.6,6,'body',skin,collect=True)
        stroke([(32*s,-7,72,2.2),(30*s,-10,69,2.1),(28*s,-11,66,1.6),(28*s,-10,65,.45)],'body',skin,collect=True)
        for i,tip in enumerate([60,59,60,62]):
            y=-9+2.7*i
            stroke([(33*s,y,68,1.75),(33*s,y,64,1.53),(31*s,y,tip+1,1.28),(30*s,y,tip,.42)],'body',skin,collect=True)
    fuse('body',skin,.72)
    for s,l in [(-1,'R'),(1,'L')]:
        x=13*s
        loft([(21,7,7,0,x),(33,8,9,0,x),(36,9,10,0,x),(39,8,8,-1,12*s),(44,9,10,-1,12*s),(59,9.6,10.6,0,11*s),(72,9.6,10.6,0,10*s)],'body',trousers)
        loft([(0,8,14,-4),(1,8.6,15,-4),(3,8.6,15,-4),(4,8,14,-4)],'boot'+l,dark,x=x)
        loft([(3,8.4,14.8,-4),(6,8.4,14.6,-4),(9,8,13,-3),(12,7,8,0),(14,8,9,0),(16,7,8,0),(19,7,8,0),(23,8,9,0),(29,9,10,0),(31,9,10,0)],'boot'+l,cloth,2,x=x)
        loft([(25,9,10,0),(26,10,11,0),(32,10,11,0),(33,9,10,0)],'boot'+l,cloth,2,x=x,warp=lambda p,a:p+V((0,0,1.7*sin(a+.5))))
        loft([(16,7.6,9,0),(19,8,9,0)],'boot'+l,dark,x=x)
        oval(x+7*s,-4,18,1.7,3,2,'boot'+l,gold)
        # Welt and instep stitching. Both follow the foot, not the trouser leg.
        loft([(3,8.75,15.2,-4),(3.85,8.75,15.2,-4)],'boot'+l,light,x=x)
        for j in (-1,1):
            piping([(x+4*j,-7,15),(x,-9.5,13),(x-4*j,-11,10.8)],'boot'+l,.5,dark)
            piping([(x+4*j,-8,23),(x,-9.5,21),(x-4*j,-8,19)],'boot'+l,.43,dark)
        loft([(29,10.3,11.3,0),(30,10.35,11.35,0)],'boot'+l,dark,x=x,warp=lambda p,a:p+V((0,0,1.7*sin(a+.5))))
        # Puffed fabric, rolled cuff and wrist guard follow the same weights as the skin.
        loft([(92,7,8,0,30*s),(96,9,9,0,30*s),(99,8,9,0,29*s),(104,10,11,0,28*s),(114,9,10,0,25*s),(119,9,9,0,23*s),(123,6,7,0,21*s),(124,3,3,0,20*s)],'body',cloth,2 if rival else 3)
        loft([(91,7.6,8,0),(94,8.6,9,0),(96,8.5,9,0)],'body',cloth,2,x=s*30)
        loft([(73,5.6,6,-4),(77,6,7,-3),(85,7,8,-2),(88,7,8,-1)],'Elbow'+l,cloth,2,x=s*31)
        loft([(84,7.3,8.2,-2),(86,7.3,8.2,-2)],'Elbow'+l,gold,x=s*31)
        loft([(75,6.3,7,-3.7),(77,6.5,7.4,-3.4)],'Elbow'+l,dark,x=31*s)
        for j in (-1,1):
            piping([(31*s+j*3,-10,83),(31*s,-11,80),(31*s-j*3,-10,77)],'Elbow'+l,.42,dark)
    def folds(p,a):
        f=1+.038*cos(9*a+.045*p.z)
        return V((p.x*f,p.y*f,p.z+max(0,81-p.z)*(.09*cos(5*a)+.18*cos(a))))
    hem=53 if rival else 60
    def hemline(p,a):
        p=folds(p,a)
        if rival:p.z+=max(0,76-p.z)*.29*sin(a-.3)
        return p
    loft([(hem,26,19,0),(hem+2,26,19,0),(66,24,17,0),(82,20,15,0),(93,20,14,0),(111,24,16,0),(119,25,14,0),(124,17,12,0),(126,11,10,0)],'coat',cloth,1 if rival else 3,warp=hemline)
    if rival:
        loft([(hem+1,26.3,19.3,0),(hem+2,26.3,19.3,0)],'coat',gold,warp=hemline)
        loft([(hem+3,26,19,0),(hem+5,25.8,18.8,0)],'coat',trousers,warp=hemline)
        victor_layers()
    else:local_layers()
    # Front projection keeps the eyes painted flush with the cheek contour.
    def face_uv(p,u,v):
        a=atan2(p.x,-p.y)
        # Offset only the brow and mouth corners, leaving the painted irises intact.
        x,z=p.x,p.z
        smile=exp(-((z-138)/3.4)**2)*exp(-((abs(x)-6)/5)**2)
        brow=exp(-((z-158)/3.2)**2)
        z-=smile*(1.7*sin(x*.2) if rival else 1.05)
        z-=brow*(1.9*exp(-((x-10)/7)**2) if rival else .7)
        return (.5*int(rival)+.25+.49*max(-.49,min(.49,a/2.35)),max(.01,min(.99,.5+(z-149)/43)))
    def features(p,a):
        if cos(a)>.55:
            p.y-=1.5*exp(-((p.z-145)/3)**2-(p.x/2.8)**2)
        return p
    head=[(130,3,4,-8),(132,10,11,-6),(136,16,16,-3),(142,21,19,-1),(149,23,20,0),(158,23,20,1),(168,21,19,2),(175,14,13,3),(178,2,2,3)]
    loft([tuple(p) for p in curve(head)],'Head',face,n=64,uv=face_uv,warp=features)
    for s in [-1,1]:
        oval(22*s,0,146,4,3.4,6,'Head',skin)
        oval(23*s,-2.6,146,2,1,3.5,'Head',blush)
        oval(24*s,-2,141,1.5,1.5,2,'Head',gold)
    # Fuse sweeping locks into the sculpted cap. Lower hairline at the nape.
    loft([(144,24,22,2),(150,25,23,2),(164,26,24,2),(176,22,20,2),(183,12,12,2),(185,2,2,2)],'Head',hair,warp=lambda p,a:p+V((0,0,max(0,169-p.z)*(.85*cos(a)+.15))),collect=True)
    for i in range(16):
        a=2*pi*i/16
        x,y=sin(a),-cos(a)
        if -y>.6:continue
        end=141+8*cos(a)+4*sin(i*12)
        path=[(10*x,10*y,179,7),(21*x,22*y+2,169,7.5),(24*x,23*y+2,155,4.5),(27*x+2*y,25*y+2,end+4,1.8),(28*x+4*y,25*y+2,end,.14)]
        stroke(path,'Head',hair,collect=True)
        for j in [-1,1]:
            stroke([(20*x,20*y+2,171,3),(25*x+j*3*y,24*y+2-j*3*x,161,2.8),
                    (27*x+j*4*y,26*y+2-j*4*x,152+j*2,1.6),
                    (29*x+(j*4+3)*y,27*y+2-j*4*x,end+6+j*3,.1)],'Head',hair,.72)
    for i in range(-3,4):
        x=i*6.2
        skew=1 if rival else -1
        drop=(5 if i==skew else 0)+abs(i)*1.2
        path=[(x*.52,9,177,6),(x*.75+5*skew,-4,182-abs(i)*1.6,7.2),(x,-15+abs(i)*1.7,176+sin(i*3.4)*3,7.4),(x-4*skew,-21+abs(i)**2*.7,169-drop*.5,4.3),(x-8*skew,-22+abs(i)**2*.66,165-drop,.15)]
        if rival:
            path=[(x*.7,8,177,5),(x-6,-6,182-abs(i)*1.5,7),(x-4,-16+abs(i)*1.5,176+sin(i*2),6.5),(x+2,-20+abs(i)**2*.6,170+i*.7,4),(x+8,-20+abs(i)**2*.63,164+i*1.45+2*sin(i*3.7),.1)]
        stroke(path,'Head',hair,.85,collect=True)
        # Narrow overlapping wisps keep their fine tips outside the voxel remesh.
        for j in [-1,1]:
            a,b,c=path[-3:]
            wave=sin(3.6*i+j)
            stroke([(a[0]+j,a[1]+1,a[2]+5,.3),
                    (a[0]+j*1.7,a[1]-5,a[2]+1,2.3),
                    ((a[0]+b[0])/2+2*j,(a[1]+b[1])/2-5.6,(a[2]+b[2])/2,1.9),
                    (b[0]+2*j,b[1]-4.1,b[2]+wave,1.18),
                    (c[0]+j*2,c[1]-1,c[2]+1.3*j+wave,.05)],'Head',hair,.58)
    for s in [-1,1]:
        stroke([(13*s,0,177,7),(22*s,-6,170,7),(23*s,-10,157,5),(21*s,-12,144,.2)],'Head',hair,collect=True)
    if rival:
        for i in range(-2,3):
            stroke([(i*6,-11,173,5),(i*7,-4,182,6),(i*8+5,5,187-abs(i)*2,4),(i*9+10,14,191-abs(i)*3,.12)],'Head',hair,collect=True)
    else:
        stroke([(-9,6,179,5),(0,1,185,5),(8,2,191,2),(15,4,188,.1)],'Head',hair,collect=True)
    fuse('Head',hair,.68)

for rival in ((False,) if traveler else (False,True)):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    points,polygons,coords,influence,slots,core,shells=[],[],[],[],[],[],[]
    tone=int(rival)
    materials=[material('Paint','ffffff','cloth'),material('Portrait','ffffff','face'),material('Warm skin','df9563' if rival else 'f9ba83'),material('Blush','b4604c'),material('Suede','422321'),material('Wool','342638' if rival else '30313c'),material('Brass','ffbd49',metal=True),material('Enamel','a22621' if rival else '1d9877'),material('Hair','28202f' if rival else '723822'),material('Locks','574056' if rival else 'b06539')]
    cloth,face,skin,blush,dark,trousers,gold,jewel,hair,light=materials
    skeleton=rig()
    build()
    actor=mesh('Victor' if rival else 'Local',points,polygons)
    for m in materials:actor.data.materials.append(m)
    for f,index in zip(actor.data.polygons,slots):
        f.material_index=index
        f.use_smooth=True
    uv=actor.data.uv_layers.new()
    for loop,xy in zip(uv.data,coords):loop.uv=xy
    groups={b.name:actor.vertex_groups.new(name=b.name) for b in skeleton.data.bones}
    for i,weights_by_name in enumerate(influence):
        for key,w in weights_by_name.items():
            if w>0:groups[key].add([i],w,'REPLACE')
    actor.parent=skeleton
    actor.modifiers.new('Skin','ARMATURE').object=skeleton
    tint=actor.data.color_attributes.new(name='Color',type='BYTE_COLOR',domain='POINT')
    for f in actor.data.polygons:
        for i in f.vertices:
            x,y,z=points[i]
            if materials[f.material_index]==hair:
                a=atan2(x,-y)
                v=.79+.09*sin(17*a+z*.13)+.21*exp(-((z-175+sin(4*a)*2)/6)**2)
                tint.data[i].color_srgb=(v,v*.96,v*.95,1)
            elif materials[f.material_index]==skin and z<70 and abs(x)<23:
                tint.data[i].color_srgb=(.18,.18,.25,1)
            elif materials[f.material_index]==cloth:
                # Soft folds below the collar, belt and gauntlets.
                shade=1-.22*exp(-((z-107)/5)**2)-.17*exp(-((z-77)/4)**2)
                tint.data[i].color_srgb=(shade,shade,shade,1)
            else:
                tint.data[i].color_srgb=(1,1,1,1)
    target = 'traveler.glb' if traveler else ('victor.glb' if rival else 'local.glb')
    bpy.ops.export_scene.gltf(filepath=str(out/target),export_format='GLB',export_yup=True,export_animations=False,export_image_format='AUTO',export_vertex_color='ACTIVE')
