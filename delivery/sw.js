self.addEventListener('push',e=>{
 const d=e.data?.json()?.data
 if(!d||!/^HA-[A-F0-9]{20}$/.test(d.tag))return
 e.waitUntil(self.registration.showNotification(d.title,{body:d.body,tag:d.tag,data:d.tag,icon:new URL('../icon-192.png',self.registration.scope).href,badge:new URL('badge.svg',self.registration.scope).href,vibrate:[150,90,150]}))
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
