/* Homepage behaviour: loader, scroll storytelling, menu, quote sheet, footer switch. Plain JS, no dependencies. */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],root=document.documentElement;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lp=(a,b,t)=>a+(b-a)*t;
const eOut=t=>1-Math.pow(1-t,3),eIO=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,eBack=t=>1+2.1*Math.pow(t-1,3)+1.1*Math.pow(t-1,2);
let sd=29;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;

/* ── the three stripes of the Tenex X, as a sweep that can fill any box ── */
const curve=(pts,K=26)=>{const d=[];for(let i=0;i<pts.length-1;i++){const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[i+1],e=pts[Math.min(pts.length-1,i+2)];for(let k=0;k<K;k++){const t=k/K,q=t*t,u=q*t,f=n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-e[n])*q+(3*b[n]-a[n]-3*c[n]+e[n])*u);d.push([f(0),f(1)])}}d.push(pts[pts.length-1].slice());return d.map((p,i)=>{const a=d[Math.max(0,i-1)],b=d[Math.min(d.length-1,i+1)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return[p[0],p[1],-y/l,x/l]})};
const coil=(w,h,n)=>{const p=[],m=10;for(let i=0;i<=n*m+3;i++){const f=i/(n*m),q=f*n*Math.PI*2;p.push([w*.5-w*.68*Math.cos(q),-h*.06+h*1.12*f+h/n*.36*Math.sin(q)])}return p};
function Band(el,color,n){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('class','band');s.setAttribute('aria-hidden','true');el.append(s);let T=0,ps=[];
 return{fit(){const w=el.clientWidth,h=el.clientHeight;s.setAttribute('viewBox',`0 0 ${w} ${h}`);T=h/n*1.5;const c=curve(coil(w,h,n),5),q=T/3;s.innerHTML=[-1,0,1].map(j=>`<path pathLength="1" fill="none" stroke="${color}" stroke-linejoin="round" stroke-dasharray="1 1.2" d="M${c.map(p=>(p[0]+p[2]*j*q).toFixed(0)+' '+(p[1]+p[3]*j*q).toFixed(0)).join('L')}"/>`).join('');ps=[...s.children];this.set(this.a||0,this.b||0)},
 set(a,b){this.a=a;this.b=b;s.style.visibility=a<=.001||b>=.999?'hidden':'visible';const g=T/3*(a<.62?lp(.3,.46,a/.62):lp(.46,1.36,eIO((a-.62)/.38)));ps.forEach((p,j)=>{p.style.strokeWidth=b>0?T/3*lp(1.36,.5,cl(b*1.5)):g;p.style.strokeDashoffset=b>0?-cl(b*1.06-j*.02):1-cl(a*1.3-j*.03)})}}}

/* ── hero sweep ── */
const one=$('#one'),stk=$('#one .stk'),cv=$('#rib'),cx=cv.getContext('2d'),hero=$('#hero'),said=$('#said'),cards=$$('.crd'),bands=cards.slice(0,-1).map(c=>Band(c,'#e7672a',4));
let W=1,H=1,dpr=1,P=[],T=100,cu=0,lastK='';
function build(){W=stk.clientWidth;H=RM?innerHeight:stk.clientHeight;dpr=Math.min(devicePixelRatio||1,2);cv.width=W*dpr;cv.height=H*dpr;lastK='';
 const A=$('#fig .art'),fg=$('#fig').getBoundingClientRect(),s=stk.getBoundingClientRect(),x0=fg.left-s.left+A.offsetLeft+A.offsetWidth*.735,y0=fg.bottom-s.top-4,n=W<800?5:4;T=H/n*1.36;
 P=curve([[x0,y0],[x0+W*.03,y0+H*.06],[x0-W*.12,y0+H*.12],[x0-W*.42,y0+H*.03],[x0-W*.62,y0-H*.2],[-W*.3,H*.02],...coil(W,H,n),[-W*.9,H*1.15]],9);bands.forEach(b=>b.fit());sb.forEach(b=>b.fit())}
function ribbon(u){const k=cl(u/1.05),t=cl((u-1.18)/.85),key=k.toFixed(4)+t.toFixed(4);if(key===lastK)return;lastK=key;cx.clearRect(0,0,cv.width,cv.height);if(k<=0||t>=1)return;
 const g=k<.7?.12*(k/.7):.12+.88*eIO((k-.7)/.3),q=T/3*lp(.12,1.04,g),sp=lp(q*1.55,T/3,cl(g*1.15-.12)),N=P.length-1,i1=Math.round(Math.sin(cl(k/.76)*Math.PI/2)*N),i0=Math.round(t*N);cx.lineJoin='round';cx.lineCap='butt';cx.strokeStyle='#e7672a';cx.lineWidth=(q+(g>.6?1.5:0))*dpr*(t>0?lp(1,.75,t):1);
 for(let j=-1;j<=1;j++){const e=Math.max(i0+1,Math.min(N,i1-(j+1)*3)),b=Math.min(e,i0+(j+1)*3);cx.beginPath();for(let i=b;i<=e;i++){const p=P[i];cx.lineTo((p[0]+p[2]*sp*j)*dpr,(p[1]+p[3]*sp*j)*dpr)}cx.stroke()}}
function oneFx(){const r=one.getBoundingClientRect(),u=cl(-r.top/H,0,20);cu+=(u-cu)*.24;if(Math.abs(u-cu)<.002)cu=u;ribbon(cu);const sw=cu>=1.12;hero.style.visibility=sw?'hidden':'visible';said.style.visibility=sw?'visible':'hidden';
 said.style.opacity=1-cl((cu-2.95)/.2);cards.forEach((c,i)=>{const e=eOut(cl((cu-(2.45+i*1.35))/.75)),d=i%2?-1:1;c.style.transform=`translate(${(1-e)*d*6}vw,${((1-e)*118).toFixed(2)}svh) rotate(${((1-e)*d*15).toFixed(2)}deg)${i?` scale(${lp(1,.985,e)})`:''}`;if(i===cards.length-1){const g=eIO(cl((cu-7.85)/.85));if(g>0){c.style.transform=`translateY(${-24*g}px) scale(${lp(.985,Math.max(W/c.offsetWidth,H/c.offsetHeight)*1.16,g)})`;c.style.borderRadius=lp(28,2,g)+'px'}[...c.children].forEach(x=>x.style.opacity=g>0?1-cl(g*2.6):'')}if(e>.7)c.firstElementChild.classList.add('on');if(i<cards.length-1)bands[i].set(cl((cu-(2.45+(i+1)*1.35)+.2)/.72),0)})}

/* ── drawings switch on ── */
const arts=$$('.art').filter(a=>!a.closest('.crd')&&!a.closest('#fig')&&!a.closest('.sv')),io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('on')}),{threshold:.4});arts.forEach(a=>io.observe(a));

/* ── loop arrow ── */
const loop=$('#loop'),lps=[...loop.children];lps.forEach(p=>p.style.strokeDasharray='1 1.2');
function loopPos(){const no=$('#all .no'),ul=$('#all ul');loop.style.top=no.offsetTop-34+'px';loop.style.height=ul.offsetTop-no.offsetTop+16+'px'}
function loopFx(vh){const r=loop.getBoundingClientRect(),k=RM?1:cl((vh*.82-r.top)/(r.height+vh*.12));lps[0].style.strokeDashoffset=1-cl(k/.9);lps[1].style.strokeDashoffset=1-cl((k-.9)/.1);lps[1].style.visibility=k>.9?'visible':'hidden'}

/* ── how it works ── */
const D1=$('.dr.l'),D2=$('.dr.r'),how=$('#how'),stp=$$('.stp'),sb=stp.slice(1).map(c=>Band(c,'#e7672a',3));stp.forEach((s,i)=>s.style.zIndex=9-i);
function howFx(vh){const r=how.getBoundingClientRect(),u0=cl(-r.top/vh,0,9),u=u0-.7,dk=eIO(cl((u0-.04)/.72));D1.style.transform=`translateX(${-dk*102}%)`;D2.style.transform=`translateX(${dk*102}%)`;D1.style.visibility=D2.style.visibility=dk>=1?'hidden':'visible';stp.forEach((s,i)=>{const o=i<stp.length-1?cl((u-(.3+i*.95))/.8):0,k=o*o*(3-2*o),d=i%2?1:-1;s.style.transform=o>0?`translate(${k*d*14}%,${-k*150}%) rotate(${k*d*18}deg)`:'none';s.style.visibility=o>=1?'hidden':'visible';if(i)sb[i-1].set(1,cl((u-(.3+(i-1)*.95))/.95))})}

/* ── scattered heading ── */
const sh=$('#sh'),sc=$('#sc');sh.innerHTML=[...'Who it’s for'].map(c=>c===' '?' ':`<span class="lt" aria-hidden="true">${c}</span>`).join('');const lt=$$('.lt').map(e=>({e,x:(rnd()-.5)*.8,y:(rnd()-.5)*.8,o:rnd()}));
function scFx(vh){const r=sc.getBoundingClientRect(),p=RM?1:cl((-r.top+vh*.35)/(r.height-vh*1.05)),c=innerWidth/2;lt.forEach(l=>{if(l.cx===undefined)l.cx=l.e.offsetLeft+l.e.offsetWidth/2;const k=cl((p-l.o*.42)/.5),d=1-(k<1?eBack(k):1),tx=c+l.x*innerWidth-(l.cx+sh.offsetLeft);l.e.style.transform=k>=1?'none':`translate(${(tx*d).toFixed(1)}px,${(l.y*vh*d).toFixed(1)}px)`})}

/* ── underlines ── */
const U='M3 9C24 2 44 13 70 7s44 5 68 1 36-1 59-3';$$('#why li,.num').forEach((l,i)=>{l.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 200 14" aria-hidden="true"><path pathLength="1" d="${U}"/></svg>`)});
const und=$$('#why li path,.num path');und.forEach(p=>p.style.strokeDasharray='1 1.2');
function undFx(vh){und.forEach(p=>{const r=p.closest('li,.num').getBoundingClientRect();p.style.strokeDashoffset=RM?0:1-cl((vh*.74-r.top)/(vh*.2))})}

/* ── footer ── */
const foot=$('#foot');

/* ── who it's for: hung on a power line, pushed by the scroll ── */
const who=$('#who'),why=$('#why'),hgs=$$('.hg').map((h,i)=>({h,c:h.querySelector('.tc'),s:h.querySelector(':scope>svg'),p:h.querySelector(':scope>svg path'),a:0,v:0,d:i%2?-1:1}));let sY=scrollY,sV=0,lT=0;
hgs.forEach(g=>g.c.addEventListener('pointerdown',e=>{const r=g.c.getBoundingClientRect();g.v+=(e.clientX<r.left+r.width/2?-1:1)*-2.4}));
function whoLay(){const wide=innerWidth>=800;hgs.forEach((g,i)=>{const r=g.h.getBoundingClientRect(),W2=innerWidth;g.s.style.left=-r.left+'px';g.s.style.width=W2+'px';if(wide){if(i)return;let d='M-10 30';hgs.forEach(q=>{const a=q.h.getBoundingClientRect(),x=a.left+a.width/2,y=q.c.offsetTop-30;d+=`S${x-70} ${y} ${x} ${y}`});g.p.setAttribute('d',d+`S${W2-30} 20 ${W2+10} 20`);return}const x=r.left+g.c.offsetLeft+g.c.offsetWidth/2,y=62;g.p.setAttribute('d',`M-8 ${i%2?20:4}C${x*.4} ${y-18} ${x-60} ${y} ${x} ${y}S${(W2+x)/2+20} ${y-16} ${W2+8} ${i%2?4:20}`)})}
function whoFx(vh,t){const dt=Math.min(.033,(t-lT)/1000||.016);lT=t;const y=scrollY;sV+=((y-sY)-sV)*.35;sY=y;if(RM)return;hgs.forEach(g=>{const r=g.h.getBoundingClientRect();if(r.top>vh+80||r.bottom<-80)return;if(!g.on&&r.top<vh*.6){g.on=1;g.v+=2.6*g.d;setTimeout(()=>g.c.classList.add('on'),260)}g.v+=(-46*Math.sin(g.a)-2.3*g.v)*dt+cl(sV,-70,70)*.0052*g.d;g.a=cl(g.a+g.v*dt,-.42,.42);g.c.style.transform=`rotate(${g.a.toFixed(4)}rad)`});who.style.visibility=why.getBoundingClientRect().top<-60?'hidden':'visible'}

/* ── what we do: lights out, then the lift pulley turns ── */
const what=$('#what'),svs=$$('.sv'),rim=$('.rim'),wo=$('#what .rg.o'),wsn=$('#what .scn'),cnt=$('#cnt');let RR=1200,SD=18,wI=0;
function wheelLay(){if(RM)return;const c=svs[0],cw=c.offsetWidth,ch=c.offsetHeight;RR=Math.max(1560,innerWidth*1.15);SD=(cw+16)/(RR-ch)*180/Math.PI;svs.forEach(s=>s.style.transformOrigin=`50% ${RR}px`);const q=RR-ch-22;rim.style.cssText=`width:${2*q}px;height:${2*q}px;left:${-q}px;top:${RR-q}px`}
function whatFx(vh){const r=what.getBoundingClientRect(),u=-r.top/vh,m=Math.hypot(innerWidth/2,vh*.62)*1.04;wo.style.clipPath=`circle(${(eIO(cl((u+.46)/1.0))*m).toFixed(0)}px at 50% 56%)`;wsn.style.clipPath=u>.9?'none':`circle(${(eIO(cl((u+.2)/.98))*m).toFixed(0)}px at 50% 56%)`;const q=cl((u-.92)/.8,0,5),f=Math.floor(q),t=q-f,p=f+eIO(cl((t-.28)/.52));wI=Math.round(p);svs.forEach((s,i)=>{const th=(i-p)*SD;s.style.visibility=Math.abs(th)>44?'hidden':'visible';s.style.transform=`rotate(${th.toFixed(3)}deg)`;s.style.zIndex=9-Math.round(Math.abs(i-p));s.classList.toggle('on',Math.abs(i-p)<.45&&u>.5)});rim.style.transform=`rotate(${(-p*SD).toFixed(2)}deg)`;const c=`0${wI+1} / 06`;if(cnt.textContent!==c)cnt.textContent=c}
$$('.ctl button').forEach(b=>b.addEventListener('click',()=>scrollTo({top:what.getBoundingClientRect().top+scrollY+innerHeight*(.92+.8*cl(wI+ +b.dataset.d,0,5)+.04)})));

/* ── lights back on ── */
$('#fig .art').addEventListener('click',e=>e.currentTarget.classList.toggle('on'));const go=$('#go'),g1=$('#go .rg.o'),g2=$('#go .scg');
function goFx(vh){const r=go.getBoundingClientRect(),u=-r.top/vh,m=Math.hypot(innerWidth/2,vh*.68)*1.04;g1.style.clipPath=`circle(${(eIO(cl((u+.42)/.98))*m).toFixed(0)}px at 50% 62%)`;g2.style.clipPath=u>.95?'none':`circle(${(eIO(cl((u+.18)/1.0))*m).toFixed(0)}px at 50% 62%)`;const k=cl(1-foot.getBoundingClientRect().top/vh);g2.style.transform=k>0?`scale(${1-.07*k})`:'none';g2.style.borderRadius=k>0?'30px':'0'}

/* ── the statement inks in ── */
const st=$('#st'),sth=$('#sth'),all=$('#all');sth.innerHTML=sth.textContent.split(' ').map(w=>`<span class="wd">${w}</span>`).join(' ');const wds=$$('#st .wd');
function stFx(vh){const r=st.getBoundingClientRect(),p=cl((-r.top+vh*.2)/(vh*1.25));wds.forEach((w,i)=>w.style.opacity=lp(.1,1,cl(p*(wds.length+3)-i)));const k=cl(1-all.getBoundingClientRect().top/vh);sth.style.transform=`scale(${1-.12*k})`;sth.style.opacity=1-k*.5}

/* ── footer switch ── */
const swt=$('#swt'),flip=v=>{swt.setAttribute('aria-checked',v);foot.classList.toggle('on',v)};swt.addEventListener('click',()=>flip(swt.getAttribute('aria-checked')!=='true'));let lit=0;new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting&&!lit){lit=1;o.disconnect();setTimeout(()=>flip(true),550)}}),{threshold:.7}).observe($('.wall'));$('.up').addEventListener('click',()=>sweep(()=>scrollTo(0,0)));
function layout2(){wheelLay();whoLay();who.style.top=RM?'':Math.min(0,innerHeight-who.offsetHeight)+'px'}

/* ── menu and quote ── */
let back=null;const open=id=>{back=document.activeElement;$('#'+id).classList.add('on');root.classList.add('lock');setTimeout(()=>$('#'+id+' .x').focus({preventScroll:true}),60)},shut=()=>{$$('.ov.on').forEach(o=>o.classList.remove('on'));root.classList.remove('lock');back&&back.focus({preventScroll:true})};
$$('[data-open]').forEach(b=>b.addEventListener('click',()=>open(b.dataset.open)));$$('.ov .x').forEach(b=>b.addEventListener('click',shut));addEventListener('keydown',e=>e.key==='Escape'&&shut());
$$('#menu nav a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const t=a.getAttribute('href');sweep(()=>{shut();who.style.position='relative';const wt=who.style.top;who.style.top='0';const y=q=>$(q).getBoundingClientRect().top+scrollY;scrollTo(0,RM?y(t):t==='#pain'?one.offsetTop+H*2.2:t==='#how'?y(t)+H*.75:t==='#what'?y(t)+H*.9:t==='#who'?y('#sc')+H*1.1:t==='#foot'?y(t)-40:y(t));who.style.position='';who.style.top=wt})}));
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
function mk(){const n=$$('#qf input:checked').map(i=>i.value),w=$('#wh').value.trim(),m=$('#nm').value.trim(),s=`Hello Tenex${m?`, this is ${m}`:''}. I need a quote for ${n.length?list(n):'some electrical work'}${w?`. Where: ${w}`:''}.`;$('#brief').textContent='“'+s+'”';$('#wa').href=TENEX.whatsapp+'?text='+encodeURIComponent(s);$('#em').href='mailto:'+TENEX.email+'?subject='+encodeURIComponent('Quote request')+'&body='+encodeURIComponent(s)}
mk();$('#qf').addEventListener('input',mk);$('#qf').addEventListener('submit',e=>e.preventDefault());

/* ── opening: the stripes light one by one, then sweep the page open at the logo's own angle ── */
function boot(){const b=$('#boot'),rn=$('#rn'),fr=[...rn.children],cb=$('#cb path'),pc=$('#pc'),t0=performance.now();let rd=false,k=0,last=t0,fi=-1,out=0;Promise.race([document.fonts?document.fonts.ready:0,new Promise(r=>setTimeout(r,2400))]).then(()=>rd=true);
 const w=rn.offsetWidth,h=rn.offsetHeight,top=rn.offsetTop,vw=innerWidth;let x=-w*1.05;
 (function go(t){const dt=Math.min(50,t-last);last=t;k=Math.min(rd?1:.82,k+dt/1750);const f=Math.floor((t-t0)/78)%6;if(f!==fi){fr.forEach((d,i)=>d.classList.toggle('f',i===f));fi=f}
  if(k>=1)out+=dt;x=lp(-w*1.05,vw-w*.82,k)+out*out*.0016*(vw/600+.5);const y=-Math.abs(Math.sin((t-t0)/117))*h*.035;rn.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
  const xe=x+w*.055,ye=top+h*.391+y,sg=Math.sin((t-t0)/150)*h*.05;cb.setAttribute('d',`M-40 ${ye+h*.1}C${xe*.3} ${ye-h*.12-sg} ${xe-w*.34} ${ye+h*.16+sg} ${xe} ${ye}`);cb.setAttribute('stroke-width',Math.max(3,w*.015));pc.textContent=Math.round(k*100)+'%';
  if(out<300)return requestAnimationFrame(go);
  const ws=['#1f2129','#ffffff','#e8e9ea'].map(c=>{const d=document.createElement('div');d.className='wipe';d.style.background=c;b.append(d);return d}),t1=performance.now();
  (function sw(n){const u=n-t1;out+=16;x+=vw*.03;rn.style.transform=`translate3d(${x}px,0,0)`;fr.forEach((d,i)=>d.classList.toggle('f',i===Math.floor((n-t0)/78)%6));ws.forEach((d,i)=>{const e=eIO(cl((u-i*110)/720));d.style.transform=`translateX(${lp(-210,0,e)}vw) skewX(-38deg)`});if(u<940)return requestAnimationFrame(sw);root.classList.remove('boot');b.style.display='block';b.style.cssText+='position:fixed;inset:0;z-index:90;overflow:hidden;transition:opacity .2s;opacity:0;pointer-events:none';setTimeout(()=>b.remove(),230);setTimeout(()=>$('#fig .art').classList.add('on'),950)})(t1)})(t0)}

/* ── moving between pages: the stripes sweep across, the page changes behind them ── */
const cur=$('#cur');function sweep(fn){if(RM)return fn();cur.style.visibility='visible';cur.innerHTML='';const c=['#1f2129','#e7672a','#ffffff'].map(x=>{const d=document.createElement('div');d.className='wipe';d.style.background=x;cur.append(d);return d});const D=1500;c.forEach((d,i)=>d.animate([{transform:'translateX(-210vw) skewX(-38deg)',easing:'cubic-bezier(.65,0,.25,1)'},{transform:'translateX(0) skewX(-38deg)',offset:.46},{transform:'translateX(0) skewX(-38deg)',offset:.5,easing:'cubic-bezier(.65,0,.25,1)'},{transform:'translateX(210vw) skewX(-38deg)'}],{duration:D-240,delay:i*80,fill:'both'}));setTimeout(()=>{root.style.scrollBehavior='auto';fn();requestAnimationFrame(()=>root.style.scrollBehavior='')},700);setTimeout(()=>{cur.style.visibility='hidden';cur.innerHTML=''},D+260)}

/* ── loop ── */
const see=(e,vh)=>{const r=e.getBoundingClientRect();return r.top<vh+200&&r.bottom>-200};let W0=0,H0=0;
function size(){if(innerWidth===W0&&Math.abs(innerHeight-H0)<130)return;requestAnimationFrame(layout2);W0=innerWidth;H0=innerHeight;lt.forEach(l=>l.cx=undefined);$$('.lt').forEach(e=>e.style.transform='none');build();loopPos()}
function frame(t){const vh=innerHeight;if(!RM){if(see(one,vh))oneFx();if(see(how,vh))howFx(vh);if(see(st,vh))stFx(vh);if(see(what,vh))whatFx(vh);if(see(go,vh))goFx(vh)}whoFx(vh,t);if(see(sc,vh))scFx(vh);if(see(all,vh))loopFx(vh);if(see(why,vh))undFx(vh);requestAnimationFrame(frame)}
const boots=root.classList.contains('boot');size();addEventListener('resize',size);document.fonts&&document.fonts.ready.then(()=>{W0=0;size()});
if(boots)boot();else{$('#fig .art').classList.add('on');if(RM)$$('.art,.tc,.sv').forEach(c=>c.classList.add('on'))}requestAnimationFrame(frame);
}
