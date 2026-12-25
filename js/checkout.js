(() => {
'use strict';
const id=document.body.dataset.product, api=DemoStore, session=api.current(id);
const home=()=>location.replace('./index.html#potato');
if(!session){home();return}
const cfg=HELLOALOO_CONFIG, price=HelloAlooPricing, {t,sfx,motionOn,onLangChange}=HelloAloo;
const $=s=>document.getElementById(s), panel=$('panel'),view=$('view');
const icon=k=>'<svg aria-hidden="true" class="i"><use href="#i-'+k+'"/></svg>';
const button=(k,label,cl='primary')=>'<button type="button" id="'+k+'" class="'+cl+'">'+label+'</button>';
const bind=(k,f)=>{if($(k))$(k).onclick=f};
const contact=()=>'<a class="text" href="./index.html#contact-us">'+t('nav.contact')+'</a>';
const localTest=()=>api.local&&!api.inHours();
const badge=localTest()?'Local test':'Checkout';
let coords=null,mailIssue=false;
function alertSeller(){
 mailIssue=true;
 if($('mailState'))$('mailState').textContent=t('mailIssue');
}
{
 document.title='HelloAloo · '+cfg.products[id].name;
 document.querySelector('.bar .demo').textContent=badge;
 const notice=document.querySelector('.notice');
 notice.dataset.i18n='liveInfo';notice.textContent=t(notice.dataset.i18n);
}
function apiError(e){
 if(e.code==='inactive'||e.code==='lookup-unavailable')return e.code==='inactive'?'inactive':'lookupFail';
 return e.code==='out-of-range'?'weak':e.code==='resource-exhausted'?'slowCOD':'service';
}
const masked=()=>'+91 •••••• '+state.phone.slice(-4);
const state={name:'',phone:'',checked:false,location:'',address:'',agree:false,grams:0,method:'cod'};
let step=0,mode='',receipt=null,gps=0,animation,locked=false,tracking=false;
const valid=()=>!!session.token&&api.current(id)?.token===session.token;
let gpsTimer,activePayment=null,pollTimer,pollBusy=false;
const payKey='ha.fg.'+session.token;
function expired(){
 if(activePayment||receipt||step===4||locked&&mode==='placing')return;
 step=4;gps++;clearTimeout(animation);close();
 view.innerHTML='<h1>'+t('expiredFlow')+'</h1>'+button('home',t('home'));bind('home',home);
}
const nameOK=()=>/^[\p{L}\p{M}][\p{L}\p{M} .’'-]{1,59}$/u.test(state.name.trim());
const phoneOK=()=>/^[6-9]\d{9}$/.test(state.phone);
const ready=()=>nameOK()&&phoneOK()&&state.checked&&state.location==='inside'&&state.agree&&state.address.trim().length>=15&&state.address.trim().split(/[,\s]+/).length>=3;
function progress(n){
 $('steps').innerHTML=['details','qty','pay'].map((k,i)=>'<li '+(i===n?'aria-current="step"':'')+' class="'+(i<=n?'active':'')+'"><b>'+(i<n?icon('check'):i+1)+'</b>'+t(k)+'</li>').join('');
}
function show(content,title,freeze=false){
 locked=freeze;
 panel.innerHTML='<div class="handle"></div><div class="top"><span class="demo">'+badge+'</span>'+(freeze?'':button('dismiss',icon('close'),'icon-btn'))+'</div><h2 id="panelTitle">'+title+'</h2>'+content;
 if(!freeze){$('dismiss').setAttribute('aria-label',t('sheet.close'));bind('dismiss',dismiss)}
 if(!panel.open){panel.showModal();document.body.classList.add('locked');sfx('open')}
 panel.scrollTop=0;
 if(motionOn()&&panel.animate&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches)panel.querySelector('h2')?.animate?.([{opacity:.5,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'});
 panel.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
}
function close(){
 panel.close();document.body.classList.remove('locked');locked=false;mode='';
 if(step<4)progress(Math.min(step,2));
}
function dismiss(){
 if(locked)return;
 if(receipt){finish();return}
 
 close();
}
panel.oncancel=e=>{e.preventDefault();dismiss()};
panel.onclick=e=>{if(e.target===panel&&e.clientY<panel.getBoundingClientRect().top)dismiss()};
let touch;
panel.ontouchstart=e=>{touch=panel.scrollTop===0?e.touches[0].clientY:null};
panel.ontouchend=e=>{if(touch!=null&&e.changedTouches[0].clientY-touch>100&&panel.scrollTop===0)dismiss()};
function askLeave(){

 mode='leave';show(button('stay',t('stay'))+button('leave',t('home'),'secondary'),t('exitFlow'),true);
 bind('stay',()=>{close()});
 bind('leave',()=>{if(valid())api.finish();home()});
}
bind('back',()=>{
 if(step===1){move(0);return}
 if(step===0&&(state.name||state.phone)){askLeave();return}
 if(valid())api.finish();home();
});
function move(n){step=n;draw();window.scrollTo(0,0);view.querySelector('h1')?.focus({preventScroll:true})}
function draw(){
 if(step===4){view.querySelector('h1').textContent=t('expiredFlow');$('home').textContent=t('home');return}
 progress(Math.min(step,2));
 if(step===0)details();else if(step===1)quantity();else if(step===2)summary();else expired();
}
function details(){
 view.innerHTML='<h1 tabindex="-1">'+t('where')+'</h1>'+
 '<label for="person">'+t('receiver')+'</label><input id="person" maxlength="60" autocomplete="name" placeholder="'+t('form.nameph')+'"><small class="errline" id="nameErr"></small>'+
 '<label for="mobile">'+t('form.phone')+'</label><div class="phone"><div class="phoneinput"><b>+91</b><input id="mobile" type="tel" inputmode="numeric" placeholder="98765 43210" autocomplete="tel-national"></div>'+
 (state.checked?'<span class="checked-format">'+t(cfg.lineLookup?'lineOK':'formatOK')+'</span>':button('send',t(cfg.lineLookup?'checkLine':'checkNum')))+'</div><small class="errline" id="phoneErr"></small>'+
 (cfg.lineLookup&&!state.checked?'<small>'+t('lineConsent')+'</small>':'')+
 (state.checked?'<p class="phone-note" role="status">'+t(cfg.lineLookup?'lineNote':'phoneNote')+'</p>'+button('change',t('change'),'text'):'')+
 '<div id="location"></div><div id="address"></div>'+button('next',t('next')+icon('arrow'));
 $('person').value=state.name;$('mobile').value=state.phone;$('mobile').readOnly=state.checked;
 $('person').oninput=e=>{state.name=e.target.value;$('nameErr').textContent='';validate()};
 $('person').onblur=()=>{$('nameErr').textContent=nameOK()?'':t('e.name2')};
 $('mobile').oninput=e=>{
   let d=e.target.value.replace(/\D/g,'');if(d.length===12)d=d.replace(/^91/,'');if(d.length===11)d=d.replace(/^0/,'');
   if(e.target.value!==d)e.target.value=d;state.phone=d;$('phoneErr').textContent='';validate();
 };
 $('mobile').onblur=()=>{$('phoneErr').textContent=phoneOK()?'':t('e.ph2')};
 bind('send',send);bind('change',change);
 bind('next',()=>{if(!valid())return expired();if(ready()){sfx('success');move(1)}});
 
 locationUI();validate();
}
function validate(){
 if($('send'))$('send').disabled=!phoneOK();
 if($('next'))$('next').disabled=!ready();
 if($('full')&&$('count'))$('count').setAttribute('aria-live','polite');
 if($('nameErr')&&state.checked&&!nameOK())$('nameErr').textContent=t('e.name2');
}
function change(){
 clearTimeout(gpsTimer);coords=null;gps++;Object.assign(state,{checked:false,location:'',agree:false});details();$('mobile').focus();
}
async function send(){
 if(!phoneOK()||state.checked)return;
 if(cfg.lineLookup){
   const phone=state.phone,btn=$('send');
   btn.disabled=true;btn.textContent=t('checking');$('mobile').readOnly=true;
   try{
    const r=await CODOrders.call({action:'line',phone:'+91'+phone});
    if(btn!==$('send')||phone!==state.phone)return;
    if(!['ACTIVE','REACHABLE','UNREACHABLE'].includes(r.line))throw Error();
    state.line=r.line;
   }catch(e){
    if(btn===$('send')){$('mobile').readOnly=false;btn.disabled=false;btn.textContent=t('checkLine');$('phoneErr').textContent=t(e.code==='inactive'?'inactive':'lookupFail')}
    return;
   }
 }
 state.checked=true;sfx('success');draw();$('detect').focus();
}
let clockOffset=0;
function readFix(seq,done){
 let tries=0,last='timeout',ended=false;
 const finish=k=>{
  if(seq!==gps||ended)return;
  ended=true;clearTimeout(gpsTimer);done(k);
 };
 gpsTimer=setTimeout(()=>finish(last),30000);
 function attempt(){
  if(seq!==gps||ended)return;
  tries++;
  const retry=k=>{
   if(seq!==gps||ended)return;
   last=k;
   if(k==='denied'||tries>=5)return finish(k);
   setTimeout(attempt,Math.min(2000,tries*550));
  };
  try{
   navigator.geolocation.getCurrentPosition(({coords:c,timestamp})=>{
    if(seq!==gps||ended)return;
    const at=timestamp||Date.now();
    if(Math.abs(Date.now()-at)>60000)return retry('weak');
    const key=api.classify(api.distance(c.latitude,c.longitude),c.accuracy);
    if(key==='weak'||(key==='outside'&&c.accuracy>150))return retry('weak');
    if(key==='inside')coords={lat:c.latitude,lon:c.longitude,accuracy:c.accuracy,at};
    finish(key);
   },e=>retry(({1:'denied',2:'unavailable',3:'timeout'})[e.code]||'unavailable'),
   {enableHighAccuracy:true,timeout:tries===1?11000:8000,maximumAge:0});
  }catch(e){retry(e.name==='SecurityError'?'denied':'unavailable')}
 }
 attempt();
}
function refreshFix(){
 show('<p role="status">'+t('checking')+'</p>',t('refreshGPS'),true);
 readFix(++gps,key=>{
  locked=false;
  if(key==='inside'){state.location='inside';payment();return}
  coords=null;state.location=key;mode='gpsError';
  show('<p>'+t(key)+'</p>'+button('retryGPS',t('detect')),t('refreshGPS'));
  bind('retryGPS',refreshFix);
 });
}
function locationUI(){
 const status=state.location,ok=status==='inside';
 $('location').innerHTML=button('detect',icon(ok?'check':'pin')+t(ok?'refreshGPS':status==='checking'?'checking':'detect'),ok?'verified secondary':'secondary')+
 '<p class="feedback '+(ok?'good':'')+'" role="status">'+(status?t(status):'')+'</p>'+
 (ok&&coords?'<small class="good">'+Math.round(api.distance(coords.lat,coords.lon))+' m · GPS ±'+Math.ceil(coords.accuracy)+' m</small>':'')+
 (status==='checking'?button('stopGPS',t('stopGPS'),'text'):'');
 bind('stopGPS',()=>{clearTimeout(gpsTimer);result('')});
 $('detect').disabled=!state.checked||status==='checking';
 function result(key){
   clearTimeout(gpsTimer);gps++;state.location=key;state.agree=false;sfx(key==='inside'?'success':'error');locationUI();validate();
   if(key==='outside'){
     show('<p>'+t('outside')+'</p>'+button('again',t('retry'))+contact()+button('home',t('home'),'text'),t('far'));
     bind('again',()=>{close();$('detect').click()});bind('home',home)
   }
 }
 bind('detect',()=>{
   if(!state.checked)return;
   coords=null;const seq=++gps;state.location='checking';state.agree=false;locationUI();validate();
   if(window.isSecureContext===false)return result('secure');
   if(!navigator.geolocation)return result('unavailable');
   clearTimeout(gpsTimer);
   readFix(seq,result);
 });
 $('address').innerHTML='';
 if(!ok)return;
 $('address').innerHTML='<label for="full">'+t('address')+'</label><textarea rows="3" maxlength="500" id="full" placeholder="'+t('hint')+'"></textarea><small id="count"></small><label class="agreement"><input type="checkbox" id="agree">'+t('confirm')+'</label>';
 $('full').value=state.address;$('agree').checked=state.agree;
 $('full').oninput=()=>{
   if(state.address!==$('full').value){state.agree=false;$('agree').checked=false}
   state.address=$('full').value;$('count').textContent=t('hint')+' · '+state.address.length+'/500'+(state.address.trim().length<15||state.address.trim().split(/[,\s]+/).length<3?' · '+t('minimum'):'');validate();
 };
 $('full').oninput();$('agree').onchange=()=>{state.agree=$('agree').checked;validate()};
}
const kg=g=>g/1000+' '+t('kg'),money=n=>'₹'+n;
function totals(){
 const g=state.grams,m=state.method;
 return {sub:price.calculateProductSubtotal(id,g,m),fee:price.getDeliveryCharge(g),total:price.calculateOrderTotal(id,g,m)};
}
function notice(ref=''){
 const target='./index.html#help';
 return `<aside class="codeNote"><span class="safeMark" aria-hidden="true"><svg viewBox="0 0 32 36"><path fill="#0b563d" d="M16 2 30 7v10q0 11-14 18Q2 28 2 17V7Z"/><path fill="#229862" d="M16 0 30 5v10q0 11-14 18Q2 26 2 15V5Z"/><path fill="#15794b" d="M16 0 30 5v10q0 11-14 18Z"/><path fill="none" stroke="white" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" d="m9 16 5 5 9-10"/></svg></span><strong>${t('help.keep')}</strong><span class="ruleCopy">${t('help.short')}</span><a href="${target}" target="_blank" rel="noopener noreferrer">${t('help.nav')}<svg aria-hidden="true" class="haArrow" viewBox="0 0 20 20"><path d="M3 10H17M11 4L17 10L11 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></a></aside>`;
}
function bill(){
 const {sub,fee,total}=totals();
 return '<div class="bill"><p>'+t('p_'+id)+' · '+kg(state.grams)+' × '+t('rate')+'<b>'+money(sub)+'</b></p><p>'+t('fees.fee')+'<b>'+ (fee?money(fee):t('free'))+'</b></p><p>'+t('total')+'<strong>'+money(total)+'</strong></p></div>';
}
let upiAvailable=false,checkingGateway=false;
function refreshPayments(){
 if(localTest()){upiAvailable=false;return}if(checkingGateway)return;
 checkingGateway=true;const sent=Date.now();
 CODOrders.call({action:'capabilities'}).then(r=>{if(Number.isFinite(r.serverTime))clockOffset=r.serverTime-Math.round((sent+Date.now())/2);upiAvailable=r.upi===true}).catch(()=>{upiAvailable=false}).finally(()=>{
  checkingGateway=false;
  if(mode==='method'&&panel.open&&!locked)payment()
 });
}
function quantity(){
 refreshPayments();
 const d=cfg.delivery;let options='';
 for(let g=d.min;g<=d.max;g+=d.step)options+='<label><input type="radio" name="grams" value="'+g+'" '+(state.grams===g?'checked':'')+'><span>'+kg(g)+'<small>'+money(price.calculateProductSubtotal(id,g,'online'))+'</small></span></label>';
 view.innerHTML='<h1 tabindex="-1">'+t('how')+'</h1><div class="split"><span class="verified">'+masked()+'</span>'+button('edit',t('edit'),'text')+'</div><small>'+t('fees.intro')+'</small><div id="options">'+options+'</div><a class="text" href="./index.html#contact-us">'+t('hero.bulk')+'</a><div id="summary"></div>';
 bind('edit',()=>move(0));
 $('options').onchange=e=>{state.grams=Number(e.target.value);sfx('product');update()};
 update();
}
function update(){
 if(!price.isValidQuantity(state.grams))return;
 const g=state.grams;
 $('summary').innerHTML=(totals().fee?button('upgrade',t(g===1000?'same':'more')+' · '+kg(g+500)+icon('arrow'),'upgrade'):'<small class="good">'+t('saved')+'</small>')+
 bill()+notice()+button('order',t('hero.cta')+' · '+money(totals().total)+icon('arrow'));
 bind('upgrade',()=>document.querySelector('input[value="'+(g+500)+'"][name=grams]').click());
 bind('order',()=>{if(!valid())return expired();if(ready()||!coords)payment()});
}
function payment(){
 if(!coords||Math.abs(Date.now()-coords.at)>480000)return refreshFix();
 mode='method';progress(2);if(localTest())upiAvailable=false;
 if(!upiAvailable)state.method='cod';
 const options=['cod','online'].map(m=>'<label><input type="radio" name="method" value="'+m+'" '+(state.method===m?'checked':'')+(m==='online'&&!upiAvailable?' disabled':'')+'>'+icon(m==='online'?'bolt':'rupee')+t(m)+(m==='online'&&!upiAvailable?' ('+(checkingGateway?'…':t('upiOff'))+')':'')+'</label>').join('');
 show((localTest()?'<strong>Local test · No real order</strong>':'')+'<div class="methods">'+options+'</div>'+bill()+notice()+button('go',t(state.method==='cod'?'codGo':'payUPI')+' · '+money(totals().total)), 'HelloAloo · '+t('complete'));
 panel.querySelectorAll('[name=method]').forEach(r=>r.onchange=()=>{if(r.value==='online'&&!upiAvailable)return;state.method=r.value;payment();panel.querySelector(':checked')?.focus()});
 bind('go',()=>!coords||Math.abs(Date.now()-coords.at)>480000?refreshFix():state.method==='cod'?confirmOrder():beginUPI());
}
async function beginUPI(){
 if(!valid())return expired();if(locked||!ready()||!coords)return;
 show(packing(),t('payUPI'),true);
 try{
  const sent=Date.now();
  const a=await CODOrders.call({action:'startUPI',token:session.token,phone:'+91'+state.phone,product:id,method:'online',name:state.name,address:state.address,grams:state.grams,confirmed:state.agree,coords:{...coords,at:coords.at+clockOffset},total:totals().total});
  if(!/^fg_[A-Za-z0-9_-]+$/.test(a.gatewayId)||a.checkout!=='https://famgateway.in/pay.php?order_id='+a.gatewayId||a.total!==totals().total)throw Error();
  activePayment={ref:a.ref,url:a.checkout,intent:a.intent,grams:state.grams,until:sent+Math.min(300000,Number(a.remainingMs??300000))};
  try{sessionStorage.setItem(payKey,JSON.stringify(activePayment))}catch{}
  paymentWindow();
 }catch(e){
  if(e.code==='stale-gps'){refreshPayments();return refreshFix()}
       if(e.code==='closed'){show('<p>11:00 AM – 9:00 PM IST</p>'+button('home',t('home')),'Ordering closed');bind('home',home);return}
  const reason=e.code==='disabled'?'upiOff':e.code==='amount'?'exactOnly':apiError(e);
  show('<p>'+t(reason)+'</p>'+button('recover',t('retry'))+contact(),t('notConfirmed'));
  bind('recover',()=>{close();if(reason==='weak')return refreshFix();state.method='cod';payment()});
 }
}
function paymentWindow(){
 const a=activePayment;
 state.grams=a.grams;state.method='online';mode='waiting';progress(2);
 const direct=window.helloAlooIntent?.(a.intent,totals().total);
 const mobile=direct&&a.until>Date.now()+30000?'<a id="payApp" class="primary" style="display:flex;justify-content:center;align-items:center;text-decoration:none">'+t('help.app')+' · '+money(totals().total)+'</a>':'';
 show('<p>#'+a.ref.slice(-6)+' · '+money(totals().total)+'</p><p>'+t('payNote')+'</p>'+notice()+mobile+'<a id="payLink" class="primary" target="_blank" rel="noopener noreferrer">'+t('openPay')+'</a>'+button('recheck',t('checkPay'),'secondary')+'<p id="verifyMsg" role="status"></p>'+'<div style="display:flex;justify-content:center;align-items:center;gap:16px;flex-wrap:wrap">'+button('exitUPI',t('home'),'text')+contact()+'</div>',t('online'),true);
 $('payLink').href=a.url;
 if(mobile){
  const link=$('payApp');link.href=direct;
  const expire=()=>{link.style.display='none';link.removeAttribute('href')};
  link.onclick=e=>{if(activePayment!==a||Date.now()+30000>=a.until){e.preventDefault();expire();checkPayment()}};
  setTimeout(expire,a.until-Date.now()-30000);
 }
 bind('recheck',checkPayment);
 bind('exitUPI',()=>{if(window.confirm(t('exitUPI'))){clearTimeout(pollTimer);home()}});

 clearTimeout(pollTimer);pollTimer=setTimeout(checkPayment,9000);
}
async function checkPayment(){
 if(!activePayment||pollBusy||receipt)return;
 clearTimeout(pollTimer);pollBusy=true;
 $('recheck').disabled=true;$('verifyMsg').textContent=t('checkingPay');
 try{
  const r=await CODOrders.paid(session.token,id,alertSeller);
  if(r){
   state.grams=r.grams;state.name=r.name;state.phone=r.phone.slice(-10);
   receipt={...r,phone:masked(),address:undefined,date:r.dateIST};
   activePayment=null;try{sessionStorage.removeItem(payKey)}catch{}
   completeOrder();return;
  }
  $('verifyMsg').textContent='';
 }catch{$('verifyMsg').textContent=t('payNote')}
 finally{
  pollBusy=false;
  if(activePayment){
   $('recheck').disabled=false;
   if(Date.now()<activePayment.until)pollTimer=setTimeout(checkPayment,15000);
  }
 }
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&activePayment)checkPayment()});
function packing(){
 const product=cfg.products[id].image;
 return `<div class="parcelStage" aria-hidden="true"><div class="packSun"></div><div class="packShadow"></div><div class="haCrate"><div class="crateBack"></div>${[0,1,2].map(i=>`<img src="${product}" alt="" class="tuber t${i}">`).join('')}<div class="crateFront"><b>HelloAloo</b></div></div><div class="packDots"><i></i><i></i><i></i></div></div>`
}
function celebration(){
 const pieces=Array.from({length:22},(_,i)=>{
 const a=(i*137.5)*Math.PI/180,dx=Math.cos(a)*(72+i%5*10),dy=Math.sin(a)*(42+i%4*7);
 return `<i style="--x:${dx.toFixed(1)}px;--y:${dy.toFixed(1)}px;--r:${i*49}deg;--wait:${i%5*34}ms"></i>`
 }).join('')
 return `<div class="haWin" aria-hidden="true">${pieces}<img src="icon-192.png" width="80" height="80" alt=""><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#117648" stroke="white" stroke-width="3"/><path d="m11 20 6 6 12-13" stroke="white" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg></div>`
}
function confirmOrder(){
 if(receipt||locked)return;
 if(!valid())return expired();
 if(!ready()||!price.isValidQuantity(state.grams))return;

 const save=async()=>{
   if(!valid()){locked=false;return expired()}
     try{
       const result=localTest()?{...totals(),test:true,ref:'TEST-'+Date.now(),at:Date.now(),id,method:'cod',grams:state.grams,code:'0000'}:await CODOrders.submit({token:session.token,phone:'+91'+state.phone,product:id,method:'cod',name:state.name,address:state.address,
         grams:state.grams,confirmed:state.agree,coords:{...coords,at:coords.at+clockOffset},total:totals().total},alertSeller);
       receipt={...result,name:state.name.trim(),phone:masked(),date:new Date(result.at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST'};
       coords=null;
     }catch(e){
       if(e.code==='stale-gps'){refreshPayments();return refreshFix()}
       if(e.code==='closed'){show('<p>11:00 AM – 9:00 PM IST</p>'+button('home',t('home')),'Ordering closed');bind('home',home);return}
       const problem=apiError(e);
       show('<p>'+t(problem)+'</p>'+button('recover',t(problem==='weak'?'detect':'retry'))+contact(),t('notConfirmed'));
       bind('recover',()=>{close();if(problem==='weak'){refreshFix()}else payment()});
       return;
     }
   completeOrder();
 };
 mode='placing';show(packing(),t('saving'),true);
 save();
}
function completeOrder(){
   api.finish();state.address='';state.name='';state.phone='';mode='success';sfx('success');
   reveal();
}
function ticket(){
 return '<div role="status" id="mailState">'+(mailIssue?t('mailIssue'):'')+'</div><p>#'+receipt.ref.slice(-6)+'</p><strong class="good">'+t(receipt.method==='online'?'paid':'due')+' · '+money(receipt.total)+'</strong><p>'+t('hero.d1')+'</p><p>'+t('code')+'</p><div class="pin">'+[...receipt.code].map((n,i)=>'<b style="--n:'+i+'">'+n+'</b>').join('')+'</div><small>'+t('guard')+'</small>'+notice(receipt.ref)+button('download',icon('download')+t('download'))+button('preview',t('preview'),'text');
}
function ticketLinks(){
 bind('download',async()=>{
   $('download').disabled=true;
   try{await demoReceipt(receipt,t,true);finish(true)}catch{preview()}
 });
 bind('preview',preview);
}
async function preview(){
 try{
 const canvas=await demoReceipt(receipt,t,false);
 show('<div id="previewImage"></div>'+button('end',t('sheet.close')),t('preview'));
 $('previewImage').append(canvas);bind('end',()=>finish());
 }catch{finish();$('receiptErr').textContent=t('receiptError')}
}
function reveal(){show(celebration()+ticket(),receipt.test?'Local test only':t('done'));ticketLinks()}
function finish(downloaded=false){
 close();step=2;tracking=downloaded;draw();window.scrollTo(0,0);
}
function summary(){
 view.innerHTML='<div class="center"><h1 tabindex="-1">'+(receipt.test?'Local test only':t('done'))+'</h1><p id="receiptErr" role="status">'+(tracking?t('downloaded'):'')+'</p>'+ticket()+bill()+button('home',t('home'),'secondary')+contact()+'</div>';
 ticketLinks();bind('home',home);
}
onLangChange(draw);
window.addEventListener('pageshow',()=>{if(!receipt&&!valid())home()});
setInterval(()=>{if(!receipt&&!valid())expired()},5000);
draw();document.body.hidden=false;
try{
 const a=JSON.parse(sessionStorage.getItem(payKey));
 if(a&&/^HA-[A-F0-9]{20}$/.test(a.ref)&&/^https:\/\/famgateway\.in\/pay\.php\?order_id=fg_[a-zA-Z0-9_-]+$/.test(a.url)&&price.isValidQuantity(a.grams)){
  activePayment=a;paymentWindow();checkPayment();
 }
}catch{}
})();
