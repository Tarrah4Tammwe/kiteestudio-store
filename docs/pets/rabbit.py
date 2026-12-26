from lib import *
import sys
wipe(); BOX=(-190,-440,190,24)
body_f=union(ell((0,.2,.78),(.98,.85,.82)),(ell((0,-.02,1.35),(.62,.58,.78)),.35),(mir(ell((.68,-.05,.56),(.46,.66,.56),rot(0,0,-12))),.12),
  (mir(cap((.27,-.38,1.2),(.2,-.62,.2),.2,.13)),.1),(mir(ell((.2,-.7,.13),(.165,.26,.13))),.06),(mir(ell((.66,-.72,.13),(.23,.5,.14),rot(0,0,10))),.08))
body=Shape(body_f,(-1.4,-1.5,-.1),(1.4,1.3,2.4))
E=[(.37,-.45,2.4)]; er=.19
head_f=union(ell((0,.05,2.36),(.7,.68,.64)),(mir(ell((.36,-.28,2.16),(.36,.38,.34))),.2),(mir(ell((.13,-.63,2.12),(.19,.18,.15))),.08),(ell((0,-.55,2.3),(.24,.3,.22)),.15),(ell((0,-.55,1.98),(.14,.14,.1)),.08))
head_u=head_f
head_f=cut(head_f,mir(ell(E[0],(er*1.02,)*3)),.05)
head=Shape(head_f,(-1.1,-1.1,1.5),(1.1,1.0,3.1),.025)
def earline(t): return np.stack([.27+.2*t+.05*np.sin(t*3.1),.12+.1*t-.12*np.sin(t*3.1),2.78+1.42*t],-1)
def ear_f(p):
    q=p*A(1,1,1); q=np.stack([np.abs(p[:,0]),p[:,1],p[:,2]],-1); t=np.clip((q[:,2]-2.72)/1.48,0,1); c=earline(t); w=.012+.285*np.clip(np.sin(np.clip(t*.94+.06,0,1)*np.pi),0,1)**.62
    d=q-c; e=np.hypot(d[:,0]/w,d[:,1]/(w*.42)); cap_=np.maximum(q[:,2]-4.2,2.6-q[:,2]); return np.maximum((e-1)*w*.42,cap_)
ear_f2=cut(ear_f,lambda p:(lambda q,t:(np.hypot((q[:,0]-earline(t)[:,0])/(.02+.155*np.clip(np.sin(np.clip(t*.95+.05,0,1)*np.pi),0,1)**.8),(q[:,1]-earline(t)[:,1]+.13)/.13)-1)*.08)(np.stack([np.abs(p[:,0]),p[:,1],p[:,2]],-1),np.clip((p[:,2]-2.86)/1.28,0,1)),.03)
ears=Shape(ear_f2,(-.95,-.4,2.55),(.95,.6,4.3),.02)
tail=Shape(ell((1.13,.45,.42),(.24,.26,.26)),(.7,0,0),(1.6,.95,.9),.03)
skin=mat('skin',attr=1,rough=.6,sss=.3,sssr=(.3,.12,.08),ssss=.1); F=furmat()
C=dict(sand=('#E9BD8A','#BC8550','#FFF6EA'),white=('#FFFFFF','#F1EAEA','#FFFFFF'),grey=('#A3A9B8','#6E7587','#EDEFF4'),brown=('#9A6440','#5E3820','#E6C9A4'),dutch=('#3A3440','#201B27','#FFFFFF'))
def flow_b(p): return np.stack([p[:,0]*.35,.15+0*p[:,0],-1+0*p[:,0]],-1)
def flow_h(p): q=p-A(0,-.85,2.25); return np.stack([q[:,0]*1.2,q[:,1]*1.0+.25,(q[:,2])*1.0-.12],-1)
def infront(p): d=np.min([np.linalg.norm(p-A(s*E[0][0],E[0][1],E[0][2]),axis=-1) for s in(1,-1)],axis=0); return d
bp,bn,B=fur(body,230000,lambda p:.15+.09*step(1.1,1.7,p[:,2])*step(.1,-.4,p[:,1])-.075*step(.4,.12,p[:,2])*step(-.3,-.6,p[:,1]),flow_b,lift=.4,clump=.5,clumps=.012)
nose=A(0,-.82,2.24)
hp,hn,H=fur(head,210000,lambda p:.062+.09*step(-.6,-.1,p[:,1])+.1*step(.3,.6,np.abs(p[:,0]))*step(2.45,2.0,p[:,2]),flow_h,keep=lambda p:(infront(p)>er*1.03)*(np.linalg.norm((p-nose)*A(1,1,1.3),axis=-1)>.085),lift=.42,clump=.55,clumps=.02,wild=.3)
def inner(p):
    q=np.abs(p[:,0]); t=np.clip((p[:,2]-2.86)/1.28,0,1); c=earline(t); return step(1.0,.72,np.abs(q-c[:,0])/(.02+.155*np.clip(np.sin(np.clip(t*.95+.05,0,1)*np.pi),0,1)**.8))*step(.01,-.03,p[:,1]-c[:,1]+.02)
ep,en,Q=fur(ears,90000,lambda p:.085*(1-.4*inner(p)),lambda p:np.stack([.15*np.sign(p[:,0]),0*p[:,0],1+0*p[:,0]],-1),keep=lambda p:1-.86*inner(p),lift=.4,clump=.45,wild=.25)
tp,tn,T=fur(tail,60000,lambda p:.2+0*p[:,0],lambda p:np.stack([.6+0*p[:,0],0*p[:,0],.2+0*p[:,0]],-1),lift=.8,clump=.5)
def cols(c,p,part):
    a,b,w=map(hexc,C[c]); j=(1+.24*rng.normal(size=len(p)))[:,None]
    n=noise(p,3,5); back=np.clip(.35+.3*n,0,1)
    base=mix(a,b,back)
    if part=='tail': return np.clip(mix(base,w,.8)*j,0,1)
    if part=='body':
        belly=step(.7,.3,np.abs(p[:,0])/(.75+.25*step(2,.6,p[:,2])))*step(.15,-.25,p[:,1])
        if c=='dutch': belly=np.maximum(step(1.0,1.12,p[:,2]+.05*n),step(.32,.25,p[:,2]))
        paws=step(.3,.2,p[:,2])*step(-.3,-.5,p[:,1])
        return np.clip(mix(base,w,np.maximum(belly*.92,paws*.8))*j,0,1)
    if part=='ear': return np.clip(mix(base,mix(w,hexc('#F2B8B4'),.5*np.ones(len(p))),inner(p)*.8)*j,0,1)
    m=np.maximum(step(.34,.2,np.hypot(p[:,0]*.8,(p[:,2]-2.1)*1.15))*step(-.35,-.55,p[:,1]),step(2.12,1.9,p[:,2]))
    ring=step(er*1.75,er*1.25,infront(p))*step(er*.5,er*.95,infront(p))*.75
    if c=='dutch': m=np.maximum(m,step(.15,.08,np.abs(p[:,0])-.1*step(2.9,2.2,p[:,2])*2+.02*n)); m=np.maximum(m,step(2.12,2.0,p[:,2]+.1*np.abs(p[:,0]))); ring*=0
    r=mix(base,w,np.maximum(m*.95,ring)); return np.clip(r*j,0,1)
O={}
O['bs']=mesh(body.v,body.t,'body',skin,hexc('#888')); O['b']=strands(B,'body',F,hexc('#888'),.0078); O['ts']=mesh(tail.v,tail.t,'tail',skin,hexc('#fff')); O['t']=strands(T,'tail',F,hexc('#fff'),.006)
O['hs']=mesh(head.v,head.t,'head',skin,hexc('#888')); O['h']=strands(H,'head',F,hexc('#888'),.0066)
O['es']=mesh(ears.v,ears.t,'head',skin,hexc('#888')); O['e']=strands(Q,'head',F,hexc('#888'),.006)
gl=mat('eye',attr=1,rough=.08,coat=1,coatr=.02,spec=.6); dark=mat('dark',color=hexc('#1c0f10'),rough=.45); pink=mat('nose',color=hexc('#DE8792'),rough=.42,sss=.4,sssr=(.3,.1,.08),ssss=.08,coat=.25,coatr=.3,bump=('noise',60,.15))
LIDS=eyes(head_u,E[0],er,eyecol('#5B3019','#140805',.78,1,None,.98),20,skin,F,gl,dark,flow_h,length=.07,droop=.88,tilt=.035,lidline='#C9B4D2' if sys.argv[1]=='dutch' else None)
nz=Shape(union(ell((0,-.81,2.275),(.085,.05,.035)),(ell((0,-.815,2.235),(.04,.045,.04)),.04),k=.04),(-.2,-1,2.1),(.2,-.6,2.4),.008); mesh(nz.v,nz.t,'head',pink)
wire([(0,-.845,2.21),(0,-.85,2.15),(0,-.835,2.1)],[.009,.009],'head',dark,0)
for s in(1,-1): wire([(0,-.838,2.105),(s*.07,-.835,2.062),(s*.145,-.835,2.078),(s*.2,-.8,2.125)],[.009,.01,.009,.004],'head',dark,0)
wh=mat('whisk',color=hexc('#ffffff'),rough=.3)
for s in(1,-1):
    for i in range(7):
        y=rng.uniform(-.05,.05); z=2.13+.022*(i-3); wire([(s*(.17+.02*(i%3)),-.76+y,z),(s*.55,-.8+y,z+.05*(i-3)),(s*.98,-.62+y,z+.09*(i-3)-.06)],[.003,.0022,.0008],'head',wh,0,14)
def paint(c):
    a,b,w=map(hexc,C[c]); setcol(O['bs'],cols(c,body.v,'body')*.7); setcol(O['hs'],cols(c,head.v,'head')*.7); setcol(O['ts'],w*.7); setcol(O['es'],mix(a*.62,hexc('#F0AFA8'),inner(ears.v)))
    setcol(O['b'],cols(c,bp,'body')); setcol(O['h'],cols(c,hp,'head')); setcol(O['e'],cols(c,ep,'ear')); setcol(O['t'],cols(c,tp,'tail'))
    for o,p in LIDS: setcol(o,cols(c,p,'head')*(.7 if o.type=='MESH' else 1))
scene(BOX)
EYES=(-92,-300,92,-196)
if __name__=='__main__':
    c=sys.argv[1]; paint(c)
    if len(sys.argv)>3: render('/tmp/pets/t.png',{'body','tail','head',sys.argv[2]},spp=int(sys.argv[3]),pct=int(sys.argv[4]))
    else: out('rabbit',c,BOX,EYES)
