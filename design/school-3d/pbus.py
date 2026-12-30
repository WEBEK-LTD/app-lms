exec(open('passes.py').read())
import json
bpy.context.view_layer.update()
only(model|busm|{table})
for o in model|{table}: o.is_shadow_catcher=True
I=int(sys.argv[1]) if len(sys.argv)>1 else None; N=90; bw,bh=440,360; meta={}
for k in range(N):
    d=-k*4.0; a=math.radians(d); busat(d); back=math.sin(a)>-.1
    for o in inner: o.visible_camera=not back
    x,y=px((RM*math.cos(a),RM*math.sin(a),TH+.4)); X0=int(round(x))-bw//2; Y0=int(round(y))-bh//2; meta[k]=(x,y,X0,Y0,back)
    X1=max(0,X0); X2=min(W,X0+bw)
    meta[k]=(x,y,X1,Y0,back)
    if I is None or k%2==I: shoot('bus%02d'%k,(X1,Y0,X2,Y0+bh),32)
json.dump(meta,open('out/meta.json','w'))
