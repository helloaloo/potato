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
const cloud=!!api.hosted,badge=cloud?'COD':'DEMO';
let coords=null,mailIssue=false;
function alertSeller(){
 mailIssue=true;
 if($('mailState'))$('mailState').textContent=t('mailIssue');
}
if(cloud){
 document.title='HelloAloo · '+badge+' · '+cfg.products[id].name;
 document.querySelector('.bar .demo').textContent=badge;
 const notice=document.querySelector('.notice');
 notice.dataset.i18n='liveInfo';notice.textContent=t(notice.dataset.i18n);
}
function apiError(e){
 return e.code==='out-of-range'?'weak':e.code==='resource-exhausted'?'slowCOD':'service';
}
const masked=()=>'+91 •••••• '+state.phone.slice(-4);
const state={name:'',phone:'',checked:false,location:'',address:'',agree:false,grams:0,method:'cod'};
let step=0,mode='',receipt=null,gps=0,animation,locked=false,tracking=false;
const valid=()=>api.current(id)?.token===session.token;
function expired(){
 if(receipt||step===4||locked&&mode==='placing')return;
 step=4;gps++;clearTimeout(animation);close();
 view.innerHTML='<h1>'+t(cloud?'expiredFlow':'ended')+'</h1>'+button('home',t('home'));bind('home',home);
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

 mode='leave';show(button('stay',t('stay'))+button('leave',t('home'),'secondary'),t(cloud?'exitFlow':'leave'),true);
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
 if(step===4){view.querySelector('h1').textContent=t(cloud?'expiredFlow':'ended');$('home').textContent=t('home');return}
 progress(Math.min(step,2));
 if(step===0)details();else if(step===1)quantity();else if(step===2)summary();else expired();
}
function details(){
 view.innerHTML='<h1 tabindex="-1">'+t('where')+'</h1>'+
 '<label for="person">'+t('receiver')+'</label><input id="person" maxlength="60" autocomplete="off" placeholder="'+t('form.nameph')+'"><small class="errline" id="nameErr"></small>'+
 '<label for="mobile">'+t('form.phone')+'</label><div class="phone"><div class="phoneinput"><b>+91</b><input id="mobile" type="tel" inputmode="numeric" placeholder="98765 43210" autocomplete="off"></div>'+
 (state.checked?'<span class="verified">'+icon('check')+t('formatOK')+'</span>':button('send',t('checkNum')))+'</div><small class="errline" id="phoneErr"></small>'+
 (state.checked?button('change',t('change'),'text'):'')+
 '<div id="location"></div><div id="address"></div>'+button('next',t('next')+icon('arrow'));
 $('person').value=state.name;$('mobile').value=state.phone;$('mobile').readOnly=state.checked;
 $('person').oninput=e=>{state.name=e.target.value;$('nameErr').textContent='';validate()};
 $('person').onblur=()=>{$('nameErr').textContent=nameOK()?'':t('e.name2')};
 $('mobile').oninput=e=>{
   let d=e.target.value.replace(/\D/g,'');if(d.length===12)d=d.replace(/^91/,'');if(d.length===11)d=d.replace(/^0/,'');
   state.phone=e.target.value=d;$('phoneErr').textContent='';validate();
 };
 $('mobile').onblur=()=>{$('phoneErr').textContent=phoneOK()?'':t('e.ph2')};
 bind('send',send);bind('change',change);
 bind('next',()=>{if(!valid())return expired();if(ready()){sfx('success');move(1)}});
 
 locationUI();validate();
}
function validate(){
 if($('send'))$('send').disabled=!phoneOK();
 if($('next'))$('next').disabled=!ready();
}
function change(){
 coords=null;gps++;Object.assign(state,{checked:false,location:'',address:'',agree:false});details();$('mobile').focus();
}
function send(){
 if(!phoneOK()||state.checked)return;
 state.checked=true;sfx('success');draw();$('detect').focus();
}
function locationUI(){
 const status=state.location,ok=status==='inside';
 $('location').innerHTML=button('detect',icon(ok?'check':'pin')+t(ok?'verified':status==='checking'?'checking':'detect'),ok?'verified secondary':'secondary')+
 '<p class="feedback '+(ok?'good':'')+'" role="status">'+(status?t(status):'')+'</p>'+
 (state.checked&&!cloud?'<details><summary>DEMO · '+t('fixtures')+'</summary><div class="fixtures">'+['near','far','poor','blocked'].map(k=>button(k,t(k),'text')).join('')+'</div></details>':'');
 $('detect').disabled=!state.checked||status==='checking';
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
   if(!state.checked)return;
   coords=null;const seq=++gps;state.location='checking';state.agree=false;locationUI();validate();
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
         if(seq!==gps)return;
         coords={lat:c.latitude,lon:c.longitude,accuracy:c.accuracy,at:Date.now()};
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
 const options=['cod'].map(m=>'<label><input type="radio" name="method" value="'+m+'" '+(state.method===m?'checked':'')+'>'+icon(m==='online'?'bolt':'rupee')+t(m)+'</label>').join('');
 show('<div class="methods">'+options+'</div>'+bill()+button('go',t(state.method==='online'?'upiGo':'codGo')+' · '+money(totals().total)), '<img src="'+(motionOn()?'assets/images/HelloAloo-Navbar.webp':'icon-192.png')+'" alt="">HelloAloo · '+t('complete'));
 bind('go',confirmOrder);
}
function confirmOrder(){
 if(receipt||locked)return;
 if(!valid())return expired();
 if(!ready()||!price.isValidQuantity(state.grams))return;
 const online=state.method==='online';
 const save=async()=>{
   if(!valid()){locked=false;return expired()}
   if(cloud){
     try{
       const result=await CODOrders.submit({token:session.token,phone:'+91'+state.phone,product:id,method:'cod',name:state.name,address:state.address,
         grams:state.grams,confirmed:state.agree,coords,total:totals().total},alertSeller);
       receipt={...result,name:state.name.trim(),phone:masked(),date:new Date(result.at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST'};
       coords=null;
     }catch(e){
       const problem=apiError(e);
       show('<p>'+t(problem)+'</p>'+button('recover',t(problem==='weak'?'detect':'retry'))+contact(),t('notConfirmed'));
       bind('recover',()=>{close();if(problem==='weak'){state.location='';state.agree=false;move(0);$('detect').click()}else payment()});
       return;
     }
   }else receipt={ref:session.ref,code:api.digits(4),date:new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST',id,name:state.name.trim(),phone:masked(),grams:state.grams,method:state.method,...totals()};
   api.finish();state.address='';state.name='';state.phone='';mode='success';sfx('success');
   show('<img class="happy" src="'+(motionOn()?'assets/images/HelloAloo-Navbar.webp':'icon-192.png')+'" alt=""><div class="celebrate"><div class="seal">'+icon('check')+'</div>'+Array.from({length:16},(_,i)=>'<i style="--a:'+i*22.5+'deg"></i>').join('')+'</div><p>'+money(receipt.total)+' · '+t(online?'online':'due')+'</p>',t(online?'paid':'done'),true);
   animation=setTimeout(reveal,motionOn()?3500:0);
 };
 mode='placing';show('<div class="spinner"></div>',t(cloud?'saving':online?'processing':'codGo'),true);
 animation=setTimeout(save,motionOn()?650:0);
}
function ticket(){
 return '<div role="status" id="mailState">'+(mailIssue?t('mailIssue'):'')+'</div><p>'+receipt.ref+'</p><strong class="good">'+t(receipt.method==='online'?'paid':'due')+' · '+money(receipt.total)+'</strong><p>'+t('hero.d1')+'</p><p>'+t('code')+'</p><div class="pin">'+[...receipt.code].map((n,i)=>'<b style="--n:'+i+'">'+n+'</b>').join('')+'</div><small>'+t('guard')+'</small>'+button('download',icon('download')+t('download'))+button('preview',t('preview'),'text');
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
