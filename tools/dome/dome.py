# 街のスノードームを描く（Blender 5.1）。使い方は README.md
import bpy, sys, math, random, time
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:]; out=a[0]; size=int(a[1]); spp=int(a[2]); total=int(a[3]); keys=a[5].split(',')
frames=[int(x) for x in a[4].split(',')]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; random.seed(4)
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]
    return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]+[1]
M={}
def mat(h,rough=.85,emit=0):
    k=(h,rough,emit)
    if k in M: return M[k]
    m=bpy.data.materials.new(h); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(h); b.inputs['Roughness'].default_value=rough
    if emit: b.inputs['Emission Color'].default_value=lin(h); b.inputs['Emission Strength'].default_value=emit
    M[k]=m; return m
root=bpy.data.objects.new('root',None); sc.collection.objects.link(root)
def fin(o,h,bev=0,par=root,smooth=True,**k):
    o.data.materials.append(mat(h,**k)); o.parent=par
    if smooth:
        for p in o.data.polygons: p.use_smooth=True
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4; b.limit_method='ANGLE'; b.angle_limit=.6
        n=o.modifiers.new('n','WEIGHTED_NORMAL')
    return o
O=bpy.ops.mesh
def cone(p,r1,r2,d,h,bev=.03,rot=(0,0,0),par=root,**k):
    O.primitive_cone_add(vertices=64,radius1=r1,radius2=r2,depth=d,location=p,rotation=rot); return fin(bpy.context.object,h,bev,par,**k)
def ball(p,r,h,s=(1,1,1),par=root,**k):
    O.primitive_uv_sphere_add(segments=40,ring_count=24,radius=r,location=p); o=bpy.context.object; o.scale=s; return fin(o,h,0,par,**k)
def box(p,s,h,bev=.02,rot=(0,0,0),par=root,**k):
    O.primitive_cube_add(size=1,location=p,rotation=rot); o=bpy.context.object; o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); return fin(o,h,bev,par,**k)
def arch(x,y,z,w,ht,h,t=.05,**k):   # 角の丸い扉・窓（手前＝-y むき）
    box((x,y,z+(ht-w/2)/2),(w,t,ht-w/2),h,.008,**k); cone((x,y,z+ht-w/2),w/2,w/2,t,h,.008,(math.pi/2,0,0),**k)
def grp(x=0,y=0,z=0,rz=0,par=None):
    e=bpy.data.objects.new('g',None); sc.collection.objects.link(e); e.parent=par or root; e.location=(x,y,z); e.rotation_euler=(0,0,rz); return e
def win(x,y,z,k=1,shut=None,box_=False,par=None):
    par=par or root
    arch(x,y,z,.15*k,.21*k,'#fff3de',.03,par=par); arch(x,y-.012,z+.015*k,.10*k,.165*k,'#ffdf9a',.03,par=par,emit=.7)
    if shut:
        for d in (-1,1): box((x+d*.115*k,y-.01,z+.095*k),(.065*k,.03,.17*k),shut,.008,par=par)
    if box_:
        box((x,y-.03,z-.005),(.20*k,.07,.04),'#c99a78',.01,par=par)
        for i,h in enumerate(['#f08f98','#f7b0a8','#fffaf0','#f08f98']): ball((x+(-.07+i*.047)*k,y-.04,z+.035),.026,h,par=par)
def door(x,y,z,k=1,c='#8fb0bf',par=None):
    par=par or root; arch(x,y,z,.22*k,.34*k,'#fff3de',.03,par=par); arch(x,y-.014,z,.17*k,.30*k,c,.03,par=par); ball((x+.05*k,y-.035,z+.13*k),.014,'#f3c767',par=par)
def pyr(x,y,z,w,d,h,c,par):
    O.primitive_cone_add(vertices=4,radius1=.7071,radius2=.03,depth=1,rotation=(0,0,math.pi/4)); o=bpy.context.object; bpy.ops.object.transform_apply(location=False,rotation=True,scale=True); o.scale=(w,d,h); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.location=(x,y,z+h/2); return fin(o,c,.035,par,smooth=False)
def house(x,y,z,w,d,h,wall,roof,dc,rz=0,shut=None,two=False,k=1,chim=False):
    g=grp(x,y,z,rz); box((0,0,h/2-.05),(w,d,h+.1),wall,.03,par=g); pyr(0,0,h-.01,w+.14,d+.14,h*.62,roof,g)
    door(-w*.22 if not two else 0,-d/2-.005,0,k,dc,g)
    if two:
        for q in (-1,1): win(q*w*.27,-d/2-.005,h*.55,k,shut,True,g)
    else: win(w*.24,-d/2-.005,h*.42,k,shut,True,g)
    b=grp(0,0,0,math.pi,g)
    for q in ((-1,1) if two else (0,)): win(q*w*.27,-d/2-.005,h*.45,k,shut,True,b)
    for r in (1,-1): win(0,-w/2-.005,h*.45,k,None,False,grp(0,0,0,r*math.pi/2,g))
    if chim: box((w*.26,d*.12,h*1.35),(.11,.11,.34),'#f0d5bd',.015,par=g); box((w*.26,d*.12,h*1.35+.17),(.15,.15,.05),'#fffaf0',.012,par=g)
def cypress(x,y,z,k=1):
    cone((x,y,z+.05),.03*k,.03*k,.14,'#c9a283',.005); ball((x,y,z+.36*k),.13*k,'#9fbfa2',(1,1,2.35)); ball((x-.02,y-.03,z+.40*k),.105*k,'#b9d3b6',(1,1,2.3))
def tree(x,y,z,k):
    cone((x,y,z+.12*k),.045*k,.03*k,.3*k,'#c9a283',.01)
    for dx,dy,dz,r,h in [(0,0,.42,.2,'#aaca98'),(-.13,-.04,.34,.14,'#9fc08f'),(.13,.0,.34,.15,'#b0cf9c'),(.02,-.1,.36,.15,'#bcd8a6'),(0,.1,.36,.15,'#aaca98'),(0,.02,.56,.13,'#cbe2b2')]: ball((x+dx*k,y+dy*k,z+dz*k),r*k,h)
    for dx,dy,dz in [(-.12,-.19,.40),(.09,-.24,.42),(.24,-.08,.42),(0,-.19,.55),(-.02,-.24,.31),(-.22,.04,.42),(.05,.24,.40),(.14,.1,.55),(-.1,.22,.33)]: ball((x+dx*k,y+dy*k,z+dz*k),.042*k,'#fbb877')
def hill(avoid=(),n=26):
    ball((0,0,-.02),1.0,'#d3e6b4',(1,1,.36))
    for i in range(n):
        q=random.random()*math.tau; r=.6+random.random()*.32; x,y=math.cos(q)*r,math.sin(q)*r
        if any(math.hypot(x-a,y-b)<c for a,b,c in avoid): continue
        ball((x,y,gz(x,y)+.03),.027,random.choice(['#f7b0a8','#fffaf0','#f08f98','#ffd978']))
def gz(x,y): return .36*math.sqrt(max(0,1-x*x-y*y))-.02
def wall2d(loops,depth,h,loc,par=None):   # 外形と穴（z-x の面）を厚みのある板に
    cu=bpy.data.curves.new('c','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=depth/2-.012; cu.bevel_depth=.012; cu.bevel_resolution=2
    for L in loops:
        sp=cu.splines.new('POLY'); sp.points.add(len(L)-1); sp.use_cyclic_u=True
        for p,(x,z) in zip(sp.points,L): p.co=(x,z,0,1)
    o=bpy.data.objects.new('w',cu); sc.collection.objects.link(o); o.rotation_euler=(math.pi/2,0,0); o.location=loc; o.parent=par or root; cu.materials.append(mat(h)); return o
def hole(x,z,w,h): return [(x-w/2,z),(x+w/2,z)]+[(x+math.cos(t*math.pi/14)*w/2,z+h-w/2+math.sin(t*math.pi/14)*w/2) for t in range(15)]
anim=[]   # (u)->None：コマごとの動き

def s_orange():
    hill(((0,0,.3),(-.55,-.35,.2)))
    k=2.0; tree(0,.05,.26,k); tree(.68,.28,.20,.75); tree(-.62,.42,.18,.65)
    cone((-.50,-.42,.36),.10,.15,.15,'#d9ab86',.02); cone((-.50,-.42,.44),.16,.16,.03,'#eec8a2',.01)
    for dx,dy,dz in [(0,0,.48),(.08,.03,.46),(-.08,.02,.46),(.03,-.08,.46),(-.03,.08,.46),(.02,0,.54)]: ball((-.50+dx,-.42+dy,dz),.055,'#fbb877')
    for x,y in [(.28,-.55),(.42,-.42),(.1,-.7)]: ball((x,y,gz(x,y)+.045),.05,'#fbb877')
    box((.45,-.30,.42),(.42,.15,.035),'#e6c3a4',.012,(0,0,.5))
    for d in (-1,1): box((.45+d*.13,-.30+d*.07,.34),(.04,.12,.16),'#c9a283',.01,(0,0,.5))
def s_house():
    hill(((0,-.1,.62),(.66,.1,.2),(-.62,.3,.2)))
    house(0,.02,.30,1.0,.76,.74,'#fffaf0','#eeb09a','#a9c6d2',0,'#a9cbc8',True,1.2,True)
    cypress(.74,.16,.18,1.25); cypress(-.74,.26,.18,1.0); tree(-.66,-.36,.20,.62)
    for i in range(4): cone((0+.02*(i%2),-.50-.11*i,.325-.035*i),.075,.075,.03,'#fbeed8',.01)
    for x in (.42,.56,.70): box((x,-.52+(x-.42)*.35,.31),(.035,.03,.16),'#fffaf0',.008)
    box((.56,-.47,.33),(.36,.025,.03),'#fffaf0',.008,(0,0,.33))
def s_street():
    hill(((0,0,.72),),34)
    A=[(-90,'#fdeec0','#eeb795','#d9ab86','#b5cda6',1.0,.52),(-18,'#fbe0d6','#e8a894','#a9c6d2','#fffaf0',.9,.42),(54,'#e3efe4','#eeb09a','#c9a283','#eab7a6',1.0,.54),(126,'#fffaf0','#f0bda0','#bccfe8','#bccfe8',.9,.44),(198,'#fdeccb','#e8b09c','#b5cda6','#a9cbc8',.95,.50)]
    for a,w,r,dc,sh,k,h in A:
        t=math.radians(a); house(math.cos(t)*.50,math.sin(t)*.50,.24,.44*k,.38,h,w,r,dc,t+math.pi/2,sh,False,.78,h>.51)
    cypress(0,0,.32,1.55)
    for a in (-54,18,90,162,234): t=math.radians(a); x,y=math.cos(t)*.74,math.sin(t)*.74; ball((x,y,gz(x,y)+.07),.085,'#bcd8a6'); ball((x*1.02,y*1.02,gz(x,y)+.14),.03,'#f08f98')
def s_tower():
    hill(((0,0,.42),(.55,-.1,.2),(-.55,.2,.2)))
    box((0,0,.78),(.46,.46,1.10),'#fbe9d0',.035); box((0,0,.38),(.52,.52,.16),'#f3d9b8',.03); box((0,0,1.33),(.54,.54,.07),'#fffaf0',.02)
    for x in (-1,1):
        for y in (-1,1): box((x*.18,y*.18,1.50),(.09,.09,.30),'#fdeed4',.015)
    box((0,0,1.67),(.54,.54,.07),'#fffaf0',.02); cone((0,0,1.50),.10,.05,.15,'#f3c767',.02); ball((0,0,1.42),.03,'#d9a24e')
    pyr(0,0,1.70,.60,.60,.62,'#9cc7c8',root); ball((0,0,2.33),.045,'#f3c767')
    for i in range(4):
        g=grp(rz=i*math.pi/2); cone((0,-.235,1.10),.15,.15,.03,'#fffaf0',.01,(math.pi/2,0,0),g); cone((0,-.248,1.10),.12,.12,.03,'#fff1d0',.01,(math.pi/2,0,0),g)
        box((0,-.268,1.135),(.016,.01,.085),'#a9805f',.003,par=g); box((.03,-.268,1.10),(.07,.01,.016),'#a9805f',.003,par=g)
        if i: win(0,-.235,.62,.95,None,True,g)
        else: door(0,-.262,.27,1.0,'#d9a58a',g)
    for i in range(15): z=.36+i*.062; ball((-.235+.03*math.sin(i*2.1),-.235+.02*math.cos(i*1.7),z),.062-.0022*i,['#aaca98','#bcd8a6'][i%2])
    cypress(.58,-.02,.24,1.05); cypress(.44,.44,.22,.85); tree(-.60,.16,.22,.75); tree(-.12,.68,.18,.6)
def s_mill():
    hill(((.6,-.22,.14),(-.6,-.18,.28),(0,0,.45)))
    cone((0,.05,.80),.40,.28,1.06,'#fffaf0',.04); cone((0,.05,.36),.425,.41,.16,'#9dbccb',.03)
    cone((0,.05,1.36),.355,.33,.07,'#fff3de',.03); cone((0,.05,1.60),.37,.03,.46,'#a9bccd',.05); ball((0,.05,1.85),.045,'#f3c767')
    arch(0,-.355,.30,.25,.40,'#fff3de',.06); arch(0,-.375,.30,.19,.35,'#8fb0bf',.07); ball((.055,-.42,.45),.017,'#f3c767')
    arch(0,-.285,.86,.17,.22,'#fff3de',.08); arch(0,-.30,.875,.115,.17,'#ffdf9a',.08,emit=.7)
    rot=bpy.data.objects.new('rot',None); sc.collection.objects.link(rot); rot.parent=root; rot.location=(0,-.40,1.28)
    cone((0,.08,0),.05,.05,.22,'#c9a283',.01,(math.pi/2,0,0),rot); ball((0,-.05,0),.075,'#f3c767',par=rot)
    for i in range(4):
        e=bpy.data.objects.new('b',None); sc.collection.objects.link(e); e.parent=rot; e.rotation_euler=(0,i*math.pi/2,0)
        box((0,0,.38),(.04,.04,.74),'#c9a283',.012,par=e); box((.105,0,.46),(.17,.025,.52),'#fff1d8',.012,par=e)
        for z in (.30,.43,.56,.67): box((.105,-.016,z),(.18,.02,.018),'#e3917c',.005,par=e)
    anim.append(lambda u: setattr(rot,'rotation_euler',(0,.4+u*math.tau,0)))
    tree(.60,-.22,.22,1.0); tree(-.35,.62,.22,.85); house(-.60,-.18,.20,.34,.30,.32,'#fbe0d6','#eeb09a','#b5cda6',0,None,False,.6)
def s_aqueduct():
    hill(((0,0,.0),),30); g=grp(0,.05,0,0)
    u=.30; n=5; X=u*n/2
    lo=[[(-X,.05),(X,.05),(X,.92),(-X,.92)]]+[hole(-X+u*(i+.5),.0,.20,.78) for i in range(n)]
    lo[0]=[(-X,-.05),(X,-.05),(X,.92),(-X,.92)]; lo[1:]=[hole(-X+u*(i+.5),.02,.20,.78) for i in range(n)]
    wall2d(lo,.24,'#f0d5b2',(0,.05,0)); n2=5; X2=X
    wall2d([[(-X2,.96),(X2,.96),(X2,1.46),(-X2,1.46)]]+[hole(-X2+u*(i+.5),1.0,.19,.36) for i in range(n2)],.19,'#f6dfc0',(0,.05,0))
    box((0,.05,.94),(2*X+.06,.30,.06),'#fff3de',.015); box((0,.05,1.49),(2*X+.06,.27,.07),'#fff3de',.015); box((0,.05,1.535),(2*X,.10,.03),'#a9d5dd',.01)
    for x,z,c in [(-.6,1.54,'#bcd8a6'),(-.52,1.55,'#aaca98'),(.45,.99,'#bcd8a6'),(.53,.985,'#aaca98'),(-.15,.985,'#cbe2b2')]: ball((x,-.08,z),.055,c)
    tree(.45,-.50,.22,.8); tree(-.50,.58,.20,.75); cypress(-.62,-.38,.20,.9); cypress(.30,.60,.22,1.0)
    for x,y,r in [(-.18,-.62,.09),(-.05,-.68,.06),(.1,.75,.08)]: ball((x,y,gz(x,y)+.03),r,'#efe0c8',(1.2,1,.7))
def s_sea():
    cone((0,0,.05),1.03,1.03,.14,'#a5d6df',.03,rough=.35)
    for x,y,rz,k in [(-.55,-.50,.3,1),(.35,-.72,-.2,1),(.70,.10,.9,.9),(-.25,.72,2.8,1),(.42,.62,2.4,.9),(-.80,.12,1.4,.9)]:
        for d in (-1,1):
            O.primitive_torus_add(major_radius=.085*k,minor_radius=.016,major_segments=28,minor_segments=10,location=(x+math.cos(rz)*d*.085*k,y+math.sin(rz)*d*.085*k,.105),rotation=(math.pi/2,0,rz)); fin(bpy.context.object,'#fffaf0',0)
    b=grp(-.08,-.05,.18)
    O.primitive_uv_sphere_add(segments=48,ring_count=24,radius=1,location=(0,0,.12)); o=bpy.context.object; o.scale=(.56,.24,.26)
    import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); r=bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,.12),plane_no=(0,0,1),clear_outer=True); bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary]); bm.to_mesh(o.data); bm.free(); fin(o,'#eeaa98',.02,b)
    O.primitive_torus_add(major_radius=1,minor_radius=.045,major_segments=64,minor_segments=10,location=(0,0,.15)); o=bpy.context.object; o.scale=(.55,.235,.6); fin(o,'#fffaf0',0,b)
    cone((0,0,.80),.026,.02,1.35,'#c9a283',.005,par=b); ball((0,0,1.49),.035,'#f3c767',par=b)
    def sail(pts,c,y):
        o=wall2d([pts],.035,c,(0,y,0),b); return o
    def curve(p0,p1,p2,n=14): return [((1-t)**2*p0[0]+2*t*(1-t)*p1[0]+t*t*p2[0],(1-t)**2*p0[1]+2*t*(1-t)*p1[1]+t*t*p2[1]) for t in [i/n for i in range(n+1)]]
    sail([(.05,.32)]+curve((.52,.32),(.50,.95),(.05,1.42)),'#fffaf0',0); sail([(-.05,.32)]+curve((-.05,1.22),(-.36,.85),(-.42,.32)),'#ffe6b4',0)
    for z in (.55,.78): sail([(.06,z),(.505-(z-.5)*.17,z),(.495-(z-.5)*.2,z+.07),(.06,z+.07)],'#eeaa98',-.012)
    box((.05,0,1.56),(.16,.012,.09),'#f08f98',.004,par=b)
    anim.append(lambda u:(setattr(b,'location',(-.08,-.05,.18+.03*math.sin(u*math.tau*3))),setattr(b,'rotation_euler',(.05*math.sin(u*math.tau*3+1),.05*math.sin(u*math.tau*3),0))))
    for x,y,r in [(.62,.42,.20),(.78,.28,.13),(.50,.56,.12)]: ball((x,y,.12),r,'#f3dfc0',(1.1,1,.75))
    cone((.62,.42,.47),.10,.075,.50,'#fffaf0',.02); cone((.62,.42,.42),.098,.092,.09,'#eeaa98',.005); cone((.62,.42,.60),.087,.081,.08,'#eeaa98',.005); cone((.62,.42,.745),.10,.10,.03,'#fffaf0',.008); cone((.62,.42,.80),.055,.055,.09,'#ffdf9a',.01,emit=1); cone((.62,.42,.89),.10,.01,.11,'#eeaa98',.01)
    for x,y,z in [(-.62,-.1,1.35),(-.42,.2,1.6),(.55,-.35,1.45)]:
        for d in (-1,1): ball((x+d*.065,y,z+.02),.075,'#fffdf8',(1,.35,.22)).rotation_euler=(0,-d*.45,0)
        ball((x,y,z),.035,'#fffdf8',(.8,1.5,.8))
def s_church():
    hill(((0,0,.72),),34)
    box((0,.10,.66),(.74,.78,.78),'#fdeedb',.03)
    wall2d([[(-.40,.2),(.40,.2),(.40,1.02),(.22,1.08),(0,1.30),(-.22,1.08),(-.40,1.02)]],.10,'#fff6ea',(0,-.30,0))
    cone((0,.16,1.12),.36,.36,.22,'#fdeed4',.02); cone((0,.16,1.24),.39,.39,.04,'#fffaf0',.012)
    O.primitive_uv_sphere_add(segments=64,ring_count=32,radius=.36,location=(0,.16,1.25)); o=bpy.context.object; o.scale=(1,1,1.15); fin(o,'#f5cf90')
    for i in range(8):
        O.primitive_torus_add(major_radius=.362,minor_radius=.013,major_segments=64,minor_segments=8,location=(0,.16,1.25),rotation=(math.pi/2,0,i*math.pi/8)); o=bpy.context.object; o.scale=(1,1.15,1); fin(o,'#fbe2b4')
        t=i*math.pi/4+.39; g=grp(0,.16,0,t); arch(0,-.355,1.05,.08,.14,'#ffdf9a',.03,par=g,emit=.7)
    cone((0,.16,1.72),.085,.075,.16,'#fdeed4',.015); cone((0,.16,1.86),.10,.01,.14,'#eeb09a',.012); box((0,.16,2.0),(.022,.022,.18),'#dcb06a',.004); box((0,.16,2.02),(.10,.022,.022),'#dcb06a',.004)
    for d in (-1,1):
        x=d*.47; box((x,-.22,.78),(.23,.23,1.16),'#fdeed4',.02); box((x,-.22,1.02),(.27,.27,.04),'#fffaf0',.012); box((x,-.22,1.37),(.28,.28,.05),'#fffaf0',.012); pyr(x,-.22,1.39,.30,.30,.42,'#eeb0a0',root); ball((x,-.22,1.82),.032,'#f3c767')
        for r in range(4): g=grp(x,-.22,0,r*math.pi/2); arch(0,-.118,1.10,.11,.20,'#dcb596',.02,par=g); ball((0,-.13,1.17),.032,'#f3c767',par=g); arch(0,-.118,.66,.075,.17,'#ffdf9a',.02,par=g,emit=.7)
    f=-.355
    cone((0,f,.86),.135,.135,.03,'#fffaf0',.01,(math.pi/2,0,0)); cone((0,f-.012,.86),.108,.108,.03,'#bcdde2',.01,(math.pi/2,0,0))
    for i in range(8): t=i*math.pi/4; ball((math.cos(t)*.066,f-.03,.86+math.sin(t)*.066),.026,['#f7b0a8','#ffdf9a'][i%2],(1,.4,1))
    ball((0,f-.03,.86),.028,'#fffaf0',(1,.5,1)); arch(0,f,.24,.30,.42,'#fff3de',.04); arch(0,f-.014,.24,.24,.38,'#ecc4a0',.04); arch(0,f-.028,.24,.18,.33,'#cf9478',.04)
    for i in range(3): box((0,-.44-.07*i,.275-.045*i),(.46+.06*i,.12,.05),'#fff3de',.012)
    for r,ds in ((math.pi/2,.37),(-math.pi/2,.37)):
        g=grp(0,.10,0,r)
        for q in (-.05,.22): win(q*(1 if r>0 else -1),-ds-.005,.50,1.0,None,False,g)
    g=grp(0,.10,0,math.pi); win(-.2,-.395,.50,1.0,None,True,g); win(.2,-.395,.50,1.0,None,True,g); cone((0,-.395,.86),.10,.10,.03,'#ffdf9a',.01,(math.pi/2,0,0),g,emit=.5)
    cypress(.76,.22,.16,.85); cypress(-.76,.22,.16,.85); tree(0,.80,.12,.5)
BASE={'orange':('#f7cd9c','#ecb98a'),'house':('#b9d3d6','#a3c0c6'),'street':('#f3c3bf','#e4aaa8'),'tower':('#bcd6c8','#a4c2b3'),'mill':('#f0bda6','#e0a78e'),'aqueduct':('#e8d3b0','#d6bd97'),'sea':('#aecbe0','#98b6cf'),'church':('#d5c3e2','#bfaad0')}
KEY=keys[0]
# 台
cone((0,0,-.20),1.24,1.16,.34,BASE[KEY][0],.09); cone((0,0,-.42),1.32,1.30,.16,BASE[KEY][1],.06); cone((0,0,-.015),1.12,1.12,.07,'#fff3de',.03)
for i in range(16):
    q=i/16*math.tau; ball((math.cos(q)*1.205,math.sin(q)*1.205,-.2),.045,'#fff3de')
globals()['s_'+KEY]()
# 舞う花びら
pet=[]
for i in range(20):
    q=random.random()*math.tau; r=.55+random.random()*.62; z=.55+random.random()*1.6
    while math.hypot(r,z-1.1)>1.33: r*=.93
    o=ball((0,0,0),.072,random.choice(['#f7a8b4','#fffaf0','#ffd0c4','#ffd978']),(1,.6,.22),par=None); pet.append((o,q,r,z,random.random()*6.28))
# ガラス
O.primitive_uv_sphere_add(segments=96,ring_count=64,radius=1.5,location=(0,0,1.1)); g=bpy.context.object
import bmesh
bm=bmesh.new(); bm.from_mesh(g.data); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<-1.1],context='VERTS'); bm.to_mesh(g.data); bm.free()
for p in g.data.polygons: p.use_smooth=True
m=bpy.data.materials.new('glass'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); N=t.nodes.new; L=t.links.new
ou=N('ShaderNodeOutputMaterial'); mx=N('ShaderNodeMixShader'); tr=N('ShaderNodeBsdfTransparent'); mx2=N('ShaderNodeMixShader'); gl=N('ShaderNodeBsdfGlossy'); em=N('ShaderNodeEmission'); lw=N('ShaderNodeLayerWeight'); pw=N('ShaderNodeMath'); ad=N('ShaderNodeMath'); bk=N('ShaderNodeNewGeometry'); mu=N('ShaderNodeMath'); iv=N('ShaderNodeMath')
gl.inputs['Roughness'].default_value=.04; em.inputs['Color'].default_value=lin('#f1fbfd'); em.inputs['Strength'].default_value=1.05
lw.inputs['Blend'].default_value=.5; pw.operation='POWER'; pw.inputs[1].default_value=3.2; L(lw.outputs['Facing'],pw.inputs[0]); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=.75; ad.inputs[2].default_value=.035; L(pw.outputs[0],ad.inputs[0])
iv.operation='SUBTRACT'; iv.inputs[0].default_value=1; L(bk.outputs['Backfacing'],iv.inputs[1]); mu.operation='MULTIPLY'; L(ad.outputs[0],mu.inputs[0]); L(iv.outputs[0],mu.inputs[1])
mx2.inputs[0].default_value=.8; L(gl.outputs[0],mx2.inputs[1]); L(em.outputs[0],mx2.inputs[2]); L(mu.outputs[0],mx.inputs[0]); L(tr.outputs[0],mx.inputs[1]); L(mx2.outputs[0],mx.inputs[2]); L(mx.outputs[0],ou.inputs[0]); g.data.materials.append(m); g.visible_shadow=False
# 光・カメラ
def area(p,e,s,c):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=s; l.color=lin(c)[:3]; o=bpy.data.objects.new('l',l); o.location=p; o.rotation_euler=(Vector((0,0,.8))-Vector(p)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
area((-3.2,-4,5),330,2.6,'#fff0da'); area((4.5,-3,2.5),90,4,'#ffe3dc'); area((1,4,4),130,3,'#dcecff')
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=lin('#fdf1e2'); w.node_tree.nodes['Background'].inputs[1].default_value=.62
c=bpy.data.cameras.new('c'); c.lens=86; co=bpy.data.objects.new('c',c); co.location=(0,-10.2,3.1); co.rotation_euler=(Vector((0,0,.96))-co.location).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(co); sc.camera=co
sc.render.engine='BLENDER_EEVEE'; ev=sc.eevee; ev.taa_render_samples=spp
for k,v in (('use_raytracing',False),('use_shadows',True),('fast_gi_distance',.6)):
    if hasattr(ev,k): setattr(ev,k,v)
m.surface_render_method='BLENDED'; m.use_transparency_overlap=False
print('BUILT',flush=True)
sc.render.film_transparent=True; sc.view_settings.view_transform='Standard'
sc.render.resolution_x=sc.render.resolution_y=size; sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
for f in frames:
    u=f/total; root.rotation_euler=(0,0,-.35+u*math.tau)
    for q_ in anim: q_(u)   # 羽根は半周で同じ形→つながる
    for o,q,r,z,ph in pet:
        top=2.35; zz=.5+((z-.5-u*1.9)%1.9); rr=min(r,math.sqrt(max(.02,1.33**2-(zz-1.1)**2))); an=q+u*math.tau
        o.location=(math.cos(an)*rr,math.sin(an)*rr,zz); o.rotation_euler=(ph+u*math.tau*2,ph*2+u*math.tau,ph); k=min(1,(zz-.5)/.2,(2.4-zz)/.2); o.scale=(max(.01,k),max(.01,.6*k),max(.01,.22*k))
    sc.render.filepath=__import__('os').path.abspath(f'{out}{f:03d}.png'); t0=time.time(); bpy.ops.render.render(write_still=True); print('FRAME',f,round(time.time()-t0,1),flush=True)
