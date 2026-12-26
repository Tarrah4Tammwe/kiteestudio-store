from lib import *
import sys
wipe(); BOX=(-205,-125,200,110); EYES=(-140,-40,-10,50); co=sys.argv[1]
C=dict(pink=('#FBC6CF','#F09DB0','#D8315F','#FFE6E8'),gold=('#F9D888','#EBAA48','#E0683C','#FFF3CF'),white=('#FFF7F5','#F3DADF','#EE5F86','#FFFFFF'),wild=('#7E8460','#4C5440','#9C3F66','#B9BB94'),blue=('#9DBBE8','#5F82C6','#7440B4','#DCE8FA'))
A_,B_,G_,W_=map(hexc,C[co]); H0=A(-.72,-.3,.13); dkp=co=='wild'
hu=lambda p: smin(ell((0,0,0),(.7,.52,.44))(p-H0),ell((0,-.22,-.12),(.6,.42,.29))(p-H0),.12)
sp=spline([(-.5,-.1,.02),(.1,.02,.02),(.7,.06,0),(1.25,.02,.05),(1.75,-.02,.16)],18); bod=tube(sp,np.interp(np.linspace(0,1,18),[0,.3,.55,.8,1],[.33,.36,.27,.12,.03]))
def leg(a,b,c,r): return tube(spline([a,b,c],7),np.linspace(r*1.25,r*.75,7))
feet=[(-.42,-.6,-.66),(.02,-.3,-.7),(.42,-.5,-.62),(.86,-.2,-.6)]
L_=[leg((-.3,-.25,-.12),(-.34,-.5,-.36),feet[0],.095),leg((-.1,.0,-.15),(.0,-.15,-.42),feet[1],.08),leg((.5,-.12,-.1),(.5,-.38,-.34),feet[2],.095),leg((.62,.05,-.1),(.8,-.08,-.35),feet[3],.08)]
toes=[]
for x,y,z in feet:
    for a in(-55,-18,18,55): r=math.radians(a+8); toes.append(cap((x,y,z),(x+.15*math.sin(r),y-.07,z-.13*math.cos(r)),.045,.026))
body=Shape(union(bod,(union(*L_,k=.03),.1),(lambda p:np.min([t(p) for t in toes],0),.03)),(-1.1,-.9,-1),(2,.6,.6),.021)
fin=lambda p: ell((1.2,.0,.06),(.8,.045,.31),rot(0,-9,0))(p); fz=Shape(union(cut(fin,lambda p:-(p[:,0]-.1),.05),(ell((.55,.03,.3),(.7,.035,.14)),.05)),(-.4,-.3,-.6),(2.1,.3,.8),.018)
head=Shape(hu,(-1.6,-1.1,-.5),(.2,.4,.7),.02)
k=dict(rough=.3,coat=.45,coatr=.2,bump=('noise',30,.1)); sk=mat('skin',attr=1,sss=.15 if dkp else .5,sssr=(.35,.14,.1),ssss=.14,**k); fm=mat('fin',attr=1,rough=.35,sss=.4,sssr=(.35,.14,.1),ssss=.1,trans=.0,alpha=.8,coat=.3); gm=mat('gill',attr=1,rough=.4,sss=.5,sssr=(.4,.08,.08),ssss=.1,coat=.3,coatr=.3); F=furmat(rough=.3)
def cols(p,hd=False):
    n=noise(p,2.6,5); c=mix(A_,B_,np.clip(.25+.3*n+.4*step(-.0,.35,p[:,2]),0,1)); c=mix(c,W_,step(.02,-.3,p[:,2]-(0 if not hd else .05))*.75); fr=step(.5,.58,noise(p,11,17))*step(-.05,.2,p[:,2])*(.8 if co in('wild','blue') else .35); c=mix(c,hexc('#2B2A22') if co=='wild' else B_*.55,fr)
    if hd: x=np.abs(p[:,0]-H0[0]); c=mix(c,G_,step(.17,.02,np.hypot(x-.47,(p[:,2]-H0[2]+.13)*1.3))*step(-.1,-.3,p[:,1])*.4)
    return c
mesh(body.v,body.t,'body',sk,cols(body.v)); mesh(fz.v,fz.t,'body',fm,mix(np.broadcast_to(B_,fz.v.shape),G_,step(.1,.32,np.abs(fz.v[:,2]-.06))*.45)); mesh(head.v,head.t,'head',sk,cols(head.v,True))
# the feathery gills, three each side
for s in(1,-1):
    for (a,ln,bend) in((60,.5,.08),(22,.66,.12),(-16,.56,.16)):
        r=math.radians(a); d=A(s*math.cos(r),.25,math.sin(r)); b=H0+A(s*.52,.12,.12+.18*math.sin(r)); pts=np.array([b+d*ln*t+A(0,0,bend*t*t*1.6)*(1 if a>0 else -.35) for t in np.linspace(0,1,9)]); P=spline(pts,30)
        m=Shape(tube(P[::3],np.linspace(.085,.022,10)),P.min(0)-.14,P.max(0)+.14,.014); mesh(m.v,m.t,'head',gm,mix(np.broadcast_to(B_,m.v.shape),G_,step(.0,.3,np.linalg.norm(m.v-b,axis=1))))
        n=1500; i=rng.integers(3,29,n); T=norm(P[i]-P[i-1]); ph=rng.random(n)*2*np.pi; e1=norm(np.cross(T,A(0,1,0))); e2=np.cross(T,e1); o=e1*np.cos(ph)[:,None]+e2*np.sin(ph)[:,None]*.6; l=(.2*np.sin(np.clip(i/29,.05,.97)*np.pi)**.5*(.8+.4*rng.random(n)))[:,None,None]; t=np.linspace(0,1,6)[None,:,None]
        S=P[i][:,None]+l*t*(o[:,None]+T[:,None]*(.35+.7*t)); strands(S,'head',F,np.clip(mix(G_,G_*1.5+.05,rng.random(n)*.7),0,1),.0125,.006)
dark=mat('dark',color=hexc('#22101A'),rough=.12,coat=1,coatr=.03); ln_=mat('line',color=hexc('#4A1F30') if not dkp else hexc('#1d1a16'),rough=.5)
for s in(1,-1):
    e=onto(hu,H0[0]+s*.4,H0[2]+.07); ball(e+A(0,.02,0),(.088,.07,.095),'awake',dark,48)
    for st,u_ in(('happy',1),('asleep',-1)): wire([onto(hu,H0[0]+s*.4+x*.1,H0[2]+.06+u_*(.05*(1-x*x)-.02))+A(0,-.008,0) for x in np.linspace(-1,1,9)],[.005,.017,.021,.017,.005],st,ln_,0)
for st,c,w,r in(('awake',.05,.3,.012),('asleep',.05,.3,.012)): wire([onto(hu,H0[0]+x,H0[2]-.1-c+c*2*(x/w)**2)+A(0,-.004,0) for x in np.linspace(-w,w,13)],[.005,r,r*1.2,r,.005],st,ln_,0,60)
mo=lambda p:(lambda q:np.maximum(ell((0,-.62,-.1),(.25,.3,.16))(q),q[:,2]+.1-.12*q[:,0]**2))(p-H0); hh=Shape(lambda p:np.maximum(np.abs(hu(p)+.004)-.012,mo(p)),(-1.1,-1.1,-.3),(-.3,-.5,.2),.01); mesh(hh.v,hh.t,'happy',mat('mouth',color=hexc('#B22A50'),rough=.4))
scene(BOX,ex=-.5)
if __name__=='__main__':
    if len(sys.argv)>3: render('/tmp/pets/t.png',{'body','head',sys.argv[2]},spp=int(sys.argv[3]),pct=int(sys.argv[4]))
    else: out('axolotl',co,BOX,EYES,parts=(('body',{'body'},{'head'}),('head',{'head','awake'},set())))
