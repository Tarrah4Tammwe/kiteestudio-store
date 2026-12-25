'use client';
import { useEffect, useRef } from 'react';
import { styleOf, type Sky, type Style, type View } from '@/lib/room';
import { loadPhoto, painter, photo, texture } from './gl';

// The room itself: flocked wallpaper, a polished floor, the window frame and the
// curtains, lit by the lamp and by whatever's outside. Drawn once per change.
export type Plan = { box: [number, number]; floor: number; glass: [number, number, number, number]; spring: number; drape: number; hem: number; lamp: [number, number, number] };

const FRAGMENT = `
uniform sampler2D paper, view; uniform vec2 size, off; uniform float k, floorY, spring, drape, hem, dark, on; uniform vec4 g; uniform vec3 bulb, wA, wB, fA, fB, tA, tB, cC; uniform float panel; out vec4 o;
float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return n2(p)*.5+n2(p*2.1+7.)*.27+n2(p*4.3+3.)*.15+n2(p*8.7)*.08; }
// Distance to the edge of the glass: straight sides, a shallow arch on top. Below zero is glass.
float pane(vec2 p){
  float cx=(g.x+g.z)*.5, w=(g.z-g.x)*.5; vec2 q=vec2(abs(p.x-cx),p.y);
  if(q.y>spring) return max(q.x-w,p.y-g.w);
  vec2 r=vec2(w,spring-g.y), e=vec2(q.x,spring-q.y); float f=length(e/r); return (f-1.)*f/max(length(e/(r*r)),1e-4);
}
vec3 sky(vec2 uv, float lod){ return textureLod(view,uv,lod).rgb; }
float glow(vec2 p){ // the lamp on the wall: a pool above and a pool below the shade
  vec2 d=p-bulb.xy; float s=bulb.z, a=abs(d.x)/s, up=smoothstep(26.,-60.,a-58.-max(-d.y/s-60.,0.)*.62)*smoothstep(-20.,-90.,d.y/s), dn=smoothstep(30.,-70.,a-96.-max(d.y/s-66.,0.)*.8)*smoothstep(30.,90.,d.y/s);
  float r=length(d)/s; return (up*.85+dn*1.)*exp(-r/330.)*1.25+.62*exp(-r/300.);
}
void main(){
  vec2 p=(vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)-off)/k;
  float cx=(g.x+g.z)*.5, hw=(g.z-g.x)*.5, d=pane(p);
  vec3 air=sky(vec2(.5,.4),9.), warm=vec3(1.,.66,.34), day=mix(mix(vec3(1.,.97,.91),vec3(1.),dark),air/max(max(air.r,max(air.g,air.b)),.05),.2);
  float bright=mix(1.,.42,dark), L=on*mix(.36,.92,dark); vec3 lum=vec3(.3,.59,.11);
  vec3 col; float a=1.;
  if(p.y<floorY){
    // Wallpaper: a velvet pattern standing just proud of the paper
    vec2 u=p/420.; float e=1.6/420.; vec4 t=texture(paper,u); float v=t.r;
    vec2 slope=vec2(texture(paper,u+vec2(e,0)).r-texture(paper,u-vec2(e,0)).r,texture(paper,u+vec2(0,e)).r-texture(paper,u-vec2(0,e)).r);
    float cloth=n2(p*vec2(1.1,1.1))*.6+n2(p*2.6)*.4;
    vec3 base=mix(wA,wB*(.9+.2*cloth),v); base*=.95+.09*fbm(p*.02); base=mix(base,vec3(.80,.58,.28),t.g*.62);
    if(panel>.5){ // Tall panels under a rail, the way old rooms have them
      float railY=floorY-300., in1=step(railY,p.y); vec2 c=vec2(mod(p.x-cx,230.)-115.,p.y-mix(railY-420.,railY+138.,in1)); vec2 b=abs(c)-vec2(88.,mix(370.,94.,in1)); float m=max(b.x,b.y);
      float up=b.y>b.x?sign(c.y):0., lf=b.x>=b.y?sign(c.x):0.; float ridge=smoothstep(-12.,-8.,m)*smoothstep(0.,-4.,m); slope=vec2(lf,up)*ridge*.75*(m>-6.?-1.:1.); base=wA*(1.03+.03*cloth)*(m<-12.?1.04:1.);
      float rr=abs(p.y-railY); if(rr<9.){ slope=vec2(0.,(p.y-railY)/9.*.9); base=wB; }
    }
    vec2 toLamp=normalize(bulb.xy-p);
    vec3 light=day*bright*(.84+.3*smoothstep(1500.,0.,abs(p.x-cx)))+warm*L*glow(p)*1.55*(1.-dot(slope,toLamp)*.9);
    light+=day*bright*dot(slope,vec2(-.35,-.6))*.5;
    col=base*light;
    col*=mix(.6,1.,smoothstep(-160.,260.,p.y))*(1.-.4*smoothstep(170.,0.,floorY-46.-p.y)*.7);
    // Skirting board
    float b=p.y-(floorY-50.);
    if(b>-3.){ float s=b<3.?1.5:b<10.?1.05:b<14.?.55:b>42.?.7:.92; vec3 w=mix(wA*.72,vec3(.93,.90,.85),smoothstep(.36,.56,dot(wA,lum)))*(.97+.06*n2(p*vec2(.03,1.2))); col=w*(day*bright*.9*s+warm*L*glow(p)*1.7*s+.03); }
    // Shade the frame and curtains throw on the wall
    float sh=smoothstep(46.,0.,pane(p-vec2(10.,18.))-22.); col*=1.-.42*sh;
  } else {
    // Floor: boards running away from us, polished enough to hold a reflection
    float z=250./(p.y-floorY+250.), X=(p.x-cx-300.)*z, Z=z*2300.; float w=74., id=floor(X/w), f=fract(X/w), len=720.+h(vec2(id,2.))*260., row=floor(Z/len+h(vec2(id,5.))*9.), q=fract(Z/len+h(vec2(id,5.))*9.);
    float tone=h(vec2(id,row)); vec2 gr=vec2(X*.5+tone*90.,Z*.012+tone*40.); float grain=fbm(gr*vec2(1.,1.)+fbm(gr*vec2(.18,.5))*3.), fine=n2(vec2(X*2.6,Z*.03+tone*9.));
    vec3 wood=mix(fA,fB,clamp(grain*.75+tone*.35-.05,0.,1.))*(.88+.2*fine);
    float gap=smoothstep(.0,.022,min(f,1.-f))*smoothstep(0.,.004,min(q,1.-q)); wood*=mix(.32,1.,gap);
    float back=p.y-floorY; vec3 light=day*bright*(.68+.2*smoothstep(0.,200.,back));
    vec2 fl=vec2((p.x-bulb.x)*z,(back-150.*bulb.z)*1.9); light+=warm*L*(1.5*exp(-length(fl)/(190.*bulb.z))+.42*exp(-length(fl)/520.));
    // Daylight falling through the window, bars and all
    float px=(p.x-back*.95-cx)/(hw*(1.+back*.0016)), py=back/250.; float inside=smoothstep(1.04,.94,abs(px))*smoothstep(-.02,.16,py)*smoothstep(1.25,.75,py); float bars=smoothstep(.0,.035,abs(abs(px)-.34))*smoothstep(0.,.05,abs(py-.52));
    light+=day*vec3(1.,.95,.86)*(1.-dark)*(1.-dark)*inside*mix(.55,1.,bars)*.85*smoothstep(.12,.6,dot(air,vec3(.33)));
    col=wood*light;
    // Reflections: the window, stretched and softened by the boards
    vec2 m=vec2(p.x+(tone-.5)*7.+(fine-.5)*9.,floorY-back*1.55-6.); float rd=pane(m), fres=.13+.42*smoothstep(260.,0.,back);
    vec2 ru=vec2((m.x-g.x)/(g.z-g.x),(m.y-g.y)/(g.w-g.y)); vec3 rc=sky(ru,3.6)*smoothstep(10.,-26.,rd); 
    rc+=wA*bright*.35*smoothstep(-10.,20.,rd); rc+=warm*L*.55*exp(-abs(p.x-bulb.x)/(70.*bulb.z))*exp(-back/230.);
    col+=rc*fres*gap*(.8+.3*fine)*mix(.62,.8,dark);
    col*=1.-.62*smoothstep(34.,0.,back);
  }
  // Window frame: old polished wood, rounded over, with slim bars across the glass
  float cxp=p.x-cx, bar=min(min(abs(cxp-hw*.34),abs(cxp+hw*.34)),abs(p.y-spring-6.)), bw=5.5, fr=26.;
  float inn=d>0.?0.:1.; vec3 light=day*bright*.95+warm*L*glow(p)*1.5+.02;
  if(d>-1.&&d<fr&&p.y<g.w+4.){
    float r=d/fr, bev=r<.18?1.35:r<.3?.55:r<.78?.95+.35*sin((r-.3)*6.5):.72; float gr=fbm(vec2(p.x*.05+p.y*.3,p.y*.01+p.x*.09)); col=mix(tA,tB,gr)*bev*light; a=1.;
    if(d<0.){ a=1.; }
  } else if(d<=-1.){
    // Shade just inside the frame, then the bars, then clear glass
    float sh=.55*smoothstep(-26.,0.,d); vec3 c=vec3(0.); a=sh;
    if(bar<bw){ float r=bar/bw; float gr=n2(vec2(p.x*.4,p.y*.02)); c=mix(tA,tB,gr)*light*(1.25-.75*r*r); a=1.; }
    else { float s=.36*smoothstep(bw+7.,bw,bar); a=max(a,s); a=a+s*.3*(1.-a); }
    col=c;
  }
  // Sill
  float sx=hw+44., sy=p.y-g.w; 
  if(abs(cxp)<sx&&sy>-2.&&sy<30.){ float top=smoothstep(11.,8.,sy); float gr=fbm(vec2(p.x*.018,p.y*.5)); vec3 w=mix(tA,tB,gr)*1.05; vec3 glint=sky(vec2(cxp/hw*.5+.5,.85),5.)*(1.-abs(cxp)/sx*.3); col=w*light*mix(.72-.012*sy,1.25,top)+glint*top*.4*step(abs(cxp),hw); a=1.; }
  else if(abs(cxp)<sx-6.&&sy>=30.&&sy<62.&&p.y<floorY) col*=1.-.5*(1.-(sy-30.)/32.);
  // Curtains, gathered at each side
  float railY=g.y-34.;
  for(float s=-1.;s<2.;s+=2.){
    float edge=cx+s*(hw+26.), u=(p.x-edge)*s; // u grows away from the glass
    float y=(p.y-railY)/(hem-railY), pull=drape*(.5+.2*sin(y*2.6)-.1*y), inner=-pull+sin(p.y*.012+s)*5., outer=drape*.62+y*10.+sin(p.y*.009)*4.;
    float low=hem+4.*sin((u+drape)*.21+s);
    if(p.y>railY-2.&&p.y<low+26.&&u>inner-34.&&u<outer+34.){ float sh=smoothstep(34.,0.,max(max(inner-u,u-outer),p.y-low))*.42; if(a<1.) a=a+sh*(1.-a); col*=1.-sh; }
    if(p.y>railY&&p.y<low&&u>inner&&u<outer){
      float v=(u-inner)/(outer-inner), w=v*5.2+.35*sin(y*3.+v*4.)+.22*sin(y*7.+s*2.)*v, fold=.5+.5*cos(w*6.283), side=-sin(w*6.283)*s;
      float weave=.94+.12*n2(p*vec2(1.4,.5)); vec3 cloth=mix(cC*cC*.8+cC*.12,cC*1.05,fold)*weave;
      float thin=smoothstep(.55,0.,v)*(1.-dark)*.55; vec2 tl=normalize(bulb.xy-p);
      vec3 li=day*bright*(.55+.45*fold+side*.1)+air*thin*(.4+.5*fold)+warm*L*glow(p)*(1.25+side*tl.x*.7)*(.45+.75*fold);
      col=cloth*li*(1.-.35*smoothstep(.12,0.,y)); col*=.55+.45*smoothstep(0.,3.,low-p.y); a=1.;
    }
  }
  // Rail
  float ry=p.y-railY, rx=abs(cxp)-(hw+drape*.62+52.);
  float ball=length(vec2(rx-6.,ry)); 
  if(rx<0.&&abs(ry)<7.){ float c=ry/7.; col=vec3(.80,.54,.20)*(light*.55+.05)*(.35+1.5*pow(max(0.,1.-abs(c+.35)),2.)); a=1.; }
  else if(ball<14.){ vec2 b=vec2(rx-6.,ry)/14.; float spec=pow(max(0.,1.-length(b-vec2(-.3,-.35))),3.); col=vec3(.80,.54,.20)*(light*.55+.05)*(.4+.7*(1.-length(b))+2.*spec); a=1.; }
  col=max(col,0.); col=mix(col*1.12,1.-exp(-1.7*col),smoothstep(.25,.9,col)); col=pow(col,vec3(.92));
  col+=(h(gl_FragCoord.xy)-.5)/200.*a;
  o=vec4(col*(a<1.?0.:1.),1.)*a; 
}`;

/** The wallpaper as a height map: red is what stands proud, green the gold. */
function wallpaper(kind: Style['paper']): HTMLCanvasElement {
  const el = document.createElement('canvas'), n = el.width = el.height = 1024, c = el.getContext('2d')!;
  c.fillStyle = '#000'; c.fillRect(0, 0, n, n); c.scale(n / 420, n / 420);
  const star = (x: number, y: number, s: number) => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#0f0'; c.fill(new Path2D('M0-30l5 18 13-13-7 17 24-4-23 9 23 10-24-4 7 17-13-13-5 18-5-18-13 13 7-17-24 4 23-10-23-9 24 4-7-17 13 13z')); c.restore(); };
  c.shadowColor = c.strokeStyle = c.fillStyle = '#f00'; c.lineJoin = c.lineCap = 'round'; c.shadowBlur = 6;
  if (kind === 'swirl') {
    c.lineWidth = 58;
    c.stroke(new Path2D('M0 90C90 0 190 40 190 150S80 270 80 420M80 0C80 40 60 60 0 90M420 90C300 150 400 250 330 330S230 380 230 420M230 0C230 60 330 0 420 90'));
    c.shadowBlur = 0; star(60, 230, 0.42); star(268, 220, 0.42);
  }
  if (kind === 'stripe') for (let x = 0; x < 420; x += 70) { c.fillRect(x + 6, -20, 34, 460); c.fillRect(x + 52, -20, 4, 460); }
  if (kind === 'star') { c.shadowBlur = 0; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) star(x * 105 + (y % 2 ? 78 : 26), y * 105 + 52, (x + y) % 3 ? 0.3 : 0.5); }
  if (kind === 'leaf') {
    // Two climbing stems, the second half a tile further up. Drawn at every wrap so the edges meet.
    const sprig = (ox: number, oy: number) => { c.save(); c.translate(ox, oy); c.lineWidth = 5; c.stroke(new Path2D('M0 0C46-70-46-140 0-210S-46-350 0-420')); for (let i = 0; i < 6; i++) { const y = -35 - i * 70, x = Math.sin((-y / 210) * Math.PI) * (i < 3 ? 14 : -14); [-1, 1].forEach(s => { c.save(); c.translate(x, y - (s > 0 ? 22 : 0)); c.rotate(s * 0.9); c.fill(new Path2D(`M0 0C${16}-18 ${18}-54 0-78C-18-54-16-18 0 0z`)); c.restore(); }); } c.restore(); };
    for (const dy of [0, 420, 840]) { sprig(105, dy); sprig(315, dy + 105 - 420 + 420); }
  }
  return el;
}
const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];

export default function Walls({ files, plan, style, view, sky, lamp }: { files: string; plan: Plan; style: Style; view: View; sky: Sky; lamp: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const want = useRef({ plan, style, view, sky, lamp });
  const redraw = useRef<() => void>(() => {});
  useEffect(() => { want.current = { plan, style, view, sky, lamp }; redraw.current(); }, [plan, style, view, sky, lamp]);
  useEffect(() => {
    const el = canvas.current!, p = painter(el, FRAGMENT);
    if (!p) { el.parentElement?.classList.add('is-plain'); return; }
    const { gl, at } = p;
    let gone = false, tex: WebGLTexture | null = null, have = '', raf = 0, papered = '', paper: WebGLTexture | null = null;
    gl.uniform1i(at('paper'), 0); gl.uniform1i(at('view'), 1);
    const paint = () => {
      raf = 0;
      if (gone || !tex) return;
      const { plan: q, style, sky, lamp } = want.current, r = el.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), W = Math.round(r.width * d), H = Math.round(r.height * d);
      if (!W || !H) return;
      el.width = W; el.height = H; gl.viewport(0, 0, W, H);
      if (papered !== style.paper) { if (paper) gl.deleteTexture(paper); paper = texture(gl, 0, wallpaper(papered = style.paper), gl.REPEAT); }
      const { wall, floor, curtain } = styleOf(style), white = style.floor === 'white' || style.floor === 'pale' || style.floor === 'grey';
      const colours = { wA: wall[2], wB: wall[3], fA: floor[2], fB: floor[3], cC: curtain[2], tA: white ? '#D8D2C6' : style.floor === 'walnut' ? '#2A140A' : '#4D2510', tB: white ? '#F6F2EA' : style.floor === 'walnut' ? '#5C341C' : '#8C5026' };
      for (const [n, hex] of Object.entries(colours)) gl.uniform3f(at(n), ...rgb(hex));
      gl.uniform1f(at('panel'), style.paper === 'panel' ? 1 : 0);
      // The same fit the drawing of the furniture uses: centred, sitting on the bottom.
      const k = Math.min(W / q.box[0], H / q.box[1]);
      gl.uniform2f(at('size'), W, H); gl.uniform1f(at('k'), k); gl.uniform2f(at('off'), (W - q.box[0] * k) / 2, H - q.box[1] * k);
      gl.uniform4f(at('g'), ...q.glass); gl.uniform3f(at('bulb'), ...q.lamp);
      for (const [n, v] of Object.entries({ floorY: q.floor, spring: q.spring, drape: q.drape, hem: q.hem, dark: sky === 'night' ? 1 : sky === 'dusk' ? 0.55 : 0, on: lamp ? 1 : 0 })) gl.uniform1f(at(n), v);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      el.parentElement?.classList.add('is-ready');
    };
    const go = () => {
      const s = photo(files, want.current.view, want.current.sky);
      if (!raf) raf = requestAnimationFrame(paint);
      if (s === have) return;
      have = s;
      loadPhoto(s).then(b => { if (gone || have !== s) return; if (tex) gl.deleteTexture(tex); tex = texture(gl, 1, b); go(); }).catch(() => { have = ''; });
    };
    const lost = (e: Event) => { e.preventDefault(); gone = true; el.hidden = true; el.parentElement?.classList.add('is-plain'); };
    redraw.current = go; go();
    const fit = new ResizeObserver(go); fit.observe(el); el.addEventListener('webglcontextlost', lost);
    return () => { gone = true; cancelAnimationFrame(raf); fit.disconnect(); redraw.current = () => {}; el.removeEventListener('webglcontextlost', lost); };
  }, [files]);
  return <canvas ref={canvas} className="rm-walls" aria-hidden="true" />;
}
