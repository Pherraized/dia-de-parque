const $=s=>document.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const AV=['🦊','🐼','🦄','🐯','🐸','🐙','🦁','🐨','🐵','🐧','🦉','🐺','🦖','🐳','🦋','🐝','👻','🤖'];
let me={av:'',foto:'',nick:'',h:0,fav:{},done:{}};
try{Object.assign(me,JSON.parse(localStorage.parque||'{}'))}catch(e){}
const save=()=>{try{localStorage.parque=JSON.stringify(me);return true}catch(e){return false}};
const face=()=>me.foto?`<img class="ph" src="${me.foto}" alt="">`:me.av||'🙂';
const m=cm=>(cm/100).toFixed(2).replace('.',',')+' m',dlg=$('#dlg');
const color=a=>Z[a.z][1];
let pos=null; // {x,y,lat,lng,acc}
/* ---- posición ---- */
const MW=649,MH=720; // metros que cubre el mapa
const toXY=(lat,lng)=>({x:(lng-BOUNDS.w)/(BOUNDS.e-BOUNDS.w)*W,y:(BOUNDS.n-lat)/(BOUNDS.n-BOUNDS.s)*H});
const dist=(a,b)=>Math.round(Math.hypot((a.x-b.x)/W*MW,(a.y-b.y)/H*MH));
const inside=p=>p.x>0&&p.x<W&&p.y>0&&p.y<H;
const near=list=>list.slice().sort((a,b)=>dist(a,pos)-dist(b,pos))[0];
function getPos(){return new Promise((ok,no)=>{if(!navigator.geolocation)return no({code:0});
 navigator.geolocation.getCurrentPosition(g=>{const c=g.coords;pos={...toXY(c.latitude,c.longitude),lat:c.latitude,lng:c.longitude,acc:c.accuracy};draw();ok(pos)},no,{enableHighAccuracy:true,timeout:12000,maximumAge:15000})})}
const posErr=e=>e.code===1?'No tengo permiso para ver tu ubicación. Actívalo en los ajustes del navegador.':'No encuentro tu ubicación. Sal a cielo abierto y prueba otra vez.';
/* ---- ¿puedo subir? ---- */
function can(r){if(!me.h)return null;const h=me.h;
 if(h<r.min)return['no','No llegas'];if(r.max&&h>r.max)return['no','Demasiado alto'];if(h<r.ac)return['con','Con adulto'];return['si','Altura OK']}
const inten=['','Suave','Moderada','Intensa'];
/* ---- mapa ---- */
let v={k:1,x:0,y:0},cat='todo',want=null;
const CATS=[['todo','Todo'],['fuerte','🔥 Intensas'],['fav','⭐ Quiero ir'],['wc','🚻 Aseos'],['comer','🍔 Comer'],['navidad','🎄 Navidad']];
const isWC=a=>a.e==='🚻',isFood=a=>['burger','dominos','buffet','nickcafe'].includes(a.id);
const show=a=>({todo:!isWC(a),fuerte:a.i===3,fav:!!me.fav[a.id],wc:isWC(a),comer:isFood(a),navidad:a.z==='nav'||a.id==='teatro'})[cat];
let PINS=[];const pr=a=>(me.fav[a.id]?9:0)+(a.i===3?4:a.i||(a.e==='🚪'?5:1));
function pins(){$('#pins').innerHTML=ALL.filter(show).map(a=>`<button class="pin ${a.s?'s':''} ${me.fav[a.id]?'fav':''} ${me.done[a.id]?'done':''}" data-id="${a.id}" style="--c:${color(a)}" aria-label="${esc(a.n)}">${me.done[a.id]?'✅':a.e}<b>${esc(a.n)}</b></button>`).join('')+`<div id="dot" hidden></div>`;
 PINS=[...document.querySelectorAll('.pin')].map(p=>({p,a:ALL.find(a=>a.id===p.dataset.id)})).sort((a,b)=>pr(b.a)-pr(a.a));
 $('#chips').innerHTML=CATS.map(c=>`<button class="chip ${c[0]===cat?'on':''}" data-c="${c[0]}">${c[1]}</button>`).join('');draw()}
function draw(){$('#layer').style.transform=`translate(${v.x}px,${v.y}px) scale(${v.k})`;$('#pins').classList.toggle('names',v.k>.8||cat!=='todo'&&v.k>.55);
 const used=[],gap=v.k>1.3?20:33;for(const{p,a}of PINS){const x=a.x*v.k+v.x,y=a.y*v.k+v.y,c=used.some(u=>Math.abs(u[0]-x)<gap&&Math.abs(u[1]-y)<gap);if(!c)used.push([x,y]);p.classList.toggle('mini',c);p.style.transform=`translate(${x}px,${y}px)`}
 const d=$('#dot');if(!d)return;d.hidden=!(pos&&inside(pos));d.style.display=d.hidden?'none':'';if(!d.hidden){d.innerHTML=face();d.style.transform=`translate(${pos.x*v.k+v.x}px,${pos.y*v.k+v.y}px)`}}
const box=()=>$('#map').getBoundingClientRect();
function clamp(){const b=box();v.x=Math.min(b.width*.6,Math.max(b.width*.4-W*v.k,v.x));v.y=Math.min(b.height*.6,Math.max(b.height*.4-H*v.k,v.y))}
function zoom(k,cx,cy){k=Math.min(2.6,Math.max(.25,k));v.x=cx-(cx-v.x)*k/v.k;v.y=cy-(cy-v.y)*k/v.k;v.k=k;clamp();draw()}
function fit(){const b=box();if(!b.width)return;v.k=Math.min(b.width/1000,(b.height-140)/1180);v.x=b.width/2-560*v.k;v.y=70+(b.height-140)/2-690*v.k;draw()}
function center(a,k=1.1){const b=box();v.k=k;v.x=b.width/2-a.x*k;v.y=b.height/2-a.y*k;clamp();draw()}
const pt=new Map();let moved=0;const mp=$('#map');
mp.addEventListener('pointerdown',e=>{if(!pt.size)moved=0;pt.set(e.pointerId,{x:e.clientX,y:e.clientY})});
addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;const b=box(),n={x:e.clientX,y:e.clientY};
 if(pt.size===1){v.x+=n.x-o.x;v.y+=n.y-o.y;moved+=Math.abs(n.x-o.x)+Math.abs(n.y-o.y);clamp();draw()}
 else{const q=[...pt].find(p=>p[0]!==e.pointerId)[1],r=Math.hypot(n.x-q.x,n.y-q.y)/(Math.hypot(o.x-q.x,o.y-q.y)||1);moved=99;zoom(v.k*r,(n.x+q.x)/2-b.left,(n.y+q.y)/2-b.top)}
 pt.set(e.pointerId,n)});
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>pt.delete(e.pointerId));
mp.addEventListener('wheel',e=>{e.preventDefault();const b=box();zoom(v.k*(e.deltaY<0?1.15:.87),e.clientX-b.left,e.clientY-b.top)},{passive:false});
mp.addEventListener('click',e=>{const p=e.target.closest('.pin');if(p&&moved<10)sheet(p.dataset.id)});
$('#chips').onclick=e=>{const c=e.target.closest('.chip');if(c){cat=c.dataset.c;$('#mapmsg').textContent=cat==='fav'&&!Object.values(me.fav).some(Boolean)?'Aún no has marcado ninguna. Toca una atracción y dale a «Quiero ir».':'';pins()}};
$('#locate').onclick=async()=>{const g=$('#mapmsg');g.textContent='Buscándote…';
 try{await getPos();if(!inside(pos)){g.textContent='Todavía no estás en el parque. Cuando llegues, aparecerás en el mapa.';return}
  const r=near(R);g.textContent=`Estás a unos ${dist(r,pos)} m de ${r.n}.`+(pos.acc>60?' La ubicación es poco precisa ahora mismo.':'');center(pos)}catch(e){g.textContent=posErr(e)}};
/* ---- ficha ---- */
function open_(h){dlg.innerHTML=h;const t=dlg.querySelector('h1');if(t){t.tabIndex=-1;t.autofocus=true}if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
dlg.addEventListener('click',e=>{if(e.target===dlg&&me.nick)dlg.close();if(e.target.closest('[data-x]'))dlg.close()});
dlg.addEventListener('cancel',e=>{if(!me.nick)e.preventDefault()});
function sheet(id){const a=ALL.find(a=>a.id===id),c=!a.s&&can(a),f=[];
 if(!a.s){f.push('Intensidad: '+inten[a.i].toLowerCase());f.push(a.min?`Altura mínima: ${m(a.min)}`:'Sin altura mínima');if(a.ac)f.push(`Con acompañante si mides menos de ${m(a.ac)}`);if(a.max)f.push(`Altura máxima: ${m(a.max)}`);if(a.t)f.push(a.t);if(a.wet)f.push('💦 Te mojas. Con frío puede estar cerrada.')}
 if(pos&&inside(pos))f.push(`A unos ${dist(a,pos)} m de ti en línea recta`);
 open_(`<div class="top" style="--c:${color(a)}">${a.e}</div><h1>${esc(a.n)}</h1><p class="sub">${Z[a.z][0]}${c?` <span class="tag ${c[0]}">${c[1]}</span>`:''}</p><ul class="facts">${f.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
 ${a.s?'':`<div class="two"><button class="btn" id="s-fav">${me.fav[id]?'⭐ Quitar':'⭐ Quiero ir'}</button><button class="btn" id="s-done">${me.done[id]?'↩️ No he montado':'✅ Ya he montado'}</button></div>`}
 <button class="btn" id="s-map">🗺️ Ver en el mapa</button><button class="btn p" id="s-meet">🤝 Quedar aquí</button><button class="btn" data-x>Cerrar</button>`);
 const tog=k=>()=>{me[k][id]=!me[k][id];save();refresh();sheet(id)};
 if(!a.s){$('#s-fav').onclick=tog('fav');$('#s-done').onclick=tog('done')}
 $('#s-map').onclick=()=>{dlg.close();if(!show(a)){cat=isWC(a)?'wc':'todo';pins()}tab('mapa');center(a,1.2)};$('#s-meet').onclick=()=>meetAt(a)}
/* ---- lista ---- */
let filt='todas';const F=[['todas','Todas'],['3','🔥 Intensas'],['2','Moderadas'],['1','Suaves'],['puedo','Puedo subir'],['falta','Me faltan']];
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function list(){$('#filters').innerHTML=F.map(f=>`<button class="chip ${f[0]===filt?'on':''}" data-f="${f[0]}">${f[1]}</button>`).join('');
 const q=norm($('#q').value.trim());let l=R.filter(r=>norm(r.n).includes(q)&&(filt==='todas'||r.i==filt||filt==='puedo'&&(!me.h||can(r)[0]!=='no')||filt==='falta'&&!me.done[r.id]));
 if(pos&&inside(pos))l.sort((a,b)=>dist(a,pos)-dist(b,pos));else l=l.slice().sort((a,b)=>b.i-a.i);
 $('#list').innerHTML=(filt==='puedo'&&!me.h?'<p class="sub">Pon tu altura en «Yo» para filtrar.</p>':'')+(l.map(r=>{const c=can(r);return`<button class="row" style="--c:${color(r)}" data-id="${r.id}"><i>${me.done[r.id]?'✅':r.e}</i><span><strong>${me.fav[r.id]?'⭐ ':''}${esc(r.n)}</strong><small>${inten[r.i]} · ${Z[r.z][0]}${pos&&inside(pos)?` · ${dist(r,pos)}\u00a0m`:''}</small></span>${c?`<em class="tag ${c[0]}" style="font-style:normal">${c[1]}</em>`:''}</button>`}).join('')||'<p class="sub">No hay ninguna con ese filtro.</p>')}
$('#filters').onclick=e=>{const c=e.target.closest('.chip');if(c){filt=c.dataset.f;list()}};$('#q').oninput=list;
$('#list').onclick=e=>{const r=e.target.closest('.row');if(r)sheet(r.dataset.id)};
/* ---- avisos ---- */
const sign=()=>`${me.av} ${me.nick}: `,link=()=>pos?`\nhttps://maps.google.com/?q=${pos.lat.toFixed(6)},${pos.lng.toFixed(6)}`:'';
function send(txt,note=''){open_(`<h1>Tu mensaje</h1>${note?`<p class="sub">${esc(note)}</p>`:''}<div class="msg">${esc(txt)}</div><a class="btn wa" id="wa" href="whatsapp://send?text=${encodeURIComponent(txt)}">Abrir WhatsApp</a><button class="btn" id="cp">Copiar mensaje</button><button class="btn" data-x>Cancelar</button>`);
 $('#cp').onclick=async e=>{try{await navigator.clipboard.writeText(txt);e.target.textContent='Copiado. Pégalo en el grupo.'}catch(_){e.target.textContent='No se pudo copiar. Mantén pulsado el texto.'}}}
async function where(){open_('<h1>Buscándote…</h1><p class="sub">Si el móvil te pide permiso para ver tu ubicación, acéptalo.</p><button class="btn" data-x>Cancelar</button>');
 let n='';try{await getPos()}catch(e){pos=null;n=posErr(e)+' El mensaje va sin ubicación: escribe tú dónde estás.'}
 return{n,cancel:!dlg.open,t:pos&&inside(pos)?` cerca de ${near(ALL.filter(a=>!isWC(a))).n}`:''}}
$('#b-here').onclick=async()=>{const w=await where();if(!w.cancel)send(sign()+(w.t?'estoy'+w.t+'.':pos?'estoy aquí.':'estoy en ')+link(),w.n)};
$('#b-help').onclick=async()=>{const w=await where();if(!w.cancel)send('🆘 '+sign()+'NECESITO AYUDA'+(w.t?'. Estoy'+w.t:'')+'.'+link(),w.n)};
$('#b-food').onclick=()=>send(sign()+'tengo hambre 🍔 ¿Comemos?');$('#b-ok').onclick=()=>send(sign()+'todo bien 👍');
function pickPlace(){open_('<h1>¿Dónde quedamos?</h1>'+[...S.filter(a=>!isWC(a)),...R].map(a=>`<button class="row" style="background:var(--bg)" data-p="${a.id}"><i>${a.e}</i><span><strong>${esc(a.n)}</strong></span></button>`).join('')+'<button class="btn" data-x>Cancelar</button>');
 dlg.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>meetAt(ALL.find(a=>a.id===b.dataset.p)))}
$('#b-meet').onclick=pickPlace;
function meetAt(a){open_(`<h1>${a.e} ${esc(a.n)}</h1><p class="sub">¿Cuándo?</p>`+[['Ahora','ahora'],['En 15 minutos',15],['En 30 minutos',30],['En 1 hora',60]].map(o=>`<button class="btn" data-w="${o[1]}">${o[0]}</button>`).join('')+'<button class="btn" data-x>Cancelar</button>');
 dlg.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const k=b.dataset.w,t=k==='ahora'?'ahora':'a las '+new Date(Date.now()+k*6e4).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});send(`${sign()}nos vemos ${t} en ${a.n} ${a.e}`)})}
/* ---- yo ---- */
function meView(){const d=R.filter(r=>me.done[r.id]),f=R.filter(r=>me.fav[r.id]&&!me.done[r.id]);$('#navme').innerHTML=face();
 const rows=l=>l.map(r=>`<button class="row" data-id="${r.id}"><i>${r.e}</i><span><strong>${esc(r.n)}</strong></span></button>`).join('');
 $('#me').innerHTML=`<div class="hero"><div class="face">${face()}</div><h1>${esc(me.nick)}</h1><p class="sub">${me.h?'Mides '+m(me.h):'Sin altura puesta'}. Has montado en ${d.length} de ${R.length}.</p><div class="bar"><i style="width:${d.length/R.length*100}%"></i></div></div><button class="btn p" id="ed">Cambiar foto, apodo o altura</button><button class="btn" id="sh">📲 Pasar la app a alguien</button>
 <h2>Quiero ir</h2>${rows(f)||'<p class="sub">Toca una atracción y dale a «Quiero ir».</p>'}<h2>Ya he montado</h2>${rows(d)||'<p class="sub">De momento, ninguna.</p>'}
 <h2>Información</h2><p class="sub">Tu foto, tu apodo y tu altura se quedan en este móvil. Las posiciones son aproximadas y las normas salen de la guía oficial del parque: en cada atracción manda el cartel de la entrada.</p>
 <a class="btn" href="https://www.parquedeatracciones.es/horarios">Horario oficial</a><a class="btn" href="https://www.parquedeatracciones.es/descubre-el-parque/mapa">Mapa oficial</a><p class="sub" style="margin-top:14px">App familiar, sin relación con el parque.</p>`;
 $('#ed').onclick=setup;$('#sh').onclick=async()=>{const u=location.origin+location.pathname;try{if(navigator.share)await navigator.share({title:'Día de parque',url:u});else{await navigator.clipboard.writeText(u);$('#sh').textContent='Enlace copiado'}}catch(e){}}}
$('#me').onclick=e=>{const r=e.target.closest('.row');if(r)sheet(r.dataset.id)};
const standalone=()=>navigator.standalone||matchMedia('(display-mode: standalone)').matches;
let bip=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();bip=e;const b=$('#inst');if(b)b.hidden=false});
function install(){const ios=/iPhone|iPad/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
 open_(`<img class="logo" src="icon-192.png" alt=""><h1>Instala la app</h1><ol class="steps">${(ios?['Toca el botón <b>Compartir</b> <span aria-hidden="true">⬆️</span> del navegador.','Baja y elige <b>Añadir a pantalla de inicio</b>.','Ábrela desde el icono nuevo y pon ahí tu foto.']:['Toca <b>Instalar</b>. Si no sale el botón, abre el menú <b>⋮</b> de Chrome.','Elige <b>Añadir a pantalla de inicio</b> o <b>Instalar aplicación</b>.','Ábrela desde el icono nuevo.']).map(s=>`<li>${s}</li>`).join('')}</ol><button class="btn p" id="inst" ${bip?'':'hidden'}>Instalar</button><button class="btn" id="skip">Seguir sin instalar</button>`);
 $('#inst').onclick=async()=>{if(!bip)return;bip.prompt();await bip.userChoice;bip=null;setup()};$('#skip').onclick=setup}
function setup(){let av=me.av||AV[Math.floor(Math.random()*AV.length)],foto=me.foto,im=null,z=1,ox=0,oy=0;
 open_(`<h1>${me.nick?'Tu perfil':'¡Hola! ¿Quién eres?'}</h1><div class="pic"><canvas id="cv" width="320" height="320" aria-label="Tu foto de perfil"></canvas><div><label class="btn p" for="fi" id="fl">📷 Elegir foto</label><input type="file" id="fi" accept="image/*"><button class="btn" id="nof">Usar avatar</button></div></div>
 <div id="zw" hidden><label for="zm">Zoom (arrastra la foto para centrarla)</label><input type="range" id="zm" min="1" max="4" step=".02" value="1"></div>
 <p><b>O elige un avatar</b></p><div class="avs">${AV.map(a=>`<button data-a="${a}" aria-label="Avatar ${a}" class="${a===av?'on':''}">${a}</button>`).join('')}</div>
 <label for="nk">Tu apodo</label><input class="fld" id="nk" maxlength="16" autocomplete="off" value="${esc(me.nick)}" placeholder="Como te conoce el grupo">
 <label for="ht">Tu altura en cm (opcional)</label><input class="fld" id="ht" inputmode="numeric" maxlength="3" value="${me.h||''}" placeholder="Por ejemplo, 158"><p class="sub" id="er" role="alert">La altura sirve para decirte dónde puedes subir. Foto, apodo y altura no salen de tu móvil.</p><button class="btn p" id="ok">Guardar</button>`);
 const cv=$('#cv'),c=cv.getContext('2d');
 function paint(){c.clearRect(0,0,320,320);if(im){const s=320/Math.min(im.naturalWidth,im.naturalHeight)*z,w=im.naturalWidth*s,h=im.naturalHeight*s;ox=Math.max(-(w-320)/2,Math.min((w-320)/2,ox));oy=Math.max(-(h-320)/2,Math.min((h-320)/2,oy));c.drawImage(im,160-w/2+ox,160-h/2+oy,w,h)}
  else{const g=c.createLinearGradient(0,0,320,320);g.addColorStop(0,'#8FE3FF');g.addColorStop(1,'#C7A6FF');c.fillStyle=g;c.fillRect(0,0,320,320);c.font='170px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(av,160,172)}
  $('#zw').hidden=!(im&&im.fresh);$('#nof').hidden=!im}
 if(foto){im=new Image();im.onload=paint;im.src=foto}paint();
 $('#fi').onchange=e=>{const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f),n=new Image();n.onload=()=>{im=n;im.fresh=true;z=1;ox=oy=0;$('#zm').value=1;paint();URL.revokeObjectURL(u)};n.onerror=()=>{$('#er').textContent='No puedo abrir esa imagen. Prueba con otra foto.';$('#er').scrollIntoView();URL.revokeObjectURL(u)};n.src=u};
 $('#zm').oninput=e=>{z=+e.target.value;paint()};let dr=null;cv.onpointerdown=e=>{if(im&&im.fresh){dr=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)}};
 cv.onpointermove=e=>{if(!dr)return;const q=320/cv.clientWidth;ox+=(e.clientX-dr[0])*q;oy+=(e.clientY-dr[1])*q;dr=[e.clientX,e.clientY];paint()};cv.onpointerup=cv.onpointercancel=()=>dr=null;
 $('#nof').onclick=()=>{im=null;$('#fi').value='';paint()};
 dlg.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{av=b.dataset.a;im=null;paint();dlg.querySelectorAll('[data-a]').forEach(x=>x.classList.toggle('on',x===b))});
 $('#ok').onclick=()=>{const n=$('#nk').value.trim(),h=$('#ht').value.trim(),hn=+h;if(!n){$('#er').textContent='Escribe un apodo para firmar tus mensajes.';$('#nk').focus();return}
  if(h&&!(hn>=80&&hn<=220)){$('#er').textContent='Pon la altura en centímetros, por ejemplo 158.';$('#ht').focus();return}
  paint();const old={...me};me.av=av;me.nick=n;me.h=hn||0;me.foto=im?cv.toDataURL('image/jpeg',.82):'';if(!save()){me=old;$('#er').textContent='El móvil no deja guardar datos. Sal del modo privado o usa un avatar.';return}dlg.close();refresh()}}
/* ---- espectáculos ---- */
const mins=t=>+t.slice(0,2)*60+ +t.slice(3);
function madrid(){const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts().map(x=>[x.type,x.value]));return{dec:p.year==='2026'&&p.month==='12',t:+p.hour*60+ +p.minute}}
function next(s,t){for(const h of s.h){if(Array.isArray(h)){if(t<mins(h[0]))return{at:mins(h[0]),x:h[0]};if(t<mins(h[1]))return{at:t,now:1,x:'hasta las '+h[1]}}else if(t<=mins(h))return{at:mins(h),x:h}}return null}
function shows(){const{dec,t}=madrid();$('#shows').innerHTML=(dec?'':'<p class="msg">Este horario es de diciembre de 2026. Consulta el del parque para otras fechas.</p>')+SHOWS.map((s,i)=>({s,i,n:next(s,t)})).sort((a,b)=>(a.n?a.n.at:9999)-(b.n?b.n.at:9999)).map(({s,i,n})=>{const d=n&&n.at-t,g=!n?['no','Terminado']:n.now?['si','Ahora']:d<=60?['con',d<1?'¡Ya!':`En ${d} min`]:['sf',n.x];
 return`<button class="row show" style="--c:#7A5CFF" data-s="${i}"><i>${s.e}</i><span><strong>${esc(s.n)}</strong><small>${s.h.map(h=>Array.isArray(h)?h.join(' a '):h).join(' · ')}</small><small>📍 ${esc(ALL.find(a=>a.id===s.at).n)}</small></span><em class="tag ${g[0]}">${g[1]}</em></button>`}).join('')}
$('#shows').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;const s=SHOWS[b.dataset.s],a=ALL.find(a=>a.id===s.at),n=next(s,madrid().t);
 open_(`<div class="top" style="--c:#7A5CFF">${s.e}</div><h1>${esc(s.n)}</h1><ul class="facts"><li>🕒 ${s.h.map(h=>Array.isArray(h)?h.join(' a '):h).join(' · ')}</li><li>📍 ${esc(a.n)}</li><li>Llega 10 o 15 minutos antes.</li>${s.t?`<li>${esc(s.t)}</li>`:''}</ul><button class="btn p" id="w1">💬 Proponerlo al grupo</button><button class="btn" id="w2">🗺️ Ver en el mapa</button><button class="btn" data-x>Cerrar</button>`);
 $('#w1').onclick=()=>send(`${sign()}¿vamos a ${s.n}? ${s.e}${n?(n.now?' Está abierto ahora, '+n.x:' Es a las '+n.x):''} en ${a.n}.`);
 $('#w2').onclick=()=>{dlg.close();if(!show(a)){cat='todo';pins()}tab('mapa');center(a,1.2)}};
/* ---- arranque ---- */
function tab(t){document.querySelectorAll('.tab').forEach(s=>s.classList.toggle('on',s.id==='t-'+t));document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));if(t==='lista')list();if(t==='shows')shows();if(t==='mapa')draw()}
document.querySelector('nav').onclick=e=>{const b=e.target.closest('button');if(b)tab(b.dataset.t)};
function refresh(){pins();list();meView()}
refresh();fit();let lw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==lw){lw=innerWidth;fit()}});
if(!me.nick)standalone()?setup():install();setInterval(()=>{if($('#t-shows').classList.contains('on'))shows()},30000);
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
