"use strict";
// gemeinsamer Kern der Spielhalle: Zeichenflaeche 390 breit, Ton, Bestwerte, Start- und Endkarte
const S=(()=>{
const c=document.getElementById("c"),X=c.getContext("2d");let g=null,modus=null,ton=true,ac=null,an=false,pause=false,letzt=0,tasten={};
const S={X,W:390,H:700,s:1,ox:0,t:0,ptr:{x:195,y:400,an:false},tasten,
 best(k){try{return +(JSON.parse(localStorage.halle||"{}")[k])||0}catch(e){return 0}},
 merke(k,v){try{const o=JSON.parse(localStorage.halle||"{}");o[k]=v;localStorage.halle=JSON.stringify(o)}catch(e){}},
 ton(f,d=.1,typ="square",v=.05,bis){if(!ton||!ac)return;try{const o=ac.createOscillator(),n=ac.createGain(),t=ac.currentTime;o.type=typ;o.frequency.setValueAtTime(f,t);if(bis)o.frequency.exponentialRampToValueAtTime(bis,t+d);n.gain.setValueAtTime(v,t);n.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(n);n.connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch(e){}},
 folge(a,typ,v){a.forEach((f,i)=>setTimeout(()=>S.ton(f,.13,typ||"triangle",v||.09),i*95))},
 vib(m){try{navigator.vibrate&&navigator.vibrate(m)}catch(e){}},
 txt(t,x,y,g=16,f="#fff",o={}){X.font=(o.b?"400 ":"700 ")+g+"px "+(o.b?"Bungee,Impact":"Rubik,system-ui")+",sans-serif";X.textAlign=o.a||"center";X.textBaseline="middle";if(o.r){X.lineJoin="round";X.lineWidth=o.r;X.strokeStyle=o.rf||"#000a";X.strokeText(t,x,y)}X.fillStyle=f;X.fillText(t,x,y)},
 kasten(x,y,w,h,r,f){X.fillStyle=f;X.beginPath();X.roundRect(x,y,w,h,r);X.fill()},
 kreis(x,y,r,f){X.fillStyle=f;X.beginPath();X.arc(x,y,Math.max(0,r),0,7);X.fill()},
 blase(t,x,y,max=230){X.font="700 14px Rubik,system-ui,sans-serif";const w=Math.min(max,X.measureText(t).width+22);x=Math.max(w/2+6,Math.min(384-w/2,x));S.kasten(x-w/2,y-15,w,30,12,"#fff");X.beginPath();X.moveTo(x-6,y+14);X.lineTo(x+7,y+14);X.lineTo(x,y+23);X.fill();S.txt(t,x,y+1,14,"#2a1a0e")},
 ende(o){if(!an)return;an=false;const k=o.key||g.id,b=S.best(k),neu=o.p>b;if(neu)S.merke(k,o.p);if(neu&&o.p>0)S.folge([523,659,784,1047]);else S.folge([392,330,262]);
  E.innerHTML=`<div class="karte"><h1>${o.titel}</h1><p class="gross">${o.p.toLocaleString("de-DE")}</p><p>${o.einheit}</p>${neu&&o.p>0?'<p class="neu">Neuer Rekord!</p>':`<p>Dein Rekord: ${b.toLocaleString("de-DE")}</p>`}<p>${o.text||""}</p><button id="nm">Nochmal</button>${g.modi.length>1?'<button class="zwei" id="wm">Anderer Modus</button>':""}${WELT.includes(k)?'<a href="/spielhalle/bestenliste/">Bestenliste</a>':""}<a href="/spielhalle/">Zur Spielhalle</a></div>`;
  const kt=E.firstElementChild;S.melde(k,o.p).then(a=>welt(a,kt,o.p));
  setTimeout(()=>{E.classList.add("an");E.querySelector("#nm").onclick=()=>los(modus);const w=E.querySelector("#wm");if(w)w.onclick=()=>{E.classList.remove("an");A.classList.add("an")}},o.warte||500)},
 start(k){g=k;A.innerHTML=`<div class="karte"><h1>${g.titel}</h1><p>${g.text}</p>${g.modi.map((m,i)=>`<button data-m="${i}">${m.n}${m.u?`<small>${m.u}</small>`:""}</button>`).join("")}<a href="/spielhalle/">Zur Spielhalle</a></div>`;A.classList.add("an");A.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>los(g.modi[b.dataset.m]));mass();requestAnimationFrame(lauf)},
 get an(){return an},get pause(){return pause}};
// Bestenliste: nur die Punktzahl, ein Name nur, wenn ihn jemand selbst eintraegt
const SB="https://znxfhfaivzetylajmyhn.supabase.co/rest/v1/",SK="sb_publishable_crxBjex-ph-3bSpMYcUHGw_ZCmHdPf-",WELT=["kalle","deckel","checkout","checkoutPro","toast","keller","mikado"];
S.netz=(pfad,body)=>fetch(SB+pfad,{method:body?"POST":"GET",headers:{apikey:SK,"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined,cache:"no-store",credentials:"omit",keepalive:!!body}).then(r=>r.ok?r.json():null).catch(()=>null);
S.name=()=>{try{return localStorage.halleName||""}catch(e){return""}};
S.melde=(spiel,punkte)=>{if(!WELT.includes(spiel)||!(punkte>0))return Promise.resolve(null);let h={};try{h=JSON.parse(localStorage.halleWelt||"{}")||{}}catch(e){}const alt=h[spiel]||{};
 return S.netz("rpc/rekord_neu",{p_spiel:spiel,p_punkte:Math.round(punkte),p_name:S.name()||null,p_id:alt.id||null,p_schluessel:alt.schluessel||null}).then(a=>{if(a&&a.id){h[spiel]={id:a.id,schluessel:a.schluessel};try{localStorage.halleWelt=JSON.stringify(h)}catch(e){}}return a})};
function welt(a,karte,p){if(!a||!a.platz||a.platz>10||!karte.isConnected)return;const d=document.createElement("div");d.className="welt";
 const t=document.createElement("p");t.className="platz";t.textContent=a.punkte===Math.round(p)?"Platz "+a.platz+" der Bestenliste!":"Dein Bestwert steht auf Platz "+a.platz+".";d.append(t);
 const fertig=n=>{const e=document.createElement("p");e.textContent="Eingetragen als "+n+".";return e};
 if(a.name)d.append(fertig(a.name));else{const f=document.createElement("form");f.innerHTML='<input maxlength="12" placeholder="Spitzname" aria-label="Spitzname für die Bestenliste, freiwillig" autocomplete="nickname" enterkeyhint="done"><button type="submit">Eintragen</button>';
  const h=document.createElement("p");h.className="hin";h.textContent="Freiwillig. Ohne Namen steht dort „Ein Gast“.";d.append(f,h);
  f.onsubmit=e=>{e.preventDefault();const n=f.firstChild.value.trim();if(n.length<2){h.textContent="Mindestens 2 Zeichen.";return}f.lastChild.disabled=true;
   S.netz("rpc/rekord_name",{p_id:a.id,p_schluessel:a.schluessel,p_name:n}).then(ok=>{if(ok===true){try{localStorage.halleName=n}catch(e){}f.replaceWith(fertig(n));h.remove()}else{f.lastChild.disabled=false;h.textContent="Der Name geht leider nicht. Nimm 2 bis 12 Buchstaben oder Zahlen."}})}}
 karte.querySelector("#nm").before(d)}
const el=(h)=>{const d=document.createElement("div");d.innerHTML=h;const e=d.firstElementChild;document.body.append(e);return e};
el('<div id="leiste"><a href="/spielhalle/" aria-label="Zur Spielhalle">‹</a><span><button id="pa" aria-label="Pause">II</button><button id="to" aria-label="Ton aus- oder einschalten">♪</button></span></div>');
const A=el('<div class="blatt"></div>'),E=el('<div class="blatt"></div>'),Q=el('<div class="blatt"><div class="karte"><h1>Pause</h1><button id="wt">Weiter</button><a href="/spielhalle/">Zur Spielhalle</a></div></div>');
try{ton=localStorage.halleTon!=="0"}catch(e){}
const tb=document.getElementById("to"),tz=()=>{tb.style.opacity=ton?1:.4;tb.setAttribute("aria-pressed",ton)};tz();
tb.onclick=()=>{ton=!ton;tz();try{localStorage.halleTon=ton?"1":"0"}catch(e){}tb.blur()};
const pz=p=>{if(!an&&p)return;pause=p;Q.classList.toggle("an",p);S.ptr.an=false};document.getElementById("pa").onclick=e=>{e.currentTarget.blur();pz(true)};Q.querySelector("#wt").onclick=()=>pz(false);
document.addEventListener("visibilitychange",()=>{if(document.hidden)pz(true)});
// iPhone: Ton auch bei Stummschalter, und nach einem Anruf wieder aufwecken
function wach(){try{if(navigator.audioSession)navigator.audioSession.type="playback";ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=="running")ac.resume()}catch(e){}}
addEventListener("pointerdown",wach,true);addEventListener("keydown",wach,true);document.addEventListener("visibilitychange",()=>{if(!document.hidden&&ac&&ac.state!=="running")ac.resume().catch(()=>{})});
function los(m){modus=m;wach();A.classList.remove("an");E.classList.remove("an");pause=false;for(const k in tasten)delete tasten[k];S.ptr.an=false;S.t=0;an=true;g.neu(m);document.activeElement&&document.activeElement.blur()}
function mass(){const d=Math.min(2,devicePixelRatio||1),w=innerWidth,h=innerHeight;c.width=w*d;c.height=h*d;S.s=Math.min(w/390,h/640);S.H=h/S.s;S.ox=(w-390*S.s)/2;S.d=d;S.VW=w/S.s;g&&g.mass&&g.mass()}
addEventListener("resize",mass);
const wo=e=>{S.ptr.x=(e.clientX-S.ox)/S.s;S.ptr.y=e.clientY/S.s};
c.addEventListener("pointerdown",e=>{e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch(_){}wo(e);S.ptr.an=true;if(an&&!pause)g.tipp&&g.tipp(S.ptr.x,S.ptr.y)});
c.addEventListener("pointermove",e=>{wo(e)});for(const n of["pointerup","pointercancel","lostpointercapture"])c.addEventListener(n,()=>S.ptr.an=false);
c.addEventListener("contextmenu",e=>e.preventDefault());
addEventListener("keydown",e=>{if(e.key==="Escape"||e.key==="p"){pz(!pause);return}if(!an||pause||e.target.closest&&e.target.closest("button,a"))return;if([" ","ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))e.preventDefault();if(!e.repeat&&g.taste)g.taste(e.key);tasten[e.key]=true});
addEventListener("keyup",e=>{delete tasten[e.key]});
function lauf(n){const dt=Math.min(.04,(n-letzt)/1000||0);letzt=n;if(!pause){S.t+=dt;if(an)g.schritt(dt)}X.setTransform(S.d,0,0,S.d,0,0);X.fillStyle=g.grund||"#14100c";X.fillRect(0,0,innerWidth,innerHeight);X.setTransform(S.d*S.s,0,0,S.d*S.s,S.d*S.ox,0);g.bild();requestAnimationFrame(lauf)}
return S})();
