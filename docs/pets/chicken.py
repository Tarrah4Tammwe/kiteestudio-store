from lib import *
import sys
wipe(); BOX=(-190,-372,190,24); EYES=(-62,-280,62,-214); co=sys.argv[1]
C=dict(russet=('#C96F33','#8E3F18','#E39A52','#4A1F10'),white=('#FFFDFA','#F0E6E0','#FFFFFF','#E6DAD4'),black=('#2C2834','#1B1822','#3C3A4A','#1E5F63'),gold=('#EDB04C','#C67C26','#F8D184','#8A5216'),speckled=('#F1ECEC','#B9B1BA','#FFFFFF','#3D3745'))
A_,B_,W_,D_=map(hexc,C[co])
body_f=union(ell((0,.2,.86),(1.28,1.1,.86)),(cap((0,-.1,1.2),(0,-.14,2.2),.78,.42),.3)); body=Shape(body_f,(-1.5,-1.3,-.1),(1.5,1.5,2.7))
c0=(.26,-.435,2.6); er=.132
head_u=union(ell((0,-.1,2.52),(.52,.5,.5)),(cap((0,-.1,1.75),(0,-.1,2.3),.52,.44),.15)); head_f=cut(head_u,mir(ell(c0,(er*1.02,)*3)),.03); head=Shape(head_f,(-.8,-.9,1.2),(.8,.8,3.2),.022)
wing_f=mir(ell((1.1,-.12,.98),(.26,.62,.6),rot(10,0,-20))); wing=Shape(wing_f,(-1.6,-1,.3),(1.6,.8,1.7),.03)
P=mat('plume',attr=1,rough=.78,sheen=.5,spec=.12); skin=mat('skin',attr=1,rough=.7)
down=lambda p:np.stack([p[:,0]*.35,.1+0*p[:,0],-1+0*p[:,0]],-1)
def tint(p,k=1.0): n=noise(p,2.6,5); return mix(A_,B_,np.clip(.4+.4*n,0,1))
def paint_(p):
    c=tint(p)
    if co=='speckled': c=mix(np.broadcast_to(W_,p.shape),D_,(rng.random(len(p))<.42)*1.0)
    if co=='black': c=mix(c,D_,(rng.random(len(p))<.35)*.7)
    return c
tip=None if co in('white','black','speckled') else D_
g=hexc('#888')
mesh(body.v,body.t,'body',skin,tint(body.v)*.6); mesh(head.v,head.t,'head',skin,tint(head.v)*.7); mesh(wing.v,wing.t,'body',skin,B_*.6)
p,n=spread(body,14000,lambda p:.075+.035*step(1.6,.6,p[:,2]),lambda p:(p[:,2]>.05)*(p[:,2]<2.1)*1.0); z=p[:,2]; feathers(p,n,down(p),.2+.12*step(1.9,.7,z),.085+.045*step(1.9,.7,z),'body',P,paint_(p),tipped=None if tip is None else mix(paint_(p),tip,.55*np.ones(len(p))))
# soft fluff at the bottom edge
p,n=spread(wing,9000,.085,lambda p:(p[:,2]>.62)*1.0); q=step(-.1,.7,p[:,1])  # small at the shoulder, long flight feathers behind
feathers(p,n,np.stack([-.12*np.sign(p[:,0]),.35+0*p[:,0],-1+0*p[:,0]],-1),.24+.14*step(1.4,.7,p[:,2]),.1+0*q,'body',P,mix(paint_(p),B_ if co!='black' else D_,.45*np.ones(len(p))),lift=.05,cup=.3,tipped=None if tip is None else np.broadcast_to(tip,p.shape))
eyed=lambda p: np.min([np.linalg.norm(p-A(s*c0[0],c0[1],c0[2]),axis=-1) for s in(1,-1)],axis=0)
face=lambda p: step(.34,.26,np.hypot((np.abs(p[:,0])-.2)*.9,p[:,2]-2.52))*step(-.3,-.42,p[:,1])   # the bare red bit round the eyes
p,n=spread(head,26000,lambda p:.032+.035*step(2.5,1.9,p[:,2]),lambda p:(p[:,2]>1.55)*(eyed(p)>er*1.2)*(face(p)<.5)*1.0); z=p[:,2]
hf=lambda p:np.stack([p[:,0]*.9,.35+0*p[:,0],-(1.0-1.1*step(2.6,2.95,p[:,2]))],-1)
hc=mix(paint_(p),W_ if co!='black' else D_,.4*np.ones(len(p))); feathers(p,n,hf(p),.1+.2*step(2.55,1.9,z),.035+.035*step(2.5,1.9,z),'head',P,hc,lift=.2)
red=mat('comb',color=hexc('#B4101B'),rough=.42,sss=.4,sssr=(.4,.08,.05),ssss=.1,coat=.2,coatr=.35,bump=('noise',34,.35)); redskin=mat('face',color=hexc('#BE1F26'),rough=.55,sss=.3,sssr=(.4,.08,.05),ssss=.06,bump=('noise',44,.5))
fc=Shape(lambda p: np.maximum(head_u(p)-.012,-(face(p)-.45)*.2),(-.7,-.8,2),(.7,.1,3),.016); fc_=cut(fc.f,mir(ell(c0,(er*1.02,)*3)),.02); m=Shape(fc_,(-.7,-.8,2),(.7,.1,3),.016); mesh(m.v,m.t,'awake',redskin); m2=Shape(union(fc.f,(mir(ell(c0,(er*.9,)*3)),.03),k=.03),(-.7,-.8,2),(.7,.1,3),.016); mesh(m2.v,m2.t,'happy',redskin); mesh(m2.v,m2.t,'asleep',redskin)
comb=union((ell((0,-.12,2.98),(.26,.13,.12))),(ell((-.24,-.14,3.13),(.1,.09,.19),rot(0,-24,0)),.05),(ell((-.01,-.16,3.22),(.115,.095,.27)),.05),(ell((.22,-.12,3.14),(.1,.09,.2),rot(0,22,0)),.05),k=.05); wat=mir(ell((.095,-.6,2.13),(.085,.06,.17),rot(0,6,0)))
for f,lo,hi in((comb,(-.5,-.5,2.7),(.5,.3,3.6)),(wat,(-.3,-.8,1.8),(.3,-.4,2.4))): m=Shape(f,lo,hi,.014); mesh(m.v,m.t,'head',red)
beak=mat('beak',color=hexc('#EDA02E' if co!='black' else '#54484A'),rough=.32,coat=.3,coatr=.25,sss=.15,sssr=(.3,.15,.05),ssss=.05)
up=lambda p: np.maximum(cap((0,-.5,2.46),(0,-.9,2.36),.15,.015,(1.05,1,.85))(p),-(p[:,2]-(2.4+.12*(p[:,1]+.5)*1.0))); lo=lambda p: np.maximum(cap((0,-.48,2.38),(0,-.78,2.33),.115,.015,(1.05,1,.8))(p),(p[:,2]-(2.385+.12*(p[:,1]+.5))))
for f in(up,lo): m=Shape(f,(-.25,-1,2.1),(.25,-.3,2.75),.009); mesh(m.v,m.t,'head',beak)
gl=mat('eye',attr=1,rough=.08,coat=1,coatr=.02,spec=.6); dark=mat('dark',color=hexc('#1c0a0a'),rough=.45)
def flow_h(p): return down(p)
L=eyes(head_u,c0,er,eyecol('#C8742A','#4A1E08',.76,1,None,.98),14,redskin,None,gl,dark,flow_h,length=.012,line='#1c0a0a',puff=.9,droop=.9,tilt=-.02,low=.78,hood=.018,rim=0,inn=.62)
for o,_ in L: o['layer']='none'
# tail plumes
r=np.radians(np.linspace(-20,64,9)); base=np.stack([.95+.05*np.arange(9)/9,np.full(9,.7),1.0+0*r],-1); 
for j,(o_,w_) in enumerate(((0,.17),(.12,.15))):
    d=np.stack([np.sin(r+.05*j),0*r+.12,np.cos(r+.05*j)],-1); nn=np.broadcast_to(A(-.1,-1,.1),d.shape); nn=norm(nn-(nn*d).sum(-1,keepdims=True)*d)
    feathers(base+A(0,-.12*j,-.05*j)+rng.normal(size=base.shape)*.02,nn,d,np.array([1.0,1.15,1.28,1.36,1.38,1.3,1.18,1.0,.85])*(1-.3*j),w_,'tail',P,mix(np.broadcast_to(B_,base.shape),D_,(np.arange(9)%2)*.8 if co!='black' else .75*np.ones(9)),lift=.05,curve=2.2,nt=24,nu=7,round_=.7,jit=.04)
scene(BOX,ex=-.6)
if __name__=='__main__':
    if len(sys.argv)>3: render('/tmp/pets/t.png',{'body','tail','head',sys.argv[2]},spp=int(sys.argv[3]),pct=int(sys.argv[4]))
    else: out('chicken',co,BOX,EYES)
