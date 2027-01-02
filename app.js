const VER='0.9.1';   // Version der App; setzt tools/build_release.py, zusammen mit der im service-worker.js
const EINREICHEN='https://script.google.com/macros/s/AKfycbwMucMA7UEbzYPUDrl07iJY85dbrAdIEubiU0VqcXGNFNx6_istM3qTsczRi3Untr4N/exec';   // Adresse der Google-Web-App (https://script.google.com/macros/s/…/exec), siehe drive/Code.gs. Darf öffentlich sein: Man kann dort nur Strecken abgeben, nichts lesen oder ändern. Leer = Einreichen ausgeschaltet
const F=['einfahrt','abschnE','betriebspunkt','halteort','abschnA','ausfahrt','bemerkung'],H=['Einfahrt','Abschnitt einfahrseitig','Betr. Punkt','Halteort','Abschnitt ausfahrseitig','Ausfahrt','Bemerkung'],WD=[14,9,16,13,9,15,24],FL=['einfahrt','abschnE','halteort','abschnA','ausfahrt','bemerkung'];
const CH='<svg viewBox="0 0 32 21" width="22" height="15" style="vertical-align:-2px"><path d="M0.4,17.2L1.4,14.5L3.4,11.3L4.0,9.2L5.6,7.9L7.2,6.2L7.5,3.5L11.1,2.6L14.4,2.9L17.4,2.3L18.5,0.4L19.8,1.5L22.4,1.9L25.0,3.5L25.4,5.5L24.5,7.5L25.2,7.9L27.2,8.0L31.1,9.0L31.4,10.1L31.3,12.3L29.1,12.5L28.7,16.0L23.9,14.7L22.2,15.7L21.2,20.2L19.5,18.0L17.4,16.0L15.2,16.0L12.7,19.3L8.7,19.7L6.8,18.0L6.2,14.6L4.1,14.5L2.1,15.5Z" fill="#c8102e"/></svg>',MR=1.425;   // MR = Seitenverhaeltnis von karte.jpg
const SIG='<svg class="sgi" viewBox="0 0 24 52" width="12" height="26" aria-hidden="true"><polygon points="7,1.5 17,1.5 22.5,7 22.5,38 17,43.5 7,43.5 1.5,38 1.5,7" fill="#111" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/><circle cx="12" cy="11.5" r="4" fill="#3d3d3d"/><circle cx="12" cy="22.5" r="4" fill="#e8382d"/><circle cx="12" cy="33.5" r="4" fill="#3d3d3d"/><rect x="10" y="44.5" width="4" height="7" fill="#cfd6df"/></svg>',SGH=l=>`<span class="sg" title="Abschnitt ${l=='E'?'einfahrseitig':'ausfahrseitig'}">${SIG}${l}</span>`;
// Info-Knopf in jeder Kopfzeile ausser im Führerstand, immer ganz rechts: öffnet die Anleitung. Die Einzeldatei am PC hat das PDF nicht dabei und nimmt das veröffentlichte
const PDF=(window.EMBED?'https://juliankaufmann.github.io/Streckenbuch-App_public/':'')+'Anleitung_Anwender.pdf';
const INFO=`<a class="info" href="${PDF}" target="_blank" rel="noopener" title="Anleitung (PDF)" aria-label="Anleitung öffnen"><svg viewBox="0 0 40 40" width="38" height="38"><rect width="40" height="40" rx="2.6" fill="#2d327d"/><circle cx="20" cy="20" r="15" fill="#fff"/><g fill="#2d327d"><circle cx="20" cy="10.5" r="3.2"/><path d="M17.2 15.1h5.6v15.5h-5.6z"/><rect x="14.6" y="15.1" width="6" height="1.3" rx=".65"/><rect x="14.6" y="29.9" width="10.9" height="1.3" rx=".65"/></g></svg></a>`;
const NACHT=()=>`<button data-a="night" title="Nachtmodus" aria-label="Nachtmodus" aria-pressed="${!!S.night}"><svg class="mond" viewBox="0 0 22 22"><path d="M18.5 13.5A8 8 0 1 1 8.5 3.5A6.5 6.5 0 0 0 18.5 13.5Z"/></svg></button>`;
const SAT='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="6" height="6" transform="rotate(45 12 12)"/><path d="M4 4l4 4M16 16l4 4M5 12a7 7 0 0 1 7-7M2 12a10 10 0 0 1 10-10"/></svg>';
const UHR='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>';
const SPI='<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M2.5 2.500H14L17.500 6V17.500H2.500z"/><path d="M6 2.500V7h6.500V2.500M5.500 17.500V11h9V17.500"/></svg>',PKI='<svg class="ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5.200H17M7.500 5V2.700H12.500V5M4.700 5.200L5.600 17.500H14.400L15.300 5.200M8.300 8.500V14.300M11.700 8.500V14.300"/></svg>';   // Speichern, Papierkorb
const CC0={col:{o:'#ffb300',g:'#7ddc7d',r:'#ff6b6b',m:'#c77dff',b:'#6bb5ff'},kw:{o:['!','Bremsprobe','Langsamfahrt','Handweiche','Flugschnee','Kein ASig','Kein Ausfahrsignal','2. Abschnitt','Auf den rechten Gleisen','Gefährlich','Handweichenbereich','Letzte W','Pfeiftafel','ZUB','Zwerg'],g:['Y','FSM','ASig','Eigenes VS','ASig ≠ VS','**','** zu 3. Abschnitt','** zu Ausfahrt','+1Abschnitt','1. Abschnitt','2x FSM','3. Abschnitt','ASig steht für sich','ASig≠ VS','Abschn. Einfahrt','Deck. E.P.','DS* an Tunneldecke','ESig ≠ VS','Gl.2 Gruppensignal','Gruppensignal','Im2','Sperrsignal','Spw.','VS für Block'],r:['km','V-Schwelle','Bue','200m n. ESig','30 a.P.','50 a.P.','Asig R','DKW','EinfW','EVorSig Bremsen','K im Tunnel','km 101.0','Km 87.4','kmkm','Wäudli 100'],m:['GSM R','GSM-R','Public'],b:[]},nm:{o:'Hinweise und Gefahren',g:'Signale und Infos zu Signalen',r:'Geschwindigkeitsschwellen',m:'Funk (GSM-R, Public)',b:'Weiteres'}};
const $=s=>document.querySelector(s),E=t=>document.createElement(t),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const txt=v=>Array.isArray(v)?v.map(a=>a[0]).join(''):(v||'');
const sp=(t,c)=>`<span class="${c}">${esc(t)}</span>`;
let lp=null,lpAt=0,rxk='',rxc=null,SI=null,HS=[],FS=[],hcur=null,pfS;
const RXC=()=>{const k=JSON.stringify(S.cc.kw);if(k==rxk)return rxc;rxk=k;const ks=[],cs=[];for(const[c,l]of Object.entries(S.cc.kw))l.forEach(w=>{w=w.trim();if(w){ks.push(w);cs.push(c)}});const o=ks.map((w,i)=>i).sort((a,b)=>ks[b].length-ks[a].length);
 const q=w=>w.split(/\s+/).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('\\s*');
 return rxc=ks.length?{re:new RegExp(o.map(i=>(/^\w/.test(ks[i])?'(?<![\\wÄÖÜäöü])':'')+'('+q(ks[i])+')'+(/\w$/.test(ks[i])?'(?![\\wÄÖÜäöü])':'')).join('|'),'gi'),cs:o.map(i=>cs[i])}:{re:null}};
const hl=t=>{const R=RXC();if(!R.re)return esc(t);let o='',i=0;for(const m of t.matchAll(R.re)){const g=m.findIndex((x,j)=>j>0&&x!==undefined);o+=esc(t.slice(i,m.index))+sp(m[0],R.cs[g-1]);i=m.index+m[0].length}return o+esc(t.slice(i))};
const KWV=3,fmt=v=>hl(txt(v)),azf=v=>{const t=txt(v).trim();return t&&!/^-+$/.test(t)?sp(t,'g'):esc(t)};   // Farben nur aus den Schlagwörtern; AbschnE/AbschnA grün, sobald etwas drinsteht
const J=async f=>window.EMBED?window.EMBED[f]:await(await fetch(f)).json();
let db,S={zu:[],gl:{},pk:[],wf:null,fe:null,zh:false,kl:{},rtyp:{},wtyp:{},radj:new Map(),base:{routes:[],bps:{}},mine:{},pend:{},sel:[],hs:[],info:{},xy:{},radn:{},bps:{},nodes:new Set(),adj:new Map(),zg:{p:[],z:{}},zb:[],msel:[],mrev:false,zq:'',cc:null,am:'aus',gs:'',gc:'g0',names:false,z:100,routes:[],favs:[],ztyp:{},didok:{},fz:{},q:'',sort:'buch',onlyFav:false,night:false,map:false},cur=null,idx=0,edit=false,cab=false,timer=null;
const dbo=()=>new Promise(r=>{const q=indexedDB.open('sbk',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>r(q.result)});
const get=k=>new Promise(r=>{const q=db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>r(q.result)});
const put=(k,v)=>new Promise(r=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=r});
const save=auto=>{S.mine=diff();bkTick(auto);return put('mine',S.mine)},clone=o=>o===undefined?o:JSON.parse(JSON.stringify(o));
const lks=s=>s.links||(s.link?[{t:s.link,z:s.ziel||s.link}]:[]);
//CORE  Zentraler Betriebspunkt-Speicher: Einfahrseite pro Herkunft, Kern (Halteort) pro Herkunft, Ausfahrseite pro Ausfahrrichtung
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const DM={Northbound:'N',Southbound:'S',Eastbound:'O',Westbound:'W'};
const KORR={OBM:'OM',SIG:'SIGN',FRUT:'FR',BNWK:'BNWD'};   // Kürzel-Korrekturen zum Word-Streckenbuch (Obermatt, Signau, Frutigen, Bern Wankdorf)
const near=(a,b)=>!a||!b||Math.hypot((b[1]-a[1])*Math.cos(a[0]*Math.PI/180),b[0]-a[0])*111<70;   // Nachbarn über 70 km gelten als Datenfehler (längster echter Abschnitt: Gotthard-Basistunnel 61 km)
const vec=(a,b)=>[(b[1]-a[1])*Math.cos(a[0]*Math.PI/180),b[0]-a[0]];
const cmp=v=>Math.abs(v[1])>=Math.abs(v[0])?(v[1]>0?'N':'S'):(v[0]>0?'O':'W');   // Himmelsrichtung eines Vektors
const rich=(a,b)=>cmp(vec(a,b));
const PF={r:['halteort'],e:['einfahrt','abschnE'],a:['abschnA','ausfahrt','bemerkung']},FP={halteort:'r',einfahrt:'e',abschnE:'e',abschnA:'a',ausfahrt:'a',bemerkung:'a'};   // Kern (Halteort, Typ, Notiz) / Einfahrseite / Ausfahrseite
const REC=(k,typ='H')=>({betriebspunkt:k,typ,einfahrt:'',abschnE:'',halteort:'',abschnA:'',ausfahrt:'',bemerkung:''});
const PREC=(k,part,typ='H')=>{const o={betriebspunkt:k};if(part=='r')o.typ=typ;PF[part].forEach(f=>o[f]='');return o};
function refOf(k,n){   // Benennung einer Seite nach dem nächsten Bahnhof in dieser Richtung (Haltestellen werden übersprungen)
 let prev=k,cur=n;for(let s=0;s<6&&S.typ[cur]=='H';s++){const a=S.xy[prev],b=S.xy[cur];if(!a||!b)break;const v=vec(a,b);let best=null,bc=.3;
  for(const m of S.adj.get(cur)||[]){if(m==prev||m==k)continue;const c=S.xy[m];if(!c||!near(b,c))continue;const w=vec(b,c),q=(w[0]*v[0]+w[1]*v[1])/((Math.hypot(...w)||1)*(Math.hypot(...v)||1));if(q>bc){bc=q;best=m}}
  if(!best)break;prev=cur;cur=best}return cur}
function sideOf(ks,i,d){   // Seite, über die die Fahrt ein- (d=-1) bzw. ausfährt (d=+1): der benachbarte Betriebspunkt der Strecke; '0' = Anfang/Ende
 const k=ks[i];let j=i+d;while(j>=0&&j<ks.length&&ks[j]!=null&&ks[j]==k)j+=d;return j<0||j>=ks.length||ks[j]==null?'0':ks[j]}
function sideName(k,id,end){   // Name einer Seite: immer der nächste Bahnhof laut RADN (Haltestellen übersprungen)
 if(id=='')return'';if(id=='0')return end?'Ende':'Start';return refOf(k,id)}
function keysFor(ks,i){   // Einfahrseite pro Herkunft; Kern (Halteort) pro Herkunft (Entscheid 24.12.2026; beginnt der Zug hier: pro Ausfahrrichtung); Ausfahrseite pro Ausfahrrichtung (Entscheid 16.12.2026)
 const k=ks[i],se=sideName(k,sideOf(ks,i,-1),0),sa=sideName(k,sideOf(ks,i,1),1),v=se=='Start'?'Start':'von '+se,w=k+'·'+v+'·'+(sa=='Ende'?'Ende':'nach '+sa);   // w = Weg (von X nach Y): nur noch für die Seiten am Anfang und Ende
 return{r:se=='Start'?w:k+'·'+v,e:se=='Start'?w+'·E':k+'·'+v+'·E',a:sa=='Ende'?w+'·A':k+'·nach '+sa+'·A'}}
function seqAdj(seqs){const m=new Map(),a=(x,y)=>(m.get(x)||m.set(x,new Set()).get(x)).add(y);for(const s of seqs)for(let i=1;i<s.length;i++){const x=s[i-1],y=s[i];if(x&&y&&x!=y){a(x,y);a(y,x)}}return m}
function calcNodes(r1){   // Nachbarschaften aus RADN und Word-Strecken: Grundlage für Benennung und Zugläufe
 const rs=[];for(const v of Object.values(S.radn))for(const r of v.routes)for(const b of r.blocks)rs.push(b.pts.map(p=>p.k));
 const ra=seqAdj(rs),wa=seqAdj(r1.map(r=>(r.stations||[]).map(s=>s.sep!=null?null:s.betriebspunkt)));
 const ok=(k,x)=>{const p=S.xy[k];return!p||!S.xy[x]||near(p,S.xy[x])};   // gleiche Grenze für Achsen, Benennung und Zugläufe
 S.radj=new Map();for(const[k,n]of ra)S.radj.set(k,new Set([...n].filter(x=>ok(k,x))));
 S.wtyp={};for(const r of r1)for(const s of r.stations||[])if(s.betriebspunkt){const k=KORR[s.betriebspunkt]||s.betriebspunkt;if(S.wtyp[k]!='B')S.wtyp[k]=s.typ=='B'?'B':'H'}
 S.typ={...S.wtyp,...(S.rtyp||{})};   // Bahnhof/Haltestelle: RADN massgebend (fett/kursiv), das Word nur für Punkte, die im RADN fehlen
 S.adj=new Map();for(const m of[ra,wa])for(const[k,n]of m){const t=S.adj.get(k)||S.adj.set(k,new Set()).get(k);n.forEach(x=>{if(ok(k,x))t.add(x)})}}
const toA=v=>Array.isArray(v)?v:[[v||'',null]],cat=(a,b)=>Array.isArray(a)||Array.isArray(b)?[...toA(a),['\n',null],...toA(b)]:a+'\n'+b;
function mergeInto(st,key,s,rid,log,part){const fl=part?PF[part]:FL,L=!part||part=='a'?lks(s):[];let o=st[key];
 if(!o){o=st[key]=part?PREC(s.betriebspunkt,part,s.typ||'H'):REC(s.betriebspunkt,s.typ||'H');fl.forEach(f=>o[f]=s[f]||'');if(L.length)o.links=clone(L);if(s.note&&(!part||part=='r'))o.note=s.note;const cf=(s.cf||[]).filter(f=>fl.includes(f));if(cf.length)o.cf=cf;o.src=[rid];return}
 o.src=o.src||[];
 fl.forEach(f=>{const a=txt(o[f]).trim(),b=txt(s[f]).trim();if(a==b||/^-+$/.test(a)&&/^-+$/.test(b))return;
  if(!a){o[f]=s[f];log.push([key,f,'ergänzt',o.src.join(', '),rid,b])}
  else if(!b)log.push([key,f,'übernommen',rid,o.src.join(', '),a]);
  else{o[f]=cat(o[f],s[f]);log.push([key,f,'Konflikt',[...o.src,rid].join(', '),'',a+'  |  '+b])}
  if(!(o.cf||(o.cf=[])).includes(f))o.cf.push(f)});
 if((!part||part=='r')&&s.typ=='B')o.typ='B';for(const e of L)if(!(o.links||(o.links=[])).some(x=>x.z==e.z))o.links.push(clone(e));if(s.note&&!o.note&&(!part||part=='r'))o.note=s.note;for(const f of s.cf||[])if(fl.includes(f)&&!(o.cf||(o.cf=[])).includes(f))o.cf.push(f);if(!o.src.includes(rid))o.src.push(rid)}
function conv(rs,st,log,notes={}){   // alte Strecken (mit kopierten Zeilen) -> Verweise auf den zentralen Speicher
 const out=rs.map(r=>{if(r.items)return{...r,direction:DM[r.direction]||r.direction};const ks=r.stations.map(s=>{if(s.sep!=null)return null;const k=(s.betriebspunkt||'').trim();return KORR[k]||k});
  const items=r.stations.map((s,i)=>{if(s.sep!=null)return{sep:s.sep};if(!ks[i]){const u='neu·'+uid(),K={r:u,e:u+'·E',a:u+'·A'};for(const p of'rea')mergeInto(st,K[p],{...s,betriebspunkt:''},r.id,[],p);return K}
   const K=keysFor(ks,i,r.id,r.direction),x={...s,betriebspunkt:ks[i],typ:S.typ[ks[i]]||s.typ,note:notes[ks[i]]||s.note};for(const p of'rea')mergeInto(st,K[p],x,r.id,log,p);return K});
  const o={...r,items,direction:DM[r.direction]||r.direction};delete o.stations;return o});
 for(const o of Object.values(st))delete o.src;return out}
function pathV7(routes,bps,fresh,log){const keysOf=it=>[it.r,it.e,it.a].filter(Boolean);   // Schlüssel aller Einträge neu berechnen (v6->v7: pro Weg; v7->v8: Ausfahrseite pro Ausfahrrichtung, Benennung nach RADN-Bahnhof); zusammengeführte Felder neu aus dem Original
 const st={},used=new Set(),rs=routes.map(r=>{const ks=r.items.map(it=>it.sep!=null?null:bps[it.r]?.betriebspunkt||null);
  return{...r,items:r.items.map((it,i)=>{if(it.sep!=null)return it;const p=(it.r||'').split('·');
   if(!ks[i]||p[0]=='neu'||p[0]=='kopie'||!it.e){keysOf(it).forEach(k=>{used.add(k);if(bps[k]&&!st[k])st[k]=bps[k]});return it}
   const K=keysFor(ks,i);
   for(const pt of'rea'){const ok=it[pt];if(!ok)continue;used.add(ok);const o=bps[ok];if(!o)continue;const x={...o},fr=fresh[K[pt]];x.cf=[];
    for(const f of PF[pt]){if(o.cf?.includes(f)&&fr){x[f]=fr[f];if(fr.cf?.includes(f))x.cf.push(f)}else if(o.cf?.includes(f))x.cf.push(f)}
    if(pt=='a'&&fr?.links&&!o.links)x.links=clone(fr.links);mergeInto(st,K[pt],x,r.id,log,pt)}
   return{...it,...K}})}});
 for(const[k,o]of Object.entries(bps))if(!used.has(k)&&!st[k])st[k]=o;for(const o of Object.values(st))delete o.src;return{bps:st,routes:rs}}
function typV8(bps){   // v7->v8: Typ (Bahnhof/Haltestelle) neu aus dem RADN, wo der gespeicherte Wert noch der aus dem Word ist (von Hand geänderte Typen bleiben)
 let n=0;for(const[key,o]of Object.entries(bps)){if(/·[EA]$/.test(key)||!o.typ)continue;const k=o.betriebspunkt,w=S.wtyp[k],t=S.rtyp?.[k];if(t&&w&&o.typ==w&&t!=w){o.typ=t;n++}}return n}
// ---- Zwei Ebenen: Online-Stand (für alle gleich, S.base) + eigene Änderungen (nur auf dem Gerät, S.mine)
const OG='Ohne Gruppe';   // Eigene Gruppierungen angelegt (S.og): Das Gerät merkt sich die Gruppe jeder Strecke selbst (og). Eine neue Online-Strecke kommt dann unter «Ohne Gruppe» statt in ihre Standard-Gruppe
const RP=['name','group','direction','nums','halte','sw'],same=(a,b)=>JSON.stringify(a??'')===JSON.stringify(b??'');   // RP = Streckendaten, die man selbst ändern kann
function diff(){   // eigene Änderungen = Unterschied zwischen dem angezeigten Stand und dem Online-Stand; pro Feld wird der Online-Wert zur Zeit der Bearbeitung gemerkt
 const R=S.routes.filter(r=>!r.flu||r.id==S.fe);   // flu: nur angeschaute Strecke aus Karte oder Zugnummer, wird erst beim Bearbeiten (S.fe) gespeichert
 const B=S.base,o={v:12,routes:{},del:[],order:R.map(r=>r.id),bps:{}},old=S.mine?.bps||{},bi=new Map(B.routes.map(r=>[r.id,r])),ids=new Set(o.order);
 for(const r of R){const b=bi.get(r.id);if(!b){o.routes[r.id]={own:clone(r)};continue}const d={};
  for(const p of RP)if(!same(r[p],b[p]))(d.p||(d.p={}))[p]=clone(r[p]);if(!same(r.items,b.items))d.items=clone(r.items);if(d.p||d.items)o.routes[r.id]=d}
 for(const b of B.routes)if(!ids.has(b.id))o.del.push(b.id);
 if(S.og)o.og=Object.fromEntries(R.filter(r=>!r.auto).map(r=>[r.id,r.group]));
 for(const[k,x]of Object.entries(S.bps)){const b=B.bps[k];if(!b){if(k.endsWith('·T')||Object.entries(x).some(([f,v])=>f!='betriebspunkt'&&f!='typ'&&txt(v).trim()))o.bps[k]={full:clone(x)};continue}   const fs={};   // leere Einträge braucht man nicht zu speichern
  for(const f of new Set([...Object.keys(x),...Object.keys(b)])){if(f=='cf'||same(x[f],b[f]))continue;const q=S.pend[k+'|'+f],was=old[k]?.f?.[f];
   fs[f]=q?(same(x[f],q.shown)?q.o:{v:clone(x[f]),b:clone(b[f]??'')})   // offener Konflikt: unverändert lassen bzw. gelöst
    :was&&same(x[f],was.v)?was:{v:clone(x[f]),b:clone(b[f]??'')}}       // seit der letzten Bearbeitung gleich bzw. neu bearbeitet
  if(Object.keys(fs).length)o.bps[k]={f:fs}}
 return o}
function overlay(m){   // angezeigter Stand = Online-Stand + eigene Änderungen. Hat sich ein Online-Wert geändert, den man selbst überschrieben hat: beide Werte, orange
 const B=S.base,bps=clone(B.bps);S.pend={};let n=0;
 for(const[k,x]of Object.entries(m.bps||{})){if(x.full){bps[k]=clone(x.full);continue}const o=bps[k];if(!o)continue;   // Eintrag gibt es online nicht mehr (Umbau): entfällt
  for(const[f,q]of Object.entries(x.f||{})){o.cf=(o.cf||[]).filter(c=>c!=f);
   if(!FL.includes(f)||same(o[f],q.b)){o[f]=clone(q.v);continue}
   const a=txt(q.v).trim(),c=txt(o[f]).trim(),sh=a&&c?cat(q.v,o[f]):a?q.v:o[f];if(a==c){o[f]=clone(q.v);continue}
   o[f]=clone(sh);o.cf.push(f);S.pend[k+'|'+f]={o:q,shown:clone(sh)};n++}
  if(!o.cf.length)delete o.cf}
 const R=m.routes||{},del=new Set(m.del||[]),rs=[];
 for(const b of B.routes){if(del.has(b.id))continue;const d=R[b.id],r=clone(b);if(d?.p)Object.assign(r,clone(d.p));if(d?.items)r.items=clone(d.items);if(m.og)r.group=m.og[b.id]??OG;rs.push(r)}
 for(const[id,d]of Object.entries(R))if(d.own&&!rs.some(r=>r.id==id))rs.push(clone(d.own));
 for(const r of rs)for(const it of r.items||[])if(it.r)for(const[p,k]of[['r',it.r],['e',it.e],['a',it.a]])if(k&&!bps[k])bps[k]=PREC(k.split('·')[0],p,S.typ?.[k.split('·')[0]]||'B');   // eigene Strecke zeigt auf einen Eintrag, den es online nicht mehr gibt: leer neu anlegen
 if(m.order){const ix=new Map(m.order.map((id,i)=>[id,i]));rs.sort((a,b)=>(ix.get(a.id)??1e9)-(ix.get(b.id)??1e9))}   // neue Online-Strecken kommen ans Ende ihrer Gruppe
 S.routes=rs;S.bps=bps;S.mine=m;S.og=!!m.og;return n}
const plainB=b=>{for(const o of Object.values(b||{}))for(const f of FL)if(Array.isArray(o[f]))o[f]=txt(o[f]);return b};   // Word-Farben am Eintrag weglassen (v9->v10): Farben kommen nur noch aus den Schlagwörtern
const plainMine=m=>{for(const x of Object.values(m?.bps||{})){if(x.full)plainB({x:x.full});for(const[f,q]of Object.entries(x.f||{}))if(FL.includes(f)){q.v=txt(q.v);q.b=txt(q.b)}}return m};
function typV10(b){   // Typ (Bahnhof/Haltestelle) gilt pro Betriebspunkt: eigener Eintrag «K·T», sobald er vom RADN/Word-Typ abweicht
 for(const[k,o]of Object.entries(b)){if(/·[EAT]$/.test(k)||!o.typ)continue;const K=o.betriebspunkt;if(K&&S.typ?.[K]&&o.typ!=S.typ[K]&&!b[K+'·T'])b[K+'·T']={betriebspunkt:K,typ:o.typ}}return b}
const rV11=k=>{const p=(k||'').split('·');return p.length==3&&p[1].startsWith('von ')&&(p[2].startsWith('nach ')||p[2]=='Ende')?p[0]+'·'+p[1]:k};   // v10->v11: Kern «K·von X·nach Y» -> «K·von X»
const mrg=(a,b)=>{const x=txt(a).trim(),y=txt(b).trim();return x==y||/^-+$/.test(x)&&/^-+$/.test(y)||!y?[a,0]:!x?[b,0]:[cat(a,b),1]};   // zwei Werte zusammenführen: [Wert, Konflikt?]
function haltV11(routes,bps){   // v10->v11: Halteort (und Notiz) pro Herkunft statt pro Weg. Gleiche Herkunft, verschiedene Werte -> beide, orange
 const st={};for(const[k,o]of Object.entries(bps||{})){const n=/·[EAT]$/.test(k)?k:rV11(k),t=st[n];if(!t){st[n]=o;continue}
  for(const f of['halteort','note']){const[v,c]=mrg(t[f],o[f]);if(v!=null&&v!=='')t[f]=v;if(c&&f=='halteort'&&!(t.cf||(t.cf=[])).includes(f))t.cf.push(f)}
  for(const f of o.cf||[])if(!(t.cf||(t.cf=[])).includes(f))t.cf.push(f);if(o.typ=='B')t.typ='B'}
 return{routes:(routes||[]).map(r=>r.items?{...r,items:r.items.map(it=>it.r?{...it,r:rV11(it.r)}:it)}:r),bps:st}}
function mineV11(m){   // eigene Änderungen umstellen: Felder gleicher Herkunft zusammenführen; Schlüssel mit Konflikt in m.k11 (werden orange)
 if(!m)return m;const bps={},k11=[];
 for(const[k,x]of Object.entries(m.bps||{})){const n=/·[EAT]$/.test(k)?k:rV11(k),t=bps[n];if(!t){bps[n]=x;continue}
  if(x.full||t.full){const F=t.full||{betriebspunkt:k.split('·')[0]},X=x.full||{};if(!t.full){for(const[f,q]of Object.entries(t.f||{}))F[f]=q.v;bps[n]={full:F}}
   for(const[f,q]of Object.entries(x.f||{}))X[f]=q.v;for(const f of['halteort','note']){const[v,c]=mrg(F[f],X[f]);if(v!=null)F[f]=v;if(c)k11.push(n)}continue}
  for(const[f,q]of Object.entries(x.f||{})){const o=(t.f||(t.f={}))[f];if(!o){t.f[f]=q;continue}const[v,c]=mrg(o.v,q.v),[b]=mrg(o.b,q.b);t.f[f]={v,b};if(c)k11.push(n)}}
 const R={};for(const[id,d]of Object.entries(m.routes||{})){const y=clone(d);if(y.own)y.own=haltV11([y.own],{}).routes[0];if(y.items)y.items=y.items.map(it=>it.r?{...it,r:rV11(it.r)}:it);R[id]=y}
 return{...m,v:12,bps,routes:R,k11}}
const feldV12=x=>{const n=f=>f=='aze'?'abschnE':f=='aza'?'abschnA':f;   // v11->v12: Felder heissen abschnE/abschnA (früher aze/aza), auch in der Liste der orangen Felder (cf)
 return Array.isArray(x)?x.map(feldV12):x&&typeof x=='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[n(k),k=='cf'&&Array.isArray(v)?v.map(n):feldV12(v)])):x};
const definitiv=(bps,ok)=>{for(const[q,v]of Object.entries(ok||{})){const[k,f]=q.split('|'),o=bps[k];if(!o?.cf||txt(o[f])!==v)continue;o.cf=o.cf.filter(c=>c!=f);if(!o.cf.length)delete o.cf}return bps};   // vom Nutzer bestätigte Felder (strecken.json «definitiv»): nicht mehr orange, solange der Wert gleich ist
function sameWay(y,B){   // alte ganze Kopie: Strecke, die sich vom Online-Stand nur durch weggefallene oder neue Punkte unterscheidet (Umbau, z. B. Bern West), nimmt den neuen Online-Weg
 const sq=(r,b)=>r.items.map(it=>it.sep!=null?'|':b[it.r]?.betriebspunkt||'?');
 for(const r of y.routes){const b=B.routes.find(x=>x.id==r.id);if(!b||same(r.items,b.items))continue;const o=sq(r,y.bps),n=sq(b,B.bps);
  if(same(o.filter(k=>n.includes(k)),n.filter(k=>o.includes(k))))r.items=clone(b.items)}}
//ENDCORE

const ensureP=(key,k,part)=>{if(!S.bps[key])S.bps[key]=PREC(k,part,S.typ[k]||'B');return key};
const view=r=>r.items.map(it=>{if(it.sep!=null)return it;const c=S.bps[it.r]||(S.bps[it.r]=PREC(it.r.split('·')[0],'r')),e=it.e?S.bps[it.e]||(S.bps[it.e]=PREC(c.betriebspunkt,'e')):c,a=it.a?S.bps[it.a]||(S.bps[it.a]=PREC(c.betriebspunkt,'a')):c;
 return{betriebspunkt:c.betriebspunkt,typ:S.bps[c.betriebspunkt+'·T']?.typ||c.typ,note:c.note,halteort:c.halteort,einfahrt:e.einfahrt,abschnE:e.abschnE,abschnA:a.abschnA,ausfahrt:a.ausfahrt,bemerkung:a.bemerkung,links:a.links,cf:[...(c.cf||[]).filter(f=>f=='halteort'||!it.e),...(e===c?[]:(e.cf||[]).filter(f=>PF.e.includes(f))),...(a===c?[]:(a.cf||[]).filter(f=>PF.a.includes(f)))]}});
const keysOf=it=>[it.r,it.e,it.a].filter(Boolean);
const recFor=(it,f)=>S.bps[(f in FP&&it[FP[f]])||it.r];
function kmAt(st,i,nums){const k=st[i]?.betriebspunkt,L=S.kl[k];if(!L)return null;for(const n of nums||[])if(L[n]!=null)return L[n];   // km aus dem RADN: zuerst die Streckennummern der Strecke, sonst die Linie mit dem Nachbarpunkt
 const nb=[st[i-1],st[i+1]].map(x=>x?.betriebspunkt).filter(Boolean);for(const n in L)if(nb.some(b=>S.kl[b]?.[n]!=null))return L[n];return Object.values(L)[0]}
const usage=(rs=S.routes)=>{const m=new Map();for(const r of rs)for(const it of r.items||[])if(it.r)for(const k of new Set(keysOf(it)))m.set(k,(m.get(k)||0)+1);return m};   // in wie vielen Strecken jeder Eintrag (Kern, Einfahr-, Ausfahrseite) vorkommt
const mkItems=(rows,id,dir)=>{const ks=rows.map(p=>p.sep!=null?null:p.k);return rows.map((p,i)=>{if(p.sep!=null)return{sep:p.sep};const K=keysFor(ks,i,id,dir);for(const pt of'rea')ensureP(K[pt],p.k,pt);return K})};
const findRoute=(id,k)=>{const r=S.routes.find(x=>x.id==id);if(r)return r;const p=id.split('-'),a=p[0],b=p.at(-1);let best=null;   // Verknüpfung auf einen Teil einer bestehenden Strecke
 for(const x of S.routes){if(x===cur)continue;const ks=view(x).map(s=>s.betriebspunkt),i=ks.includes(a)?ks.indexOf(a):ks.indexOf(k),j=ks.lastIndexOf(b);if(i>=0&&j>i&&(!best||j-i<best.d))best={r:x,d:j-i}}return best?.r};
const mk=id=>({id,name:id.split('-').join(' → '),direction:'',group:OG,nums:[],items:[]});
const AG=['Über Karte','Über Zugnummer'],grp0=r=>r.auto=='karte'?AG[0]:r.auto=='zug'?AG[1]:OG;   // von der App selbst angelegte Gruppen; grp0 = Gruppe einer Strecke ohne jede Gruppierung
const gruppen=l=>{const z=g=>g==OG?2:AG.includes(g)?1:0;return[...new Set(l)].sort((a,b)=>z(a)-z(b))};   // wie im Streckenbuch, danach «Über …», «Ohne Gruppe» immer zuunterst
const dg=E('dialog'),dm=E('dialog');document.body.append(dg,dm);
const wire=d=>{const f=d.querySelector('form');f.onsubmit=e=>e.preventDefault();f.onkeydown=e=>{if(e.key=='Enter'&&!['TEXTAREA','BUTTON'].includes(e.target.tagName)&&e.target.dataset.noenter==null){e.preventDefault();d.querySelector('form>div:last-child button').click()}};f.querySelectorAll('button').forEach(b=>{b.type='button';b.onclick=()=>d.close(b.value)})};
const modal=(msg,inp,btns,html='')=>new Promise(r=>{dm.innerHTML=`<form><p>${esc(msg).replace(/\n/g,'<br>')}</p>${inp!=null?`<input name="v" value="${esc(inp)}">`:''}${html}<div>${btns.map(([l,v,c,aus])=>`<button value="${v}"${c?` class="${c}"`:''}${v=='x'&&c?' autofocus':''}${aus?' disabled':''}>${l}</button>`).join('')}</div></form>`;wire(dm);dm.returnValue='';dm.onclose=()=>{const f=new FormData(dm.querySelector('form'));r({v:dm.returnValue,f:Object.fromEntries(f),all:f})};dm.showModal()});
const ask=async(m,d='')=>{const x=await modal(m,d,[['OK','ok'],['Abbrechen','x']]);return x.v=='ok'?(x.f.v||'').trim():null};
const yes=async m=>(await modal(m,null,[['OK','ok'],['Abbrechen','x']])).v=='ok',note=m=>modal(m,null,[['OK','ok']]);
// ---- Sicherungs-Erinnerung: bk={sig: Fingerabdruck der eigenen Änderungen bei der letzten Sicherung, t: Zeit der ersten Änderung danach (0 = alles gesichert)}
const BKH=24*36e5,srt=(o,f)=>Object.keys(o||{}).sort().map(k=>[k,f(o[k])]);
const ownSig=m=>{const s=JSON.stringify([srt(m.routes,x=>x),[...(m.del||[])].sort(),srt(m.bps,x=>x.full||srt(x.f,q=>q.v))]);let a=5381,b=52711;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=a*33^c;b=b*31^c}return s.length+'.'+(a>>>0)+'.'+(b>>>0)};
function bkTick(auto){const b=S.bk;if(!b)return;const s=ownSig(S.mine);if(auto&&!b.t)b.sig=s;   // auto: von der App selbst gespeichert (Zuglauf/Karte geöffnet, Alternativweg) – keine eigene Änderung
 if(s==b.sig)b.t=0;else if(!b.t)b.t=Date.now();put('bk',b)}
const ccSig=c=>JSON.stringify([c.col,c.kw]),bkOffen=()=>!!S.bk?.t||ccSig(S.cc)!=ccSig(S.std)&&S.bk?.cc!=ccSig(S.cc);   // ungesichert: Einträge und Strecken (t) oder eigene Hervorhebungen (cc)
const bkDone=()=>{S.bk={sig:ownSig(diff()),t:0,cc:ccSig(S.cc)};return put('bk',S.bk)};
const bkWarn=()=>S.bk?.t&&Date.now()-S.bk.t>BKH?'<div class="bkw"><span>⚠ Neue Einträge seit über 24 h nicht gesichert</span><button data-a="bksave">Jetzt sichern</button></div>':'';   // nur im Menü, nie im Führerstand
// ---- Neue Version: Der Service Worker lädt sie im Hintergrund vollständig und ersetzt erst dann die alte im Speicher. Liegt dort nur noch eine andere Version als die laufende, zeigt das Hauptmenü den Balken (nie in der Strecke oder im Führerstand). Neu gestartet wird nur auf Knopfdruck
const SW=location.protocol.startsWith('http')&&navigator.serviceWorker||null;   // Einzeldatei am PC: keiner
const nvBar=()=>S.nv?'<div class="bkw nvw"><span>Neue Version bereit</span><button data-a="nvstart">Jetzt neu starten</button></div>':'';
const nvPruef=()=>caches.keys().then(l=>{const k=l.filter(x=>x.startsWith('sbk-'));if(!k.length||k.includes('sbk-'+VER))return;S.nv=true;const n=$('#nv');if(n)n.innerHTML=nvBar()}).catch(()=>{});
const nvSuch=()=>{nvPruef();SW.getRegistration().then(r=>r?.update()).catch(()=>{})};   // ohne Netz passiert einfach nichts
async function init(){
 db=await dbo();
 const L=[['didok','didok.json'],['fz','fahrzeiten.json'],['hs','karte.json'],['info','strecken_info.json'],['xy','koordinaten.json'],['radn','radn_strecken.json'],['rtyp','radn_typ.json'],['zg','zuege.json'],['zb','zug_bereiche.json'],['hpd','profil.json'],['gl','gleis.json']];
 (await Promise.all(L.map(([k,f])=>J(f).catch(()=>null)))).forEach((v,i)=>{if(v)S[L[i][0]]=v});
 const sj=await J('strecken.json'),n1=feldV12(sj.routes);calcNodes(n1);S.kl={};for(const[n,v]of Object.entries(S.radn))for(const r of v.routes)for(const b of r.blocks)for(const p of b.pts)if(p.km!=null){const t=S.kl[p.k]||(S.kl[p.k]={});if(t[n]==null)t[n]=p.km}
 let on=null;try{on=await J('online.json')}catch{}   // Online-Stand, aus der App exportiert; fehlt er, gilt das Word-Streckenbuch
 if(on?.routes&&(on.version||0)<12)on=feldV12(on);
 if(on?.routes)S.base=(on.version||0)<11?haltV11(on.routes,on.bps||{}):{routes:on.routes,bps:on.bps||{}};else{const b={};S.base={routes:conv(clone(n1),b,[]),bps:definitiv(b,sj.definitiv)}}   // älterer Online-Stand: Halteort pro Herkunft umstellen
 plainB(S.base.bps);typV10(S.base.bps);
 const dmv=await get('dm');const m0=await get('mine');let m=plainMine(m0&&dmv<12?feldV12(m0):m0);if(m?.v==11)m.v=12;
 const ot=m&&dmv<10?Object.entries(m.bps||{}).filter(([k,x])=>x.f?.typ&&!/·[EAT]$/.test(k)).map(([k,x])=>[S.base.bps[rV11(k)]?.betriebspunkt,x.f.typ.v]):[];   // v9->v10: selbst geänderter Typ gilt neu für den ganzen Betriebspunkt
 if(!m&&dmv>=6){   // Version 6–8: ganze Kopie auf dem Gerät -> nur noch die eigenen Änderungen (die alte Kopie bleibt als Sicherung unter «routes»/«bps»)
  const y=pathV7(feldV12((await get('routes'))||[]),feldV12((await get('bps'))||{}),S.base.bps,[]);typV8(y.bps);plainB(y.bps);typV10(y.bps);sameWay(y,S.base);S.routes=y.routes;S.bps=y.bps;S.pend={};S.mine={};m=diff();await put('mine',m);S.mig={b:Object.keys(m.bps).length,r:Object.keys(m.routes).length}}
 else if(!m&&dmv)S.mig={alt:1};
 if(m&&(m.v||0)<11){m=mineV11(m);S.mig11=1}   // v10->v11: Halteort pro Herkunft
 const nk=overlay(m||{v:12});if(m?.k11){for(const k of m.k11)if(S.bps[k]&&!(S.bps[k].cf||(S.bps[k].cf=[])).includes('halteort'))S.bps[k].cf.push('halteort');delete m.k11;await save()}for(const[K,v]of ot)if(K)S.bps[K+'·T']={betriebspunkt:K,typ:v};if(ot.length)await save();
 if(dmv&&dmv<10)S.mig10=1;
 if(dmv&&(await get('kwv'))!=KWV){const c=await get('cc');if(c?.kw){for(const[k,l]of Object.entries(CC0.kw)){const h=new Set((c.kw[k]||[]).map(w=>w.toLowerCase()));c.kw[k]=[...(c.kw[k]||[]),...l.filter(w=>!h.has(w.toLowerCase()))]}await put('cc',c)}}put('kwv',KWV);   // neue Standard-Schlagwörter einmal zu den gespeicherten dazunehmen
 if(!m||dmv<12)await put('mine',S.mine);await put('dm',12);
 S.bk=await get('bk');if(!S.bk)S.bk={sig:ownSig({}),t:ownSig(diff())==ownSig({})?0:Date.now()};else if(!S.bk.t)S.bk.sig=ownSig(diff());await put('bk',S.bk);   // nichts offen: Umstellungen und neuer Online-Stand zählen nicht als eigene Änderung
 document.addEventListener('visibilitychange',()=>{const b=$('#bk');if(b)b.innerHTML=bkWarn();wachSetz();if(document.visibilityState=='hidden'&&document.activeElement?.isContentEditable)inlineSave({target:document.activeElement})});   // in den Hintergrund gelegt: auch das angefangene Feld sichern
 addEventListener('popstate',async()=>{if(hz)hz=false;else await zurueck();hist()});
 S.dev=!!window.HERAUSGEBER;S.inbox=(await get('inbox'))||[];
 if(dmv&&dmv<12&&S.inbox.length){S.inbox=feldV12(S.inbox);if(dmv<11)S.inbox=S.inbox.map(e=>({...e,data:haltV11(e.data.routes,e.data.bps)}));await put('inbox',S.inbox)}   // Eingang ebenfalls umstellen

 for(const k of['favs','ztyp','zu'])S[k]=(await get(k))||S[k];S.night=!!(await get('night'));S.names=!!(await get('names'));const cs=ccOk(await get('cc')),cb=ccOk(await get('ccb'))||ccOk(CC0);S.std=ccOk(on?.cc)||(cs?cb:ccOk(CC0));S.cc={...clone(cs||S.std),nm:CC0.nm};if(cs){ccDiff(cb,S.std,1);await ccSave()}   // neuer Standard: kommt an, ausser wo man selbst etwas geändert hat
 
 S.pk=(await get('pk'))||(S.mine.del||[]).map(id=>({id,std:1}));pkRein();   // vor 0.9.1 gelöschte Strecken aus dem Bestand sind beim ersten Start auch im Papierkorb
 const wf=await get('wf'),ed=await get('ed');   // zuletzt offene Strecke, angefangene Bearbeitung
 const a=$('#app');a.onclick=click;
 const lpC=()=>{if(lp){clearTimeout(lp.t);lp=null}};
 a.addEventListener('pointerdown',e=>{if(!edit||cab||e.button>0||e.target.closest('button,select'))return;const tr=e.target.closest('tr[data-i]');if(!tr)return;const i=+tr.dataset.i;
  if(e.ctrlKey||e.metaKey||e.shiftKey){e.preventDefault();lpAt=Date.now();selRow(i,e.shiftKey);return}
  if(S.sel.length)return;lp={x:e.clientX,y:e.clientY,t:setTimeout(()=>{lp=null;lpAt=Date.now();S.sel=[i];render()},450)}});
 a.addEventListener('pointermove',e=>{if(lp&&Math.hypot(e.clientX-lp.x,e.clientY-lp.y)>10)lpC()});
 ['pointerup','pointercancel'].forEach(t=>a.addEventListener(t,lpC,true));addEventListener('scroll',lpC,{passive:true});
 a.addEventListener('contextmenu',e=>{if(Date.now()-lpAt<800)e.preventDefault()});
 document.addEventListener('keydown',e=>{if(e.key=='Escape'&&S.sel.length&&!dm.open){S.sel=[];render()}});a.addEventListener('focusout',inlineSave);a.onpaste=e=>{if(e.target.isContentEditable){e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text'))}};a.onkeydown=e=>{if(e.key=='Enter'&&['betriebspunkt','sep'].includes(e.target.dataset?.f)){e.preventDefault();e.target.blur()}};addEventListener('resize',gedreht);addEventListener('scroll',merken,true);
 a.oninput=e=>{if(e.target.id=='q'){S.q=e.target.value;$('#ls').innerHTML=list()}else if(e.target.id=='zn'){S.zq=e.target.value;$('#zs').innerHTML=zsug()}};
 a.onchange=e=>{if(e.target.id=='zt'){S.ztyp[cur.id]=e.target.value;put('ztyp',S.ztyp);S.zh=false;$('.hi')?.remove()}else if(e.target.id=='rt'&&S.sel.length==1){snap();const K=S.bps[cur.items[S.sel[0]].r].betriebspunkt;S.bps[K+'·T']={betriebspunkt:K,typ:e.target.value};save();render()}};
 await entwurf(ed);S.wf=wf&&(wf.r||S.routes.some(r=>r.id==wf.id))?wf:null;render();const pn=await get('pn');if(S.mig?.alt)note('Deine gespeicherten Daten stammen aus einer sehr alten Version und können nicht übernommen werden. Sie bleiben als Sicherung auf dem Gerät. Das Streckenbuch startet mit dem aktuellen Online-Stand.');
 else if(S.mig)note(`Neue Version: Das Streckenbuch kommt jetzt immer aktuell von online. Auf dem Gerät bleiben nur deine eigenen Änderungen (${S.mig.b} Einträge, ${S.mig.r} Strecken). Ausfahrseite (Abschnitt ausfahrseitig, Ausfahrt, Bemerkung) gilt pro Ausfahrrichtung; Bahnhof/Haltestelle kommt aus dem RADN. Orange = bitte prüfen.`);
 else if(S.mig11)note('Neue Version: Der Halteort gilt jetzt pro Herkunft (von welcher Seite der Zug einfährt), nicht mehr pro Weg durch den Bahnhof. Beginnt der Zug hier, gilt er pro Ausfahrrichtung. Hattest du für dieselbe Herkunft verschiedene Halteorte, stehen beide da (orange im Bearbeiten-Modus): Lass den richtigen stehen.'+(S.mig10?' Ausserdem: Farben kommen nur noch aus den Schlagwörtern (Bearbeiten → Hervorheben).':''));
 else if(S.mig10)note(
'Neue Version: Farben kommen nur noch aus den Schlagwörtern (Bearbeiten → Hervorheben) und gelten überall. Die Abschnitte einfahr- und ausfahrseitig sind grün, sobald etwas drinsteht. Bahnhof/Haltestelle gilt für den ganzen Betriebspunkt. Alternativwege lassen sich in der Tabelle antippen (⇄). Neu: «Änderung einreichen».');
 else if(nk&&nk!=pn)modal(`Online ${nk==1?"wurde 1 Wert":"wurden "+nk+" Werte"} geändert, die du selbst überschrieben hast. Sie sind im Bearbeiten-Modus orange: dein Wert oben, der neue Online-Wert darunter. Lass den richtigen stehen oder bestätige mit «So lassen».`,null,[['Liste ansehen','l'],['OK','ok']]).then(x=>x.v=='l'&&A.orange());put('pn',nk);
 if(SW){SW.addEventListener('controllerchange',()=>{const w=SW.controller;if(w)w.onstatechange=nvPruef;nvPruef()});document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible')nvSuch()});SW.register('service-worker.js').catch(()=>{});nvPruef()}   // suchen beim Start (macht der Browser) und jedes Mal, wenn die App wieder hervorgeholt wird. Der Wechsel wird gemeldet, bevor der alte Speicher gelöscht ist, darum zusätzlich onstatechange
 navigator.storage?.persist?.();
}
const hhSetz=()=>document.documentElement.style.setProperty('--hh',($('#app>header')?.offsetHeight||0)+'px'),hhWache=window.ResizeObserver&&new ResizeObserver(hhSetz),nmSetz=()=>{const n=$('header .nm');if(n){n.classList.remove('lang');n.classList.toggle('lang',n.scrollHeight>40)}};   // --hh = Höhe der Kopfzeile; der Spaltenkopf klebt genau darunter. nmSetz: langer Streckenname kleiner auf zwei Zeilen, damit die Kopfzeile gleich hoch bleibt und der Umschalter nicht verrutscht
function render(){S.routes=S.routes.filter(r=>!r.flu||r===cur);if(pfS!==cur?.id){pfS=cur?.id;S.prof=false}   // jede Strecke beginnt mit der Tabelle, «Profil» gilt nur für die offene Strecke
 if(hcur!==cur){HS=[];FS=[];S.sel=[];hcur=cur}const a=$('#app');a.className=(cab?'cab ':'')+(S.night?'night ':'')+(cur?'':S.map?'karte':'home');a.innerHTML=cur?route():S.map?mapv():home();if(cur)nmSetz();hhSetz();hhWache?.disconnect();hhWache?.observe($('#app>header'));$('meta[name=theme-color]')?.setAttribute('content',S.night?'#000000':'#ffffff');for(const[k,v]of Object.entries(S.cc.col))document.documentElement.style.setProperty('--c'+k,v);
 const hp=$('table.hp');if(hp)hpMalen(hp);
 if(!cur&&S.map)zoomBind($('.mp'),()=>S.z,z=>S.z=z);
 if(cur){const t=$('.tbl');let x0=0;t.ontouchstart=e=>x0=e.touches[0].clientX;t.ontouchend=e=>{if(!cab)return;const d=e.changedTouches[0].clientX-x0;if(d<-60)hand(idx+1);if(d>60)hand(idx-1)};if(!edit&&(cab||laeuft()))go(idx);else if($('.hpn'))go(idx,false)}lage();wachSetz();hist()}
// Drehen des Handys: die Zeilen werden anders hoch. Darum merkt sich die App beim Scrollen, was sichtbar ist, und stellt es nach dem Drehen wieder her
// Bildschirm im Führerstand wach halten. Der Browser hebt das auf, sobald die App in den Hintergrund kommt, darum beim Zurückkehren neu verlangen; ausserhalb des Führerstands freigeben
let wl=null,wlL=false;async function wachSetz(){const soll=()=>cab&&!!cur&&document.visibilityState=='visible',L=navigator.wakeLock;if(!L||wlL)return;
 wlL=true;try{if(soll()&&(!wl||wl.released))wl=await L.request('screen');if(!soll()&&wl){const x=wl;wl=null;await x.release()}}catch{}wlL=false}
// Zurück-Taste des Handys wie «Menü»: In der Strecke und auf der Karte liegt dafür ein Eintrag im Verlauf des Browsers. hz = wird gerade zurückgenommen
let hz=false;const hist=()=>{const soll=!!(cur||S.map);if(hz)return;if(soll&&!history.state?.sbk)history.pushState({sbk:1},'');else if(!soll&&history.state?.sbk){hz=true;history.back()}};
const zurueck=()=>{if(dm.open)return dm.close('x');if(cur||S.map)return cab&&laeuft()?A.cab():A.back()};   // im Führerstand mit laufender Automatik nur bis zur Übersicht
const imHp=e=>!!e?.closest('.hpt'),zurZeile=e=>{if(!imHp(e))return e.scrollIntoView({block:'center'});const u=kopfU();scrollBy(0,e.getBoundingClientRect().top-u-(innerHeight-u)*.3)};   // im Profil reicht eine Zeile bis zum nächsten Betriebspunkt, gelb ist nur ihr Anfang
let breit=innerWidth,oben=null;const gelb=()=>{const e=$('tr.act'),r=e?.getBoundingClientRect();return!!r&&(imHp(e)?r.top+20:r.bottom)>kopfU()&&r.top<innerHeight},kopfU=()=>$('th')?.getBoundingClientRect().bottom||0;
function merken(e){if(innerWidth!=breit)return;const m=e.target;if(m.classList?.contains('mp')){m.mitte=mapPt(m,m.clientWidth/2,m.clientHeight/2);return}if(m==document)hpGleich();lage()}
function lage(){if(cur){const u=kopfU();oben={g:gelb(),i:[...document.querySelectorAll('tr[data-i]')].find(t=>t.getBoundingClientRect().bottom>u+1)?.dataset.i}}}
function gedreht(){hhSetz();if(innerWidth==breit)return;breit=innerWidth;   // nur die Höhe anders = Tastatur
 for(const m of document.querySelectorAll('.mp'))if(m.mitte){const w=m.querySelector('.mw');m.scrollLeft=m.mitte[0]*w.offsetWidth-m.clientWidth/2;m.scrollTop=m.mitte[1]*w.offsetWidth-m.clientHeight/2}
 if(cur&&hpAn()){const o=oben;render();oben=o}   // Profil neu zeichnen, quer steht es neben der Tabelle
 if(!cur||!oben)return;const f=document.activeElement;if(f?.isContentEditable)f.scrollIntoView({block:'center'});else if(oben.g&&$('tr.act'))zurZeile($('tr.act'));else{const t=$(`tr[data-i="${oben.i}"]`);if(t)scrollBy(0,t.getBoundingClientRect().top-kopfU())}}
const mapRe=()=>{const m=$('.mp'),x=m?.scrollLeft,y=m?.scrollTop;render();const n=$('.mp');if(n&&m){n.scrollLeft=x;n.scrollTop=y}};
// ---- Eigene Änderungen rot einrahmen (Verwerfen → «Änderungen in App anzeigen»): genau das, was «Verwerfen» löschen würde. S.mine ist nach jedem Speichern aktuell
const eigenF=(k,f)=>{const x=S.mine.bps?.[k];return!!x&&(x.full?!!txt(x.full[f]).trim():f in(x.f||{}))};
const eigenZ=(it,f)=>it.sep!=null?false:f=='betriebspunkt'?['betriebspunkt','typ','note'].some(g=>S.mine.bps?.[it.r]?.f&&eigenF(it.r,g))||eigenF(it.r,'note')||!!S.mine.bps?.[it.r.split('·')[0]+'·T']:eigenF((FP[f]&&it[FP[f]])||it.r,f);   // Feld f der Zeile it
const eigenN=r=>{const b=S.base.routes.find(x=>x.id==r.id);if(!b||!S.mine.routes?.[r.id]?.items)return()=>false;const kz=i=>i.sep!=null?'='+i.sep:(S.base.bps[i.r]||S.bps[i.r])?.betriebspunkt,h=new Set(b.items.map(kz));return it=>!h.has(kz(it))};   // Zeile, die es online nicht gibt
const nurG=d=>!d.own&&!d.items&&Object.keys(d.p||{}).join()=='group';   // an der Strecke ist nur die Gruppe anders
const eigenS=(r,ein)=>{const d=S.mine.routes?.[r.id];return!!d&&!d.own?.auto&&!(ein&&nurG(d))||(r.items||[]).some(it=>F.some(f=>eigenZ(it,f)))};
function zeigBar(){if(!S.zeig||cab)return'';const m=S.mine,l=[];let t='Deine eigenen Änderungen sind rot gestrichelt eingerahmt.';
 if(cur){const d=m.routes?.[cur.id];if(d?.own&&!d.own.auto)l.push('Eigene Strecke, online gibt es sie nicht.');if(d?.items)l.push('Betriebspunkte ergänzt, gelöscht oder verschoben.');const p=Object.keys(d?.p||{}).map(k=>({name:'Name',group:'Gruppe',direction:'Richtung',nums:'Streckennummern',sw:'Alternativweg'}[k])).filter(Boolean);if(p.length)l.push('Geändert: '+p.join(', ')+'.');if(!eigenS(cur))t='In dieser Strecke hast du nichts geändert.'}
 else{const w=(m.del||[]).map(id=>S.base.routes.find(r=>r.id==id)?.name).filter(Boolean);if(w.length)l.push('Gelöscht: '+w.join(', ')+'.');if(ccSig(S.cc)!=ccSig(S.std))l.push('Eigene Hervorhebungen (Bearbeiten → Hervorheben).');if(m.og||Object.values(m.routes||{}).some(d=>d.p&&'group'in d.p))l.push('Eigene Gruppierungen (Gruppieren).')}
 return`<div class="zeig"><span><b>${t}</b>${l.map(x=>'<br>'+esc(x)).join('')}</span><button data-a="zeigaus">Ausblenden</button></div>`}
const item=(r,via='')=>`<div class="rt${S.zeig&&eigenS(r)?' ae':''}"><button data-o="${esc(r.id)}">${esc(r.name)}<small>${esc(r.group)} ${r.nums?.length?'['+r.nums.join(', ')+']':''} ${r.direction?'· Richtung '+esc(r.direction):''}</small>${via?`<small class="via">über ${esc(via)}</small>`:''}</button><button data-f="${esc(r.id)}">${S.favs.includes(r.id)?'★':'☆'}</button></div>`;
const einf=t=>String(t??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();   // zum Vergleichen: klein, ohne Umlautpunkte und Akzente
function sucht(r,q){   // null = kein Treffer, '' = Name, Gruppe oder Streckennummer, sonst die gefundenen Betriebspunkte. Jedes Wort muss am Anfang des Kürzels oder eines Namensteils stehen
 if(!q||einf(r.name+' '+r.group+' '+(r.nums||[]).join(' ')).includes(q))return'';
 const P=[...new Set(r.items.map((_,i)=>kz(r,i)).filter(Boolean))].map(k=>({k,n:S.didok[k]||'',e:einf(S.didok[k])})),W=q.split(/[^a-z0-9]+/).filter(Boolean),o=[];if(!W.length)return null;
 const nm=p=>p.n?p.n+' ('+p.k+')':p.k,ganz=P.find(p=>p.e.startsWith(q)||p.k.toLowerCase()==q);if(ganz)return nm(ganz);
 for(const w of W){const p=P.find(p=>p.k.toLowerCase()==w||p.e==w)||P.find(p=>p.k.toLowerCase().startsWith(w)||w.length>1&&p.e.split(/[^a-z0-9]+/).some(x=>x.startsWith(w)));if(!p)return null;if(!o.includes(nm(p)))o.push(nm(p))}
 return o.join(', ')}
function list(){const q=einf(S.q),via=new Map(S.routes.map(r=>[r.id,sucht(r,q)])),zeile=r=>item(r,via.get(r.id)),rs=S.routes.filter(r=>(!S.onlyFav||S.favs.includes(r.id))&&via.get(r.id)!=null);
 const fv=rs.filter(r=>S.favs.includes(r.id));let h=fv.length&&!S.onlyFav?'<h3>★ Favoriten</h3>'+fv.map(zeile).join(''):'';if(q&&!rs.length)return'<p class="src">Keine Strecke gefunden. Gesucht wird nach Strecke, Gruppe, Streckennummer, Ort und Kürzel.</p>';
 if(S.sort=='az')return h+`<h3>${S.onlyFav?'★ Favoriten':'Alle Strecken'}</h3>`+[...rs].sort((a,b)=>a.name.localeCompare(b.name)).map(zeile).join('');
 const alle=q||S.onlyFav||S.zeig;   // gesuchte, Favoriten und eigene Änderungen immer zeigen, auch aus zugeklappten Gruppen
 for(const g of gruppen(rs.map(r=>r.group))){const L=rs.filter(r=>r.group==g),zu=!alle&&S.zu.includes(g),t=`${esc(g)} <small>(${L.length})</small>`;
  h+=(alle?`<h3>${t}</h3>`:`<h3 class="gr"><button data-g="${esc(g)}" aria-expanded="${!zu}"><span>${t}</span></button></h3>`)+(zu?'':L.map(zeile).join(''))}return h}
// ---- Papierkorb: gelöschte Strecken, nur auf dem Gerät. {id,std:1,d} = Strecke aus dem Bestand (d = eigene Änderungen daran), {id,r} = eigene Strecke; t = gelöscht am, ix = bisheriger Platz
const pkR=x=>{if(x.r)return x.r;const b=S.base.routes.find(r=>r.id==x.id);return b&&{...b,...x.d?.p,items:x.d?.items||b.items}};
function pkRein(){const da=new Set(S.routes.map(r=>r.id)),h=new Set();S.pk=S.pk.filter(x=>x&&x.id&&Array.isArray(pkR(x)?.items)&&!(x.std&&da.has(x.id))&&!h.has(x.id)&&h.add(x.id));return put('pk',S.pk)}   // nur was sich wiederherstellen lässt, nichts doppelt
function pkHinein(r){const ix=S.routes.indexOf(r),t=Date.now(),{flu,...x}=clone(r);S.pk=S.pk.filter(y=>y.id!=r.id);S.pk.unshift(S.base.routes.some(b=>b.id==r.id)?{id:r.id,std:1,d:diff().routes[r.id],t,ix}:{id:r.id,r:x,t,ix});put('pk',S.pk)}
function pkZurueck(x){const r=clone(pkR(x));for(const it of r.items)if(it.r)for(const pt of'rea')if(it[pt])ensureP(it[pt],it.r.split('·')[0],pt);
 if(S.routes.some(y=>y.id==r.id)){let n=2;while(S.routes.some(y=>y.id==x.id+'-'+n))n++;r.id=x.id+'-'+n;r.name+=' ('+n+')'}   // inzwischen gibt es eine andere Strecke mit diesem Kürzel
 if((S.og||x.r)&&!S.routes.some(y=>y.group==r.group))r.group=grp0(r);   // ihre Gruppe gibt es nicht mehr
 S.routes.splice(Math.min(x.ix??1e9,S.routes.length),0,r);S.pk=S.pk.filter(y=>y!=x);put('pk',S.pk);save();return r}
// ---- Orange Felder (cf): aus zwei Werten zusammengekommen, bitte prüfen. Jedes nur einmal, auch wenn es in mehreren Strecken steht
function orange(){const o=[],da=new Set();for(const r of S.routes)(r.items||[]).forEach((it,i)=>{if(it.r)for(const f of FL){const k=(FP[f]&&it[FP[f]])||it.r,q=k+'|'+f;if(S.bps[k]?.cf?.includes(f)&&!da.has(q)){da.add(q);o.push({r,i,k,f})}}});return o}
function soLassen(k,f){const o=S.bps[k],q=S.pend[k+'|'+f];if(!o)return;if(o.cf){o.cf=o.cf.filter(c=>c!=f);if(!o.cf.length)delete o.cf}if(q)q.shown='\u0000';save()}   // der angezeigte Wert gilt: Der offene Konflikt zählt als gelöst (diff vergleicht mit shown)
const orBar=()=>{const n=orange().length;return n?`<div class="bkw orw"><span>${n==1?'1 Feld':n+' Felder'} bitte prüfen</span><button data-a="orange">Ansehen</button></div>`:''};
const wo=k=>{const[a,...b]=k.split('·').filter(t=>!/^[EAT]$/.test(t));return{k:a,w:b.filter(t=>t!='Start').join(', ')}};   // Schlüssel «BNWD·von WKD·E» -> Kürzel und Richtung
const home=()=>`<header><span class="lsig" role="img" aria-label="SEV-LPV"></span><b class="h1"><span class="ltx" role="img" aria-label="Lokpersonal"></span><span class="ti"><span class="tt">Streckenbuch-App</span><small>${S.dev?"Herausgeber, ":""}V ${VER}</small></span></b><input id="q" placeholder="Strecke oder Ort …" value="${esc(S.q)}"><input id="zn" type="search" inputmode="numeric" autocomplete="off" placeholder="Zugnummern-Tool" value="${esc(S.zq)}"><button data-a="fav" class="${S.onlyFav?'an':''}" title="Nur Favoriten zeigen" aria-label="Nur Favoriten" aria-pressed="${!!S.onlyFav}">${S.onlyFav?'★':'☆'}</button><button data-a="sort" class="${S.sort=='az'?'an':''}" title="Alphabetisch statt nach Gruppen" aria-pressed="${S.sort=='az'}">A–Z</button><button data-a="map">${CH} Karte</button><button data-a="newr">Neu</button><button data-a="grp">Gruppieren</button><button data-a="imp">Import</button><button data-a="verw" title="Lokal speichern, einreichen, anzeigen oder verwerfen">Änderungen verwalten</button><button data-a="pk" title="Papierkorb: gelöschte Strecken" aria-label="Papierkorb"${S.pk.length?'':' disabled'}>${PKI}</button>${S.dev?`<button data-a="inbox">Eingang${S.inbox.filter(x=>!x.done).length?' ('+S.inbox.filter(x=>!x.done).length+')':''}</button><button data-a="publ">Veröffentlichen …</button>`:''}${NACHT()}${INFO}</header><div id="nv">${nvBar()}</div>${zeigBar()}<div id="wf">${wfBar()}</div><div id="bk">${bkWarn()}</div><div id="or">${orBar()}</div><div id="zs">${zsug()}</div><div id="ls">${list()}</div><p class="src"><b>Hilfsmittel – massgebend sind die offiziellen Unterlagen.</b><span class="cr">© J. Kaufmann, LPV BLS</span></p>`;
const mainKs=rows=>{const i=rows.findIndex(x=>x.sep!=null&&/^(Abzweig|Alternative)/.test(x.sep));return(i<0?rows:rows.slice(0,i)).filter(x=>x.k).map(x=>x.k)};   // Betriebspunkte der Hauptstrecke (ohne Abzweige)
const mlab=n=>{const e=S.info[n];return n+(e?'  '+e.a+' – '+e.b:'')};
const mwW=z=>`calc(min(100%,(var(--vh,100vh) - var(--mh,130px))*${MR})*${z/100})`;
const mapv=()=>{const bk=new Set(S.routes.filter(r=>!r.auto).flatMap(r=>r.nums||[])),ms=S.msel;return `<header><button data-a="back">◀ Menü</button><b class="nm">Streckenübersicht</b><button data-a="zo">−</button><button data-a="zi">+</button>${INFO}</header><div class="mp${ms.length?' ms':''}"><div class="mw" style="width:${mwW(S.z)}"><img src="${window.EMBED?.karte||'karte.jpg'}" alt="Übersicht Streckentabellen">${S.hs.map(h=>{const o=ms.indexOf(h.n);return `<a data-h="${h.n}" title="${h.n}"${o>=0?` data-ord="${o+1}"`:''} class="${bk.has(h.n)?'in':''}${o>=0?' on':''}" style="left:${h.l}%;top:${h.t}%;width:${h.w}%;height:${h.h}%"></a>`}).join('')}</div></div>${ms.length?mpanel():'<p class="src">Strecken antippen – mehrere möglich, die Reihenfolge ergibt die Fahrtrichtung. Gelb: in deinen eigenen Strecken enthalten.</p>'}`};
function mpanel(){const rows=radnRows(S.msel,null,S.mrev),k=mainKs(rows),a=k[0],b=k.at(-1),own=S.routes.filter(r=>!r.auto&&S.msel.every(n=>(r.nums||[]).includes(n)));
 return `<div class="mpan">${S.msel.map((n,i)=>`<div class="ns"><span><b>${i+1}.</b> ${esc(mlab(n))}</span><span><button data-a="mu" data-x="${i}">▲</button><button data-a="md" data-x="${i}">▼</button><button data-a="mx" data-x="${i}">✕</button></span></div>`).join('')}
 <div class="mrow">${a?`<b>${esc(a)} → ${esc(b)}</b><small>${k.length} Betriebspunkte</small>`:'<small>keine RADN-Betriebspunkte</small>'}<button data-a="mrev">⇄ Richtung</button><button data-a="mshow"${a?'':' disabled'}>Anzeigen</button><button data-a="mclr">Leeren</button></div>${own.length?'<div class="mrow"><small>Eigene Strecken:</small>'+own.map(r=>`<button data-o="${esc(r.id)}">${esc(r.name)}</button>`).join('')+'</div>':''}</div>`}
// ---- Fahrzeiten: pro Betriebspunkt (Kürzel) aus den Fahrten des Fahrplans; Einfügen/Löschen von Zeilen verschiebt nichts.
// Strecken ohne eigene Daten (Karte, Zugnummer, neue Strecken): aus den Abschnittszeiten aller Strecken (gleiche Zuggattung)
let SEG=null;const segT=()=>{if(SEG)return SEG;SEG={};for(const o of Object.values(S.fz))for(const[p,l]of Object.entries(o))for(const q of new Set([p,p.startsWith('S-Bahn')?'S-Bahn':p])){const t=SEG[q]||(SEG[q]={});for(let i=1;i<l.length;i++){const k=l[i-1][0]+'>'+l[i][0];if(t[k]==null)t[k]=l[i][1]-l[i-1][1]}}return SEG};
const dM=(a,b)=>Math.hypot((b[1]-a[1])*Math.cos(a[0]*Math.PI/180)*111320,(b[0]-a[0])*111320);
const lnProf=(ln,p)=>p.find(x=>x=='S-Bahn '+ln)||(/^S/.test(ln)&&p.includes('S-Bahn')?'S-Bahn':null)||(/^(IR|RE)/.test(ln)&&p.includes('IR/RE')?'IR/RE':null)||(/^(IC|EC)/.test(ln)&&p.includes('IC')?'IC':null);
let ZC=new Map();const zOf=r=>{if(r.auto!='zug')return null;if(r.zn&&S.zg.z[r.zn])return r.zn;if(!ZC.has(r.id)){let f=null;for(const q of Object.keys(S.zg.z)){const z=zpat(q);if(z&&zid(q,z)==r.id){f=q;break}}ZC.set(r.id,f)}return ZC.get(r.id)};
function fzOf(r){if(!r.auto&&S.fz[r.id])return S.fz[r.id];
 const zn=zOf(r),zt=zn&&S.zg.t?.[S.zg.z[zn][2]],z0={};if(zt){const P=zpat(zn).P;z0['Zug '+zn]=P.map((k,i)=>[k,zt[2*i],zt[2*i+1]])}   // Zuglauf: Ankunft/Abfahrt dieses Zugs laut Fahrplan
 const T=segT(),ln=r.auto=='zug'?r.name.split(' ')[0]:'',ks=[];for(const s of view(r)){if(s.sep!=null){if(/^(Abzweig|Alternative):/.test(s.sep))break;ks.push(null);continue}ks.push(s.betriebspunkt)}
 const o={};for(const p of['S-Bahn','IR/RE','IC',...(ln?['S-Bahn '+ln]:[])]){const t=T[p];if(!t)continue;const l=[],k0=ks.filter(Boolean);let hit=0,n=0,v=0,sd=0,st=0;
  for(const[k,x]of Object.entries(t)){const[a,b]=k.split('>');if(S.xy[a]&&S.xy[b]&&x>0){sd+=dM(S.xy[a],S.xy[b]);st+=x}}v=st?sd/st:15;   // mittlere Geschwindigkeit (m/s) für Lücken
  let tm=0,pk=null;for(const k of k0){if(pk){n++;const x=t[pk+'>'+k]??t[k+'>'+pk];if(x!=null){hit++;tm+=x}else tm+=S.xy[pk]&&S.xy[k]?dM(S.xy[pk],S.xy[k])/v:60}l.push([k,Math.round(tm)]);pk=k}
  if(n&&hit/n>=.5)o[p]=l}return{...z0,...o}}
function times(r,p){const l=fzOf(r)[p];if(!l)return null;const v=view(r),t=v.map(()=>null),dp=v.map(()=>null);let j=0;
 v.forEach((s,i)=>{if(s.sep!=null)return;for(let m=j;m<Math.min(l.length,j+8);m++)if(l[m][0]==s.betriebspunkt){t[i]=l[m][1];dp[i]=l[m][2]??l[m][1];j=m+1;break}});
 const kn=t.map((x,i)=>x!=null?i:-1).filter(i=>i>=0);for(let a=0;a<kn.length-1;a++){const i0=kn[a],i1=kn[a+1];if(i1-i0<2)continue;   // Zeilen ohne Zeit: nach Distanz zwischen den Nachbarn
  const w=[];for(let x=i0;x<i1;x++){const p1=S.xy[v[x].betriebspunkt],p2=S.xy[v[x+1].betriebspunkt];w.push(p1&&p2?dM(p1,p2):1)}const tot=w.reduce((x,y)=>x+y,0)||1;let c=0;for(let x=i0+1;x<i1;x++){c+=w[x-i0-1];if(v[x].sep==null)t[x]=Math.round(dp[i0]+(t[i1]-dp[i0])*c/tot)}}
 return t}
const profs=(r=cur)=>Object.keys(fzOf(r)).sort((a,b)=>{const w=x=>x.startsWith('Zug ')?0:x=='S-Bahn'?1:2;return w(a)-w(b)||a.localeCompare(b)});
const selProf=()=>{const p=profs(),z=S.ztyp[cur.id];return p.includes(z)?z:p.find(x=>x.startsWith('Zug '))||cur.auto=='zug'&&lnProf(cur.name.split(' ')[0],p)||''};   // gewählter Zugtyp: zuerst keiner, ausser beim Zuglauf aus der Zugnummer
const gtx=t=>{const[,a,z,b]=/^(.*?)(?:( · |\n)([^]*))?$/.exec(t||'GPS aus');return esc(a)+(b?`<span${z=='\n'?' class="l"':''}>${esc(b)}</span>`:'')},gtk=t=>'gt '+S.gc+(/ · |\n/.test(t||'')?' zwei':'');   // Anzeige: im Hochformat zwei Zeilen, sonst eine
const anz=()=>`<span class="${gtk(S.gs)}" title="${S.am=='zeit'?'Zeitsteuerung':'GPS-Signal'}">${S.am=='zeit'?UHR:SAT}<span class="gtx">${gtx(S.gs)}</span></span>`;
const amUI=()=>{const m=S.am,st='<button data-a="stop">■ Stopp</button>',p=m=='pause'?profs():[],s=m=='pause'?selProf():'';
 return`<span class="am"><span class="z1">${m=='aus'?'<button data-a="start">▶ Start</button>'+anz():m=='pause'?'<button data-a="start">▶ GPS</button>'+anz()+st:'<button data-a="pause" title="GPS oder Zeitsteuerung wählen">Modus</button>'+st+(cab?'':anz())}</span>${m!='pause'?'':`<span class="z2">${p.length?`<button data-a="play">▶ Zeitsteuerung</button><select id="zt" aria-label="Zugtyp"><option value="" disabled${s?'':' selected'}>Zugtyp wählen</option>${p.map(x=>`<option value="${esc(x)}"${x==s?' selected':''}>${x=='S-Bahn'?'S-Bahn (alle Linien)':esc(x)}</option>`).join('')}</select>`:'<small>Keine Zeitsteuerung: Für diese Strecke gibt es keine Fahrzeiten.</small>'}</span>`}</span>`};
// ---- Streckenprofil (Knopf «Profil»). S.hpd = profil.json: {'TH>UTI':[[RADN-Nummer, Länge m, [Gefälle,Steigung], [km,km], [m,Höhe,…], [[von,bis,Art,Länge,Name],…], [[m,Kanton,Kanton],…]],…]}, macht tools/build_profile.py
// Referenz ist immer der Abschnitt zwischen zwei Betriebspunkten. Fehlt ein Punkt in der Strecke, läuft das Profil über die bekannten Zwischenpunkte weiter
const HPI='<svg class="hpi" viewBox="0 0 26 21" aria-hidden="true"><path class="f" d="M1 21V11L5.5 6l3.5 3L15.5 1.5l5 5L25 9.5V21z"/><path class="r" d="M1 11L5.5 6l3.5 3L15.5 1.5l5 5L25 9.5"/><text x="13.6" y="17.9" text-anchor="middle">‰</text></svg>',NGI='<svg viewBox="0 0 62 22" width="62" height="22" role="img" aria-label="Gefälle und Steigung in Promille"><g fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5l11 11M14 7.5V16H5.500"/><path d="M48 16L59 5M50.500 5H59v8.500"/></g><text x="31" y="17" text-anchor="middle" font-size="18" font-weight="700" fill="currentColor">‰</text></svg>';
const hpNeben=()=>!cab&&innerWidth>=760,hpAn=()=>!!(S.prof&&S.hpd&&!edit);   // quer und am PC neben der Tabelle, sonst statt der Tabelle
let HPN=null;
function hpNetz(){if(HPN)return HPN;HPN=new Map();const zu=(a,b,x)=>{if(!HPN.has(a))HPN.set(a,[]);HPN.get(a).push([b,x])};
 for(const[k,L]of Object.entries(S.hpd||{})){const[a,b]=k.split('>');for(const x of L){zu(a,b,x);const[n,l,g,km,h,bt,gr]=x,hh=[];for(let i=h.length-2;i>=0;i-=2)hh.push(l-h[i],h[i+1]);
   zu(b,a,[n,l,g&&[g[1],g[0]],[km[1],km[0]],hh,bt.map(([u,v,...r])=>[l-v,l-u,...r]).reverse(),gr.map(([s,x,y])=>[l-s,y,x]).reverse()])}}return HPN}
function hpWeg(a,b,nums,max=3e4){   // kürzester Weg zwischen zwei Betriebspunkten; Strecken aus den Streckendaten haben Vorrang
 const N=hpNetz(),D=new Map([[a,0]]),V=new Map(),H=[[0,a]];while(H.length){H.sort((x,y)=>y[0]-x[0]);const[d,k]=H.pop();if(k==b)break;if(d>D.get(k)||d>max)continue;
  for(const[z,x]of N.get(k)||[]){const e=d+x[1]*(nums.includes(x[0])?1:1.03)+(x[2]?0:50);if(e<(D.get(z)??1e9)){D.set(z,e);V.set(z,[k,x]);H.push([e,z])}}}
 if(!V.has(b))return null;const w=[];for(let k=b;k!=a;){const[v,x]=V.get(k);w.unshift([v,k,x]);k=v}return w}
function hpRechnen(st,nums){   // Zeilen der Strecke -> Teile zwischen Trennlinien, je mit Linie, Bauwerken, Neigungen und Lage jeder Zeile in m
 const N=hpNetz(),teile=[];let T=null;
 st.forEach((s,i)=>{if(s.sep!=null)T=null;else{if(!T)teile.push(T={z:[]});T.z.push({i,k:s.betriebspunkt,da:N.has(s.betriebspunkt)})}});
 for(const t of teile){let B=t.z.filter(z=>z.da),W=[];
  for(;;){W=B.slice(1).map((z,j)=>hpWeg(B[j].k,z.k,nums));const q=W.findIndex((w,j)=>j&&w?.length&&W[j-1]?.length&&w[0][1]==W[j-1].at(-1)[0]);   // hin und gleich wieder zurück: der Punkt liegt nicht an diesem Weg
   if(q<0)break;B[q].da=false;B.splice(q,1)}
  t.h=[];t.b=[];t.g=[];t.k=[];t.B=B;t.W=W;let s=0;if(B[0])B[0].s=0;
  W.forEach((w,j)=>{for(const[,,x]of w||[]){const[,l,g,km,h,bt,gr]=x;if(B[j].kn==null&&w[0][2]==x)B[j].kn=km[0];for(let i=0;i<h.length;i+=2)t.h.push([s+h[i],h[i+1]]);
    for(const[u,v,a,L,n]of bt){const q=t.b.at(-1);if(q&&q[2]==a&&q[3]==L&&s+u-q[1]<6)q[1]=s+v;else t.b.push([s+u,s+v,a,L,n])}
    const q=t.g.at(-1);if(q&&g&&q[2]&&q[2][0]==g[0]&&q[2][1]==g[1])q[1]=s+l;else t.g.push([s,s+l,g]);for(const[u,a,b]of gr)t.k.push([s+u,a,b]);s+=l}
   B[j+1].s=s;if(w)B[j+1].kv=w.at(-1)[2][3][1]});t.L=s;
  t.z.forEach((z,j)=>{if(z.s!=null)return;const a=t.z.slice(0,j).findLast(x=>x.s!=null&&x.da),c=t.z.slice(j).find(x=>x.da&&x.s!=null);   // nicht im RADN: nach den Standorten zwischen die Nachbarn setzen
   if(!a||!c){z.s=a?a.s:c?.s||0;return}const D=(p,q)=>{const x=S.xy[p],y=S.xy[q];return x&&y?Math.hypot((x[0]-y[0])*111,(x[1]-y[1])*76):1},R=t.z.slice(t.z.indexOf(a),t.z.indexOf(c)+1);let g=0,v=0;R.slice(1).forEach((x,n)=>{g+=D(R[n].k,x.k);if(R.indexOf(z)>n)v+=D(R[n].k,x.k)});z.s=a.s+(c.s-a.s)*v/g})
  const E=t.h;t.x=[];let r=0,o=0,u=0;E.forEach((p,i)=>{if(p[1]>E[o][1])o=i;if(p[1]<E[u][1])u=i;if(r>=0&&p[1]<E[o][1]-5){if(r||E[o][1]-E[0][1]>5)t.x.push(E[o]);r=-1;u=i}else if(r<=0&&p[1]>E[u][1]+5){if(r||E[0][1]-E[u][1]>5)t.x.push(E[u]);r=1;o=i}});   // Kuppen und Senken ab 5 m
  t.x=t.x.filter(e=>t.z.every(z=>!z.da||Math.abs(z.s-e[0])>300&&(Math.abs(z.s-e[0])>1000||Math.abs(hpH(t,z.s)-e[1])>3)))}
 return teile}
const hpH=(t,s)=>{const h=t.h;for(let i=1;i<h.length;i++)if(s<=h[i][0])return h[i-1][1]+(h[i][1]-h[i-1][1])*((s-h[i-1][0])/(h[i][0]-h[i-1][0]||1));return h.at(-1)?.[1]};
function hpVert(Y,g){const f=Y.map((y,i)=>i).sort((a,b)=>Y[a]-Y[b]),B=[];f.forEach((i,n)=>{B.push([Y[i]-n*g,1]);while(B.length>1&&B.at(-2)[0]>B.at(-1)[0]){const[m,k]=B.pop(),b=B.at(-1);b[0]=(b[0]*b[1]+m*k)/(b[1]+k);b[1]+=k}});const o=[];let n=0;for(const[m,k]of B)for(let j=0;j<k;j++,n++)o[f[n]]=m+n*g;return o}
function hpTab(st,r,neben){   // Tabelle mit denselben Zeilen wie sonst (data-i): gelbe Zeile, Antippen und GPS laufen unverändert. null = kein Abschnitt dieser Strecke im RADN
 const P=S.hp=hpRechnen(st,r.nums||[]);if(!P.some(t=>t.h.length>1))return null;const Z=new Map(P.flatMap(t=>t.z.map(z=>[z.i,z]))),leer=neben?'<tr class="lr"><td colspan="3"></td></tr>':'',km=(z,i)=>{const a=z?.kv,b=z?.kn,f=x=>x.toFixed(1);return a!=null&&b!=null&&Math.abs(a-b)>.05?`<i>${f(a)}</i><i class="kw">${f(b)}</i>`:(a??b)!=null?f(a??b):(x=>x!=null?f(x):'')(kmAt(st,i,r.nums))};
 const H=P.flatMap(t=>t.h.map(x=>x[1])),G=P.flatMap(t=>t.g.filter(g=>g[2]).flatMap(g=>g[2])),kopf=H.length?`<div class="hpk">${(P.reduce((a,t)=>a+t.L,0)/1000).toFixed(1)} km · tiefst ${Math.min(...H).toFixed(0)} m · höchst ${Math.max(...H).toFixed(0)} m · massgebend bis ${Math.max(...G)} ‰</div>`:'';
 return `${cab||neben?'':kopf}<table class="hp${neben?' hb':''}"><colgroup><col class="c1"><col class="c2"><col class="c3">${neben?'':'<col class="c4">'}</colgroup><thead><tr><th class="p1"><span>m ü.M.</span><span class="ng">${NGI}</span></th><th>km</th><th>Betr.<br>Punkt</th>${neben?'':'<th>Bemerkung</th>'}</tr></thead><tbody>${leer}${st.map((s,i)=>s.sep!=null?`<tr class="sep" data-i="${i}"><td colspan="4">${esc(s.sep)}</td></tr>`
  :`<tr data-i="${i}" class="${i==idx?'act ':''}${Z.get(i).da?'':'ox'}"><td class="pm">${Z.get(i).da?hpH(P.find(t=>t.z.includes(Z.get(i))),Z.get(i).s)?.toFixed(0)??'':''}</td><td class="pkm">${km(Z.get(i),i)}</td><td class="bp ${s.typ||'H'}"><span class="k">${esc(s.betriebspunkt)}</span>${S.didok[s.betriebspunkt]?`<small>${esc(S.didok[s.betriebspunkt].replace(/ \((Abzw|Spw|Dsta|bif)\)/,''))}</small>`:''}</td>${neben?'':`<td class="bm${S.zeig&&!cab&&eigenZ(r.items[i],'bemerkung')?' ae':''}"><div class="ce">${fmt(s.bemerkung)}</div></td>`}</tr>`).join('')}${leer}</tbody></table>`}   // leer = Platz vor dem Anfang und nach dem Ende, damit die gelbe Zeile überall neben der in der Tabelle stehen kann
function hpMalen(tab){   // Zeilenhöhe nach Distanz (mindestens so hoch wie der Inhalt), dann die Linie darüber zeichnen
 const KM=cab?34:26,o=[],R=new Map([...tab.querySelectorAll('tbody tr')].map(e=>[+e.dataset.i,e])),W=tab.querySelector('.p1').offsetWidth,F=cab?17:13,y0=cab?21:15;
 const lab=cab?72:84,nf=cab?11.5:10.5,hh=nf+1;   // Namen und Längen der Tunnel und Brücken: Breite, Schrift, Zeilenhöhe
 for(const t of S.hp){t.m=t.b.filter(b=>b[4]||b[2]!='B'||b[3]>=100).map(b=>({b,w:hpUm(b[4],b[3],Math.floor(lab/nf/.486))}))}
 for(const t of S.hp)t.z.forEach((z,j)=>{const e=R.get(z.i),n=t.z[j+1],L=n?t.m.filter(m=>(m.b[0]+m.b[1])/2>=z.s&&(m.b[0]+m.b[1])/2<n.s).reduce((a,m)=>a+m.w.length*hh+4,0)+(n.s>z.s?4:0):0,c=Math.max(...[...e.cells].slice(1).map(c=>{const q=document.createRange();q.selectNodeContents(c);return q.getBoundingClientRect().height}),cab?34:22)+8;e.style.setProperty('--b',c+'px');e.style.height=Math.max(c+(cab?4:2),n?(n.s-z.s)/1000*KM:c,L)+'px'});
 const T0=tab.getBoundingClientRect().top,txt=(x,y,s,a='start',f=F,e='')=>o.push(`<text x="${x.toFixed(1)}" y="${(y+f*.36).toFixed(1)}" text-anchor="${a}" font-size="${f}" ${e}>${s}</text>`);
 const XH=cab?38:32,XB=W-1,NG=cab?54:48,X0=XH+6+lab,X1=XB-NG-6,U=X1-X0;
 for(const t of S.hp){if(t.h.length<2)continue;for(const z of t.z)z.y=R.get(z.i).getBoundingClientRect().top-T0+y0;
  const A=t.z.filter((z,j)=>!j||z.s>t.z[j-1].s),y=s=>{let i=1;while(i<A.length-1&&s>A[i].s)i++;const a=A[i-1],b=A[i]||a;return b.s>a.s?a.y+(b.y-a.y)*(s-a.s)/(b.s-a.s):a.y};
  const sk=Math.min(cab?.5:.42,Math.max(U/260,U/(Math.max(...t.h.map(h=>h[1]))-Math.min(...t.h.map(h=>h[1]))||1))),gr=U/sk,hz=[];let a=0;const da=t.z.filter(z=>z.da);   // Horizont wechselt bei einem Betriebspunkt, sobald der Platz nicht reicht
  const sp=(u,v)=>{const q=[hpH(t,u),hpH(t,v),...t.h.filter(h=>h[0]>u&&h[0]<v).map(h=>h[1])];return[Math.min(...q),Math.max(...q)]};
  while(a<da.length-1){let b=a+1;while(b+1<da.length){const[m,n]=sp(da[a].s,da[b+1].s);if(n-m>gr)break;b++}hz.push([da[a].s,da[b].s,sp(da[a].s,da[b].s)[0]]);a=b}
  const hx=(s,auf=1)=>{const q=hz.filter(h=>s>=h[0]-.5&&s<=h[1]+.5);return(q.at(auf?-1:0)||hz.at(-1))[2]},x=(s,auf=1)=>X1-(hpH(t,s)-hx(s,auf))*sk;
  for(const[u,v]of hz){const q=[[u,hpH(t,u)],...t.h.filter(h=>h[0]>u&&h[0]<v),[v,hpH(t,v)]].map(h=>`${x(h[0],h[0]<v).toFixed(1)},${y(h[0]).toFixed(1)}`).join(' ');o.push(`<polygon class="f" points="${XB},${y(u).toFixed(1)} ${q} ${XB},${y(v).toFixed(1)}"/><polyline class="t" points="${q}"/>`)}
  for(const z of t.z){if(z.da)o.push(`<line class="${R.get(z.i).querySelector('.bp').classList.contains('B')?'l':'l d'}" x1="${x(z.s).toFixed(1)}" x2="${XB}" y1="${z.y}" y2="${z.y}"/>`)}
  for(const[u,v,a]of t.b){const br=a=='B';let p=y(u),q=y(v),ps;if(q-p<3){const m=(p+q)/2;p=m-1.5;q=m+1.5;const X=x((u+v)/2);ps=[[X,p],[X,q]]}else ps=[[x(u),p],...t.h.filter(h=>h[0]>u&&h[0]<v).map(h=>[x(h[0]),y(h[0])]),[x(v,0),q]];
    const w=br?-5:cab?8:6;o.push(`<polygon class="${a=='G'?'ga':'s'}" points="${ps.map(c=>c.map(z=>z.toFixed(1)).join()).join(' ')} ${ps.reverse().map(c=>(c[0]-w).toFixed(1)+','+c[1].toFixed(1)).join(' ')}"/>`)}
  const f2=F-2,Q=t.m.map(m=>{const s=(m.b[0]+m.b[1])/2;return{w:m.w,y:y(s),x:x(s)-(m.b[2]=='B'?0:7)}}),top=hpVert2(Q.map(m=>[m.y-m.w.length*hh/2,m.w.length*hh+4]),t.z[0].y-8);
  Q.forEach((m,i)=>{m.w.forEach((z,j)=>txt(XH+6,top[i]+j*hh+hh/2,esc(z),'start',nf,'class="na"'));const a=XH+9+Math.max(...m.w.map(z=>z.length))*nf*.495,b=Math.max(a,X0-2),c=top[i]+m.w.length*hh/2;if(m.x-b>2)o.push(`<polyline class="v" points="${a.toFixed(1)},${c.toFixed(1)} ${b.toFixed(1)},${c.toFixed(1)} ${m.x.toFixed(1)},${m.y.toFixed(1)}"/>`)});
  const N=t.g.filter(g=>g[2]),Yg=hpVert(N.map(g=>(y(g[0])+y(g[1]))/2),F+4);N.forEach((g,i)=>{txt(XB-NG*.72,Yg[i],g[2][0],'middle',F+(cab?2:3),'class="h b"');txt(XB-NG*.24,Yg[i],g[2][1],'middle',F+(cab?2:3),'class="h b"')});
  for(const[s,m]of t.x){const Y=y(s),a=A.findLast(z=>z.y<=Y)?.y??-99,b=A.find(z=>z.y>Y)?.y??1e9;if(b-a>2*F+4)txt(4,Math.max(a+F+2,Math.min(b-F-2,Y)),m.toFixed(0),'start',F,'class="i"')}   // Kuppe oder Senke zwischen zwei Betriebspunkten
  for(const[s,a,b]of t.k){const Y=y(s),st=a.length<2||b.length<2,X=x(s);o.push(`<line class="${st?'e':'q'}" x1="4" x2="${(X-8).toFixed(1)}" y1="${Y.toFixed(1)}" y2="${Y.toFixed(1)}"/>`);txt(X+6,Y-7,a,'start',f2,'class="h na"');txt(X+6,Y+8,b,'start',f2,'class="h na"')}}
 if(tab.nextElementSibling?.matches('svg.hps'))tab.nextElementSibling.remove();const v=document.createElement('div');v.innerHTML=`<svg class="hps" width="${W}" height="${tab.offsetHeight}">${o.join('')}</svg>`;const s=v.firstChild;s.style.top=tab.offsetTop+'px';tab.after(s)}
function hpVert2(L,o0){   // Blöcke verschiedener Höhe [oben, Höhe] der Reihe nach, möglichst nahe an der Wunschlage
 const B=[];let v=0;const V=L.map(l=>{const a=v;v+=l[1];return a});L.forEach((l,i)=>{B.push([l[0]-V[i],1]);while(B.length>1&&B.at(-2)[0]>B.at(-1)[0]){const[m,k]=B.pop(),b=B.at(-1);b[0]=(b[0]*b[1]+m*k)/(b[1]+k);b[1]+=k}});const o=[];for(const[m,k]of B)for(let j=0;j<k;j++)o.push(Math.max(m,o0)+V[o.length]);return o}
function hpUm(n,L,C){   // Name und Länge in kurze Zeilen brechen, «Hondrich-tunnel» bei Bedarf trennen
 const w=[];let l='';for(const q of((n||'')+' '+L+'\u00a0m').trim().replace(/(\S{4,}?)(tunnel|viadukt|brücke|galerie)\b/g,(z,a,b)=>z.length>C?a+'- '+b:z).split(' ')){if(l&&(l+' '+q).length>C){w.push(l);l=q}else l=l?(l.endsWith('-')?l.slice(0,-1)+q:l+' '+q):q}w.push(l);return w}
function route(){const z=S.zeig&&!cab,neu=z?eigenN(cur):null,ae=(it,f)=>z&&eigenZ(it,f)?' ae':'',r=cur,sl=S.sel,st=view(r),al=altsFor(r),one=sl.length==1&&st[sl[0]]&&st[sl[0]].sep==null,u=edit?usage():null;
 const rt=edit?`<span class="rowt"><button data-a="undo"${HS.length?'':' disabled'} title="Rückgängig">↶</button><button data-a="redo"${FS.length?'':' disabled'} title="Wiederholen">↷</button><button data-a="addrow">+ Zeile</button>${sl.length?`<button data-a="clr" title="Auswahl aufheben">✕ ${sl.length} gewählt</button><button data-a="up" title="Nach oben">▲</button><button data-a="dn" title="Nach unten">▼</button>${one?`<select id="rt"><option value="B"${st[sl[0]].typ=='B'?' selected':''}>Bahnhof</option><option value="H"${st[sl[0]].typ!='B'?' selected':''}>Haltestelle</option></select><button data-a="rorig"${F.some(f=>eigenZ(r.items[sl[0]],f))?'':' disabled'} title="Nur diesen Betriebspunkt auf den Online-Stand zurücksetzen">Original ${esc(st[sl[0]].betriebspunkt)}</button>`:''}<button data-a="rdup">Duplizieren</button><button data-a="rdel">Löschen</button>`:''}</span>`:'';
 const hn=hpNeben(),hp=hpAn()?hpTab(st,r,hn):'',flu=r.flu&&!edit;   // hp: '' = aus, null = für diese Strecke gibt es keines; flu = nur angeschaut, noch nicht gespeichert
 return `<header>${cab&&laeuft()?`<span class="ob">${anz()}</span>`:'<button data-a="back">◀ Menü</button>'}<b class="nm">${esc(r.name)}</b>${amUI()}<button data-a="cab">${cab?'Übersicht':'Führerstand'}</button>${cab&&S.hpd?`<button data-a="prof" class="${S.prof?'on':''}" title="${S.prof?'Zurück zur Tabelle':'Höhenprofil'}" aria-label="Profil" aria-pressed="${!!S.prof}">${HPI}<span class="pt"> Profil</span></button>`:''}${NACHT()}${cab?'':INFO}<i class="br"></i>
${cab?'':`<span class="tools">${edit?`<button data-a="edit" class="k-g">${SPI} Speichern</button><button data-a="edx" class="k-o" title="Alles seit «Bearbeiten» ungeschehen machen">✖ Abbrechen</button><button data-a="meta">Streckendaten</button>`:'<button data-a="edit">✎ Bearbeiten</button>'}<button data-a="names" class="${S.names?'on':''}${hp&&!hn?' weg':''}">Bahnhofsnamen</button>${edit||!S.hpd?'':`<button data-a="prof" class="${S.prof?'on':''}" title="Höhenprofil mit Neigungen, Tunneln und Brücken">${HPI} Profil</button>`}${edit?'<button data-a="farben">Hervorheben</button><button data-a="dup">Strecke duplizieren</button><button data-a="orig">Original</button><button data-a="del">Strecke löschen</button>':flu?`<button data-a="keep" title="Strecke behalten. Sonst verschwindet sie, sobald du sie verlässt">${SPI} Speichern</button><button data-a="favr" title="Strecke behalten und als Favorit markieren">☆ Favorit</button>`:'<button data-a="expr" title="Nur diese Strecke, ihre Betriebspunkte und deine Hervorhebungen">Export Strecke</button><button data-a="send" title="Diese Strecke mit deinen Einträgen an den Herausgeber schicken">Änderung einreichen</button>'}</span>`}${rt}${S.zh&&S.am=='pause'?'<div class="bkw hi" role="alert"><span>Für Zeitsteuerung muss Zugtyp vorgewählt werden.</span></div>':''}</header>${zeigBar()}${hp===null?'<div class="hpk">Kein Höhenprofil: Diese Strecke fehlt im RADN.</div>':''}
<div class="tbl${hp?hn?' nb':' hpt':''}">${hp&&!hn?hp+'</div>':`<table><thead><tr>${H.map((h,i)=>`<th style="width:${WD[i]}%">${F[i]=='abschnE'?SGH('E'):F[i]=='abschnA'?SGH('A'):h}</th>`).join('')}</tr></thead><tbody>${st.map((s,i)=>{const on=sl.includes(i),ce=edit&&!sl.length?' contenteditable="true"':'';
 if(s.sep!=null)return `<tr class="sep${on?' sl':''}${z&&neu(r.items[i])?' ae':''}" data-i="${i}"><td colspan="7"><div class="ce"${ce} data-f="sep">${esc(s.sep)}</div></td></tr>`;
 const it0=r.items[i],k=s.betriebspunkt,n=S.didok[k],nt=s.note,cf=edit&&s.cf?.length?new Set(s.cf):null,cn=u?{r:u.get(it0.r)||0,e:u.get(it0.e||it0.r)||0,a:u.get(it0.a||it0.r)||0}:null,c=cn?Math.max(cn.r,cn.e,cn.a):0;
 const bd=edit?(c>1?`<i class="bdg" title="Wird in mehreren Strecken verwendet – Änderungen gelten überall. Einfahrseite ×${cn.e}, Halteort ×${cn.r}, Ausfahrseite ×${cn.a}">×${c}</i>`:''):'';
 return `<tr data-i="${i}" class="${i==idx?'act ':''}${on?'sl ':''}${r.halte?.includes(k)?'hz':''}${z&&neu(it0)?' ae':''}">`+F.map(f=>f=='betriebspunkt'?`<td class="bp ${s.typ||'H'}${ae(it0,f)}"><span class="k"${ce} data-f="betriebspunkt">${esc(k)}</span>${bd}${S.names?(()=>{const km=kmAt(st,i,r.nums);return n||km!=null?`<small>${esc(n||'')}${km!=null?' · km '+km.toFixed(1):''}</small>`:''})():''}${nt?`<em class="nt">✎ ${esc(nt)}</em>`:''}</td>`:`<td class="${f=='abschnE'||f=='abschnA'?'az':''}${cf?.has(f)?' cf':''}${ae(it0,f)}"${cf?.has(f)?' title="Aus mehreren Strecken zusammengeführt – bitte prüfen"':''}><div class="ce"${ce} data-f="${f}">${f=='abschnE'||f=='abschnA'?azf(s[f]):fmt(s[f])}</div>${cf?.has(f)?`<button class="lk sol" data-a="sol" data-k="${esc((FP[f]&&it0[FP[f]])||it0.r)}" data-x="${f}">So lassen</button>`:''}${f=='bemerkung'?lks(s).filter(e=>e.z!=r.id).map(e=>`<button class="lk" data-l="${esc(e.z)}" title="${esc(e.z)}">→ ${esc(e.t)}</button>`).join(''):''}</td>`).join('')+'</tr>'+altRow(al,i)}).join('')}</tbody></table>${hp?`<div class="hpn">${hp}</div>`:''}</div>`}`}
const snapStr=()=>JSON.stringify({c:cur,p:S.pend,b:Object.fromEntries(cur.items.flatMap(it=>it.r?[...keysOf(it),S.bps[it.r]?.betriebspunkt+'·T']:[]).map(k=>[k,S.bps[k]??null]))});   // auch Typ (K·T) und offene Konflikte
const snap=()=>{HS.push(snapStr());if(HS.length>100)HS.shift();FS=[]};
const rest=js=>{const o=JSON.parse(js);for(const k of Object.keys(cur))delete cur[k];Object.assign(cur,o.c);for(const[k,v]of Object.entries(o.b))if(v)S.bps[k]=v;else if(k.endsWith('·T'))delete S.bps[k];S.pend=o.p;S.sel=[];save();render()};
// ---- Bearbeiten: Jede Änderung wird laufend gesichert, gilt aber erst mit «Speichern». ED = Stand beim Antippen von «Bearbeiten», für «Abbrechen» und «Verwerfen»: der ganze Stand, nicht nur die Strecke, denn Einträge liegen zentral und wirken auch in anderen Strecken.
// Auf dem Gerät liegt so lange der Entwurf «ed» = eigene Änderungen von vorher (m). Beendet das Handy die App mitten im Bearbeiten, fragt sie beim nächsten Start
let ED=null;
const edStand=()=>JSON.stringify([S.routes,S.bps,S.cc]),edOffen=()=>!!ED&&![ED.j,ED.neu].includes(edStand());
function edAn(neu){   // neu = eben angelegte Strecke. Vor dem Anlegen aufrufen, danach nochmals mit neu
 if(!neu){ED={j:edStand(),n:JSON.stringify([S.pend,S.mine,S.bk]),id:cur?.id,m:JSON.stringify(S.mine)};S.fe=cur?.id}else ED.neu=edStand();
 put('ed',{id:cur?.id,name:cur?.name,m:ED.m,m1:JSON.stringify(diff()),cc:clone(S.cc),bk:JSON.parse(ED.n)[2]})}
function edFertig(){if(cur)delete cur.flu;ED=null;S.fe=null;edit=false;S.sel=[];mZeile();save();put('ed',null);wfSetz();render()}
async function edZurueck(){const id=cur.id;[S.routes,S.bps,S.cc]=JSON.parse(ED.j);[S.pend,S.mine,S.bk]=JSON.parse(ED.n);
 cur=S.routes.find(r=>r.id==(ED.id??''))||null;if(cur?.id!=id)idx=0;idx=Math.min(idx,Math.max(0,(cur?.items.length||0)-1));ED=null;S.fe=null;edit=false;S.sel=[];mZeile();await ccSave();await save();await put('ed',null);wfSetz();render()}   // neue Strecke abgebrochen: zurück ins Menü
async function raus(){   // vor «Menü», «Führerstand» und Verknüpfungen: nur fragen, wenn etwas geändert ist. false = weiter bearbeiten
 if(!edit)return true;document.activeElement?.blur?.();
 if(!edOffen()){if(ED?.neu)await edZurueck();else{ED=null;S.fe=null;edit=false;S.sel=[];mZeile();await put('ed',null)}return true}
 const x=await modal('Du hast Änderungen, die noch nicht gespeichert sind.',null,[['Speichern','ok','k-g'],['Verwerfen','weg','k-r'],['Weiter bearbeiten','x','k-o']]);
 if(x.v=='ok')edFertig();else if(x.v=='weg')await edZurueck();else return false;return true}
async function entwurf(e){   // beim Start: angefangene Bearbeitung, bei der die App beendet wurde
 if(!e)return;let v='weg';
 if(![e.m,e.m1].includes(JSON.stringify(S.mine))||JSON.stringify(S.cc)!=JSON.stringify(e.cc)){const R=S.routes;render();S.routes=R;   // Menü dahinter; die bearbeitete Strecke bleibt dabei, auch wenn sie aus Karte oder Zugnummer stammt
  do v=(await modal(`Die App wurde beendet, während du ${e.name?'«'+e.name+'»':'eine Strecke'} bearbeitet hast. Was du bis dahin geändert hast, ist noch da.`,null,[['Speichern','ok','k-g'],['Verwerfen','weg','k-r']])).v;while(v!='ok'&&v!='weg')}
 if(v=='ok'){for(const r of S.routes)delete r.flu;await save()}else{overlay(JSON.parse(e.m));S.cc=e.cc;S.bk=e.bk||S.bk;await ccSave();await save()}
 await put('ed',null)}
const selRow=(i,sh)=>{const q=S.sel;if(sh&&q.length){const a=q.at(-1),x=Math.min(a,i),y=Math.max(a,i);S.sel=[...new Set([...q,...Array.from({length:y-x+1},(_,k)=>x+k)])]}else S.sel=q.includes(i)?q.filter(k=>k!=i):[...q,i];render()};
const mv=d=>{if(!S.sel.length)return;const st=cur.items,set=new Set(S.sel);let ch=false;snap();
 for(const i of [...set].sort((a,b)=>d<0?a-b:b-a)){const j=i+d;if(j<0||j>=st.length||set.has(j))continue;[st[i],st[j]]=[st[j],st[i]];set.delete(i);set.add(j);ch=true}
 S.sel=[...set];if(ch){relinkAll();save();render()}else HS.pop()};
function rekey(i,v){   // Kürzel geändert: Zeile neu zuordnen, danach auch die Nachbarzeilen (ihre Seiten hängen am Nachbarn)
 const it=cur.items[i];if(!v){for(const k of keysOf(it))if(S.bps[k])S.bps[k].betriebspunkt='';return}
 relinkAll(i,v);if(S.bps[it.r]&&S.typ[v])S.bps[it.r].typ=S.typ[v]}
function relinkAll(i0=-1,v0=''){   // nach Ändern, Einfügen, Löschen, Verschieben: alle Zeilen der Strecke mit den richtigen Einträgen verbinden; Inhalte wandern mit
 const kOf=(x,j)=>x.sep!=null?null:j==i0?v0:S.bps[x.r]?.betriebspunkt||'',rows=cur.items.map((x,j)=>({x,j,k:kOf(x,j)})).filter(o=>o.k!=='');   // Zeilen ohne Kürzel zählen nicht (sie trennen nicht)
 const ks=rows.map(o=>o.k);rows.forEach((o,c)=>{if(o.k!=null)relink(o.x,ks,c,o.k)})}
function relink(it,ks,c,v){const p=(it.r||'').split('·')[0];if(p=='kopie')return;const K=keysFor(ks,c),u=usage([...S.routes,...S.pk.map(pkR).filter(Boolean)]);   // Einträge von Strecken im Papierkorb bleiben, damit sie beim Wiederherstellen noch da sind
 if(keysOf(it).length==3&&K.r==it.r&&K.e==it.e&&K.a==it.a){if(S.bps[it.r])S.bps[it.r].betriebspunkt=v;return}
 for(const pt of'rea'){const old=it[pt]||it.r,o=S.bps[old],nk=K[pt];if(!o){ensureP(nk,v,pt);it[pt]=nk;continue}if(nk==old){o.betriebspunkt=v;continue}
  const ex=S.bps[nk],n=u.get(old)||0;
  if(ex){PF[pt].forEach(f=>{const x=txt(ex[f]).trim(),y=txt(o[f]).trim();if(!y||x==y||/^-+$/.test(x)&&/^-+$/.test(y))return;   // wie beim Zusammenführen: leer + Wert = ergänzen, zwei Werte = beide behalten und orange markieren
    if(!x)ex[f]=o[f];else{ex[f]=cat(ex[f],o[f]);if(!(ex.cf||(ex.cf=[])).includes(f))ex.cf.push(f)}});if(pt=='r'&&o.note&&!ex.note)ex.note=o.note;if(n<=1)delete S.bps[old]}
  else{const c2=n<=1?o:clone(o);c2.betriebspunkt=v;S.bps[nk]=c2;if(n<=1)delete S.bps[old]}
  it[pt]=nk}}
function inlineSave(e){const el=e.target,tr=el.closest?.('tr');if(!edit||!cur||!tr||!el.isContentEditable||!el.dataset.f)return;const i=+tr.dataset.i,it=cur.items[i],f=el.dataset.f;if(!it)return;
 let v=el.innerText.replace(/ /g,' ').replace(/^\n+|\n+$/g,'');
 if(f=='sep'){v=v.trim();if(!v||v==it.sep)return;snap();it.sep=v;save();return}
 const c=S.bps[it.r];if(!c)return;
 if(f=='betriebspunkt'){v=v.trim().toUpperCase();if(v==c.betriebspunkt)return;snap();rekey(i,v);save();if(e.relatedTarget?.closest?.('button'))setTimeout(render,300);else render();return}   // auf einen Knopf getippt: erst danach neu zeichnen, sonst geht der Druck verloren
 const o=recFor(it,f);if(!o||v==txt(o[f]))return;snap();o[f]=v;if(o.cf){o.cf=o.cf.filter(x=>x!=f);if(!o.cf.length)delete o.cf}save();el.innerHTML=f=='abschnE'||f=='abschnA'?azf(v):fmt(v);el.parentElement.classList.remove('cf');el.parentElement.querySelector('.sol')?.remove();if(S.zeig)el.parentElement.classList.toggle('ae',eigenZ(it,f));$('[data-a=undo]')?.removeAttribute('disabled')}
function go(i,sc=true){const n=cur.items.length;if(!n)return;idx=Math.max(0,Math.min(n-1,i));document.querySelectorAll('tr.act').forEach(e=>e.classList.remove('act'));const[e,p]=document.querySelectorAll(`tr[data-i="${idx}"]`);if(e){e.classList.add('act');if(sc||p&&!gelb())zurZeile(e)}
 if(p){p.classList.add('act');hpGleich()}   // p = dieselbe Zeile im Profil daneben
 if(S.wf&&S.wf.i!=idx)wfSetz();lage()}
function hpGleich(){   // Profil daneben so schieben, dass die gelbe Zeile gleich hoch steht wie in der Tabelle. Ist sie dort weggescrollt, gilt die Zeile am oberen bzw. unteren Rand
 const n=$('.hpn'),e=$('.nb>table tr.act'),p=n?.querySelector('tr.act');if(!e||!p)return;
 const o=kopfU(),u=innerHeight,r=e.getBoundingClientRect().top;let y=r,z=p,f=0;
 if(r<o||r>u){const T=[...document.querySelectorAll('.nb>table tr[data-i]')],t=T.find(t=>t.getBoundingClientRect().bottom>(r<o?o:u))||T.at(-1),q=t.getBoundingClientRect();
  y=r<o?o:u;f=Math.max(0,Math.min(1,(y-q.top)/(q.height||1)));z=n.querySelector(`tr[data-i="${t.dataset.i}"]`)}
 const q=z.getBoundingClientRect();n.scrollTop+=q.top+f*q.height-y}
// ---- Strecken öffnen und verlassen
// flu = Strecke aus Karte oder Zugnummer, erst angeschaut: Sie verschwindet beim Verlassen (render), ausser man speichert, bearbeitet oder markiert sie als Favorit. Einträge an Betriebspunkten liegen zentral und bleiben immer
function oeffne(r,i=0){if(S.am!='aus'&&mr?.id!=r.id)stopAuto();   // die Automatik endet erst, wenn eine andere Strecke geöffnet wird
 if(!S.routes.includes(r)){S.routes.push(r);for(const it of r.items)if(it.r)for(const pt of'rea')if(it[pt])ensureP(it[pt],it.r.split('·')[0],pt)}
 cur=r;idx=laeuft()?mi:i;edit=false;S.map=false;wfSetz()}
const behalten=()=>{delete cur.flu;save();wfSetz()};
// wf = zuletzt offene Strecke mit Zeile, für «Weiterfahren» im Hauptmenü: nach einem Neustart unterwegs, oder solange die Automatik im Hintergrund läuft. Wer die Strecke mit «Menü» verlässt, braucht sie nicht mehr
const wfSetz=()=>{S.wf=cur?{id:cur.id,name:cur.name,i:idx,k:kz(cur,idx),cab,am:laeuft()?S.am:'',r:cur.flu?cur:undefined}:null;return put('wf',S.wf)};
const wfBar=()=>{const w=S.wf;return w?`<div class="bkw wfb"><button data-a="wf">▶ Weiterfahren mit <b>${esc(w.name)}</b>${w.k?' ab '+esc(S.didok[w.k]||w.k):''}</button><button data-a="wfx" title="${laeuft()?'Automatik stoppen':'Ausblenden'}" aria-label="${laeuft()?'Automatik stoppen':'Ausblenden'}">✕</button></div>`:''};
// ---- Automatik: GPS oder Zeitsteuerung. Sie gehört zu einer Strecke (mr) und läuft weiter beim Wechsel zwischen Führerstand und Übersicht, beim Bearbeiten und im Hauptmenü. mi = ihre Zeile, mKz = Kürzel dort
let wid=null,gk=-1,gw=null,lastFix=0,mr=null,mi=0,mKz='';
const laeuft=()=>S.am=='gps'||S.am=='zeit',mRoute=()=>S.routes.find(r=>r.id==mr?.id)||mr;   // nach «Abbrechen» ist es dieselbe Strecke, aber ein neuer Datensatz
const kz=(r,i)=>{const it=r?.items[i];return it?.r&&S.bps[it.r]?.betriebspunkt||''};
function auto(i){   // die Automatik ist bei Zeile i. Beim Bearbeiten wird nicht geblättert, erst danach (mZeile)
 const r=mRoute()||cur;mi=i;mKz=kz(r,i);if(cur&&cur.id==r?.id){if(!edit)go(i)}else if(S.wf&&S.wf.i!=i){S.wf.i=i;S.wf.k=mKz;put('wf',S.wf);const e=$('#wf');if(e)e.innerHTML=wfBar()}}
function mZeile(){   // nach dem Bearbeiten: zur Zeile der Automatik, auch wenn Zeilen dazugekommen oder weggefallen sind
 if(!laeuft()||mr?.id!=cur?.id)return;const r=mRoute(),L=r.items.map((_,i)=>i).filter(i=>kz(r,i)==mKz);mi=L.length?L.reduce((a,b)=>Math.abs(b-mi)<Math.abs(a-mi)?b:a):Math.max(0,Math.min(mi,r.items.length-1));idx=mi}
const gstat=(t,c)=>{S.gs=t;if(c)S.gc=c;const e=$('.gt');if(e){e.className=gtk(t);e.querySelector('.gtx').innerHTML=gtx(t);nmSetz()}};
function stopWatch(){if(wid!=null)navigator.geolocation.clearWatch(wid);wid=null;clearInterval(gw);gw=null;gk=-1;clearInterval(timer);timer=null}
function stopAuto(){stopWatch();mr=null;S.am='aus';S.gs='';S.gc='g0';S.zh=false}
const startAuto=m=>{stopWatch();S.zh=false;S.am=m;mr=cur;mi=idx;mKz=kz(cur,idx)};
function gps(){if(!navigator.geolocation){stopAuto();S.gs='Ortung\nnicht möglich';S.gc='g1';return render()}
 startAuto('gps');S.gs='Suche\nSignal …';S.gc='g1';lastFix=Date.now();
 wid=navigator.geolocation.watchPosition(onPos,e=>gstat(['','Standort\ngesperrt','Position\nunbekannt','kein\nSignal'][e.code]||'GPS-Fehler','g1'),{enableHighAccuracy:true,maximumAge:2000,timeout:20000});
 gw=setInterval(()=>{if(Date.now()-lastFix>15000)gstat('kein\nSignal','g1')},3000);wfSetz();render()}
function pauseAuto(){stopWatch();S.am='pause';S.gs='pausiert';S.gc='g0';wfSetz();render()}
// Gleisverlauf fürs GPS. S.gl = gleis.json: {'TH>UTI':[[Ost,Nord,…],…]}, macht tools/build_profile.py. Gemessen wird in Schweizer Koordinaten (m)
const lv95=([b,l])=>{const p=(b*3600-169028.66)/1e4,q=(l*3600-26782.5)/1e4;return[72.37+211455.93*q-10938.51*q*p-.36*q*p*p-44.54*q**3,147.07+308807.95*p+3745.25*q*q+76.63*p*p-194.56*q*q*p+119.79*p**3]};   // Näherungsformel der swisstopo, auf 1 m genau
const glAus=l=>{const o=[];let x=0,y=0;for(let i=0;i<l.length;i+=2)o.push([x+=l[i],y+=l[i+1]]);return o};
const glLinien=(a,b)=>[...(S.gl[a+'>'+b]||[]).map(glAus),...(S.gl[b+'>'+a]||[]).map(l=>glAus(l).reverse())];
const lot=(P,[a,b,c,d])=>{const x=c-a,y=d-b,t=Math.max(0,Math.min(1,((P[0]-a)*x+(P[1]-b)*y)/(x*x+y*y||1)));return{t,d:Math.hypot(a+t*x-P[0],b+t*y-P[1])}};   // Abstand von P zu einem Linienstück und Lage darauf
let GL={};
function gleisVon(r){   // Z = Zeilen mit Standort und ihrer Lage u (m ab Anfang), E = Länge jedes Teils, L = Linienstücke [x,y,x,y, u Anfang, u Ende, Teil, echt]. echt = Gleis bekannt, sonst gerade Linie zwischen zwei Standorten
 const key=r.items.map((_,i)=>kz(r,i)).join()+'|'+(r.nums||[]);if(GL.key==key)return GL;
 const Z=[],L=[],E=[],ort=k=>S.xy[k]&&lv95(S.xy[k]);
 hpRechnen(r.items.map((it,i)=>it.sep!=null?it:{betriebspunkt:kz(r,i)}),r.nums||[]).forEach((t,n)=>{
  const z=t.z.map(q=>({i:q.i,k:q.k,s:q.s,n,p:ort(q.k)})).filter(q=>q.p),J=t.B.map(b=>z.findIndex(q=>q.i==b.i));if(!z.length)return;let u=0;z[0].u=0;
  const gerade=(a,b)=>{for(let j=a+1;j<=b;j++){const p=z[j-1].p,q=z[j].p,l=Math.hypot(p[0]-q[0],p[1]-q[1]);L.push([...p,...q,u,u+l,n,0]);z[j].u=u+=l}};
  let l=0;t.W.forEach((w,j)=>{const a=J[j],b=J[j+1];if(a<0||b<0||b<=a||!w?.length)return;gerade(l,a);const ua=u,von=L.length;
   for(const[v,k,x]of w){let e=1,Q=glLinien(v,k);if(!Q.length){const p=ort(v),q=ort(k);e=0;Q=p&&q?[[p,q]]:[]}
    for(const q of Q){const W=[0];for(let i=1;i<q.length;i++)W.push(W[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const f=x[1]/(W.at(-1)||1);for(let i=1;i<q.length;i++)L.push([...q[i-1],...q[i],u+W[i-1]*f,u+W[i]*f,n,e])}u+=x[1]}
   for(let i=a+1;i<b;i++){let c=null;for(const s of L.slice(von)){const h=lot(z[i].p,s);if(!c||h.d<c.d)c={d:h.d,u:s[4]+h.t*(s[5]-s[4])}}   // Punkt ohne RADN (Bern West): wo er am nächsten am Gleis liegt
    z[i].u=Math.max(z[i-1].u,c&&c.d<500?c.u:ua+(u-ua)*(z[i].s-z[a].s)/(z[b].s-z[a].s||1))}
   z[b].u=u;l=b});
  gerade(l,z.length-1);E[n]=u;Z.push(...z)});
 gk=-1;return GL={key,Z,E,L:L.map(s=>[...s,Z.findLastIndex(z=>z.n==s[6]&&z.u<=s[4]+1)])}}
function onPos(p){lastFix=Date.now();const r=mRoute()||cur;if(!r)return;const q=[p.coords.latitude,p.coords.longitude],ac=Math.round(p.coords.accuracy),v=p.coords.speed!=null&&p.coords.speed>=0?' · '+Math.round(p.coords.speed*3.6)+' km/h':'';
 if(ac<=80&&cur&&cur.id==r.id&&!edit){const al=altsFor(cur),V=view(cur),pd=(ps,x)=>{const P=lv95(x),Q=ps.map(lv95);return Math.min(...Q.map((b,k)=>lot(P,[...Q[Math.max(0,k-1)],...b]).d))};   // Alternativweg: Standort nahe der Alternative (<150 m) und weit weg vom gezeigten Weg (>400 m) -> wechseln
  for(const c of al){const pa=c.ks.map(k=>S.xy[k]).filter(Boolean),pm=V.slice(c.i,c.j+1).map(s=>S.xy[s.betriebspunkt]).filter(Boolean);if(pa.length<2||pm.length<2)continue;if(pd(pa,q)<150&&pd(pm,q)>400){swapAlt(c);save(1);wfSetz();render();break}}}
 const{Z,L,E}=gleisVon(r),P=lv95(q),gut=ac<=50?'g3':'g2';if(!L.length)return gstat('Orte\nunbekannt','g2');
 let b=null,n=null;for(const s of L){const h=lot(P,s),c={d:h.d,u:s[4]+h.t*(s[5]-s[4]),n:s[6],e:s[7]};if(!b||c.d<b.d)b=c;if(gk>=0&&s[8]>=gk-2&&s[8]<=gk+8&&(!n||c.d<n.d))n=c}   // b = nächste Stelle der ganzen Strecke, n = in der Nähe der bisherigen Zeile (Kehrtunnel, Hin- und Rückweg)
 if(n&&(n.d<=(n.e?150:400)||n.d<=b.d))b=n;
 const fern=b.d<1e3?Math.round(b.d/10)*10+' m':(b.d/1e3).toFixed(b.d<1e4?1:0)+' km',ende=b.u<1||b.u>E[b.n]-1,neben=b.e?b.d>=(ende?300:80)&&b.d>ac:b.d>2000;   // am ersten und letzten Bahnhof steht der Zug oft ein Stück vor oder hinter der Bahnhofsmitte; ohne bekanntes Gleis erst ab 2 km; nie eine Warnung, wenn das GPS ungenauer ist als der Abstand
 if(b.d<=2000){gk=Z.findLastIndex(z=>z.n==b.n&&z.u<=b.u+1);if(gk<0)gk=Z.findIndex(z=>z.n==b.n);const z=Z[gk],w=Z[gk+1]?.n==b.n?Z[gk+1]:null,x=b.u-z.u;auto(!w||x<150&&x<(w.u-z.u)/2?z.i:w.i)}
 if(neben)gstat('Abweichung · '+fern,b.d>=200?'g1':'g2');else gstat('±'+ac+' m'+v,gut)}
// Zeitsteuerung: zt0 = Zeitpunkt, zu dem die Fahrt nach Fahrplan am Anfang der Strecke begonnen hätte
let zt0=0,zPlan={};const zeitPlan=()=>{const r=mRoute(),k=S.zp+'|'+r.items.map((_,i)=>kz(r,i));if(zPlan.k!=k)zPlan={k,a:times(r,S.zp)||[]};return zPlan.a};
const zeitAb=()=>{const a=zeitPlan();let x=0;for(let i=0;i<=mi;i++)if(a[i]!=null)x=a[i];zt0=Date.now()-x*1000};
function zeitTick(){const a=zeitPlan(),e=(Date.now()-zt0)/1000;let j=mi;a.forEach((x,i)=>{if(i>mi&&x!=null&&x<=e)j=i});if(j!=mi)auto(j)}
const hand=(i,sc)=>{go(i,sc);if(laeuft()&&mr?.id==cur.id){mi=idx;mKz=kz(cur,idx);if(S.am=='zeit')zeitAb()}};   // von Hand gewählte Zeile: Die Zeitsteuerung läuft ab hier weiter (z. B. bei Verspätung)
function splay(){const k=selProf();if(!k){S.zh=true;return render()}if(!times(cur,k))return note('Keine Fahrzeitdaten für '+cur.name+'.');
 startAuto('zeit');S.zp=k;S.gs=k.replace(' ','\n');S.gc='g3';zeitAb();timer=setInterval(zeitTick,1000);wfSetz();render()}
function fillRadn(r){const rows=radnRows(r.nums,r.direction,false);if(!rows.length)return false;
 const old=[...r.items],used=new Set(),ks=rows.map(p=>p.sep!=null?null:p.k),pool=k=>{const j=old.findIndex((it,x)=>!used.has(x)&&it.r&&S.bps[it.r]?.betriebspunkt==k);if(j>=0){used.add(j);return old[j]}};
 const items=rows.map((p,i)=>{if(p.sep!=null)return{sep:p.sep};const o=pool(p.k);if(o)return o;const K=keysFor(ks,i,r.id,r.direction);for(const pt of'rea')ensureP(K[pt],p.k,pt);return K}),left=old.filter((it,x)=>it.r&&!used.has(x));
 if(left.length)items.push({sep:'Weitere Einträge (nicht im RADN)'},...left);r.items=items;
 const kk=rows.map(p=>p.k).filter(k=>k&&S.xy[k]);if(kk.length>1)r.direction=rich(S.xy[kk[0]],S.xy[kk.at(-1)]);return true}
function radnRows(nums,dir,rev){   // gewählte RADN-Strecken in geografischer Abfolge; Gabelungen, Abzweige und Alternativen mit Doppellinie
 const mkL=(g,n)=>{const bs=g[0].blocks;return{n,main:bs.filter(b=>b.kind=='main').map(b=>({label:b.label,pts:b.pts.map(p=>p.k)})),br:bs.filter(b=>b.kind!='main'),alt:g.slice(1)}};
 const ch=nums.filter(n=>S.radn[n]?.routes?.length).map(n=>mkL(S.radn[n].routes,n)).filter(l=>l.main.length);
 if(!ch.length)return[];
 const F=l=>l.main[0].pts[0],L=l=>l.main.at(-1).pts.at(-1),rv=l=>{l.main.reverse();l.main.forEach(b=>b.pts.reverse())},multi=ch.length>1,
  d=(a,b)=>{const p=S.xy[a],q=S.xy[b];return a==b?0:!p||!q?1e9:Math.hypot((q[1]-p[1])*Math.cos(p[0]*Math.PI/180),q[0]-p[0])},
  nm=n=>{const i=S.info[n];return'Strecke '+n+(i?.an?' '+i.an+' – '+i.bn:'')},   // Beschriftung aus der Streckenübersicht statt aus dem Tabellenkopf
  sgs=l=>l.main.map((b,j)=>({lab:'Weiter: '+b.label,need:j>0,ks:[...b.pts]})),
  rvS=sg=>{const n=sg.length;return[...sg].reverse().map((b,i)=>({lab:b.lab,need:i>0&&sg[n-i].need,ks:[...b.ks].reverse()}))},
  cut=(sg,c)=>{const o=[];for(const s of sg){if(c>=s.ks.length){c-=s.ks.length;continue}o.push({...s,need:o.length?s.need:false,ks:s.ks.slice(c)});c=0}return o},   // die ersten c Punkte weglassen
  keep=(sg,c)=>{const o=[];for(const s of sg){if(c<=0)break;o.push({...s,ks:s.ks.slice(0,c)});c-=s.ks.length}return o};   // nur die ersten c Punkte behalten
 if(multi){   // Auswahlreihenfolge = Fahrtrichtung: jede Strecke so ausrichten, dass sie an die vorherige anschliesst
  if(Math.min(d(F(ch[0]),F(ch[1])),d(F(ch[0]),L(ch[1])))<Math.min(d(L(ch[0]),F(ch[1])),d(L(ch[0]),L(ch[1]))))rv(ch[0]);
  for(let i=1;i<ch.length;i++)if(d(L(ch[i-1]),L(ch[i]))<d(L(ch[i-1]),F(ch[i])))rv(ch[i])}
 const mnK=new Set(ch.flatMap(l=>l.main.flatMap(b=>b.pts)));   // Alternativen, deren Enden auf dem Hauptweg liegen, sind in der Tabelle antippbar statt angehängt
 let mn=sgs(ch[0]);const ex=[];
 for(const l of ch.slice(1)){   // Anschluss an das Bisherige: gemeinsamer Punkt (Überstehendes weglassen), sonst Lücke über das RADN-Netz füllen
  const acc=mn.flatMap(b=>b.ks),A=acc.length;let best=null;
  for(const sg of[sgs(l),rvS(sgs(l))]){const f=sg.flatMap(b=>b.ks);for(let a=A-1;a>=Math.max(0,A-4);a--){const j=f.indexOf(acc[a]);if(j>=0&&j<f.length-1&&!f.slice(j+1).some(k=>acc.indexOf(k)>=0&&acc.indexOf(k)<=a)){if(!best||a>best.a)best={a,sg,j};break}}}   // kein Punkt doppelt
  if(best){mn=[...keep(mn,best.a+1),...cut(best.sg,best.j+1)];continue}
  const z=acc.at(-1),p1=gpath(z,F(l),S.radj),p2=gpath(z,L(l),S.radj),len=p=>p?p.length:1e9;let sg=sgs(l),p=p1;
  if(len(p2)<len(p1)){sg=rvS(sg);p=p2}
  if(p&&!p.slice(1,-1).some(k=>acc.includes(k))){mn.at(-1).ks.push(...p.slice(1,-1));mn.push(...sg.map((b,j)=>j?b:{...b,need:false}))}
  else mn.push(...sg.map((b,j)=>j?b:{...b,lab:'Lücke – '+nm(l.n),need:true}))}
 if(!multi)for(const l of ch){   // Abzweige und Alternativen nur bei einer einzelnen Strecke anhängen
  l.br.forEach(b=>{const k=b.pts.map(p=>p.k);if(b.kind=='alt'&&mnK.has(k[0])&&mnK.has(k.at(-1)))return;ex.push({lab:(b.kind=='alt'?'Alternative: ':'Abzweig: ')+b.label,ks:k})});
  l.alt.forEach(r=>r.blocks.forEach((b,j)=>ex.push({lab:'Alternative: '+(j?b.label:r.name),ks:b.pts.map(p=>p.k)})))}
 const ks=mn.flatMap(b=>b.ks).filter(k=>S.xy[k]);let m=mn,flip=!!(dir&&!multi&&ks.length>1&&rich(S.xy[ks[0]],S.xy[ks.at(-1)])!=dir);if(rev)flip=!flip;
 if(flip)m=rvS(mn);
 return[...m.flatMap((b,i)=>[...(b.need&&i?[{sep:b.lab}]:[]),...b.ks.map(k=>({k}))]),...ex.flatMap(b=>[{sep:b.lab},...b.ks.map(k=>({k}))])]}
// ---- Zugnummer: Laufweg aus dem Fahrplan, Betriebspunkte dazwischen aus dem RADN-Netz
const hsh=s=>{let h=5381;for(const c of s)h=(h*33+c.charCodeAt(0))>>>0;return h.toString(36)};
const zpat=q=>{const e=S.zg.z[q];return e?{P:S.zg.p[e[0]].split(' '),ln:e[1]}:null};
const zid=(q,z)=>'Zug:'+z.ln+':'+z.P[0]+'>'+z.P.at(-1)+':'+hsh(z.P.join(' '));
const cover=(ks,P)=>{let j=0,c=0;for(const k of ks){const t=P.indexOf(k,j);if(t>=0){c++;j=t+1}}return c};
function wpath(a,b){   // Abschnitt aus den eigenen Strecken (Word), die beide Halte in dieser Reihenfolge ohne Trennlinie dazwischen enthalten: der kürzeste
 let best=null;for(const r of S.routes){if(r.auto)continue;const v=view(r).map(s=>s.sep!=null?null:s.betriebspunkt);
  for(let i=v.indexOf(a);i>=0;i=v.indexOf(a,i+1)){for(let j=i+1;j<v.length&&v[j]!=null;j++)if(v[j]==b){if(!best||j-i<best.length-1)best=v.slice(i,j+1);break}}}return best}
function path(a,b){if(a==b)return[a];return wpath(a,b)||gpath(a,b,S.radj)||gpath(a,b,S.adj)}
function gpath(a,b,G){if(!G.has(a)||!G.has(b))return null;const w=(x,y)=>{const p=S.xy[x],q=S.xy[y];return p&&q?Math.hypot((q[1]-p[1])*Math.cos(p[0]*Math.PI/180),q[0]-p[0])*111:2};
 const D=new Map([[a,0]]),pr=new Map(),Q=new Set([a]),done=new Set();
 while(Q.size){let u=null,du=1/0;for(const x of Q){const v=D.get(x);if(v<du){du=v;u=x}}Q.delete(u);if(u==b||du>400)break;done.add(u);
  for(const v of G.get(u)||[]){if(done.has(v))continue;const nd=du+w(u,v);if(nd<(D.get(v)??1/0)){D.set(v,nd);pr.set(v,u);Q.add(v)}}}
 if(!pr.has(b)||D.get(b)>w(a,b)*2.5+5)return null;const o=[b];while(o[0]!=a)o.unshift(pr.get(o[0]));return o}
// ---- Alternativwege aus dem RADN (Blocktyp «alt»): an der Abzweigung eine antippbare Zeile; r.sw merkt sich den Hauptweg, solange die Alternative gezeigt wird
let ALT=null;const alt0=()=>{if(ALT)return ALT;ALT=[];for(const v of Object.values(S.radn))for(const q of v.routes)for(const b of q.blocks)if(b.kind=='alt'){const ks=b.pts.map(p=>p.k).filter(Boolean);if(ks.length>2){ALT.push(ks);ALT.push([...ks].reverse())}}return ALT};
const nmK=ks=>{const m=ks.slice(1,-1),z=ks.at(-1);return(m.length?'via '+m.slice(0,2).map(k=>S.didok[k]||k).join(', ')+(m.length>2?' …':''):'direkt')+' bis '+(S.didok[z]||z)};
function altsFor(r){const v=view(r).map(s=>s.sep!=null?null:s.betriebspunkt),o=[],used=new Set();
 const at=(a,b)=>{for(let i=v.indexOf(a);i>=0;i=v.indexOf(a,i+1))for(let j=i+1;j<v.length&&j-i<90&&v[j]!=null;j++)if(v[j]==b)return[i,j];return null};
 for(const w of r.sw||[]){const p=at(w.ks[0],w.ks.at(-1));if(p){used.add(p+'');o.push({i:p[0],j:p[1],ks:w.ks,back:1,lab:'Hauptweg '+nmK(w.ks)})}}
 for(const ks of alt0()){const p=at(ks[0],ks.at(-1));if(!p||used.has(p+''))continue;if(v.slice(p[0],p[1]+1).join()==ks.join())continue;used.add(p+'');o.push({i:p[0],j:p[1],ks,lab:'Alternative '+nmK(ks)})}
 return o}
function swapAlt(c){const v=view(cur).map(s=>s.sep!=null?null:s.betriebspunkt),old=v.slice(c.i,c.j+1),nv=[...v.slice(0,c.i+1),...c.ks.slice(1,-1),...v.slice(c.j)];
 const add=c.ks.slice(1,-1).map((k,t)=>{const K=keysFor(nv,c.i+1+t);for(const pt of'rea')ensureP(K[pt],k,pt);return K});
 cur.items.splice(c.i+1,c.j-c.i-1,...add);const a=old[0],b=old.at(-1);cur.sw=(cur.sw||[]).filter(w=>!(w.ks[0]==a&&w.ks.at(-1)==b));if(!c.back)cur.sw.push({ks:old});if(!cur.sw.length)delete cur.sw;relinkAll()}
const altRow=(al,i)=>al.map((c,n)=>c.i==i?`<tr class="altr"><td colspan="7"><button data-a="alt" data-x="${n}">⇄ ${esc(c.lab)}<small> – antippen zum Wechseln</small></button></td></tr>`:'').join('');
function trainRows(P){const o=[P[0]];for(let i=1;i<P.length;i++){const p=path(P[i-1],P[i]);(p?p.slice(1):[P[i]]).forEach(k=>{if(k!=o.at(-1))o.push(k)})}return o.map(k=>({k}))}
function zsug(){const q=S.zq.trim();if(!/^\d{2,6}$/.test(q))return'';const z=zpat(q);
 if(!z){const c=Object.keys(S.zg.z).filter(n=>n.startsWith(q)).sort((a,b)=>a-b).slice(0,8);
  if(c.length)return '<div class="zs">'+c.map(n=>{const p=zpat(n);return `<button data-zn="${n}"><b>${n}</b> ${esc(p.ln)} · ${esc(p.P[0])} → ${esc(p.P.at(-1))}</button>`}).join('')+'</div>';
  const b=S.zb.filter(x=>x[0]<=+q&&+q<=x[1]).sort((x,y)=>(x[1]-x[0])-(y[1]-y[0]))[0];return `<div class="zs"><small>Zug ${q} ist nicht im Fahrplan 2027${b?'. Nummernbereich: '+esc(b[2]):''}</small></div>`}
 const{P,ln}=z,own=S.routes.filter(r=>!r.auto).map(r=>({r,c:cover(view(r).map(s=>s.betriebspunkt),P)})).filter(x=>x.c>=Math.max(2,Math.ceil(P.length*.3))).sort((a,b)=>b.c-a.c).slice(0,5),ex=S.routes.some(r=>r.id==zid(q,z));
 return `<div class="zs"><div><b>${esc(ln)} ${q}</b> · ${esc(P[0])} → ${esc(P.at(-1))} · ${P.length} Halte</div>${own.map(x=>`<button data-o="${esc(x.r.id)}" data-zl="${esc(ln)}">Eigene Strecke: ${esc(x.r.name)} <small>(${x.c} von ${P.length} Halten)</small></button>`).join('')}<button data-zr="${q}">${ex?'Zuglauf öffnen':'Zuglauf aus RADN aufbauen'} <small>(alle Betriebspunkte zwischen den Halten)</small></button></div>`}
function openOrMake(id,f){let r=S.routes.find(x=>x.id==id)||(mr?.id==id?mr:null);
 if(!r){const o=f(),k=mainKs(o.rows).filter(x=>S.xy[x]),dir=k.length>1?rich(S.xy[k[0]],S.xy[k.at(-1)]):'';r={id,name:o.name,direction:dir,group:o.group,nums:o.nums||[],auto:o.auto,items:mkItems(o.rows,id,dir),flu:1};if(o.halte)r.halte=o.halte}
 oeffne(r);render()}
const normImp=d=>{if((d.version||0)<12)d=feldV12(d);if(d.routes.some(r=>r.stations)){const st={};d={...d,version:12,routes:conv(d.routes,st,[]),bps:{...(d.bps||{}),...st}}}
 else if(d.version<9){const y=pathV7(d.routes,d.bps||{},S.base.bps,[]);typV8(y.bps);d={...d,version:12,routes:y.routes,bps:y.bps}}
 else if(d.version<11)d={...d,...haltV11(d.routes,d.bps)};   // v9/v10: Halteort pro Herkunft
 d.bps=plainB(d.bps||{});if(d.version<10)typV10(d.bps);for(const r of d.routes)r.group||=grp0(r);d.version=12;return d};   // Einsendungen haben keine Gruppe
const FN={einfahrt:'Einfahrt',abschnE:'Abschnitt einfahrseitig',halteort:'Halteort',abschnA:'Abschnitt ausfahrseitig',ausfahrt:'Ausfahrt',bemerkung:'Bemerkung',note:'Notiz',typ:'Typ'},nz=v=>{const t=txt(v).trim();return /^-+$/.test(t)?'':t};
function inboxAdd(){const i=E('input');i.type='file';i.accept='.sbk,.json';i.multiple=true;i.onchange=async()=>{let n=0;
 for(const f of i.files){let d;try{d=JSON.parse(await f.text())}catch{}if(!d?.routes||(!d.routes.some(r=>r.stations)&&(d.version||2)<6))continue;d=normImp(d);
  for(const r of d.routes){const b={};for(const it of r.items||[])for(const k of keysOf(it))if(d.bps[k]){b[k]=d.bps[k];const t=d.bps[k].betriebspunkt+'·T';if(d.bps[t])b[t]=d.bps[t]}
   S.inbox.push({id:uid(),route:r.name,rid:r.id,von:d.von||'',datum:d.datum||'',datei:f.name,data:{routes:[r],bps:b}});n++}}
 await put('inbox',S.inbox);render();await note(n+' Strecke(n) im Eingang.');A.inbox()};i.click()}
async function inboxOpen(i){const e=S.inbox[i],d=e.data,r=d.routes[0],L=S.routes.find(x=>x.id==e.rid),df=[];let nk=0;
 for(const[k,o]of Object.entries(d.bps)){const c=S.bps[k];if(!c){nk++;continue}for(const f of Object.keys(o))if(FN[f]&&nz(o[f])!=nz(c[f]))df.push({k,f,a:nz(c[f]),b:nz(o[f])})}
 const ks=x=>x.items.filter(it=>it.r).map(it=>(d.bps[it.r]||S.bps[it.r])?.betriebspunkt).join(' '),rc=!L||ks(L)!=ks(r);
 const h='<div class="ib">'+(df.length?'<table><tr><th></th><th>Eintrag</th><th>Feld</th><th>bisher</th><th>neu</th></tr>'+df.map((x,j)=>`<tr><td><input type="checkbox" name="c" value="${j}" checked></td><td>${esc(x.k)}</td><td>${FN[x.f]}</td><td>${esc(x.a)}</td><td><b>${esc(x.b)}</b></td></tr>`).join('')+'</table>':'<p>Keine geänderten Felder.</p>')+'</div>';
 const x=await modal(`${e.route} – von ${e.von||'ohne Namen'}${e.datum?', '+e.datum:''}\n${df.length} geänderte Felder${nk?', '+nk+' neue Einträge':''}${rc?'. Die Zeilenfolge der Strecke ist anders (Zeilen eingefügt, gelöscht oder verschoben) – dafür «Ganze Strecke übernehmen».':'.'}`,null,[['Markierte übernehmen','ok'],['Ganze Strecke übernehmen','all'],['Aus Eingang löschen','del'],['Zurück','x']],h);
 if(x.v=='ok'){const on=x.all.getAll('c').map(Number);for(const j of on){const y=df[j];S.bps[y.k][y.f]=clone(d.bps[y.k][y.f]);if(S.bps[y.k].cf){S.bps[y.k].cf=S.bps[y.k].cf.filter(c=>c!=y.f);if(!S.bps[y.k].cf.length)delete S.bps[y.k].cf}}
  if(on.length){e.done=1;await save();await put('inbox',S.inbox);render();await note(on.length+' Felder übernommen.')}}
 else if(x.v=='all'&&await yes('Strecke «'+e.route+'» ganz übernehmen? Zeilenfolge und alle Einträge der Einsendung ersetzen deine – auch in anderen Strecken, die dieselben Einträge nutzen.')){const k=S.routes.findIndex(y=>y.id==e.rid),n={...clone(r),group:grp0(r)};k<0?S.routes.push(n):S.routes[k]={...S.routes[k],items:n.items};Object.assign(S.bps,clone(d.bps));e.done=1;await save();await put('inbox',S.inbox);render();await note('Strecke übernommen.')}
 else if(x.v=='del'&&await yes('Einsendung aus dem Eingang löschen?')){S.inbox.splice(i,1);await put('inbox',S.inbox);render()}
 else if(x.v=='x')return A.inbox();}
// ---- Export / Import (.sbk, Version 2: Strecken + zentrale Betriebspunkte)
const pack=rs=>{const b={};for(const r of rs)for(const it of r.items)for(const k of keysOf(it))if(S.bps[k]){b[k]=S.bps[k];const t=S.bps[k].betriebspunkt+'·T';if(S.bps[t])b[t]=S.bps[t]}return{version:12,app:VER,routes:rs.map(({flu,...r})=>r),bps:b,cc:ccOut()}};
// Hervorhebungen (Farben und Schlagwörter): S.std = Standard für alle (online.json «cc», sonst CC0), S.cc = was auf diesem Gerät gilt. In jeder .sbk-Datei reist beides mit
const ccOut=()=>({col:S.cc.col,kw:S.cc.kw,std:S.std});
const ccOk=c=>c&&typeof c=='object'?{col:Object.fromEntries(Object.keys(CC0.col).map(k=>[k,/^#[0-9a-f]{6}$/i.test(c.col?.[k])?c.col[k]:CC0.col[k]])),kw:Object.fromEntries(Object.keys(CC0.kw).map(k=>[k,(Array.isArray(c.kw?.[k])?c.kw[k]:CC0.kw[k]).filter(w=>typeof w=='string'&&w.trim())]))}:null;
const ccSave=()=>{put('ccb',S.std);return put('cc',S.cc)};   // ccb = Standard, von dem die eigenen Hervorhebungen ausgehen
function kwEin(vor,kw){   // jedes Schlagwort hat nur eine Farbe: steht es in mehreren, gilt die neu gewählte (vorher noch nicht dort)
 const lo=w=>w.trim().toLowerCase(),has=(l,w)=>l.some(x=>lo(x)==w),K=Object.keys(kw);
 for(const w of new Set(K.flatMap(k=>kw[k].map(lo)))){const wo=K.filter(k=>has(kw[k],w));if(wo.length<2)continue;const z=wo.find(k=>!has(vor[k],w))||wo[0];for(const k of wo)if(k!=z)kw[k]=kw[k].filter(x=>lo(x)!=w)}}
function ccDiff(von,nach,eigen){   // was sich von «von» nach «nach» geändert hat, auf S.cc anwenden (Farbe, Wort neu, entfernt oder verschoben). eigen = selbst Geändertes hat Vorrang
 const lo=w=>w.trim().toLowerCase(),wo=(c,w)=>Object.keys(CC0.kw).find(k=>c.kw[k].some(x=>lo(x)==w)),C=S.cc,alt=JSON.stringify([C.col,C.kw]);
 for(const k of Object.keys(CC0.col))if(von.col[k]!=nach.col[k]&&!(eigen&&C.col[k]!=von.col[k]))C.col[k]=nach.col[k];
 const W=new Map([von,nach].flatMap(c=>Object.values(c.kw).flat()).map(w=>[lo(w),w.trim()]));   // in der Schreibweise von «nach»
 for(const[w,txt]of W){const a=wo(von,w),b=wo(nach,w),c=wo(C,w);if(a==b||b==c||eigen&&c!=a)continue;for(const k of Object.keys(C.kw))C.kw[k]=C.kw[k].filter(x=>lo(x)!=w);if(b)C.kw[b].push(txt)}
 return JSON.stringify([C.col,C.kw])!=alt}
function ccIn(d,all){   // aus einer Datei: «Zusammenführen» übernimmt, was der Absender gegenüber seinem Standard geändert hat; «Überschreiben» alles
 const c=ccOk(d),std=ccOk(d?.std)||ccOk(CC0);if(!c)return 0;let h;
 if(all){const alt=JSON.stringify([S.cc.col,S.cc.kw]);S.cc={...S.cc,...clone(c)};ccDiff(std,S.std,1);h=JSON.stringify([S.cc.col,S.cc.kw])!=alt}else h=ccDiff(std,c);
 if(h)ccSave();return h}
const basisVon=(ks,rs)=>{   // Online-Wert zur Zeit der Bearbeitung, für alles selbst Geänderte. So erkennen tools/build_release.py und der Import beim Kollegen, was geändert wurde und wo es Konflikte gibt
 const m=diff(),b={bps:{},routes:{}};for(const k of ks){const x=m.bps[k];if(x)b.bps[k]=x.full?null:Object.fromEntries(Object.entries(x.f).map(([f,q])=>[f,q.b]))}
 for(const r of rs)if(m.routes[r.id])b.routes[r.id]=S.base.routes.find(x=>x.id==r.id)||null;return b};
const mitBasis=rs=>{const p=pack(rs);return{...p,basis:basisVon(Object.keys(p.bps),rs),datum:new Date().toISOString().slice(0,10)}};
const sicherung=()=>({version:12,app:VER,og:S.og?1:undefined,routes:S.routes,bps:S.bps,cc:ccOut(),favs:S.favs,pk:S.pk,basis:basisVon(Object.keys(S.bps),S.routes)});   // «Daten lokal speichern»: alles, auch Favoriten und Papierkorb
// ---- Import «Zusammenführen»: übernimmt nur, was der Absender geändert hat. Steht hier noch der Wert, von dem er ausging, gilt seiner; sonst wählt der Nutzer
const WL={name:'Name der Strecke',direction:'Himmelsrichtung',nums:'Streckennummern',items:'Zeilenfolge'};
function impPlan(d){   // ja = übernehmen, frag = wählen (an = vorgewählt), neu = ganze Einträge, rn = neue Strecken. Dateien vor 0.9.1 sagen nicht, was geändert wurde (ohne basis): Dort zählt, was vom heutigen Online-Stand abweicht, und jede Abweichung wird gefragt
 const B=d.basis,p={ja:[],frag:[],neu:[],rn:[],alt:!B},lr=x=>x==null||Array.isArray(x)&&!x.length?'':x;
 for(const[k,o]of Object.entries(d.bps)){const b=B?B.bps?.[k]:S.base.bps[k]||null;if(!o||b===undefined)continue;
  const da=S.bps[k],K=k.split('·')[0],T=k.endsWith('·T'),std=T?S.typ[K]||'H':'',w=(x,f)=>nz(x?.[f]??(f=='typ'?std:''));
  if(!da&&!T){if([...FL,'note','links'].some(f=>o[f]?.length)||/^(neu|kopie)$/.test(K))p.neu.push(k);continue}
  for(const f of T?['typ']:[...FL,'note']){if(B&&b&&!(f in b))continue;const v=w(o,f),x=w(da,f),c=w(b,f);if(v==x||!B&&v==c)continue;
   const e={k,f,a:x,b:v,v:o[f]??''};if(x==c&&(B||!c))p.ja.push(e);else p.frag.push({...e,an:!B&&x==c&&!!v})}
  if(o.links?.length&&!same(o.links,da?.links)&&(!b||!same(o.links,b.links))&&!da?.links?.length)p.ja.push({k,f:'links',v:o.links})}
 for(const r of d.routes){const L=S.routes.find(x=>x.id==r.id);if(!L){p.rn.push(r);continue}const b=B?B.routes?.[r.id]:S.base.routes.find(x=>x.id==r.id)||null;if(b===undefined)continue;
  for(const f of Object.keys(WL)){const v=lr(r[f]),x=lr(L[f]),c=b?lr(b[f]):undefined;if(same(v,x)||b&&same(v,c))continue;
   const ks=z=>z.items.map(it=>it.sep!=null?'═':(d.bps[it.r]||S.bps[it.r])?.betriebspunkt||'?'),t=z=>f!='items'?String(lr(z[f])||'–').replaceAll(',',', '):z.items.length+' Zeilen';let u=t(r);
   if(f=='items'){const A=ks(L),N=ks(r),m=N.filter(k=>!A.includes(k)),g=A.filter(k=>!N.includes(k));u+=m.length||g.length?': '+[...m.map(k=>'+ '+k),...g.map(k=>'− '+k)].join(', '):', andere Folge'}
   const e={r:r.id,f,a:t(L),b:u,v:r[f]};if(B&&b&&same(x,c))p.ja.push(e);else p.frag.push({...e,an:!B&&same(x,c)})}}
 return p}
function impTun(d,p,an){   // an = Nummern der gewählten Felder aus p.frag. Gibt zurück, was übernommen wurde
 const dazu=ks=>{for(const k of ks)if(!S.bps[k])S.bps[k]=d.bps[k]?clone(d.bps[k]):PREC(k.split('·')[0],k.endsWith('·E')?'e':k.endsWith('·A')?'a':'r',S.typ[k.split('·')[0]]||'B')},L=[...p.ja,...p.frag.filter((_,i)=>an.has(i))];
 dazu(p.neu);for(const e of L){
  if(e.r){const r=S.routes.find(x=>x.id==e.r),n=d.routes.find(x=>x.id==e.r);r[e.f]=clone(e.v);if(e.f=='items'){for(const f of['halte','sw'])if(n[f])r[f]=clone(n[f]);else delete r[f];dazu(r.items.flatMap(keysOf))}continue}
  const K=e.k.split('·')[0];if(e.k.endsWith('·T')){S.bps[e.k]={betriebspunkt:K,typ:e.v};continue}S.bps[e.k][e.f]=clone(e.v);if(FL.includes(e.f)&&S.bps[e.k].cf)soLassen(e.k,e.f)}
 for(const n of p.rn){const{flu,...r}=clone(n);r.group=grp0(r);S.routes.push(r);dazu(r.items.flatMap(keysOf));S.pk=S.pk.filter(x=>x.id!=r.id)}put('pk',S.pk);
 return{s:p.rn.length,f:L.filter(e=>e.f!='links').length+p.neu.length,z:p.frag.length-an.size}}
const dl=async(n,data,x='sbk')=>{const j=JSON.stringify(data,null,x=='sbk'?1:0),C=window.Capacitor;n=n.replace(/[^\w\-]+/g,'_');
 if(C?.isNativePlatform?.()){try{const P=C.Plugins,r=await P.Filesystem.writeFile({path:n+'.'+x,data:j,directory:'CACHE',encoding:'utf8'});await P.Share.share({title:n+'.'+x,url:r.uri})}catch(e){if(!/cancel/i.test(e.message))note('Export fehlgeschlagen: '+e.message);return false}return true}
 const a=E('a');a.href=URL.createObjectURL(new Blob([j],{type:'application/json'}));a.download=n+'.'+x;a.click();return true};
// ---- Änderung einreichen
const ohneG=r=>{if(!r)return r;const{group,...x}=r;return x};   // Gruppen sind persönliche Ordnung und reisen nicht mit
const einsendung=(rs,von)=>{const e=mitBasis(rs),b=e.basis;return{...e,routes:e.routes.map(ohneG),basis:{...b,routes:Object.fromEntries(Object.entries(b.routes).map(([k,r])=>[k,ohneG(r)]))},art:'einsendung',von}},MAXE=290000;   // das Google-Skript nimmt höchstens 300 000 Zeichen
function zumEinreichen(){   // Strecken mit eigenen Änderungen. Solche aus Karte oder Zugnummer nur, wenn ihre Einträge in keiner anderen dieser Strecken vorkommen
 const L=S.routes.filter(r=>eigenS(r,1)),k=r=>r.items.flatMap(keysOf).filter(x=>S.mine.bps?.[x]),da=new Set(L.filter(r=>!r.auto).flatMap(k));return L.filter(r=>!r.auto||k(r).some(x=>!da.has(x)))}
async function senden(rs,wahl){   // rs = Strecken; wahl: aus dem Menü, einzeln abwählbar
 let von='',hin='',aus=new Set();const ids={},wo=wahl?'«Änderungen verwalten → Daten lokal speichern»':'«Export Strecke»';
 if(!EINREICHEN)return note('Einreichen ist noch nicht eingerichtet. Lokal speichern geht mit '+wo+'.');
 if(!wahl&&!eigenS(rs[0],1))return note('In dieser Strecke gibt es nichts einzureichen: Du hast nichts geändert.'+(S.mine.routes?.[rs[0].id]?'\nDeine Gruppen bleiben auf deinem Gerät, sie werden nicht eingereicht.':''));
 for(;;){const x=await modal((hin?hin+'\n\n':'')+(wahl?'Deine Änderungen in diesen Strecken beim Herausgeber einreichen.':'Strecke «'+rs[0].name+'» mit deinen Änderungen beim Herausgeber einreichen.')+'\nSie '+(wahl?'kommen':'kommt')+' in seinen Google-Drive-Ordner. Das braucht Netz.',null,[['Einreichen','ok'],['Abbrechen','x']],
   (wahl?`<div class="gl">${rs.map((r,i)=>`<label><input type="checkbox" name="r" value="${i}"${aus.has(i)?'':' checked'}> ${esc(r.name)}</label>`).join('')}</div>`:'')+`<label>Dein Name oder Kürzel (freiwillig, für Rückfragen)<input name="von" maxlength="40" value="${esc(von)}"></label>`);
  von=(x.f.von||'').trim();if(x.v!='ok')return;
  const an=wahl?x.all.getAll('r').map(Number):[0],L=an.map(i=>rs[i]);aus=new Set(rs.map((_,i)=>i).filter(i=>!an.includes(i)));if(!L.length){hin='Wähle mindestens eine Strecke.';continue}
  const key=an.join(),id=ids[key]||(ids[key]=crypto.randomUUID?.()||Date.now()+'-'+Math.random()),p={id,titel:L.length>1?L.length+' Strecken':L[0].id,autor:von,daten:einsendung(L,von)};   // dieselbe id bei jedem Versuch mit derselben Auswahl: nach einem Netzabbruch entsteht keine zweite Datei
  if(JSON.stringify(p).length>MAXE){hin='Das ist zu viel auf einmal. Wähle weniger Strecken und reiche die anderen danach ein.';continue}
  const w=modal('Wird eingereicht …',null,[]);let a;try{a=await einreichen(p)}catch(e){a={status:'error',grund:'netz'}}dm.close();await w;
  if(a.status=='success')return note(wahl?'Danke! Deine Änderungen sind eingereicht. Der Herausgeber prüft sie.':'Danke! Deine Änderung ist eingereicht. Der Herausgeber prüft sie.');
  hin=a.grund=='netz'?'Nicht eingereicht: keine Verbindung zum Herausgeber. Versuche es mit Netz nochmals. Lokal speichern kannst du mit '+wo+'.':'Nicht eingereicht: '+(a.message||'unbekannter Fehler')}}
async function einreichen(p){   // an die Google-Web-App. text/plain statt application/json: sonst fragt der Browser vorher an (Preflight), und das beantwortet Google nicht. Google leitet die Antwort auf eine zweite Adresse um -> redirect:'follow'
 const st=new AbortController(),t=setTimeout(()=>st.abort(),45000);
 try{const q=await fetch(EINREICHEN,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(p),redirect:'follow',credentials:'omit',signal:st.signal});
  const a=JSON.parse(await q.text());if(a.status!='success'&&a.status!='error')throw Error('Antwort');return a}finally{clearTimeout(t)}}   // Fehlerseite von Google statt JSON -> Fehler
const mapPt=(m,x,y)=>{const a=m.querySelector('.mw').offsetWidth;return[(m.scrollLeft+x)/a,(m.scrollTop+y)/a]};   // Kartenpunkt an der Stelle (x, y) des Ausschnitts
function setZoom(m,z,x,y,set,f=mapPt(m,x,y)){   // Karte m auf z % vergrössern; der Kartenpunkt f bleibt an der Stelle (x, y), sobald die Karte grösser als der Ausschnitt ist
 const w=m.querySelector('.mw'),[fx,fy]=f;z=Math.max(100,Math.min(700,z));set(z);w.style.width=mwW(z);const b=w.offsetWidth;m.scrollLeft=fx*b-x;m.scrollTop=fy*b-y}
function zoomBind(m,get,set){   // Mausrad, zwei Finger und Ziehen mit der Maus
 const at=(X,Y)=>{const r=m.getBoundingClientRect();return[X-r.left,Y-r.top]};let p=null,g=null,moved=false,k=null;   // k = Kartenpunkt unter dem ruhenden Mauszeiger
 m.addEventListener('wheel',e=>{e.preventDefault();const q=at(e.clientX,e.clientY);if(!k||Math.hypot(k.x-e.clientX,k.y-e.clientY)>3)k={x:e.clientX,y:e.clientY,f:mapPt(m,...q)};setZoom(m,get()*Math.exp(-e.deltaY*(e.deltaMode?.05:.0015)),...q,set,k.f)},{passive:false});
 const two=t=>({d:Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY)||1,c:at((t[0].clientX+t[1].clientX)/2,(t[0].clientY+t[1].clientY)/2)});
 m.addEventListener('touchstart',e=>{p=null;if(e.touches.length==2){p={...two(e.touches),z:get()};p.f=mapPt(m,...p.c)}},{passive:true});
 m.addEventListener('touchmove',e=>{if(!p||e.touches.length!=2)return;e.preventDefault();const q=two(e.touches);setZoom(m,p.z*q.d/p.d,...q.c,set,p.f)},{passive:false});
 m.addEventListener('touchend',()=>{p=null},{passive:true});
 m.addEventListener('mousedown',e=>{if(e.button)return;moved=false;k=null;g={x:e.clientX,y:e.clientY,l:m.scrollLeft,t:m.scrollTop};
  const mv=e=>{if(!moved&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<5)return;moved=true;m.classList.add('zg');m.scrollLeft=g.l-e.clientX+g.x;m.scrollTop=g.t-e.clientY+g.y},up=()=>{removeEventListener('mousemove',mv);removeEventListener('mouseup',up);m.classList.remove('zg')};
  addEventListener('mousemove',mv);addEventListener('mouseup',up)});
 m.addEventListener('dragstart',e=>e.preventDefault());
 m.addEventListener('click',e=>{if(moved){moved=false;e.stopPropagation()}},true)}   // Ziehen ist kein Antippen
const zoom=d=>{const m=$('.mp');setZoom(m,S.z+d,m.clientWidth/2,m.clientHeight/2,z=>S.z=z)};
const mswap=(i,j)=>{const m=S.msel;if(j<0||j>=m.length)return;[m[i],m[j]]=[m[j],m[i]];mapRe()};
const A={
 fav(){S.onlyFav=!S.onlyFav;render()},sort(){S.sort=S.sort=='az'?'buch':'az';render()},map(){S.map=true;render()},zi(){zoom(60)},zo(){zoom(-60)},
 mu(d){mswap(+d.x,+d.x-1)},md(d){mswap(+d.x,+d.x+1)},mx(d){S.msel.splice(+d.x,1);mapRe()},mrev(){S.mrev=!S.mrev;mapRe()},mclr(){S.msel=[];S.mrev=false;mapRe()},
 mshow(){const rows=radnRows(S.msel,null,S.mrev),k=mainKs(rows);if(!k.length)return note('Keine RADN-Betriebspunkte gefunden.');const a=k[0],b=k.at(-1);
  openOrMake('Karte:'+S.msel.join('+')+':'+a+'>'+b,()=>({name:a+' → '+b+' ('+S.msel.join('+')+')',group:AG[0],nums:[...S.msel],auto:'karte',rows}))},
 async back(){if(cur&&!await raus())return;if(!laeuft()){stopAuto();S.wf=null;put('wf',null)}cur=null;S.map=false;cab=false;render()},
 wf(){const w=S.wf,r=S.routes.find(x=>x.id==w?.id)||(mr?.id==w?.id?mr:null)||w?.r;if(!r){S.wf=null;return render()}const weiter=laeuft();oeffne(r,0);if(!weiter){const L=r.items.map((_,i)=>i).filter(i=>kz(r,i)==w.k);idx=L.includes(w.i)||!L.length?Math.max(0,Math.min(w.i,r.items.length-1)):L[0]}cab=w.cab;wfSetz();render();go(idx);if(!weiter&&w.am=='gps')gps();else if(!weiter&&w.am=='zeit')splay()},
 wfx(){stopAuto();S.wf=null;put('wf',null);render()},
 night(){S.night=!S.night;put('night',S.night);render()},names(){S.names=!S.names;put('names',S.names);render()},prof(){S.prof=!S.prof;render();if(!hpNeben())go(idx)},
 async cab(){if(!await raus())return;if(!cur)return render();cab=!cab;S.sel=[];wfSetz();render();go(idx)},
 edit(){if(edit)return edFertig();edit=true;edAn();S.sel=[];render()},
 async keep(){behalten();render();await note('Gespeichert. Die Strecke steht im Hauptmenü unter «'+cur.group+'».')},async favr(){if(!S.favs.includes(cur.id))S.favs.push(cur.id);put('favs',S.favs);behalten();render();await note('Gespeichert und als Favorit markiert.')},
 async edx(){if(edOffen()&&(await modal('Alles, was du seit «Bearbeiten» geändert hast, wird ungeschehen gemacht.',null,[['Änderungen verwerfen','weg','k-r'],['Weiter bearbeiten','x','k-o']])).v!='weg')return;if(ED)return edZurueck();A.edit()},
 clr(){S.sel=[];render()},start(){gps()},pause(){pauseAuto()},play(){splay()},stop(){stopAuto();wfSetz();render()},undo(){if(!HS.length)return;FS.push(snapStr());rest(HS.pop())},redo(){if(!FS.length)return;HS.push(snapStr());rest(FS.pop())},up(){mv(-1)},dn(){mv(1)},
 rdup(){if(!S.sel.length)return;snap();const it=cur.items,ix=[...S.sel].sort((a,b)=>a-b),cp=ix.map(i=>{const x=it[i];if(x.sep!=null)return{sep:x.sep};const u='kopie·'+uid(),K={r:u,e:u+'·E',a:u+'·A'};for(const pt of'rea'){const src=S.bps[x[pt]||x.r];S.bps[K[pt]]=src?clone(src):PREC('',pt)}return K}),p=ix.at(-1)+1;it.splice(p,0,...cp);S.sel=cp.map((_,k)=>p+k);save();render()},
 async rdel(){if(!S.sel.length)return;if(!await yes(S.sel.length+' Zeile(n) aus dieser Strecke entfernen? Die Einträge der Betriebspunkte bleiben im zentralen Speicher.'))return;snap();cur.items=cur.items.filter((_,i)=>!S.sel.includes(i));relinkAll();S.sel=[];idx=Math.min(idx,Math.max(0,cur.items.length-1));save();render()},
 async addrow(){const x=await modal('Einfügen unter der gewählten Zeile (ohne Auswahl: am Ende)',null,[['Zeile','z'],['Trennlinie','t'],['Abbrechen','x']]);if(!x.v||x.v=='x')return;let o;if(x.v=='z'){const u='neu·'+uid();o={r:u,e:u+'·E',a:u+'·A'};for(const pt of'rea')S.bps[o[pt]]=PREC('',pt,'B')}else{const l=await ask('Beschriftung der Trennlinie','Gabelung');if(l===null)return;o={sep:l||'Gabelung'}}
  snap();const p=(S.sel.length?Math.max(...S.sel):cur.items.length-1)+1;cur.items.splice(p,0,o);if(o.sep!=null)relinkAll();S.sel=[];save();render();document.querySelector(`tr[data-i="${p}"] [data-f="${o.sep!=null?'sep':'betriebspunkt'}"]`)?.focus()},   // Schreibmarke gleich ins Kürzel bzw. in die Trennlinie
 async newr(){const id=((await ask('Neue Strecke – Kürzel (z. B. TH-FRI)'))||'').toUpperCase();if(!id)return;if(S.routes.some(r=>r.id==id))return note('Strecke existiert bereits.');edAn();stopAuto();S.routes.push(mk(id));cur=S.routes.at(-1);idx=0;edit=true;save();edAn(1);wfSetz();render()},
 async dup(){const id=((await ask('Kürzel der Kopie',cur.id+'-2'))||'').toUpperCase();if(!id)return;if(S.routes.some(r=>r.id==id))return note('Strecke existiert bereits.');const c=clone(cur);c.id=id;c.name=id.split('-').join(' → ');if(c.auto){delete c.auto;delete c.flu;c.group=OG}
  stopAuto();S.routes.push(c);cur=c;idx=0;save();wfSetz();render()},
 async del(){const neu=cur.flu||ED&&!JSON.parse(ED.j)[0].some(r=>r.id==cur.id);   // noch nie gespeichert: gleich weg, sonst in den Papierkorb
  if(!await yes(neu?'«'+cur.name+'» löschen? Die Strecke ist noch nicht gespeichert und darum danach weg.':'«'+cur.name+'» löschen? Die Strecke kommt in den Papierkorb (im Hauptmenü). Die Einträge der Betriebspunkte bleiben im zentralen Speicher.'))return;
  if(!neu)pkHinein(cur);S.routes=S.routes.filter(r=>r!=cur);stopAuto();ED=null;S.fe=null;edit=false;cab=false;cur=null;save();put('ed',null);wfSetz();render()},
 expr(){dl(cur.id,mitBasis([cur]))},
 alt(d){const c=altsFor(cur)[+d.x];if(!c)return;snap();swapAlt(c);save(1);wfSetz();render()},
 send(){return senden([cur])},
 async inbox(){const L=S.inbox,x=await modal('Herausgeber: Eingang\nEingesandte Strecken. Sie bleiben getrennt von deinen Daten, bis du sie übernimmst. Für alle sichtbar wird es erst mit «Veröffentlichen …».',null,[...L.map((e,i)=>[(e.done?'✔ ':'')+esc(e.route)+' – '+esc(e.von||'ohne Namen')+(e.datum?', '+esc(e.datum):''),'o'+i]),['+ Dateien hinzufügen','add'],['Schliessen','x']]);
  if(x.v=='add')return inboxAdd();
  if(x.v?.[0]=='o')return inboxOpen(+x.v.slice(1))},
 async publ(){await dl('Herausgeber_'+new Date().toISOString().slice(0,16).replace(/[T:]/g,'-'),{...mitBasis(S.routes.filter(r=>!r.auto)),art:'herausgeber',del:diff().del,order:S.routes.filter(r=>!r.auto).map(r=>r.id)});   // ohne Strecken aus Karte und Zugnummer
  await note('Gespeichert im Ordner «Downloads». Jetzt im Projektordner starten:\npython tools/build_release.py\n\nDas Skript findet die Datei, zeigt Konflikte an und schlägt die Veröffentlichung vor.')},
 async nvstart(){await put('bk',S.bk);location.reload()},   // der Browser speichert der Reihe nach: ist dieser Auftrag fertig, sind es auch alle davor
 async bksave(){if(await dl('Streckenbuch',sicherung())){await bkDone();const b=$('#bk');if(b)b.innerHTML=''}},
 async verw(){const m=S.mine=diff(),R=Object.values(m.routes),n=(z,e,p)=>z?[z+' '+(z==1?e:p)]:[],cc=ccSig(S.cc)!=ccSig(S.std);   // Menü «Änderungen verwalten»
  const was=[...n(new Set(Object.keys(m.bps).map(k=>k.split('·')[0])).size,'Betriebspunkt mit eigenen Einträgen','Betriebspunkte mit eigenen Einträgen'),...n(R.filter(d=>d.own&&!d.own.auto).length,'eigene Strecke','eigene Strecken'),...n(S.pk.filter(x=>x.r).length,'eigene Strecke im Papierkorb','eigene Strecken im Papierkorb'),...n(R.filter(d=>d.own?.auto).length,'Strecke aus Karte oder Zugnummer','Strecken aus Karte oder Zugnummer'),...n(R.filter(d=>!d.own&&!nurG(d)).length,'geänderte Strecke','geänderte Strecken'),...(m.og||R.some(d=>d.p&&'group'in d.p)?['eigene Gruppierungen']:[]),...n(m.del.length,'gelöschte Strecke (kommt zurück)','gelöschte Strecken (kommen zurück)'),...(cc?['eigene Hervorhebungen']:[])];
  const offen=bkOffen(),leer=!was.length,ein=zumEinreichen(),x=await modal('',null,[['Daten lokal speichern','sich','k-g'],['Änderungen einreichen','ein','k-b',!ein.length],['Änderungen in App anzeigen','zeig','k-w',leer],['Änderungen verwerfen','weg','k-r',leer],['Abbrechen','x','k-o']],`<div class="vwt">Änderungen verwalten</div><p>${leer?'Du hast keine eigenen Änderungen.':offen?'<b>Du hast Änderungen, die noch nicht lokal gespeichert sind.</b>':'Alle deine Änderungen sind lokal gespeichert.'}</p>`);
  if(x.v=='sich'){await A.bksave();return render()}
  if(x.v=='ein')return senden(ein,1);
  if(x.v=='zeig'){S.zeig=true;S.q='';S.onlyFav=false;render();return $('.rt.ae')?.scrollIntoView({block:'center'})}
  if(x.v!='weg')return;
  const y=await modal('',null,[['Änderungen verwerfen','weg','k-r'],['Änderungen behalten','x','k-o']],`<div class="warnr">Bist du sicher, dass du alle deine eigenen Änderungen löschen willst!?</div><p>Betroffen:</p><ul>${was.map(w=>`<li>${w}</li>`).join('')}</ul><p>Danach gilt wieder der Online-Stand. Rückgängig machen geht nicht. Favoriten bleiben.</p><p><b>${offen?'Achtung: Du hast Änderungen, die noch nicht lokal gespeichert sind.':'Seit dem letzten lokalen Speichern hast du nichts geändert. Hast du die Datei noch?'}</b></p>`);
  if(y.v!='weg')return;S.zeig=false;stopAuto();S.wf=null;put('wf',null);S.pk=[];put('pk',S.pk);
  overlay({v:12});S.cc={...clone(S.std),nm:CC0.nm};await ccSave();S.mine=diff();await put('mine',S.mine);await bkDone();cur=null;render();return note('Erledigt. Das Streckenbuch entspricht jetzt dem Online-Stand.')},
 zeigaus(){S.zeig=false;render()},
 async orig(){const o=S.base,n=o.routes.find(r=>r.id==cur.id);if(!n)return note('Diese Strecke gibt es online nicht – kein Original vorhanden.');if(!await yes('Strecke und ihre Betriebspunkte auf das Original zurücksetzen? Eigene Änderungen an diesen Betriebspunkten gehen verloren – auch in anderen Strecken, die sie verwenden.'))return;snap();cur.items=clone(n.items);for(const p of RP)if(p!='group'||!S.og)cur[p]=clone(n[p]);for(const it of n.items)for(const k of keysOf(it))if(o.bps[k])S.bps[k]=clone(o.bps[k]);save();render()},
 async rorig(){const i=S.sel[0],it=cur.items[i],k=kz(cur,i),T=k+'·T',B=S.base.bps,da=keysOf(it).some(x=>B[x]);if(!k)return;
  if(!await yes(`${S.didok[k]?S.didok[k]+' ('+k+')':k} auf das Original zurücksetzen? Deine Einträge an diesem Betriebspunkt gehen verloren – auch in anderen Strecken, die dieselben Einträge nutzen. Die übrige Strecke bleibt, wie sie ist.${da?'':'\nOnline gibt es hier keine Einträge, die Felder sind danach leer.'}`))return;
  snap();for(const pt of'rea')if(it[pt])S.bps[it[pt]]=B[it[pt]]?clone(B[it[pt]]):PREC(k,pt,S.typ[k]||'B');if(B[T])S.bps[T]=clone(B[T]);else delete S.bps[T];save();render()},
 sol(d){snap();soLassen(d.k,d.x);render()},
 async orange(){for(;;){const L=orange();if(!L.length){render();return note('Alles geprüft: Es gibt keine orangen Felder mehr.')}
  const x=await modal('',null,[['Schliessen','x','k-o']],`<div class="vwt">Felder zum Prüfen (${L.length})</div><p>Hier sind zwei Werte zusammengekommen. Antippen führt zur Stelle, dort kannst du den falschen löschen. «So lassen» bestätigt, was hier steht.</p><div class="orl">${L.map((e,j)=>{const w=wo(e.k);return`<div class="ork"><button value="g${j}"><b>${esc(w.k)}</b> ${esc(w.w)} · ${FN[e.f]}<small>${esc(e.r.name)}</small><span>${esc(txt(S.bps[e.k][e.f]))}</span></button><button value="o${j}">So lassen</button></div>`}).join('')}</div>`),e=/^[go]\d+$/.test(x.v)&&L[+x.v.slice(1)];
  if(!e)return render();if(x.v[0]=='o'){soLassen(e.k,e.f);continue}
  oeffne(e.r,e.i);edit=true;edAn();render();return go(e.i)}},
 async pk(){for(;;){if(!S.pk.length)return render();const L=S.pk,tag=t=>t?' · gelöscht am '+new Date(t).toLocaleDateString('de-CH',{day:'2-digit',month:'2-digit',year:'numeric'}):'';
  const x=await modal('',null,[['Papierkorb leeren','leer','k-r'],['Schliessen','x','k-o']],`<div class="vwt">Papierkorb</div><p>Gelöschte Strecken. Sie bleiben hier, bis du den Papierkorb leerst.</p><div class="orl">${L.map((e,j)=>{const r=pkR(e);return`<div class="ork"><span><b>${esc(r.name)}</b><small>${e.std?'aus dem Streckenbuch':'eigene Strecke'}${r.direction?' · Richtung '+esc(r.direction):''}${tag(e.t)}</small></span><button value="w${j}">Wiederherstellen</button></div>`}).join('')}</div>`);
  if(x.v?.[0]=='w'){pkZurueck(L[+x.v.slice(1)]);render();continue}if(x.v!='leer')return;
  const E=L.filter(e=>e.r).map(e=>e.r.name),W=L.filter(e=>!e.r).map(e=>pkR(e).name);
  if((await modal('',null,[['Papierkorb leeren','weg','k-r'],['Abbrechen','x','k-o']],`<div class="warnr">Papierkorb wirklich leeren?</div>${E.length?`<p><b>Eigene Strecken sind danach endgültig weg:</b> ${esc(E.join(', '))}</p>`:''}${W.length?`<p><b>Strecken aus dem Streckenbuch</b> bleiben ausgeblendet: ${esc(W.join(', '))}. Zurück kommen sie nur mit «Änderungen verwalten» → «Änderungen verwerfen», und damit gehen alle deine eigenen Änderungen verloren.</p>`:''}<p>Einträge an Betriebspunkten bleiben.</p>`)).v!='weg')continue;
  const weg=new Set(L.filter(e=>e.r).flatMap(e=>e.r.items.flatMap(keysOf)).filter(k=>/^(neu|kopie)·/.test(k)));S.routes.forEach(r=>r.items.flatMap(keysOf).forEach(k=>weg.delete(k)));for(const k of weg)delete S.bps[k];   // Zeilen ohne Kürzel gab es nur in dieser Strecke
  S.pk=[];put('pk',S.pk);save();return render()}},
 async meta(){const r=cur,gs=gruppen([...S.routes.map(x=>x.group),OG]),ns=[...new Set([...S.hs.map(h=>h.n),...Object.keys(S.radn)])].sort(),sel=[...(r.nums||[])];
  const ix=()=>SI||(SI=Object.fromEntries(ns.map(n=>{const e=S.info[n]||{},t=[n,e.an,e.bn,e.a,e.b];(S.radn[n]?.routes||[]).forEach(q=>{t.push(q.name);q.blocks.forEach(b=>b.pts.forEach(p=>t.push(p.k,p.n,S.didok[p.k])))});return[n,t.filter(Boolean).join(' ').toLowerCase()]})));
  const pr=modal('Streckendaten',null,[['Speichern','ok'],['Abbrechen','x']],`<label>Name<input name="name" value="${esc(r.name)}"></label><label>Allgemeine Himmelsrichtung der Strecke<select name="direction">${[['',''],['N','N – Nord'],['S','S – Süd'],['O','O – Ost'],['W','W – West']].map(([d,l])=>`<option value="${d}"${d==r.direction?' selected':''}>${l}</option>`).join('')}</select></label><label>Gruppe (Gliederung im Menü)<select name="group" onchange="this.nextElementSibling.style.display=this.value=='__new__'?'block':'none'">${gs.map(g=>`<option${g==r.group?' selected':''}>${esc(g)}</option>`).join('')}<option value="__new__">+ Neue Gruppe erfassen …</option></select><input name="newgroup" placeholder="Name der neuen Gruppe" style="display:none"></label><label>Streckennummern (RADN) – Reihenfolge = Fahrtrichtung</label><button type="button" id="nk">${CH} Auf der Karte wählen</button><input id="ns" data-noenter autocomplete="off" placeholder="Suchen: Nummer, Bahnhof oder Kürzel …"><div id="nr" class="gl"></div><div id="nsel" class="gl"></div><label><input type="checkbox" name="fill" value="1"${r.items.length?'':' checked'}> Betriebspunkte der gewählten Strecken in dieser Reihenfolge aus dem RADN einfügen (vorhandene Einträge mit gleichem Kürzel bleiben erhalten)</label>`);
  const dS=()=>{$('#nsel').innerHTML=sel.length?sel.map((n,i)=>`<div class="ns"><span><b>${i+1}.</b> ${esc(mlab(n))}</span><span><button type="button" data-u="${i}">▲</button><button type="button" data-d="${i}">▼</button><button type="button" data-x="${i}">✕</button></span></div>`).join(''):'<small>noch keine Strecke gewählt</small>'},
   dR=()=>{const q=$('#ns').value.toLowerCase().split(/\s+/).filter(Boolean),I=ix();$('#nr').innerHTML=ns.filter(n=>!sel.includes(n)&&q.every(t=>(I[n]||n).includes(t))).slice(0,50).map(n=>`<button type="button" data-p="${n}">+ ${esc(mlab(n))}</button>`).join('')||'<small>keine Treffer</small>'};
  dS();dR();$('#ns').oninput=dR;
  $('#nk').onclick=()=>{const t=[...sel],ov=document.createElement('div');let z=100;ov.className='kp';   // Karte als Pop-up: antippen in Fahrtrichtung, «Übernehmen» ersetzt die Auswahl
   const dr=keepPos=>{const m=ov.querySelector('.mp'),x=m?m.scrollLeft/z:0,y=m?m.scrollTop/z:0;
    ov.innerHTML=`<header><button type="button" data-k="ok">✔ Übernehmen</button><button type="button" data-k="x">Abbrechen</button><b class="nm">${t.length} gewählt</b><button type="button" data-k="zo">−</button><button type="button" data-k="zi">+</button>${INFO}</header><div class="mp"><div class="mw" style="width:${mwW(z)}"><img src="${window.EMBED?.karte||'karte.jpg'}" alt="Übersicht Streckentabellen">${S.hs.map(h=>{const o=t.indexOf(h.n);return`<a data-h="${h.n}" title="${esc(mlab(h.n))}"${o>=0?` data-ord="${o+1}"`:''} class="${o>=0?'on':''}" style="left:${h.l}%;top:${h.t}%;width:${h.w}%;height:${h.h}%"></a>`}).join('')}</div></div><p class="src">${t.length?t.map((n,i)=>`<b>${i+1}.</b> ${esc(mlab(n))}`).join('<br>'):'Strecken in Fahrtrichtung antippen – nochmals antippen nimmt sie wieder weg.'}</p>`;
    const n=ov.querySelector('.mp');zoomBind(n,()=>z,v=>z=v);if(keepPos){n.scrollLeft=x*z;n.scrollTop=y*z}};
   ov.onclick=e=>{const h=e.target.closest('[data-h]'),k=e.target.closest('[data-k]')?.dataset.k;
    if(h){const n=h.dataset.h,i=t.indexOf(n);if(i>=0)t.splice(i,1);else t.push(n);dr(true)}
    else if(k=='zi'||k=='zo'){const m=ov.querySelector('.mp');setZoom(m,z+(k=='zi'?50:-50),m.clientWidth/2,m.clientHeight/2,v=>z=v)}
    else if(k){if(k=='ok'){sel.splice(0,sel.length,...t);dS();dR()}ov.remove()}};
   dr(false);dm.appendChild(ov)};
  $('#nr').onclick=e=>{const b=e.target.closest('button');if(b){sel.push(b.dataset.p);dS();dR()}};
  $('#nsel').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.x!=null)sel.splice(+d.x,1);else if(d.u!=null&&+d.u>0)[sel[+d.u-1],sel[+d.u]]=[sel[+d.u],sel[+d.u-1]];else if(d.d!=null&&+d.d<sel.length-1)[sel[+d.d+1],sel[+d.d]]=[sel[+d.d],sel[+d.d+1]];dS();dR()};
  const x=await pr;if(x.v!='ok')return;snap();r.name=x.f.name.trim()||r.name;r.direction=x.f.direction;r.group=(x.f.group=='__new__'?(x.f.newgroup||'').trim():x.f.group)||OG;r.nums=sel;
  if(x.f.fill){if(fillRadn(r))idx=0;else await note('Keine RADN-Betriebspunkte für diese Nummern gefunden.')}
  save();render()},
 // Gruppieren: 1. Gruppe auswählen oder erstellen, 2. Strecken suchen und hinzufügen, 3. Liste der Strecken in dieser Gruppe. Dazu umbenennen und löschen.
 // Jede Strecke gehört zu genau einer Gruppe, die Gruppe ist nur eine Angabe an der Strecke. G = geplante Gruppe jeder Strecke, auch über mehrere Gruppen hinweg; gilt erst mit «Speichern».
 // her = Gruppe, aus der eine Strecke kommt (macht Umbenennen und Löschen mit), neu = erstellte Gruppen, um = umbenannt von → nach
 async grp(){const G=new Map(S.routes.map(r=>[r.id,r.group])),alt=new Map(G),her=new Map(G),um=[];let g='',neu=[],was='',hin='';
  const klein=x=>x.toLowerCase(),zahl=x=>[...G.values()].filter(v=>v==x).length,alle=()=>gruppen([...G.values(),...her.values(),...neu]).filter(x=>x!=OG),
   zeile=r=>`${esc(r.name)} <small>${r.direction?'Richtung '+esc(r.direction):''}</small>`,
   std=new Map(S.base.routes.map(r=>[r.id,r.group])),sg=r=>std.get(r.id)??grp0(r),
   tausch=(a,b)=>{for(const m of[G,her])for(const[k,v]of m)if(v==a)m.set(k,b);neu=neu.flatMap(x=>x!=a?[x]:b==OG?[]:[b])};
  for(;;){
   const pr=modal('',null,[['Speichern','ok'],['Abbrechen','x']],`<b class="dt">Strecken gruppieren</b><select id="gw" data-noenter aria-label="Gruppe auswählen oder erstellen"></select>
    <div id="gb" hidden><button type="button" id="gu">Umbenennen</button><button type="button" id="gx">Gruppe löschen</button></div>
    <div id="gn" hidden><input id="gi" data-noenter placeholder="Name, z. B. R-Modellbahn" autocomplete="off" aria-label="Name der Gruppe"><button type="button" id="ge"></button></div><p id="gh" role="status"></p>
    <div id="gs" hidden><label>Strecke hinzufügen<input id="gq" data-noenter type="search" placeholder="Strecke suchen …" autocomplete="off"></label><div id="gt" class="gl"></div><b class="gk" id="gk"></b><div id="gl"></div></div>
    <div id="ga"><button value="alle"${S.og&&S.routes.every(r=>r.group==grp0(r))?' disabled':''}>Eigene Gruppierungen anlegen<small>alle Gruppen aufheben und neu beginnen</small></button><button value="std"${!S.og&&S.routes.every(r=>r.group==sg(r))?' disabled':''}>Standard-Gruppierungen wiederherstellen<small>wie vom Herausgeber vorgesehen</small></button></div>`);
   const sp=dm.querySelector('button[value=ok]');
   const wahl=()=>{$('#gw').innerHTML=`<option value="" disabled${g?'':' selected'}>Gruppe auswählen/erstellen</option>`+alle().map(x=>`<option value="g${esc(x)}"${x==g?' selected':''}>${esc(x)} (${zahl(x)})</option>`).join('')+'<option value="+">＋ Neue Gruppe erstellen …</option>'};
   const treffer=()=>{const q=$('#gq').value.toLowerCase().split(/\s+/).filter(Boolean),L=S.routes.filter(r=>G.get(r.id)!=g&&q.every(t=>(r.name+' '+G.get(r.id)+' '+(r.nums||[]).join(' ')).toLowerCase().includes(t)));
    $('#gt').innerHTML=L.map(r=>`<button type="button" data-p="${esc(r.id)}">+ ${zeile(r)}<small class="gj">${G.get(r.id)==OG?'ohne Gruppe':'jetzt in '+esc(G.get(r.id))}</small></button>`).join('')||'<small>keine Treffer</small>'};
   const liste=()=>{const L=S.routes.filter(r=>G.get(r.id)==g);$('#gk').textContent=`Strecken in «${g}» (${L.length})`;$('#gl').innerHTML=L.map(r=>`<div class="ns"><span>${zeile(r)}</span><button type="button" data-x="${esc(r.id)}" aria-label="${esc(r.name)} entfernen">✕</button></div>`).join('')||'<small>Noch keine Strecke gewählt. Eine Gruppe ohne Strecken wird nicht gespeichert.</small>'};
   const zeig=(t='')=>{was='';hin=t;wahl();$('#gh').textContent=hin;$('#gn').hidden=true;$('#gs').hidden=$('#gb').hidden=!g;$('#ga').hidden=!!g;if(AG.includes(g))$('#gb').hidden=true;if(g){treffer();liste()}sp.disabled=![...G].some(([k,v])=>alt.get(k)!=v)};
   const name=w=>{was=w;sp.disabled=true;$('#gh').textContent='';$('#gs').hidden=$('#gb').hidden=$('#ga').hidden=true;$('#gn').hidden=false;$('#ge').textContent=w=='um'?'Umbenennen':'Erstellen';$('#gi').value=w=='um'?g:'';$('#gi').focus();$('#gi').select()};   // Namensfeld für eine neue (neu) oder die gewählte Gruppe (um)
   const fertig=()=>{const n=$('#gi').value.trim(),da=alle().find(x=>klein(x)==klein(n)&&!(was=='um'&&x==g)),nein=t=>{$('#gh').textContent=t;$('#gi').focus()};if(!n)return $('#gi').focus();
    if(was=='um'&&n==g)return zeig();if(da&&was=='um')return nein(`«${da}» gibt es schon. Wähle einen anderen Namen.`);if(!da&&[OG,...AG].some(x=>klein(x)==klein(n)))return nein('Diesen Namen braucht die App selbst. Wähle einen anderen.');
    $('#gq').value='';if(was=='um'){const a=g;tausch(a,n);um.push([a,n]);g=n;return zeig(`«${a}» heisst neu «${n}». Gilt mit «Speichern».`)}if(!da)neu.push(n);g=da||n;zeig()};
   const text=hin;zeig(text);
   $('#gw').onchange=e=>{const v=e.target.value;$('#gq').value='';if(v=='+')name('neu');else{g=v.slice(1);zeig()}};
   $('#gu').onclick=()=>name('um');$('#gx').onclick=()=>{const a=g,n=zahl(a);tausch(a,OG);g='';zeig(`Gruppe «${a}» gelöscht${n?`. ${n==1?'Ihre Strecke steht':'Ihre '+n+' Strecken stehen'} unter «${OG}»`:''}. Gilt mit «Speichern».`)};
   $('#ge').onclick=fertig;$('#gi').onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();fertig()}};$('#gq').oninput=treffer;$('#gq').onkeydown=e=>{if(e.key=='Enter')e.preventDefault()};
   $('#gt').onclick=e=>{const b=e.target.closest('button');if(b){G.set(b.dataset.p,g);zeig()}};
   $('#gl').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.x;G.set(k,her.get(k)!=g?her.get(k):OG);zeig()};   // eben erst hinzugefügt: zurück in die bisherige Gruppe, sonst ohne Gruppe
   const x=await pr;
   if(x.v=='ok'){S.routes.forEach(r=>r.group=G.get(r.id));for(const[a,b]of um)S.zu=S.zu.map(z=>z==a?b:z);put('zu',S.zu);save();return render()}
   if(x.v=='alle'){if((await modal('',null,[['Alle Gruppierungen löschen','weg','k-r'],['Abbrechen','x','k-o']],`<div class="warnr">Willst du wirklich alle Gruppierungen löschen?</div><p>Auch deine eigenen Gruppen werden aufgehoben. Strecken, Einträge und Favoriten bleiben. Die Standard-Gruppierungen kannst du jederzeit wiederherstellen.</p>${S.dev?'<p><b>Gilt nach dem Veröffentlichen für alle.</b></p>':''}`)).v!='weg')continue;
    S.routes.forEach(r=>r.group=grp0(r));S.og=true;save();render();return A.grp()}   // gleich weiter: eigene Gruppen erstellen
   if(x.v=='std'){if((await modal('Standard-Gruppierungen wiederherstellen?\nDeine eigenen Gruppen fallen weg. Eigene Strecken, die es online nicht gibt, stehen danach unter «'+OG+'». Strecken, Einträge und Favoriten bleiben.',null,[['Wiederherstellen','ok','k-g'],['Abbrechen','x','k-o']])).v!='ok')continue;
    S.routes.forEach(r=>r.group=sg(r));S.og=false;save();return render()}
   return}},
 async farben(){const C=S.cc,x=await modal('',null,[['Speichern','ok'],['Standard','d'],['Abbrechen','x']],'<b class="dt">Farbliches Hervorheben von Schlagwörtern</b><small>Gewünschtes Schlagwort in eine neue Zeile der jeweiligen Farb-Kategorie notieren</small>'+Object.keys(C.col).map(c=>`<div class="cl"><input type="color" name="col_${c}" value="${C.col[c]}"><b>${esc(CC0.nm[c])}</b></div><textarea name="kw_${c}" rows="3">${esc(C.kw[c].join('\n'))}</textarea>`).join(''));
  if(x.v=='d'){S.cc={...clone(S.std),nm:CC0.nm}}else if(x.v=='ok'){const vor=clone(C.kw);for(const c of Object.keys(C.col)){C.col[c]=x.f['col_'+c];C.kw[c]=String(x.f['kw_'+c]).split(/\r?\n/).map(w=>w.trim()).filter(Boolean)}kwEin(vor,C.kw)}else return;ccSave();render()},
 imp(){const i=E('input');i.type='file';i.accept='.sbk,.json';i.onchange=async()=>{let d;try{d=JSON.parse(await i.files[0].text())}catch{}if(!d?.routes)return note('Ungültige .sbk-Datei.');if(!d.routes.some(r=>r.stations)&&(d.version||2)<6)return note('Diese Datei stammt aus einer zu alten Version und kann nicht mehr gelesen werden.');
  d=normImp(d);
  const x=await modal(`Import: ${d.routes.length} Strecke(n), ${Object.keys(d.bps||{}).length} Betriebspunkt-Einträge.\nZusammenführen: übernimmt nur, was der Absender geändert hat. Hast du dasselbe Feld geändert, wählst du danach aus. Deine Gruppen bleiben, neue Strecken kommen ohne Gruppe dazu.\nÜberschreiben: ersetzt dein ganzes Streckenbuch durch die Datei.${d.cc?'\nGeänderte Hervorhebungen (Farben, Schlagwörter) aus der Datei gelten danach im ganzen Streckenbuch.':''}`,null,[['Zusammenführen','m'],['Überschreiben','o'],['Abbrechen','x']]);let t='';
  if(x.v=='m'){const p=impPlan(d);let an=new Set();
   if(p.frag.length){const y=await modal(p.alt?`Diese Datei stammt aus einer älteren Version. Sie sagt nicht, was der Absender geändert hat. An ${p.frag.length==1?'1 Stelle':p.frag.length+' Stellen'} steht etwas anderes als bei dir.`:`${p.frag.length==1?'1 Feld ist':p.frag.length+' Felder sind'} bei dir und in der Datei verschieden geändert.`+(p.ja.length+p.neu.length+p.rn.length?' Alles andere wird übernommen.':''),null,[['Übernehmen','ok','k-g'],['Import abbrechen','x','k-o']],`<p><b>Angekreuzt gilt der neue Wert, sonst bleibt deiner.</b></p><div class="ib"><table><tr><th></th><th>Eintrag</th><th>Feld</th><th>deiner</th><th>neu</th></tr>${p.frag.map((e,j)=>{const w=e.r?{k:S.routes.find(r=>r.id==e.r).name,w:''}:wo(e.k);return`<tr><td><input type="checkbox" name="c" value="${j}"${e.an?' checked':''} aria-label="neuen Wert übernehmen"></td><td><b>${esc(w.k)}</b> ${esc(w.w)}</td><td>${e.r?WL[e.f]:FN[e.f]}</td><td>${esc(e.a)||'<i>leer</i>'}</td><td>${esc(e.b)||'<i>leer</i>'}</td></tr>`}).join('')}</table></div>`);
    if(y.v!='ok')return note('Import abgebrochen. Nichts wurde geändert.');an=new Set(y.all.getAll('c').map(Number))}
   const n=impTun(d,p,an),z=(a,e,m)=>a?[a+' '+(a==1?e:m)]:[],L=[...z(n.s,'neue Strecke','neue Strecken'),...z(n.f,'geänderter Eintrag','geänderte Einträge')];
   t=(L.length?'Import fertig, übernommen: '+L.join(', ')+'.':'Import fertig. In der Datei gab es keine neuen Einträge für dich.')+(n.z?` ${n.z==1?'1 Feld bleibt':n.z+' Felder bleiben'}, wie du es hattest.`:'')}
  else if(x.v=='o'&&await yes('Gesamtes Streckenbuch inklusive aller Betriebspunkte wirklich überschreiben?')){stopAuto();S.wf=null;put('wf',null);S.routes=d.routes;S.bps=d.bps||{};S.og=!!d.og;
   if(Array.isArray(d.favs)){S.favs=d.favs.filter(f=>typeof f=='string');put('favs',S.favs)}const da=new Set(S.routes.map(r=>r.id));S.pk=Array.isArray(d.pk)?d.pk:S.base.routes.filter(r=>!da.has(r.id)).map(r=>({id:r.id,std:1}));pkRein()}   // ältere Dateien ohne Papierkorb: Was in der Datei fehlt, lässt sich so zurückholen
  else return;const h=ccIn(d.cc,x.v=='o');await save();if(x.v=='o')await bkDone();render();if(h)t=(t||'Import fertig.')+' Die Hervorhebungen aus der Datei gelten jetzt im ganzen Streckenbuch.';if(t)note(t)};i.click()}
};
async function verknuepft(z,i){const k=kz(cur,i);if(!await raus())return;const op=r=>{const a=z.split('-')[0],v=view(r),j=v.findIndex(s=>s.betriebspunkt==k);oeffne(r,j<0?Math.max(0,v.findIndex(s=>s.betriebspunkt==a)):j);render();go(idx)},r=findRoute(z,k);
 if(r)return op(r);if(await yes('Die Strecke '+z+' gibt es noch nicht. Leer anlegen?')){const n=mk(z);S.routes.push(n);save();op(n)}}
function click(e){const t=e.target.closest('button,tr,a');if(!t)return;const d=t.dataset;
 if(d.o){oeffne(S.routes.find(r=>r.id==d.o));
  if(d.zl){const c=lnProf(d.zl,profs());if(c){S.ztyp[d.o]=c;put('ztyp',S.ztyp)}}render()}
 else if(d.f){const k=S.favs.indexOf(d.f);k<0?S.favs.push(d.f):S.favs.splice(k,1);put('favs',S.favs);render()}
 else if(d.g){S.zu=S.zu.includes(d.g)?S.zu.filter(g=>g!=d.g):[...S.zu,d.g];put('zu',S.zu);$('#ls').innerHTML=list();document.querySelector(`[data-g="${CSS.escape(d.g)}"]`)?.focus({preventScroll:true})}   // Gruppe auf- oder zuklappen: nur auf diesem Gerät gemerkt, keine eigene Änderung
 else if(d.h){const i=S.msel.indexOf(d.h);i<0?S.msel.push(d.h):S.msel.splice(i,1);mapRe()}
 else if(d.zn){S.zq=d.zn;render()}
 else if(d.zr){const z=zpat(d.zr);openOrMake(zid(d.zr,z),()=>({name:z.ln+' '+z.P[0]+' → '+z.P.at(-1),group:AG[1],auto:'zug',rows:trainRows(z.P),halte:z.P}));if(cur&&cur.zn!=d.zr){cur.zn=d.zr;save(1);wfSetz();render()}}   // zuletzt gewählte Zugnummer: ihre Fahrzeiten
 else if(d.l)verknuepft(d.l,+t.closest('tr').dataset.i)
 else if(d.a)A[d.a]?.(d);
 else if(t.tagName=='TR'&&d.i!=null){if(edit){if(S.sel.length&&Date.now()-lpAt>600)selRow(+d.i,e.shiftKey)}else hand(+d.i,false)}}
init().catch(e=>{$('#app').innerHTML='<p style="padding:16px;font-size:18px">Die App muss über eine Webadresse gestartet werden (http://localhost oder https://), nicht per Doppelklick auf index.html.<br><br><small>'+esc(e.message)+'</small></p>'});
