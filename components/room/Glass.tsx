'use client';
import { useEffect, useRef, type CSSProperties } from 'react';
import type { Mix, Sky, View } from '@/lib/room';
import { WATER, loadPhoto, painter, photo, texture } from './gl';

// The view through the window: a photograph that breathes. Water shimmers, stars
// flicker, rain runs down the glass and bends the light, snow falls at every depth.
const FRAGMENT = `
uniform sampler2D now, was; uniform vec2 size, nowSize, wasSize, look;
uniform float t, fade, rain, wind, snow, dark, water, flies, lamp; out vec4 o;
float h1(float n){ n=fract(n*.1031); n*=n+33.33; n*=n+n; return fract(n); }
vec3 h3(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yxz+33.33); return fract((q.xxy+q.yzz)*q.zyx); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h3(i).x,h3(i+vec2(1,0)).x,f.x),mix(h3(i+vec2(0,1)).x,h3(i+vec2(1,1)).x,f.x),f.y); }
vec2 cover(vec2 uv, vec2 im){ float a=size.x/size.y, b=im.x/im.y; vec2 k=a>b?vec2(1.,b/a):vec2(a/b,1.); return (uv-.5)*k*.94+.5; }

// Beads that sit on the glass, swell and dry.
vec3 beads(vec2 p, float n){
  vec2 g=p*n, id=floor(g), f=fract(g)-.5; vec3 r=h3(id+n);
  float life=fract(t*.035*(.5+r.z)+r.x*7.), s=(.07+.3*r.y*r.y)*smoothstep(0.,.1,life)*(1.-smoothstep(.7,1.,life));
  vec2 d=f-(r.xy-.5)*.42; d.y*=.88; d.x+=(noise(p*n*3.)-.5)*.1;
  float m=smoothstep(s,s*.72,length(d))*step(1.-rain*.95,r.z*.6+r.x*.4+.25);
  return vec3(d/max(s,.001)*m,m);
}
// Drops that run. Returns the bend, the drop, and the clean track it leaves.
vec4 runs(vec2 p, float n, float seed){
  float col=floor(p.x*n), a=h1(col*7.13+seed); float x=fract(p.x*n)-.5;
  float H=.95, s=t*(.05+.09*a)+a*13.; s+=sin(s*6.283)*.13;
  float y=p.y/H-s, row=floor(y), f=fract(y); vec3 r=h3(vec2(col+seed*17.,row));
  if(r.x>.15+rain*.8) return vec4(0);
  float way=(sin(p.y*11.+a*50.)*.6+sin(p.y*27.+a*20.)*.25)*.17;
  vec2 q=vec2(x-(r.y-.5)*.5-way,(f-.82)*H*n); float big=.12+.1*r.z;
  vec2 e=q; if(e.y<0.) e.y*=.5;
  float m=smoothstep(big,big*.8,length(e));
  float tail=smoothstep(.05,.8,f)*step(f,.82), wide=big*.72*tail;
  float track=smoothstep(wide,wide*.55,abs(q.x))*tail;
  vec2 b=vec2(q.x*1.2,fract(p.y*n*1.7+r.z)-.5); float left=smoothstep(.13,.08,length(b)/(.6+r.y))*tail*step(f,.76);
  return vec4(e/big*m+b*4.*left,max(m,left),track);
}
vec3 see(sampler2D s, vec2 im, vec2 uv, float lod){
  uv=cover(uv,im)+look*vec2(.011,.007);
  vec2 far=vec2(0);
  if(water>0.){ float d=smoothstep(water,1.05,uv.y); if(uv.y>water) far=vec2((noise(vec2(uv.x*9.,uv.y*140./(1.+d*5.)-t*1.1))-.5)*(.0025+.011*d),(noise(vec2(uv.x*14.+t*.3,uv.y*90./(1.+d*4.)+t*.8))-.5)*(.001+.006*d)); }
  else far.x=(noise(uv*5.+t*.35)-.5)*.0022*(.4+wind*2.)*smoothstep(.25,.9,uv.y);
  vec3 c=textureLod(s,uv+far,lod).rgb;
  if(dark>.5&&lod<1.&&(water==0.||uv.y<water)){ float star=smoothstep(.12,.4,dot(c-textureLod(s,uv,4.).rgb,vec3(.33))); vec3 r=h3(floor(uv*90.)); c*=1.+star*.75*sin(t*(.8+2.5*r.x)+r.y*40.); }
  return c;
}
vec3 outside(vec2 uv, float lod){ vec3 c=see(now,nowSize,uv,lod); if(fade<1.) c=mix(see(was,wasSize,uv,lod),c,fade); return c; }
void main(){
  vec2 uv=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)/size, p=vec2(uv.x*size.x/size.y,uv.y);
  vec2 bend=vec2(0); float drop=0.,clean=0.;
  if(rain>0.){
    vec3 a=beads(p,34.),b=beads(p+3.7,17.); vec4 c=runs(p,8.,1.),d=runs(p*1.0+vec2(.37,.2),13.,5.);
    bend=a.xy*.6+b.xy+c.xy+d.xy; drop=max(max(a.z,b.z),max(c.z,d.z)); clean=max(c.w,d.w*.8);
  }
  float mist=rain*(2.2+.9*smoothstep(.2,1.,uv.y));
  float lod=mix(mist*(1.-clean*.75),.8,drop);
  vec3 col=outside(uv-bend*vec2(size.y/size.x,1.)*.085*drop,lod);
  if(rain>0.){
    float g=dot(col,vec3(.3,.59,.11)); col=mix(col,vec3(g)*vec3(.86,.96,1.08),rain*.5*(1.-dark*.5)); col*=1.-rain*(.34-.2*dark);
    // Rain in the air, further off
    float s=0.; for(float i=0.;i<3.;i++){ vec2 q=p; q.x+=q.y*(.06+wind*.3); q*=vec2(46.+i*26.,1.5+i*.5); q.y-=t*(2.6+i*.5); vec3 r=h3(floor(q)+i*31.); vec2 f=fract(q); s+=step(1.-rain*.5,r.x)*smoothstep(.5,.0,abs(f.x-.5)*3.2)*smoothstep(0.,.5,f.y)*smoothstep(1.,.6,f.y)*(.16-i*.035); }
    col+=s*vec3(.75,.85,.95)*(1.-.55*dark)*(1.-drop);
    float n=length(bend); col+=drop*(smoothstep(.55,.0,distance(bend,vec2(-.35,-.5)))*.34*(1.-dark*.45)-smoothstep(.65,1.,n)*.13);
    col+=clean*.012;
  }
  if(snow>0.){
    float s=0.; for(float i=0.;i<6.;i++){ float k=2.4+i*i*.9+i*1.4; vec2 q=p*k; q.x+=t*(.16+wind*1.5)*(1.+k*.05)+sin(t*.4+i*2.+q.y*.7)*.35; q.y-=t*(.55+k*.07); vec2 id=floor(q); vec3 r=h3(id+i*19.); vec2 f=fract(q)-.5-(r.xy-.5)*.6; float z=.035+.07*r.z, soft=i<1.?.09:i<2.?.05:.03; s+=step(1.-(.3+snow*.6),r.x)*smoothstep(z+soft,z*.4,length(f))*(i<1.?.4:i<2.?.65:.85); }
    col=mix(col,vec3(.96,.98,1.)*(1.-dark*.38),min(s,1.)*.85);
    // Frost creeping in from the corners
    vec2 c=min(uv,1.-uv)*vec2(size.x/size.y,1.); float e=min(c.x*.9,1.-uv.y+.05)+c.x*.35; float ice=smoothstep(.2,.0,e+(noise(p*26.)-.5)*.12+(noise(p*70.)-.5)*.07); col=mix(col,vec3(.9,.95,1.)*(1.-dark*.5),ice*.5);
  }
  if(flies>0.){ for(float i=0.;i<12.;i++){ vec3 r=h3(vec2(i,3.)); vec2 q=vec2(r.x*size.x/size.y+sin(t*.23+i*2.)*.11,.62+r.y*.34+sin(t*.31+i)*.05); float on=smoothstep(.1,.9,sin(t*.7+r.z*20.)); float d=length(p-q); col+=vec3(1.,.86,.36)*on*(smoothstep(.0045,.0015,d)+.0009/(d*d+.0016)*.32); } }
  // The lamp, caught faintly in the glass at night
  col+=lamp*dark*vec3(1.,.68,.32)*(.13*exp(-pow(length((p-vec2(.2,.62))*vec2(1.,.8))*4.2,2.))+.028);
  col*=1.-.16*pow(length(uv-.5)*1.25,3.);
  o=vec4(col+(h3(gl_FragCoord.xy).x-.5)/255.,1.);
}`;

/** Fills whatever it's put in. `still` draws one frame and stops. */
export default function Glass({ files, view, sky, mix, lamp = false, still = false, style }: { files: string; view: View; sky: Sky; mix: Mix; lamp?: boolean; still?: boolean; style?: CSSProperties }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const want = useRef({ view, sky, mix, lamp, still });
  const nudge = useRef<() => void>(() => {});
  const src = photo(files, view, sky);
  useEffect(() => { want.current = { view, sky, mix, lamp, still }; nudge.current(); }, [view, sky, mix, lamp, still]);

  useEffect(() => {
    const el = canvas.current!, p = painter(el, FRAGMENT);
    if (!p) return;
    const { gl, at } = p, calm = matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0, last = 0, shown = '', loading = '', began = 0, clock = Math.random() * 200, gone = false;
    type Pic = { tex: WebGLTexture | null; w: number; h: number };
    let now = null as Pic | null, was = null as Pic | null;
    // Weather comes and goes gently instead of switching.
    const w = { rain: 0, wind: 0, snow: 0, dark: 0, lamp: 0 };
    const at0 = { x: 0, y: 0 }, look = { x: 0, y: 0 };
    ['now', 'was'].forEach((n, i) => gl.uniform1i(at(n), i));
    const stopped = () => want.current.still || calm.matches || document.documentElement.dataset.calm === 'on';

    const fetchView = () => {
      const { view, sky } = want.current, s = photo(files, view, sky);
      if (s === shown || s === loading) return;
      loading = s;
      loadPhoto(s).then(b => {
        if (gone || loading !== s) return;
        if (was) gl.deleteTexture(was.tex);
        was = now;
        now = { tex: texture(gl, 0, b), w: b.width, h: b.height };
        if (!was) was = now;
        shown = s; loading = ''; began = performance.now(); wake();
      }).catch(() => { loading = ''; });
    };
    const draw = (ms: number) => {
      raf = 0;
      if (gone || !now) return;
      const calmed = stopped(), dt = Math.min(0.1, (ms - last) / 1000);
      const fade = calmed ? 1 : Math.min(1, (ms - began) / 1300);
      // Thirty pictures a second is plenty for weather, and kind to batteries.
      if (!calmed && ms - last < 30) { raf = requestAnimationFrame(draw); return; }
      last = ms; if (!calmed) clock += dt;
      const r = el.getBoundingClientRect(), d = Math.min(1.5, devicePixelRatio || 1), W = Math.round(r.width * d), H = Math.round(r.height * d);
      if (!W || !H) return;
      if (el.width !== W || el.height !== H) { el.width = W; el.height = H; }
      const v = want.current, k = calmed ? 1 : 1 - Math.exp(-dt * 1.6), wet = (v.mix.rain ?? 0) / 10, cold = v.view === 'snow';
      const goal = { rain: cold ? 0 : wet, wind: (v.mix.wind ?? 0) / 10, snow: cold ? 0.35 + wet * 0.65 : 0, dark: v.sky === 'night' ? 1 : v.sky === 'dusk' ? 0.35 : 0, lamp: v.lamp ? 1 : 0 };
      for (const n of Object.keys(w) as (keyof typeof w)[]) { w[n] += (goal[n] - w[n]) * k; if (goal[n] === 0 && w[n] < 0.004) w[n] = 0; gl.uniform1f(at(n), w[n]); }
      look.x += (at0.x - look.x) * 0.06; look.y += (at0.y - look.y) * 0.06;
      gl.viewport(0, 0, W, H);
      gl.uniform2f(at('size'), W, H); gl.uniform2f(at('look'), look.x, look.y); gl.uniform1f(at('t'), clock); gl.uniform1f(at('fade'), fade);
      gl.uniform2f(at('nowSize'), now.w, now.h); gl.uniform2f(at('wasSize'), was!.w, was!.h);
      gl.uniform1f(at('water'), fade > 0.5 ? WATER[`${v.view}-${v.sky}`] ?? 0 : 0); gl.uniform1f(at('flies'), v.view === 'woods' && v.sky !== 'day' ? 1 : 0);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, now.tex); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, was!.tex);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      el.style.opacity = '1';
      if (!calmed && !document.hidden) raf = requestAnimationFrame(draw);
    };
    const wake = () => { fetchView(); if (!raf) { raf = requestAnimationFrame(draw); } };
    const lean = (e: globalThis.PointerEvent) => { if (e.pointerType === 'mouse') { at0.x = (e.clientX / innerWidth - 0.5) * 2; at0.y = (e.clientY / innerHeight - 0.5) * 2; } };
    const lost = (e: Event) => { e.preventDefault(); gone = true; el.style.opacity = '0'; };
    nudge.current = wake; wake();
    const fit = new ResizeObserver(wake); fit.observe(el);
    window.addEventListener('pointermove', lean, { passive: true }); document.addEventListener('visibilitychange', wake); calm.addEventListener('change', wake); el.addEventListener('webglcontextlost', lost);
    return () => { gone = true; cancelAnimationFrame(raf); fit.disconnect(); nudge.current = () => {}; window.removeEventListener('pointermove', lean); document.removeEventListener('visibilitychange', wake); calm.removeEventListener('change', wake); el.removeEventListener('webglcontextlost', lost); [now, was].forEach(x => x && gl.deleteTexture(x.tex)); };
  }, [files]);

  return (
    <div className="rm-glass" style={style} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- also what shows if WebGL can't run */}
      <img src={src} alt="" /><canvas ref={canvas} />
    </div>
  );
}
