import os,sys
src=open('scene.py').read(); exec(compile(src[:src.index("# ---------- render")],'scene','exec'))
r=S.render; r.engine='CYCLES'; cy_=S.cycles; cy_.use_denoising=True; cy_.denoiser='OPENIMAGEDENOISE'; cy_.use_adaptive_sampling=True; cy_.adaptive_threshold=.015
cy_.max_bounces=8; cy_.transmission_bounces=6; cy_.diffuse_bounces=3; cy_.glossy_bounces=4; cy_.caustics_reflective=False; cy_.caustics_refractive=False; cy_.sample_clamp_indirect=6
r.resolution_x=W; r.resolution_y=H; r.film_transparent=True; r.use_border=True; r.use_crop_to_border=True; r.use_persistent_data=True
S.view_settings.view_transform='Khronos PBR Neutral'; S.view_settings.look='None'; S.view_settings.exposure=-.2
r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'
def shoot(name,box,spp,pct=100):
    x0,y0,x1,y1=box; r.border_min_x=x0/W; r.border_max_x=x1/W; r.border_min_y=1-y1/H; r.border_max_y=1-y0/H
    r.resolution_percentage=pct; cy_.samples=spp; r.filepath=os.path.abspath('out/'+name+'.png'); bpy.ops.render.render(write_still=True)
def tree_of(o): return [o]+[c for c in o.children_recursive]
def real(l): return [o for o in l if o.type in('MESH','CURVE')]
allo=real(list(C.objects)); busm=set(real(tree_of(BUS))); model=set(real(tree_of(root)))-busm
table=[o for o in allo if o.name=='table'][0]
objs={'homework':set(real(tree_of(nb))),'fees':set(real(tree_of(fe))),'news':set(real(tree_of(be)))}
inner=set(real(tree_of(B)))
HERO=(0,380,1170,1292)
def only(vis):
    for o in allo: o.hide_render=o not in vis
def busat(deg):
    a=math.radians(deg); BUS.matrix_local=T(RM*math.cos(a),RM*math.sin(a),.014,a+math.pi/2+.02)@Matrix.Scale(1.08,4)
def px(p):
    from bpy_extras.object_utils import world_to_camera_view as w
    q=w(S,cam,Vector(p)); return q.x*W,(1-q.y)*H
