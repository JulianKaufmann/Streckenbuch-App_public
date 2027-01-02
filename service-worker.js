// Offline-Speicher der App. Programmteile (html, js, css, Bilder): zuerst aus dem Speicher – schnell und offline.
// Daten (*.json): zuerst online (höchstens 4 s warten), sonst aus dem Speicher – so kommt ein neuer Online-Stand ohne neue Version an.
const V='sbk-0.9.1',A=['./','index.html','anleitung.html','Anleitung_Anwender.pdf','styles.css','app.js','manifest.json','didok.json','strecken.json','online.json','fahrzeiten.json','karte.jpg','karte.json','strecken_info.json','koordinaten.json','radn_strecken.json','radn_typ.json','zuege.json','zug_bereiche.json','profil.json','gleis.json','barlow-400.woff2','barlow-500.woff2','barlow-700.woff2','barlow-400i.woff2','barlow-700i.woff2','barlow-lizenz.txt','logo-signet.png','logo-text.png','icon-192.png','icon-512.png','icon-android-512.png','icon-iphone-180.png'];
// cache:'reload' = frisch vom Server, nicht aus dem Zwischenspeicher des Browsers (sonst landet ein altes app.js in der neuen Version)
self.oninstall=e=>e.waitUntil(caches.open(V).then(c=>c.addAll(A.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sbk-')&&x!=V).map(x=>caches.delete(x)))).then(()=>clients.claim()));
// caches.has: Ist inzwischen eine neuere Version da, legt diese hier ihren gelöschten Speicher nicht wieder an
const net=q=>fetch(q).then(n=>{if(n.ok){const c=n.clone();caches.has(V).then(h=>h&&caches.open(V).then(x=>x.put(q,c)))}return n});
const old=q=>caches.match(q,{ignoreSearch:true});
self.onfetch=e=>{const q=e.request;if(q.method!='GET')return;
 if(new URL(q.url).pathname.endsWith('.json'))e.respondWith(new Promise(ok=>{let fertig=0;const s=r=>{if(!fertig&&r){fertig=1;ok(r)}};
  const t=setTimeout(()=>old(q).then(s),4000);
  net(q).then(n=>n.ok?(clearTimeout(t),s(n)):old(q).then(r=>s(r||n))).catch(()=>old(q).then(r=>s(r||Response.error())))}));
 else e.respondWith(old(q).then(r=>r||net(q)).catch(()=>caches.match('index.html')))};
