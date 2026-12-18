(()=>{const b=document.querySelector('.toggle'),n=document.querySelector('#main-nav');if(!b||!n)return;function close(){n.classList.remove('open');b.setAttribute('aria-expanded','false')}b.addEventListener('click',()=>{const open=n.classList.toggle('open');b.setAttribute('aria-expanded',String(open))});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&n.classList.contains('open')){close();b.focus()}});n.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));const hash=location.hash;if(hash&&hash.startsWith('#trustee-')){const el=document.getElementById(hash.slice(1));if(el){const d=el.querySelector('details');if(d)d.open=true;}}})();
;(()=>{let active=null;document.querySelectorAll('.profile-open').forEach(b=>b.addEventListener('click',()=>{const d=document.getElementById(b.dataset.profile);if(!d)return;active=b;d.showModal();d.querySelector('.profile-close').focus();}));document.querySelectorAll('.profile-dialog').forEach(d=>{d.querySelector('.profile-close').addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d)d.close()});d.addEventListener('close',()=>{if(active)active.focus();active=null;});});})();

/* IMF public website analytics: basic consent mode, no tag before opt-in. */
(()=>{
  'use strict';
  const id='G-L2VD6CF6XQ', key='imf_analytics_choice_v1', lifetime=180*86400000;
  const pages=new Set(["/", "/about.html", "/academy.html", "/bursary.html", "/contact.html", "/get-involved.html", "/governance.html", "/graduate-achievements.html", "/impact.html", "/leadership.html", "/mentorship.html", "/mission.html", "/news-academy-2026.html", "/news-iebs-2024.html", "/news-iebs-alumni-network.html", "/news-iebs-conclusion-2026.html", "/news-iebs-graduates-2026.html", "/news.html", "/our-work.html", "/portals.html", "/privacy.html", "/reports.html", "/stories.html"]);
  const hosts=new Set(['idilemajemufoundation.com','www.idilemajemufoundation.com']);
  function publicPath(path){
    if(path==='/index.html') return '/';
    if(pages.has(path)) return path;
    return pages.has(path+'.html') ? path+'.html' : null;
  }
  const path=publicPath(location.pathname);
  if(location.protocol!=='https:' || !hosts.has(location.hostname) || !path) return;
  // Only fixed public campaign labels are permitted. Never copy an arbitrary query value.
  function campaign(){
    const q=new URLSearchParams(location.search);
    if(['utm_source','utm_medium','utm_campaign'].some(k=>q.getAll(k).length!==1))return {};
    const issue=q.get('utm_campaign');
    if(q.get('utm_source')!=='newsletter'||q.get('utm_medium')!=='email'||!/^newsletter_[0-9]{3}$/.test(issue))return {};
    return {campaign_source:'newsletter',campaign_medium:'email',campaign_name:issue};
  }
  const pageURL=location.origin+path;
  const legacy=new Set(['faculty_awards_view','portal_directory_view','news_release_view','newsletter_archive_view']);
  const entries=new Set(['/iebs','/apply','/awardees','/alumni','/track','/donate']);
  document.addEventListener('click',e=>{
    if(!loaded||choice!=='accept'||window[disabled]!==false||e.defaultPrevented)return;
    const a=e.target.closest('a[href]');
    if(!a)return;
    let url;try{url=new URL(a.href,location.href);}catch{return;}
    if(url.protocol!=='https:'||!hosts.has(url.hostname))return;
    const target=publicPath(url.pathname)||(entries.has(url.pathname)?url.pathname:null);
    if(!target)return;
    const kind=legacy.has(a.dataset.analytics)?a.dataset.analytics:'public_link_click';
    if(target===path&&kind==='public_link_click')return;
    gtag('event',kind,{page_location:pageURL,link_url:location.origin+target,
      link_position:a.closest('header')?'header':a.closest('footer')?'footer':'body'});
  });
  const disabled='ga-disable-'+id;
  let loaded=false, choice=null, previousFocus=null;
  window[disabled]=true;
  function read(){try{const v=JSON.parse(localStorage.getItem(key));return v&&['accept','decline'].includes(v.choice)&&Number.isFinite(v.time)&&Date.now()>=v.time&&Date.now()-v.time<lifetime?v.choice:null;}catch{return null;}}
  function save(v){try{localStorage.setItem(key,JSON.stringify({choice:v,time:Date.now()}));return read()===v;}catch{return false;}}
  function clearCookies(){for(const entry of document.cookie.split(';')){const name=entry.split('=')[0].trim();if(name==='_ga'||name==='_ga_L2VD6CF6XQ'){for(const domain of ['', '; Domain='+location.hostname,'; Domain=idilemajemufoundation.com'])document.cookie=name+'=; Max-Age=0; Path=/; Secure; SameSite=Lax'+domain;}}}
  function start(){if(choice!=='accept')return;if(loaded){window[disabled]=false;return;}loaded=true;window[disabled]=false;
    window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments);};
    const denied={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'};
    gtag('consent','default',denied);
    gtag('consent','update',{...denied,analytics_storage:'granted'});
    gtag('js',new Date());
    let ref='';try{const u=new URL(document.referrer);if(['https:','http:'].includes(u.protocol))ref=u.origin;}catch{}
    gtag('config',id,{...campaign(),send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_domain:'none',cookie_expires:15552000,cookie_update:false,page_location:pageURL,page_referrer:ref});
    gtag('event','page_view',{page_location:pageURL,page_referrer:ref,page_title:document.title});
    const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.append(s);
  }
  const panel=document.createElement('section');panel.className='imf-consent';panel.hidden=true;panel.setAttribute('aria-labelledby','imf-consent-title');
  panel.innerHTML='<div class="imf-consent-copy"><h2 id="imf-consent-title">Help us improve our website</h2><p>With your permission, we use optional Google Analytics cookies to understand visits and improve our website. You can decline without affecting access. <a href="privacy.html">Privacy and cookies</a>.</p><p class="imf-consent-status" aria-live="polite"></p></div><div class="imf-consent-actions"><button type="button" data-imf-choice="decline">Decline analytics</button><button type="button" data-imf-choice="accept">Accept analytics</button></div>';
  document.body.append(panel);
  const status=panel.querySelector('.imf-consent-status');
  function show(focus){status.textContent=choice?'Current choice: '+(choice==='accept'?'analytics accepted.':'analytics declined.') : '';panel.hidden=false;if(focus)panel.querySelector('button').focus();}
  function hide(){panel.hidden=true;if(previousFocus){previousFocus.focus();previousFocus=null;}}
  function decide(v){const persisted=save(v);choice=v;if(v==='decline'){window[disabled]=true;clearCookies();if(loaded){if(persisted)location.reload();else{status.textContent='Analytics disabled for this visit. Your browser did not save this preference.';return;}}}else start();hide();}
  panel.querySelectorAll('[data-imf-choice]').forEach(b=>b.addEventListener('click',()=>decide(b.dataset.imfChoice)));
  document.querySelectorAll('.imf-cookie-open').forEach(b=>{b.hidden=false;b.addEventListener('click',()=>{previousFocus=b;show(true);});});
  choice=read();if(choice==='accept')start();else if(choice==='decline')clearCookies();else {clearCookies();show(false);}
  addEventListener('storage',e=>{if(e.key===key||e.key===null){const now=read();if(now!==choice){window[disabled]=true;location.reload();}}});
  addEventListener('pageshow',e=>{if(e.persisted&&read()!==choice){window[disabled]=true;location.reload();}});
})();

/* V3.4: accessible navigation and countdown. No private data is sent. */
(()=>{const nav=document.querySelector('#main-nav');if(!nav)return;const groups=[...nav.querySelectorAll('.nav-group')];const desktop=matchMedia('(min-width:1121px) and (hover:hover)');function set(g,open){g.querySelector('.nav-expand').setAttribute('aria-expanded',String(open));g.querySelector('.nav-sub').hidden=!open;}function closeAll(except){groups.forEach(g=>{if(g!==except)set(g,false)});}groups.forEach(g=>{const b=g.querySelector('.nav-expand');b.addEventListener('click',()=>{const open=b.getAttribute('aria-expanded')!=='true';closeAll(g);set(g,open);});g.addEventListener('pointerenter',e=>{if(desktop.matches&&e.pointerType==='mouse'){closeAll(g);set(g,true)}});g.addEventListener('pointerleave',e=>{if(desktop.matches&&e.pointerType==='mouse'&&!g.contains(document.activeElement))set(g,false)});g.addEventListener('focusout',e=>{if(!g.contains(e.relatedTarget))set(g,false)});g.addEventListener('keydown',e=>{if(e.key==='Escape'&&b.getAttribute('aria-expanded')==='true'){e.preventDefault();e.stopPropagation();set(g,false);b.focus()}});});document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target))closeAll()});document.querySelector('.toggle')?.addEventListener('click',()=>closeAll());nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>closeAll()));})();
(()=>{const panels=[...document.querySelectorAll('[data-countdown]')];if(!panels.length)return;function tick(){for(const p of panels){const seconds=Math.max(0,Math.floor((Date.parse(p.dataset.countdown)-Date.now())/1000));const units={days:Math.floor(seconds/86400),hours:Math.floor(seconds/3600)%24,minutes:Math.floor(seconds/60)%60,seconds:seconds%60};for(const [k,v] of Object.entries(units))p.querySelector('[data-count="'+k+'"]').textContent=String(v).padStart(2,'0');if(!seconds){p.querySelector('.countdown-ended').hidden=false;}}}tick();setInterval(tick,1000);})();
