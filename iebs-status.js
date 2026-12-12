/* Only public edition availability is read; no credentials or applicant data. */
(()=>{'use strict';
const base="https://script.google.com/a/~/macros/s/AKfycbymZNMlwQTGDN-zTk3Fm-uFe7xsUEsmnxui54JrafdFcHUGfEoTLxl4_FEL3_UAg_hDQw/exec";
const status=document.getElementById('iebs-status'), rehearsal=document.getElementById('iebs-rehearsal-status'), button=document.getElementById('iebs-new'), note=document.getElementById('iebs-new-note');
if(!status||!rehearsal||!button||!note)return;
let target=null;
function unavailable(){target=null;button.disabled=true;button.textContent='Application status unavailable';status.textContent='Current application status is unavailable. Please check again later.';rehearsal.textContent='';note.textContent='Previous awardee access and tracking remain available independently of new intake.';}
function validItem(x,key){return x&&typeof x[key]==='string'&&x[key].trim()&&typeof x.closes==='string'&&x.closes.trim();}
function show(data){if(!data||data.unavailable||!Array.isArray(data.open)||!Array.isArray(data.rehearsal)||!data.open.every(x=>validItem(x,'session'))||!data.rehearsal.every(x=>validItem(x,'label')))return unavailable();
const stamp=Date.parse(data.at);if(!Number.isFinite(stamp)||Math.abs(Date.now()-stamp)>10*60*1000)return unavailable();
const formal=data.open,rehearsals=data.rehearsal;
status.textContent=formal.length?'Formal applications open: '+formal.map(x=>x.session+' (closes '+x.closes+')').join('; ')+'.':'The formal bursary competition is currently closed.';
rehearsal.textContent=rehearsals.length?'Public application rehearsal available. '+rehearsals.map(x=>'Closes '+x.closes).join('; ')+'. This is not an application for an actual bursary award.':'No public rehearsal is currently open.';
if(formal.length||rehearsals.length){target=base+'?view=new';button.disabled=false;button.textContent=formal.length?'Start application':'Start rehearsal application';note.textContent=formal.length?'Follow the instructions in the secure portal.':'Rehearsal applications do not qualify for a bursary award.';}else{target=null;button.disabled=true;button.textContent='Applications closed';note.textContent='Check the Foundation’s official announcements for the next call.';}}
button.addEventListener('click',()=>{if(target&&!button.disabled)location.assign(target);});
async function refresh(){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),8000);try{const r=await fetch(base+'?status=json&ts='+Date.now(),{credentials:'omit',signal:controller.signal});if(!r.ok)throw Error('status');show(await r.json());}catch(e){unavailable();}finally{clearTimeout(timer);}}
refresh();setInterval(refresh,120000);addEventListener('pageshow',e=>{if(e.persisted)refresh();});
})();
