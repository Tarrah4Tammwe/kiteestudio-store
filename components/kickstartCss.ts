// Shared by /custom/kickstart and the pages under it.
export const kickstartCss = `
.ks-sec { padding: 72px 0; }
/* January offer plaque, matching the one on /custom */
.ks-offer { position: relative; z-index: 2; margin: 26px auto 0; padding: 16px 20px 20px; border-radius: 18px; text-align: center; max-width: 440px; background: linear-gradient(180deg, #FFFBF1, #F6E6C2); color: #3C0A28; border: 1.5px solid #C9A04A; box-shadow: inset 0 1px 0 #fff, 0 5px 0 #C9A04A, 0 22px 34px -14px rgba(60,10,40,.55); }
.ks-offer-tag { display: inline-block; font-family: var(--font-mono); font-weight: 500; font-size: 12px; letter-spacing: .1em; text-transform: uppercase; color: #fff; background: #6B1A4A; padding: 4px 10px; border-radius: 999px; }
.ks-offer-title { font-family: var(--font-display); font-weight: 700; font-size: 30px; line-height: 1.1; margin: 8px 0 6px; }
.ks .ks-offer p { text-wrap: pretty; font-size: 16px; line-height: 1.5; color: #4A2A3A; margin: 0 0 14px; }
.ks .ks-offer p strong { color: #3C0A28; }
.ks .ks-offer .ks-offer-more { display: block; margin-top: 14px; font-size: 15px; color: #6B1A4A; text-decoration: underline; text-underline-offset: 3px; }
.ks-offer-btn { display: inline-flex; align-items: center; gap: 6px; padding: 11px 18px; border-radius: 999px; font-weight: 700; font-size: 15px; color: #FFF6E6; background: linear-gradient(180deg, #8A2A60, #5A1440); box-shadow: inset 0 1px 0 rgba(255,255,255,.3), 0 4px 0 #3C0A28, 0 10px 18px -8px rgba(60,10,40,.6); transition: transform .15s; }
.ks-offer-btn:hover { transform: translateY(-2px); }
.ks-art-col { flex: 0 1 390px; margin: 0 auto; min-width: 0; }
.ks-hero { padding: calc(var(--nav-h) + 48px) 0 56px; background: var(--hero-bg); border-bottom: 1px solid var(--border); }
.ks-hero-grid { display: flex; flex-wrap: wrap; gap: 40px 48px; align-items: center; }
.ks-hero-grid > div:first-child { flex: 1 1 480px; min-width: 0; }
.ks-crumbs { padding: 0 !important; font-size: 14px; color: var(--cream-muted); margin-bottom: 18px; }
.ks-crumbs a, .ks-small a { color: var(--gold); }
.ks-small a { text-decoration: underline; text-underline-offset: 3px; }
.ks h1 { font-family: var(--font-display); font-weight: 600; font-size: clamp(40px, 5.2vw, max(64px, 4vw)); line-height: 1.05; color: var(--cream); margin: 0 0 18px; text-wrap: balance; }
.ks h1 em { color: var(--gold-pure); }
[data-theme="light"] .ks h1 em { color: var(--gold); }
.ks-hero p { color: var(--cream-dim); font-size: 17px; line-height: 1.65; max-width: 580px; }
.ks-ctas { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 26px; }
.ks-art { position: relative; flex: 0 1 440px; margin: 0 auto; min-width: 0; }
.ks-art svg { display: block; width: 100%; height: auto; filter: drop-shadow(0 24px 30px rgba(60,10,40,.35)); }
.ks-note { position: absolute; left: -14px; bottom: 2px; width: 148px; padding: 24px 14px 20px; transform: rotate(-7deg); font-family: var(--font-display); font-style: italic; font-weight: 700; font-size: 21px; line-height: 1.15; color: #3C0A28; background: linear-gradient(170deg, #FFF3B8, #F6DB7C); box-shadow: 0 2px 0 #D9B970, 0 16px 24px -8px rgba(30,5,20,.5); border-radius: 3px 3px 18px 3px; }
.ks-note::before { content: ""; position: absolute; top: -10px; left: 48px; width: 50px; height: 20px; background: rgba(255,251,241,.75); box-shadow: 0 1px 2px rgba(0,0,0,.15); transform: rotate(3deg); }
.ks h2 { font-family: var(--font-display); font-weight: 600; font-size: clamp(30px, 4vw, 42px); line-height: 1.12; color: var(--cream); }
.ks-own { text-align: center; }
.ks-own h2 { font-size: clamp(34px, 5vw, 52px); }
.ks-lead { color: var(--cream-dim); font-size: 18px; line-height: 1.6; max-width: 560px; margin: 10px auto 0; }
.ks-three { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 18px; margin-top: 32px; text-align: left; }
.ks-three > div { display: flex; flex-direction: column; gap: 6px; padding: 24px; border-radius: 18px; background: var(--card-bg); border: 1px solid var(--border); box-shadow: var(--card-shadow); }
.ks-three strong { font-family: var(--font-display); font-weight: 700; font-size: 25px; line-height: 1.15; color: var(--cream); }
.ks-three span { color: var(--cream-dim); font-size: 16px; line-height: 1.6; }
.ks-packs-sec { padding-top: 0; scroll-margin-top: var(--nav-h); }
.ks-packs { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.ks-pack { display: flex; flex-direction: column; gap: 12px; padding: 62px 22px 24px; border-radius: 130px 130px 18px 18px; background: var(--card-bg); border: 1px solid var(--border); box-shadow: var(--card-shadow); }
.ks-pack h3 { font-family: var(--font-display); font-weight: 700; font-size: 31px; line-height: 1.1; text-align: center; color: var(--cream); }

.ks-pack > p { text-wrap: balance; color: var(--cream-dim); font-size: 15px; line-height: 1.55; text-align: center; min-height: 70px; }
.ks-price { font-weight: 700; font-size: 20px; text-align: center; color: var(--gold-pure); }
[data-theme="light"] .ks-price { color: var(--gold); }
.ks-price .local-price { display: block; font-size: 14px; font-weight: 500; color: var(--cream-muted); }
.ks ul { list-style: none; margin: 0; padding: 0; }
.ks-pack ul { display: flex; flex-direction: column; gap: 9px; flex: 1; padding-top: 14px; border-top: 1px solid var(--border-mid); }
.ks-pack li, .ks-list li { position: relative; padding-left: 24px; color: var(--cream-dim); font-size: 15px; line-height: 1.5; }
.ks-pack li::before, .ks-list li::before { content: "✦"; position: absolute; left: 0; color: var(--gold); }
.ks-time { font-size: 14px; font-weight: 600; color: var(--cream); text-align: center; }
.ks-pack .btn-outline { justify-content: center; text-align: center; }
.ks-small { color: var(--cream-muted); font-size: 14px; line-height: 1.6; margin-top: 20px; }
.ks-how { background: var(--grain, none), var(--tint-bg); border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); padding: 64px 0; }
.ks-steps { list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 26px; }
.ks-steps li { display: flex; flex-direction: column; gap: 6px; color: var(--cream-dim); font-size: 16px; line-height: 1.55; }
.ks-steps strong { color: var(--cream); font-size: 18px; }
.ks-num { font-family: var(--font-display); font-weight: 700; font-size: 46px; line-height: 1; color: var(--gold-pure); }
[data-theme="light"] .ks-num { color: var(--gold); }
.ks-split { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 18px; }
.ks-list { padding: clamp(24px, 4vw, 40px); border-radius: 24px; border: 1px solid var(--border-mid); }
.ks-list-me { background: var(--card-bg); box-shadow: var(--card-shadow); border-color: var(--gold); }
.ks-list ul { display: flex; flex-direction: column; gap: 12px; margin-top: 18px; }
.ks-list li { font-size: 16px; }
.ks-extras-sec { padding-top: 0; }
.ks-extras { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 28px 56px; align-items: start; }
.ks-extras p { color: var(--cream-dim); font-size: 16px; line-height: 1.65; margin-top: 12px; }
.ks-extras p a { color: var(--gold); text-decoration: underline; text-underline-offset: 3px; }
.ks-extras li { display: flex; justify-content: space-between; gap: 18px; padding: 13px 0; border-bottom: 1px solid var(--border-mid); color: var(--cream-dim); font-size: 16px; line-height: 1.45; }
.ks-extras li strong { color: var(--cream); white-space: nowrap; }
#enquire { scroll-margin-top: var(--nav-h); }
.ks-form-card { max-width: 780px; margin: 0 auto; background: var(--card-bg); box-shadow: var(--card-shadow); border: 1px solid var(--border); border-radius: 24px; padding: clamp(24px, 4vw, 44px); }
.ks-form-card > p { color: var(--cream-dim); margin: 6px 0 26px; }
.ks-faq-sec { border-top: 1px solid var(--border); }
.ks-faq { max-width: 960px; }
.ks-faq-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 24px 36px; margin-top: 20px; }
.ks-faq-grid > div { display: flex; flex-direction: column; gap: 5px; color: var(--cream-dim); font-size: 16px; line-height: 1.6; }
.ks-faq-grid strong { color: var(--cream); }
@media (max-width: 1050px) { .ks-packs { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 700px) {
  .ks-sec { padding: 52px 0; }
  .ks-packs-sec, .ks-extras-sec { padding-top: 0; }
  .ks-packs { grid-template-columns: 1fr; }
  .ks-pack > p { min-height: 0; }
  .ks-art { flex-basis: 340px; }
  .ks-note { left: 0; width: 124px; font-size: 18px; padding: 20px 12px 16px; }
  .ks-note::before { left: 36px; }
}
`;
