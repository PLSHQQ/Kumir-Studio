const CACHE='kumir-studio-offline-v2';
const ROOT=new URL('./',self.registration.scope).href;
const HTML=new URL('index.html',ROOT).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const response=await fetch(HTML,{cache:'reload'});
  if(!response.ok)throw new Error('Cannot save editor');
  const cache=await caches.open(CACHE);
  await Promise.all([cache.put(ROOT,response.clone()),cache.put(HTML,response)]);
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  await Promise.all((await caches.keys()).filter(k=>k.startsWith('kumir-studio-offline-')&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url), rootUrl=new URL(ROOT), fileUrl=new URL(HTML);
  if(url.origin!==rootUrl.origin||![rootUrl.pathname,fileUrl.pathname].includes(url.pathname))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{const response=await fetch(event.request);if(!response.ok)throw new Error('Unavailable');event.waitUntil(Promise.all([cache.put(ROOT,response.clone()),cache.put(HTML,response.clone())]));return response;}
    catch{return (await cache.match(url.pathname===fileUrl.pathname?HTML:ROOT))||Response.error();}
  })());
});
