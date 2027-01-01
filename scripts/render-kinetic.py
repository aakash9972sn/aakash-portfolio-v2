import bpy, math, os, random
from mathutils import Vector
from math import pi,sin,cos
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='BLENDER_EEVEE_NEXT'
s.eevee.taa_render_samples=8
s.render.resolution_x=960;s.render.resolution_y=540;s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG'
s.world=bpy.data.worlds.new('World');s.world.color=(.018,.025,.045)
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
# Original materials and geometry, no third party photo or film assets.
def mat(name,col,metal=.4,rough=.32,em=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*col,1);m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*col,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
 p.inputs['Emission Color'].default_value=(*col,1);p.inputs['Emission Strength'].default_value=em
 return m
dark=mat('Midnight FR4',(.025,.055,.072),.5,.33)
edge=mat('Anodized aluminum',(.07,.16,.21),.82,.25)
gold=mat('Copper traces',(.82,.36,.09),.75,.25,.12)
cold=mat('Digital signal',(.05,.58,.92),.35,.24,2.5)
warm=mat('Analog signal',(.92,.36,.055),.4,.22,2.0)
green=mat('RF field',(.055,.72,.48),.3,.24,2.4)
purple=mat('Learning field',(.48,.19,.92),.3,.25,2.1)
die=mat('Silicon',(.08,.19,.32),.7,.22)
white=mat('Ceramic',(.67,.78,.88),.25,.28)
floor=mat('Dark ground',(.018,.032,.054),.25,.48)
def assign(obj,m):obj.data.materials.append(m);return obj
def cube(loc,dim,m,bevel=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if bevel:
  v=o.modifiers.new('rounded precision edges','BEVEL');v.width=bevel;v.segments=2;o.modifiers.new('weighted normals','WEIGHTED_NORMAL')
 return assign(o,m)
def cyl(loc,r,h,m):
 bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=h,location=loc);return assign(bpy.context.object,m)
def torus(loc,r,t,m):
 bpy.ops.mesh.primitive_torus_add(major_segments=48,minor_segments=6,location=loc,major_radius=r,minor_radius=t);return assign(bpy.context.object,m)
def curve(coords,r,m):
 c=bpy.data.curves.new('Trace','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=1;p=c.splines.new('POLY');p.points.add(len(coords)-1)
 for pt,co in zip(p.points,coords):pt.co=(*co,1)
 o=bpy.data.objects.new('Trace',c);bpy.context.collection.objects.link(o);return assign(o,m)
def sphere(loc,r,m):
 bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=r,location=loc);return assign(bpy.context.object,m)
def light(loc,energy,color,size):
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=energy;o.data.color=color;o.data.shape='DISK';o.data.size=size;return o
centers=[(0,0),(1.8,17),(0,34),(1.8,51),(0,68)]
cols=[gold,cold,warm,green,purple]
for k,((x,y),accent) in enumerate(zip(centers,cols)):
 cube((x,y,-.28),(9.8,9.8,.64),dark,.12);cube((x,y,.08),(9.6,9.6,.12),edge,.08)
 for side in [-1,1]:
  cube((x+side*4.75,y,.18),(.035,9.4,.035),accent);cube((x,y+side*4.75,.18),(9.4,.035,.035),accent)
 for i in range(28):
  a=(i%4)*pi/2;offset=(i//4-3)*.54;start=1.55;end=3.1+(i%5)*.24
  def tr(u,v):return (x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a),.18)
  curve([tr(offset,start),tr(offset,end),tr(offset+.30,end+.28)],.018,accent);sphere(tr(offset+.30,end+.28),.045,accent)
 o=light((x+4,y-3,8),1450,(.58,.77,1),5);o.rotation_euler=(Vector((x,y,0))-o.location).to_track_quat('-Z','Y').to_euler()
 o=light((x-5,y+3,6),1100,(1,.56,.23),4);o.rotation_euler=(Vector((x,y,1))-o.location).to_track_quat('-Z','Y').to_euler()
 if k==0:
  for i in range(5):
   r=2.78-i*.20;cyl((x,y,.5+i*.41),r,.23,die);torus((x,y,.65+i*.41),r,.032,gold)
  cube((x,y,3.05),(3.7,3.7,.39),dark,.06);cube((x,y,3.31),(3.45,3.45,.08),gold,.025);cube((x,y,3.41),(3.13,3.13,.14),die,.03)
  for i in range(-3,4):
   for j in range(-3,4):cube((x+i*.4,y+j*.4,3.53),(.32,.32,.12),cold if (i+j)%3==0 else die,.025)
  for i in range(-6,7):
   for d in [-1,1]:
    cube((x+d*1.94,y+i*.25,3.02),(.34,.09,.08),gold,.01);cube((x+i*.25,y+d*1.94,3.02),(.09,.34,.08),gold,.01)
 elif k==1:
  for i in range(-2,3):
   for j in range(-2,3):
    h=.7+(i*i+j*j)%4*.23;cube((x+i*1.05,y+j*1.05,h/2+.15),(.8,.8,h),dark,.025);cube((x+i*1.05,y+j*1.05,h+.17),(.68,.68,.06),cold if (i+j)%3==0 else die,.02)
  cube((x,y,3.25),(2.1,2.1,.4),white,.06);cube((x,y,3.5),(1.8,1.8,.12),cold,.025);cube((x,y,3.62),(1.3,1.3,.08),dark,.02)
  for i in range(-2,3):curve([(x+i,y-2.4,1.4),(x+i*.7,y,2.3),(x,y,3.0)],.016,cold)
 elif k==2:
  for i in range(7):torus((x,y,.4+i*.3),1.55+i*.37,.035,warm)
  curve([(x+(i/96-.5)*7.5,y,.5+1.6+sin(i/96*pi*6)*.75) for i in range(97)],.065,warm)
  for i in range(-3,4):
   cube((x+i*1.12,y-2.3,.63),(.36,.8,.94),die,.04);cube((x+i*1.12,y-2.3,1.14),(.37,.8,.08),gold,.02)
 elif k==3:
  for i in range(6):torus((x,y,.42+i*.46),1.1+i*.48,.035,green)
  cube((x,y,3.12),(3.3,2.2,.17),white,.06);cube((x,y,3.24),(3.07,1.97,.045),die,.025)
  for i in range(4):
   w=2.72-i*.18;d=1.63-i*.13;curve([(x-w/2,y-d/2,3.28),(x+w/2,y-d/2,3.28),(x+w/2,y+d/2,3.28),(x-w/2,y+d/2,3.28),(x-w/2,y-d/2,3.28)],.013,gold)
  cube((x,y,3.37),(.4,.4,.12),green,.025)
 else:
  for i in range(4):
   o=cube((x,y,.70+i*.43),(4.4-i*.32,2.8-i*.18,.28),die if i%2 else white,.05);o.rotation_euler.z=i*.12
  sphere((x,y,3.2),.68,purple)
  for i in range(4):
   o=torus((x,y,3.2),1.38+i*.13,.027,purple);o.rotation_euler=(i*.6,.3*i,.1)
for k in range(4):
 a,b=centers[k],centers[k+1]
 for i in range(-2,3):curve([(a[0]+i,a[1]+5,-.1),(a[0]+i,a[1]+8,-.1),(b[0]+i,b[1]-5,-.1)],.012,gold)
cube((0,34,-.78),(105,120,.3),floor)
bpy.ops.object.camera_add();cam=bpy.context.object;s.camera=cam;cam.data.lens=33
s.use_nodes=True;n=s.node_tree.nodes;n.clear();rl=n.new('CompositorNodeRLayers');g=n.new('CompositorNodeGlare');g.glare_type='FOG_GLOW';g.quality='MEDIUM';g.threshold=1.6;g.size=6;out=n.new('CompositorNodeComposite');s.node_tree.links.new(rl.outputs['Image'],g.inputs['Image']);s.node_tree.links.new(g.outputs['Image'],out.inputs['Image'])
frames=int(os.environ.get('KINETIC_FRAMES','33'))
dest=Path(os.environ['KINETIC_DEST']);dest.mkdir(parents=True,exist_ok=True)
for f in range(frames):
 p=f/(frames-1)*4;i=min(4,int(p));j=min(4,i+1);u=p-i;u=u*u*(3-2*u);x=centers[i][0]*(1-u)+centers[j][0]*u;y=centers[i][1]*(1-u)+centers[j][1]*u
 a=-.32+p*.22;dist=13.8;cam.location=(x+sin(a)*dist,y-cos(a)*dist,7.4);look=Vector((x-3.4,y,1.4));cam.rotation_euler=(look-cam.location).to_track_quat('-Z','Y').to_euler()
 s.render.filepath=str(dest/f'{f:03d}.png');bpy.ops.render.render(write_still=True)
 print('KINETIC FRAME',f,flush=True)
