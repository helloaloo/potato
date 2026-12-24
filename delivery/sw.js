self.addEventListener('push',e=>{
 const d=e.data?.json()?.data
 if(!d||!/^HA-[A-F0-9]{20}$/.test(d.tag))return
 e.waitUntil(showAlert(d.title,{body:d.body,tag:d.tag,data:d.tag,icon:new URL('../icon-192.png',self.registration.scope).href,badge:new URL('badge.svg',self.registration.scope).href,vibrate:[150,90,150]},d.tag))
})
self.addEventListener('notificationclick',e=>{
 e.notification.close()
 const url=self.registration.scope+'#order='+e.notification.data
 e.waitUntil(clients.matchAll({type:'window'}).then(async list=>{
 const tab=list.find(w=>w.url.startsWith(self.registration.scope))
 if(!tab)return clients.openWindow(url)
 await tab.focus();tab.postMessage({order:e.notification.data})
 }))
})

async function showAlert(title,options,ref){
 let custom=false
 if(/^HelloAloo · (New delivery|Owner delivery|New order)$/.test(title)){
  try{
   const scope=new URL('../delivery/',self.registration.scope).href
   const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true})
   const tab=tabs.find(w=>w.focused&&w.visibilityState==='visible'&&w.url.startsWith(scope))
   if(tab)custom=await new Promise(resolve=>{
    const channel=new MessageChannel()
    channel.port1.onmessage=e=>resolve(e.data===true)
    setTimeout(()=>resolve(false),1000)
    tab.postMessage({alert:ref},[channel.port2])
   })
  }catch{}
 }
 if(custom){delete options.vibrate;options.silent=true}
 return self.registration.showNotification(title,options)
}
