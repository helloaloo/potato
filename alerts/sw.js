self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
// Scoped only to /alerts/. Data-only FCM web push. No customer page caching.
self.addEventListener('push',event=>{
 let data;
 try{data=event.data.json().data}catch{return}
 if(!data||!/^HA-[A-F0-9]{20}$|^helloaloo-test$/.test(data.tag)||typeof data.body!=='string')return;
 const icon=new URL('../icon-192.png',self.registration.scope).href;
 event.waitUntil(showAlert(data.tag==='helloaloo-test'?'HelloAloo · Test':(['HelloAloo · Missing code','HelloAloo · Owner delivery','HelloAloo · Code locked','HelloAloo · Delivered'].includes(data.title)?data.title:'HelloAloo · New order'),{
  body:data.body.slice(0,120),icon,tag:data.tag,vibrate:[160,100,160],renotify:data.title==='HelloAloo · Missing code'
 },data.tag));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 if(/^HA-[A-F0-9]{20}$/.test(event.notification.tag)){
  const url=new URL('../delivery/#order='+event.notification.tag,self.registration.scope).href;
  event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async wins=>{
   const tab=wins.find(w=>w.url.startsWith(url.split('#')[0]))
   if(!tab)return self.clients.openWindow(url)
   await tab.focus();tab.postMessage({order:event.notification.tag})
  }));return;
 }
 const url=self.registration.scope;
 event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(windows=>{
  const tab=windows.find(w=>w.url===url||w.url===url+'index.html');
  return tab?tab.focus():self.clients.openWindow(url);
 }));
});

async function showAlert(title,options,ref){
 let custom=false
 if(/^HelloAloo · (Missing code|New delivery|Owner delivery|New order|Test)$/.test(title)){
  try{
   const scope=new URL('../delivery/',self.registration.scope).href
   const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true})
   const eligible=tabs.filter(w=>w.url.startsWith(scope))
   const tab=eligible.find(w=>w.focused)||eligible.find(w=>w.visibilityState==='visible')||eligible[0]
   if(tab)custom=await new Promise(resolve=>{
    const channel=new MessageChannel()
    channel.port1.onmessage=e=>resolve(e.data===true)
    setTimeout(()=>resolve(false),2200)
    tab.postMessage({alert:ref,until:Date.now()+2000},[channel.port2])
   })
  }catch{}
 }
 if(custom){delete options.vibrate;options.silent=true}
 return self.registration.showNotification(title,options)
}
