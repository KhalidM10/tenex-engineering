/* Shared on every page: page-to-page stripe transition, menu, quote sheet, footer switch,
   drawings switching on, and the small signature motion on each service page.
   Plain JS, no dependencies. Respects prefers-reduced-motion (RM is set in the head). */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement;
const foot=$('#foot'),cur=$('#cur');
const store={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}},del(k){try{sessionStorage.removeItem(k)}catch(e){}}};

/* ── the three stripes of the logo sweep across; the page changes behind them ── */
function wipes(){cur.innerHTML='';cur.style.visibility='visible';return['#1f2129','#e7672a','#ffffff'].map(x=>{const d=document.createElement('div');d.className='wipe';d.style.background=x;cur.append(d);return d})}
const IN=[{transform:'translateX(-210vw) skewX(-38deg)',easing:'cubic-bezier(.65,0,.25,1)'},{transform:'translateX(0) skewX(-38deg)'}],OUT=[{transform:'translateX(0) skewX(-38deg)',easing:'cubic-bezier(.65,0,.25,1)'},{transform:'translateX(210vw) skewX(-38deg)'}];
function sweep(fn){if(RM)return fn();const c=wipes(),D=1500;
  c.forEach((d,i)=>d.animate([{transform:'translateX(-210vw) skewX(-38deg)',easing:'cubic-bezier(.65,0,.25,1)'},{transform:'translateX(0) skewX(-38deg)',offset:.46},{transform:'translateX(0) skewX(-38deg)',offset:.5,easing:'cubic-bezier(.65,0,.25,1)'},{transform:'translateX(210vw) skewX(-38deg)'}],{duration:D-240,delay:i*80,fill:'both'}));
  setTimeout(()=>{root.style.scrollBehavior='auto';fn();requestAnimationFrame(()=>root.style.scrollBehavior='')},700);
  setTimeout(()=>{cur.style.visibility='hidden';cur.innerHTML=''},D+260)}
/* leaving: stripes cover the screen, then the browser loads the next page */
function leave(url){if(RM)return location.href=url;const c=wipes();c.forEach((d,i)=>d.animate(IN,{duration:620,delay:i*80,fill:'both'}));store.set('tx','1');setTimeout(()=>location.href=url,620+160+40)}
/* arriving: the new page starts covered (html.tx) and the stripes carry on off screen */
function arrive(){if(!root.classList.contains('tx'))return;store.del('tx');const c=wipes();root.classList.remove('tx');c.forEach((d,i)=>d.animate(OUT,{duration:640,delay:(2-i)*70,fill:'both'}));setTimeout(()=>{cur.style.visibility='hidden';cur.innerHTML=''},900)}
arrive();
addEventListener('pageshow',e=>{if(e.persisted){cur.style.visibility='hidden';cur.innerHTML='';root.classList.remove('tx')}});

/* internal links get the transition; same-page anchors, new tabs, downloads and modified clicks do not */
const here=location.pathname;
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target||a.hasAttribute('download'))return;
  const u=new URL(a.href,location.href);if(u.origin!==location.origin)return;
  if(u.pathname===here&&u.hash){if(a.closest('#menu')){e.preventDefault();const t=u.hash;sweep(()=>{shut();window.homeScroll?window.homeScroll(t):(document.querySelector(t)||document.body).scrollIntoView()})}return}
  if(u.pathname===here&&!u.hash&&u.search===location.search)return;
  e.preventDefault();leave(u.href)});

/* ── drawings below the fold load their paths shortly before they scroll into view ── */
const fill=a=>{a.querySelectorAll('use[data-href]').forEach(u=>{u.setAttribute('href',u.dataset.href);u.removeAttribute('data-href')});a.removeAttribute('data-lazy')};
if('IntersectionObserver' in window){const lz=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){fill(e.target);lz.unobserve(e.target)}}),{rootMargin:'150% 0px 150% 0px'});$$('[data-lazy]').forEach(a=>lz.observe(a))}else $$('[data-lazy]').forEach(fill);
addEventListener('beforeprint',()=>$$('[data-lazy]').forEach(fill));

/* ── menu and quote sheet ── */
let back=null;
const open=id=>{back=document.activeElement;$('#'+id).classList.add('on');root.classList.add('lock');setTimeout(()=>$('#'+id+' .x').focus({preventScroll:true}),60)},
  shut=()=>{$$('.ov.on').forEach(o=>o.classList.remove('on'));root.classList.remove('lock');back&&back.focus({preventScroll:true})};
$$('[data-open]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.open)));
$$('.ov .x').forEach(b=>b.addEventListener('click',shut));
addEventListener('keydown',e=>e.key==='Escape'&&shut());
/* keep keyboard focus inside an open overlay */
addEventListener('keydown',e=>{if(e.key!=='Tab')return;const o=$('.ov.on');if(!o)return;const f=[...o.querySelectorAll('a[href],button,input,textarea,select')].filter(x=>!x.disabled&&x.offsetParent);if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}});

const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
/* a service page preselects its own service in the quote sheet */
const svc=document.body.dataset.quote;if(svc)$$('#qf input[type=checkbox]').forEach(i=>{if(i.value===svc)i.checked=true});
function mk(){const n=$$('#qf input:checked').map(i=>i.value),w=$('#wh').value.trim(),m=$('#nm').value.trim(),s=`Hello Tenex${m?`, this is ${m}`:''}. I need a quote for ${n.length?list(n):'some electrical work'}${w?`. Where: ${w}`:''}.`;
  $('#brief').textContent='“'+s+'”';$('#wa').href=TENEX.whatsapp+'?text='+encodeURIComponent(s);$('#em').href='mailto:'+TENEX.email+'?subject='+encodeURIComponent('Quote request')+'&body='+encodeURIComponent(s)}
mk();$('#qf').addEventListener('input',mk);$('#qf').addEventListener('submit',e=>e.preventDefault());

/* ── footer: a wall switch that turns the footer on ── */
const swt=$('#swt'),flip=v=>{swt.setAttribute('aria-checked',v);foot.classList.toggle('on',v)};
swt.addEventListener('click',()=>flip(swt.getAttribute('aria-checked')!=='true'));
let lit=0;new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting&&!lit){lit=1;o.disconnect();setTimeout(()=>flip(true),550)}}),{threshold:.7}).observe($('.wall'));
$('.up').addEventListener('click',()=>sweep(()=>scrollTo(0,0)));

/* ── inner pages ── */
if(document.body.dataset.page!=='home'){
  /* drawings switch on when they reach the screen */
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{threshold:.3});
  $$('main .art').forEach(a=>RM?a.classList.add('on'):io.observe(a));
  /* anything marked data-lit lights up once, in order, as it arrives */
  const lio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('lit');lio.unobserve(e.target)}}),{threshold:.6,rootMargin:'0px 0px -8% 0px'});
  $$('[data-lit]').forEach(x=>RM?x.classList.add('lit'):lio.observe(x));

  /* service signatures: each service page has one piece of motion that belongs to it */
  const sig=$('[data-sig]');
  if(sig&&!RM){const kind=sig.dataset.sig,meter=sig.querySelector('.meter');
    const prog=()=>{const r=sig.getBoundingClientRect(),vh=innerHeight;return Math.min(1,Math.max(0,(vh*.75-r.top)/(r.height)))};
    let raf=0;const tick=()=>{raf=0;const p=prog();sig.style.setProperty('--p',p.toFixed(4));
      if(kind==='floors'){const st=sig.querySelectorAll('[data-floor]');let f=0;st.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.55)f=i});const lab=sig.querySelector('.fl-no');const v=st[f]?.dataset.floor||'G';if(lab&&lab.textContent!==v){lab.textContent=v;lab.parentElement.classList.remove('dg');void lab.offsetWidth;lab.parentElement.classList.add('dg')}}
      if(kind==='thermo'&&meter){meter.querySelector('b').textContent=Math.round(18+p*42)+'°'}};
    addEventListener('scroll',()=>{raf||(raf=requestAnimationFrame(tick))},{passive:true});addEventListener('resize',tick);tick()}
  if(sig)sig.classList.add('sig-on');

  /* generators: a changeover switch you can throw yourself */
  const co=$('#changeover');
  if(co){const btn=co.querySelector('button'),set=v=>{btn.setAttribute('aria-checked',v);co.classList.toggle('mains-off',v)};
    btn.addEventListener('click',()=>set(btn.getAttribute('aria-checked')!=='true'));
    if(!RM)new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){o.disconnect();setTimeout(()=>set(true),700)}}),{threshold:.6}).observe(co)}
}
