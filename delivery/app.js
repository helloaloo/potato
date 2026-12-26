'use strict'
const $=id=>document.getElementById(id),app=$('app'),sheet=$('sheet'),asset='../assets/images/'
const icons={
 Home:'M3 10L12 3 21 10V21H15V14H9V21H3Z', Orders:'M3 7L12 2 21 7V17L12 22 3 17ZM3 7L12 12 21 7M12 12V22M7 5L16 10',
 Partners:'M15 8A4 4 0 1 1 7 8 4 4 0 1 1 15 8M3 21V19Q3 15 11 15T19 19V21M18 5Q24 8 18 11',
 History:'M3 11A9 9 0 1 1 4 17M3 4V11H9M12 7V12L16 14',
 Settings:'M3 6H9M13 6H21M3 18H13M17 18H21M3 12H5M9 12H21M13 6A2 2 0 1 1 9 6 2 2 0 1 1 13 6M9 12A2 2 0 1 1 5 12 2 2 0 1 1 9 12M17 18A2 2 0 1 1 13 18 2 2 0 1 1 17 18',
 plus:'M5 12H19M12 5V19',close:'M6 6L18 18M18 6L6 18',next:'M9 5L16 12 9 19',check:'M4 12L10 18 21 6',
 bell:'M5 10A7 7 0 0 1 19 10V14L21 18H3L5 14ZM10 21H14',refresh:'M21 11A9 9 0 1 0 19 18M21 4V11H14',
 cash:'M6 4H18M6 9H18M7 4Q19 4 14 11Q12 14 7 14L15 22',pin:'M12 22Q4 14 4 10A8 8 0 1 1 20 10Q20 14 12 22M15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10',
 phone:'M5 3H9L10 8 7 10Q9 15 14 17L16 14 21 15V19Q21 22 16 21Q4 18 3 7Q2 3 5 3Z'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.9"><path d="'+icons[k]+'"/></svg>'
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const btn=(a,t,i='',cl='',id='')=>`<button type="button" class="${cl}" data-act="${a}" data-id="${esc(id)}" aria-label="${esc(t||i)}">${i?icon(i):''}${t}</button>`
const brand=`<div class="brand"><img src="../icon-192.png" alt="" width="44"><div><span>Hello</span>Aloo<small>DELIVERY SYSTEM</small></div></div>`
const parcel='<div class="parcel" aria-hidden="true"><i></i><i></i><i></i></div>'
const art='<div class="art"><img src="'+asset+'HelloAloo-Navbar.webp" alt="HelloAloo mascot">'+parcel+'</div>'
let api,auth,account,S,busy=false,selected='',page='Home',historyRows=[],toastTimer,invite=new URLSearchParams(location.hash.slice(1)).get('invite'),pending=new URLSearchParams(location.hash.slice(1)).get('order'),delta=0,watch=null,lastGps=0,gpsText='',syncAt=0,installEvent,ctx
const errors={different:'Enter a different four-digit code.',cooldown:'Wait one minute before sending another code.',useReplacement:'Use Missing Code for this order.',migration:'The owner must run migrateDeliveryV3 in Apps Script.',missing:'This order or partner is no longer available.',denied:'Access denied. Use the invited Google account.',invite:'Invitation expired. Ask the owner to resend.',login:'Please sign in again.',disabled:'Run setupDelivery first.',conflict:'Another update arrived. Refresh and try again.',expired:'Offer expired. Refreshing orders.',invalid:'Invalid code',locked:'Too many attempts. Try after 5 minutes.',mail:'Invite saved. Email failed. Use Resend.',email:'Invalid or already registered email.',capacity:'Partner inactive or already at capacity.',handover:'Delivery in progress. Arrange a handover and reassign first.',cash:'Confirm cash collection first.',details:'Check name and 10-digit mobile number.',stage:'Check the order stage and code.',service:'Check connection and backend deployment. Refresh before retrying.'}
const dark=()=>document.documentElement.classList.toggle('dark',localStorage.haDark==='yes')
dark()
function toast(t){clearTimeout(toastTimer);$('toast').textContent=t;toastTimer=setTimeout(()=>$('toast').textContent='',4800)}
function hint(t){if(sheet.open&&$('hint'))$('hint').textContent=t;else toast(t)}
function login(t=''){
 app.innerHTML=`<div class="login"><article class="panel stack">${brand}${art}<h1>${invite?'Join the team':'Welcome back'}</h1><p>${invite?'Use the Google account that received your invitation.':'Sign in to manage HelloAloo deliveries in Shahpur.'}</p><button data-act="login" class="primary" ${api?'':'disabled'}>${api?'Continue with Google':'Connecting…'}</button><small>Owners and invited delivery partners only</small><p role="alert" class="error">${esc(t)}</p></article></div>`
}
let cursor=null,waiting=null,gpsTimer,gpsSeq=0
const audio=new Audio('./HelloAloo-Tone.mp3?v=100')
audio.preload='auto'
const custom=()=>localStorage.haOrderAlert!=='system'
function quiet(){audio.pause();audio.currentTime=0}
const heard=new Map()
async function ring(ref){
 if(!custom()||!S)return false
 if(ref&&Date.now()-(heard.get(ref)||0)<61000)return true
 quiet()
 try{
  await audio.play()
  if(ref)heard.set(ref,Date.now())
  return true
 }catch{toast('Tap Test sound in Settings to enable audio.');return false}
}
globalThis.addEventListener?.('storage',e=>{if(e.key==='haOrderAlert'){if(!custom())quiet();if(S&&page==='Settings')render()}})
function alertOptions(){
 return '<section class="panel stack alertOptions"><h3>'+icon('bell')+' Order alert sound</h3><div class="pair">'+['HelloAloo Order Alert','Default sound'].map((name,i)=>'<button data-act="alertMode" data-id="'+i+'" aria-pressed="'+(custom()===(i===0))+'">'+name+'</button>').join('')+'</div><small>'+ (custom()?'The full alert lasts 60 seconds. Tap Test sound once on this device. Keep this dashboard open for the HelloAloo tone. If Chrome suspends it, your phone controls the sound.':'Your browser and phone control notification sound. Enable notifications on this device.')+'</small>'+(custom()?'<div class="pair">'+btn('preview','Test sound','bell')+btn('stopTone','Stop sound')+'</div>'+'<details><summary>Use this sound on Android</summary><p>Download the tone. Long press a HelloAloo notification, open its notification settings and choose Sound. Select the downloaded MP3 if supported. This may affect other alerts on the same channel. To undo, select the default tone there.</p><a class="btn" href="./HelloAloo-Tone.mp3?v=100" download>Download HelloAloo tone</a></details>':'')+'</section>'
}
function partnerInfo(o){
 const person=S.team?.find(p=>p.uid===o.assignedPartnerUid)||S.ownerDuty?.find(p=>p.uid===o.assignedPartnerUid)
 if(!S.owner||!o.assignedPartnerUid||!['ACCEPTED','PICKED_UP','ON_ROUTE','DELIVERED'].includes(o.deliveryStatus))return ''
 return '<section class="panel stack"><small>Delivery partner</small><b>'+esc(person?.name||person?.email||assigned(o))+'</b>'+(person?.phone?'<a class="btn" href="tel:+91'+esc(person.phone)+'">'+icon('phone')+'+91 '+esc(person.phone)+'</a>':'<small>Phone unavailable</small>')+(o.deliveryStatus==='ON_ROUTE'?'<div id="location">'+positionInfo(o)+'</div>':'')+'</section>'
}
function positionInfo(o){
 const c=S.gps?.[o.assignedPartnerUid]
 return !c||Date.now()+delta-c.at>60000?'No recent GPS fix':map(c,true)+'<p>'+esc(c.movement||'Uncertain')+' · ±'+Math.round(c.accuracy)+' m · '+Math.max(0,Math.round((Date.now()+delta-c.at)/1000))+'s ago</p>'
}
async function boot(){
 app.innerHTML='<div class="login restore">'+brand+'<p role="status">Restoring session…</p></div>'
 try{
 const [core,a]=await Promise.all(['app','auth'].map(n=>import('https://www.gstatic.com/firebasejs/12.7.0/firebase-'+n+'.js')))
 api=a;auth=a.initializeAuth(core.initializeApp(HelloFirebase),{persistence:[a.indexedDBLocalPersistence,a.browserLocalPersistence,a.browserSessionPersistence],popupRedirectResolver:a.browserPopupRedirectResolver})
 a.onAuthStateChanged(auth,async u=>{
 account=u
 if(!u){localDevice='';quiet();historyRows=[];page='Home';S=null;sheet.close();stopGps();login();return}
 await send(invite?'join':'sync',invite?{invite}:{})
 })
 }catch{login('Google sign-in could not load. Check your internet and reload.')}
}
let backgroundRead,refreshQueued=false,retryAt=0,failures=0
function refreshSoon(){
 if(!S||!account)return
 if(busy){refreshQueued=true;return}
 send('sync',{},true)
}
async function send(op,data={},silent=false){
 if(!account)return false
 if(busy&&silent&&op!=='gps')return false
 if(busy&&waiting&&!silent)backgroundRead?.abort()
 if(busy&&waiting&&(!silent||op==='gps')){const active=account;await waiting;if(account!==active||busy)return false;return send(op,data,silent)}
 if(busy){if(!silent)toast('Saving your previous change. Please wait.');return false}
 let release
 if(silent||op==='history')waiting=new Promise(resolve=>release=resolve)
 busy=true
 const current=account
 const cancel=(silent&&op==='sync'||op==='history')?new AbortController():null
 backgroundRead=cancel
 if(!silent&&op!=='history'){document.body.setAttribute('aria-busy','true');document.querySelectorAll('button[data-act]:not(:disabled)').forEach(b=>{if(!['Home','Orders','Partners','Settings','History','order','close','stopTone'].includes(b.dataset.act)){b.dataset.pending='1';b.disabled=true}})}
 try{
 const token=await current.getIdToken()
 if(cancel?.signal.aborted)return false
 const timeout=AbortSignal.timeout(silent?14000:30000)
 if(cancel)timeout.addEventListener('abort',()=>cancel.abort('timeout'),{once:true})
 const res=await fetch(HELLOALOO_CONFIG.ordersUrl,{method:'POST',credentials:'omit',signal:cancel?.signal||timeout,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'delivery',auth:token,op,...data})})
 const r=await res.json()
 if(current!==account)return false
 if(!r.ok)throw Error(r.code)
 if(r.invitation){
  S=null;sheet.close();stopGps()
  app.innerHTML=`<div class="login"><article class="panel stack">${brand}<h1>Delivery invitation</h1><p>HelloAloo invited ${esc(r.email)} to deliver orders in Shahpur. Accepting makes you active for new offers.</p>${btn('acceptInvite','Accept invitation','check','primary',r.invitation)}${btn('switchAccount','Use another account')}</article></div>`
  return true
 }
 if(op==='setOrdering'){
  S.ordering=r.ordering;delta=r.now-Date.now();render();toast(r.ordering.open?'Ordering enabled':'Ordering closed');return true
 }
 if(op==='join'||op==='acceptInvite'){invite=null;history.replaceState(null,'',location.pathname)}
 failures=0;retryAt=0
 const prev=S;S=r;syncAt=Date.now();delta=r.now-syncAt
 if(!r.owner&&(!prev||prev.deviceHash!==r.deviceHash))setTimeout(checkDevice,0)
 if(prev&&document.hasFocus())for(const t of r.orders)if(!prev.orders.some(x=>x.ref===t.ref))ring(t.ref)
 if(op==='history'){cursor=r.cursor;historyRows=data.cursor?[...historyRows,...r.history.filter(t=>!historyRows.some(x=>x.ref===t.ref))]:r.history}
 else if(op==='deleteOrder')historyRows=historyRows.filter(t=>t.ref!==data.ref)
 else if(op==='verify'&&!r.problem)historyRows=historyRows.filter(t=>t.ref!==data.ref)
 if(op!=='history'&&prev)historyRows=historyRows.filter(t=>!prev.orders.some(o=>o.ref===t.ref)||r.orders.some(o=>o.ref===t.ref))
 historyRows=historyRows.map(t=>r.orders.find(o=>o.ref===t.ref)||t)
 track()
 if(!silent||!prev||JSON.stringify([prev.orders,prev.team,page==='Partners'&&prev.gps,prev.active,prev.ownerDuty,prev.ordering,prev.paired,page==='Settings'&&prev.logs])!==JSON.stringify([r.orders,r.team,page==='Partners'&&r.gps,r.active,r.ownerDuty,r.ordering,r.paired,page==='Settings'&&r.logs]))render()
 if(pending){
 const id=pending;pending='';history.replaceState(null,'',location.pathname)
 if(S.owner&&!S.orders.some(o=>o.ref===id)&&op!=='history'){pending=id;page='History';setTimeout(()=>send('history'),50)}
 else openOrder(id)
 }
 if(r.problem){bad(r.problem);return false}
 if(op==='verify'){success(data.recovery);return true}
 if(selected&&sheet.open){
 const item=S.orders.find(t=>t.ref===selected),old=prev?.orders.find(t=>t.ref===selected)
 if(!item){if(old||!historyRows.some(t=>t.ref===selected)){sheet.close();toast('Order is no longer active.')}}
 else if((!silent&&op!=='editPin')||item.codeFeePaid!==old?.codeFeePaid||item.code!==old?.code||item.helpRequestedAt!==old?.helpRequestedAt||item.deliveryStatus!==old?.deliveryStatus||item.assignedPartnerUid!==old?.assignedPartnerUid)openOrder(selected)
 else if($('location'))$('location').innerHTML=positionInfo(item)
 }
 return true
 }catch(e){
 if(current!==account||cancel?.signal.aborted&&cancel.signal.reason!=='timeout')return false
 if(silent&&op==='sync'&&S&&!['disabled','denied','login'].includes(e.message)){
  retryAt=Date.now()+Math.min(30000,2000*2**Math.min(4,failures++));clock();return false
 }
 const msg=errors[e.message]||errors.service
 if(!S||['login','disabled'].includes(e.message)||(e.message==='denied'&&op==='sync')){
 historyRows=[];page='Home';
 S=null;sheet.close();stopGps()
 if(!['denied','login','invite','disabled','migration'].includes(e.message)&&account){app.innerHTML='<div class="login"><div class="panel stack">'+brand+'<p>Unable to sync. Your account is still signed in.</p>'+btn('retrySync','Reconnect','refresh')+'</div></div>'}
 else login(msg)
 }else if(['locked','invalid'].includes(e.message))bad(e.message)
 else{hint(msg);if(['expired','conflict'].includes(e.message))setTimeout(()=>send('sync'),300)}
 return false
 }finally{busy=false;waiting=null;release?.();document.body.removeAttribute('aria-busy');backgroundRead=null;document.querySelectorAll('button[data-pending]').forEach(b=>{delete b.dataset.pending;b.disabled=false})
 if(refreshQueued){refreshQueued=false;setTimeout(refreshSoon,80)}}
}
const labels={OFFERED:'Offered',ACCEPTED:'Accepted',WAITING:'Waiting',PICKED_UP:'Picked up',ON_ROUTE:'On route',DELIVERED:'Delivered',CANCELLED:'Cancelled'}
const pill=o=>`<span class="pill ${['OFFERED','WAITING'].includes(o.deliveryStatus)?'amber':''}">${labels[o.deliveryStatus]||esc(o.status)}${o.deliveryStatus==='OFFERED'?' <span data-until="'+o.expiresAt+'"></span>':''}</span>`
const assigned=o=>S.owner&&o.assignedPartnerUid===S.uid?'You':S.team?.find(p=>p.uid&&p.uid===o.assignedPartnerUid)?.name||o.assignedOwner||'Unassigned'
const date=t=>new Date(t).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})
const pic=o=>asset+({Baby:'baby',Red:'red'}[o.product?.split(' ')[0]]||'normal')+'-aloo.webp'
function rows(list){
 return list.length?list.map(o=>`<button class="order" data-act="order" data-id="${esc(o.ref)}"><img src="${pic(o)}" alt=""><div class="grow"><b>${esc(o.product)} · ${o.grams/1000} kg</b><small>#${esc(o.ref.slice(-6))} · ${date(o.at)}</small><p>${esc(S.owner?assigned(o):o.name||'New delivery')}</p></div><div class="right">${pill(o)}<p>₹${o.total} · ${o.method==='cod'?'COD':'Prepaid'}</p></div>${icon('next')}</button>`).join(''):'<div class="panel empty"><img src="../icon-192.png" alt=""><h3>No orders here yet</h3><p>New deliveries will appear here.</p></div>'
}
const stats=items=>'<div class="stats">'+items.map(([i,n,t])=>`<div class="panel"><div class="tile">${icon(i)}</div><div><small>${t}</small><b>${n}</b></div></div>`).join('')+'</div>'
const duty=()=>`<button type="button" data-act="duty" role="switch" aria-label="Delivery availability" aria-checked="${!!S.active}" class="toggle ${S.active?'on':''}"><i></i>${S.active?'Active':'Inactive'}</button>`
function recoverySection(o){
 if(!S.owner)return o.codeFeePaid?'<small>Replacement issued. Verify the new code.</small>':''
 const live=S.orders.some(x=>x.ref===o.ref)
 return '<section class="panel stack feeBox"><small>Secret delivery code · Owner only</small><strong style="font-size:1.7rem;letter-spacing:.25em">'+esc(o.code||'—')+'</strong>'+
 (o.codeFeePaid?'<b>Replacement issued · ₹5 verified</b>':'')+
 (live?(o.helpRequestedAt?'<b>Customer requested help · '+date(o.helpRequestedAt)+'</b>':'')+btn('replacePin','Missing Code','check','primary')+
 '<div class="pair">'+btn('copyFeeId','Copy order ID')+btn('copyRecovery','Copy help link')+'</div>':'')+'</section>'
}
function home(){
 const l=S.orders,n=l.filter(o=>o.deliveryStatus==='ON_ROUTE').length,a=S.team?.filter(p=>p.active).length
 return `<div class="hero"><div><span class="eyebrow">Shahpur · Ahmedabad</span><h1>${S.owner?'Delivery overview':S.active?'Ready to deliver':'You’re inactive'}</h1><p>${S.owner?(l.filter(o=>!o.assignedPartnerUid).length+' waiting for a partner'):(S.active?'New offers expire in 60 seconds.':'New offers are paused.')}</p>${S.owner?'<div class="row wrap">'+duty()+btn('invite','Add partner','plus','sun')+'</div>':duty()}</div><img src="${asset}HelloAloo-Navbar.webp" alt="">${parcel}</div>
 ${S.owner?'<div class="duty-note"><b>My deliveries · '+l.filter(t=>t.assignedPartnerUid===S.uid).length+'</b><span>'+(S.active?'Random offers on · 60s to accept':'Random offers off · Owner alerts on')+'</span></div>':''}
 ${stats([['Orders',l.length,S.owner?'Open orders':'My orders'],['pin',n,'On route'],S.owner?['Partners',a,'Active team']:['cash','₹'+l.reduce((n,o)=>n+(o.method==='cod'?o.total:0),0),'COD due']])}
 ${alertPanel()}
 ${S.owner&&l.some(o=>o.helpRequestedAt||o.status==='Missing Code')?'<section class="panel stack feeBox"><h3>Missing code requests</h3>'+l.filter(o=>o.helpRequestedAt||o.status==='Missing Code').map(o=>btn('order','#'+esc(o.ref.slice(-6))+' · Review','next','',o.ref)).join('')+'</section>':''}
 <div class="spread space"><h2>Live orders</h2>${btn('Orders','View all','next','plain')}</div><div class="stack">${rows(l.slice(0,6))}</div>`
}
function team(){
 return `<div class="spread wrap space"><h2>Delivery partners</h2>${btn('invite','Add partner','plus','primary')}</div><div class="stack">${S.team.map(p=>{
 const pos=p.uid&&S.gps[p.uid]&&Date.now()+delta-S.gps[p.uid].at<=60000&&S.gps[p.uid],num=S.orders.filter(o=>p.uid&&o.assignedPartnerUid===p.uid).length
 return `<div class="panel stack"><div class="row"><div class="avatar">${esc(p.name[0])}</div><div class="grow"><h3>${esc(p.name)}</h3><small>${esc(p.email)} · +91 ${esc(p.phone)}</small></div><span class="pill">${p.state==='Joined'?p.active?'Active':'Inactive':p.state}</span></div><p>${num}/3 orders · Alerts ${p.paired?'on':'off'}</p>${pos?map(pos,true):''}<div class="row wrap">${p.state==='Joined'?btn('partnerDuty',p.active?'Make inactive':'Make active','','primary',p.id):''}${['edit',p.state==='Invited'?'resend':p.state==='Joined'?'suspend':'resume','remove'].map(k=>btn(k,k[0].toUpperCase()+k.slice(1),'',k==='remove'?'danger':'',p.id)).join('')}</div></div>`
 }).join('')||'<p>Invite your first partner to begin.</p>'}</div>`
}
function map(c,partner=false){return `<a class="btn" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(c.address||[c.lat,c.lon].join(","))}">${icon('pin')}${partner?'Partner GPS · '+date(c.at):'Open Maps'}</a>`}
function hoursCard(){
 const h=S.ordering
 if(!S.owner||!h)return ''
 const next=new Date(h.next).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit',hour12:true})
 return `<section class="panel stack orderHours"><div class="spread wrap"><h3>Ordering timing</h3><b class="${h.open?'isOpen':'isClosed'}">${h.open?'Open':'Closed'}</b></div><p>Daily · 11:00 AM – 9:00 PM IST</p><small>${h.manual?'Manual setting until '+next+' IST.':'Automatic schedule.'} ${h.open?'Close ordering to pause new orders.':'Enable ordering to start taking orders.'} Existing orders stay active.</small>${btn('setOrdering',h.open?'Close ordering':'Enable ordering','',h.open?'danger':'primary')}<small>Schedule resumes at ${next} IST after a manual change.</small></section>`
}
function settings(){
 const lang='<label>Dashboard language<select id="lang">'+['English','Hinglish','हिन्दी','ગુજરાતી'].map((x,i)=>'<option value="'+i+'" '+(Number(localStorage.haDeliveryLang||0)===i?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'
 return `<div class="stack"><h2>Settings</h2>${hoursCard()}${alertPanel()}${alertOptions()}<div class="panel stack"><h3>${S.owner?'Owner':'Delivery partner'}</h3><p>${esc(S.email)}</p>${S.owner?duty():duty()+(S.paired?btn('unpair','Disconnect alerts'):'')}${lang}${btn('theme','Switch theme')}${btn('sound','Feedback sounds · '+(localStorage.haMute==='yes'?'Off':'On'))}${globalThis.matchMedia?.('(display-mode: standalone)').matches?'':btn('install','Install delivery app')}${btn('logout','Sign out','','danger')}</div>${S.owner?'<h3>Recent activity</h3>'+S.logs.slice(0,20).map(l=>'<div class="panel"><b>'+esc(l.action)+' · '+esc(l.target)+'</b><p>'+esc(l.by)+' · '+date(l.at)+'</p></div>').join('')+(S.logs.length?btn('clearActivity','Clear activity ('+S.logs.length+')','','danger',S.logs[0].id):'<p>No recent activity.</p>'):''}</div>`
}
function render(){
 if(!S)return
 const focused=document.activeElement?.id==='filter',caret=$('filter')?.selectionStart
 const pages=['Home','Orders',...(S.owner?['Partners']:[]),'History','Settings']
 const list=page==='History'?historyRows:S.orders
 const filter=$('filter')?.value||''
 app.innerHTML=`<aside>${brand}<nav>${pages.map(k=>btn(k,k,k,page===k?'sel':'')).join('')}</nav><div class="foot" style="margin-top:auto"><b>${S.owner?'Owner':'Delivery partner'}</b><br><small>Shahpur, Ahmedabad</small></div></aside>
 <main><header class="spread"><div class="desktop"><span class="eyebrow">HelloAloo / ${page}</span><h2>${S.owner?'Owner dashboard':'Partner dashboard'}</h2></div>${brand}<div class="row">${btn('refresh','','refresh','round')}${btn('Settings',esc(S.email[0].toUpperCase()),'','avatar')}</div></header>
 ${page==='Home'?home():page==='Settings'?settings():page==='Partners'?team():`<div class="stack"><h2>${page}</h2>${page==='History'?'<small>Recent history · Totals for loaded orders</small>'+stats([['check',list.filter(o=>o.status==='RECEIVED').length,'Delivered'],['cash','₹'+list.reduce((n,o)=>n+(o.status==='RECEIVED'&&o.method==='cod'?o.total:0),0),'COD taken'],['Orders',list.reduce((n,o)=>n+(o.status==='RECEIVED'?o.grams/1000:0),0),'Kg delivered']]):''}<input id="filter" type="search" placeholder="Search orders" value="${esc(filter)}"><div id="rows" class="stack">${rows(list)}</div>${page==='History'&&cursor?btn('more','Load earlier orders'):''}</div>`}
 <p class="space"><small id="sync"></small> <small id="gps"></small></p></main>`
 translate(app)
 if($('lang'))$('lang').onchange=e=>{localStorage.haDeliveryLang=e.target.value;render()}
 if($('filter')){$('filter').oninput=()=>{$('rows').innerHTML=rows(list.filter(t=>Object.values(t).join(' ').toLowerCase().includes($('filter').value.toLowerCase())))};if(filter)$('filter').oninput();if(focused){$('filter').focus({preventScroll:true});$('filter').setSelectionRange(caret,caret)}}
 clock()
}
function modal(title,html){
 sheet.innerHTML=`<div class="stack"><div class="spread"><h2>${title}</h2>${btn('close','','close','round')}</div>${html}<div class="error" role="alert" id="hint"></div></div>`
 sheet.classList.remove('pulse');if(!sheet.open)sheet.showModal()
 translate(sheet);sheet.scrollTop=0;clock()
}
sheet.onclose=()=>{selected='';sheet.innerHTML=''}
function partnerForm(p){
 selected=''
 modal(p?'Edit partner':'Invite delivery partner',`<form id="partner" class="stack"><label>Full name<input required name="name" minlength="2" maxlength="55" value="${esc(p?.name)}"></label><label>Phone · +91<input required type="tel" name="phone" pattern="[6-9][0-9]{9}" maxlength="10" value="${esc(p?.phone)}"></label><label>Google email<input type="email" name="email" required value="${esc(p?.email)}" ${p?'disabled':''}></label><small>${p?'For a different email, remove and invite again.':'Invitation expires in 24 hours.'}</small><button class="primary">${p?'Save changes':'Send invitation'}</button></form>`)
 $('partner').onsubmit=async e=>{e.preventDefault();if(await send(p?'edit':'invite',{...Object.fromEntries(new FormData(e.target)),id:p?.id})){sheet.close();toast(p?'Partner updated':'Invitation sent')}}
}
function openOrder(id){
 const o=S.orders.find(t=>t.ref===id)||historyRows.find(t=>t.ref===id)
 if(!o){toast('Order unavailable or reassigned.');return}
 selected=id
 const mine=o.assignedPartnerUid===S.uid,live=S.orders.includes(o),stage=o.deliveryStatus,cod=o.method==='cod',pos=S.gps?.[o.assignedPartnerUid]
 let actions=''
 if(live&&mine){
 if(stage==='OFFERED')actions=btn('accept','Accept delivery','check','primary')+btn('decline','Decline','','danger')
 if(stage==='ACCEPTED')actions=btn('pickup','Mark as picked up','Orders','primary')
 if(stage==='PICKED_UP')actions='<small>While delivering, your current location will be shared with the owners. Keep this screen open for updates.</small>'+btn('start','Start delivery','pin','primary')
 if(stage==='ON_ROUTE')actions=`<p id="gpsSheet">${esc(gpsText)}</p><form id="verify" class="stack">${cod?'<label class="row"><input type="checkbox" name="cash" required> Cash collected · ₹'+o.total+'</label>':''}${o.status==='Missing Code'?'<strong>Awaiting replacement code</strong>':'<label>'+(o.codeFeePaid?'Enter new delivery code':'Enter secret code')+'<input name="pin" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required autocomplete="off" placeholder="0000"></label><button class="primary">Verify &amp; complete delivery</button>'}</form>`
 }
 modal('Order #'+esc(id.slice(-6)),`<div class="spread">${pill(o)}<small>${date(o.at)}</small></div><div class="row"><img width="70" src="${pic(o)}" alt=""><div><h3>${esc(o.product)} · ${o.grams/1000} kg</h3><p>₹${o.sub} + ₹${o.fee} delivery</p></div></div><div class="panel"><b>${cod?(o.paymentStatus==='PAID'?'Cash collected':'Collect cash'):'Already paid'} · ₹${o.total}</b></div>
 ${o.name?`<h3>${esc(o.name)}</h3><p>${esc(o.address)}</p><div class="row wrap"><a class="btn" href="tel:${esc(o.phone)}">${icon('phone')}${esc(o.phone)}</a>${o.address||o.coords?map(o.address?{address:o.address}:o.coords):''}${o.address&&o.coords?map(o.coords).replace('Open Maps',o.coords.source==='pin'?'Customer pin':'Device pin'):''}</div>`:''}
 ${partnerInfo(o)}
 ${recoverySection(o)}
 ${S.owner?'<div class="pair">'+btn('editPin','Edit code')+btn('deleteOrder','Delete order','','danger')+'</div><div id="manageOrder"></div>':''}
 ${actions}
 ${live&&S.owner?`<hr>
 ${!mine?btn('self','Deliver myself','Orders'):''}
 <select id="target" aria-label="Choose partner"><option value="">Select active partner</option>${S.team.filter(p=>p.active&&p.uid!==o.assignedPartnerUid).map(p=>'<option value="'+esc(p.uid)+'">'+esc(p.name)+'</option>').join('')}</select>${btn('assign','Assign partner')}${btn('cancel','Cancel order','','danger')}`:''}<small>${esc(o.ref)}</small>`)
 if($('verify'))$('verify').onsubmit=e=>{e.preventDefault();unlockSound();send('verify',{ref:id,pin:e.target.elements.pin?.value,cash:!!e.target.elements.cash?.checked})}
}
function unlockSound(){try{ctx??=new AudioContext();ctx.resume()}catch{}}
function tone(good){
 if(!ctx||localStorage.haMute==='yes')return
 ;(good?[523,659,784]:[260,155]).forEach((f,i)=>{
 const osc=ctx.createOscillator(),gain=ctx.createGain(),at=ctx.currentTime+i*.12
 osc.frequency.value=f;gain.gain.setValueAtTime(.09,at);gain.gain.exponentialRampToValueAtTime(.001,at+.23)
 osc.connect(gain).connect(ctx.destination);osc.start(at);osc.stop(at+.24)
 })
}
function bad(k){hint(errors[k]);tone(false);sheet.classList.remove('pulse');void sheet.offsetWidth;sheet.classList.add('pulse');const f=$('verify')?.elements.pin;if(f){f.value='';f.focus()}}
function success(fee){tone(true);selected='';modal('Delivery complete','<div class="success empty"><div class="tile">'+icon('check')+'</div><h2>'+(fee?'Handover verified':'Code verified')+'</h2><p>Order received successfully.</p></div>'+btn('close','Done','','primary'))}
function stopGps(){gpsSeq++;clearInterval(gpsTimer);if(watch!==null)navigator.geolocation?.clearWatch(watch);watch=null;gpsText='';lastGps=0}
function track(){
 if(!S.orders.some(o=>o.assignedPartnerUid===S.uid&&o.deliveryStatus==='ON_ROUTE'))return stopGps()
 if(watch!==null)return
 if(!navigator.geolocation){gpsText='GPS unavailable';return}
 gpsText='Locating…'
 const seq=++gpsSeq,opts={enableHighAccuracy:true,maximumAge:5000,timeout:16000}
 const update=p=>{
  if(seq!==gpsSeq||!S||watch===null||Date.now()-lastGps<10000||Date.now()-p.timestamp>30000)return
  lastGps=Date.now()
  send('gps',{lat:p.coords.latitude,lon:p.coords.longitude,accuracy:p.coords.accuracy},true).then(ok=>{
   if(seq!==gpsSeq)return
   if(!ok)lastGps=0
   gpsText=ok?'GPS shared · '+date(lastGps):'GPS update failed'
  })
 }
 const fail=e=>{
  if(seq!==gpsSeq)return
  gpsText='GPS unavailable. Check location permission.'
  if(e.code===1){clearInterval(gpsTimer);send('gps',{off:true},true)}
 }
 watch=navigator.geolocation.watchPosition(update,fail,opts)
 gpsTimer=setInterval(()=>{if(!document.hidden&&!busy&&Date.now()-lastGps>=15000)navigator.geolocation.getCurrentPosition(update,fail,opts)},18000)
}
let localDevice='',checkingDevice=false
const deviceKey=()=> 'ha.notification.'+S.uid
function alertPanel(){
 if(S.owner)return '<section class="panel stack"><h3>Owner alerts</h3><small>Missing code and order alerts go to connected phones even when delivery duty is off. '+(S.smsReady?'SMS gateway configured.':'Automatic SMS not connected. Use Send SMS or WhatsApp after replacing a code.')+'</small><a class="btn" href="../alerts/">Manage owner alerts</a></section>'
 const connected=S.paired&&localDevice===S.deviceHash&&!!localDevice&&globalThis.Notification?.permission==='granted'
 return '<section class="panel stack"><h3>'+icon('bell')+' Order notifications</h3><b>'+(connected?'This phone is connected':S.paired?'Check this phone’s connection':'Connect this phone')+'</b><small>'+(S.active?'Active stays on when you close the app.':'Turn on Active to receive offers.')+' Allow notifications and stay signed in. Signing out pauses offers.</small>'+(!connected?btn('device','Enable notifications','bell','primary'):'')+'</section>'
}
async function checkDevice(){
 if(!S||S.owner||!S.paired||globalThis.Notification?.permission!=='granted')return
 await device(true)
}
async function device(renew=false){
 if(checkingDevice||!S||S.owner)return
 const uid=S.uid,previous=S.deviceHash
 checkingDevice=true
 try{
 if(!('Notification' in window)||!S.key||await Notification.requestPermission()!=='granted')throw Error()
 const m=await import('https://www.gstatic.com/firebasejs/12.7.0/firebase-messaging.js')
 const r=await navigator.serviceWorker.ready
 if(!r.scope.endsWith('/delivery/'))throw Error()
 const token=await m.getToken(m.getMessaging(),{vapidKey:S.key,serviceWorkerRegistration:r})
 if(!token||S?.uid!==uid)return
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))
 const fingerprint=Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('')
 if(S?.uid!==uid||S.deviceHash!==previous)return
 if(renew&&fingerprint!==previous&&localStorage.getItem(deviceKey())!==previous)return
 if(fingerprint!==previous&&!await send('device',{token,renew,previous}))return
 if(S?.uid!==uid)return
 localDevice=fingerprint;localStorage.setItem(deviceKey(),fingerprint)
 if(!renew)toast('Phone connected')
 render()
 }catch{if(!renew)toast('Allow notifications in Chrome and reconnect this phone.')}finally{checkingDevice=false}
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-act]');if(!b)return
 const {act:k,id}=b.dataset
 if(k==='close'){sheet.close();return}
 if(k==='acceptInvite'&&account)return send('acceptInvite',{id})
 if(k==='switchAccount')return api.signOut(auth)
 if(k==='setOrdering'&&S?.owner&&S.ordering){
  if(Date.now()+delta>=S.ordering.next)return send('sync')
  return send(k,{open:!S.ordering.open,next:S.ordering.next})
 }
 if(k==='retrySync')return send(invite?'join':'sync',{invite})
 if(k==='login'){
 try{const p=new api.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});await api.signInWithPopup(auth,p);if(account&&!S&&!busy)await send(invite?'join':'sync',{invite})}catch(err){login(err.code||'Sign-in failed')};return
 }
 if(!S)return
 if(['Home','Orders','Partners','History','Settings'].includes(k)){
 page=k;window.scrollTo(0,0);render();if(k==='History'){if($('sync'))$('sync').textContent='Refreshing history…';send('history')};return
 }
 if(k==='clearActivity'&&S.owner){
  if(confirm('Clear all '+S.logs.length+' recent activity entries from Firestore, including older entries not shown? Orders and partners stay unchanged. This cannot be undone.')&&await send(k,{latest:id,confirm:'clear'}))toast('Activity cleared')
  return
 }
 if((k==='replacePin'||(k==='editPin'&&S.orders.some(t=>t.ref===selected&&t.status==='Missing Code')))&&S.owner){
  const ref=selected,o=S.orders.find(x=>x.ref===ref)
  if(!o)return
  const box=document.createElement('dialog')
  box.className='missingPrompt'
  box.innerHTML='<form class="stack"><h2>Missing Code · #'+esc(ref.slice(-6))+'</h2><label>Enter new code<input required name="pin" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" placeholder="4 digits"></label><label class="row"><input required type="checkbox"> I verified the customer and the ₹5 credit in Paytm.</label><small>This replaces the old code. Any COD balance is still due.</small><div class="error" role="alert"></div><div class="choices"><button type="button">Cancel</button><button class="primary">Save code</button></div></form>'
  document.body.append(box);box.onclose=()=>box.remove()
  const form=box.querySelector('form'),save=form.querySelector('.primary'),error=form.querySelector('.error')
  form.querySelector('button').onclick=()=>box.close()
  form.onsubmit=async e=>{
   e.preventDefault()
   const pin=form.elements.pin.value
   if(pin===o.code){error.textContent=errors.different;return}
   if(save.disabled||selected!==ref)return
   save.disabled=true;save.textContent='Saving…'
   const ok=await send('replacePin',{ref,pin,previous:o.code,confirmed:true})
   if(!ok){save.disabled=false;save.textContent='Save code';error.textContent=$('hint')?.textContent||'Refresh and check the code before retrying.';return}
   box.close()
   if(selected!==ref||!sheet.open)return
   const area=$('manageOrder'),phone=String(o.phone).replace(/\D/g,'')
   const msg=encodeURIComponent('HelloAloo #'+ref.slice(-6)+' - Your missing code problem was fixed. Your new delivery code is '+pin+'. Share it only at handover.')
   area.innerHTML='<div class="panel stack" role="status"><b>New code saved</b><p>'+(S.smsQueued?'SMS queued. Confirm receipt before handover.':'Automatic SMS unavailable. Send the new code to the saved number.')+'</p><a class="btn" href="sms:+'+phone+'?body='+msg+'">Send SMS</a><a class="btn" target="_blank" rel="noreferrer" href="https://wa.me/'+phone+'?text='+msg+'">Send via WhatsApp</a></div>'
   area.scrollIntoView({block:'center'})
  }
  box.showModal()
  return
 }
 if(k==='copyFeeId'&&S.owner){
  const ref=selected
  try{await navigator.clipboard.writeText(ref);hint('Order ID copied')}catch{hint(ref)}
  return
 }
 if(k==='copyRecovery'){
  const url=new URL('../index.html',location.href);url.hash='help/'+selected
  try{await navigator.clipboard.writeText(url.href);hint('Help link copied. Share only with the verified recipient.')}catch{hint(url.href)}
  return
 }
 if(k==='more')return send('history',{cursor})
 if(k==='alertMode'){quiet();localStorage.haOrderAlert=id==='1'?'system':'official';render();return}
 if(k==='stopTone')return quiet()
 if(k==='preview')return ring()
 if(k==='partnerDuty'&&S.owner){
  const p=S.team.find(p=>p.id===id)
  if(p&&await send(k,{id,active:!p.active}))toast('Availability updated')
  return
 }
 if(['deleteOrder','editPin'].includes(k)&&S.owner&&selected){
  const ref=selected,del=k==='deleteOrder',suffix=ref.slice(-6),box=$('manageOrder')
  box.innerHTML='<form class="panel stack" id="changeOrder"><label>'+(del?'Type '+esc(suffix)+' to permanently delete this order':'New 4-digit code')+'<input autocomplete="off" name="change" required '+(del?'maxlength="6" autocapitalize="characters"':'inputmode="numeric" pattern="[0-9]{4}" maxlength="4"')+'></label><small>'+(del?'Removes this document and changes history totals. Payment is not refunded.':'Tell the customer directly. Old receipts and emails keep the previous code.')+'</small><div class="pair">'+btn('dismissChange','Back')+'<button class="'+(del?'danger':'primary')+'">'+(del?'Delete forever':'Save code')+'</button></div><div role="alert" class="error"></div></form>'
  const form=$('changeOrder')
  const input=form.querySelector('input')
  form.scrollIntoView({block:'center'});input.focus()
  if(!del)input.oninput=()=>{input.value=input.value.replace(/[^0-9]/g,'').slice(0,4)}
  form.onsubmit=async event=>{
   event.preventDefault()
   const value=input.value
   if(del&&value.trim().toUpperCase()!==suffix){form.querySelector('.error').textContent='Order number does not match.';return}
   if(selected!==ref||!sheet.open)return
   const save=form.querySelector('button.primary,button.danger')
   if(save.disabled)return
   save.disabled=true;save.textContent='Saving…'
   const ok=await send(k,del?{ref,confirm:ref}:{ref,pin:value})
   if(!ok){save.disabled=false;save.textContent=del?'Delete forever':'Save code';form.querySelector('.error').textContent=$('hint')?.textContent||'Could not confirm the change. Try again.';return}
   if(selected!==ref||!sheet.open)return
   {
    if(del){sheet.close();toast('Order deleted')}
    else {$('manageOrder').innerHTML='<div class="panel" role="status"><b>Delivery code updated</b><p>Share the new code directly with the verified customer. Previous downloads still show the old code.</p></div>';$('manageOrder').scrollIntoView({block:'center'})}
   }
  }
  return
 }
 if(k==='dismissChange'){$('manageOrder').innerHTML='';return}
 if(k==='refresh')return send(page==='History'?'history':'sync')
 if(k==='order'){quiet();return openOrder(id)}
 if(k==='invite'||k==='edit')return partnerForm(S.team.find(p=>p.id===id))
 if(['suspend','remove','resume','resend'].includes(k)){
 if(confirm(k+' this partner?')&&await send(k,{id}))toast('Partner updated');return
 }
 if(k==='duty'){if(await send('duty',{active:!S.active}))toast(S.active?'New delivery offers enabled':'New delivery offers paused');return}
 if(k==='device')return device()
 if(k==='unpair'){if(await send('device',{token:''})){localStorage.removeItem(deviceKey());localDevice='';render()}return}
 if(k==='theme'){localStorage.haDark=localStorage.haDark==='yes'?'no':'yes';dark();return}
 if(k==='sound'){localStorage.haMute=localStorage.haMute==='yes'?'no':'yes';render();return}
 if(k==='install'){if(installEvent){const ev=installEvent;installEvent=null;await ev.prompt()}else toast('Open the browser menu and choose Install app or Add to Home Screen.');return}
 if(k==='logout'){
 if(S.active&&!confirm('Signing out pauses delivery offers. To stay active, close the app instead. Sign out?'))return
 if(S.active&&!await send('duty',{active:false}))return; if(!S.owner&&S.paired&&!await send('device',{token:''}))return
 historyRows=[];page='Home';return api.signOut(auth)
 }
 if(k==='assign'&&!$('target').value)return hint('Select an active partner.')
 if(['assign','self'].includes(k)&&!confirm('Take over this order? Confirm physical handover first if it was picked up.'))return
 if(k==='cancel'){const reason=prompt('Reason for cancellation?');if(reason)send(k,{ref:selected,reason});return}
 if(['accept','decline','pickup','start','assign','self'].includes(k))send(k,{ref:selected,target:$('target')?.value})
})
function clock(){
 if(!S)return
 document.querySelectorAll('[data-until]').forEach(n=>n.textContent=Math.max(0,Math.ceil((Number(n.dataset.until)-Date.now()-delta)/1000))+'s')
 if($('location')){const o=S.orders.find(t=>t.ref===selected);if(o&&S.gps?.[o.assignedPartnerUid]&&Date.now()+delta-S.gps[o.assignedPartnerUid].at>60000)$('location').textContent='No recent GPS fix'}
 if($('sync'))$('sync').textContent=(navigator.onLine===false?'Offline · refresh before delivery':failures?'Sync delayed · retrying':'Updated '+Math.floor((Date.now()-syncAt)/1000)+'s ago')
 for(const id of ['gps','gpsSheet'])if($(id))$(id).textContent=gpsText
}
setInterval(clock,1000)
setInterval(()=>{
 if(S&&!busy&&navigator.onLine!==false&&!document.hidden&&Date.now()>=retryAt&&Date.now()-syncAt>=((S.ordering&&S.ordering.next<=Date.now()+delta)?3000:(S.orders.some(o=>o.expiresAt&&o.expiresAt<=Date.now()+delta)?1000:S.orders.length?9000:20000)))send('sync',{},true)
},1500)
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S)refreshSoon()})
window.addEventListener('online',refreshSoon)
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e})
if('serviceWorker' in navigator){
 navigator.serviceWorker.getRegistration('../alerts/').then(reg=>reg?.update()).catch(()=>{})
 navigator.serviceWorker.register('./sw.js').catch(()=>toast('Push unavailable'))
 navigator.serviceWorker.onmessage=async e=>{
  if(e.data?.alert){e.ports[0]?.postMessage(Date.now()<e.data.until&&await ring(e.data.alert))}
  else if(e.data?.order){quiet();pending=e.data.order}
  if(S)refreshSoon()
 }
}
boot()
