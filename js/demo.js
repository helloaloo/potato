// Local preview only. No API calls, auth tokens or merchant credentials.
(() => {
 const cfg=window.HELLOALOO_CONFIG, key='ha.checkout.v2';
 const enabled=cfg.localDemo && !cfg.checkoutEnabled &&
   (location.protocol==='file:' || ['localhost','127.0.0.1','[::1]'].includes(location.hostname));
 const digits=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>v%10).join('');
 function begin(id){
   if(!enabled || !Object.hasOwn(cfg.products,id))return false;
   try{
     sessionStorage.setItem(key,JSON.stringify({id,ref:'DEMO-'+digits(8),until:Date.now()+1800000}));
     return true;
   }catch{return false}
 }
 function current(id){
   if(!enabled)return null;
   try{
     const s=JSON.parse(sessionStorage.getItem(key));
     return s?.id===id && s.until>Date.now()?s:null;
   }catch{return null}
 }
 function distance(lat,lon){
   const rad=Math.PI/180;
   const a=Math.sin((lat-cfg.latitude)*rad/2)**2+Math.cos(lat*rad)*Math.cos(cfg.latitude*rad)*Math.sin((lon-cfg.longitude)*rad/2)**2;
   return 12742000*Math.asin(Math.sqrt(Math.min(1,a)));
 }
 function classify(d,accuracy){
   if(!Number.isFinite(d+accuracy)||accuracy<0||d<0)return 'weak';
   if(d-accuracy>cfg.deliveryRadiusMetres)return 'outside';
   if(accuracy>150||d+accuracy>cfg.deliveryRadiusMetres)return 'weak';
   return 'inside';
 }
 function otp(){
   const code=digits(6), expires=Date.now()+180000;let tries=5;
   return {code,check(v){
     if(Date.now()>=expires||tries<=0)return 'expired';
     if(code===v){tries=0;return 'ok'}
     return --tries?'wrong':'expired';
   }};
 }
 window.DemoStore={enabled,begin,current,digits,distance,classify,otp,finish:()=>sessionStorage.removeItem(key)};
})();
