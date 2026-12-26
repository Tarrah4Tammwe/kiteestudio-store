from lib import *
import sys
wipe(); BOX=(-190,-372,190,24); EYES=(-100,-300,100,-170); co=sys.argv[1]
body_f=union(ell((0,.2,.8),(1.2,.95,.9)),(ell((0,-.05,1.3),(.82,.7,.72)),.3),(mir(ell((.86,-.05,.5),(.46,.62,.5),rot(0,0,-14))),.14),
  (mir(cap((.4,-.5,1.1),(.38,-.8,.3),.25,.19)),.12),(mir(ell((.88,-.66,.24),(.26,.42,.22),rot(0,0,14))),.1))
hoof_f=mir(union(cut(ell((.38,-.86,.13),(.2,.23,.17)),cap((.38,-1.12,-.05),(.38,-1.05,.3),.03,.02),.02),cut(ell((.9,-1.04,.13),(.21,.2,.16)),cap((.93,-1.28,-.05),(.93,-1.2,.3),.03,.02),.02),k=.01))
body=Shape(body_f,(-1.6,-1.4,-.1),(1.6,1.4,2.3)); hoof=Shape(hoof_f,(-1.3,-1.4,-.1),(1.3,-.5,.5),.018)
c0=(.42,-.565,2.52); er=.168
head_u=union(ell((0,.05,2.42),(.92,.76,.74)),(mir(ell((.46,-.3,2.14),(.4,.42,.34))),.22),(cap((0,-.55,2.26),(0,-1.0,2.24),.37,.33,(1.1,1,.86)),.16),(ell((0,-.6,1.9),(.26,.26,.14)),.12))
disc=ell((0,-1.03,2.25),(.4,.12,.31)); head_u=union(head_u,(disc,.05)); nos=mir(ell((.135,-1.17,2.25),(.06,.13,.1)))
head_u=cut(head_u,nos,.04); head_f=cut(head_u,mir(ell(c0,(er*1.02,)*3)),.05)
head=Shape(head_f,(-1.3,-1.4,1.5),(1.3,1,3.3),.024)
def ef(p):
    q=np.stack([np.abs(p[:,0]),p[:,1],p[:,2]],-1); return q
ear0=lambda p: smin(ell((.68,-.08,2.98),(.24,.13,.3),rot(20,22,0))(ef(p)),ell((.86,-.3,2.88),(.17,.1,.22),rot(48,20,0))(ef(p)),.14); ear_f=cut(ear0,lambda p: smin(ell((.68,-.21,2.98),(.17,.1,.23),rot(20,22,0))(ef(p)),ell((.84,-.4,2.84),(.11,.07,.15),rot(48,20,0))(ef(p)),.1),.03)
ears=Shape(ear_f,(-1.4,-.8,2.4),(1.4,.5,3.6),.018)
a=np.linspace(0,1,40); tl=np.stack([1.28+.42*a+.1*np.sin(a*13),.35-0*a+.1*np.cos(a*13),.75+.35*a+.13*np.sin(a*13+1)],-1); tail=Shape(tube(tl,np.linspace(.07,.035,40)),(1.0,0,.4),(2,.7,1.5),.02)
C=dict(pink=('#F7B4B4','#E98F98','#FFD3CE','#C76E7C'),spotty=('#F6C0B4','#E7A197','#FFDCD2','#4A3A42'),ginger=('#D98C52','#AE5F2C','#EDB785','#7E4320'),black=('#4A424E','#2F2934','#5F5564','#221D26'),belted=('#3F3844','#2A2530','#F7C3B8','#211C26'))
dk=co in('black','belted')
skin=mat('skin',attr=1,rough=.48,sss=.0 if dk else .35,sssr=(.35,.12,.08),ssss=.12,coat=.08,coatr=.4,bump=('noise',26,.18)); F=furmat()
def flow_b(p): return np.stack([p[:,0]*.4,.2+0*p[:,0],-1+0*p[:,0]],-1)
def flow_h(p): q=p-A(0,-1.1,2.25); return np.stack([q[:,0]*1.2,q[:,1]+.2,q[:,2]],-1)
def eyed(p): return np.min([np.linalg.norm(p-A(s*c0[0],c0[1],c0[2]),axis=-1) for s in(1,-1)],axis=0)
bp,bn,B=fur(body,34000,lambda p:.13+0*p[:,0],flow_b,lift=.35,clump=.15,wild=.2)
hp,hn,H=fur(head,26000,lambda p:.05+.07*step(-.7,0,p[:,1]),flow_h,keep=lambda p:(eyed(p)>er*1.25)*(p[:,1]>-.86),lift=.35,clump=.1,wild=.2)
ep,en,Q=fur(ears,9000,lambda p:.09+0*p[:,0],lambda p:np.stack([.6*np.sign(p[:,0]),0*p[:,0],1+0*p[:,0]],-1),lift=.4,clump=.1,wild=.2)
tu=Shape(ell((0,-.1,3.1),(.2,.2,.1)),(-.4,-.5,2.9),(.4,.3,3.3),.02); up,un,U=fur(tu,2600,lambda p:.24+0*p[:,0],lambda p:np.stack([p[:,0]*2,-1+0*p[:,0],.3+0*p[:,0]],-1),lift=.7,clump=.5,wild=.3)
def cols(c,p,part):
    a,b,w,d=map(hexc,C[c]); n=noise(p,2.4,5); x=np.abs(p[:,0]); o=np.ones(len(p)); base=mix(a,b,np.clip(.25+.35*n,0,1))
    if part=='body':
        belly=step(.75,.3,x)*step(-.2,-.6,p[:,1])*step(1.7,1.2,p[:,2])*.6
        if c=='belted': return mix(base,w,step(.72,.8,p[:,2]+.03*n)*step(1.5,1.42,p[:,2]+.03*n))
        r=mix(base,w,belly); 
        if c=='spotty': r=mix(r,d,step(.3,.36,noise(p+A(5,0,2),1.9,41)))
        return r
    if part=='ear': return mix(base,hexc('#F09AA2') if not dk else hexc('#9A6670'),step(.02,-.08,ear0(p)+.045)*.8*0+.25*o)
    sn=step(-.92,-1.06,p[:,1]); blush=step(.24,.05,np.hypot(x-.68,p[:,2]-2.22))*(not dk)*.5
    r=mix(mix(base,hexc('#F0808C'),blush),hexc('#EE9AA0') if not dk else hexc('#A7707A'),sn*.85); r=mix(r,hexc('#5B2530'),step(.012,-.03,nos(p))*.8)
    if c=='spotty': r=mix(r,d,step(.05,.12,p[:,0]-.12+.1*n)*step(2.28,2.36,p[:,2]+.05*n)*step(-.86,-.7,p[:,1]))
    return r
O={}; g=hexc('#888')
O['bs']=mesh(body.v,body.t,'body',skin,g); O['b']=strands(B,'body',F,g,.0036); O['ts']=mesh(tail.v,tail.t,'tail',skin,g)
O['hs']=mesh(head.v,head.t,'head',skin,g); O['h']=strands(H,'head',F,g,.0032); O['es']=mesh(ears.v,ears.t,'head',skin,g); O['e']=strands(Q,'head',F,g,.003); O['u']=strands(U,'head',F,g,.006)
hf=mat('hoof',color=hexc(C[co][3]),rough=.35,coat=.3,coatr=.3,bump=('noise',30,.2)); mesh(hoof.v,hoof.t,'body',hf)
gl=mat('eye',attr=1,rough=.08,coat=1,coatr=.02,spec=.6); dark=mat('dark',color=hexc('#2a1216'),rough=.45)
LIDS=eyes(head_u,c0,er,eyecol('#5A3420' if co!='belted' else '#6F93B0','#1d0c06',.87,1,None,.98),18,skin,None,gl,dark,flow_h,length=.0,droop=.8,tilt=-.03,low=.6,rim=0,lidline='#D9CBE0' if co in('black','belted') else None,line='#2a1216',puff=.8)
for s in(1,-1):
    wire([onto(head_f,s*x,z)+A(0,-.004,0) for x,z in((.02,1.93),(.16,1.925),(.3,1.97),(.4,2.06))],[.013,.014,.012,.004],'awake',dark,0); wire([onto(head_f,s*x,z)+A(0,-.004,0) for x,z in((.02,1.93),(.16,1.925),(.3,1.97),(.4,2.06))],[.013,.014,.012,.004],'asleep',dark,0)
    lash=[onto(head_f,s*(c0[0]+dx),c0[2]+er*.86+dz) for dx,dz in((.05,0),(.1,-.02))]
wire([onto(head_f,x,1.9+.45*x*x)+A(0,-.006,0) for x in np.linspace(-.38,.38,9)],[.006,.018,.024,.018,.006],'happy',dark,0)
def paint(c):
    for k,v,pt in(('bs',body.v,'body'),('hs',head.v,'head'),('ts',tail.v,'tail'),('es',ears.v,'ear')): setcol(O[k],cols(c,v,pt))
    w=hexc('#FFF1E6') if not dk else hexc('#6A5F70')
    for k,v,pt in(('b',bp,'body'),('h',hp,'head'),('e',ep,'ear'),('u',up,'head')): setcol(O[k],mix(cols(c,v,pt),w,.45*np.ones(len(v))))
    for o,p in LIDS: setcol(o,cols(c,p,'head'))
scene(BOX,ex=-.35)
if __name__=='__main__':
    paint(co)
    if len(sys.argv)>3: render('/tmp/pets/t.png',{'body','tail','head',sys.argv[2]},spp=int(sys.argv[3]),pct=int(sys.argv[4]))
    else: out('pig',co,BOX,EYES)
