"""Render the rigs from portraits.mjs using Blender Cycles."""
import bpy, json, sys
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=5
sc.cycles.max_bounces=2
sc.cycles.use_denoising=True
sc.render.film_transparent=True
sc.render.image_settings.file_format='WEBP'
sc.render.image_settings.color_mode='RGBA'
sc.render.image_settings.quality=95
sc.view_settings.view_transform='Standard'
sc.world=bpy.data.worlds.new('Sky')
sc.world.color=(.58,.66,.83)
mat=bpy.data.materials.new('Paint')
mat.use_nodes=True
tree=mat.node_tree
node=tree.nodes.new('ShaderNodeVertexColor')
node.layer_name='Color'
shader=tree.nodes.get('Principled BSDF')
shader.inputs['Roughness'].default_value=.87
shader.inputs['Specular IOR Level'].default_value=.12
tree.links.new(node.outputs[0],shader.inputs[0])
def aim(obj,center):
    obj.rotation_euler=(Vector(center)-obj.location).to_track_quat('-Z','Y').to_euler()
for loc,power,color in [((-2,-3,4),340,(1,.855,.7)),((2,2,2),270,(.56,.85,1))]:
    bpy.ops.object.light_add(type='AREA',location=loc)
    light=bpy.context.object
    light.data.energy=power
    light.data.color=color
    light.data.size=2.4
    aim(light,(0,0,.6))
bpy.ops.object.camera_add()
cam=sc.camera=bpy.context.object
cam.data.type='ORTHO'
cam.data.sensor_fit='VERTICAL'
def render(file,w,h,center,size):
    cam.location=(0,-4,center+.43)
    aim(cam,(0,0,center))
    cam.data.ortho_scale=size
    sc.render.resolution_x=w
    sc.render.resolution_y=h
    sc.render.filepath=str(Path('src/assets',file+'.webp').resolve())
    bpy.ops.render.render(write_still=True)

for name,pieces in json.loads((Path(".next")/'bc-poses.json').read_text()).items():
    if "--victor-only" in sys.argv and "victor" not in name:
        continue
    objs=[]
    top=0
    for v,c,f in pieces:
        mesh=bpy.data.meshes.new('rig')
        vertices=list(zip(v[::3],[-z for z in v[2::3]],v[1::3]))
        top=max(top,max(v[1::3]))
        mesh.from_pydata(vertices,[],list(zip(f[::3],f[1::3],f[2::3])))
        mesh.update()
        mesh.materials.append(mat)
        attr=mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
        attr.data.foreach_set('color',[n/65535 for n in c])
        obj=bpy.data.objects.new('pose',mesh)
        sc.collection.objects.link(obj)
        objs.append(obj)
    if 'victor' in name:
        render(name,256,256,top-.296,.666)
    else:
        render(name,320 if name.startswith('heroes') else 300,400,top*.5,top*1.09)
    if name.startswith('heroes'):
        render(name.replace('/','/outfit-'),160,160,.37,.808)
    for obj in objs: bpy.data.objects.remove(obj,do_unlink=True)

