/* 앱 화면은 인터넷에서 새로 받고, 3초 안에 안 오면 저장해 둔 것을 쓴다. 그림과 글꼴은 저장된 것을 먼저 쓴다. */
const NAME='jpfund-2',FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('jpfund-')&&k!==NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||(u.origin!==location.origin&&!/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)))return;
  e.respondWith(caches.open(NAME).then(async c=>{
    if(r.mode==='navigate'&&u.origin===location.origin){
      const old=await c.match('./'),net=fetch(u.origin+u.pathname,{cache:'no-cache'}).then(x=>{if(!x.ok||x.redirected)throw 0;c.put('./',x.clone());return x});
      if(!old)return net.catch(()=>fetch(r));
      net.catch(()=>{});
      return Promise.race([net,new Promise(y=>setTimeout(()=>y(old),3000))]).catch(()=>old);
    }
    const hit=await c.match(r,{ignoreSearch:u.origin===location.origin})||(r.mode==='navigate'?await c.match('./'):undefined);
    const net=fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net;
  }));
});
