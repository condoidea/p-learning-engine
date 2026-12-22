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
# ---- ここから英語の街 ----
def line(pts,r,h,par=None):   # 点をつないだ、丸い棒
    cu=bpy.data.curves.new('l','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=3; sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1)
    for p,q in zip(sp.points,pts): p.co=(*q,1)
    o=bpy.data.objects.new('l',cu); sc.collection.objects.link(o); o.parent=par or root; cu.materials.append(mat(h)); return o
def ring(p,R,r,h,rot=(0,0,0),par=root,s=(1,1,1),**k):
    O.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=72,minor_segments=12,location=p,rotation=rot); o=bpy.context.object; o.scale=s; return fin(o,h,0,par,**k)
def sash(x,y,z,par,k=1):   # 白い窓わく・十字のさん
    box((x,y,z+.10*k),(.17*k,.03,.22*k),'#fffaf0',.008,par=par); box((x,y-.012,z+.10*k),(.125*k,.03,.175*k),'#ffdf9a',.006,par=par,emit=.7)
    box((x,y-.03,z+.10*k),(.014,.012,.17*k),'#fffaf0',.002,par=par); box((x,y-.03,z+.10*k),(.12*k,.012,.014),'#fffaf0',.002,par=par)
def lamp(x,y,z,k=1):
    cone((x,y,z+.22*k),.018*k,.014*k,.48*k,'#8b96a6',.004); cone((x,y,z+.02*k),.04*k,.03*k,.06*k,'#8b96a6',.01); ball((x,y,z+.50*k),.055*k,'#ffe2a4',emit=1); cone((x,y,z+.565*k),.05*k,.01,.04*k,'#8b96a6',.005)
def terr(x,y,z,w,d,h,wall,dark,roof,dc,par):   # れんがの家（とがった正面）
    g=grp(x,y,z,0,par); t=h+w*.62
    wall2d([[(-w/2,-.08),(w/2,-.08),(w/2,h),(0,t),(-w/2,h)]],d,wall,(0,0,0),g)
    L=math.hypot(w/2,w*.62); an=math.atan2(w*.62,w/2)
    for q in (-1,1):
        box((q*w*.27,0,h+w*.62*.46+.035),(L+.10,d+.12,.055),roof,.018,(0,q*an,0),par=g)
        for f in (-1,1): box((q*w*.27,f*(d/2+.055),h+w*.62*.46+.01),(L+.09,.03,.05),'#fffaf0',.008,(0,q*an,0),par=g)
    box((w*.27,.10,t-.02),(.14,.14,.40),dark,.012,par=g); box((w*.27,.10,t+.17),(.17,.17,.04),'#fffaf0',.008,par=g)
    for q in (-.035,.035): cone((w*.27+q,.10,t+.23),.025,.02,.09,'#eec3a4',.004,par=g)
    for a in (0,math.pi):
        f=grp(0,0,0,a,g); e=-d/2-.01
        sash(-w*.24,e,h*.62,f); sash(w*.24,e,h*.62,f); sash(w*.24,e,h*.18,f)
        cone((0,e,h+w*.16),.07,.07,.03,'#fffaf0',.008,(math.pi/2,0,0),f); cone((0,e-.012,h+w*.16),.047,.047,.03,'#ffdf9a',.008,(math.pi/2,0,0),f,emit=.7)
        door(-w*.24,e,0,.80,dc,f); box((-w*.24,e-.07,.01),(.24,.14,.05),'#fff3de',.01,par=f)
        box((w*.24,e-.04,h*.18-.015),(.21,.08,.05),'#c99a78',.01,par=f)
        for i,c in enumerate(['#f7b0c0','#fffaf0','#f58ea0','#f7b0c0']): ball((w*.24-.075+i*.05,e-.05,h*.18+.03),.03,c,par=f)
        for i in range(7): box((-w*.40+(i*.37%1)*w*.8,e+.004,h*(.08+i*.135)),(.075,.02,.026),dark,.005,par=f)
def s_oak():
    hill(((0,0,.34),(.55,-.40,.2),(-.6,-.1,.2)),36)
    cone((0,.05,.62),.15,.10,.80,'#c9a283',.03)
    for i in range(6): t=i*math.tau/6; line([(math.cos(t)*.06,.05+math.sin(t)*.06,.44),(math.cos(t)*.17,.05+math.sin(t)*.17,.35),(math.cos(t)*.29,.05+math.sin(t)*.29,.29)],.045,'#c9a283')
    line([(0,.05,.85),(-.30,-.05,1.06),(-.62,-.10,1.12)],.045,'#c9a283'); line([(0,.05,.85),(.25,.02,1.10),(.45,.0,1.25)],.045,'#c9a283')
    for x,y,z,r,c in [(0,.05,1.42,.42,'#a4c79c'),(-.38,.0,1.30,.31,'#97bd93'),(.40,.0,1.32,.32,'#b0cf9f'),(0,-.30,1.30,.30,'#b4d3a4'),(.02,.40,1.32,.32,'#97bd93'),(-.24,-.22,1.58,.28,'#bcd9aa'),(.24,-.15,1.62,.28,'#c3dfb0'),(.05,.18,1.80,.29,'#cfe6bb'),(-.28,.28,1.55,.27,'#a4c79c'),(.30,.28,1.55,.27,'#b0cf9f')]: ball((x,y,z),r,c)
    sw=grp(-.52,-.09,1.10)
    for q in (-1,1): line([(q*.11,0,0),(q*.11,0,-.62)],.010,'#e6c9a6',sw)
    box((0,0,-.63),(.30,.13,.035),'#ee9f94',.012,par=sw); anim.append(lambda u: setattr(sw,'rotation_euler',(.22*math.sin(u*math.tau*3),0,0)))
    g=grp(.52,-.42,gz(.52,-.42),.55)
    for z,y in [(.15,0),(.26,.075),(.34,.085)]: box((0,y-.02,z),(.44,.13 if z<.2 else .03,.035 if z<.2 else .055),'#e6c3a4',.01,par=g)
    for q in (-1,1): box((q*.16,.0,.08),(.035,.11,.18),'#8b96a6',.008,par=g); box((q*.16,.065,.25),(.03,.025,.26),'#8b96a6',.006,par=g)
    box((.24,.60,gz(.24,.60)+.03),(.36,.28,.02),'#f7c6c0',.008); cone((.17,.62,gz(.24,.60)+.09),.07,.09,.10,'#d9ab86',.012); ball((.32,.58,gz(.24,.60)+.075),.04,'#f58ea0')
def s_brick():
    hill(((0,0,.72),),30); g=grp(0,.03,.26)
    terr(-.33,0,0,.62,.62,.72,'#efc3b2','#d89b8a','#aebacb','#a9c6d2',g); terr(.33,0,0,.62,.62,.72,'#f5d9bf','#e2b597','#aebacb','#b5cda6',g)
    lamp(.0,-.62,.22,1.0); tree(-.80,-.05,.12,.55); tree(.80,-.02,.12,.55)
    for f in (-1,1):
        for x in (-.66,-.55,-.10,.10,.55,.66): ball((x,f*.46,gz(x*.8,f*.46)+.07),.085,'#bcd8a6')
        for i in range(3): cone((-.48,f*(.52+.11*i),.27-.05*i),.075,.075,.03,'#fbeed8',.01)
    box((.42,-.66,.27),(.13,.11,.19),'#ee9088',.03); box((.42,-.722,.32),(.075,.012,.016),'#fffaf0',.003); box((.42,-.66,.375),(.15,.13,.03),'#f5a79f',.012)
def s_bus():
    hill(((0,-.05,.80),),20); cone((0,-.05,.20),.86,.82,.24,'#e8e1d6',.04)
    for i in range(12): t=i*math.tau/12; box((math.cos(t)*.74,-.05+math.sin(t)*.74,.325),(.13,.035,.012),'#fffaf0',.004,(0,0,t+math.pi/2))
    b=grp(0,-.05,.33); R='#f0a098'; W=.46; X=1.16
    box((0,0,.32),(X,W,.44),R,.06,par=b); box((-.015,0,.76),(X-.03,W,.46),R,.06,par=b); box((-.01,0,1.0),(X-.06,W-.04,.05),'#fbd0c6',.02,par=b); box((0,0,.545),(X+.015,W+.015,.075),'#fff3de',.02,par=b)
    for r in (0,math.pi):
        f=grp(0,0,0,r,b); e=-W/2-.003
        for i in range(5): box((-.42+i*.21,e,.78),(.165,.03,.20),'#fffaf0',.014,par=f); box((-.42+i*.21,e-.01,.78),(.13,.03,.165),'#ffe6ac',.010,par=f,emit=.55)
        for i in range(4):
            x=-.42+i*.21 if r==0 else -.21+i*.21
            box((x,e,.38),(.165,.03,.18),'#fffaf0',.014,par=f); box((x,e-.01,.38),(.13,.03,.145),'#ffe6ac',.010,par=f,emit=.55)
        d=.45 if r==0 else -.45
        box((d,e,.30),(.15,.03,.34),'#fffaf0',.014,par=f); box((d,e-.01,.31),(.11,.03,.28),'#c6e2e8',.010,par=f)
        for x in (-.33,.33): cone((x,e+.02,.11),.125,.125,.09,'#8a7f8c',.025,(math.pi/2,0,0),f); cone((x,e-.03,.11),.06,.06,.02,'#fff3de',.008,(math.pi/2,0,0),f)
    for q in (-1,1):   # 前（+x）とうしろ
        f=grp(0,0,0,q*math.pi/2,b); e=-X/2-.003
        box((0,e,.40),(.36,.03,.20),'#fffaf0',.014,par=f); box((0,e-.01,.40),(.32,.03,.16),'#c6e2e8',.012,par=f); box((0,e,.78),(.36,.03,.20),'#fffaf0',.014,par=f); box((0,e-.01,.78),(.32,.03,.16),'#ffe6ac',.012,par=f,emit=.55)
        for z in (-1,1): ball((z*.16,e,.20),.04,'#fff0c4' if q>0 else '#f58ea0',(1,.5,1),par=f,emit=.6 if q>0 else 0)
        box((0,e,.12),(.40,.05,.05),'#fff3de',.015,par=f)
    anim.append(lambda u: setattr(b,'location',(0,-.05,.33+.008*math.sin(u*math.tau*10))))
    lamp(.62,.46,.28,1.35); lamp(-.62,-.60,.28,1.35)
    box((-.45,.52,.42),(.03,.03,.40),'#8b96a6',.005); cone((-.45,.52,.70),.10,.10,.03,'#f0a098',.01,(math.pi/2,0,0)); cone((-.45,.52,.70),.065,.065,.045,'#fffaf0',.01,(math.pi/2,0,0))
def s_clock():
    hill(((0,0,.42),(.6,-.1,.2),(-.6,.1,.2)),30); g0=grp(0,0,0)
    box((0,0,.72),(.44,.44,1.06),'#f8e6c4',.03); box((0,0,.32),(.52,.52,.14),'#eed3aa',.03); box((0,0,1.22),(.52,.52,.05),'#fffaf0',.015); box((0,0,1.42),(.48,.48,.36),'#fbeed2',.02); box((0,0,1.62),(.56,.56,.05),'#fffaf0',.015)
    box((0,0,1.71),(.40,.40,.16),'#f8e6c4',.015); pyr(0,0,1.79,.50,.50,.26,'#a9bccd',root); pyr(0,0,1.93,.27,.27,.50,'#a9bccd',root); ball((0,0,2.44),.035,'#f3c767')
    for x in (-1,1):
        for y in (-1,1): box((x*.235,y*.235,1.70),(.07,.07,.14),'#fff6e0',.012); pyr(x*.235,y*.235,1.76,.09,.09,.15,'#a9bccd',root)
    for i in range(4):
        g=grp(rz=i*math.pi/2); cone((0,-.245,1.42),.165,.165,.03,'#e9c58c',.01,(math.pi/2,0,0),g); cone((0,-.257,1.42),.14,.14,.03,'#fffdf4',.01,(math.pi/2,0,0),g)
        for j in range(12): t=j*math.pi/6; ball((math.sin(t)*.115,-.275,1.42+math.cos(t)*.115),.010 if j%3 else .015,'#b8976c',par=g)
        h1=grp(0,-.278,1.42,0,g); h2=grp(0,-.283,1.42,0,g); box((0,0,.030),(.020,.008,.075),'#8f7a68',.003,par=h1); box((0,0,.042),(.014,.008,.105),'#8f7a68',.003,par=h2); ball((0,-.285,1.42),.016,'#8f7a68',par=g)
        anim.append(lambda u,h1=h1,h2=h2:(setattr(h1,'rotation_euler',(0,math.tau*(1/3+u),0)),setattr(h2,'rotation_euler',(0,math.tau*u*12,0))))
        for x in (-.13,0,.13): box((x,-.224,.90),(.028,.02,.50),'#eacb9a',.006,par=g)
        for x in (-.09,.09): arch(x,-.202,1.655,.09,.12,'#c9a57c',.02,par=g)
        if i: arch(0,-.262,.27,.15,.24,'#fff3de',.03,par=g); arch(0,-.274,.285,.10,.19,'#ffdf9a',.03,par=g,emit=.7)
        else: door(0,-.262,.27,.95,'#9fb4c8',g)
    lamp(.42,-.52,gz(.42,.52)-.02,.9); lamp(-.42,-.52,gz(.42,.52)-.02,.9); tree(.66,.06,.18,.78); tree(-.66,.10,.18,.72); tree(.05,.70,.18,.70)
    for t in range(9): a=-.9+t*.225; ball((math.sin(a)*.36*1.1,.36*math.cos(a)*1.1,.36),.075,'#bcd8a6')
def water(L):
    cone((0,0,.05),1.03,1.03,.14,'#a5d6df',.03,rough=.35)
    for x,y,rz,k in L:
        for d in (-1,1): ring((x+math.cos(rz)*d*.085*k,y+math.sin(rz)*d*.085*k,.105),.085*k,.016,'#fffaf0',(math.pi/2,0,rz))
def boat(x,y,k,c,sc_=('#fffaf0','#ffe6b4')):
    b=grp(x,y,.12); O.primitive_uv_sphere_add(segments=36,ring_count=18,radius=1,location=(0,0,.05*k)); o=bpy.context.object; o.scale=(.20*k,.09*k,.09*k); fin(o,c,0,b); ring((0,0,.075*k),1,.07,'#fffaf0',par=b,s=(.19*k,.085*k,.10*k))
    cone((0,0,.26*k),.010*k,.008*k,.40*k,'#c9a283',.002,par=b); wall2d([[(.02*k,.14*k),(.17*k,.14*k),(.02*k,.44*k)]],.03,sc_[0],(0,0,0),b); wall2d([[(-.02*k,.14*k),(-.13*k,.14*k),(-.02*k,.38*k)]],.03,sc_[1],(0,0,0),b); return b
def s_light():
    water([(-.62,-.48,.4,1),(.30,-.80,-.1,1),(.78,-.05,1.2,.9),(-.30,.80,2.8,1),(.45,.72,2.4,.9),(-.86,.10,1.4,.9)])
    ball((0,.05,.06),.60,'#efe0c8',(1.05,1,.40)); ball((0,.05,.14),.52,'#d3e6b4',(1.05,1,.46))
    cone((0,.08,.92),.205,.135,1.16,'#fffaf0',.02)
    def rr(z): return .205-(z-.34)/1.16*.07
    for z in (.58,.90,1.22): cone((0,.08,z),rr(z-.08)+.006,rr(z+.08)+.006,.16,'#f0a098',.006)
    cone((0,.08,1.52),.21,.21,.05,'#fffaf0',.015); ring((0,.08,1.62),.195,.010,'#fffaf0')
    for i in range(10): t=i*math.tau/10; cone((math.cos(t)*.195,.08+math.sin(t)*.195,1.575),.009,.009,.09,'#fffaf0',.001)
    cone((0,.08,1.65),.105,.105,.22,'#ffe2a4',.01,emit=1.1); cone((0,.08,1.84),.17,.02,.18,'#f0a098',.02); ball((0,.08,1.95),.03,'#f3c767')
    door(0,-.125,.36,.85,'#9fb4c8'); arch(0,-.105,.80,.085,.14,'#ffdf9a',.05,emit=.7); arch(0,-.085,1.08,.085,.14,'#ffdf9a',.05,emit=.7)
    house(.40,.20,.26,.30,.28,.26,'#fffaf0','#f0b0a0','#a9c6d2',.3,None,False,.55); house(-.36,.26,.27,.26,.26,.22,'#fbe9d0','#aebacb','#b5cda6',-.5,None,False,.5)
    for x,y,r in [(-.50,-.28,.10),(.52,-.22,.12),(.38,-.40,.07),(-.34,.56,.10),(.60,.12,.08)]: ball((x,y,.13),r,'#e6dccb',(1.2,1,.75))
    for x,y,c in [(-.22,-.28,'#f7b0a8'),(.20,-.30,'#ffd978'),(-.32,-.14,'#fffaf0'),(.30,-.14,'#f08f98'),(.05,.46,'#f7b0a8'),(-.1,.42,'#ffd978')]: ball((x,y,.33),.028,c)
    b=boat(-.62,-.42,1.05,'#a9c6e0'); b2=boat(.60,.60,.85,'#ffd9a0')
    anim.append(lambda u:[setattr(o,'location',(o.location[0],o.location[1],.12+.018*math.sin(u*math.tau*3+q))) for o,q in ((b,0),(b2,2))])
    for x,y,z in [(-.55,-.1,1.35),(.50,.1,1.58),(.62,-.3,1.10)]:
        for d in (-1,1): ball((x+d*.060,y,z+.02),.070,'#fffdf8',(1,.35,.22)).rotation_euler=(0,-d*.45,0)
        ball((x,y,z),.032,'#fffdf8',(.8,1.5,.8))
def s_bridge():
    water([(-.55,-.62,.3,1),(.10,-.82,0,1),(.62,-.50,-.5,.9),(-.45,.70,2.8,1),(.35,.78,3.2,1),(0,.35,0,.9)])
    for q in (-1,1): ball((q*.86,0,.06),.30,'#d3e6b4',(.62,1.35,.75)); ball((q*.84,.0,.04),.33,'#efe0c8',(.62,1.35,.45)); ball((q*.80,-.36,.20),.09,'#bcd8a6'); ball((q*.80,.36,.20),.09,'#aaca98')
    T=.42; D=.52
    box((0,0,D),(1.76,.34,.07),'#fff3de',.02); box((0,0,D+.04),(1.74,.22,.02),'#d8d2cc',.005)
    for i in range(9): box((-.72+i*.18,0,D+.053),(.08,.018,.008),'#fffaf0',.002)
    for q in (-1,1):
        x=q*T; box((x,0,.22),(.24,.50,.26),'#e6dccb',.03)
        for f in (-1,1):
            box((x,f*.20,.82),(.15,.10,1.30),'#c5d6df',.02); box((x,f*.20,1.49),(.19,.14,.05),'#fffaf0',.012); pyr(x,f*.20,1.51,.17,.13,.24,'#a9bccd',root); ball((x,f*.20,1.76),.022,'#f3c767')
            for z in (.75,.98,1.21): box((x,f*.252,z),(.055,.012,.13),'#fff3de',.006)
        box((x,0,1.36),(.12,.34,.12),'#c5d6df',.02); box((x,0,1.03),(.12,.34,.08),'#c5d6df',.02)
    def cab(t):
        if abs(t)<T: return .70+(1.44-.70)*(t/T)**2
        v=(.88-abs(t))/(.88-T); return .56+(1.44-.56)*v**1.35
    for f in (-1,1):
        line([(-.88+i*.022,f*.17,cab(-.88+i*.022)) for i in range(81)],.018,'#f0a098')
        for i in range(-8,9):
            t=i*.098
            if abs(abs(t)-T)>.05 and cab(t)>.62: line([(t,f*.17,cab(t)),(t,f*.17,D)],.007,'#fffaf0')
        line([(-.88,f*.17,D+.10),(.88,f*.17,D+.10)],.009,'#f6c3b8')
    b=boat(.05,-.52,1.0,'#f0a098'); b2=boat(-.10,.56,.85,'#a9c6e0'); c1=grp(0,-.055,D+.05); c2=grp(0,.055,D+.05)
    for g,c in ((c1,'#ffd08a'),(c2,'#a9c6e0')): box((0,0,.045),(.16,.075,.05),c,.015,par=g); box((-.005,0,.085),(.09,.065,.045),'#fffaf0',.015,par=g); [cone((x,y,.022),.020,.020,.014,'#8a7f8c',.003,(math.pi/2,0,0),g) for x in (-.045,.045) for y in (-.036,.036)]
    def mv(u):
        for g,d,q in ((c1,1,.2),(c2,-1,.55)):
            t=(u*2+q)%1; g.location[0]=d*(-.80+1.6*t); k=max(.01,min(1,t/.08,(1-t)/.08)); g.scale=(k,k,k)
        for o,q in ((b,0),(b2,2)): o.location[2]=.12+.018*math.sin(u*math.tau*3+q)
    anim.append(mv)
def s_wheel():
    hill(((0,0,.50),(.62,-.40,.24),(-.62,-.40,.24)),34); Z=1.24; R=.80; rx=(math.pi/2,0,0)
    cone((0,0,.30),.52,.50,.08,'#fbe3dc',.02); box((0,0,.38),(.44,.40,.10),'#f7c6c0',.02); box((0,0,.44),(.50,.46,.03),'#fffaf0',.01)
    for f in (-1,1):
        for q in (-1,1): line([(q*.38,f*.22,.32),(0,f*.15,Z)],.030,'#c3cfe6')
        line([(-.20,f*.185,.80),(.20,f*.185,.80)],.018,'#c3cfe6')
    cone((0,0,Z),.045,.045,.40,'#c3cfe6',.008,rx)
    w=grp(0,0,Z)
    for f in (-1,1): ring((0,f*.085,0),R,.020,'#c3cfe6',rx,w); ring((0,f*.085,0),R*.60,.013,'#fffaf0',rx,w); cone((0,f*.20,0),.09,.09,.04,'#ffd58a',.015,rx,w); ball((0,f*.225,0),.04,'#fffaf0',(1,.5,1),par=w)
    cs=['#f7a8b4','#ffd58a','#b0dcc8','#b9c6ec']; cb=[]
    for i in range(12):
        t=i*math.tau/12
        for f in (-1,1): line([(0,f*.085,0),(math.cos(t)*R,f*.085,math.sin(t)*R)],.010,'#fffaf0',w); ball((math.cos(t)*R,f*.095,math.sin(t)*R),.022,'#ffe6ac',par=w,emit=.8)
        line([(math.cos(t)*R,-.085,math.sin(t)*R),(math.cos(t)*R,.085,math.sin(t)*R)],.012,'#c3cfe6',w)
        e=grp(math.cos(t)*R,0,math.sin(t)*R,0,w); c=cs[i%4]; cone((0,0,-.13),.060,.080,.09,c,.018,par=e); cone((0,0,-.02),.092,.02,.06,c,.012,par=e); cone((0,0,-.075),.066,.066,.05,'#fff6e0',.004,par=e,emit=.25); cb.append(e)
    def mv(u):   # 1周で3分の1回転（色が4つごとなので、つながる）
        a=u*math.tau/3; w.rotation_euler=(0,a,0)
        for e in cb: e.rotation_euler=(0,-a,0)
    anim.append(mv)
    for x,c in ((-.64,'#f7a8b4'),(.64,'#a9c6e0')):   # 小さな屋台
        g=grp(x,-.36,gz(.64,.36)+.0,-x*.6); box((0,0,.10),(.24,.20,.20),'#fffaf0',.015,par=g); box((0,-.105,.15),(.17,.02,.09),'#ffe6ac',.005,par=g,emit=.5)
        for i in range(5): box((-.112+i*.056,-.02,.25),(.056,.30,.03),[c,'#fffaf0'][i%2],.008,(.22,0,0),par=g)
    tree(-.50,.58,.18,.68); tree(.52,.56,.18,.72)
    for i,c in enumerate(cs[:3]): z=.62+i*.10; x=.80-.07*(i-1); ball((x,.05,z),.065,c,(1,1,1.15)); line([(x,.05,z-.07),(.80,.05,.22)],.004,'#fffaf0')
def s_castle():
    hill(((0,0,.66),(0,-.7,.2)),36); P='#c9bbe4'; B='#b9c8e8'; W='#f8f0ea'; V='#efe5dd'
    def tw(x,y,r,z0,h,c,k=1.9,fl=None):
        cone((x,y,z0+h/2),r*1.04,r,h,V,.02); cone((x,y,z0+h),r*1.18,r*1.22,.07,'#fffaf0',.018); cone((x,y,z0+h+.03+r*k/2),r*1.32,.012,r*k,c,.03); ball((x,y,z0+h+.03+r*k),.024,'#f3c767')
        for i in range(4): g=grp(x,y,0,i*math.pi/2); arch(0,-r+.005,z0+h*.66,r*.42,min(.16,r*.85),'#ffdf9a',.04,par=g,emit=.7)
        if fl:
            t=z0+h+.03+r*k; cone((x,y,t+.08),.008,.008,.18,'#c9a283',.001); box((x+.065,y,t+.13),(.12,.010,.07),fl,.004)
    A=.46
    for i in range(4):   # 城壁
        g=grp(0,0,0,i*math.pi/2); box((0,-A,.42),(2*A,.12,.48),W,.015,par=g)
        for j in range(6): box((-.35+j*.14,-A,.69),(.075,.13,.08),W,.012,par=g)
        if i:
            for x in (-.17,.17): arch(x,-A-.062,.40,.09,.16,'#ffdf9a',.02,par=g,emit=.7)
    for x,y,c in [(-A,-A,P),(A,-A,P),(-A,A,B),(A,A,B)]: tw(x,y,.145,.16,.74,c)
    box((0,.05,.72),(.52,.50,.86),W,.03); tw(0,.08,.215,1.05,.44,P,2.05,'#f58ea0'); tw(-.25,-.12,.12,.60,.62,B,2.1); tw(.25,-.12,.12,.60,.78,B,2.1,'#ffd58a'); tw(.18,.28,.10,.60,.60,P,2.1); tw(-.20,.28,.10,.60,.72,B,2.1)
    arch(0,-.535,.24,.32,.42,'#fffaf0',.05); arch(0,-.552,.24,.24,.35,'#c9a283',.05)
    for x in (-.06,0,.06): box((x,-.583,.38),(.012,.01,.26),'#e6cdb0',.002)
    arch(0,-.205,.80,.13,.20,'#ffdf9a',.03,emit=.7)
    for i in range(5): y=-.64-.075*i; cone((.03*math.sin(i*1.6),y,gz(0,y)+.03),.085,.085,.03,'#fbeed8',.01)
    for x,y,k in [(.80,.0,.9),(-.80,.0,.9),(0,.76,.9)]: cypress(x,y,.12,k*.8)
    for x,y in [(-.28,-.62),(.28,-.62),(-.18,-.60),(.18,-.60),(.66,.36),(-.66,.36),(.30,.62),(-.30,.62)]: ball((x,y,gz(x,y)+.05),.075,'#bcd8a6'); ball((x*1.02,y*1.03,gz(x,y)+.11),.025,'#f7b0c0')
BASE={'orange':('#f7cd9c','#ecb98a'),'house':('#b9d3d6','#a3c0c6'),'street':('#f3c3bf','#e4aaa8'),'tower':('#bcd6c8','#a4c2b3'),'mill':('#f0bda6','#e0a78e'),'aqueduct':('#e8d3b0','#d6bd97'),'sea':('#aecbe0','#98b6cf'),'church':('#d5c3e2','#bfaad0'),
  'oak':('#c3dcb4','#a9c79a'),'brick':('#edbcae','#dca294'),'bus':('#c6d3e6','#aebfd8'),'clock':('#f3dcae','#e2c48e'),'light':('#a9d3dc','#90bfca'),'bridge':('#f5c4b4','#e6a998'),'wheel':('#f6c6d2','#e8aabb'),'castle':('#cfc2ea','#b7a7d8')}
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
