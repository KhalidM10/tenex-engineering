/* Request-a-quote form.
   Always: preselects the service from ?service=, validates accessibly, offers WhatsApp or email.
   When the server endpoint is enabled (data-api), sends the enquiry to /api/enquiry and shows a
   reference only after the server has accepted it. On any failure the WhatsApp and email routes stay open. */
(()=>{const f=document.getElementById('rq');if(!f)return;
const API=f.dataset.api==='1',started=Date.now();let idem=(crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2)+started),busy=false;
const q=new URLSearchParams(location.search).get('service');
if(q){const o=[...f.service.options].find(o=>o.dataset.slug===q);if(o)o.selected=true}
const rules={
  name:v=>v.trim().length>=2||'Enter your full name.',
  email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())||'Enter an email address like name@example.com.',
  phone:v=>v.replace(/[^\d]/g,'').length>=9||'Enter a phone number we can call, like 0722 470 949.',
  service:v=>!!v||'Choose the service you need.',
  type:v=>!!v||'Choose the type of enquiry.',
  location:v=>v.trim().length>=2||'Tell us where the building is.',
  description:v=>v.trim().length>=10||'Tell us a little about the job (at least 10 characters).'};
const ids={name:'f-name',email:'f-email',phone:'f-phone',service:'f-service',type:'f-type',location:'f-loc',description:'f-desc'};
const errBox=document.getElementById('errs'),ready=document.getElementById('ready'),done=document.getElementById('done'),status=document.getElementById('status'),btn=f.querySelector('button[type=submit]');
function mark(el,msg){const e=document.getElementById(el.id+'-e');
  if(msg===true||!msg){el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby');e.textContent='';return true}
  el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby',e.id);e.textContent=msg;return msg}
const check=el=>rules[el.name]?mark(el,rules[el.name](el.value)):true;
function summary(bad){const ul=errBox.querySelector('ul');ul.innerHTML='';
  if(!bad.length){errBox.hidden=true;return}
  bad.forEach(([el,m])=>{const li=document.createElement('li'),a=document.createElement('a');a.href='#'+el.id;a.textContent=m;a.addEventListener('click',ev=>{ev.preventDefault();el.focus()});li.append(a);ul.append(li)});
  errBox.hidden=false;errBox.focus()}
f.addEventListener('blur',e=>{if(e.target.getAttribute('aria-invalid'))check(e.target)},true);
f.addEventListener('input',()=>{ready.hidden=true});
const v=n=>f[n].value.trim();
function fallback(){const c=f.contact.value||'';
  const msg=['Quote request','Name: '+v('name'),'Email: '+v('email'),'Phone: '+v('phone'),v('company')&&'Company: '+v('company'),'Service: '+v('service'),'Enquiry: '+v('type'),'Location: '+v('location'),c&&'Reply by: '+c,'','Job: '+v('description')].filter(x=>x!==''&&x!==false).join('\n');
  document.getElementById('rq-wa').href=f.dataset.wa+'?text='+encodeURIComponent(msg);
  document.getElementById('rq-em').href='mailto:'+f.dataset.email+'?subject='+encodeURIComponent('Quote request: '+v('service'))+'&body='+encodeURIComponent(msg);
  ready.hidden=false;ready.focus()}
const MSG={rate:'Too many enquiries from this connection. Please wait a while, or send it by WhatsApp or email below.',challenge:'We could not confirm you are not a robot. Please try again, or send it by WhatsApp or email below.',delivery:'Your enquiry could not be delivered just now. Nothing was sent. Please try again, or use WhatsApp or email below.',unavailable:'Online enquiries are not available right now. Nothing was sent. Please use WhatsApp or email below.',invalid:'Something went wrong with the form. Please try again, or use WhatsApp or email below.'};
async function send(){busy=true;btn.disabled=true;btn.setAttribute('aria-busy','true');status.textContent='Sending your enquiry…';
  const body={name:v('name'),email:v('email'),phone:v('phone'),company:v('company'),service:v('service'),type:v('type'),location:v('location'),description:f.description.value.trim(),contact:f.contact.value||'',website:f.website.value,started,idempotency:idem,turnstile:(f.querySelector('[name="cf-turnstile-response"]')||{}).value||''};
  try{const r=await fetch('/api/enquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const j=await r.json().catch(()=>({}));
    if(r.ok&&j.ok&&j.reference){status.textContent='';done.querySelector('#ref').textContent=j.reference;done.querySelector('#ack').textContent=j.acknowledged===false?'We could not send you a confirmation email, so please note it down.':'We have emailed you a copy.';f.querySelectorAll('fieldset,.send,.cf-turnstile').forEach(x=>x.hidden=true);done.hidden=false;done.focus();return}
    if(r.status===422&&j.fields){const bad=Object.entries(j.fields).filter(([k])=>ids[k]).map(([k,m])=>[f[k],mark(f[k],m)]);status.textContent='';summary(bad);return}
    status.textContent=MSG[j.error]||MSG.delivery;fallback()}
  catch(e){status.textContent='You seem to be offline. Nothing was sent. Please try again, or use WhatsApp or email below.';fallback()}
  finally{busy=false;btn.disabled=false;btn.removeAttribute('aria-busy');if(window.turnstile)try{window.turnstile.reset()}catch(e){}}}
f.addEventListener('submit',e=>{e.preventDefault();if(busy)return;
  const bad=[];Object.keys(rules).forEach(n=>{const m=check(f[n]);if(m!==true)bad.push([f[n],m])});
  summary(bad);if(bad.length)return;
  if(API)send();else fallback()});
})();
