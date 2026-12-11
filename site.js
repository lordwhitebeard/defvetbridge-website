// Home page behaviour (moved out of index.html for the CSP, 11/12/2026).
// Header: hairline once scrolled; highlight the link for the section in view; sections stop below the header.
(function(){const h=document.querySelector('header.top'),links=[...document.querySelectorAll('nav.sections a')];
 const secs=links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
 function hh(){document.documentElement.style.setProperty('--hh',h.offsetHeight+'px')}
 function upd(){h.classList.toggle('stuck',scrollY>4);let cur=null;const y=scrollY+innerHeight*0.35;
  for(const s of secs){if(s.offsetTop<=y)cur=s.id}
  links.forEach(a=>{const on=a.getAttribute('href')==='#'+cur;if(on&&!a.classList.contains('on')&&a.parentNode.scrollWidth>a.parentNode.clientWidth){a.parentNode.scrollTo({left:a.offsetLeft-16,behavior:'smooth'})}a.classList.toggle('on',on)})}
 addEventListener('scroll',upd,{passive:true});addEventListener('resize',()=>{hh();upd()});hh();upd()})();
// Register interest: send the form to /api/interest (Cloudflare Pages Function, saves to D1).
(function(){const f=document.getElementById('eoi');if(!f)return;const t0=Date.now(),st=document.getElementById('eoi-status'),btn=document.getElementById('eoi-send');
 const say=(m,c)=>{st.textContent=m;st.className='status'+(c?' '+c:'')};
 f.addEventListener('submit',async e=>{e.preventDefault();
  const v=id=>document.getElementById(id).value.trim();
  if(!v('eoi-name'))return say('Please enter your name.','err');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('eoi-email')))return say('Please enter a valid email address.','err');
  if(!v('eoi-role'))return say('Please choose who you are.','err');
  if(!document.getElementById('eoi-consent').checked)return say('Please tick the box so we can contact you.','err');
  btn.disabled=true;say('Sending…');
  try{const r=await fetch('/api/interest',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:v('eoi-name'),email:v('eoi-email'),role:v('eoi-role'),state:v('eoi-state'),message:v('eoi-message'),consent:document.getElementById('eoi-consent').checked,website:document.getElementById('eoi-website').value,elapsed_ms:Date.now()-t0})});
   const j=await r.json().catch(()=>({}));
   if(r.ok&&j.ok){f.classList.add('done');say('Thank you. You are on the list, and we will be in touch when Evocatus opens.','ok')}
   else{btn.disabled=false;say((j.error||'That did not send.')+' You can also email admin@evocatus.com.au.','err')}}
  catch(_){btn.disabled=false;say('That did not send. Please try again, or email admin@evocatus.com.au.','err')}});
})();
// Themes (same seven as the app): service buttons + menu in the header; remembered in this browser only.
(function(){const root=document.documentElement,btns=[...document.querySelectorAll('[data-t]')],dd=document.querySelector('details.themes');
 function mark(t){btns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.t===t)))}
 const keep=(n,v)=>{document.cookie=n+'='+encodeURIComponent(v)+';path=/;max-age=31536000;SameSite=Lax'};
 function set(t){if(t==='light')root.removeAttribute('data-theme');else root.setAttribute('data-theme',t);keep('dvb-theme',t);try{localStorage.setItem('dvb-theme',t)}catch(e){}mark(t);if(dd)dd.open=false}
 btns.forEach(b=>b.addEventListener('click',()=>{set(b.dataset.t);if(b.closest('.services')){keep('dvb-colours','1');root.classList.add('colours-picked')}}));mark(root.getAttribute('data-theme')||'light');
 document.addEventListener('click',e=>{if(dd&&dd.open&&!dd.contains(e.target))dd.open=false});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dd)dd.open=false});})();
// What's new: mark the menu link "New" until this visitor has seen the newest news item (remembered in this browser only).
(function(){const link=document.querySelector('nav.sections a[href="#news"]'),sec=document.getElementById('news');if(!link||!sec)return;
 const dates=[...sec.querySelectorAll('.news-item .date[data-d]')].map(e=>e.dataset.d).sort();const newest=dates[dates.length-1];if(!newest)return;
 let seen=null;try{seen=localStorage.getItem('evo-news-seen')}catch(e){}
 if(seen&&seen>=newest)return;
 link.classList.add('has-new');
 const markSeen=()=>{link.classList.remove('has-new');try{localStorage.setItem('evo-news-seen',newest)}catch(e){}};
 link.addEventListener('click',markSeen);
 if('IntersectionObserver' in window){const first=sec.querySelector('.news-item');const io=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){markSeen();io.disconnect()}},{threshold:.6});io.observe(first)}
})();
// Share: copy this page's address.
document.getElementById('share').addEventListener('click',function(){const out=document.getElementById('shared'),url=location.href.split('#')[0];
 const done=()=>{out.textContent='Link copied: '+url};
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(done,()=>{out.textContent=url})}else{out.textContent=url}});
