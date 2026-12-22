# 魔法の本（単語が追加されたときの場面）を描く。Blender 5.1。使い方は README.md
#   blender --background --factory-startup --python book.py -- <出力フォルダ>/ <大きさ> <サンプル数> <コマ番号,…> <es|en>
# コマ 0＝閉じた本／0〜17＝表紙が開く／6〜29＝ページが左へめくれる／29＝開いた本
import bpy,sys,math,os,time
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:]; out,size,spp=a[0],int(a[1]),int(a[2]); frames=[int(x) for x in a[3].split(',')]; KEY=a[4]
C={'es':dict(cov='#d9786a',edge='#c4604f',in_='#f0b9a4',gem='#ffd978',rib='#7fb8b5'),'en':dict(cov='#7f9fcb',edge='#6583b3',in_='#bccfe8',gem='#ffd978',rib='#ee9088')}[KEY]
GOLD='#f3c767'; PAGE='#fff6e0'
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; O=bpy.ops.mesh
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]+[1]
M={}
def mat(h,rough=.8,emit=0):
    k=(h,rough,emit)
    if k not in M:
        m=bpy.data.materials.new(h); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=lin(h); b.inputs['Roughness'].default_value=rough
        if emit: b.inputs['Emission Color'].default_value=lin(h); b.inputs['Emission Strength'].default_value=emit
        M[k]=m
    return M[k]
def fin(o,h,par,bev=0,**k):
    o.data.materials.append(mat(h,**k)); o.parent=par
    for p in o.data.polygons: p.use_smooth=True
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=4; b.limit_method='ANGLE'; b.angle_limit=.6; o.modifiers.new('n','WEIGHTED_NORMAL')
    return o
def box(p,s,h,par,bev=.02,**k):
    O.primitive_cube_add(size=1,location=p); o=bpy.context.object; o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); return fin(o,h,par,bev,**k)
def disc(p,r,d,h,par,bev=.012,**k):   # 正面が x むきの丸
    O.primitive_cylinder_add(vertices=64,radius=r,depth=d,location=p,rotation=(0,math.pi/2,0)); return fin(bpy.context.object,h,par,bev,**k)
def ball(p,r,h,par,s=(1,1,1),**k):
    O.primitive_uv_sphere_add(segments=32,ring_count=20,radius=r,location=p); o=bpy.context.object; o.scale=s; return fin(o,h,par,**k)
def star(p,r,d,h,par,q=.5,**k):   # 角の丸い星（x むき）
    cu=bpy.data.curves.new('s','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=d/2; cu.bevel_depth=r*.16; cu.bevel_resolution=4; sp=cu.splines.new('POLY'); sp.points.add(9); sp.use_cyclic_u=True
    for i,pt in enumerate(sp.points):
        t=math.pi/2+i*math.pi/5; R=(r if i%2==0 else r*q)*.86; pt.co=(math.cos(t)*R,math.sin(t)*R,0,1)
    o=bpy.data.objects.new('s',cu); sc.collection.objects.link(o); o.parent=par; o.location=p; o.rotation_euler=(math.pi/2,0,math.pi/2); cu.materials.append(mat(h,**k)); return o
def emp(par=None):
    e=bpy.data.objects.new('g',None); sc.collection.objects.link(e); e.parent=par; return e
W,H,T,K=1.02,1.40,.34,.075   # 幅・高さ・厚み・表紙の厚み
root=emp(); book=emp(root)
box((0,.0,0),(T+K,K,H),C['edge'],book,.035)   # 背
for z in (-.42,.42): box((0,.02,z),(T+K+.012,K+.03,.07),GOLD,book,.02,rough=.45)
box((0,-T/8,0),(T*.96,T/4,H-.14),PAGE,book,.02)   # 開いたとき、まんなかを埋める紙
S={}
for s in (-1,1):   # 表紙：手前（-y）へのびる板。s=-1 が表（閉じたとき、こちらを向く）
    g=emp(book); g.location=(s*T/2,0,0); S[s]=g
    box((s*K/2,-W/2,0),(K,W,H),C['cov'],g,.04)
    box((-s*.004,-W/2+.01,0),(.02,W-.10,H-.10),C['in_'],g,.01)
    box((-s*(T/4),-W/2+.045,0),(T/2-.004,W-.13,H-.13),PAGE,g,.02)
    for i in range(4): box((-s*(.03+i*.034),-W+.113,0),(.006,.01,H-.15),'#e9d5ae',g,.002)
    X=s*(K+.004)
    for y in (-.10,-W+.09):
        for z in (-1,1): disc((X,y,z*(H/2-.09)),.085,.03,GOLD,g,.012,rough=.45); ball((X+s*.016,y,z*(H/2-.09)),.03,'#fff3de',g)
    if s==-1:
        cy=-W/2
        disc((X,cy,.10),.335,.03,C['edge'],g); disc((X-.008,cy,.10),.295,.04,'#fff3de',g); star((X-.045,cy,.10),.255,.03,C['gem'],g,.56,rough=.5)
        F=X-.115   # 顔：にっこり目・ほっぺ・口
        for d in (-1,1):
            ball((F+.012,cy+d*.075,.125),.026,'#5a4038',g,(.5,1,1.25)); ball((F+.008,cy+d*.082,.135),.008,'#ffffff',g); ball((F+.03,cy+d*.128,.075),.026,'#f7a08c',g,(.4,1.2,.8))
        for i in range(9): t=math.pi*(1.15+.7*i/8); ball((F+.012,cy+math.cos(t)*.034,.092+math.sin(t)*.028),.0085,'#5a4038',g)
        for y,z,r in ((-.24,-.40,.055),(cy,-.44,.075),(-W+.24,-.40,.055)): star((X-.012,y,z),r,.015,'#ffe7a8',g,.5,rough=.5)
        for y in (-.27,-W+.27): star((X-.012,y,.52),.05,.015,'#ffe7a8',g,.5,rough=.5)
# 留め具：裏表紙から前へ回る帯。はじめに外れる
clip=emp(S[1]); clip.location=(K/2,-W,0)
box((-(T+K*2)/2+.0,-.035,-.02),(T+K*2+.05,.045,.17),GOLD,clip,.02,rough=.45); box((-(T+K*1.5)-.03,.075,-.02),(.045,.25,.17),GOLD,clip,.02,rough=.45); ball((-(T+K*1.5)-.055,.12,-.02),.05,'#fff3de',clip,(.6,1,1))
# 右のページの絵：星と、文字のかわりの線（左向きの面なので、手前の x はマイナス）
for y,z,r,h in ((-.52,.20,.20,'#ffdc86'),(-.27,.44,.055,'#f7b9a8'),(-.78,.42,.07,'#bcd8d2')): star((-(T/2+.022),y,z),r,.004,h,S[1],.52)
for i,q in enumerate((.56,.62,.40)): box((-(T/2+.026),-.52,-.16-i*.13),(.006,q,.035),'#e6cfa4',S[1],.002)
# しおり
box((.02,-.55,-H/2-.03),(.012,.13,.30),C['rib'],book,.004)
# ページ（1枚ずつ、曲がる面）
N=22; leaves=[]
def leaf(emit=.0):
    me=bpy.data.meshes.new('l'); h=H-.14; me.from_pydata([(0,0,z) for i in range(N+1) for z in (-h/2,h/2)],[],[(2*i,2*i+2,2*i+3,2*i+1) for i in range(N)])
    o=bpy.data.objects.new('l',me); sc.collection.objects.link(o); o=fin(o,PAGE,book,emit=emit); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=.008; m.offset=0; return o
def bend(o,al,ph,lag):   # al＝向き（-は左）、ph＝表紙の開き、lag＝めくる途中のしなり
    k=math.sin(ph)**2; o['al']=al
    for i in range(N+1):
        u=i/N; q=al-lag*math.sin(u*math.pi*.5)*.9; r=u*(W-.10); x=math.sin(q)*r; y=-math.cos(q)*r-(T/2+.016)*k*(1-math.exp(-u*7)); x+=math.copysign(min(T/2,r*.3),al)*k*abs(math.sin(al))
        for j in (0,1): o.data.vertices[2*i+j].co.x=x; o.data.vertices[2*i+j].co.y=y
    o.data.update()
L0,R0=leaf(.12),leaf(.12); fl=[leaf(.08) for _ in range(6)]
def ease(x): x=max(0,min(1,x)); return x*x*(3-2*x)
def area(p,e,s,c):
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=s; l.color=lin(c)[:3]; o=bpy.data.objects.new('l',l); o.location=p; o.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(o)
area((-3,-4,4.5),260,2.6,'#fff0da'); area((4.5,-3.5,1.5),90,4,'#ffe3dc'); area((1,4,4),110,3,'#dcecff')
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=lin('#fdf1e2'); w.node_tree.nodes['Background'].inputs[1].default_value=.62
c=bpy.data.cameras.new('c'); c.lens=86; co=bpy.data.objects.new('c',c); co.location=(0,-7.9,1.9); co.rotation_euler=(Vector((0,0,0))-co.location).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(co); sc.camera=co
sc.render.engine='BLENDER_EEVEE'; sc.eevee.taa_render_samples=spp; sc.render.film_transparent=True; sc.view_settings.view_transform='Standard'
sc.render.resolution_x=size; sc.render.resolution_y=int(size*.8); sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'
for f in frames:
    e=ease((f-3)/15); ph=e*math.radians(80); be=(1-e)*math.radians(90-14)
    book.rotation_euler=(0,0,be); book.location=(-(1-e)*W*.5,0,0)
    root.rotation_euler=(math.radians(-14-10*e),math.radians(-5*(1-e)),0)
    S[-1].rotation_euler=(0,0,-ph); S[1].rotation_euler=(0,0,ph)
    clip.rotation_euler=(0,0,ease(f/5)*math.radians(115)); clip.scale=(1-.99*ease((f-4)/5),)*3
    bend(L0,-ph,ph,0); bend(R0,ph,ph,0)
    for i,o in enumerate(fl):
        t=ease((f-7-i*1.9)/11); al=ph*(1-2*t); bend(o,al if abs(al)>1e-4 else 1e-4,ph,-math.sin(math.pi*t)*.75); o.hide_render=(t<=0 or t>=1)
    sc.render.filepath=os.path.abspath(f'{out}{f:03d}.png'); t0=time.time(); bpy.ops.render.render(write_still=True); print('FRAME',f,round(time.time()-t0,1),flush=True)
