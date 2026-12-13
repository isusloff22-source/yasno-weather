// 2026.12.13.6. Regenerate SHA-256 (LF for text) and bump CACHE on release.
const CACHE='yasno-v48';
const SCOPE=new URL(self.registration.scope);
const DIGESTS={
  "index.html": "YuTLzX0BvYlgB7OLm47JSQpTPb8d8WGH2nRLrQx5+DY=",
  "privacy.html": "DJh9Qa4J58wNe8CGNQKKixIucfcCQKGN4/UeN9W2b6o=",
  "manifest.json": "7s7iGyT1VJkqf9OK0n3G+cTm59pLiGz/9C/MKvnZYX4=",
  "moon-times.js": "ml3p7H94jS3BPmoevhIjztz5EqG+XKfhXeWDMhOpvSg=",
  "feedback.js": "CeoXI/tV7dF5cxy1CCEo7z1lQg22vlfLFxXjMDeGs3A=",
  "favorites.js": "9NJpvszemyQYYU4dD649brkNpzkZTdMufOjJPcmsUHQ=",
  "favorites.css": "xpw1ay67LdeP6kZ62vEm5lBEQkT3kxsEptZOOhoyf+0=",
  "comfort.js": "WS/4V65LH1MIo34cpVd3luXA13a2Owt9C5K7x+vR1o0=",
  "comfort.css": "4S+uutBV4V78qFDlHnp0NQdP8GjKCd39QMbrEUL8GjA=",
  "settings-copy.js": "kd0/Y3W4ouIG8CvtT3Bc38w3lj6QJwuK+3KhLB91jwY=",
  "settings.js": "fjK17XzXPsypUrI/ynRSmeaUicPCUdxP3le9dxyOEJY=",
  "settings.css": "DFbBswDQWebBd6HIqmIxoMRIcC+Ladq7HXDK/wUHxeA=",
  "day-details-copy.js": "M8V+f1hrR4RQ7Iu0sYSEsZRjaOIPsBXjX378Ih0hHHE=",
  "day-details.js": "NexpNcqk2Q2hZa5xPq+YSCyns63hFKhof+gzJtEpO5c=",
  "day-details.css": "l/CbFCw439cT8czCSctmBKO/sgyPOCm4zsy1rqtE5w8=",
  "ui-motion.js": "5jTQY5uzQyP4ppPn/ZJwI7Sgnxp9HbPS5/FJpGFzzSM=",
  "ui-motion.css": "wOWA3TWOkhRDCfzLL2cZ3MYb7JVMwEIO83kPJluqChA=",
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
