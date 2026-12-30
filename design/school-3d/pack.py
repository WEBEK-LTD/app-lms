"""The rendered layers (out/) to the app's and the website's pictures."""
import json,os,sys
import numpy as np
from PIL import Image
APP,WEB=sys.argv[1:3]; os.makedirs(APP,exist_ok=True); os.makedirs(WEB,exist_ok=True)
def load(n): return np.asarray(Image.open(f'out/{n}.png').convert('RGBA')).astype(np.float32)/255
def save(a,name,web=False,q=86,scale=1.0):
    im=Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8),'RGBA')
    if scale!=1: im=im.resize((round(im.width*scale),round(im.height*scale)),Image.LANCZOS)
    for d in [APP]+([WEB] if web else []): im.save(f'{d}/{name}.webp',quality=q,alpha_quality=90,method=6)
    return os.path.getsize(f'{APP}/{name}.webp')
def clean(a,lo=.035):
    al=a[...,3]; al=np.where(al<lo,0,al); al=np.clip((al-lo*np.exp(-al*20))/(1),0,1); a=a.copy(); a[...,3]=al; a[al==0,:3]=0; return a
def soft(a,by=.6):
    """The shadows on the page, a little lighter than the render's."""
    l=np.clip((a[...,:3].max(-1)-.12)/.2,0,1); a=a.copy(); a[...,3]*=np.where(a[...,3]<.97,by+(1-by)*l,1); return a
def feather(a,n=26,sides='lrtb'):
    h,w=a.shape[:2]; f=np.ones((h,w),np.float32); rx=np.minimum(np.arange(w)/n,1); ry=np.minimum(np.arange(h)/n,1)
    if 'l' in sides: f*=rx[None]
    if 'r' in sides: f*=rx[::-1][None]
    if 't' in sides: f*=ry[:,None]
    if 'b' in sides: f*=ry[::-1][:,None]
    a=a.copy(); a[...,3]*=f; return a
tot=0
base=feather(soft(clean(load('base'),.012)),30,'tb'); tot+=save(base,'model',True)
m=load('mask'); front=base.copy(); front[...,3]=m[...,3]; front[front[...,3]==0,:3]=0; tot+=save(front,'front')
for n in('homework','fees','news'):
    o=feather(soft(clean(load('o_'+n),.012)),24)
    if n!='news':
        k=load('m_'+n)[...,3]; paint=o.copy(); paint[...,3]=k; paint[k==0,:3]=0
        L=paint[...,:3]; g=L.max(-1,keepdims=True); g=g/np.percentile(g[k>.98],80); paint[...,:3]=np.clip(g,0,1)
        tot+=save(paint,n+'_paint',True)
        o[...,3]=np.where(k>.98,0,o[...,3]) if False else np.clip(o[...,3]-k*(k>.995),0,1)
        rgb=o[...,:3]; o[o[...,3]==0,:3]=0
    tot+=save(o,n,True)
meta=json.load(open('out/meta.json')) if os.path.exists('out/meta.json') else {}
from PIL import ImageFilter
def bus(a):
    """The bus as it is; round it only its soft shadow, without the render's grain."""
    raw=a[...,3]; gray=lambda x:Image.fromarray((np.clip(x,0,1)*255).astype(np.uint8)); num=lambda i:np.asarray(i).astype(np.float32)/255
    solid=num(gray(raw>.9).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(9)))>.5
    near=num(gray(solid).filter(ImageFilter.BoxBlur(34)))
    # The bus with its own edge and the shade right under it, melting into the cleaned shadow.
    m=np.clip(num(gray(solid).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(3)))*1.6-.3,0,1)
    dark=a[...,:3].max(-1)<.35
    sh=num(gray(np.where(dark|~solid,raw,.75)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(2.2)))
    sh=np.clip((sh-.07)/.93,0,1)*np.clip(near*14,0,1)*.85
    out=a.copy(); out[...,3]=m*raw+(1-m)*sh; out[...,:3]*=m[...,None]; out[out[...,3]<.012]=0
    return out
rows=[]; web=None
for i in range(90):
    p=f'out/bus{i:02d}.png'
    if not os.path.exists(p) or str(i) not in meta: continue
    x,y,x0,y0,back=meta[str(i)]; a=bus(load(f'bus{i:02d}'))
    ys,xs=np.where(a[...,3]>.02); l,r,t,b=xs.min(),xs.max()+1,ys.min(),ys.max()+1; a=a[t:b,l:r]
    # keep to the bus and its shadow: nothing of the model's far noise
    tot+=save(a,f'bus_{i:02d}',q=72)
    rows.append((x,y-380,int(x0+l),int(y0-380+t),back))
    if i==19:
        full=np.zeros((912,1170,4),np.float32); Y=y0-380+t; X=x0+l; full[Y:Y+a.shape[0],X:X+a.shape[1]]=a; Image.fromarray((full*255+.5).astype(np.uint8),'RGBA').save(f'{WEB}/bus.webp',quality=86,method=6)
print('total KB',tot//1024,'frames',len(rows)); json.dump(rows,open('rows.json','w'))
# The bus's places, for the app (studio_school_model_places.dart).
if len(rows)==90:
    with open('places.dart','w') as f:
        f.write("import 'dart:ui';\n\n/// 312 Written by design/school-3d/pack.py: where the bus's pictures lie over\n/// the model's, in its pixels.\n\n/// One of the bus's pictures: the bus's own place on the road, the picture's\n/// corner, and whether the school stands in front of it there.\ntypedef SchoolBusPlace = ({Offset centre, Offset at, bool behind});\n\n/// The school's name on the brass plaque.\nconst schoolPlaque = Rect.fromLTWH(452, 828, 266, 36);\n\nconst schoolBusPlaces = <SchoolBusPlace>[\n")
        for x,y,l,t,b in rows: f.write(f"  (centre: Offset({x:.1f}, {y:.1f}), at: Offset({int(l)}, {int(t)}), behind: {'true' if b else 'false'}),\n")
        f.write("];\n")
