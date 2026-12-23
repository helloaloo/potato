const $=id=>document.getElementById(id);
const status=text=>$('status').textContent=text;
const messages={pair:'Code invalid or expired. Generate a fresh code in Apps Script.',full:'Two phones are already paired. Remove an old device in Script Properties first.'};
async function post(data){
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),22000);
 try{
  const r=await fetch(HELLOALOO_CONFIG.ordersUrl,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},
   body:JSON.stringify({action:'pairPhone',...data}),credentials:'omit',signal:abort.signal});
  if(!r.ok)throw Error();
  const out=await r.json();
  if(!out.ok)throw Object.assign(Error(),{hint:messages[out.code]||'Update your Apps Script web app deployment and retry.'});
  return out;
 }finally{clearTimeout(timer)}
}
try{if(localStorage.getItem('ha-owner-paired'))status('Previously paired on this browser. Check Apps Script for current device access.')}catch{}
$('pair').onsubmit=async ev=>{
 ev.preventDefault();
 const pin=$('pin').value.trim().toLowerCase();
 if(!/^[a-f0-9]{20}$/.test(pin))return status(messages.pair);
 if(!window.isSecureContext||!('Notification' in window)||!('serviceWorker' in navigator)||!('PushManager' in window))return status('Use Chrome on Android over HTTPS outside incognito mode.');
 $('start').disabled=true;
 try{
  const perm=await Notification.requestPermission();
  if(perm!=='granted')return status('Allow notifications in Chrome site settings and Android settings, then retry.');
  status('Checking your code…');
  const {key}=await post({pin,stage:'key'});
  if(!/^B[A-Za-z0-9_-]{86}$/.test(key))throw Error();
  const [{initializeApp},{getMessaging,isSupported,getToken}]=await Promise.all(['app','messaging'].map(x=>import('https://www.gstatic.com/firebasejs/12.7.0/firebase-'+x+'.js')));
  if(!await isSupported())return status('Web push is unavailable in this browser.');
  const app=initializeApp(self.HelloFirebase);
  await navigator.serviceWorker.register('./sw.js',{scope:'./'});
  const registration=await navigator.serviceWorker.ready;
  const token=await getToken(getMessaging(app),{vapidKey:key,serviceWorkerRegistration:registration});
  if(!token)throw Error();
  const saved=await post({stage:'save',token,pin});
  $('pin').value='';$('pair').hidden=true;
  try{localStorage.setItem('ha-owner-paired','1')}catch{}
  status('Phone '+saved.slot+' paired. Run testOwnerPush in Apps Script to check delivery.');
 }catch(e){status(e.hint||'Pairing failed. Check your internet, Firebase web push key and Apps Script deployment. Try again.')}
 finally{$('start').disabled=false}
};
