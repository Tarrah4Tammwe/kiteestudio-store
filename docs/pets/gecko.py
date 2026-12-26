from lib import *
import sys
wipe(); BOX=(-215,-165,190,120); EYES=(-190,-130,-66,-10); co=sys.argv[1]
C=dict(leopard=('#F2BE3E','#D8892A','#4A2A12','#FFF0C8'),crested=('#E97A38','#B8431F','#6E2210','#FBD3A2'),green=('#7CC043','#3E8C36','#D4472F','#E4F3B4'),blue=('#4FBBD0','#22779C','#F0A92E','#D8F4F3'),cream=('#F5E3C2','#DDBE90','#A8733F','#FFFBF0'))
A_,B_,S_,W_=map(hexc,C[co]); HX,HY,HZ=-1.28,-.42,.7
spine=spline([(1.0,.05,.08),(.5,0,.16),(-.1,0,.17),(-.7,-.08,.3),(-1.1,-.25,.5)],14); body0=tube(spine,np.interp(np.linspace(0,1,14),[0,.35,.75,1],[.2,.35,.3,.26]))
def leg(a,b,c,r=.105): return tube(spline([a,b,c],7),np.linspace(r*1.25,r*.8,7))
feet=[(-.92,-.42,-.3),(.45,-.42,-.3),(-.35,-.36,-.3),(.98,-.36,-.26)]
legs=union(leg((-.62,-.12,.2),(-.98,-.5,.14),feet[0]),leg((.5,-.12,.12),(.66,-.52,.06),feet[1]),leg((-.5,.0,.2),(-.28,-.4,.06),feet[2],.09),leg((.8,.05,.1),(1.08,-.3,.04),feet[3],.09),k=.05)
toes=[]
for x,y,z in feet:
    for a in(-62,-22,18,58):
        r=math.radians(a); e=(x+.2*math.sin(r),y-.05,z-.2*math.cos(r)); toes+=[cap((x,y,z),e,.04,.03),ell((e[0],e[1]-.01,e[2]),(.062,.045,.062))]
tl=spline([(.95,.05,.08),(1.42,0,.06),(1.68,-.05,-.18),(1.5,-.08,-.58),(1.16,-.1,-.6),(1.1,-.12,-.32),(1.3,-.14,-.24)],26); tail=tube(tl,np.linspace(.2,.045,26))
body=Shape(union(body0,(legs,.1),(lambda p:np.min([t(p) for t in toes],0),.035)),(-1.5,-.9,-.75),(1.6,.6,.95),.022); tailS=Shape(tail,(.6,-.5,-.95),(2,.5,.65),.02)
c0=(.43,-.3,.27); er=.205   # from the middle of the head
base=union(ell((0,0,0),(.62,.5,.4)),(ell((0,-.32,-.1),(.56,.42,.27)),.16),k=.1); eyeb=mir(ell(c0,(er*1.16,)*3)); hu=union(base,(eyeb,.07)); mv=lambda f:(lambda p:f(p-A(HX,HY,HZ)))
headw=mv(cut(hu,mir(ell((c0[0]+.03,c0[1]-.09,c0[2]),(er*1.03,)*3)),.02)); head=Shape(union(headw,(tube(spine[9:],np.linspace(.27,.25,5)),.12)),(-2.15,-1.4,.1),(-.6,.3,1.35),.018)
sk=mat('skin',attr=1,rough=.42,sss=.2,sssr=(.3,.15,.06),ssss=.06,coat=.15,coatr=.35,bump=('scales',26,.5))
def cols(p,hd=False):
    n=noise(p,2.6,5); c=mix(A_,B_,np.clip(.3+.35*n+.35*step(.35,.05,p[:,2])*(not hd),0,1)); sp=noise(p,9.5,17)+.25*noise(p,3.1,3); c=mix(c,S_,step(.36,.44,sp)*step(-.05,.05,p[:,2]-(.3 if hd else -.05))*(.92 if co!='cream' else .6))
    if hd: q=p-A(HX,HY,HZ); return mix(c,W_,step(-.1,-.26,q[:,2]+.03*n)*.9)
    return mix(c,W_,step(.2,.1,p[:,2])*step(-.05,.1,p[:,2])*0+.25*step(-.12,-.2,p[:,2]))
mesh(body.v,body.t,'body',sk,cols(body.v)); band=np.sin(cKDTree(tl).query(tailS.v)[1]*.95); mesh(tailS.v,tailS.t,'tail',sk,mix(cols(tailS.v),S_,step(.3,.7,band)*.75)); mesh(head.v,head.t,'head',sk,cols(head.v,True))
gl=mat('eye',attr=1,rough=.06,coat=1,coatr=.02,spec=.6); dark=mat('dark',color=hexc('#1f0f0a'),rough=.45)
for s in(1,-1):
    cc=A(HX+s*(c0[0]+.02),HY+c0[1]-.05,HZ+c0[2]); ball(cc,(er*1.0,)*3,'awake',gl,colf=eyecol('#D9A928' if co!='leopard' else '#D9A928','#7A4A0E' if co!='leopard' else '#7A4A0E',.74,.7,None,.97),R=rot(0,0,s*2))
    lidf=lambda p,cc=cc: ell(cc,(er*1.045,)*3)(p); ld=Shape(lidf,cc-.3,cc+.3,.018)
    for st,u in(('happy',1),('asleep',-1)): mesh(ld.v,ld.t,st,sk,cols(ld.v)*.95+.02); wire([onto(lidf,cc[0]+x*.82*er,cc[2]+u*er*(.45*(1-x*x)-.2))+A(0,-.008,0) for x in np.linspace(-1,1,9)],[.006,.018,.022,.018,.006],st,dark,0)
    up=ld.v[:,2]>cc[2]+er*(.72*np.sqrt(np.clip(1-((ld.v[:,0]-cc[0])/er)**2,0,1))); mesh(ld.v,ld.t[up[ld.t].all(1)],'awake',sk,cols(ld.v))
def smile(st,c,w,r):
    wire([onto(headw,HX+x,HZ-.17-c+c*2.2*(x/w)**2*.9)+A(0,-.004,0) for x in np.linspace(-w,w,13)],[.005,r,r*1.15,r,.005],st,dark,0,60)
smile('awake',.035,.42,.012); smile('asleep',.035,.42,.012); smile('happy',.075,.46,.015)
for s in(1,-1): q=onto(headw,HX+s*.09,HZ-.03); ball(q+A(0,.004,0),(.018,.012,.013),'head',dark,24)
scene(BOX,ex=-.45)
if __name__=='__main__':
    if len(sys.argv)>3: render('/tmp/pets/t.png',{'body','tail','head',sys.argv[2]},spp=int(sys.argv[3]),pct=int(sys.argv[4]))
    else: out('gecko',co,BOX,EYES,parts=(('body',{'body','tail'},{'head'}),('head',{'head','awake'},set())))
