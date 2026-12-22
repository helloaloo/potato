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
const masked=()=>'+91 •••••• '+state.phone.slice(-4);
const state={name:'',phone:'',otp:null,verified:false,location:'',address:'',agree:false,grams:0,method:'online'};
let step=0,mode='',receipt=null,gps=0,resendAt=0,timer,animation,locked=false,tracking=false;
const valid=()=>api.current(id)?.ref===session.ref;
function expired(){
 if(receipt||step===4)return;
 step=4;gps++;clearInterval(timer);clearTimeout(animation);close();
 view.innerHTML='<h1>'+t('ended')+'</h1>'+button('home',t('home'));bind('home',home);
}
const nameOK=()=>/^[\p{L}\p{M}][\p{L}\p{M} .’'-]{1,59}$/u.test(state.name.trim());
const phoneOK=()=>/^[6-9]\d{9}$/.test(state.phone);
const ready=()=>nameOK()&&phoneOK()&&state.verified&&state.location==='inside'&&state.agree&&state.address.trim().length>=15&&state.address.trim().split(/[,\s]+/).length>=3;
function progress(n){
 $('steps').innerHTML=['details','qty','pay'].map((k,i)=>'<li '+(i===n?'aria-current="step"':'')+' class="'+(i<=n?'active':'')+'"><b>'+(i<n?icon('check'):i+1)+'</b>'+t(k)+'</li>').join('');
}
function show(content,title,freeze=false){
 locked=freeze;
 panel.innerHTML='<div class="handle"></div><div class="top"><span class="demo">DEMO</span>'+(freeze?'':button('dismiss',icon('close'),'icon-btn'))+'</div><h2 id="panelTitle">'+title+'</h2>'+content;
 if(!freeze){$('dismiss').setAttribute('aria-label',t('sheet.close'));bind('dismiss',dismiss)}
 if(!panel.open){panel.showModal();document.body.classList.add('locked');sfx('open')}
 panel.scrollTop=0;
 panel.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
}
function close(){
 panel.close();document.body.classList.remove('locked');locked=false;mode='';
 if(step<4)progress(Math.min(step,2));
}
function dismiss(){
 if(locked)return;
 if(receipt){finish();return}
 if(mode==='pending'||mode==='status'){askLeave();return}
 close();
}
panel.oncancel=e=>{e.preventDefault();dismiss()};
panel.onclick=e=>{if(e.target===panel&&e.clientY<panel.getBoundingClientRect().top)dismiss()};
let touch;
panel.ontouchstart=e=>{touch=panel.scrollTop===0?e.touches[0].clientY:null};
panel.ontouchend=e=>{if(touch!=null&&e.changedTouches[0].clientY-touch>100&&panel.scrollTop===0)dismiss()};
function askLeave(){
 const prior=mode;
 mode='leave';show(button('stay',t('stay'))+button('leave',t('home'),'secondary'),t('leave'),true);
 bind('stay',()=>{if(['pending','status'].includes(prior))outcome('pending');else close()});
 bind('leave',()=>{if(valid())api.finish();home()});
}
bind('back',()=>{
 if(step===1){move(0);return}
 if(step===0&&(state.name||state.phone)){askLeave();return}
 if(valid())api.finish();home();
});
function move(n){step=n;draw();window.scrollTo(0,0);view.querySelector('h1')?.focus({preventScroll:true})}
function draw(){
 if(step===4){view.querySelector('h1').textContent=t('ended');$('home').textContent=t('home');return}
 clearInterval(timer);progress(Math.min(step,2));
 if(step===0)details();else if(step===1)quantity();else if(step===2)summary();else expired();
}
function details(){
 view.innerHTML='<h1 tabindex="-1">'+t('where')+'</h1>'+
 '<label for="person">'+t('receiver')+'</label><input id="person" maxlength="60" autocomplete="off" placeholder="'+t('form.nameph')+'"><small class="errline" id="nameErr"></small>'+
 '<label for="mobile">'+t('form.phone')+'</label><div class="phone"><div class="phoneinput"><b>+91</b><input id="mobile" type="tel" inputmode="numeric" placeholder="98765 43210" autocomplete="off"></div>'+
 (state.verified?'<span class="verified">'+icon('lock')+t('verified')+'</span>':button('send',t('send')))+'</div><small class="errline" id="phoneErr"></small>'+
 (state.verified?button('change',t('change'),'text'):'')+
 '<div id="otp"></div><div id="location"></div><div id="address"></div>'+button('next',t('next')+icon('arrow'));
 $('person').value=state.name;$('mobile').value=state.phone;$('mobile').readOnly=state.verified||!!state.otp;
 $('person').oninput=e=>{state.name=e.target.value;$('nameErr').textContent='';validate()};
 $('person').onblur=()=>{$('nameErr').textContent=nameOK()?'':t('e.name2')};
 $('mobile').oninput=e=>{
   let d=e.target.value.replace(/\D/g,'');if(d.length>10)d=d.replace(/^(91|0)/,'');
   state.phone=e.target.value=d.slice(0,10);$('phoneErr').textContent='';validate();
 };
 $('mobile').onblur=()=>{$('phoneErr').textContent=phoneOK()?'':t('e.ph2')};
 bind('send',send);bind('change',change);
 bind('next',()=>{if(!valid())return expired();if(ready()){sfx('success');move(1)}});
 if(state.otp)otpUI();
 locationUI();validate();
}
function validate(){
 if($('send'))$('send').disabled=!phoneOK()||!!state.otp;
 if($('next'))$('next').disabled=!ready();
}
function change(){
 gps++;Object.assign(state,{verified:false,otp:null,location:'',address:'',agree:false});details();$('mobile').focus();
}
function send(){
 if(!phoneOK()||state.verified||Date.now()<resendAt&&state.otp)return;
 if(!valid())return expired();
 state.otp=api.otp();resendAt=Date.now()+30000;sfx('tap');$('mobile').readOnly=true;validate();otpUI();$('digits').focus();
}
function otpUI(){
 clearInterval(timer);
 $('otp').innerHTML='<div class="inset"><div class="split"><label for="digits">'+t('enter')+'</label><b>'+state.otp.code+'</b></div><small>'+masked()+'</small>'+
 '<div class="otpWrap"><div aria-hidden="true">'+('<b></b>'.repeat(6))+'</div><input id="digits" inputmode="numeric" autocomplete="one-time-code" maxlength="12"></div>'+
 '<p id="otpErr" role="alert" class="errline"></p>'+button('verify',t('verify'))+'<div class="split">'+button('resend',t('resend'),'text')+button('change',t('change'),'text')+'</div></div>';
 const input=$('digits');
 input.oninput=()=>{
   input.value=input.value.replace(/\D/g,'').slice(0,6);
   document.querySelectorAll('.otpWrap b').forEach((n,i)=>{n.textContent=input.value[i]||'';n.classList.toggle('cursor',i===input.value.length)});
   $('verify').disabled=input.value.length!==6;
 };
 input.oninput();input.onkeydown=e=>{if(e.key==='Enter')$('verify').click()};
 function tick(){
   const remaining=Math.max(0,Math.ceil((resendAt-Date.now())/1000));
   $('resend').disabled=remaining>0;$('resend').textContent=t('resend')+(remaining?' ('+remaining+'s)':'');
   if(!remaining)clearInterval(timer);
 }
 timer=setInterval(tick,1000);tick();
 bind('resend',send);bind('change',change);
 bind('verify',()=>{
   const result=state.otp.check(input.value);
   if(result!=='ok'){
     $('otpErr').textContent=t(result);sfx('error');input.value='';input.oninput();input.focus();return;
   }
   state.verified=true;state.otp=null;sfx('success');draw();$('detect').focus();
 });
}
function locationUI(){
 const status=state.location,ok=status==='inside';
 $('location').innerHTML=button('detect',icon(ok?'check':'pin')+t(ok?'verified':status==='checking'?'checking':'detect'),ok?'verified secondary':'secondary')+
 '<p class="feedback '+(ok?'good':'')+'" role="status">'+(status?t(status):'')+'</p>'+
 (state.verified?'<details><summary>DEMO · '+t('fixtures')+'</summary><div class="fixtures">'+['near','far','poor','blocked'].map(k=>button(k,t(k),'text')).join('')+'</div></details>':'');
 $('detect').disabled=!state.verified||status==='checking';
 function result(key){
   gps++;state.location=key;state.agree=false;sfx(key==='inside'?'success':'error');locationUI();validate();
   if(key==='outside'){
     show('<p>'+t('outside')+'</p>'+button('again',t('retry'))+'<div class="split">'+contact()+'<a class="text" target="_blank" rel="noopener" href="https://www.google.com/maps?q='+cfg.latitude+','+cfg.longitude+'">'+t('visit')+'</a></div>'+button('home',t('home'),'text'),t('far'));
     bind('again',()=>{close();$('detect').click()});bind('home',home)
   }
 }
 bind('near',()=>result(api.classify(440,8)));bind('far',()=>result(api.classify(1330,10)));
 bind('poor',()=>result(api.classify(995,70)));bind('blocked',()=>result('denied'));
 bind('detect',()=>{
   if(!state.verified)return;
   const seq=++gps;state.location='checking';state.agree=false;locationUI();validate();
   if(window.isSecureContext===false)return result('secure');
   if(!navigator.geolocation)return result('unavailable');
   // One fresh retry if the first fix is imprecise or times out.
   function locate(retry){
     const finish=key=>{
       if(seq!==gps)return;
       if(retry && ['weak','timeout','unavailable'].includes(key)){
         state.location='checking';
         setTimeout(()=>{if(seq===gps)locate(false)},750);
         return;
       }
       result(key);
     };
     try{
       navigator.geolocation.getCurrentPosition(({coords:c})=>{
         finish(api.classify(api.distance(c.latitude,c.longitude),c.accuracy));
       },e=>finish(({1:'denied',2:'unavailable',3:'timeout'})[e.code]||'unavailable'),
       {enableHighAccuracy:true,timeout:retry?10000:14000,maximumAge:0});
     }catch(e){finish(e.name==='SecurityError'?'denied':'unavailable')}
   }
   locate(true);
 });
 $('address').innerHTML='';
 if(!ok)return;
 $('address').innerHTML='<label for="full">'+t('address')+'</label><textarea rows="3" maxlength="500" id="full" placeholder="'+t('hint')+'"></textarea><small id="count"></small><label class="agreement"><input type="checkbox" id="agree">'+t('confirm')+'</label>';
 $('full').value=state.address;$('agree').checked=state.agree;
 $('full').oninput=()=>{
   state.address=$('full').value;$('count').textContent=t('hint')+' · '+state.address.length+'/500'+(state.address.trim().length<15||state.address.trim().split(/[,\s]+/).length<3?' · '+t('minimum'):'');validate();
 };
 $('full').oninput();$('agree').onchange=()=>{state.agree=$('agree').checked;validate()};
}
const kg=g=>g/1000+' '+t('kg'),money=n=>'₹'+n;
function totals(){
 const g=state.grams,m=state.method;
 return {sub:price.calculateProductSubtotal(id,g,m),fee:price.getDeliveryCharge(g),total:price.calculateOrderTotal(id,g,m)};
}
function bill(){
 const {sub,fee,total}=totals();
 return '<div class="bill"><p>'+t('p_'+id)+' · '+kg(state.grams)+' × '+t('rate')+'<b>'+money(sub)+'</b></p><p>'+t('fees.fee')+'<b>'+ (fee?money(fee):t('free'))+'</b></p><p>'+t('total')+'<strong>'+money(total)+'</strong></p></div>';
}
function quantity(){
 const d=cfg.delivery;let options='';
 for(let g=d.min;g<=d.max;g+=d.step)options+='<label><input type="radio" name="grams" value="'+g+'" '+(state.grams===g?'checked':'')+'><span>'+kg(g)+'<small>'+money(price.calculateProductSubtotal(id,g,'online'))+'</small></span></label>';
 view.innerHTML='<h1 tabindex="-1">'+t('how')+'</h1><div class="split"><span class="verified">'+icon('lock')+masked()+'</span>'+button('edit',t('edit'),'text')+'</div><small>'+t('fees.intro')+'</small><div id="options">'+options+'</div><a class="text" href="./index.html#contact-us">'+t('hero.bulk')+'</a><div id="summary"></div>';
 bind('edit',()=>move(0));
 $('options').onchange=e=>{state.grams=Number(e.target.value);sfx('product');update()};
 update();
}
function update(){
 if(!price.isValidQuantity(state.grams))return;
 const g=state.grams;
 $('summary').innerHTML=(totals().fee?button('upgrade',t(g===1000?'same':'more')+' · '+kg(g+500)+icon('arrow'),'upgrade'):'<small class="good">'+t('saved')+'</small>')+
 bill()+button('order',t('hero.cta')+' · '+money(totals().total)+icon('arrow'));
 bind('upgrade',()=>document.querySelector('input[value="'+(g+500)+'"][name=grams]').click());
 bind('order',()=>{if(!valid())return expired();if(ready())payment()});
}
function payment(){
 mode='method';progress(2);
 const options=['online','cod'].map(m=>'<label><input type="radio" name="method" value="'+m+'" '+(state.method===m?'checked':'')+'>'+icon(m==='online'?'bolt':'rupee')+t(m)+'</label>').join('');
 show('<div class="methods">'+options+'</div>'+bill()+button('go',t(state.method==='online'?'upiGo':'codGo')+' · '+money(totals().total)), '<img src="'+(motionOn()?'assets/images/HelloAloo-Navbar.webp':'icon-192.png')+'" alt="">HelloAloo · '+t('complete'));
 panel.querySelectorAll('[name=method]').forEach(r=>r.onchange=()=>{state.method=r.value;sfx('switch');payment();panel.querySelector(':checked').focus()});
 bind('go',()=>state.method==='online'?simulate():confirmOrder());
}
function simulate(recheck=false){
 mode=recheck?'status':'result';
 const choices=recheck?['ok','failed']:['ok','failed','pending','cancelled'];
 show('<p>UPI · '+money(totals().total)+'</p>'+choices.map(k=>button(k,t(k),k==='ok'?'primary':'secondary')).join(''),t('result'));
 choices.forEach(k=>bind(k,()=>outcome(k)));
}
function outcome(k){
 if(k==='ok'){confirmOrder();return}
 mode=k;
 show('<p>'+t('demoNotice')+'</p>'+button('retry',t(k==='pending'?'recheck':'retry')),t(k));
 bind('retry',()=>k==='pending'?simulate(true):payment());
}
function confirmOrder(){
 if(receipt||locked)return;
 if(!valid())return expired();
 if(!ready()||!price.isValidQuantity(state.grams))return;
 const online=state.method==='online';
 const save=()=>{
   if(!valid())return expired();
   receipt={ref:session.ref,code:api.digits(4),date:new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST',id,name:state.name.trim(),phone:masked(),grams:state.grams,method:state.method,...totals()};
   api.finish();state.address='';state.name='';state.phone='';mode='success';sfx('success');
   show('<img class="happy" src="'+(motionOn()?'assets/images/HelloAloo-Navbar.webp':'icon-192.png')+'" alt=""><div class="celebrate"><div class="seal">'+icon('check')+'</div>'+Array.from({length:16},(_,i)=>'<i style="--a:'+i*22.5+'deg"></i>').join('')+'</div><p>'+money(receipt.total)+' · '+t(online?'online':'due')+'</p>',t(online?'paid':'done'),true);
   animation=setTimeout(reveal,motionOn()?3500:0);
 };
 show('<div class="spinner"></div>',t(online?'processing':'codGo'),true);
 animation=setTimeout(save,motionOn()?650:0);
}
function ticket(){
 return '<p>'+receipt.ref+'</p><strong class="good">'+t(receipt.method==='online'?'paid':'due')+' · '+money(receipt.total)+'</strong><p>'+t('hero.d1')+'</p><p>'+t('code')+'</p><div class="pin">'+[...receipt.code].map((n,i)=>'<b style="--n:'+i+'">'+n+'</b>').join('')+'</div><small>'+t('guard')+'</small>'+button('download',icon('download')+t('download'))+button('preview',t('preview'),'text');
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
function reveal(){show(ticket(),t('done'));ticketLinks()}
function finish(downloaded=false){
 close();step=2;tracking=downloaded;draw();window.scrollTo(0,0);
}
function summary(){
 view.innerHTML='<div class="center"><h1 tabindex="-1">'+t('done')+'</h1><p id="receiptErr" role="status">'+(tracking?t('downloaded'):'')+'</p>'+ticket()+bill()+button('home',t('home'),'secondary')+contact()+'</div>';
 ticketLinks();bind('home',home);
}
onLangChange(draw);
window.addEventListener('pageshow',()=>{if(!receipt&&!valid())home()});
setInterval(()=>{if(!receipt&&!valid())expired()},5000);
draw();document.body.hidden=false;
})();
