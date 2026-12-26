// Offline support. build.js writes this file to sw.js and fills in the list of files and its mark.
// Pages come from the internet when there is one, so changes show at once. The big files have a mark in their address and never change.
const CACHE="gandalf-cf5b2372f7", FILES=["/index.html","/tests.html","/lessons.html","/books.html","/app.html","/icons/icon.svg","/styles.css?v=252edf335a","/site/base.js?v=7be6c4e0ca","/site/practice.js?v=41b3a8fb50","/site/exam.js?v=33a11b9077","/site/tests.js?v=d798667e32","/site/lessons.js?v=0a0c64b6c2","/site/books.js?v=c1a30d942d","/site/app.js?v=e6b8a4e3c6"];
const OUTSIDE=["https://cdn.jsdelivr.net","https://fonts.googleapis.com","https://fonts.gstatic.com"];
addEventListener("install",e=>{skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
addEventListener("activate",e=>e.waitUntil(caches.keys().then(all=>Promise.all(all.filter(k=>k.startsWith("gandalf-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>clients.claim())));
async function fresh(request,name,box=CACHE){ // internet first, the copy if that fails
  const cache=await caches.open(box);
  try{const r=await fetch(request);if(r.ok||r.type==="opaque")cache.put(name,r.clone());return r}
  catch(err){const r=await cache.match(name);if(r)return r;throw err}
}
addEventListener("fetch",e=>{
  const r=e.request, u=new URL(r.url);
  if(r.method!=="GET")return;
  if(u.origin===location.origin){
    if(r.mode==="navigate"){const page=u.pathname==="/"?"/index.html":u.pathname;if(page.endsWith(".html"))e.respondWith(fresh(r,page));return}
    if(u.pathname.startsWith("/site/")||u.pathname==="/styles.css"||u.pathname.startsWith("/icons/"))e.respondWith(caches.match(r).then(hit=>hit||fetch(r)));
    return;
  }
  if(u.origin==="https://ka.wikisource.org")e.respondWith(fresh(r,r,"books")); // an opened book can be read again without internet, also after an update of the site
  else if(u.origin==="https://fonts.gstatic.com")e.respondWith(caches.match(r).then(hit=>hit||fresh(r,r)));
  else if(OUTSIDE.includes(u.origin))e.respondWith(fresh(r,r));
});
