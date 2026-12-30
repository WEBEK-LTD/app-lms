"""312 The school as a model, its bus and the family's things (Blender 5.3 as a Python module). See README.md."""
import bpy, math, random, sys, os
import numpy as np
from mathutils import Vector, Matrix
import glob
INTERIOR=glob.glob(os.path.join(sys.prefix,'lib/python3*/site-packages/bpy/*/datafiles/studiolights/world/interior.exr'))[0]
random.seed(7); np.random.seed(7)
SCALE=int(os.environ.get('PCT','25')); SPP=int(os.environ.get('SPP','32')); OUT=os.environ.get('OUT','p.png')
CROP=os.environ.get('CROP')  # x0,y0,x1,y1 in fractions from top-left
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; C=S.collection
W,H=1170,2532
# ---------- materials
def mat(name,build):
    m=bpy.data.materials.new(name)
    try: m.use_nodes=True
    except Exception: pass
    nt=m.node_tree; nt.nodes.clear()
    o=nt.nodes.new('ShaderNodeOutputMaterial'); p=nt.nodes.new('ShaderNodeBsdfPrincipled')
    nt.links.new(p.outputs[0],o.inputs[0]); build(nt,p); return m
def lin(h):
    h=h.lstrip('#'); v=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in v)+(1,)
def coord(nt,scale=(1,1,1),kind='Object'):
    t=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=scale
    nt.links.new(t.outputs[kind],mp.inputs[0]); return mp.outputs[0]
def noise(nt,vec,scale,detail=6,rough=.55,dist=0):
    n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=detail
    n.inputs['Roughness'].default_value=rough; n.inputs['Distortion'].default_value=dist
    if vec: nt.links.new(vec,n.inputs['Vector'])
    return n.outputs[0]
def ramp(nt,f,stops):
    r=nt.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for k,(p,c) in enumerate(stops): e[k].position=p; e[k].color=c if len(c)==4 else (*c,1)
    nt.links.new(f,r.inputs[0]); return r.outputs[0]
def bump(nt,p,f,strength,dist):
    b=nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=strength; b.inputs['Distance'].default_value=dist
    nt.links.new(f,b.inputs['Height']); nt.links.new(b.outputs[0],p.inputs['Normal'])
g=lambda v:(v,v,v,1)
def rnd_mix(nt,a,b):
    oi=nt.nodes.new('ShaderNodeObjectInfo'); return ramp(nt,oi.outputs['Random'],[(0,lin(a)),(1,lin(b))])
def plain(col,rough=.5,metal=0,coat=0,bs=0,bd=.002,bscale=60,sheen=0):
    def f(nt,p):
        p.inputs['Base Color'].default_value=lin(col); p.inputs['Metallic'].default_value=metal
        v=coord(nt); n=noise(nt,v,bscale)
        r=ramp(nt,n,[(.3,g(max(0,rough-.07))),(.7,g(rough+.07))]); nt.links.new(r,p.inputs['Roughness'])
        p.inputs['Coat Weight'].default_value=coat; p.inputs['Coat Roughness'].default_value=.06
        p.inputs['Sheen Weight'].default_value=sheen
        if bs: bump(nt,p,n,bs,bd)
    return f
def wood(c1,c2,c3,sc=1.0,rough=.42,axis='x',coat=.12,kind='Object'):
    def f(nt,p):
        s={'x':(.35*sc,4*sc,4*sc),'z':(4*sc,4*sc,.35*sc),'y':(4*sc,.35*sc,4*sc)}[axis]
        v=coord(nt,s,kind); big=noise(nt,v,1.1,4,.5,1.2); fine=noise(nt,coord(nt,tuple(q*6 if q>1*sc else q*2.2 for q in s),kind),2.2,8,.7,.2)
        c=ramp(nt,big,[(.28,lin(c1)),(.5,lin(c2)),(.72,lin(c3))])
        m=nt.nodes.new('ShaderNodeMix'); m.data_type='RGBA'; m.blend_type='MULTIPLY'; m.inputs[0].default_value=.75
        nt.links.new(c,m.inputs[6]); nt.links.new(ramp(nt,fine,[(.32,g(.45)),(.55,g(1))]),m.inputs[7]); nt.links.new(m.outputs[2],p.inputs['Base Color'])
        nt.links.new(ramp(nt,fine,[(.3,g(rough+.18)),(.6,g(rough))]),p.inputs['Roughness'])
        p.inputs['Coat Weight'].default_value=coat; p.inputs['Coat Roughness'].default_value=.25
        bump(nt,p,fine,.25,.006)
    return f
def tile(nt,p):
    nt.links.new(rnd_mix(nt,'#6b231c','#8d3a2c'),p.inputs['Base Color']); p.inputs['Roughness'].default_value=.62
    bump(nt,p,noise(nt,coord(nt),40),.3,.003)
def stone(nt,p):
    v=coord(nt,(1,1,1)); n=noise(nt,v,9,8,.65)
    oi=nt.nodes.new('ShaderNodeObjectInfo')
    m=nt.nodes.new('ShaderNodeMix'); m.data_type='RGBA'; m.blend_type='MULTIPLY'; m.inputs[0].default_value=1
    nt.links.new(rnd_mix(nt,'#c4c2bc','#dad8d2'),m.inputs[6]); nt.links.new(ramp(nt,n,[(.3,g(.82)),(.7,g(1))]),m.inputs[7])
    nt.links.new(m.outputs[2],p.inputs['Base Color']); p.inputs['Roughness'].default_value=.72; bump(nt,p,n,.3,.006)
def plaster(nt,p):
    v=coord(nt); n=noise(nt,v,5,8,.6); f=noise(nt,v,70,4,.6)
    nt.links.new(ramp(nt,n,[(.25,lin('#d3d1cb')),(.5,lin('#e6e4df')),(.75,lin('#efede8'))]),p.inputs['Base Color']); p.inputs['Roughness'].default_value=.72
    bump(nt,p,f,.4,.006)
def tablem(nt,p):
    v=coord(nt); n=noise(nt,v,.6,8,.6); f=noise(nt,v,45,5,.6)
    nt.links.new(ramp(nt,n,[(.25,lin('#e2e4e3')),(.75,lin('#e8eae9'))]),p.inputs['Base Color']); p.inputs['Roughness'].default_value=.62
    bump(nt,p,f,.10,.006)
def asphalt(nt,p):
    v=coord(nt); f=noise(nt,v,90,4,.7)
    nt.links.new(ramp(nt,f,[(.35,lin('#8d8f90')),(.7,lin('#adaeac'))]),p.inputs['Base Color']); p.inputs['Roughness'].default_value=.78; bump(nt,p,f,.5,.006)
def leafm(a,b):
    def f(nt,p):
        a_=nt.nodes.new('ShaderNodeAttribute'); a_.attribute_name='rnd'
        nt.links.new(ramp(nt,a_.outputs['Fac'],[(0,lin(a)),(1,lin(b))]),p.inputs['Base Color']); p.inputs['Roughness'].default_value=.6
        p.inputs['Subsurface Weight'].default_value=0
    return f
def thin_glass(tint,refl,rough=.0):
    """A real pane: it reflects by the angle (Fresnel, a coated pane's share more), and lets the light and the view through."""
    def f(nt,p):
        out=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0]
        tr=nt.nodes.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value=lin(tint)
        gl=nt.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=rough; gl.inputs[0].default_value=(1,1,1,1)
        b=nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.05; b.inputs['Distance'].default_value=.02
        nt.links.new(noise(nt,coord(nt),2.2,2),b.inputs['Height']); nt.links.new(b.outputs[0],gl.inputs['Normal'])
        fr=nt.nodes.new('ShaderNodeFresnel'); fr.inputs[0].default_value=1.52
        mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value=refl; mr.inputs['To Max'].default_value=1; nt.links.new(fr.outputs[0],mr.inputs[0])
        lp=nt.nodes.new('ShaderNodeLightPath'); inv=nt.nodes.new('ShaderNodeMath'); inv.operation='SUBTRACT'; inv.inputs[0].default_value=1; inv.use_clamp=True; ge=nt.nodes.new('ShaderNodeNewGeometry'); ad=nt.nodes.new('ShaderNodeMath'); nt.links.new(ge.outputs['Backfacing'],ad.inputs[0]); nt.links.new(lp.outputs['Is Shadow Ray'],ad.inputs[1]); nt.links.new(ad.outputs[0],inv.inputs[1])
        mu=nt.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; nt.links.new(mr.outputs[0],mu.inputs[0]); nt.links.new(inv.outputs[0],mu.inputs[1])
        mx=nt.nodes.new('ShaderNodeMixShader'); nt.links.new(mu.outputs[0],mx.inputs[0]); nt.links.new(tr.outputs[0],mx.inputs[1]); nt.links.new(gl.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],out.inputs[0])
    return f
def carpaint(col,deep):
    """Painted steel: colour that deepens as it turns away, fine metal flakes under a clear lacquer, a little orange peel."""
    def f(nt,p):
        lw=nt.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.35
        nt.links.new(ramp(nt,lw.outputs['Facing'],[(0,lin(col)),(.85,lin(deep))]),p.inputs['Base Color'])
        p.inputs['Metallic'].default_value=.72; p.inputs['Roughness'].default_value=.27
        vo=nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value=240; nt.links.new(coord(nt),vo.inputs['Vector']); bump(nt,p,vo.outputs['Distance'],.10,.002)
        p.inputs['Coat Weight'].default_value=1; p.inputs['Coat Roughness'].default_value=.015; p.inputs['Coat IOR'].default_value=1.6
        b=nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.035; b.inputs['Distance'].default_value=.01; nt.links.new(noise(nt,coord(nt),14,3),b.inputs['Height']); nt.links.new(b.outputs[0],p.inputs['Coat Normal'])
    return f
def brushed(col,rough=.3,axis='x',metal=1,aniso=.6):
    """Brushed metal: long fine scratches, uneven shine."""
    def f(nt,p):
        s={'x':(1.2,160,160),'z':(160,160,1.2)}[axis]; n=noise(nt,coord(nt,s),1,3,.6); big=noise(nt,coord(nt),5,4)
        c=lin(col); nt.links.new(ramp(nt,n,[(.3,tuple(x*.80 for x in c[:3])),(.7,c)]),p.inputs['Base Color'])
        p.inputs['Metallic'].default_value=metal
        m=nt.nodes.new('ShaderNodeMath'); m.operation='MULTIPLY'; nt.links.new(ramp(nt,n,[(.3,g(rough+.12)),(.7,g(rough-.06))]),m.inputs[0]); nt.links.new(ramp(nt,big,[(.3,g(.8)),(.7,g(1.15 if rough<.8 else 1))]),m.inputs[1]); nt.links.new(m.outputs[0],p.inputs['Roughness'])
        p.inputs['Anisotropic'].default_value=aniso; bump(nt,p,n,.12,.002)
    return f
def iron(col,rough=.42):
    """Forged iron: hammered and uneven."""
    def f(nt,p):
        n=noise(nt,coord(nt),34,6,.65); c=lin(col); nt.links.new(ramp(nt,n,[(.3,tuple(x*.65 for x in c[:3])),(.7,c)]),p.inputs['Base Color'])
        p.inputs['Metallic'].default_value=1; nt.links.new(ramp(nt,n,[(.3,g(rough+.15)),(.7,g(rough-.1))]),p.inputs['Roughness']); bump(nt,p,n,.35,.006)
    return f
def glassm(nt,p):
    p.inputs['Base Color'].default_value=(.9,.95,.95,1); p.inputs['Roughness'].default_value=.02; p.inputs['Transmission Weight'].default_value=1; p.inputs['IOR'].default_value=1.45
def glow(nt,p):
    v=coord(nt); n=noise(nt,v,2.3,2)
    p.inputs['Base Color'].default_value=lin('#6b4a2c'); nt.links.new(ramp(nt,n,[(.3,lin('#5a3a1c')),(.7,lin('#e0a55c'))]),p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=.55
def lightm(st):
    def f(nt,p):
        p.inputs['Emission Color'].default_value=lin('#ffd9a0'); p.inputs['Emission Strength'].default_value=st
    return f
def imgm(path,rough=.4,metal=0):
    def f(nt,p):
        t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.abspath(path)); nt.links.new(t.outputs[0],p.inputs['Base Color'])
        p.inputs['Roughness'].default_value=rough
    return f
def plaquem(nt,p):
    t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.abspath('plaque.png'))
    r=ramp(nt,t.outputs[0],[(.1,lin('#2a1c0e')),(.9,lin('#c79a55'))]); nt.links.new(r,p.inputs['Base Color'])
    nt.links.new(ramp(nt,t.outputs[0],[(.1,g(0)),(.9,g(1))]),p.inputs['Metallic'])
    p.inputs['Roughness'].default_value=.33; bump(nt,p,t.outputs[0],.6,.01)
def clothm(col):
    def f(nt,p):
        v=coord(nt,(1,1,1)); 
        ws=[]
        for d in ('X','Y'):
            w=nt.nodes.new('ShaderNodeTexWave'); w.bands_direction=d; w.inputs['Scale'].default_value=16; w.inputs['Distortion'].default_value=.6; nt.links.new(v,w.inputs[0]); ws.append(w.outputs[1])
        mx=nt.nodes.new('ShaderNodeMath'); mx.operation='MULTIPLY'; nt.links.new(ws[0],mx.inputs[0]); nt.links.new(ws[1],mx.inputs[1])
        c=lin(col); nt.links.new(ramp(nt,mx.outputs[0],[(0,tuple(x*.7 for x in c[:3])),(1,c)]),p.inputs['Base Color'])
        p.inputs['Roughness'].default_value=.85; p.inputs['Sheen Weight'].default_value=.25; bump(nt,p,mx.outputs[0],.4,.006)
    return f
def pagesm(nt,p):
    v=coord(nt,(1,1,60)); n=noise(nt,v,3,2)
    nt.links.new(ramp(nt,n,[(.35,lin('#cfc6b4')),(.6,lin('#f1ebdf'))]),p.inputs['Base Color']); p.inputs['Roughness'].default_value=.9
M=dict(
 walnut=mat('walnut',wood('#bb9b76','#cdb18d','#dcc5a4',.55)), walnutz=mat('walnutz',wood('#a3764a','#bd9263','#cfa87a',2.2,.35,'z',.4)),
 oak=mat('oak',wood('#8f653e','#a87c51','#bd9367',2.5,.5,'z')), brass=mat('brass',brushed('#dcb06a',.2,'x',1,.35)),
 steel=mat('steel',brushed('#e2e3e3',.12,'x',1,.3)), tile=mat('tile',tile), stone=mat('stone',stone), plaster=mat('plaster',plaster), trim=mat('trim',plain('#f0ece4',.6,bs=.1)),
 table=mat('table',tablem), asphalt=mat('asphalt',asphalt), leaf=mat('leaf',leafm('#33451f','#7d8a4a')), leaf2=mat('leaf2',leafm('#26391f','#586a3a')), grass=mat('grass',leafm('#4a5c2a','#8d9850')),
 soil=mat('soil',plain('#4b4a2c',.95,bs=.4,bscale=30)), glass=mat('glass',thin_glass('#dcebea',.12)), glow=mat('glow',glow),
 yellow=mat('yellow',carpaint('#ffcb1f','#e0a000')), black=mat('black',iron('#8d949a',.36)), conc=mat('conc',plaster), alu=mat('alu',brushed('#d3d7d8',.26,'z')), sky=mat('sky',thin_glass('#cfe6ea',.22)), oakx=mat('oakx',wood('#8f653e','#a87c51','#bd9367',1.6,.5,'x')), rim=mat('rim',wood('#bb9b76','#cdb18d','#dcc5a4',.55,kind='UV')), solar=mat('solar',plain('#17457c',.08,.35,1)), accent=mat('accent',plain('#0e7284',.45)), light=mat('light',lightm(26)), light2=mat('light2',lightm(1.6)), rubber=mat('rubber',plain('#4a4c4f',.82,bs=.5,bscale=50)),
 seat=mat('seat',plain('#58808a',.62,bs=.3,bscale=40)), red=mat('red',plain('#a3160f',.2,0,1)), amber=mat('amber',plain('#e87a08',.2,0,1)), lamp=mat('lamp',plain('#f7f3e8',.12,0,1)),
 white=mat('white',plain('#f3f1ec',.5)), oxcloth=mat('oxcloth',clothm('#0e7284')), pages=mat('pages',pagesm), clock=mat('clock',imgm('clock.png',.35)), plaque=mat('plaque',plaquem),
 pencil=mat('pencil',plain('#e2a21c',.28,0,.8)), rawwood=mat('rawwood',plain('#d9b382',.7,bs=.2)), graphite=mat('graphite',plain('#333336',.35,.5)), eraser=mat('eraser',plain('#b56a62',.8)), cardm=mat('cardm',brushed('#0e7284',.3,'x',.8)), ribbon=mat('ribbon',plain('#c79a55',.6,sheen=.3)))
# ---------- geometry helpers
def add(o,m,parent=None):
    C.objects.link(o)
    if m: o.data.materials.append(M[m])
    if parent: o.parent=parent
    return o
def mesh(name,v,f,m,parent=None,smooth=False):
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); me.update()
    if smooth: me.shade_smooth()
    return add(bpy.data.objects.new(name,me),m,parent)
def bevel(o,w,seg=3):
    b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=seg; b.limit_method='ANGLE'; b.angle_limit=.6; b.harden_normals=True
    o.data.shade_smooth(); return o
def box(x0,x1,y0,y1,z0,z1,m,parent=None,bv=.012,seg=3):
    c=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2); a,b,d=(x1-x0)/2,(y1-y0)/2,(z1-z0)/2
    v=[(sx*a,sy*b,sz*d) for sx in(-1,1) for sy in(-1,1) for sz in(-1,1)]
    f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    o=mesh('box',v,f,m,parent); o.location=c
    return bevel(o,min(bv,a*.9,b*.9,d*.9),seg) if bv else o
def lathe(prof,m,parent=None,loc=(0,0,0),n=96,smooth=True):
    v=[];f=[];k=len(prof)
    for i in range(n):
        a=2*math.pi*i/n
        v+=[(r*math.cos(a),r*math.sin(a),z) for r,z in prof]
    for i in range(n):
        j=(i+1)%n
        f+=[(i*k+q,j*k+q,j*k+q+1,i*k+q+1) for q in range(k-1)]
    o=mesh('lathe',v,f,m,parent); o.location=loc
    if smooth:
        o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=.7)
    return o
def cyl(r,z0,z1,m,parent=None,loc=(0,0,0),bv=.01,n=64):
    b=min(bv,(z1-z0)*.45,r*.5)
    return lathe([(0,z0),(r-b,z0),(r-b*.3,z0+b*.3),(r,z0+b),(r,z1-b),(r-b*.3,z1-b*.3),(r-b,z1),(0,z1)],m,parent,loc,n)
def ring(r0,r1,z0,z1,m,parent=None,bv=.006,n=256):
    b=bv
    return lathe([(r0,z0),(r0,z1-b),(r0+b,z1),(r1-b,z1),(r1,z1-b),(r1,z0),(r0,z0)],m,parent,n=n)
def panel(outer,holes,th,m,mw,parent=None,bv=.007):
    """flat plate in local x,z from polygons, thickness along y; mw matrix"""
    cu=bpy.data.curves.new('panel','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=th/2-bv; cu.bevel_depth=bv; cu.bevel_resolution=1; cu.offset=-bv
    for poly in [outer]+holes:
        s=cu.splines.new('POLY'); s.points.add(len(poly)-1); s.use_cyclic_u=True
        for p,(x,z) in zip(s.points,poly): p.co=(x,z,0,1)
    o=bpy.data.objects.new('panel',cu); add(o,m,parent); o.matrix_local=mw@Matrix.Rotation(math.pi/2,4,'X'); return o
def rect(x0,x1,z0,z1,r=0):
    if not r: return [(x0,z0),(x1,z0),(x1,z1),(x0,z1)]
    out=[]
    for cx,cz,a0 in((x1-r,z0+r,-90),(x1-r,z1-r,0),(x0+r,z1-r,90),(x0+r,z0+r,180)):
        out+=[(cx+r*math.cos(math.radians(a0+t)),cz+r*math.sin(math.radians(a0+t))) for t in(0,30,60,90)]
    return out
def arch(cx,w,z0,z1):
    r=w/2; zc=z1-r
    return [(cx-r,z0),(cx+r,z0)]+[(cx+r*math.cos(t*math.pi/18),zc+r*math.sin(t*math.pi/18)) for t in range(0,19)]
def T(x,y,z,rz=0): return Matrix.Translation((x,y,z))@Matrix.Rotation(rz,4,'Z')
def child(mw,parent):
    e=bpy.data.objects.new('e',None); C.objects.link(e); e.parent=parent; e.matrix_local=mw; return e
def wall(L,outer,wins,mw,parent,th=.09,doors=()):
    """wins: (cx,w,z0,z1,arched)"""
    holes=[arch(c,w,a,b) if k else rect(c-w/2,c+w/2,a,b) for c,w,a,b,k in wins]+[arch(c,w,a,b) for c,w,a,b in doors]
    panel(outer,holes,th,'plaster',mw,parent); e=child(mw,parent)
    for c,w,a,b,k in wins:
        fy=.02; t=.018
        panel(arch(c,w,a,b) if k else rect(c-w/2,c+w/2,a,b),[arch(c,w-2*t,a+t,b-t) if k else rect(c-w/2+t,c+w/2-t,a+t,b-t)],.03,'oak',mw@Matrix.Translation((0,fy,0)),parent,.003)
        box(c-.007,c+.007,fy-.012,fy+.012,a+t,b-t,'oak',e,.002,1)
        for q in ((.36,.7) if b-a>.4 else (.6,)): box(c-w/2+t,c+w/2-t,fy-.01,fy+.01,a+(b-a)*q-.006,a+(b-a)*q+.006,'oak',e,.002,1)
        box(c-w/2,c+w/2,fy+.012,fy+.018,a,b,'glass',e,0)
        box(c-w/2-.035,c+w/2+.035,-th/2-.04,-th/2+.01,a-.035,a,'trim',e,.006)
        if not k: box(c-w/2-.03,c+w/2+.03,-th/2-.018,-th/2+.01,b,b+.04,'trim',e,.005)
        box(c-w/2-.03,c+w/2+.03,.30,.31,a-.03,b+.03,'glow',e,0)
# tiles
def tile_mesh():
    n=8; L=.17; r=.043; v=[];f=[]
    for j,(y,rr,dz) in enumerate(((0,r,.014),(L,r*.86,0))):
        for th in(0,.012):
            v+=[((rr-th)*math.cos(math.pi*i/n),y,(rr-th)*math.sin(math.pi*i/n)*.85+dz) for i in range(n+1)]
    k=n+1
    for i in range(n):
        f+=[(i,i+1,2*k+i+1,2*k+i),(k+i,3*k+i,3*k+i+1,k+i+1),(i,k+i,k+i+1,i+1)]
    me=bpy.data.meshes.new('tile'); me.from_pydata(v,[],f); me.shade_smooth(); me.materials.append(M['tile']); return me
TM=tile_mesh()
def roofplane(p0,u,w,Lu,Lw,parent,clip=None):
    """p0 eave corner, u along eave, w up the slope"""
    u=Vector(u).normalized(); w=Vector(w).normalized(); n=u.cross(w)
    if n.z<0: n=-n
    R=Matrix((u,w,n)).transposed().to_4x4()
    nu=int(Lu/.088); nw=int(Lw/.145)+1; du=Lu/nu; dw=(Lw)/nw
    for i in range(nu):
        for j in range(nw):
            a=(i+.5)*du; b=j*dw-.015
            if clip and not clip(a,b+.08): continue
            o=bpy.data.objects.new('t',TM); C.objects.link(o); o.parent=parent
            o.matrix_local=Matrix.Translation(Vector(p0)+u*a+w*b+n*random.uniform(0,.004))@R@Matrix.Rotation(random.gauss(0,.018),4,'Z')
def slab(pts,th,m,parent):
    n=(Vector(pts[1])-Vector(pts[0])).cross(Vector(pts[2])-Vector(pts[0])).normalized()
    if n.z<0: n=-n
    k=len(pts); v=[Vector(p)-n*th for p in pts]+[Vector(p) for p in pts]
    f=[tuple(range(k))[::-1],tuple(range(k,2*k))]+[(i,(i+1)%k,k+(i+1)%k,k+i) for i in range(k)]
    return mesh('slab',v,f,m,parent)
def gable(x0,x1,y0,y1,z,h,axis,parent,ov=.09):
    """axis = ridge direction"""
    if axis=='x':
        ym=(y0+y1)/2; run=(y1-y0)/2; s=h/run; e=ov
        for sg,ye in((-1,y0),(1,y1)):
            a=(x0-ov,ye+sg*e,z-s*e); b=(x1+ov,ye+sg*e,z-s*e); c=(x1+ov,ym,z+h); d=(x0-ov,ym,z+h)
            slab([a,b,c,d],.045,'oak',parent)
            roofplane(a,(1,0,0),(0,-sg*run,h),x1-x0+2*ov,math.hypot(run+e,h+s*e),parent)
        k=int((x1-x0+2*ov)/.16)
        for i in range(k): 
            o=bpy.data.objects.new('t',TM); C.objects.link(o); o.parent=parent
            o.matrix_local=Matrix.Translation((x0-ov+i*.16+.0,ym,z+h+.012))@Matrix.Rotation(-math.pi/2,4,'Z')@Matrix.Scale(1.25,4)
    else:
        xm=(x0+x1)/2; run=(x1-x0)/2; s=h/run; e=ov
        for sg,xe in((-1,x0),(1,x1)):
            a=(xe+sg*e,y0-ov,z-s*e); b=(xe+sg*e,y1,z-s*e); c=(xm,y1,z+h); d=(xm,y0-ov,z+h)
            slab([a,b,c,d],.045,'oak',parent)
            roofplane(a,(0,1,0),(-sg*run,0,h),y1-y0+ov,math.hypot(run+e,h+s*e),parent)
        k=int((y1-y0+ov)/.16)
        for i in range(k):
            o=bpy.data.objects.new('t',TM); C.objects.link(o); o.parent=parent
            o.matrix_local=Matrix.Translation((xm,y0-ov+i*.16,z+h+.012))@Matrix.Scale(1.25,4)
# ---------- base
root=bpy.data.objects.new('root',None); C.objects.link(root)
TH=.62
disc=lathe([(0,0),(5.08,0),(5.12,.04),(5.12,TH-.05),(5.10,TH-.015),(5.06,TH),(0,TH)],'walnut',root,n=360)
rm=lathe([(5.0,.0),(5.08,0),(5.125,.04),(5.125,TH-.05),(5.105,TH-.012),(5.07,TH+.002),(5.0,TH+.002)],'rim',root,n=360)
uv=rm.data.uv_layers.new()
for p in rm.data.polygons:
    an=[math.atan2(rm.data.vertices[rm.data.loops[l].vertex_index].co.y,rm.data.vertices[rm.data.loops[l].vertex_index].co.x) for l in p.loop_indices]
    w_=max(an)-min(an)>3
    for l,a in zip(p.loop_indices,an):
        c=rm.data.vertices[rm.data.loops[l].vertex_index].co; uv.data[l].uv=((a+(6.28318 if w_ and a<0 else 0))*5.1,c.z+math.hypot(c.x,c.y))
ring(5.12,5.14,.10,.125,'brass',root,.003,360); 
ROOT=child(T(0,0,TH),root)
R0,R1=3.62,4.72; RM=(R0+R1)/2
ring(R0,R1,-.05,.012,'asphalt',ROOT,.004,360)
ring(R0-.035,R0,-.05,.03,'brass',ROOT,.006,360); ring(R1,R1+.035,-.05,.03,'brass',ROOT,.006,360)
def seg(r,wd,a0,a1,z,m,h=.004):
    n=12; v=[];f=[]
    for i in range(n+1):
        a=a0+(a1-a0)*i/n
        for rr in(r-wd/2,r+wd/2):
            v+=[(rr*math.cos(a),rr*math.sin(a),z),(rr*math.cos(a),rr*math.sin(a),z+h)]
    for i in range(n):
        q=i*4; f+=[(q+1,q+3,q+7,q+5),(q,q+1,q+5,q+4),(q+2,q+6,q+7,q+3)]
    f+=[(0,2,3,1),(4*n,4*n+1,4*n+3,4*n+2)]
    mesh('dash',v,f,m,ROOT)
for i in range(44):
    a=2*math.pi*i/44; seg(RM,.03,a,a+.075,.012,'white')
YAW=math.radians(-27)
B=child(T(.02,.40,0,YAW)@Matrix.Scale(1.1,4),ROOT)
BM=T(.02,.40,0,YAW)@Matrix.Scale(1.1,4)
# paving in inner disc: slabs in building frame, grass elsewhere
def inner(x,y,r): 
    p=BM@Vector((x,y,0)); return math.hypot(p.x,p.y)<r
cyl(R0-.04,-.05,.008,'soil',ROOT,n=200)
paved=lambda x,y: (abs(x)<1.42 and -2.05<y<-.8) or (abs(x)<.52 and y<=-2.0)
sx,sy=.236,.236
for i in range(-14,15):
    for j in range(-17,2):
        x=i*sx; y=-.1+j*sy
        if paved(x,y) and all(inner(x+a*sx/2,y+b*sy/2,R0-.045) for a in(-1,1) for b in(-1,1)):
            h=.034+random.uniform(-.003,.003); box(x-sx/2+.005,x+sx/2-.005,y-sy/2+.005,y+sy/2-.005,.0,h,'stone',B,.006,2)
# grass blades
def blades(n,test,hgt,m,parent):
    v=np.zeros((n*3,3));k=0
    while k<n:
        a=random.uniform(0,2*math.pi); r=(R0-.06)*math.sqrt(random.random()); x,y=r*math.cos(a),r*math.sin(a)
        if not test(x,y): continue
        t=random.uniform(0,math.pi); w=.0065; h=hgt*random.uniform(.55,1.25); lx,ly=random.gauss(0,.4)*h,random.gauss(0,.4)*h
        v[k*3]=(x-w*math.cos(t),y-w*math.sin(t),0); v[k*3+1]=(x+w*math.cos(t),y+w*math.sin(t),0); v[k*3+2]=(x+lx,y+ly,h); k+=1
    o=mesh('grass',v.tolist(),[(3*i,3*i+1,3*i+2) for i in range(n)],m,parent)
    at=o.data.attributes.new('rnd','FLOAT','FACE'); at.data.foreach_set('value',np.random.rand(n)); return o
Bi=BM.inverted()
def gtest(x,y):
    p=Bi@Vector((x,y,0)); 
    if (abs(p.x)<1.44+.1 and -2.17<p.y<.1) or (abs(p.x)<.53 and p.y<0): return False
    return not(abs(p.x)<2.64 and -.97<p.y<1.6) and not(p.x>1.3 and p.x<2.64 and -1.6<p.y<1)
blades(170000,gtest,.062,'grass',child(T(0,0,.006),ROOT))
# ---------- building
exec(open('modern.py').read())
# gate pillars, lamps, hedge, benches, flag
for sg in(-1,1):
    px=sg*.62; py=-2.66
    box(px-.085,px+.085,py-.085,py+.085,0,.5,'plaster',B,.012); box(px-.115,px+.115,py-.115,py+.115,.5,.545,'trim',B,.01)
    lathe([(0,0),(.04,0),(.03,.02),(.06,.07),(.045,.12),(0,.135)],'lamp',B,(px,py,.545),32)
    for i in range(7):
        x=px+sg*(.16+.11*i)
        y=py+.02+.0*i
        if inner(x,y,R0-.08):
            cyl(.009,0,.34,'black',B,(x,y,0),.003,12)
    if 1: box(min(px,px+sg*.75),max(px,px+sg*.75),py+.012,py+.028,.29,.305,'black',B,.003)
def lamp(x,y,p=None):
    lathe([(0,0),(.045,0),(.045,.03),(.018,.06),(.012,.12),(.01,.72),(0,.72)],'black',B,(x,y,.03),24)
    lathe([(0,0),(.035,0),(.055,.09),(.05,.1),(0,.1)],'lamp',B,(x,y,.75),24); lathe([(.062,0),(.06,.015),(.02,.05),(0,.055)],'black',B,(x,y,.85),24)
for x,y in((-1.3,-1.95),(1.12,-1.95)): lamp(x,y)
def bench(x,y,r):
    e=child(T(x,y,.034,r),B)
    for i in range(4): box(-.2,.2,-.07+.036*i,-.07+.036*i+.028,.1,.115,'oak',e,.004)
    for s in(-.15,.15): box(s-.01,s+.01,-.06,.06,0,.1,'black',e,.003)
bench(-1.15,-1.62,math.pi/2); bench(-.4,-1.45,0)
# trees
def tree_mesh(n,shape,m,leaf=.03):
    v=[];f=[];pts=[]
    lobes=[(Vector((max(-.3,min(.3,random.gauss(0,.2))),max(-.3,min(.3,random.gauss(0,.2))),random.uniform(-.16,.3))),random.uniform(.24,.40)) for _ in range(15)]
    while len(pts)<n:
        if shape=='round':
            c,r=random.choices(lobes,[q[1]**2 for q in lobes])[0]; d=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized(); p=c+d*r*random.uniform(.72,1.04)
        else:
            t=random.random()**.8; a=random.uniform(0,6.283); r=.17*math.sin(math.pi*min(1,(1-t)*.93+.07))**.7*random.uniform(.7,1.05); p=Vector((r*math.cos(a),r*math.sin(a),t*1.5-.5))
        pts.append(p)
    for p in pts:
        a=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized(); b=a.orthogonal().normalized(); s=leaf*random.uniform(.6,1.2); k=len(v)
        v+=[p-a*s,p+b*s*.5,p+a*s,p-b*s*.5]; f.append((k,k+1,k+2,k+3))
    me=bpy.data.meshes.new('leaves'); me.from_pydata(v,[],f); at=me.attributes.new('rnd','FLOAT','FACE'); at.data.foreach_set('value',np.random.rand(len(f))); me.materials.append(M[m]); return me
TMs=[tree_mesh(24000,'round','leaf') for _ in range(3)]; CY=tree_mesh(9000,'cyp','leaf2',.024)
def branch(p,q,r0,r1,parent):
    d=(q-p); o=lathe([(0,0),(r0,0),((r0+r1)/2*.95,d.length*.5),(r1,d.length),(0,d.length)],'walnutz',parent,n=12); o.matrix_local=Matrix.Translation(p)@d.to_track_quat('Z','Y').to_matrix().to_4x4()
def tree(x,y,s,kind=0,par=B):
    e=child(T(x,y,.01,random.uniform(0,6))@Matrix.Scale(s,4),par)
    o=bpy.data.objects.new('l',TMs[kind] if kind<3 else CY); C.objects.link(o); o.parent=e
    if kind<3:
        o.location=(0,0,1.12); branch(Vector((0,0,0)),Vector((.02,.01,.62)),.055,.035,e)
        for i in range(6):
            a=i*1.05; branch(Vector((.02,.01,.58)),Vector((.32*math.cos(a),.32*math.sin(a),1.0+.1*(i%3))),.028,.009,e)
    else: o.location=(0,0,.62); branch(Vector((0,0,0)),Vector((0,0,.5)),.03,.02,e)
for q in((-2.55,-1.5,.72,0),(-3.0,.5,.72,2),(2.98,-.1,.55,0),(-2.2,2.25,1.05,1),(1.5,2.35,1.05,2),(-.4,2.5,.95,0),(2.7,1.95,.8,1),(-1.75,-2.2,.5,2)): tree(*q)
# hedges along the path
def hedge(x0,x1,y0,y1,h):
    n=int(9000*(x1-x0+.1)*(y1-y0+.1)*6); v=[];f=[]
    for _ in range(n):
        p=[random.uniform(x0,x1),random.uniform(y0,y1),random.uniform(.02,h)]; k=random.choice((0,0,1,1,2,2))
        lo,hi=((x0,x1),(y0,y1),(.02,h))[k]; p[k]=random.choice((lo,hi)) if k<2 else h
        p=Vector(p)+Vector([random.gauss(0,.01) for _ in range(3)]); a=Vector([random.gauss(0,1) for _ in range(3)]).normalized(); b=a.orthogonal(); s=.02; q=len(v)
        v+=[p-a*s,p+b*s*.5,p+a*s,p-b*s*.5]; f.append((q,q+1,q+2,q+3))
    o=mesh('hedge',v,f,'leaf2',B); at=o.data.attributes.new('rnd','FLOAT','FACE'); at.data.foreach_set('value',np.random.rand(len(f)))
    box(x0+.01,x1-.01,y0+.01,y1-.01,0,h-.01,'soil',B,0)
for sg in(-1,1): hedge(*sorted((sg*.62,sg*1.4)),-2.24,-2.12,.17)
# ---------- bus (length along x, front at -x)
def bus(parent):
    L0,L1=-.62,1.22; w=.40; zb=.20; zt=.93; Y='yellow'
    sideW=[rect(L0+.10+i*.262,L0+.10+i*.262+.215,.56,.80,.03) for i in range(1,7)]
    for sg in(-1,1):
        hs=[rect(L0+.07,L0+.31,.24,.82,.03)]+[rect(L0+.36+i*.243,L0+.36+i*.243+.205,.57,.80,.028) for i in range(6)]
        if sg>0: hs=[rect(L0+.08,L0+.31,.55,.82,.03)]+hs[1:]
        # wheel arch cut at rear
        out=[(L0,zb),(.62,zb)]+[(.80-.185*math.cos(t*math.pi/12),.17+.185*math.sin(t*math.pi/12)) for t in range(1,12)]+[(.98,zb),(L1,zb),(L1,zt-.06),(L0,zt-.06)]
        mw=T(0,sg*(w-.015),0)
        panel(out,hs,.03,Y,mw,parent,.006)
        box(L0+.06,L1-.05,sg*w-.02-.006*sg,sg*w-.0-.006*sg+.0,.55,.83,'glass',child(T(0,-sg*.03,0),parent),0)
        for i in range(6):
            x=L0+.36+i*.243; panel(rect(x-.006,x+.211,.564,.806,.032),[rect(x+.010,x+.195,.58,.79,.024)],.012,'black',T(0,sg*(w+.0),0),parent,.003); box(x+.012,x+.193,sg*(w-.004)-.004,sg*(w-.004)+.004,.688,.698,'black',parent,.002,1)
        for z,hh in((.515,.022),(.40,.018),(.30,.018)):
            s0=L0+.33 if sg<0 else L0+.02
            box(s0,(L1-.02 if z>.36 else .60),sg*w-.010,sg*w+.010,z-hh/2,z+hh/2,'black',parent,.004)
        box(s0,L1-.02,sg*w-.004,sg*w+.004,.52,.53,'black',parent,.001,1)
    for sg in(-1,1):
        for i in range(24):
            x=L0+.36+i*.0625
            if x<L1-.03:
                for z in (.545,.835): e=child(Matrix.Translation((x,sg*(w+.0),z))@Matrix.Rotation(-sg*math.pi/2,4,'X'),parent); lathe([(.0065,0),(.005,.004),(0,.0055)],'steel',e,n=10)
    # door leafs (near side)
    for i in range(2):
        a=L0+.075+i*.117; panel(rect(a,a+.112,.245,.815,.02),[rect(a+.018,a+.094,.28,.52,.015),rect(a+.018,a+.094,.55,.79,.015)],.014,'black',T(0,-w+.02,0),parent,.003)
    # roof
    pr=[]; 
    for i in range(25):
        t=math.pi*i/24; c,s=math.cos(t),math.sin(t); pr.append((w*abs(c)**.55*(1 if c>=0 else -1),.12*abs(s)**.7))
    pr=[(w,-.02)]+pr+[(-w,-.02)]
    nx=[(L0+.0,.86),(L0+.015,.95),(L0+.05,1),(L1-.05,1),(L1-.015,.95),(L1,.86)]; k=len(pr)
    v=[(x,y*(.975+.025*(s>.99)),z*s) for x,s in nx for y,z in pr]; f=[(i*k+j,i*k+j+1,(i+1)*k+j+1,(i+1)*k+j) for i in range(len(nx)-1) for j in range(k-1)]+[tuple(range(k)),tuple(range((len(nx)-1)*k,len(nx)*k))[::-1]]
    r=mesh('roof',v,f,Y,parent); r.data.shade_smooth(); r.data.set_sharp_from_angle(angle=.8); r.location=(0,0,zt-.05)
    for x in np.arange(L0+.3,L1-.1,.30): 
        box(x-.006,x+.006,-w*.8,w*.8,zt+.066,zt+.074,Y,parent,.003)
    box(.1,.34,-.12,.12,zt+.066,zt+.092,'trim',parent,.01)
    # front & back
    panel(rect(-w+.02,w-.02,zb,zt-.03,.03),[rect(-w+.06,-.012,.56,.83,.03),rect(.012,w-.06,.56,.83,.03)],.03,Y,T(L0+.015,0,0,-math.pi/2),parent,.006)
    box(L0+.018,L0+.026,-w+.05,w-.05,.54,.84,'glass',parent,0)
    panel(rect(-w+.02,w-.02,zb,zt-.03,.03),[rect(-.12,.12,.3,.82,.03),rect(-w+.06,-.16,.57,.82,.03),rect(.16,w-.06,.57,.82,.03)],.03,Y,T(L1-.015,0,0,math.pi/2),parent,.006)
    box(L1-.03,L1-.02,-w+.05,w-.05,.28,.84,'glass',parent,0)
    # hood
    for sg in(-1,1): box(L0+.33,L1-.02,sg*(w+.002)-.004,sg*(w+.002)+.004,.868,.876,'steel',parent,.002,2)
    box(-1.0,L0-.02,-.004,.004,.541,.551,'steel',parent,.003,2)
    hv=box(-1.06,L0+.01,-.30,.30,.24,.545,Y,parent,.055,6)
    for sg in(-1,1): box(-1.0,L0-.04,sg*.302-.004,sg*.302+.004,.40,.41,'black',parent,.002,1)
    panel(rect(-.19,.19,.27,.47,.03),[],.02,'black',T(-1.062,0,0,-math.pi/2),parent,.004)
    for i in range(6): box(-1.082,-1.07,-.17,.17,.292+i*.028,.302+i*.028,'steel',parent,.003,1)
    for sg in(-1,1):
        e=child(Matrix.Translation((-1.055,sg*.245,.37))@Matrix.Rotation(-math.pi/2,4,'Y'),parent)
        lathe([(0,0),(.055,0),(.055,.02),(.045,.026),(.042,.018),(0,.018)],'steel',e,n=32); lathe([(.042,.014),(.03,.026),(0,.032)],'lamp',e,n=32)
        e=child(Matrix.Translation((-1.055,sg*.245,.465))@Matrix.Rotation(-math.pi/2,4,'Y'),parent); lathe([(.022,0),(.02,.012),(0,.016)],'amber',e,n=24)
        for s in(.5,.78):
            e=child(Matrix.Translation((L0-.0,sg*w*s,.905))@Matrix.Rotation(-math.pi/2,4,'Y'),parent); lathe([(.036,-.02),(.036,.018),(.03,.02)],'black',e,n=24); lathe([(.03,0),(.022,.014),(0,.018)],'red' if s>.6 else 'amber',e,n=24)
        # fender
        n=16; ro,ri=.225,.19; v=[];f=[]
        for i in range(n+1):
            t=math.pi*i/n
            for rr,yy in((ri,.27),(ro,.27),(ro-.0,.415),(ri,.42)): v.append((-rr*math.cos(t),sg*yy,rr*math.sin(t)))
        for i in range(n): f+=[(4*i+a,4*i+(a+1)%4,4*i+4+(a+1)%4,4*i+4+a) for a in range(4)]
        f+=[(0,1,2,3),(4*n+3,4*n+2,4*n+1,4*n)]
        o=mesh('f',v,f,Y,parent); o.location=(-.80,0,.17); bevel(o,.012,3)
        # mirrors
        branch_=lathe([(0,0),(.008,0),(.008,.2),(0,.2)],'black',parent,n=10); branch_.matrix_local=Matrix.Translation((L0+.02,sg*.38,.72))@Matrix.Rotation(-sg*1.1,4,'X')@Matrix.Rotation(-.5,4,'Y')
        box(L0-.10,L0-.07,sg*.56-.035,sg*.56+.035,.72,.86,'black',parent,.012)
        for wx in(-.80,.80):
            e=child(Matrix.Translation((wx,sg*.40,.17))@Matrix.Rotation(-sg*math.pi/2,4,'X'),parent)
            lathe([(.095,-.09),(.15,-.09),(.166,-.075),(.17,-.05),(.17,-.01),(.164,.008),(.148,.016),(.11,.014),(.10,.005)],'rubber',e,n=64)
            lathe([(.104,.006),(.098,.012),(.09,.0),(.06,-.02),(.045,-.016),(.04,.01),(.03,.018),(0,.02)],'steel',e,n=48)
            for i in range(8):
                a=i*math.pi/4; lathe([(.006,0),(.006,.01),(0,.012)],'steel',e,(.056*math.cos(a),.056*math.sin(a),-.014),8)
    box(-1.12,-1.07,-.37,.37,.17,.255,'black',parent,.018,4); box(L1,L1+.045,-.4,.4,.17,.26,'black',parent,.016,4)
    for sg in(-1,1): 
        e=child(Matrix.Translation((L1,sg*.31,.42))@Matrix.Rotation(math.pi/2,4,'Y'),parent); lathe([(.04,0),(.03,.012),(0,.016)],'red',e,n=24)
    # floor, seats
    box(-1.0,L1-.03,-.3,.3,.13,.2,'black',parent,.01); box(L0+.02,L1-.03,-w+.04,w-.04,.2,.24,'alu',parent,0)
    box(L0+.1,L1-.1,-.3,.3,.86,.87,'light2',parent,0); box(L0+.05,L1-.05,-.012,.012,.26,.84,'white',parent,0)
    for i in range(6):
        for sg in(-1,1): box(L0+.42+i*.25,L0+.47+i*.25,sg*.22-.13,sg*.22+.13,.24,.68,'seat',parent,.02)
aB=math.radians(-77)
BUS=child(T(RM*math.cos(aB),RM*math.sin(aB),.014,aB+math.pi/2+.02)@Matrix.Scale(1.08,4),ROOT); bus(BUS)
# stop post by the bus road + brass studs = stops
for a in(-20,-48,-150,170): 
    a=math.radians(a); lathe([(0,0),(.075,0),(.075,.012),(.06,.022),(0,.024)],'brass',ROOT,((R1+.2)*math.cos(a),(R1+.2)*math.sin(a),0),32)
# plaque curved on rim
n=40; hw_=.27; a0=-math.pi/2-hw_; v=[];f=[]; r=5.142
for i in range(n+1):
    a=a0+2*hw_*i/n
    v+=[(r*math.cos(a),r*math.sin(a),.165),(r*math.cos(a),r*math.sin(a),.525),(5.10*math.cos(a),5.10*math.sin(a),.165),(5.10*math.cos(a),5.10*math.sin(a),.525)]
for i in range(n): q=4*i; f+=[(q,q+4,q+5,q+1),(q+1,q+5,q+7,q+3),(q,q+2,q+6,q+4)]
f+=[(0,1,3,2),(4*n,4*n+2,4*n+3,4*n+1)]
pl=mesh('plaque',v,f,'plaque',root); uv=pl.data.uv_layers.new()
for l in pl.data.loops: vi=l.vertex_index; uv.data[l.index].uv=((vi//4)/n,vi%2)
# ---------- table + camera
mesh('table',[(-300,-300,0),(300,-300,0),(300,300,0),(-300,300,0)],[(0,1,2,3)],'table')
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); C.objects.link(cam); S.camera=cam
EL=math.radians(37); DIST=78; WU=10.75  # world units across the width at target
cam.data.sensor_fit='HORIZONTAL'; cam.data.angle=2*math.atan(WU/2/DIST); cam.data.clip_end=1000
fw=Vector((0,math.cos(EL),-math.sin(EL))); upv=Vector((0,math.sin(EL),math.cos(EL)))
# disc centre should be at screen y = 318/844
upp=WU/390
tgt=Vector((0,0,TH)); 
cam.location=tgt-fw*DIST; cam.rotation_euler=(math.pi/2-EL,0,0)
cam.data.shift_y=-(844/2-284)*upp/WU   # keep axis on the disc, shift the frame
def place(px,py,z=0):
    d=(fw+Vector((1,0,0))*((px-195)*upp/DIST)+upv*(-(py-284)*upp/DIST)); t=(z-cam.location.z)/d.z; return cam.location+d*t
# ---------- objects on the table
px={'hw':321,'fees':195,'news':69}; PY=676
def at(k,dy=0,rz=0,s=1): p=place(px[k],PY+dy); return child(T(p.x,p.y,0,rz)@Matrix.Scale(s,4),None)
nb=at('hw',7,math.radians(24),.93)
w,h_,t=.80,1.06,.13
box(-w,w,-h_,h_,.0,.035,'oxcloth',nb,.015); box(-w+.05,w-.04,-h_+.05,h_-.05,.035,.035+t*1.5,'pages',nb,.006); zt=.035+t*1.5
box(-w,w,-h_,h_,zt,zt+.035,'oxcloth',nb,.015); 
sp=box(-w-.02,-w+.03,-h_,h_,.0,zt+.035,'oxcloth',nb,.02)
box(w-.26,w-.19,-h_-.008,h_+.008,-.0,zt+.045,'ribbon',nb,.01)
box(-.36,.26,.28,.62,zt+.033,zt+.041,'pages',nb,.004)
def pencil(par,mw):
    e=child(mw,par); r=.058; L=1.75
    hx=lambda r_,z:[(r_*math.cos(i*math.pi/3),r_*math.sin(i*math.pi/3),z) for i in range(6)]
    v=hx(r,0)+hx(r,L-.32); o=mesh('p',v,[(i,(i+1)%6,6+(i+1)%6,6+i) for i in range(6)]+[tuple(range(6))[::-1],tuple(range(6,12))],'pencil',e); bevel(o,.01,3)
    lathe([(r*.93,L-.32),(.018,L-.05)],'rawwood',e,n=40); lathe([(.018,L-.05),(.004,L),(0,L)],'graphite',e,n=20)
    lathe([(r*1.02,.0),(r*1.02,-.03),(r*1.07,-.04),(r*1.02,-.05),(r*1.07,-.06),(r*1.02,-.07),(r*1.07,-.08),(r*1.02,-.09),(r*1.02,-.17)],'brass',e,n=40); lathe([(r*.95,-.15),(r*.95,-.27),(r*.8,-.30),(0,-.31)],'eraser',e,n=40)
pencil(nb,Matrix.Translation((-.42,-.72,zt+.035+.052))@Matrix.Rotation(math.radians(-24),4,'Z')@Matrix.Rotation(-math.pi/2,4,'X'))
# fees: coins, plain brass & steel
def coin(par,x,y,z,r=.36,m='brass',tilt=None):
    t=.062; pr=[(0,.012),(r*.80,.012),(r*.84,.004),(r*.95,.0),(r,.008),(r,t-.008),(r*.95,t),(r*.84,t-.004),(r*.80,t-.014),(r*.42,t-.014),(r*.40,t-.004),(r*.36,t-.004),(r*.34,t-.014),(0,t-.014)]
    n=180; v=[];f=[];k=len(pr)
    for i in range(n):
        a=2*math.pi*i/n
        for rr,zz in pr: q=rr-(.006 if (rr>=r and i%3==0) else 0); v.append((q*math.cos(a),q*math.sin(a),zz))
    for i in range(n): j=(i+1)%n; f+=[(i*k+q,j*k+q,j*k+q+1,i*k+q+1) for q in range(k-1)]
    o=mesh('coin',v,f,m,par); o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=.5)
    o.matrix_local=Matrix.Translation((x,y,z))@(tilt or Matrix.Rotation(random.uniform(0,6),4,'Z')); return o
fe=at('fees',16,math.radians(-14),1.0)
box(-.72,.72,-.20,.26,0,.17,'walnut',fe,.03,4)
cd=child(Matrix.Translation((0,.03,.10))@Matrix.Rotation(math.radians(-16),4,'X'),fe)
panel(rect(-.80,.80,0,1.02,.09),[],.034,'cardm',Matrix.Identity(4),cd,.008)
panel(rect(-.60,-.36,.50,.70,.03),[],.012,'brass',T(0,-.019,0),cd,.003)
for z in(.565,.635): box(-.60,-.36,-.028,-.0245,z-.004,z+.004,'accent',cd,0)
box(-.482,-.474,-.028,-.0245,.50,.70,'accent',cd,0)
for z,l in((.30,.62),(.20,.38)): box(-.60,-.60+l,-.022,-.0165,z-.016,z+.016,'brass',cd,.002,1)
for r_ in(.05,.09,.13):
    v=[];f=[];n=14
    for i in range(n+1):
        a=math.radians(-42+84*i/n)
        for q in(r_-.009,r_+.009): v.append((.40+q*math.cos(a),-.0185,.60+q*math.sin(a)))
    f=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(n)]; mesh('w',v,f,'brass',cd)
# news: hand bell
be=at('news',18,0,.86)
bl=child(Matrix.Identity(4),be)
lathe([(.0,1.02),(.10,1.02),(.20,.98),(.30,.88),(.345,.72),(.37,.52),(.42,.32),(.52,.14),(.62,.045),(.645,.02),(.64,.0),(.61,.0),(.58,.03),(.47,.15),(.38,.33),(.33,.52),(.30,.72),(.25,.86),(0,.95)],'brass',bl,n=160)
for z,rr in((.36,.412),(.10,.557)):
    lathe([(rr-.01,z-.018),(rr+.012,z-.010),(rr+.012,z+.006),(rr-.02,z+.02)],'brass',bl,n=160)
lathe([(.0,1.0),(.13,1.0),(.14,1.03),(.11,1.07),(.085,1.09),(.085,1.13),(0,1.13)],'brass',bl,n=80)
lathe([(.0,1.12),(.075,1.12),(.082,1.18),(.07,1.26),(.085,1.36),(.125,1.52),(.14,1.68),(.125,1.80),(.09,1.88),(.10,1.93),(.115,1.99),(.10,2.06),(.05,2.11),(0,2.12)],'walnutz',bl,n=80)
# ---------- light
wd=bpy.data.worlds.new('w'); S.world=wd
try: wd.use_nodes=True
except Exception: pass
nt=wd.node_tree; bg=[n for n in nt.nodes if n.type=='BACKGROUND'][0]; en=nt.nodes.new('ShaderNodeTexEnvironment')
en.image=bpy.data.images.load(INTERIOR); mp=nt.nodes.new('ShaderNodeMapping'); tc=nt.nodes.new('ShaderNodeTexCoord')
mp.inputs['Rotation'].default_value=(0,0,math.radians(float(os.environ.get('ENVR','200')))); nt.links.new(tc.outputs['Generated'],mp.inputs[0]); nt.links.new(mp.outputs[0],en.inputs[0]); hs=nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value=.18; nt.links.new(en.outputs[0],hs.inputs['Color']); e2=nt.nodes.new('ShaderNodeTexEnvironment'); e2.image=bpy.data.images.load(INTERIOR.replace('interior','courtyard')); nt.links.new(mp.outputs[0],e2.inputs[0])
h2=nt.nodes.new('ShaderNodeHueSaturation'); h2.inputs['Saturation'].default_value=.55; h2.inputs['Value'].default_value=1.0; nt.links.new(e2.outputs[0],h2.inputs['Color'])
lp=nt.nodes.new('ShaderNodeLightPath'); mw_=nt.nodes.new('ShaderNodeMix'); mw_.data_type='RGBA'; nt.links.new(lp.outputs['Is Glossy Ray'],mw_.inputs[0]); nt.links.new(hs.outputs[0],mw_.inputs[6]); nt.links.new(h2.outputs[0],mw_.inputs[7]); nt.links.new(mw_.outputs[2],bg.inputs[0]); bg.inputs[1].default_value=float(os.environ.get('ENV','.62'))
sun=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN')); C.objects.link(sun); sun.data.energy=float(os.environ.get('SUN','3.6')); sun.data.angle=math.radians(4.5); sun.data.color=(1,.945,.87)
d=Vector((.72,.42,-.74)); sun.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
for loc,size,en_ in (((-9,-7,11),(1.6,14),420),((7,-12,9),(1.2,12),260),((-3,15,13.5),(16,1.1),900),((2,15,10.2),(12,.5),420),((-13,6,9),(1.2,10),500)):
    a=bpy.data.lights.new('strip','AREA'); a.shape='RECTANGLE'; a.size,a.size_y=size; a.energy=en_; ao=bpy.data.objects.new('strip',a); C.objects.link(ao); ao.location=loc; ao.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler(); ao.visible_diffuse=False; ao.visible_camera=False
# ---------- render
r=S.render; r.engine='CYCLES'; cy_=S.cycles; cy_.samples=SPP; cy_.use_denoising=True; cy_.denoiser='OPENIMAGEDENOISE'; cy_.use_adaptive_sampling=True; cy_.adaptive_threshold=.015
cy_.max_bounces=8; cy_.transmission_bounces=6; cy_.diffuse_bounces=3; cy_.glossy_bounces=4; cy_.caustics_reflective=False; cy_.caustics_refractive=False; cy_.sample_clamp_indirect=6
r.resolution_x=W; r.resolution_y=H; r.resolution_percentage=SCALE; r.threads_mode='AUTO'; r.use_persistent_data=False
if CROP:
    a,b,c_,d_=map(float,CROP.split(',')); r.use_border=True; r.use_crop_to_border=True; r.border_min_x=a; r.border_max_x=c_; r.border_min_y=1-d_; r.border_max_y=1-b
S.view_settings.view_transform=os.environ.get('VT','Khronos PBR Neutral'); S.view_settings.look='None'; S.view_settings.exposure=float(os.environ.get('EXP','-0.2'))
r.image_settings.file_format='PNG'; r.filepath=os.path.abspath(OUT); r.film_transparent=False
bpy.ops.render.render(write_still=True)
