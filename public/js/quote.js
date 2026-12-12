/* Request-a-quote form: preselects the service from ?service=, validates accessibly, then hands the
   message to WhatsApp or email. Nothing is reported as "sent" here: until the server endpoint exists
   (planned with hosting), the visitor sends it from their own app. */
(()=>{const f=document.getElementById('rq');if(!f)return;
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
const errBox=document.getElementById('errs'),ready=document.getElementById('ready');
function check(el){const r=rules[el.name];if(!r)return true;const ok=r(el.value),e=document.getElementById(el.id+'-e');
  if(ok===true){el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby');e.textContent='';return true}
  el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby',e.id);e.textContent=ok;return ok}
f.addEventListener('blur',e=>{if(e.target.getAttribute('aria-invalid'))check(e.target)},true);
f.addEventListener('input',()=>{ready.hidden=true});
f.addEventListener('submit',e=>{e.preventDefault();const bad=[];
  Object.keys(rules).forEach(n=>{const el=f[n],m=check(el);if(m!==true)bad.push([el,m])});
  const ul=errBox.querySelector('ul');ul.innerHTML='';
  if(bad.length){bad.forEach(([el,m])=>{const li=document.createElement('li'),a=document.createElement('a');a.href='#'+el.id;a.textContent=m;a.addEventListener('click',ev=>{ev.preventDefault();el.focus()});li.append(a);ul.append(li)});errBox.hidden=false;errBox.focus();return}
  errBox.hidden=true;
  const v=n=>f[n].value.trim(),c=(f.contact.value||'');
  const msg=['Quote request','Name: '+v('name'),'Email: '+v('email'),'Phone: '+v('phone'),v('company')&&'Company: '+v('company'),'Service: '+v('service'),'Enquiry: '+v('type'),'Location: '+v('location'),c&&'Reply by: '+c,'','Job: '+v('description')].filter(x=>x!==''&&x!==false).join('\n');
  document.getElementById('rq-wa').href=f.dataset.wa+'?text='+encodeURIComponent(msg);
  document.getElementById('rq-em').href='mailto:'+f.dataset.email+'?subject='+encodeURIComponent('Quote request: '+v('service'))+'&body='+encodeURIComponent(msg);
  ready.hidden=false;ready.focus()});
})();
