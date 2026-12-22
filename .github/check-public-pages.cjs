// Run from the repository root before deployment. New HTML needs explicit classification.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(p,'utf8');
const code=read('site-v3.4.js');
const root='https://www.idilemajemufoundation.com';
const map=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>{
  assert(m[1].startsWith(root+'/'));return m[1].slice(root.length);
}).sort();
const excluded=['iebs-access.html','trustees.html','news-iebs-2026.html','institutional-management.html','iebs-embed-test.html','iebs-portal.html','alumni-portal.html','academy-portal.html','iebs-tracking.html','portal-access-test.html','iebs-management.html','iebs-start.html','iebs-awardee.html'];
for(const f of ['institutional-management.html','iebs-embed-test.html','iebs-portal.html','alumni-portal.html','academy-portal.html','iebs-tracking.html','portal-access-test.html','iebs-management.html','iebs-start.html','iebs-awardee.html']){
 assert(/<meta\b[^>]*\bname=["']robots["'][^>]*\bcontent=["']noindex|<meta\b[^>]*\bcontent=["']noindex[^>]*\bname=["']robots["']/i.test(read(f)),f+' must remain noindex');
}
const all=fs.readdirSync('.',{recursive:true}).filter(f=>/\.html?$/i.test(f)&&!f.startsWith('.git/'));
const published=all.filter(f=>!excluded.includes(f)).map(f=>f==='index.html'?'/':'/'+f).sort();
assert.deepEqual(map,published,'Check sitemap and classify new pages before release. Never list a private page.');
assert.deepEqual(JSON.parse(code.match(/const pages=new Set\((\[.*?\])\)/)[1]).sort(),map,'Update the approved public paths in site-v3.4.js');
for(const f of all){
 const s=read(f);
 assert(!/googletagmanager\.com|google-analytics\.com|\bgtag\s*\(/i.test(s),f+' bypasses shared analytics');
 if(excluded.includes(f))continue;
 assert.equal((s.match(/src=["']\/?site-v3\.4\.js["']/g)||[]).length,1,f);
 for(const part of ['privacy-v3.3.css','imf-cookie-open'])assert(s.includes(part),f+' needs '+part);
}
function simulate(path,search='',host='www.idilemajemufoundation.com',protocol='https:'){
 const events={},buttons={},scripts=[],panels=[];
 let value=null;
 const panel={setAttribute(){},querySelector(){return {}},querySelectorAll(){return ['accept','decline'].map(imfChoice=>({dataset:{imfChoice},addEventListener:(_,fn)=>buttons[imfChoice]=fn}))}};
 const location={origin:protocol+'//'+host,hostname:host,pathname:path,search,protocol,hash:'#private',reload(){}};
 location.href=location.origin+path+search+location.hash;
 const ctx={URL,URLSearchParams,location,addEventListener(){},localStorage:{getItem:()=>value,setItem:(k,v)=>value=v},
 document:{referrer:'https://example.org/secret?user=private',title:'Article',cookie:'',querySelector:()=>null,querySelectorAll:()=>[],
 createElement:t=>t==='section'?panel:{},body:{append:p=>panels.push(p)},head:{append:s=>scripts.push(s)},addEventListener:(n,f)=>events[n]=f}};
 ctx.window=ctx;
 vm.runInNewContext(code,ctx,{timeout:1000});
 const click=(href,analytics)=>events.click?.({target:{closest:()=>({href,dataset:{analytics},closest:()=>null})}});
 const hits=()=>Array.from(ctx.dataLayer||[],a=>[...a]).filter(a=>a[0]==='event');
 return {ctx,buttons,scripts,panels,click,hits};
}
for(const p of [...map,'/index.html',...map.filter(x=>x.endsWith('.html')).map(x=>x.slice(0,-5))]){
 const t=simulate(p,'?utm_source=newsletter&utm_medium=email&utm_campaign=newsletter_003&token=private');
 assert.equal(t.panels.length,1,p);t.click('/news.html');assert(!t.ctx.dataLayer);assert.equal(t.scripts.length,0);
 t.buttons.decline();assert.equal(t.scripts.length,0);assert(!t.ctx.dataLayer);
 t.buttons.accept();t.buttons.accept();assert.equal(t.scripts.length,1);assert.equal(t.hits().length,1);assert.equal(t.hits()[0][1],'page_view');
 const config=t.ctx.dataLayer.find(a=>a[0]==='config')[2];assert.equal(config.campaign_name,'newsletter_003');assert.equal(config.send_page_view,false);
 t.click('/alumni?token=private');assert.equal(t.hits()[1][2].link_url,root+'/alumni');
 t.click('/news-iebs-alumni-network.html#private','news_release_view');assert.equal(t.hits()[2][1],'news_release_view');
 for(const link of ['https://outside.example/','mailto:private@example.com','/unknown','/iebs-access.html'])t.click(link);
 assert.equal(t.hits().length,3);assert(!JSON.stringify(t.ctx.dataLayer).includes('private'));
 t.buttons.decline();t.click('/alumni');assert.equal(t.hits().length,3);
}
for(const p of [...excluded.map(f=>'/'+f),'/institutional-management','/iebs-embed-test','/iebs','/apply','/track','/alumni','/awardees','/admin','/missing.html']){
 const t=simulate(p);assert.equal(t.panels.length,0,p);assert.equal(t.scripts.length,0);
}
assert.equal(simulate('/','','example.org').panels.length,0);
assert.equal(simulate('/','','www.idilemajemufoundation.com','http:').panels.length,0);
for(const q of ['?utm_campaign=private','?utm_source=newsletter&utm_medium=email&utm_campaign=private','?utm_source=newsletter&utm_medium=email&utm_campaign=newsletter_003&utm_campaign=private']){
 const t=simulate('/',q);t.buttons.accept();assert(!JSON.stringify(t.ctx.dataLayer).includes('campaign_name'));
}
console.log('Passed public page, privacy, click and campaign checks for '+map.length+' pages.');
