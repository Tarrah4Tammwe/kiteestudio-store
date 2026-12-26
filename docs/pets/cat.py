from lib import *
import sys
wipe(); BOX=(-190,-372,190,24); EYES=(-86,-300,86,-198)
body_f=union(ell((0,.2,.72),(.92,.8,.78)),(ell((0,-.02,1.3),(.56,.54,.8)),.35),(mir(ell((.66,0,.52),(.44,.62,.54),rot(0,0,-14))),.12),
  (mir(tube([(.27,-.3,1.3),(.25,-.55,.75),(.22,-.68,.2)],[.22,.165,.14])),.1),(mir(ell((.22,-.8,.13),(.185,.25,.14))),.06),(mir(ell((.68,-.7,.12),(.23,.36,.13),rot(0,0,14))),.08))
body=Shape(body_f,(-1.4,-1.4,-.1),(1.4,1.3,2.3))
c0=(.31,-.435,2.4); er=.195
head_u=union(ell((0,.05,2.36),(.76,.68,.62)),(mir(ell((.4,-.28,2.14),(.36,.38,.3))),.2),(mir(ell((.135,-.68,2.11),(.19,.16,.14))),.07),(ell((0,-.62,2.27),(.17,.24,.16)),.14),(ell((0,-.62,1.98),(.15,.14,.1)),.08))
head_f=cut(head_u,mir(ell(c0,(er*1.02,)*3)),.05)
head=Shape(head_f,(-1.15,-1.1,1.5),(1.15,1,3.1),.025)
def ec(t): return np.stack([.46+.2*t,.02+.05*t-.0*t,2.68+.68*t],-1)
def ear0(p):
    q=np.stack([np.abs(p[:,0]),p[:,1],p[:,2]],-1); t=np.clip((q[:,2]-2.62)/.76,0,1); c=ec(t); w=.03+.285*(1-t)**.8; d=q-c
    return np.maximum((np.hypot(d[:,0]/w,d[:,1]/(w*.5))-1)*w*.5,np.maximum(q[:,2]-3.37,2.45-q[:,2]))
def inn(p):
    q=np.stack([np.abs(p[:,0]),p[:,1],p[:,2]],-1); t=np.clip((q[:,2]-2.62)/.76,0,1); c=ec(t); w=.03+.285*(1-t)**.8; return np.hypot((q[:,0]-c[:,0])/(w*.76+.001),(q[:,1]-c[:,1]+w*.5)/(w*.62+.001))
ears=Shape(cut(ear0,lambda p:(inn(p)-1)*.1,.03),(-1,-.4,2.4),(1,.5,3.42),.018)
tp_=spline([(.6,.75,.2),(1.2,.35,.16),(1.36,-.35,.17),(.98,-.95,.17),(.45,-1.12,.15)],16); tail_f=tube(tp_,np.linspace(.17,.125,16)); tail=Shape(tail_f,(.2,-1.45,-.1),(1.7,1.1,.5),.025)
skin=mat('skin',attr=1,rough=.6,sss=.3,sssr=(.3,.12,.08),ssss=.1); F=furmat()
# main, stripe, belly
C=dict(ginger=('#EE9A4E','#B9571C','#FFF1DE'),black=('#2E2833','#17131B','#3A3340'),grey=('#A2A8B4','#444B59','#EEF0F4'),white=('#FFFFFF','#F6F0F0','#FFFFFF'),calico=('#FFFFFF','#E08A3C','#FFFFFF'))
eyesof=dict(ginger=('#7E9A35','#26390F'),black=('#F2B632','#8A5310'),grey=('#86A23E','#2A3D12'),white=('#66B4E0','#1D4F7E'),calico=('#B7B045','#5A5418'))
def flow_b(p): return np.stack([p[:,0]*.35,.15+0*p[:,0],-1+0*p[:,0]],-1)
def flow_h(p): q=p-A(0,-.88,2.2); return np.stack([q[:,0]*1.2,q[:,1]+.25,q[:,2]-.06],-1)
def eyed(p): return np.min([np.linalg.norm(p-A(s*c0[0],c0[1],c0[2]),axis=-1) for s in(1,-1)],axis=0)
nose=A(0,-.86,2.22)
bp,bn,B=fur(body,230000,lambda p:.13+.13*step(1.2,1.75,p[:,2])*step(.1,-.35,p[:,1])-.08*step(.45,.12,p[:,2])*step(-.3,-.6,p[:,1]),flow_b,lift=.38,clump=.5,clumps=.012)
hlen=lambda p:.05+.08*step(-.6,-.1,p[:,1])+.13*step(.42,.7,np.abs(p[:,0]))*step(2.5,2.05,p[:,2])
hp,hn,H=fur(head,210000,hlen,flow_h,keep=lambda p:(eyed(p)>er*1.03)*(np.linalg.norm((p-nose)*A(1,1,1.3),axis=-1)>.08),lift=.38,clump=.5,clumps=.02,wild=.25)
ei=lambda p:step(1.12,.9,inn(p))
ep,en,Q=fur(ears,70000,lambda p:.075+.05*ei(p)*step(2.95,2.7,p[:,2]),lambda p:np.stack([.35*np.sign(p[:,0]),0*p[:,0],1+0*p[:,0]],-1),keep=lambda p:1-.8*ei(p),lift=.4,clump=.45,wild=.25)
def tflow(p): i=cKDTree(tp_).query(p)[1]; i=np.clip(i,0,14); return tp_[i+1]-tp_[i]
tpp,tn,T=fur(tail,70000,lambda p:.13+0*p[:,0],tflow,lift=.45,clump=.5)
def cols(c,p,part):
    a,b,w=map(hexc,C[c]); j=(1+.22*rng.normal(size=len(p)))[:,None]; n=noise(p,2.6,5); n2=noise(p,7,8); x=np.abs(p[:,0]); o=np.ones(len(p))
    tab=c in('ginger','grey')
    if part=='tail':
        t=cKDTree(tp_).query(p)[1]/15; r=mix(a,b,step(.1,.6,np.sin(t*24))*.85*tab+(c=='calico')*o*(t<.75)); return np.clip(mix(r,w if c!='black' else a,step(.86,.95,t))*j,0,1)
    if part=='body':
        base=mix(a,b,step(.15,.7,np.sin((p[:,2]*1.0+.22*x+.05*n2)*17))*step(.25,.6,x)*.85) if tab else mix(a,b,.4+.3*n)
        if c=='calico': base=mix(mix(a,b,step(.12,.2,noise(p+A(3,0,0),1.7,11))),hexc('#2B2329'),step(.16,.24,noise(p,1.7,21)))
        if c=='white': base=mix(a,b,.5+.3*n)
        belly=step(.62,.28,x/(.7+.25*step(2,.6,p[:,2])))*step(.15,-.25,p[:,1]); paws=step(.3,.22,p[:,2])*step(-.3,-.5,p[:,1])
        return np.clip(mix(base,w,np.maximum(belly*(.95 if c!='black' else .5),paws*(c!='black')*.95))*j,0,1)
    if part=='ear':
        r=a if c!='calico' else np.where((p[:,0]>0)[:,None],b,hexc('#2B2329')); r=np.broadcast_to(r,p.shape); return np.clip(mix(r,mix(w,hexc('#F2B3AE'),.45*o) if c!='black' else hexc('#6B4A55')*o[:,None],ei(p)*.85)*j,0,1)
    base=np.broadcast_to(a,p.shape)
    if tab:
        fore=step(2.62,2.72,p[:,2])*step(.42,.3,x)*step(.0,.6,np.sin(x*42+1.6)); cheek=step(.42,.55,x)*step(.0,.6,np.sin((p[:,2]-.25*x)*30))*step(2.5,2.3,p[:,2]); base=mix(base,b,np.maximum(fore,cheek)*.85)
    if c=='calico': base=mix(base,b,step(.06,.14,p[:,0]+.12*n+.1*(2.5-p[:,2]))*step(2.2,2.34,p[:,2]+.05*n2)); base=mix(base,hexc('#2B2329'),step(-.1,-.2,p[:,0]+.12*n-.1*(2.5-p[:,2]))*step(2.2,2.34,p[:,2]+.05*n2))
    m=np.maximum(step(.36,.24,np.hypot(p[:,0]*.85,(p[:,2]-2.06)*1.2))*step(-.35,-.55,p[:,1]),step(2.06,1.9,p[:,2]))
    ring=step(er*1.6,er*1.2,eyed(p))*step(er*.5,er*.95,eyed(p))*.6*(c in('ginger','grey'))
    return np.clip(mix(base,w,np.maximum(m*.95,ring)*(c!='black'))*j,0,1)
O={}; g=hexc('#888')
O['bs']=mesh(body.v,body.t,'body',skin,g); O['b']=strands(B,'body',F,g,.0078); O['ts']=mesh(tail.v,tail.t,'body',skin,g); O['t']=strands(T,'body',F,g,.007)
O['hs']=mesh(head.v,head.t,'head',skin,g); O['h']=strands(H,'head',F,g,.0062); O['es']=mesh(ears.v,ears.t,'head',skin,g); O['e']=strands(Q,'head',F,g,.0058)
gl=mat('eye',attr=1,rough=.08,coat=1,coatr=.02,spec=.6); dark=mat('dark',color=hexc('#1c0f10'),rough=.45); pink=mat('nose',color=hexc('#DD8088'),rough=.42,sss=.4,sssr=(.3,.1,.08),ssss=.08,coat=.25,coatr=.3,bump=('noise',60,.15))
co=sys.argv[1]
LIDS=eyes(head_u,c0,er,eyecol(*eyesof[co],.74,.9,None,.98),14,skin,F,gl,dark,flow_h,length=.065,droop=.88,tilt=.035,low=.74,rim=0,lidline='#D9CBE0' if co in('black',) else None)
nz=Shape(union(ell((0,-.86,2.255),(.085,.05,.032)),(ell((0,-.862,2.215),(.04,.045,.036)),.04),k=.04),(-.2,-1.05,2.1),(.2,-.65,2.4),.008); mesh(nz.v,nz.t,'head',pink)
wire([(0,-.885,2.19),(0,-.885,2.14),(0,-.87,2.1)],[.009,.009],'head',dark,0)
for s in(1,-1): wire([(0,-.872,2.105),(s*.075,-.885,2.05),(s*.17,-.845,2.03),(s*.24,-.78,2.06)],[.009,.01,.009,.004],'head',dark,0)
wh=mat('whisk',color=hexc('#ffffff'),rough=.3)
for s in(1,-1):
    for i in range(7):
        z=2.1+.022*(i-3); wire([(s*(.19+.02*(i%3)),-.82,z),(s*.6,-.86,z+.05*(i-3)),(s*1.05,-.66,z+.085*(i-3)-.05)],[.0032,.0024,.0008],'head',wh,0,14)
def paint(c):
    for k,v,pt in(('bs',body.v,'body'),('hs',head.v,'head'),('ts',tail.v,'tail'),('es',ears.v,'ear')): setcol(O[k],cols(c,v,pt)*.75)
    for k,v,pt in(('b',bp,'body'),('h',hp,'head'),('t',tpp,'tail'),('e',ep,'ear')): setcol(O[k],cols(c,v,pt))
    for o,p in LIDS: setcol(o,cols(c,p,'head')*(.75 if o.type=='MESH' else 1))
scene(BOX)
if __name__=='__main__':
    paint(co)
    if len(sys.argv)>3: render('/tmp/pets/t.png',{'body','head',sys.argv[2]},spp=int(sys.argv[3]),pct=int(sys.argv[4]))
    else: out('cat',co,BOX,EYES,parts=(('body',{'body'},{'head'}),('head',{'head','awake'},set())))
