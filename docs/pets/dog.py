from lib import *
import sys
wipe(); BOX=(-190,-372,190,24); EYES=(-96,-304,96,-176); co=sys.argv[1]
body_f=union(ell((0,.2,.72),(.9,.78,.76)),(ell((0,-.03,1.3),(.6,.56,.8)),.35),(mir(ell((.66,0,.52),(.42,.62,.52),rot(0,0,-14))),.12),
  (mir(tube([(.31,-.3,1.3),(.29,-.55,.75),(.27,-.68,.2)],[.24,.185,.165])),.1),(mir(ell((.27,-.82,.14),(.215,.28,.155))),.06),(mir(ell((.76,-.7,.13),(.25,.38,.145),rot(0,0,16))),.08))
body=Shape(body_f,(-1.5,-1.4,-.1),(1.5,1.3,2.3))
c0=(.285,-.425,2.5); er=.162
head_u=union(ell((0,.08,2.42),(.68,.66,.62)),(mir(ell((.3,-.25,2.18),(.36,.38,.3))),.2),(ell((0,-.62,2.2),(.27,.4,.2)),.12),(mir(ell((.13,-.82,2.12),(.17,.2,.16))),.08),(ell((0,-.7,1.98),(.17,.22,.09)),.07),(mir(ell((.27,-.5,2.72),(.13,.1,.07))),.08))
head_f=cut(head_u,mir(ell(c0,(er*1.02,)*3)),.05)
head=Shape(head_f,(-1.1,-1.35,1.5),(1.1,1,3.2),.025)
ear_f=mir(union(ell((.62,.02,2.78),(.2,.24,.2)),(ell((.8,-.06,2.42),(.13,.26,.44),rot(0,-10,0)),.15),k=.1)); ears=Shape(ear_f,(-1.25,-.5,1.75),(1.25,.5,3.1),.022)
tp_=spline([(.75,.7,.5),(1.3,.6,.62),(1.55,.5,1.02),(1.5,.45,1.4)],14); tail=Shape(tube(tp_,np.r_[np.linspace(.16,.17,9),np.linspace(.16,.09,5)]),(.4,.1,.1),(1.9,1.1,1.6),.025)
skin=mat('skin',attr=1,rough=.6,sss=.3,sssr=(.3,.12,.08),ssss=.1); F=furmat()
C=dict(golden=('#EDB568','#C6823A','#FFEBCB','#A9672A'),chocolate=('#7C4A2E','#51291A','#A87650','#3F2014'),black=('#35303B','#1A171F','#5C5563','#17141B'),spotty=('#FFFFFF','#F5F1EF','#FFFFFF','#2A2228'),grey=('#A9B2BE','#6C7684','#F1F3F6','#505A68'))
irs=dict(golden=('#6B3A18','#241006'),chocolate=('#A5702C','#4A2508'),black=('#7A4A20','#2A1206'),spotty=('#5F97C4','#1E4468'),grey=('#7FA3BE','#2C4A62'))
long=co=='golden'
def flow_b(p): return np.stack([p[:,0]*.35,.15+0*p[:,0],-1+0*p[:,0]],-1)
def flow_h(p): q=p-A(0,-1.0,2.3); return np.stack([q[:,0]*1.2,q[:,1]+.2,q[:,2]*.9-.1],-1)
def eyed(p): return np.min([np.linalg.norm(p-A(s*c0[0],c0[1],c0[2]),axis=-1) for s in(1,-1)],axis=0)
nose=A(0,-1.02,2.32); L=1.45 if long else 1
bp,bn,B=fur(body,230000,lambda p:L*(.11+.13*step(1.1,1.75,p[:,2])*step(.1,-.35,p[:,1])-.07*step(.5,.12,p[:,2])*step(-.3,-.6,p[:,1])),flow_b,lift=.36,clump=.55,clumps=.01,wild=.3)
hlen=lambda p:.045+.075*step(-.6,-.1,p[:,1])*L+.09*step(.4,.65,np.abs(p[:,0]))*step(2.4,2.0,p[:,2])
hp,hn,H=fur(head,210000,hlen,flow_h,keep=lambda p:(eyed(p)>er*1.03)*(np.linalg.norm((p-nose)*A(.8,.9,1.2),axis=-1)>.13),lift=.36,clump=.5,clumps=.02,wild=.22)
ep,en,Q=fur(ears,100000,lambda p:.08*L+.07*L*step(2.4,2.05,p[:,2]),lambda p:np.stack([.15*np.sign(p[:,0]),0*p[:,0],-1+0*p[:,0]],-1),lift=.3,clump=.5,wild=.2,clumps=.012)
def tflow(p): i=np.clip(cKDTree(tp_).query(p)[1],0,12); return tp_[i+1]-tp_[i]
tpp,tn,T=fur(tail,60000,lambda p:.17*L+0*p[:,0],tflow,lift=.5,clump=.55)
def cols(c,p,part):
    a,b,w,d=map(hexc,C[c]); j=(1+.2*rng.normal(size=len(p)))[:,None]; n=noise(p,2.6,5); x=np.abs(p[:,0]); o=np.ones(len(p))
    base=mix(a,b,np.clip(.35+.35*n,0,1)) if c!='spotty' else mix(a,b,.5*o)
    sp=step(.5,.56,noise(p+A(1,2,0),3.4,31)+.12*noise(p,9,2)) if c=='spotty' else 0*o
    if part=='tail': return np.clip(mix(mix(base,w,.12*o),d,sp)*j,0,1)
    if part=='ear': return np.clip(mix(np.broadcast_to(d,p.shape),a,.25*o+.2*n)*j,0,1)
    if part=='body':
        belly=step(.6,.28,x/(.7+.25*step(2,.6,p[:,2])))*step(.15,-.25,p[:,1]); paws=step(.32,.22,p[:,2])*step(-.3,-.5,p[:,1])
        return np.clip(mix(mix(base,w,np.maximum(belly,paws)*.85),d,sp*(1-belly))*j,0,1)
    m=np.maximum(step(.42,.3,np.hypot(p[:,0],(p[:,2]-2.12)*1.2))*step(-.45,-.65,p[:,1]),step(2.02,1.88,p[:,2])); bl=step(.16,.08,x+.1*step(2.5,3,p[:,2]))*(p[:,2]>2.2)*(c!='black')*(c!='chocolate')
    brow=step(.12,.07,np.hypot(x-.27,(p[:,2]-2.755)*1.2))*(c in('black','chocolate','grey'))*step(-.2,-.4,p[:,1])
    r=mix(base,w,np.clip(m+bl*.7+brow,0,1)*.9)
    if c=='spotty': r=mix(r,d,step(.03,.1,p[:,0]+.07*n)*step(2.22,2.32,p[:,2]+.05*n)*step(-.72,-.6,p[:,1]))
    return np.clip(r*j,0,1)
O={}; g=hexc('#888')
O['bs']=mesh(body.v,body.t,'body',skin,g); O['b']=strands(B,'body',F,g,.0078); O['ts']=mesh(tail.v,tail.t,'tail',skin,g); O['t']=strands(T,'tail',F,g,.0075)
O['hs']=mesh(head.v,head.t,'head',skin,g); O['h']=strands(H,'head',F,g,.0062); O['es']=mesh(ears.v,ears.t,'head',skin,g); O['e']=strands(Q,'head',F,g,.0066)
gl=mat('eye',attr=1,rough=.08,coat=1,coatr=.02,spec=.6); dark=mat('dark',color=hexc('#1c0f10'),rough=.45); black=mat('nose',color=hexc('#1B1417' if co!='chocolate' else '#3A1F17'),rough=.3,coat=.5,coatr=.2,bump=('noise',70,.25))
LIDS=eyes(head_u,c0,er,eyecol(*irs[co],.86,1,None,.98),18,skin,F,gl,dark,flow_h,length=.06,droop=.8,tilt=-.05,low=.6,rim=0,lidline='#D9CBE0' if co in('black',) else None)
nz=Shape(cut(union(ell((0,-1.0,2.33),(.15,.12,.095)),(ell((0,-1.03,2.27),(.07,.09,.07)),.05),k=.04),mir(ell((.075,-1.12,2.31),(.03,.05,.025))),.02),(-.25,-1.25,2.1),(.25,-.8,2.55),.01); mesh(nz.v,nz.t,'head',black)
wire([(0,-1.075,2.2),(0,-1.06,2.13),(0,-1.03,2.08)],[.01,.01],'awake',dark,0); wire([(0,-1.075,2.2),(0,-1.06,2.13),(0,-1.03,2.08)],[.01,.01],'asleep',dark,0)
for s in(1,-1):
    for st in('awake','asleep','happy'): wire([(0,-1.045,2.085),(s*.1,-1.035,2.02),(s*.22,-.94,2.0),(s*.32,-.78,2.06)],[.011,.012,.011,.004],st,dark,0)
tongue=mat('tongue',color=hexc('#E8707F'),rough=.35,sss=.5,sssr=(.3,.1,.08),ssss=.1,coat=.4,coatr=.25); tg=Shape(cut(ell((0,-.99,1.89),(.12,.07,.2),rot(-12,0,0)),cap((0,-1.09,2.1),(0,-1.075,1.78),.014,.014),.02),(-.25,-1.25,1.6),(.25,-.75,2.2),.012); mesh(tg.v,tg.t,'happy',tongue)
def paint(c):
    for k,v,pt in(('bs',body.v,'body'),('hs',head.v,'head'),('ts',tail.v,'tail'),('es',ears.v,'ear')): setcol(O[k],cols(c,v,pt)*.75)
    for k,v,pt in(('b',bp,'body'),('h',hp,'head'),('t',tpp,'tail'),('e',ep,'ear')): setcol(O[k],cols(c,v,pt))
    for o,p in LIDS: setcol(o,cols(c,p,'head')*(.75 if o.type=='MESH' else 1))
scene(BOX)
if __name__=='__main__':
    paint(co)
    if len(sys.argv)>3: render('/tmp/pets/t.png',{'body','tail','head',sys.argv[2]},spp=int(sys.argv[3]),pct=int(sys.argv[4]))
    else: out('dog',co,BOX,EYES)
