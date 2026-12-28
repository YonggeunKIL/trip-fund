/* 인터넷이 없어도 열리게 앱 파일을 저장해 둔다. 저장된 것을 먼저 보여주고, 뒤에서 새 버전을 받아 다음에 열 때 쓴다. */
const NAME='jpfund-1',FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('jpfund-')&&k!==NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||(u.origin!==location.origin&&!/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)))return;
  e.respondWith(caches.open(NAME).then(async c=>{
    const hit=await c.match(r,{ignoreSearch:u.origin===location.origin})||(r.mode==='navigate'?await c.match('./'):undefined);
    const net=fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net;
  }));
});
