from lib import *
import sys
wipe(); BOX=(-150,-290,190,24); EYES=(-52,-262,60,-176); co=sys.argv[1]
C=dict(corn=('#F08A48','#D45F2A','#A3241F','#FFE3C0'),green=('#79C152','#3C8E45','#EFD765','#EAF6C8'),royal=('#C9964F','#8E5F2D','#2F1C15','#F6E3BC'),pearl=('#FFF6E2','#EBD8B2','#EDAE35','#FFFFFF'),blue=('#5FA6E0','#2A66AC','#15356E','#DCEFFC'))
A_,B_,S_,W_=map(hexc,C[co])
th=np.linspace(.25,2.5,64)*2*np.pi; u=np.linspace(0,1,64); R=1.02-.47*u**1.1; coil=np.stack([R*np.sin(th),-R*np.cos(th)*.92+.1,.25+.68*u],-1)
end=spline([(1.72,-.5,.05),(1.5,-.62,.07),(1.22,-.42,.13),tuple(coil[0])],9)[:-1]
cp=np.r_[end,coil]; rs=np.r_[np.linspace(.025,.16,8),np.interp(u,[0,.15,1],[.17,.25,.235])]; body=Shape(tube(cp,rs),(-1.45,-1.35,-.1),(1.95,1.4,1.3),.026)
nk=spline([coil[-1],(.16,.34,1.2),(.26,.08,1.45),(.17,-.1,1.72),(.05,-.34,1.98),(.03,-.55,2.16)],26); neck=tube(nk,np.linspace(.22,.19,26)); H0=A(.04,-.7,2.22)
c0=(.31,-.22,.11); er=.155
hu0=union(ell((0,0,0),(.5,.54,.35)),(ell((0,-.3,-.05),(.38,.3,.235)),.12),(mir(ell(c0,(er*1.12,)*3)),.05),k=.1); mv=lambda f:(lambda p:f(p-H0))
hw=mv(cut(hu0,mir(ell((c0[0]+.015,c0[1]-.045,c0[2]),(er*1.03,)*3)),.015)); head=Shape(union(neck,(hw,.12)),(-.75,-1.4,.7),(.95,.7,2.75),.018)
sk=mat('skin',attr=1,rough=.3,sss=.12,sssr=(.3,.15,.06),ssss=.05,coat=.35,coatr=.22,bump=('scales',22,.55))
def cols(p,path):
    d,i=cKDTree(path).query(p); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))][i]; up=(p[:,2]-path[i][:,2])/.24
    n=noise(p,3,5); c=mix(A_,B_,np.clip(.3+.35*n+.35*step(.2,-.7,up),0,1)); out_=np.linalg.norm(p[:,:2]-A(0,.1),axis=1)-np.linalg.norm(path[i][:,:2]-A(0,.1),axis=1)
    sad=step(.05,.3,np.cos(s*9.5)-.55*np.abs(up-.35)+.12*n); ed=step(-.18,.02,np.cos(s*9.5)-.55*np.abs(up-.35)+.12*n); c=mix(mix(c,c*.45,ed*.7),S_,sad); return mix(c,W_,step(-.45,-.8,up)*.8)
mesh(body.v,body.t,'body',sk,cols(body.v,cp)); q=head.v-H0; hc=mix(cols(head.v,nk),mix(np.broadcast_to(A_,q.shape),B_,.3*np.ones(len(q))),step(.62,.5,np.linalg.norm(q*A(1,.8,1.2),axis=1))); hc=mix(hc,S_,step(.11,.06,np.abs(q[:,0])*1.0+.35*np.abs(q[:,1]+.02)-.0)*step(.1,.16,q[:,2])*.95); hc=mix(hc,W_,step(-.09,-.16,q[:,2])*step(.7,.5,np.linalg.norm(q,axis=1))*.9); mesh(head.v,head.t,'head',sk,hc)
gl=mat('eye',attr=1,rough=.06,coat=1,coatr=.02,spec=.6); dark=mat('dark',color=hexc('#1f0f0a'),rough=.45)
for s in(1,-1):
    cc=H0+A(s*(c0[0]+.012),c0[1]-.03,c0[2]); ball(cc,(er,)*3,'awake',gl,colf=eyecol('#C98A2C' if co!='pearl' else '#C0483A','#4A2508',.72,.95,None,.97),R=rot(0,0,s*7))
    lf=lambda p,cc=cc: ell(cc,(er*1.05,)*3)(p); ld=Shape(lf,cc-.2,cc+.2,.013); lc=mix(A_,B_,.3*np.ones(len(ld.v)))
    for st,k in(('happy',1),('asleep',-1)): mesh(ld.v,ld.t,st,sk,lc); wire([onto(lambda p: np.minimum(lf(p),hw(p)),cc[0]+x*.82*er,cc[2]+k*er*(.45*(1-x*x)-.2))+A(0,-.006,0) for x in np.linspace(-1,1,9)],[.008,.019,.024,.019,.008],st,dark,0)
    up=ld.v[:,2]>cc[2]+er*(.8*np.sqrt(np.clip(1-((ld.v[:,0]-cc[0])/er)**2,0,1))); mesh(ld.v,ld.t[up[ld.t].all(1)],'awake',sk,lc[:len(ld.v)])
for st,c,w,r in(('awake',.03,.29,.011),('asleep',.03,.29,.011),('happy',.065,.33,.014)): wire([onto(hw,H0[0]+x,H0[2]-.12-c+c*2*(x/w)**2)+A(0,-.004,0) for x in np.linspace(-w,w,13)],[.004,r,r*1.15,r,.004],st,dark,0,60)
for s in(1,-1): q=onto(hw,H0[0]+s*.065,H0[2]-.015); ball(q+A(0,.004,0),(.015,.01,.011),'head',dark,24)
scene(BOX,ex=-.45)
if __name__=='__main__':
    if len(sys.argv)>3: render('/tmp/pets/t.png',{'body','head',sys.argv[2]},spp=int(sys.argv[3]),pct=int(sys.argv[4]))
    else: out('snake',co,BOX,EYES,parts=(('body',{'body'},{'head'}),('head',{'head','awake'},set())))
