// Shows notifications for the Red Solutions app. No chat data is stored here.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{
  let d={};try{d=e.data.json()}catch{}
  e.waitUntil((async()=>{
    await self.registration.showNotification(d.title||'Red Solutions',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||undefined,data:{chat:d.chat||''}});
    if(d.badge)try{await self.navigator.setAppBadge?.()}catch{}
    for(const c of await self.clients.matchAll({type:'window',includeUncontrolled:true}))c.postMessage({refresh:true});
  })());
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();const chat=e.notification.data?.chat||'';
  e.waitUntil((async()=>{
    const c=(await self.clients.matchAll({type:'window',includeUncontrolled:true}))[0];
    if(c){await c.focus();c.postMessage({open:chat})}else await self.clients.openWindow('./'+(chat?'#c='+chat:''));
  })());
});
