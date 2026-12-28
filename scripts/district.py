"""Blender -b --factory-startup -P scripts/district.py (run from repo root)."""
import bpy, math, gzip, tempfile
from math import sin, cos, pi
from pathlib import Path
from collections import defaultdict
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
out = Path('public/town')
ink, milk, gold, red = '141930','fff1d1','ffb32e','ff403e'
blue, mint, dusk = '2250bc','24e8bd','303454'
white = 'ffffff'
materials = {k:bpy.data.materials.new(k) for k in ['fixo','pele','tecido']}
# Work in game space, Y up, +Z toward the viewer.
def xyz(v):
    x,y,z=v
    return (x,-z,y)

def rgb(c):
    return tuple(((v/255+.055)/1.055)**2.4 if v>10 else v/3294.6 for v in bytes.fromhex(c))+(1,)

def group(name,pos=(0,0,0)):
    o=bpy.data.objects.new(name,None)
    scene.collection.objects.link(o)
    o.location=xyz(pos)
    return o

parts=defaultdict(list)
def shape(c,v,f):
    key=c if c in ('pele','tecido') else 'fixo'
    parts[key].append((white if c==key else c,v,f))

def finish(name,pivot=(0,0,0),joint=False):
    parent=group(name,pivot) if joint else None
    for key,pieces in parts.items():
        verts,faces,colors=[],[],[]
        for c,v,f in pieces:
            offset=len(verts)
            verts.extend(xyz(Vector(p)-Vector(pivot)) for p in v)
            faces.extend(tuple(i+offset for i in face) for face in f)
            colors.extend([rgb(c)]*len(v))
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(verts,[],faces)
        mesh.update()
        mesh.materials.append(materials[key])
        attr=mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
        attr.data.foreach_set('color',[n for color in colors for n in color])
        obj=bpy.data.objects.new(name+'_'+key if joint else name,mesh)
        scene.collection.objects.link(obj)
        obj.parent=parent
    parts.clear()

def box(c,x,y,z,w,h,d,a=0):
    v=[(x+i*w*cos(a)/2-j*h*sin(a)/2,y+i*w*sin(a)/2+j*h*cos(a)/2,z+k*d/2)
       for k in [-1,1] for j in [-1,1] for i in [-1,1]]
    shape(c,v,[(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)])

def loft(c,rows,n=12):
    v=[(x+r*cos((i+.5)*2*pi/n),y,z+d*sin((i+.5)*2*pi/n)) for y,x,z,r,d in rows for i in range(n)]
    f=[tuple(range(n)),tuple(reversed(range(len(v)-n,len(v))))]
    for j in range(0,len(v)-n,n):
        for i in range(n):
            a,b=j+i,j+(i+1)%n
            f.append((a,a+n,b+n,b))
    shape(c,v,f)

def band(c,x,y,z,r,h,d=None,n=12):
    loft(c,[(l,x,z,r,r if d is None else d) for l in (y-h/2,y+h/2)],n)

def badge(x,y,z,s,c):
    for i in (-1,1):
        box(c,x+i*.39*s,y,z,.21*s,s,.006,i*-.65)
    box(c,x,y-.18*s,z,s,.19*s,.007)

# Shell, sleeves, trim, trousers, jersey
kits={
    'street':('7843ed','5630be','49ffdc','252141',milk),
    'punk':('201e32','38334c','ff2366','81204b',red),
    'royal':('c92348','941937',gold,ink,milk),
    'shadow':('242443','383760',red,'131429','141930'),
    'star':('ffaa16','ffcc43',milk,'402493',ink),
    'cadet':('ff5926','ee4725','71edff','273d58',ink),
    'varsity':('078163',milk,gold,ink,milk),
    'casual':('119f9c','198681','ff9647','304b79',milk),
}

def kit(name,palette):
    jacket,sleeve,trim,pants,shirt=palette
    # Rings follow the shoulders, waist and dropped hem.
    hem=.315 if name in ('royal','shadow') else .455 if name=='punk' else .395
    loft(jacket,[(hem,0,0,.16,.106),(.52,0,0,.132,.098),(.655,0,0,.164,.105),(.69,0,0,.125,.079),(.715,0,0,.063,.06)])
    band('pele',0,.716,0,.054,.091)
    band(ink,0,hem+.012,0,.165,.025,.111)
    band(trim,0,hem+.02,0,.166,.006,.112)
    box(shirt,0,.54,.101,.108,.26,.012)
    for i in (-1,1):
        box(ink,.058*i,.536,.109,.013,.269,.009,-.05*i)
        box(trim,.065*i,.54,.112,.006,.26,.009,-.05*i)
        box(sleeve,.077*i,.649,.107,.054,.117,.018,-.47*i)
        box(ink,.107*i,.494,.083,.049,.012,.014,.52*i)
    badge(.101,.607,.108,.034,trim)
    # Back insignia remains readable while moving away.
    box(ink,0,.558,-.103,.158,.154,.016)
    badge(0,.56,-.116,.098,trim)
    if name in ('street','casual'):
        band(sleeve,0,.68,-.055,.161,.084,.098)
        if name=='street':
            for i in (-1,1):
                band(ink,i*.086,.69,.087,.049,.078,.04)
                band(trim,i*.086,.694,.087,.05,.014,.041)
        else:
            box('ae4d27',0,.54,-.144,.237,.247,.11)
            box(trim,0,.51,-.205,.187,.108,.024)
            for i in (-1,1):
                box('9c4328',.118*i,.588,.085,.033,.20,.029,.1*i)
                for j in range(4): box(ink,.108*i,.456+j*.052,.089,.069,.011,.012)
    if name in ('shadow','royal'):
        band(trim,0,.7,0,.155,.075,.13)
        band(red if name=='shadow' else '871632',0,.683,0,.157,.02,.133)
        if name=='royal':
            loft('821436',[(.24,0,-.154,.228,.043),(.68,0,-.079,.177,.055)])
            band(gold,0,.68,0,.182,.022,.136)
        else:
            for i in (0,1):
                box(trim,.142+i*.052,.536+i*.052,-.144-i*.01,.062,.36-i*.077,.02,.37+i*.54)
    if name in ('punk','cadet','varsity'):
        box(ink,0,.565,.132,.032,.36,.016,-.85)
        box(trim,.043,.586,.149,.081,.051,.024,-.85)
        box(ink,.043,.586,.164,.054,.012,.01,-.85)
    if name=='star':
        for i in (-1,1): band(milk,.145*i,.681,0,.084,.045,.105)
    finish(name+'_corpo',(0,.42,0),True)
    for i,side in [(-1,'D'),(1,'E')]:
        x=i*.199
        loft(sleeve,[(.42,x,.052,.057,.052),(.47,x,.015,.074,.074),(.525,x,0,.067,.066),(.63,i*.168,0,.079,.077),(.679,i*.15,0,.068,.065),(.695,i*.143,0,.038,.044)])
        band(ink,x,.418,.05,.058,.042,.056)
        band(trim,x,.43,.05,.06,.013,.056)
        for j in range(2):
            band(trim if j==0 else ink,i*.186,.568+j*.023,0,.081,.015,.08)
        if name=='punk':
            for j in range(3): loft(milk,[(.67,i*.18,(j-1)*.04,.021,.02),(.728,i*.205,(j-1)*.04,.002,.002)],6)
        loft('pele',[(.33,x,.077,.029,.027),(.353,x,.073,.048,.047),(.411,x,.055,.04,.041)])
        band(ink,x,.37,.069,.05,.042,.049)
        finish(name+'_braco'+side,(i*.158,.647,0),True)
        x=i*.09
        loft(pants,[(.091,x,0,.055,.06),(.158,x,0,.068,.064),(.21,x,.012,.085,.078),(.247,x,.012,.076,.079),(.367,i*.077,0,.09,.09),(.455,i*.071,0,.075,.075)])
        if name=='star': band(pants,x,.144,0,.09,.079,.085)
        if name=='punk':
            for a in range(4):
                for b in range(3):
                    if (a+b)%2: box(ink,x+(b-1)*.042,.253+a*.041,.084,.042,.041,.009)
        else:
            box(ink,x,.31,.081,.104,.091,.031)
            box(trim,x,.34,.099,.092,.012,.012)
        band(ink,x,.114,0,.067,.047,.07)
        loft(jacket,[(.024,x,.025,.081,.122),(.066,x,.023,.079,.115),(.099,x,0,.07,.073)])
        band(milk,x,.024,.026,.084,.039,.126)
        band(ink,x,.009,.026,.085,.016,.127)
        box(trim,x,.065,.108,.094,.016,.023)
        finish(name+'_perna'+side,(i*.071,.422,0),True)

def export(name):
    with tempfile.TemporaryDirectory() as folder:
        path=Path(folder)/(name+'.glb')
        bpy.ops.export_scene.gltf(filepath=str(path),export_vertex_color='ACTIVE',export_yup=True,export_texcoords=False)
        (out/(name+'.bin')).write_bytes(gzip.compress(path.read_bytes(),mtime=0))
    for o in list(scene.objects): bpy.data.objects.remove(o,do_unlink=True)

for name,colors in kits.items(): kit(name,colors)
export('streetwear')


# Praça do Cavalo. The inlaid stone stays below the actors' feet.
teal,sea,cream,clay='117578','12405b','ffedc6','ec714d'
knight=[
 '    #     ',
 '   ###    ',
 '  #####   ',
 ' ## ####  ',
 '########  ',
 '##  ####  ',
 '   #####  ',
 '  ####### ',
 '          ',
 ' ######## ']
box('a3846c',12.5,0,8.5,8,.063,6)
for col in range(16):
    for row in range(12):
        x,z=8.75+.5*col,5.75+.5*row
        color=['ead4ab','f4deb5','f2d4a3'][(col+row*2)%3]
        if col in (0,15) or row in (0,11): color=[teal,sea][(row+col)%2]
        box(color,x,.033,z,.494,.012,.494)
for i,(c,r) in enumerate([(sea,2.32),(cream,2.22),(teal,2.15),(gold,1.96),(sea,1.92)]):
    band(c,12.5,.04+.0013*i,8.5,r,.001,n=64)
for j,line in enumerate(knight):
    for k,p in enumerate(line):
        if p=='#': box(cream if j<9 else gold,12.5+(k-4.5)*.264,.047,8.5+(j-4.5)*.264,.265,.001,.265)
for i in (-1,1):
    for j in (-1,1):
        for k in range(3):
            box(clay,12.5+i*(2.61+.22*k),.041,8.5+j*2,.129,.001,.54)
finish('praca')

# Pixel lettering is geometry, so storefronts need no texture downloads.
letters={'C':'111100100100111','L':'100100100100111','U':'101101101101111','B':'110101110101110',
         'A':'010101111101101','F':'111100110100100','E':'111100110100111','G':'111100101101111','M':'101111111101101'}
def sign(word,x,y,z,u,color):
    for col,char in enumerate(word):
        for j,dot in enumerate(letters[char]):
            if dot=='1': box(color,x+(4*col+j%3-2*len(word)+1)*u,y+(2-j//3)*u,z,u*1.01,u*1.01,.044)

def pane(x,y,z,w,h):
    box(cream,x,y,z,w+.115,h+.115,.09)
    box(sea,x,y,z+.055,w,h,.051)
    box('34788a',x,y+.14*h,z+.088,w*.88,h*.54,.012)
    box(ink,x,y,z+.106,.046,h,.042)
    box(ink,x,y+.25*h,z+.106,w,.04,.043)
    box(cream,x,y-h*.5,z+.103,w+.19,.082,.21)

def planter(x,y,z):
    box('a44436',x,y,z,1.08,.22,.28)
    for j in range(6):
        band(['219570','60bb5b'][j%2],x-.43+j*.17,y+.14,z,.14,.14+(j%3)*.07,n=7)
        if j%2: band('ff597b',x-.43+j*.17,y+.26,z+.095,.067,.098,n=6)

def building(name,w,d,h,wall,accent,title):
    front=d/2
    box(wall,0,h/2,0,w,h,d)
    box(accent,0,.28,0,w+.04,.56,d+.04)
    box(sea,0,h,0,w+.22,.21,d+.21)
    box(cream,0,h+.125,0,w+.29,.071,d+.29)
    box('ca6641',0,h+.19,0,w,.1,d)
    for j in range(int(w*6)):
        x=-w/2+(j+.5)/6
        box('e68147' if j%2 else 'dd7245',x,h+.253,0,.11,.091,d)
    for side in (-1,1):
        x=side*(w/2-.135)
        box(cream,x,h/2,front,.21,h,.128)
        for j in range(3):
            box(cream,side*w/2,1.19,(j-1)*d*.31,.08,1.42,.94)
            box(sea,side*(w/2+.05),1.19,(j-1)*d*.31,.04,1.29,.82)
        pane(side*w*.294,1.08,front,1.24,1.17)
        planter(side*w*.294,.436,front+.203)
        if h>3:
            for k in (.135,.366): pane(side*w*k,3.28,front,.95,1.24)
            box(cream,side*w*.25,2.63,front+.134,w*.437,.14,.51)
            for j in range(12): box(sea,side*(.32+j*.23),2.9,front+.357,.034,.5,.038)
            box(sea,side*w*.25,3.14,front+.357,w*.437,.052,.059)
            planter(side*w*.333,2.8,front+.28)
    box(cream,0,1,front,1.53,2,.107)
    box(ink,0,.98,front+.072,1.36,1.96,.055)
    for side in [-1,1]:
        box(teal,side*.336,.98,front+.111,.62,1.89,.047)
        box('76caca',side*.336,1.24,front+.143,.52,1.14,.027)
        box(gold,side*.09,.843,front+.185,.045,.32,.055)
    box(ink,0,2.23,front+.081,w+.08,.39,.164)
    for i in range(20):
        x=(i-9.5)*w/20
        if abs(x)>.93:
            color=cream if i%2 else accent
            box(color,x,2.031,front+.26,w/20,.088,.535)
            box(color,x,1.95,front+.5,w/20,.17,.054)
    box(gold,0,2.214,front+.21,1.984,.7,.173)
    box(sea,0,2.214,front+.307,1.885,.609,.049)
    sign(title,0,2.214,front+.353,.092,cream)
    if name=='clube':
        # Giant rooftop rook and parapet.
        for y,r,b in [(0,.75,.21),(.18,.63,.13),(.33,.54,.094),(1.06,.591,.18),(1.204,.674,.119)]:
            band(cream,0,h+.32+y,.72,r,b,n=24)
        loft(gold,[(h+.59,0,.72,.51,.51),(h+1.36,0,.72,.364,.364)],24)
        for j in range(8):
            a=j*pi/4
            box(cream,.525*cos(a),h+1.659,.72+.525*sin(a),.24,.245,.24)
    finish(name)
building('clube',6.58,3.49,4.16,'ffc046',teal,'CLUB')
building('mercearia',4.55,2.414,2.51,'70d3bd',red,'CAFE')

# Tram terminus and hillside beyond the northern edge of the playable map.
box('a68a76',12,-.011,-2.5,38,.085,3.88)
for z in (-2.98,-2.02):
    box(ink,12,.052,z,38,.055,.07)
for i in range(3):
    for j in range(11):
        x=-4+3.42*j+(i%2)*1.48
        h=2.91+i*1.63+(j*7+i)%4*.51
        z=-6.21-3.3*i
        box([clay,teal,'efb131','6495db','f09b90'][((i+1)*7+j)%5],x,h/2,z,3.35,h,3.11)
        box(cream,x,h,z,3.47,.14,3.22)
        band(sea,x+.87,h+.43,z,.49,.77,n=10)
        for k in (-1,1):
            pane(x+k*.793,h-.92,z+1.56,.757,1.11)
finish('hills')
box(gold,0,1,0,5.72,1.668,1.56)
box(teal,0,.51,0,5.78,.621,1.62)
box(cream,0,1.92,0,5.91,.2,1.8)
box(sea,0,2.056,0,5.952,.08,1.84)
for i in range(8):
    x=(i-3.5)*.706
    pane(x,1.348,.787,.506,.754)
    if i in (0,7): box(ink,x,.523,.823,.55,.62,.04)
for i in (-1,1):
    box(ink,i*1.874,.174,0,.824,.314,1.46)
    box(sea,i*2.878,1.331,0,.042,.834,1.34)
    box(cream,i*2.921,.637,0,.096,.254,.254)
    box(ink,i*.51,2.356,0,.058,1.131,.068,i*1.085)
box(ink,0,2.625,0,2.128,.065,.17)
finish('tram')
export('district')


# World championship, chapter four. Keep the central scoreboard unobstructed.
violet,laser='783af5','46fff5'
for i in (-1,1):
    x=8+5.88*i
    box(ink,x,1.81,.24,5.18,3.32,.113)
    for j,line in enumerate(knight):
        for k,p in enumerate(line):
            if p=='#': box(laser if i<0 else gold,x+(k-4.5)*.206,2.04-(j-4.5)*.206,.314,.203,.203,.025)
    for j in (-1,1):
        for k in range(3):
            box([violet,mint,blue][k],x+(1.62+.276*k)*j,1.989,.314,.158,1.864,.032,-.29*j)
    for z in [1.74,9.134]:
        box(ink,8+i*5.916,.031,z,4.89,.011,.18)
        box(laser,8+i*5.916,.039,z,4.82,.003,.036)
for row in range(4):
    z=-1.32-row*.883
    y=3.37+row*.442
    box(dusk,8,y-.26,z,17,.56,.91)
    box(violet,8,y,z+.46,17,.072,.039)
    for j in range(40):
        x=-.29+j*.422
        band([teal,blue,clay,violet,ink][(j*7+row)%5],x,y+.142,z,.167,.317,.122,8)
        band(['c18552','8c4f38','ffc498'][(j+row)%3],x,y+.392,z,.115,.204,n=8)
        band(ink,x,y+.473,z,.133,.112,n=8)
        if (j+row)%3==1: box([laser,gold][j%2],x+.152,y+.456,z+.147,.041,.397,.044,.27)
box(ink,8,3.47,0,17,.25,.64)
for j in range(48):
    box(laser if j%3 else violet,-.22+j*.35,3.51,.334,.27,.097,.043)
for x,z in [(8,4),(3,6),(8,8),(13,6)]:
    for k,(r,c) in enumerate([(1.45,ink),(1.38,laser),(1.32,violet),(1.257,ink)]):
        band(c,x,.036+k*.002,z,r,.001,n=48)
finish('arena')
export('finals')

