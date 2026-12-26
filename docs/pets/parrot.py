from lib import *
import sys
wipe(); BOX=(-190,-400,190,150); EYES=(-86,-300,86,-226); co=sys.argv[1]
# head, back, chest, flight feathers, crest, beak
C=dict(green=('#58B53A','#2C8232','#F2C62B','#2559AE','#F0C22A','#EBDCB8'),scarlet=('#E23327','#B01A24','#E8412C','#1F5CB4','#E23327','#EFE4CC'),blue=('#2E8FDC','#1A5CB0','#F6B91F','#143F7C','#2E8FDC','#2A2730'),grey=('#B4BAC6','#8790A0','#D9DDE4','#C22532','#A9B0BD','#2A2730'),white=('#FFFFFF','#F3F1EE','#FFFDF6','#E9E8EA','#F6D23E','#3A363F'))
H_,B_,W_,D_,K_,Q_=map(hexc,C[co])
body_f=union(ell((0,.05,1.05),(.92,.74,1.1)),(cap((0,0,1.7),(0,0,2.4),.6,.5),.25)); body=Shape(body_f,(-1.1,-1,-.2),(1.1,1.1,2.9))
c0=(.36,-.5,2.66); er=.13
head_u=union(ell((0,0,2.62),(.7,.63,.62)),(cap((0,0,1.95),(0,0,2.4),.62,.58),.2)); head_f=cut(head_u,mir(ell(c0,(er*1.02,)*3)),.03); head=Shape(head_f,(-1,-.9,1.6),(1,.9,3.4),.022)
wing_f=mir(ell((.74,.08,1.12),(.22,.52,.92),rot(4,6,-14))); wing=Shape(wing_f,(-1.3,-.8,0),(1.3,1,2.3),.03)
P=mat('plume',attr=1,rough=.7,sheen=.5,spec=.18); skin=mat('skin',attr=1,rough=.7)
def tint(p,a,b): return mix(np.broadcast_to(a,p.shape),b,np.clip(.35+.45*noise(p,2.6,5),0,1))
mesh(body.v,body.t,'body',skin,mix(np.broadcast_to(B_,body.v.shape),W_,step(-.1,-.4,body.v[:,1]))*.6); mesh(head.v,head.t,'head',skin,H_*.7); mesh(wing.v,wing.t,'body',skin,B_*.5)
eyed=lambda p: np.min([np.linalg.norm(p-A(s*c0[0],c0[1],c0[2]),axis=-1) for s in(1,-1)],axis=0)
patch=lambda p: step(.27,.21,np.hypot(np.abs(p[:,0])-.37,(p[:,2]-2.62)*1.02))*step(-.2,-.32,p[:,1])
down=lambda p:np.stack([p[:,0]*.25,.05+0*p[:,0],-1+0*p[:,0]],-1)
p,n=spread(body,15000,.07,lambda p:(p[:,2]>-.02)*(p[:,2]<2.2)*1.0); ch=step(.62,.45,np.abs(p[:,0])+.06*noise(p,5,9))*step(-.1,-.3,p[:,1])*step(2.1,1.9,p[:,2]+.05*noise(p,6,3))
c=mix(tint(p,H_,B_),tint(p,W_,W_*.86),ch); feathers(p,n,down(p),.2,.078,'body',P,c,tipped=mix(c,B_ if co!='white' else W_,.4*ch))
p,n=spread(wing,13000,.07,lambda p:(p[:,2]>.42)*1.0); z=p[:,2]; k=step(1.35,1.05,z+.08*noise(p,4,7)); cc=mix(tint(p,B_,B_*.8 if co!='white' else B_),D_,k); 
if co=='scarlet': cc=mix(cc,hexc('#F5BE2A'),step(1.62,1.5,z)*step(1.2,1.32,z))
feathers(p,n,np.stack([-.1*np.sign(p[:,0]),.12+0*z,-1+0*z],-1),.2+.24*step(1.4,.7,z),.08+.02*k,'body',P,cc,lift=.05,cup=.35,tipped=cc*.72)
hf=lambda p:np.stack([p[:,0]*1.1,.45+0*p[:,0],-(1.0-1.25*step(2.65,3.05,p[:,2]))],-1)
p,n=spread(head,30000,lambda p:.032+.03*step(2.5,2.0,p[:,2]),lambda p:(p[:,2]>1.85)*(eyed(p)>er*1.15)*(patch(p)<.5)*(np.linalg.norm((p-A(0,-.66,2.56))*A(1,.6,1),axis=-1)>.17)*1.0); z=p[:,2]
feathers(p,n,hf(p),.095+.12*step(2.5,2.0,z),.034+.034*step(2.5,2.0,z),'head',P,tint(p,H_,mix(H_,B_,np.array(.5))),lift=.2)
bare=mat('bare',color=hexc('#FBF3E6' if co!='white' else '#E9EFF6'),rough=.6,sss=.3,sssr=(.3,.15,.1),ssss=.05,bump=('noise',50,.5))
fc=lambda p: np.maximum(head_u(p)-.012,-(patch(p)-.45)*.2); B0=((-.8,-.9,2.2),(.8,.2,3.1))
m=Shape(cut(fc,mir(ell(c0,(er*1.02,)*3)),.02),*B0,.016); mesh(m.v,m.t,'awake',bare); m=Shape(union(fc,(mir(ell(c0,(er*.9,)*3)),.03),k=.03),*B0,.016); mesh(m.v,m.t,'happy',bare); mesh(m.v,m.t,'asleep',bare)
beak=mat('beak',color=Q_,rough=.28,coat=.4,coatr=.2,bump=('noise',14,.12)); low=mat('beak2',color=hexc('#2B262E'),rough=.35,coat=.3)
bl=spline([(0,-.5,2.7),(0,-.83,2.66),(0,-1.0,2.48),(0,-1.0,2.27)],14); up=tube(bl,np.r_[np.linspace(.2,.185,6),np.linspace(.17,.025,8)]); m=Shape(union(up,k=.02),(-.4,-1.35,2.1),(.4,-.2,3),.012); mesh(m.v,m.t,'head',beak)
m=Shape(ell((0,-.72,2.36),(.12,.17,.11)),(-.3,-1,2.1),(.3,-.4,2.6),.012); mesh(m.v,m.t,'head',low)
cere=Shape(mir(ell((.07,-.66,2.86),(.075,.06,.05))),(-.3,-.9,2.7),(.3,-.4,3),.01); mesh(cere.v,cere.t,'head',mat('cere',color=hexc('#EDE3D6' if co not in('blue','grey','white') else '#4A444E'),rough=.6))
gl=mat('eye',attr=1,rough=.08,coat=1,coatr=.02,spec=.6); dark=mat('dark',color=hexc('#1c1210'),rough=.45)
L=eyes(head_u,c0,er,eyecol('#E0A030' if co in('grey','scarlet','green') else '#5A3A22','#6A3A0C' if co in('grey','scarlet','green') else '#1c0e08',.72,1,None,.98),18,bare,None,gl,dark,down,length=.012,line='#1c1210',puff=.9,droop=0,hood=.018,rim=.7)
for o,_ in L: o['layer']='none'
# crest and tail: long blades
def blades(base,ang,L,W,col,layer,back=.1,lift=.05,curve=2.0):
    r=np.radians(ang); d=np.stack([np.sin(r),0*r+back,np.cos(r)],-1); nn=np.broadcast_to(A(0,-1,.0),d.shape); feathers(base,nn,d,L,W,layer,P,col,lift=lift,curve=curve,nt=26,nu=9,round_=.75,jit=.03)
j=np.arange(7); tall=1.0 if co=='white' else .62
blades(np.stack([(j-3)*.045,-.1+.05*(j%2),3.12-.012*(j-3)**2],-1),(j-3)*11.0,np.array([.5,.6,.72,.78,.72,.6,.5])*tall,.075,np.broadcast_to(K_,(7,3)),'head',back=.35)
j=np.arange(9); blades(np.stack([(j-4)*.075,.18-.02*(j%3),0*j+.32],-1),180-(j-4)*2.6,1.62-.05*np.abs(j-4)-.12*(j%2),.11,np.where((j%3==1)[:,None],D_,B_),'tail',back=.0)
scene(BOX,ex=-.6)
if __name__=='__main__':
    if len(sys.argv)>3: render('/tmp/pets/t.png',{'body','tail','head',sys.argv[2]},spp=int(sys.argv[3]),pct=int(sys.argv[4]))
    else: out('parrot',co,BOX,EYES)
