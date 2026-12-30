exec(open('passes.py').read())
bpy.context.view_layer.update()
only(model|{table}); table.is_shadow_catcher=True; shoot('base',HERO,110)
for o in model-inner: o.is_holdout=True
table.is_shadow_catcher=False; table.is_holdout=True; shoot('mask',HERO,24)
table.is_holdout=False; table.is_shadow_catcher=True
M['wcloth']=mat('wcloth',clothm('#b4b4b4')); M['wcard']=mat('wcard',brushed('#b4b4b4',.3,'x',.8))
swap={M['oxcloth']:M['wcloth'],M['cardm']:M['wcard'],M['accent']:M['wcard']}
PAINT=[M[n] for n in('wcloth','wcard')]
for n,c in(('homework',321),('fees',195),('news',69)):
    only(objs[n]|{table}); 
    for o in objs[n]:
        for sl in range(len(o.data.materials)): o.data.materials[sl]=swap.get(o.data.materials[sl],o.data.materials[sl])
    b=((c-65)*3,622*3,(c+65)*3,726*3); shoot('o_'+n,b,96)
    if n!='news':
        table.is_shadow_catcher=False
        for o in objs[n]: o.is_holdout=o.data.materials[0] not in PAINT
        table.is_holdout=True; shoot('m_'+n,b,24); table.is_holdout=False; table.is_shadow_catcher=True
