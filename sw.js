// 2026.12.26.2. Regenerate SHA-256 (LF for text) and bump CACHE on release.
const CACHE='yasno-v65';
const SCOPE=new URL(self.registration.scope);
const DIGESTS={
  "index.html": "t8sWPktz2TG+cct3YBIl6u+GPFFMGr9hVWE8oPXlJ74=",
  "privacy.html": "GO35wOo8ND2+Y8gyLbM+MYWptzyEDGsRJCGwBAhX6uc=",
  "manifest.json": "KRjJH5tD5cd9uQsi+6CbTGfUiB6vZV1+D8EXNIhX1vI=",
  "moon-times.js": "ml3p7H94jS3BPmoevhIjztz5EqG+XKfhXeWDMhOpvSg=",
  "feedback.js": "3sfuxS4PqZ/7ZiYF29ynYMuFTnyzZymC1o1jG3TnBLA=",
  "favorites.js": "9NJpvszemyQYYU4dD649brkNpzkZTdMufOjJPcmsUHQ=",
  "favorites.css": "xpw1ay67LdeP6kZ62vEm5lBEQkT3kxsEptZOOhoyf+0=",
  "comfort.js": "yJccg2+BYcixaOIWvU3x28/AEDQ4/6I+VaIdEAbcxHU=",
  "pollen.js": "2GzgTggi4IrUX2G9Hhp3vJ1rm9JK5Kb4FrsDT8IE0d4=",
  "warnings.js": "akSWJeEUy5oUAfusFplPiHv1QhoPXFNy+IbfXjNUB6M=",
  "comfort.css": "EucJpCuEtzuP5a5oHxxUsLAv2MzfZwS1R1bFmMkzcGw=",
  "settings-copy.js": "+zDLs4aWTfOm3kf+EUoO1qQI9JFT/oy77W/9xoRkzuU=",
  "settings.js": "y0kfg902N1fCR+xu+EJk7BGX+aLlpCZp7Ew8NUUKHv4=",
  "settings.css": "w8WzAEOelTCkKNjfkga02wWdLmfNvXGoOp9piX45gsE=",
  "day-details-copy.js": "M8V+f1hrR4RQ7Iu0sYSEsZRjaOIPsBXjX378Ih0hHHE=",
  "day-details.js": "nz3UXJRKuNXujM4LBcL10jVrvTBixwNwRVyrZ7Ahl9o=",
  "day-details.css": "363sCOxo5lwTvhFYog7RUY9W/HcQp8Nn6tniIR8J/OU=",
  "ui-motion.js": "Ss1fu8Mb5whnixG7dXurgejVrqvDeizCns2S5li8kys=",
  "ui-motion.css": "arPT+zKedwR+P1btDtmAhc35gB7jTcmGR18k2Zfn7+4=",
  "icon-192.png": "tmaxjx2tATbhz2pnFADdJ0xehbWKu6l0fxQcTQpoMF4=",
  "icon-512.png": "E8RccLjU5M8aviIu0lUsgTbOnEiEPscX8qPhuoiYtVA=",
  "fonts.css": "cUABMj+54c6G+EpCI064U5o7snfHLYiwdU33tcrOIvU=",
  "assets/fonts/README.txt": "hLwZ/U3Y/YVUxSq2Pq+F2ILRmsHg8HgqevzAwx+tQq0=",
  "assets/fonts/golos-text-OFL.txt": "/1MvnoeJ8Jqf3/w8CVTu37Cki+d7Li65D1+C5PNH9Qw=",
  "assets/fonts/golos-text-variable.woff2": "+2/KeVB8UaOWt4hrZ4mzeLwfWyJLeZeZH15Jg6W7fZ8=",
  "assets/fonts/jetbrains-mono-OFL.txt": "sv5eiYdZTp/9HSylKi9dc+uDNSQ4k8XWJUta1pJpWR0=",
  "assets/fonts/jetbrains-mono-variable.woff2": "FJPBY5pyQ6rdPhm/oiMoEpo9aQtj2L5LSSSXVgO8jFU=",
  "assets/fonts/unbounded-OFL.txt": "MeXU6DlV5xA8NFcN1JsFcO9JCAC9ZbQpI8DdAkRSY7M=",
  "assets/fonts/unbounded-variable.woff2": "Hku2oJGI3ybUZc+6wxj9CIDmotHAEO5cFBrgEn/jBoo="
};
const shell=new Map(Object.keys(DIGESTS).map(file=>[new URL(file,SCOPE).pathname,file]));
shell.set(SCOPE.pathname,'index.html');
async function getAsset(file){
 const url=new URL(file,SCOPE);
 url.searchParams.set('build',CACHE);
 const response=await fetch(url,{cache:'reload'});
 if(!response.ok)throw Error('Missing '+file);
 const bytes=/\.(png|woff2)$/.test(file)?await response.clone().arrayBuffer():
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
