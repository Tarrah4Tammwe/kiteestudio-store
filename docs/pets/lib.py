# Soft shapes -> mesh -> fur, feathers or skin -> Cycles. 100 drawing units = 1 here; x right, z up, camera looks along +y.
import bpy, math, numpy as np, os, time
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates
from skimage.measure import marching_cubes
bpy.ops.preferences.addon_enable(module='cycles')
rng=np.random.default_rng(7)
A=lambda *a: np.array(a,dtype=np.float32)
def hexc(h):
    h=h.lstrip('#'); h=''.join(x*2 for x in h) if len(h)==3 else h; c=np.array([int(h[i:i+2],16)/255 for i in (0,2,4)]); return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def rot(rx=0,ry=0,rz=0):
    rx,ry,rz=map(math.radians,(rx,ry,rz)); cx,sx,cy,sy,cz,sz=math.cos(rx),math.sin(rx),math.cos(ry),math.sin(ry),math.cos(rz),math.sin(rz)
    return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])
# --- soft shapes: each returns a distance for an (n,3) set of points
def ell(c,r,R=None):
    c,r=A(*c),A(*r)
    def f(p):
        q=p-c
        if R is not None: q=q@R
        k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/(r*r),axis=-1)+1e-6
        return k0*(k0-1)/k1
    return f
def cap(a,b,ra,rb,sq=(1,1,1)):
    a,b,s=A(*a),A(*b),A(*sq)
    def f(p):
        d=(b-a)/s; q=(p-a)/s; t=np.clip((q@d)/(d@d),0,1)
        return (np.linalg.norm(q-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t))*min(sq)
    return f
def mir(f):
    return lambda p: np.minimum(f(p),f(p*A(-1,1,1)))
def tube(pts,rs):
    parts=[cap(pts[i],pts[i+1],rs[i],rs[i+1]) for i in range(len(pts)-1)]
    return lambda p: np.min([f(p) for f in parts],axis=0)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def union(*fs,k=.15):
    def f(p):
        d=None
        for x in fs:
            kk=k
            if isinstance(x,tuple): x,kk=x
            v=x(p); d=v if d is None else smin(d,v,kk)
        return d
    return f
def cut(f,g,k=.05): return lambda p: -smin(-f(p),g(p),k)
def spline(pts,n):
    from scipy.interpolate import CubicSpline
    pts=np.array(pts,float); t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]
    return CubicSpline(t/t[-1],pts)(np.linspace(0,1,n))
class Shape:
    def __init__(s,f,lo,hi,h=.03):
        s.f=f; lo,hi=np.array(lo,float),np.array(hi,float); n=np.ceil((hi-lo)/h).astype(int)+1
        g=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*h for i in range(3)],indexing='ij'),-1).astype(np.float32)
        d=np.concatenate([f(g[i].reshape(-1,3)).reshape(1,n[1],n[2]) for i in range(n[0])])
        v,t,nn,_=marching_cubes(d,0,spacing=(h,)*3); s.v=(v+lo).astype(np.float32); s.t=t[:,::-1]
        s.n=s.grad(s.v)
    def grad(s,p,e=.012):
        g=np.stack([s.f(p+A(*(e*(np.arange(3)==i))))-s.f(p-A(*(e*(np.arange(3)==i)))) for i in range(3)],-1); return g/(np.linalg.norm(g,axis=-1,keepdims=True)+1e-9)
    def sample(s,n,keep=None):
        a,b,c=(s.v[s.t[:,i]] for i in range(3)); ar=np.linalg.norm(np.cross(b-a,c-a),axis=1)
        i=rng.choice(len(ar),n,p=ar/ar.sum()); u,v=rng.random(n),rng.random(n); m=u+v>1; u[m],v[m]=1-u[m],1-v[m]
        p=a[i]+(b[i]-a[i])*u[:,None]+(c[i]-a[i])*v[:,None]
        if keep is not None: p=p[rng.random(n)<keep(p)]
        return p.astype(np.float32),s.grad(p)
def noise(p,scale,seed=0):
    r=np.random.default_rng(seed); g=r.random((24,24,24)).astype(np.float32); q=(p*scale+100+seed*3.3)
    return map_coordinates(g,q.T,order=1,mode='grid-wrap')*2-1
def norm(v): return v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-9)
def step(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def mix(a,b,t): t=np.asarray(t)[...,None]; return a*(1-t)+b*t
# --- into Blender
def mat(name,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    names=dict(rough='Roughness',sss='Subsurface Weight',sssr='Subsurface Radius',ssss='Subsurface Scale',coat='Coat Weight',coatr='Coat Roughness',spec='Specular IOR Level',sheen='Sheen Weight',trans='Transmission Weight',metal='Metallic',alpha='Alpha',em='Emission Strength',emc='Emission Color',ior='IOR',color='Base Color')
    for a,v in k.items():
        if a in names: b.inputs[names[a]].default_value=(*v,1) if a in('color','emc') else v
    if k.get('attr'):
        t=m.node_tree; n=t.nodes.new('ShaderNodeAttribute'); n.attribute_name='col'; t.links.new(n.outputs['Color'],b.inputs['Base Color'])
        if k.get('sss'): pass
    if k.get('bump'):
        kind,scale,amt=k['bump']; t=m.node_tree; tc=t.nodes.new('ShaderNodeTexCoord')
        x=t.nodes.new('ShaderNodeTexVoronoi' if kind!='noise' else 'ShaderNodeTexNoise'); x.inputs['Scale'].default_value=scale
        if kind=='scales': x.feature='DISTANCE_TO_EDGE'
        bu=t.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=amt; bu.inputs['Distance'].default_value=.02
        t.links.new(tc.outputs['Object'],x.inputs['Vector']); out=x.outputs['Distance'] if kind!='noise' else x.outputs[0]
        if kind=='scales':
            r=t.nodes.new('ShaderNodeMapRange'); r.inputs[2].default_value=.12; t.links.new(out,r.inputs[0]); out=r.outputs[0]
        t.links.new(out,bu.inputs['Height']); t.links.new(bu.outputs[0],b.inputs['Normal'])
    return m
def furmat(rough=.35,radial=.45,coat=0.0):
    m=bpy.data.materials.new('fur'); m.use_nodes=True; t=m.node_tree; t.nodes.clear()
    o=t.nodes.new('ShaderNodeOutputMaterial'); h=t.nodes.new('ShaderNodeBsdfHairPrincipled'); h.parametrization='COLOR'
    a=t.nodes.new('ShaderNodeAttribute'); a.attribute_name='col'; t.links.new(a.outputs['Color'],h.inputs['Color'])
    h.inputs['Roughness'].default_value=rough; h.inputs['Radial Roughness'].default_value=radial; h.inputs['Random Roughness'].default_value=.2
    t.links.new(h.outputs[0],o.inputs['Surface']); return m
def link(o,layer): o['layer']=layer; bpy.context.scene.collection.objects.link(o); return o
def mesh(v,t,layer,m,col=None,smooth=True):
    me=bpy.data.meshes.new('m'); me.from_pydata(np.asarray(v).tolist(),[],np.asarray(t).tolist())
    if col is not None:
        a=me.color_attributes.new('col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[np.broadcast_to(col,(len(v),3)),np.ones(len(v))].astype(np.float32).ravel())
    me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
    me.update(); return link(bpy.data.objects.new('m',me),layer)
def setcol(o,col):
    me=o.data; n=len(me.vertices) if o.type=='MESH' else len(me.curves)
    a=me.attributes['col']; a.data.foreach_set('color',np.c_[np.broadcast_to(col,(n,3)),np.ones(n)].astype(np.float32).ravel()); me.update_tag()
def strands(P,layer,m,col,r0=.006,r1=.0012):
    """P: (n,k,3) points along each hair."""
    n,k,_=P.shape; c=bpy.data.hair_curves.new('h'); c.add_curves([k]*n)
    c.attributes['position'].data.foreach_set('vector',P.astype(np.float32).ravel())
    r=c.attributes.get('radius') or c.attributes.new('radius','FLOAT','POINT')
    rad=np.linspace(1,0,k)**.8; R=(np.broadcast_to(np.asarray(r0),(n,))[:,None]*rad+r1*(1-rad)); r.data.foreach_set('value',R.astype(np.float32).ravel())
    a=c.attributes.new('col','FLOAT_COLOR','CURVE'); a.data.foreach_set('color',np.c_[np.broadcast_to(col,(n,3)),np.ones(n)].astype(np.float32).ravel())
    c.materials.append(m); return link(bpy.data.objects.new('h',c),layer)
def fur(shape,n,length,flow,keep=None,lift=.45,clump=.35,clumps=.02,wild=.25,k=6,curl=0.0,seed=1):
    p,nn=shape.sample(n,keep); L=length(p)*(.7+.6*rng.random(len(p)))
    f=flow(p); f=f-(f*nn).sum(-1,keepdims=True)*nn; f=norm(f)
    w=np.stack([noise(p,5,seed+i) for i in range(3)],-1); f=norm(f+wild*w+.12*rng.normal(size=p.shape)); f=norm(f-(f*nn).sum(-1,keepdims=True)*nn)
    t=np.linspace(0,1,k)[None,:,None]; l=L[:,None,None]
    lift=np.broadcast_to(lift(p) if callable(lift) else lift,(len(p),))[:,None,None]
    P=p[:,None]-nn[:,None]*.012+l*t*(nn[:,None]*lift*(1.35-.7*t)+f[:,None]*(1-lift*.55)*(.55+.45*t))
    if clump:
        c=rng.choice(len(p),max(8,int(len(p)*clumps)),replace=False); _,i=cKDTree(p[c]).query(p); C=P[c][i]
        P=P+(C-P)*(clump*t**1.6*(.5+.8*rng.random((len(p),1,1))))
    if curl:
        ph=rng.random(len(p))*6.28; P=P+curl*l*t*np.stack([np.sin(ph[:,None]+t[...,0]*7),np.cos(ph[:,None]+t[...,0]*7),0*t[...,0]+0*ph[:,None]],-1)
    return p,nn,P
def feathers(p,n,f,L,W,layer,m,col,lift=.18,curve=.5,cup=.5,nt=18,nu=9,tipped=None,round_=.55,jit=.12):
    """One little blade for every point: L long, W wide, lying along f. col: (n,3), tipped: a darker or lighter colour at the tip."""
    k=len(p); f=f-(f*n).sum(-1,keepdims=True)*n; f=norm(norm(f)+jit*rng.normal(size=p.shape)); f=norm(f-(f*n).sum(-1,keepdims=True)*n); s=np.cross(f,n)
    t=np.linspace(0,1,nt); u=np.linspace(-1,1,nu); T,U=np.meshgrid(t,u,indexing='ij'); T,U=T.ravel(),U.ravel()
    prof=(np.sin(np.clip(T**round_,0,1)*np.pi*.93+.12)**.75); L=np.broadcast_to(L,(k,))*(1+.15*rng.normal(size=k)); W=np.broadcast_to(W,(k,))
    a=L[:,None]*T; h=L[:,None]*(lift*T-curve*lift*T**2)+.012*rng.random((k,1)); w=W[:,None]*U*prof
    V=p[:,None]+f[:,None]*a[...,None]+n[:,None]*(h-cup*W[:,None]*U**2*prof)[...,None]+s[:,None]*w[...,None]
    i=np.arange(nt*nu).reshape(nt,nu); q=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4); Q=(q[None]+(np.arange(k)*nt*nu)[:,None,None]).reshape(-1,4)
    c=np.broadcast_to(col,(k,3)); c=c*(1+.1*rng.normal(size=(k,1))); shade=(.62+.42*T+.085*np.sin(T*44-np.abs(U)*9))-.16*(np.abs(U)<.12); C=c[:,None]*shade[None,:,None]
    if tipped is not None: C=mix(C,np.broadcast_to(tipped,(k,3))[:,None],np.broadcast_to(step(.72,.95,T+.12*np.abs(U)),(k,nt*nu)))
    V=V.reshape(-1,3); me=bpy.data.meshes.new('f'); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.astype(np.float32).ravel()); me.loops.add(Q.size); me.loops.foreach_set('vertex_index',Q.astype(np.int32).ravel()); me.polygons.add(len(Q)); me.polygons.foreach_set('loop_start',np.arange(0,Q.size,4,dtype=np.int32)); me.update(calc_edges=True)
    at=me.color_attributes.new('col','FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.c_[np.clip(C,0,1).reshape(-1,3),np.ones(len(V))].astype(np.float32).ravel()); me.polygons.foreach_set('use_smooth',np.ones(len(Q),bool)); me.materials.append(m); me.update()
    return link(bpy.data.objects.new('f',me),layer)
def spread(shape,n,gap,keep=None):
    """Points with room between them."""
    p,nn=shape.sample(n,keep); o=[]; T=cKDTree(p); dead=np.zeros(len(p),bool); g=gap(p) if callable(gap) else np.full(len(p),gap)
    for i in range(len(p)):
        if dead[i]: continue
        o.append(i); dead[T.query_ball_point(p[i],g[i])]=True
    return p[o],nn[o]
def ball(c,r,layer,m,seg=96,colf=None,R=None):
    u,v=np.meshgrid(np.linspace(0,2*np.pi,seg,endpoint=False),np.linspace(0,np.pi,seg//2+1)); d=np.stack([np.sin(v)*np.cos(u),-np.cos(v),np.sin(v)*np.sin(u)],-1).reshape(-1,3)
    i=np.arange((seg//2)*seg).reshape(seg//2,seg); j=np.roll(i,-1,1); q=np.stack([i,j,j+seg,i+seg],-1).reshape(-1,4)
    p=d*np.array(r)
    if R is not None: p=p@np.array(R).T
    o=mesh(p+np.array(c),q[:,::-1],layer,m,colf(d) if colf else None); return o
def wire(pts,r,layer,m,col,n=40):
    P=spline(pts,n)[None]; rr=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(r)),r)
    o=strands(P,layer,m,np.array([col]),1,1); o.data.attributes['radius'].data.foreach_set('value',rr.astype(np.float32)); return o
def eyecol(iris,edge,pupil=.45,slit=1.0,white=None,lim=.92,seed=3):
    """Colours for a ball seen from -y. pupil and lim are sines of the angle."""
    iris,edge=hexc(iris),hexc(edge)
    def f(d):
        x,z=d[:,0],d[:,2]; r=np.hypot(x,z); a=np.arctan2(z,x); front=d[:,1]<0
        ray=.5+.5*np.sin(a*34+3*np.sin(a*7))*np.sin(a*13+1)
        c=mix(iris*1.25,edge,np.clip((r-pupil)/(lim-pupil),0,1)**1.4); c=c*(.8+.4*ray)[:,None]
        c=mix(c,iris*1.7,.45*step(.1,-.6,z)*step(lim,pupil,r))
        c=mix(np.zeros(3)+.004,c,step(pupil*.94,pupil*1.06,np.hypot(x/slit,z)))
        c=mix(c,np.zeros(3)+.006 if white is None else hexc(white),step(lim-.05,lim+.02,r))
        c[~front]=.006 if white is None else hexc(white); return c
    return f
def collar(f,c,r,ry,tilt=-30,drop=.0):
    """The plum collar with the gold star tag. f: the body's shape, c: middle of the neck."""
    a=np.linspace(np.pi*1.17,np.pi*1.83,40); R=rot(tilt,0,0); base=np.stack([np.cos(a),np.sin(a),0*a],-1)@R.T
    pts=[]
    for d in base:  # rests on top of the fur, wherever that is
        t=np.linspace(0,1.4,300); p=A(*c)+d*t[:,None]; i=np.argmax(f(p)>.085); pts.append(p[i])
    pts=np.array(pts); velvet=mat('velvet',color=hexc('#7E1840'),rough=.6,sheen=.25); gold=mat('gold',color=hexc('#E9B23C'),metal=1,rough=.22)
    for dz,r_,m in((0,.062,velvet),(.055,.012,gold),(-.055,.012,gold)): wire(pts+A(0,-.0,dz),[r_,r_],'body',m,hexc('#9C2350'),160)
    i=np.argmin(pts[:,1]); q=pts[i]+A(0,-.075,-.19); ball(q,(.125,.03,.125),'body',gold); a=np.linspace(0,2*np.pi,60); ring=np.stack([.125*np.cos(a)+q[0],0*a+q[1]-.012,.125*np.sin(a)+q[2]],-1); wire(ring,[.016,.016],'body',gold,0,80)
    k=np.arange(8); rr=np.where(k%2==0,.082,.034); st=np.stack([rr*np.sin(k*np.pi/4),0*k-.045,rr*np.cos(k*np.pi/4)],-1)+q; mesh(np.r_[st,[q+A(0,-.06,0)]],[[8,int(j),int((j+1)%8)] for j in k],'body',mat('plum',color=hexc('#6B1A4A'),rough=.35,coat=.5),smooth=False)
def scene(box,px=200,ex=0.0):
    """box: x0,y0,x1,y1 in drawing units (y down), px: pixels per 100 units."""
    s=bpy.context.scene
    x0,y0,x1,y1=box; w,h=(x1-x0)/100,(y1-y0)/100
    s.render.engine='CYCLES'; s.cycles.device='CPU'; s.render.resolution_x=round(w*px); s.render.resolution_y=round(h*px); s.render.film_transparent=True
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    s.view_settings.view_transform='Khronos PBR Neutral'; s.view_settings.exposure=-.05+ex
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=max(w,h); o=bpy.data.objects.new('c',c); tilt=math.radians(7)
    mid=np.array([(x0+x1)/200,0,-(y0+y1)/200]); d=20
    o.location=(mid[0],-d*math.cos(tilt),mid[2]+d*math.sin(tilt)); o.rotation_euler=(math.pi/2-tilt,0,0); s.collection.objects.link(o); s.camera=o
    def area(loc,to,size,e,col,shine=False):
        l=bpy.data.lights.new('l','AREA'); l.shape='DISK'; l.energy=e; l.size=size; l.color=col; q=bpy.data.objects.new('l',l); q.location=loc
        from mathutils import Vector
        q.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); s.collection.objects.link(q); q.visible_glossy=shine
    zc=mid[2]
    area((-4.2,-5,zc+4.2),(0,0,zc),3,760,(1,.94,.86),True); area((5,-4.5,zc+1),(0,0,zc),4,480,(1,.95,.95)); area((3.2,4.5,zc+3.6),(0,0,zc+.3),2.2,900,(1,.86,.72)); area((-3.6,4,zc+2.4),(0,0,zc+.2),2,420,(.86,.84,1))
    area((0,-6,zc-1.2),(0,0,zc-.6),4.5,330,(1,.93,.87))
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.9,.86,.85,1); w.node_tree.nodes['Background'].inputs[1].default_value=.6
    s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.03; s.cycles.max_bounces=10; s.cycles.transparent_max_bounces=8
    s.cycles.use_denoising=True; s.cycles.denoiser='OPENIMAGEDENOISE'
def onto(f,x,z,y0=-1.6,y1=.6):
    """Where a line going straight back from the viewer first meets a shape."""
    y=np.linspace(y0,y1,440); p=np.stack([0*y+x,y,0*y+z],-1); i=np.argmax(f(p)<0); return A(x,y[i],z)
def eyes(uncut,c,er,look,yaw,skin,F,gl,dark,flow,length=.06,r0=.0066,n=26000,puff=.96,lash=1.0,line='#1c0f10',rim=1.0,both=True,ballr=(1,1,1),hood=.03,droop=.84,lidline=None,tilt=-.05,low=0,inn=.97):
    """Open eyes on the layer 'awake', shut ones on 'happy' and 'asleep'. Gives back the fur on the lids, to be coloured."""
    res=[]
    for s in((1,-1) if both else (1,)):
        cc=A(s*c[0],c[1],c[2]); ya=math.radians(yaw*s); R=rot(0,0,yaw*s); f=A(math.sin(ya),-math.cos(ya),0); side=A(math.cos(ya),math.sin(ya),0); up=A(0,0,1)
        ball(cc,(er*ballr[0],er*ballr[1],er*ballr[2]),'awake',gl,colf=look,R=R)
        if rim:
            if hood and not droop:
                an=np.linspace(np.pi*1.04,-np.pi*.04,24); an=an if s>0 else an; wire(np.array([cc+f*er*(.45+.22*np.sin(a))+(side*np.cos(a)*ballr[0]*.95+up*np.sin(a)*ballr[2]*.86)*er for a in an]),[.008,hood*.8,hood,hood*1.05,hood,hood*.8,.008],'awake',dark,hexc(line),80)
            ang=np.linspace(0,2*np.pi,40); wire(np.array([cc+f*er*.42+(side*np.cos(a)*ballr[0]+up*np.sin(a)*ballr[2])*er*.93 for a in ang]),[.017*rim]*2,'awake',dark,hexc(line),80)
        shut=union(uncut,(ell(cc,(er*puff,)*3),.12)); g=er*1.7; lid=Shape(shut,cc-g,cc+g,.02)
        mv=np.linalg.norm(lid.v-cc,axis=1)<er*1.45; tt=lid.t[mv[lid.t].all(1)]
        near=lambda p: (np.linalg.norm(p-cc,axis=-1)<er*1.12)*(((p-cc)@f)>-.02)*1.0
        if F is not None: lp,ln,Lh=fur(lid,n,length if callable(length) else (lambda p:length+0*p[:,0]),flow,keep=near,lift=.4,clump=.5,wild=.2,clumps=.03)
        if droop:
            arc=lambda x: er*(droop*np.sqrt(np.clip(1-(x*.93)**2,0,1))+tilt*s*x)  # follows the eye; tilt above 0 lifts the outer corner
            cutz=lambda p: np.maximum((p-cc)@up-arc(((p-cc)@side)/er), (-((p-cc)@up)-er*low*np.sqrt(np.clip(1-(((p-cc)@side)/er*.93)**2,0,1))) if low else -9)  # low: a lower lid, so the eye is an almond and not a ball
            top=Shape(union(uncut,(ell(cc,(er*(1.05 if low else 1.0),)*3),.1)),cc-g*1.25,cc+g*1.25,.012); kv=(np.linalg.norm(top.v-cc,axis=1)<(er*1.05+.125 if low else er*1.4))&(cutz(top.v)>0); o=mesh(top.v,top.t[kv[top.t].all(1)],'awake',skin,hexc('#888')); res.append((o,top.v))
            if F is not None:
                up_,un,Uh=fur(top,int(n*.8),lambda p:.75*length+0*p[:,0],flow,keep=lambda p:near(p)*(cutz(p)>0),lift=.4,clump=.45,wild=.18,clumps=.04); res.append((strands(Uh,'awake',F,hexc('#888'),r0),up_))
            q=[]
            for x in np.linspace(-(inn if s>0 else .97),(.97 if s>0 else inn),15): a_=cc+side*x*er+up*arc(x); q.append(onto(top.f,a_[0],a_[2])+f*.016)
            wire(q,[.008,hood*.9,hood,hood,hood,hood*.9,.008],'awake',dark,hexc(line),60)
        for st,u in(('happy',1),('asleep',-1)):
            o=mesh(lid.v,tt,st,skin,hexc('#888')); res.append((o,lid.v))
            if F is not None: res.append((strands(Lh,st,F,hexc('#888'),r0),lp))
            pts=[]
            for x in np.linspace(-1,1,9):
                q=cc+side*x*.86*er+up*u*er*(.42*(1-x*x)-.2); pts.append(onto(shut,q[0],q[2])+f*((length(q[None])[0] if callable(length) else length)*.55+.012))
            wire(pts,[.006*lash,.02*lash,.025*lash,.02*lash,.006*lash],st,mat('lidline',color=hexc(lidline),rough=.5) if lidline else dark,hexc(lidline or line))
    return res
def render(path,show,cast=None,spp=48,pct=100,cutout=()):
    """show: layers in the picture. cast: layers that only leave their shadow."""
    s=bpy.context.scene; cast=cast or set()
    for o in s.objects:
        L=o.get('layer')
        if L is None: continue
        on=L in show; o.hide_render=not(on or L in cast or L in cutout); o.visible_camera=on or L in cutout; o.is_holdout=L in cutout
    s.cycles.samples=spp; s.render.resolution_percentage=pct; s.render.filepath=path; t=time.time(); bpy.ops.render.render(write_still=True); print(os.path.basename(path),round(time.time()-t,1),flush=True)
def wipe():
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.preferences.addon_enable(module='cycles')

def out(pet,coat,box,eyes,spp=20,pct=int(os.environ.get('PCT',80)),states=('happy','asleep'),only=None,parts=(('tail',{'tail'},{'body','head'}),('body',{'body'},{'head','tail'}),('head',{'head','awake'},set()))):
    """Every picture one coat needs: tail, body and head apart, and the face with its eyes shut."""
    from PIL import Image
    d=f'/tmp/pets/out/{pet}'; os.makedirs(d,exist_ok=True); only=only or (os.environ.get('ONLY','').split() or None); s=bpy.context.scene; W,H=box[2]-box[0],box[3]-box[1]
    for n,show,cast in parts:
        if only and n not in only: continue
        render(f'{d}/{coat}-{n}.png',show,cast,spp,pct,{'body'} if n=='head' else ())
    s.render.use_border=True; s.render.border_min_x=(eyes[0]-box[0])/W; s.render.border_max_x=(eyes[2]-box[0])/W; s.render.border_max_y=1-(eyes[1]-box[1])/H; s.render.border_min_y=1-(eyes[3]-box[1])/H
    for st in states:
        if only and st not in only: continue
        render(f'{d}/{coat}-{st}.png',{'head',st},set(),spp+8,pct,{'body'})
    s.render.use_border=False
