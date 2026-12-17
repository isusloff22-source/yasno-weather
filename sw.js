// 2026.12.16.5. Regenerate SHA-256 (LF for text) and bump CACHE on release.
const CACHE='yasno-v53';
const SCOPE=new URL(self.registration.scope);
const DIGESTS={
  "index.html": "xwSdKvRlqnzAKNrOySprimOsfv9vUbq0i+VdtQxOVSw=",
  "alerts.js": "I2oSDN6g2yKJcM3IgwqqcTFCPBvHHBaPMKHNdKLzgrg=",
  "privacy.html": "cCQ93WyDuKI4P6S149U1JdLOLybaUVlWuyCS9agUgDg=",
  "manifest.json": "7s7iGyT1VJkqf9OK0n3G+cTm59pLiGz/9C/MKvnZYX4=",
  "moon-times.js": "ml3p7H94jS3BPmoevhIjztz5EqG+XKfhXeWDMhOpvSg=",
  "feedback.js": "CeoXI/tV7dF5cxy1CCEo7z1lQg22vlfLFxXjMDeGs3A=",
  "favorites.js": "9NJpvszemyQYYU4dD649brkNpzkZTdMufOjJPcmsUHQ=",
  "favorites.css": "xpw1ay67LdeP6kZ62vEm5lBEQkT3kxsEptZOOhoyf+0=",
  "comfort.js": "UfuHI8tbk36mQ2KXo0TMXKNztVXyqGd+ob4Jnn4iRuI=",
  "comfort.css": "4S+uutBV4V78qFDlHnp0NQdP8GjKCd39QMbrEUL8GjA=",
  "settings-copy.js": "InQwgmfiC2e95OwCVZY5qND7PMsIx3pJtvFOfm9UPIs=",
  "settings.js": "uITTJZ2iPSiqoWR/jl38xcRNk2KRfcXs9EbuO/YfbNQ=",
  "settings.css": "hx5l0yaHM0C/5alQa+VZJpldBS9/YSOQpShbIHOoRWY=",
  "day-details-copy.js": "M8V+f1hrR4RQ7Iu0sYSEsZRjaOIPsBXjX378Ih0hHHE=",
  "day-details.js": "IvXhnYJwzauUjJQFJtEnOIkcR4snoKTlZeHvo3DIRoE=",
  "day-details.css": "l/CbFCw439cT8czCSctmBKO/sgyPOCm4zsy1rqtE5w8=",
  "ui-motion.js": "Ss1fu8Mb5whnixG7dXurgejVrqvDeizCns2S5li8kys=",
  "ui-motion.css": "VosfDw78MUCT9lutgyWqIOIF8yhV+wL78gp6SOCM+kM=",
  "icon-192.png": "tmaxjx2tATbhz2pnFADdJ0xehbWKu6l0fxQcTQpoMF4=",
  "icon-512.png": "E8RccLjU5M8aviIu0lUsgTbOnEiEPscX8qPhuoiYtVA="
};
const shell=new Map(Object.keys(DIGESTS).map(file=>[new URL(file,SCOPE).pathname,file]));
shell.set(SCOPE.pathname,'index.html');
async function getAsset(file){
 const url=new URL(file,SCOPE);
 url.searchParams.set('build',CACHE);
 const response=await fetch(url,{cache:'reload'});
 if(!response.ok)throw Error('Missing '+file);
 const bytes=file.endsWith('.png')?await response.clone().arrayBuffer():
  new TextEncoder().encode((await response.clone().text()).replace(/\r\n/g,'\n'));
 const digest=await crypto.subtle.digest('SHA-256',bytes);
 if(btoa(String.fromCharCode(...new Uint8Array(digest)))!==DIGESTS[file])throw Error('Mixed release: '+file);
 return [new URL(file,SCOPE).href,response];
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 // Only populate a new cache after every response matches this release.
 const assets=await Promise.all(Object.keys(DIGESTS).map(getAsset));
 const cache=await caches.open(CACHE);
 try{for(const [url,response] of assets)await cache.put(url,response);}
 catch(error){await caches.delete(CACHE);throw error;}
 // Wait for all windows to close or the user's explicit Apply action.
})()));
self.addEventListener('message',event=>{
 if(event.data?.type==='SKIP_WAITING')event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 const names=await caches.keys();
 await Promise.all(names.filter(name=>/^yasno-v\d+$/.test(name)&&name!==CACHE).map(name=>caches.delete(name)));
})()));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==SCOPE.origin||!shell.has(url.pathname))return;
 const file=shell.get(url.pathname);
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const hit=await cache.match(new URL(file,SCOPE).href,{ignoreVary:true});
  if(hit)return hit;
  const [key,response]=await getAsset(file);
  try{await cache.put(key,response.clone());}catch{}
  return response;
 })());
});
