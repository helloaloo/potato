(() => {
 const cfg=window.HELLOALOO_CONFIG, key='ha.checkout.cod5';
 const local=["localhost","127.0.0.1","[::1]"].includes(location.hostname)&&["http:","https:"].includes(location.protocol);
 const inHours=(ms=Date.now())=>{
   const h=new Date(ms+19800000).getUTCHours();
   return h>=11&&h<21;
 };
 const hosted=(local||location.protocol==='https:' && ['helloaloo.web.app','helloaloo.firebaseapp.com','helloaloo.github.io'].includes(location.hostname)) &&
   /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(cfg.ordersUrl);
 const enabled=hosted;
 function begin(id,available=inHours()){
   if((!local&&!available) || !enabled || !Object.hasOwn(cfg.products,id))return false;
   try{
     sessionStorage.setItem(key,JSON.stringify({id,token:Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>b.toString(16).padStart(2,'0')).join(''),until:Date.now()+1800000}));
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
   if(accuracy>1000||d+accuracy>cfg.deliveryRadiusMetres)return 'weak';
   return 'inside';
 }
 window.DemoStore={local,inHours,enabled,hosted,begin,current,distance,classify,finish:()=>sessionStorage.removeItem(key)};
})();
