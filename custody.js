'use strict';
function custodyConflict(jobs, records, stops) {
  const loaded=new Set(jobs.filter(j=>j.status==='Collected').map(j=>j.id));
  const exclusive=id=>!!records[id]?.exclusive;
  const conflict=()=>loaded.size>1&&[...loaded].some(exclusive);
  if(conflict())return true;
  for(const stop of stops){if(stop.kind==='pickup')loaded.add(stop.job);else if(stop.kind==='drop')loaded.delete(stop.job);if(conflict())return true}
  return false;
}
function custodyTransition(job,record,action,details,allJobs,records) {
  if(!job||!record)throw Error('Select an enrolled consignment.');
  if(action==='collect'){
    if(job.status!=='Confirmed'||record.events.length)throw Error('Confirm the job before recording collection.');
    if(!details.person.trim()||!details.condition.trim())throw Error('Enter sender acknowledgement and package condition.');
    if(record.service!=='Direct'&&!details.seal.trim())throw Error('Enter the numbered security seal.');
    const others=allJobs.filter(j=>j.id!==job.id&&j.status==='Collected');
    if(others.length&&(record.exclusive||others.some(j=>records[j.id]?.exclusive)))throw Error('Exclusive custody conflicts with another consignment already in the vehicle.');
    return 'Collected';
  }
  if(action==='deliver'){
    if(job.status!=='Collected'||record.events.at(-1)?.action!=='collect')throw Error('Record collection before delivery.');
    if(!details.person.trim()||!details.condition.trim())throw Error('Enter recipient acknowledgement and package condition.');
    if(record.service!=='Direct'&&(!details.verified||details.seal.trim()!==record.events[0].seal||details.sealCondition!=='Intact'))throw Error('Secure handover requires an authorised recipient and matching intact seal. Record an exception if anything is wrong.');
    if(!record.photos?.delivery)throw Error('Attach delivery photo evidence before release.');
    return 'Delivered';
  }
  throw Error('Unknown custody action.');
}
function initWayfarerCustody(){
  const escHTML=esc, $c=id=>document.getElementById(id);
  let selected='',watch=null,watchJob='',lastFix=null,lastWrite=0,busy=false;
  const records=()=>state.custody||{};
  const current=()=>state.jobs.find(j=>j.id===selected);
  const rec=()=>records()[selected];
  const stamp=()=>new Date().toISOString();
  const local=t=>new Date(t).toLocaleString('en-GB');
  const report=(message)=>{$c('custodyStatus').textContent=message};
  function persist(id,r,status){
    const next={...state,custody:{...records(),[id]:r},jobs:state.jobs.map(j=>j.id===id&&status?{...j,status}:j)};
    try{localStorage.setItem(key,JSON.stringify(next))}catch{throw Error('Could not save evidence. Browser storage may be full or unavailable. Export existing records before retrying.')}
    state=next;
  }
  function removeRecord(id){const next={...state,custody:{...records()}};delete next.custody[id];try{localStorage.setItem(key,JSON.stringify(next))}catch{throw Error('Could not save changes.')}state=next}
  const value=id=>$c(id).value.trim();
  function setText(id,v){$c(id).textContent=v}
  function positionText(p){return p?`${p.lat.toFixed(5)}, ${p.lng.toFixed(5)} · ±${Math.round(p.accuracy)} m · ${local(p.at)}`:'No recorded GPS fix'}
  function locationLink(p){return p?`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.lat+','+p.lng)}`:''}
  function validPhoto(p){return typeof p==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p)&&p.length<650000}
  function renderTracking(){
    const r=rec(),p=r?.points?.at(-1),active=watchJob===selected&&watch!==null;
    setText('trackingState',active?'Recording on this device':p?'Stopped · last recorded position':'Not recording');
    setText('trackingLatest',positionText(p));setText('trackingCount',`${r?.points?.length||0} saved samples (max 1,000 per consignment)`);
    $c('trackingStart').disabled=!r||current()?.status!=='Collected'||watch!==null;
    $c('trackingStop').disabled=watch===null;
    const link=$c('trackingMap');link.hidden=!p;if(p)link.href=locationLink(p);
    const mapInfo=$c('mapTrackingInfo');const tracked=watchJob?records()[watchJob]:null;const latest=tracked?.points?.at(-1)||p;
    if(mapInfo)mapInfo.textContent=latest?`Local tracking · ${positionText(latest)}${watch!==null?' · recording':''}`:'No local tracking position selected.';
    const ml=$c('mapTrackingLink');if(ml){ml.hidden=!latest;if(latest)ml.href=locationLink(latest)}
    const svg=$c('trackingPlot');svg.replaceChildren();
    const pts=(r?.points||[]).filter(p=>Number.isFinite(p.lat)&&Number.isFinite(p.lng));
    if(pts.length){const minX=Math.min(...pts.map(p=>p.lng)),maxX=Math.max(...pts.map(p=>p.lng)),minY=Math.min(...pts.map(p=>p.lat)),maxY=Math.max(...pts.map(p=>p.lat));const xs=p=>20+(maxX===minX?140:(p.lng-minX)/(maxX-minX)*280),ys=p=>20+(maxY===minY?65:(maxY-p.lat)/(maxY-minY)*130);
      const line=document.createElementNS('http://www.w3.org/2000/svg','polyline');line.setAttribute('points',pts.map(p=>`${xs(p)},${ys(p)}`).join(' '));line.setAttribute('fill','none');line.setAttribute('stroke','currentColor');line.setAttribute('stroke-width','2');svg.append(line);
      for(const p of [pts[0],pts.at(-1)]){const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');dot.setAttribute('cx',xs(p));dot.setAttribute('cy',ys(p));dot.setAttribute('r','5');dot.setAttribute('fill','currentColor');svg.append(dot)}
    }
  }
  function render(){
    const picker=$c('custodyJob'),list=state.jobs.slice().sort((a,b)=>b.date.localeCompare(a.date));
    if(!list.some(j=>j.id===selected))selected=list.find(j=>j.date===date)?.id||list[0]?.id||'';
    const option=document.createElement('option');option.value='';option.textContent='Select a consignment';picker.replaceChildren(option);
    for(const j of list){const o=document.createElement('option');o.value=j.id;o.textContent=`${j.date} · ${j.title} · ${j.status}`;picker.append(o)}picker.value=selected;
    const j=current(),r=rec();setText('custodyJobSummary',j?`${j.status} · ${j.title}`:'Add a consignment in Jobs first.');
    $c('custodySetup').hidden=!j||!!r||!['Confirmed','Prospective'].includes(j.status);
    $c('custodyWorkflow').hidden=!r;
    if(r){
      setText('custodySummary',`${r.service} · ${r.exclusive?'Exclusive vehicle use':'Shared vehicle permitted'} · ${j.status}`);
      setText('custodyAuthorised',`Authorised recipient: ${r.recipient} · Declared value: ${gb(r.declaredValue)} · Cover checked by driver (not independently verified)`);
      $c('custodyCollect').disabled=j.status!=='Confirmed'||r.events.length>0||busy;
      $c('custodyDeliver').disabled=j.status!=='Collected'||r.events.at(-1)?.action!=='collect'||busy;
      $c('custodyCancel').hidden=r.events.length>0;
      $c('custodyException').disabled=j.status!=='Collected'||busy;
      $c('deliveryPhoto').disabled=j.status!=='Collected'||busy;
      $c('photoUpload').disabled=j.status!=='Collected'||busy;
      $c('custodyReport').disabled=!r.events.length;
      const preview=$c('deliveryPreview');const photo=r.photos?.delivery;
      preview.hidden=!validPhoto(photo?.data);if(!preview.hidden){preview.src=photo.data;setText('photoInfo',`Saved ${local(photo.at)} · ${photo.width} × ${photo.height} · JPEG copy`)}else{preview.removeAttribute('src');setText('photoInfo','No delivery photo saved.')}
      const ledger=$c('custodyLedger');ledger.replaceChildren();
      const events=[...r.events,...(r.exceptions||[])].sort((a,b)=>a.at.localeCompare(b.at));
      for(const event of events){const node=document.createElement('article');node.className='item';const title=document.createElement('h3');title.textContent=({collect:'Collection recorded',deliver:'Verified handover recorded',exception:'Exception recorded'})[event.action]||event.action;const t=document.createElement('p');t.textContent=local(event.at);const p=document.createElement('p');p.textContent=[event.person,event.condition,event.seal?'Seal '+event.seal:'',event.sealCondition,event.verified?'Recipient verification recorded':'',event.note].filter(Boolean).join(' · ');const loc=document.createElement('small');loc.textContent=positionText(event.position);node.append(title,t,p,loc);ledger.append(node)}
      if(!events.length)ledger.textContent='No custody events recorded.';
    }
    renderTracking();
  }
  function select(id){selected=id;for(const id of ['custodyPerson','custodyCondition','custodySeal','custodyExceptionNote','custodyRecipient','custodyValue'])$c(id).value='';$c('custodyVerified').checked=false;$c('custodyCover').checked=false;$c('custodySealCondition').value='Intact';$c('deliveryPhoto').value='';report('');render()}
  function setup(){
    try{const j=current();if(!j||rec()||!['Confirmed','Prospective'].includes(j.status))throw Error('Choose an uncollected job.');
      const service=value('custodyService'),recipient=value('custodyRecipient'),raw=value('custodyValue'),declaredValue=Number(raw);
      if(!recipient||!raw||!Number.isFinite(declaredValue)||declaredValue<0||!$c('custodyCover').checked)throw Error('Enter the authorised recipient, declared value and confirm insurance/handling approval.');
      persist(j.id,{service,exclusive:service!=='Direct',recipient,declaredValue,createdAt:stamp(),events:[],exceptions:[],points:[],photos:{}});
      change();report('Custody workflow enabled. Confirm the job before collection.');
    }catch(e){report(e.message)}
  }
  function transition(action){
    try{const j=current(),r=rec(),details={person:value('custodyPerson'),condition:value('custodyCondition'),seal:value('custodySeal'),sealCondition:value('custodySealCondition'),verified:$c('custodyVerified').checked};
      const status=custodyTransition(j,r,action,details,state.jobs,records());
      if(action==='deliver'&&r.exceptions?.length&&!confirm('Exceptions exist. Release only if the customer has authorised resolution and all handover requirements are satisfied. Continue?'))return;
      const p=r.points?.at(-1);const position=p&&Date.now()-Date.parse(p.at)<120000?p:null;
      persist(j.id,{...r,events:[...r.events,{action,at:stamp(),...details,position}]},status);
      if(action==='deliver'&&watchJob===j.id)stopTracking('Tracking stopped at release.');
      for(const id of ['custodyPerson','custodyCondition','custodySeal'])$c(id).value='';$c('custodyVerified').checked=false;
      change();report(status==='Delivered'?'Delivery recorded. Download the custody report for your records.':'Collection recorded. Start GPS tracking when ready, while parked.');
    }catch(e){report(e.message)}
  }
  function exception(){
    try{const j=current(),r=rec(),note=value('custodyExceptionNote');if(!j||!r||j.status!=='Collected'||!note)throw Error('Enter the exception and action taken for a collected consignment.');
      persist(j.id,{...r,exceptions:[...r.exceptions,{action:'exception',at:stamp(),note}]});$c('custodyExceptionNote').value='';render();report('Exception recorded. Do not release until the customer authorises resolution.');
    }catch(e){report(e.message)}
  }
  async function photoUpload(){
    const j=current(),r=rec(),f=$c('deliveryPhoto').files[0];if(!j||!r||j.status!=='Collected'||!f)return report('Select a delivery image for a collected consignment.');
    if(r.photos?.delivery)return report('Delivery photo already recorded. Export the report; a saved evidence image cannot be replaced in this prototype.');
    if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>12*1024*1024)return report('Choose a JPEG, PNG or WebP image up to 12 MB.');
    busy=true;render();try{
      const url=URL.createObjectURL(f);let img=new Image();try{await new Promise((ok,no)=>{img.onload=ok;img.onerror=()=>no(Error('Image could not be opened.'));img.src=url});
        const scale=Math.min(1,1280/Math.max(img.naturalWidth,img.naturalHeight)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);let data=canvas.toDataURL('image/jpeg',.76);if(!validPhoto(data))data=canvas.toDataURL('image/jpeg',.48);if(!validPhoto(data))throw Error('Image is too large for local storage.');
        const latest=records()[j.id];if(!latest||latest.photos?.delivery||state.jobs.find(x=>x.id===j.id)?.status!=='Collected')throw Error('Consignment changed while processing the photo.');
        persist(j.id,{...latest,photos:{...latest.photos,delivery:{data,at:stamp(),width:canvas.width,height:canvas.height}}});$c('deliveryPhoto').value='';report('Delivery photo saved locally as a resized JPEG. Original file remains on your device.');
      }finally{URL.revokeObjectURL(url)}
    }catch(e){report(e.message)}finally{busy=false;render()}
  }
  function stopTracking(message='Tracking stopped.'){
    if(watch!==null)navigator.geolocation.clearWatch(watch);watch=null;watchJob='';lastFix=null;lastWrite=0;renderTracking();report(message)
  }
  function startTracking(){
    const j=current(),r=rec();if(!j||!r||j.status!=='Collected'||watch!==null)return;
    if(!window.isSecureContext||!navigator.geolocation)return report('GPS requires a supported browser on HTTPS or localhost.');
    if(!confirm('Record device location for this consignment while this app is open? Points are saved in local browser storage and included in backups/reports. Stop tracking when no longer needed.'))return;
    watchJob=j.id;lastWrite=0;
    watch=navigator.geolocation.watchPosition(pos=>{
      const id=watchJob,latest=records()[id];if(!id||!latest||state.jobs.find(j=>j.id===id)?.status!=='Collected')return stopTracking();
      const now=Date.now();if(now-lastWrite<30000)return;
      if(latest.points.length>=1000)return stopTracking('Sample limit reached. Export the record; tracking has stopped.');
      const p={at:new Date(pos.timestamp).toISOString(),lat:pos.coords.latitude,lng:pos.coords.longitude,accuracy:pos.coords.accuracy};
      try{persist(id,{...latest,points:[...latest.points,p]});lastWrite=now;lastFix=p;renderTracking();report('GPS sample saved locally. Keep the app open; background recording is not guaranteed.')}
      catch(e){stopTracking(e.message)}
    },err=>stopTracking('GPS unavailable: '+err.message),{enableHighAccuracy:true,maximumAge:10000,timeout:20000});
    renderTracking();report('Requesting location permission…')
  }
  function download(){
    const j=current(),r=rec();if(!j||!r)return;
    const reportData={format:'BlackLine Dispatch local custody report v1',generatedAt:stamp(),warning:'Driver-entered prototype record, not authenticated or independently verified. Device clock and GPS may be inaccurate. Includes confidential information; store securely.',consignment:{id:j.id,reference:j.title,date:j.date,status:j.status},custody:r};
    const b=new Blob([JSON.stringify(reportData,null,2)],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='blackline-dispatch-custody-'+j.id.replace(/[^a-zA-Z0-9_-]/g,'')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);report('Local report exported. Keep the file confidential.');
  }
  $c('custodyJob').onchange=e=>select(e.target.value);$c('custodyEnable').onclick=setup;$c('custodyCollect').onclick=()=>transition('collect');$c('custodyDeliver').onclick=()=>transition('deliver');$c('custodyException').onclick=exception;$c('photoUpload').onclick=photoUpload;$c('trackingStart').onclick=startTracking;$c('trackingStop').onclick=()=>stopTracking();$c('custodyReport').onclick=download;$c('custodyCancel').onclick=()=>{try{if(rec()?.events.length)return;if(confirm('Remove this unused custody setup?')){removeRecord(selected);change();report('Unused custody setup removed.')}}catch(e){report(e.message)}};
  window.addEventListener('pagehide',()=>{if(watch!==null)stopTracking()});
  window.WayfarerCustody={render,select,record:id=>records()[id],locked:id=>!!records()[id]?.events?.length,canPlan:()=>!custodyConflict([...state.jobs.filter(j=>j.status==='Collected'||j.date===date)],records(),allStops()),stop:()=>{if(watch!==null)stopTracking()}};
  render();
}
