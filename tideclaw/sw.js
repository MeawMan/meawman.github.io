
const scope=self.registration.scope;
const prefix='meawman-'+encodeURIComponent(scope)+'-';
const version=prefix+'885c0a353032cde4278ce5f1';
const files=["NOTICE.txt", "assets/arenas/basket_pier.webp", "assets/arenas/delta0.png", "assets/arenas/delta1.png", "assets/arenas/delta2.png", "assets/arenas/delta3.png", "assets/arenas/delta4.png", "assets/arenas/delta5.png", "assets/arenas/delta6.png", "assets/arenas/delta7.png", "assets/arenas/story_1.png", "assets/arenas/story_18.png", "assets/arenas/story_24.png", "assets/arenas/story_6.png", "assets/arenas/story_breach.png", "assets/arenas/story_chorus.png", "assets/audio/opening.wav", "assets/bell.svg", "assets/creator.svg", "assets/icon-192.png", "assets/icon-512.png", "assets/p/03de4bf07bc13b6b499f7328.webp", "assets/p/145ffa1426a29e1163fbaf1b.png", "assets/p/19f175606960ec16e8819e0b.webp", "assets/p/1ac527a6f38b36b2ab967de8.webp", "assets/p/1b4863535aef650fe72f8023.webp", "assets/p/256f5ba17ef60d3ee04bc227.webp", "assets/p/298093179d38868d5fb3696e.png", "assets/p/2da3b6f3fea0daec232230a6.webp", "assets/p/30577c80c5611edf072b6bc9.webp", "assets/p/33ae43956665e612aeeed082.webp", "assets/p/38727f13bc0a0fa6b778fe4b.webp", "assets/p/3ed42fa41365d3b75c7547db.webp", "assets/p/44ec34fb6890038a577cd37f.webp", "assets/p/535de7aa6b40b6d7a6583b63.webp", "assets/p/5931c80f9870e7abdd4032bf.webp", "assets/p/5c37763abe1a279d4525efcb.webp", "assets/p/6ac7a03b00a6ba2dacae95e5.webp", "assets/p/70464fcce27c8ba56664e3f1.webp", "assets/p/7112bb4c5b78951bc1404a41.webp", "assets/p/7e2552f3594e92d7c70d033b.webp", "assets/p/8413b1e9ce9b813997d7c664.bin", "assets/p/89881e1bea9c0dbac90521a6.webp", "assets/p/99c4228811ce8d08aec49d01.png", "assets/p/9a0565023b4ab34fbd6733e7.webp", "assets/p/a5e08be80454462d55906f76.webp", "assets/p/ad65259bdc4f87bd4e6884c4.webp", "assets/p/ae5109c3dcb03b120fcb17e8.webp", "assets/p/af681381ac0b6aa843e74d10.webp", "assets/p/b5e6ef7757efad9f908e0717.webp", "assets/p/c27daeb2f51e88a8aac97d67.webp", "assets/p/c49210d30b3ec2b9dc777248.webp", "assets/p/cde9b574f98a51749e0c1e11.webp", "assets/p/d71cc797913529c51ce836f1.webp", "assets/p/dd8acd085ee3c288f4b1e777.png", "assets/p/e3e3b9f3e1f90d2b5d34c095.webp", "assets/p/e460832d75e44c3f055ceae1.webp", "assets/p/f736b5856e748ad2217a5f2e.webp", "assets/tideclaw-crest.png", "assets/tideclaw.svg", "fighters.css", "game.min.js", "index.html", "keysettings.css", "manifest.webmanifest", "mobile.css", "online.css", "peer.min.js", "rounds.css", "styles.css", "updates.css"];
const urls=new Set(files.map(f=>new URL(f,scope).href));
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(version);
  try{
    for(let i=0;i<files.length;i+=3){
      await cache.addAll(files.slice(i,i+3).map(f=>new Request(new URL(f,scope),{cache:'no-cache',priority:'low'})));
    }
  }catch(error){
    await caches.delete(version);
    throw error;
  }
})()));
self.addEventListener('message',e=>{
  if(e.data?.type!=='tc-apply'||!e.ports[0])return;
  e.waitUntil((async()=>{
    const peers=await self.clients.matchAll({includeUncontrolled:true,type:'window'});
    const busy=peers.some(c=>c.url.startsWith(scope)&&c.id!==e.source.id);
    if(busy||e.data.version!=='2.4.0'){e.ports[0].postMessage('wait');return;}
    await self.skipWaiting();
    e.ports[0].postMessage('ok');
  })());
});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const name of await caches.keys()){
    if(name.startsWith(prefix) && name!==version)await caches.delete(name);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  url.search='';
  if(url.href===scope)url.pathname+='index.html';
  if(urls.has(url.href))e.respondWith(caches.open(version).then(async cache=>
    await cache.match(url.href) || fetch(e.request)));
});
