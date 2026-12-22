// Portal link guard. Runs before every deployment; a failure stops the deployment.
// 1. Only approved PRODUCTION Apps Script deployments may appear on the public website.
// 2. No account-routing prefix "/a/~/": it fails ("Sorry, unable to open the file at present")
//    for visitors whose default Google account is a Foundation account.
// To change a deployment: update APPROVED below in the same commit, after the Chair approves.
const fs=require('node:fs');
const APPROVED={
 'AKfycbymZNMlwQTGDN-zTk3Fm-uFe7xsUEsmnxui54JrafdFcHUGfEoTLxl4_FEL3_UAg_hDQw':'IEBS Portal (production)',
 'AKfycbwm5t8l6lVpNNjaAREj4CoD5m8TEeOi9PaaenIZHeBVf18kpxM5FZEP2gQGHQ1zwnduHw':'IEBS Alumni Portal (production)',
 'AKfycbzgJ16x1OnRKAAzek0sb-OAit2GNMRVbHr59JSrud78BCZC3pqTAny4q8Q2RBu0ULpE':'Empowerment Academy Portal (production)',
 'AKfycbzWt-FMc922Uob2u5qmaAt2L0Jp680rHjj4U2CLRfrH_ZrsI1MUY_oCg-gJyhgmAdzb':'DDMS (staff only)',
 'AKfycbyWjxx-yDXGKoDQPQYeleAcAuDOWnzkGp5JcAjkqGoFZvrVOtDHHY5n2tJ1z5Cn1WNU':'Financial Management (staff only)'
};
const KNOWN_QA=['AKfycbzBwX1T2tJ91CYC-GzoD6_x5PSyLdGsNS-GnZGjPD8IwOjxmjdR5yho_-L8wC18f7f8'];
// Temporary proof-of-concept page; remove this exact-file exception when retired.
const isAllowedQa=(f,id)=>f==='portal-access-test.html'&&id===KNOWN_QA[0];
const files=fs.readdirSync('.',{recursive:true}).filter(f=>/\.(html?|js|cjs|json|xml|txt|css)$/i.test(f)&&!f.startsWith('.git/')&&!f.startsWith('.github/')&&!f.startsWith('node_modules/'));
const errors=[];let count=0;
for(const f of files){
 const s=fs.readFileSync(f,'utf8');
 if(/script\.google\.com\/a\/~\//.test(s))errors.push(f+': uses the "/a/~/" prefix; use https://script.google.com/macros/s/<ID>/exec');
 for(const id of KNOWN_QA)if(s.includes(id)&&!isAllowedQa(f,id))errors.push(f+': points to a QA deployment');
 for(const m of s.matchAll(/script\.google\.com\/(?:a\/macros\/[a-z0-9.-]+\/s|macros\/s)\/([A-Za-z0-9_-]{20,})\/(?:exec|dev)/g)){
  count++;
  if(m[0].endsWith('/dev'))errors.push(f+': links to a /dev (test) URL');
  if(!APPROVED[m[1]]&&!isAllowedQa(f,m[1]))errors.push(f+': unapproved Apps Script deployment '+m[1].slice(0,16)+'…');
 }
}
if(errors.length){console.error('Portal link guard FAILED:\n - '+errors.join('\n - '));process.exit(1);}
console.log('Portal link guard passed: '+count+' Apps Script links in '+files.length+' files, approved production deployments or the temporary exact-file QA exception, no "/a/~/" prefix.');
