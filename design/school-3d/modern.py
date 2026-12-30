WH='conc'
box(-2.62,2.62,-.95,1.6,0,.07,'stone',B,.01)
def curtain(mw,w,z0,z1,step,parent=B,fins=False,rail=True):
    e=child(mw,parent); n=max(1,round(w/step)); d=w/n
    box(-w/2,w/2,-.006,.006,z0,z1,'glass',e,0)
    for i in range(n+1): box(-w/2+i*d-.009,-w/2+i*d+.009,-.022,.022,z0,z1,'alu',e,.003,1)
    for z in (z0+.01,z1-.012)+((z0+(z1-z0)*.72,) if rail else ()): box(-w/2,w/2,-.02,.02,z-.009,z+.009,'alu',e,.003,1)
    if fins:
        k=int(w/.075)
        for i in range(k+1):
            x=-w/2+i*w/k
            if fins(x/w+.5): box(x-.011,x+.011,-.15,-.06,z0-.0,z1+.0,'oak',e,.004,2)
def desks(x0,x1,y0,y1,z,sx=.36,sy=.34):
    for x in np.arange(x0,x1,sx):
        for y in np.arange(y0,y1,sy):
            box(x-.1,x+.1,y-.05,y+.05,z+.135,z+.15,'oak',B,.003,1)
            for a in(-.085,.085): box(x+a-.006,x+a+.006,y-.04,y+.04,z,z+.135,'alu',B,0)
            box(x-.05,x+.05,y+.09,y+.17,z+.085,z+.098,'accent',B,.004,1); box(x-.05,x+.05,y+.165,y+.178,z+.1,z+.2,'accent',B,.004,1); box(x-.006,x+.006,y+.12,y+.14,z,z+.085,'alu',B,0)
def strips(x0,x1,y0,y1,z,n=2):
    for i in range(n):
        y=y0+(y1-y0)*(i+.5)/n; box(x0,x1,y-.02,y+.02,z-.012,z-.002,'light',B,0)
# --- ground floor: glazed, set back
g0,g1=.07,.86
curtain(T(-.62,.0,0),3.56,g0,g1,.297); curtain(T(-2.4,.72,0,-math.pi/2),1.44,g0,g1,.29)
box(-2.4,1.16,1.40,1.47,g0,g1,WH,B,.008); box(-2.36,1.1,1.33,1.40,g0,g1-.02,'oak',B,.004); box(-.75,-.70,.35,1.4,g0,g1-.02,WH,B,.004)
desks(-2.1,-.9,.35,1.2,g0); strips(-2.3,-.85,.1,1.3,g1-.0,3); strips(-.6,1.0,.1,1.3,g1,2)
box(-.25,.45,.85,1.0,g0,g0+.24,'oak',B,.01); box(-.28,.48,.83,1.02,g0+.24,g0+.262,WH,B,.004)
# --- upper volume: thick white frame cantilevering forward
u0,u1=.86,1.78; ux0,ux1=-2.62,1.18; uy0,uy1=-.70,1.52; fr=.085
box(ux0,ux1,uy0,uy1,u0,u0+fr,WH,B,.010); box(ux0,ux1,uy0,uy1,u1-fr,u1,WH,B,.010)
box(ux0,ux0+fr,uy0,.0,u0+fr-.01,u1-fr+.01,WH,B,.010); box(ux0,ux0+fr,1.05,uy1,u0+fr-.01,u1-fr+.01,WH,B,.010)
box(ux1-fr,ux1,uy0,uy1,u0+fr-.01,u1-fr+.01,WH,B,.010); box(ux0,ux1,uy1-.07,uy1,u0+fr-.01,u1-fr+.01,WH,B,.008)
curtain(T((ux0+ux1)/2,uy0+.20,0),ux1-ux0-2*fr,u0+fr,u1-fr,.303,B,lambda t:(t<.36 or t>.83))
curtain(T(ux0+.05,.525,0,-math.pi/2),1.05,u0+fr,u1-fr,.26)
box(ux0+fr,ux1-fr,1.36,1.45,u0+fr,u1-fr,'oak',B,.004)
for x in(-1.35,-.05): box(x-.02,x+.02,-.42,1.4,u0+fr,u1-fr,WH,B,.003)
desks(-2.35,-1.5,-.25,1.1,u0+fr); desks(-1.12,-.2,-.25,1.1,u0+fr); desks(.2,1.0,-.25,1.1,u0+fr)
strips(ux0+.2,ux1-.2,uy0+.35,1.3,u1-fr,3)
for x in(-2.45,-1.25,-.05,1.02): cyl(.032,.07,u0,WH,B,(x,-.55,0),.003,32)
# roof terrace
box(ux0+.02,ux1-.02,uy0+.02,uy1-.02,u1-.02,u1+.006,'stone',B,0)
for a in((ux0,ux1,uy0,uy0+.05),(ux0,ux1,uy1-.05,uy1),(ux0,ux0+.05,uy0,uy1),(ux1-.05,ux1,uy0,uy1)): q=.004 if a[3]-a[2]>1 else 0; box(a[0]+q,a[1]-q,a[2]+q,a[3]-q,u1-.01-q,u1+.075-q,WH,B,.008)
for i in range(4):
    for j in range(2):
        e=child(T(-2.2+i*.42,.35+j*.62,u1+.05)@Matrix.Rotation(math.radians(18),4,'X'),B)
        box(-.19,.19,-.24,.24,0,.018,'alu',e,.004,1); box(-.18,.18,-.23,.23,.012,.0205,'solar',e,0)
        for q in range(1,4): box(-.18+q*.09-.0015,-.18+q*.09+.0015,-.23,.23,.0205,.0215,'alu',e,0)
        for q in range(1,6): box(-.18,.18,-.23+q*.0767-.0015,-.23+q*.0767+.0015,.0205,.0215,'alu',e,0)
        for s in(-.15,.15): box(s-.006,s+.006,.2,.215,-.13,.0,'alu',e,0)
def roofgarden(x0,x1,y0,y1,z):
    n=int((x1-x0)*(y1-y0)*22000); v=[]
    for _ in range(n):
        x,y=random.uniform(x0,x1),random.uniform(y0,y1); t=random.uniform(0,3.14); h=.05*random.uniform(.5,1.5); w=.007
        v+=[(x-w*math.cos(t),y-w*math.sin(t),z),(x+w*math.cos(t),y+w*math.sin(t),z),(x+random.gauss(0,.4)*h,y+random.gauss(0,.4)*h,z+h)]
    o=mesh('rg',v,[(3*i,3*i+1,3*i+2) for i in range(n)],'grass',B); at=o.data.attributes.new('rnd','FLOAT','FACE'); at.data.foreach_set('value',np.random.rand(n)); box(x0,x1,y0,y1,z-.03,z+.004,'soil',B,0)
roofgarden(-.42,1.10,.55,1.44,u1+.03); box(-.46,-.42,.5,1.47,u1,u1+.07,'oak',B,.005); box(-.46,1.13,.5,.54,u1,u1+.07,'oak',B,.005)
for i in range(26): box(-2.55+0*i,1.12,-.62+i*.0405-.0,-.62+i*.0405+.034,u1,u1+.012,'oak',B,.003,1) if i<17 else None
# glass balustrade
box(ux0+.06,ux1-.06,uy0+.022,uy0+.03,u1+.07,u1+.27,'glass',B,0); box(ux0+.05,ux1-.05,uy0+.012,uy0+.038,u1+.265,u1+.285,'alu',B,.004)
# --- right wing: timber hall, towards the street
hx0,hx1,hy0,hy1,hz=1.36,2.62,-1.55,1.5,1.30
box(hx0,hx1,hy0,hy1,hz-.10,hz,WH,B,.010); box(hx0,hx1,hy0,hy1,0,.09,WH,B,.010)
for x in(hx0,hx1-.075): 
    if x==hx0: box(x,x+.075,hy0,-1.42,.08,hz-.09,WH,B,.01); box(x,x+.075,-.2,hy1,.08,hz-.09,WH,B,.008); curtain(T(x+.05,-.81,0,-math.pi/2),1.22,.09,hz-.1,.305)
    else:
        wl=(hy1-hy0)/2; cs=[hy0+.05+(k*13+4)*.077-(hy0+wl) for k in range(3)]; panel(rect(-wl,wl,.08,hz-.09),[rect(c-.2,c+.2,.31,1.01) for c in cs],.05,WH,T(x+.025,hy0+wl,0,math.pi/2),B,.004)
        for i in range(39): y=hy0+.05+i*.077; (box(x+.05,x+.085,y-.024,y+.024,.10,hz-.11,'oak',B,.005,2) if not(.12<(i%13)/13<.5) else None)
        for k in range(3): y=hy0+.05+(k*13+4)*.077; box(x+.048,x+.058,y-.2,y+.2,.32,1.0,'glass',B,0); panel(rect(-.215,.215,.30,1.02),[rect(-.195,.195,.32,1.0)],.05,'alu',T(x+.06,y,0,math.pi/2),B,.004)
box(hx0,hx1,hy1-.07,hy1,.08,hz-.09,WH,B,.008)
curtain(T((hx0+hx1)/2,hy0+.17,0),hx1-hx0-.15,.09,hz-.1,.277)
box(hx0+.1,hx1-.1,hy1-.5,hy1-.42,.09,hz-.1,'oak',B,.004); strips(hx0+.15,hx1-.15,hy0+.4,hy1-.6,hz-.1,5)
for j in range(4):
    for i in range(5): x=hx0+.25+i*.19; y=-.95+j*.36; box(x-.06,x+.06,y-.05,y+.05,.17,.185,'accent',B,.005,1); box(x-.06,x+.06,y+.045,y+.06,.18,.30,'accent',B,.005,1); box(x-.006,x+.006,y-.01,y+.01,.09,.17,'alu',B,0)
for a in((hx0,hx1,hy0,hy0+.05),(hx0,hx1,hy1-.05,hy1),(hx0,hx0+.05,hy0,hy1),(hx1-.05,hx1,hy0,hy1)): q=.004 if a[3]-a[2]>1 else 0; box(a[0]+q,a[1]-q,a[2]+q,a[3]-q,hz-.012-q,hz+.07-q,WH,B,.008)
roofgarden(hx0+.06,hx1-.06,hy0+.06,hy1-.06,hz+.02)
for y in(-.95,-.15,.65): 
    box(1.78,2.2,y-.2,y+.2,hz,hz+.13,WH,B,.01); box(1.81,2.17,y-.17,y+.17,hz+.125,hz+.140,'sky',B,.004)
# --- clock blade
tx0,tx1,ty0,ty1,tz=1.02,1.52,-.92,-.70,2.72
box(tx0,tx1,ty0,ty1,.0,tz,WH,B,.012)
for sg,yy in((1,ty0),(-1,ty1)):
    e=child(T((tx0+tx1)/2,yy,2.36)@Matrix.Rotation(math.pi/2 if sg>0 else -math.pi/2,4,'X'),B)
    lathe([(.19,-.01),(.19,.022),(.178,.026),(.172,.012)],'brass',e,n=96)
    n=64; v=[(0,0,.012)]+[(.174*math.cos(2*math.pi*i/n),.174*math.sin(2*math.pi*i/n),.012) for i in range(n)]
    fc=mesh('face',v,[(0,i+1,(i+1)%n+1) for i in range(n)],'clock',e); uv=fc.data.uv_layers.new()
    for l in fc.data.loops: c=fc.data.vertices[l.vertex_index].co; uv.data[l.index].uv=(.5+c.x/.348,.5+c.y/.348)
# entrance: canopy + double door + steps
box(.30,1.02,-1.12,-.02,.80,.845,'oakx',B,.006)
for a in(.42,.70): box(a,a+.26,-.03,.02,.09,.74,'oak',B,.008); box(a+(.22 if a<.5 else .03),a+(.235 if a<.5 else .045),-.06,-.045,.3,.55,'brass',B,.004)
for i in range(2): box(-1.4-.12*i,1.02,-1.10-.13*i,-.9,.0,.064-.03*(i),'stone',B,.006)
# small sports court, left of the yard
c=child(T(-2.18,-1.52,0),B)
