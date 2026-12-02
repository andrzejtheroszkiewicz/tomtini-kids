(function(){
  const C = window.TOMTINI;
  const $ = s => document.querySelector(s);
  const state = { modes: {}, dayLevel: {}, done: {}, answers: {} };
  const MON = ["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"];
  const MONL = ["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
  const WD = ["So","Mo","Di","Mi","Do","Fr","Sa"];
  const KEY = "tomtini-plan-v3";
  const PROPFREI = new Set([4,5,9,12,14,16,18]); // Briefe, die ohne Requisite funktionieren

  function toast(t){ const el=$('#toast'); el.textContent=t; el.style.display="block"; clearTimeout(el._t); el._t=setTimeout(()=>el.style.display="none",2200); }

  // ---- Zustand ----
  const F = { kinder:'#kinder', eltern:'#eltern', start:'#start', ritual:'#ritual', essen:'#essen' };
  function formState(){ const o={}; for(const k in F) o[k]=$(F[k]).value; o.aufwand=val('aufwand'); o.alter=val('alter'); o.nikolaus=$('#nikolaus').checked; o.lego=$('#lego').checked; o.figur=$('#figur').checked; o.haustier=$('#haustier').checked; o.klein=$('#klein').checked; o.suess=$('#suess').checked; o.tafel=$('#tafel').value; o.bleibt=val('bleibt'); o.modes=state.modes; o.dayLevel=state.dayLevel; o.done=state.done; o.answers=state.answers; o.nope=state.nope||{}; o.streichPlan=val('streichPlan'); o.streichSkip=state.streichSkip||{}; o.streichOff=state.streichOff||{}; o.checks=state.checks||{}; return o; }
  function val(n){ const r=document.querySelector('input[name='+n+']:checked'); return r?r.value:""; }
  function setRadio(n,v){ const r=document.querySelector('input[name='+n+'][value="'+v+'"]'); if(r) r.checked=true; }
  function applyState(o){ if(!o) return; try{ for(const k in F) if(o[k]!=null) $(F[k]).value=o[k]; if(o.aufwand) setRadio('aufwand',o.aufwand); if(o.alter) setRadio('alter',o.alter); if(o.bleibt) setRadio('bleibt',o.bleibt); if(o.tafel) $('#tafel').value=o.tafel; ['nikolaus','lego','figur','haustier','klein','suess'].forEach(k=>{ if(typeof o[k]==="boolean") $('#'+k).checked=o[k]; }); state.modes=o.modes||{}; state.dayLevel=o.dayLevel||{}; state.done=o.done||{}; state.answers=o.answers||{}; state.nope=o.nope||{}; if(o.streichPlan) setRadio('streichPlan',o.streichPlan==='aus'?'lieb':o.streichPlan); state.streichSkip=o.streichSkip||{}; state.streichOff=o.streichOff||{}; state.checks=o.checks||{}; }catch(e){} }
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(formState())); }catch(e){} }
  function load(){ try{ const h=location.hash; if(h.startsWith('#p=')){ applyState(JSON.parse(decodeURIComponent(escape(atob(h.slice(3).replace(/-/g,'+').replace(/_/g,'/')))))); return true; } }catch(e){}
    try{ const o=JSON.parse(localStorage.getItem(KEY)||"null"); if(o){ applyState(o); return !!o.kinder; } }catch(e){} return false; }
  function planLink(){ const b=btoa(unescape(encodeURIComponent(JSON.stringify(formState())))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); return location.origin+location.pathname+"#p="+b; }

  // ---- Helfer ----
  function startDate(){ const v=$('#start').value; return v ? new Date(v+"T00:00:00") : new Date(2026,11,1); }
  function dateOf(i){ const d=new Date(startDate()); d.setDate(d.getDate()+i); return d; }
  function fmt(d){ return WD[d.getDay()]+" "+d.getDate()+". "+MON[d.getMonth()]; }
  function isWE(d){ return d.getDay()===0||d.getDay()===6; }
  let onlyName=null;
  function vonName(v){ return v==="rubi"?"Rubi":v==="mimi"?"Mimi":v==="eltern"?"den Großen":"Tomte"; }
  function allNames(){ return $('#kinder').value.split(/[,;]+/).map(s=>s.trim()).filter(Boolean); }
  function nameList(){ return onlyName?[onlyName]:allNames(); }
  function plural(){ return nameList().length!==1; }
  function joinNames(a){ if(!a.length) return "ihr Lieben"; if(a.length===1) return a[0]; return a.slice(0,-1).join(", ")+" und "+a[a.length-1]; }
  function names(){ return joinNames(nameList()); }
  function verdreht(n){ const m={a:"u",e:"i",i:"e",o:"a",u:"o",ä:"ö",ö:"ü",ü:"ä"}; let done=false; let out=n.split("").map(ch=>{ const l=ch.toLowerCase(); if(!done && m[l]){ done=true; const r=m[l]; return ch===l? r : r.toUpperCase(); } return ch; }).join(""); if(out===n) out=n.slice(0,-1)+"o"; return out; }
  function namesFalsch(){ const a=nameList(); return a.length? joinNames(a.map(verdreht)) : "Kind und Kind"; }
  function eltern(){ return $('#eltern').value.trim()||val('elternChip')||"die Großen"; }
  function finaleStr(){ const d=dateOf(23); return d.getDate()+". "+MONL[d.getMonth()]; }
  function fill(t){ const pl=plural();
    if(!$('#essen').value.trim()) t=t.replace("mir erzählt, dass {essen} hier am besten schmeckt","mir erzählt, was {ihr|du} am liebsten {esst|isst}").replace("gesagt, {essen} schmeckt am besten","gesagt, was {euch|dir} am besten schmeckt");
    if(!$('#ritual').value.trim()) t=t.replace("{Ihr habt|Du hast} mir erzählt, was {ihr|du} am liebsten {macht|machst}: {ritual}. Wenn es heute so weit ist, {denkt|denk} kurz an mich.","Wenn {ihr|du} heute etwas Schönes zusammen {macht|machst}, {denkt|denk} kurz an mich.").replace("{Ihr habt|Du hast} mir erzählt, was {ihr|du} am liebsten {macht|machst}: {ritual}. Heute ist es so weit.","").replace(": {ritual}","");
    return t.replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>pl?a:b)
      .replace(/\{kinderfalsch\}/g,namesFalsch()).replace(/\{kinder\}/g,names()).replace(/\{eltern\}/g,eltern())
      .replace(/\{essen\}/g,$('#essen').value.trim()||(pl?"das, was ihr mir gesagt habt":"das, was du mir gesagt hast"))
      .replace(/\{ritual\}/g,$('#ritual').value.trim()||(pl?"das, was ihr mir erzählt habt":"das, was du mir erzählt hast")).replace(/\{finale\}/g,finaleStr()); }
  function kurz(){ return val('alter')==="3"; }
  function showPS(){ return kurz() && plural(); }
  function wantsExtra(i){ if(state.dayLevel[i]) return state.dayLevel[i]==="we"; return val('aufwand')==="we" && isWE(dateOf(i)); }
  function todayIndex(){ const t=new Date(); t.setHours(0,0,0,0); return Math.round((t-startDate())/86400000); }

  // ---- Kalender ----
  function buildCal(){ const cal=$('#cal'); if(!cal) return; cal.innerHTML="";
    for(let i=0;i<24;i++){ const d=dateOf(i); const b=document.createElement('button'); b.type="button"; b.dataset.mode=state.modes[i]||"";
      b.innerHTML=`<span>${d.getDate()}</span><small>${WD[d.getDay()]}</small>`; b.title=["normal","wenig Zeit","unterwegs"][["","wenig","reise"].indexOf(b.dataset.mode)];
      b.onclick=()=>{ const seq=["","wenig","reise"]; const n=seq[(seq.indexOf(state.modes[i]||"")+1)%3]; if(n) state.modes[i]=n; else delete state.modes[i]; buildCal(); rerender(); };
      cal.appendChild(b); } }

  // ---- Bausteine ----
  function briefParas(day,i){ const k=kurz(); let paras;
    if(day.variante==="nikolaus"){ const d=dateOf(i); const isNik=$('#nikolaus').checked && d.getMonth()===11 && d.getDate()===6; paras = isNik ? (k&&day.kurz?day.kurz:day.brief) : (k&&day.kurzAlt?day.kurzAlt:day.briefAlt); }
    else paras=(k&&day.kurz)?day.kurz:day.brief;
    if(state.nope&&state.nope[i-1]&&day.ohne){ paras=paras.slice(); paras[1]=day.ohne; }
    if(day.januarZusatz&&val('bleibt')!=="24"){ paras=paras.slice(); paras.splice(paras.length-2,0,day.januarZusatz); }
    return paras; }
  function spaetStart(){ return startDate().getTime()>new Date(2026,11,1).getTime(); }
  // Späteinsteiger: die Geschichte beginnt nicht bei Tag 1, sondern bei dem Tag, dessen Nummer zum gewählten Datum passt (13.12. -> Tag 13). So bleibt Tag = Datum, und das Finale landet trotzdem am 24.12.
  function tage(){ if(!spaetStart()) return C.tage; const n0=startDate().getDate(); const idx=C.tage.findIndex(d=>d.n===n0); return idx>=0?C.tage.slice(idx):C.tage; }
  function vorabendParas(){ const v=C.vorabend; if(spaetStart()&&v.spaet) return kurz()&&v.spaet.kurz?v.spaet.kurz:v.spaet.brief; if($('#figur').checked && !kurz()) return v.briefFigur; return kurz()&&v.kurz?v.kurz:v.brief; }
  function letterHTML(paras,ps){ return `<div class="letter">${paras.map(p=>fill(p)).filter(x=>x.trim()).map(x=>`<p>${x}</p>`).join("")}</div>`+(ps&&showPS()?`<div class="ps">${fill(ps)}</div>`:""); }
  function zettelHTML(z){ return `<div class="zettel"><span class="who ${z.von}">${z.von.charAt(0).toUpperCase()+z.von.slice(1)}</span><em>„${fill(z.text)}“</em></div>`; }
  function lego(x){ if($('#lego').checked) return x; return x.replace(/Klemmbausteine/g,"Pappe oder Schachteln").replace(/Bausteinen/g,"Schachteln").replace(/Bausteine/g,"Schachteln"); }
  const BAUTEILE=new Set([15,17,19,21]);
  function tafelObj(){ const id=$('#tafel').value; return C.tafel.find(t=>t.id===id)||C.tafel[0]; }
  // Die Handgriffe am Abend: Brief, Streich, Zahlentafel. Jeder Schritt hat eine fette Zeile, die für sich allein reicht.
  const TAFELVERB={steine:"stecken",karten:"aufstellen",kreide:"schreiben",scheiben:"dazulegen",fenster:"dazuschreiben"};
  function schritt(cls,kopf,zeit,inner){ return `<li class="schritt ${cls}"><p class="sk"><b>${kopf}</b>${zeit?` <span class="sz">${zeit}</span>`:""}</p>${inner||""}</li>`; }
  function zahlSchritt(day){ if(day.n===1) return schritt("s-tafel","Zahlentafel: Die 1 steht schon","",`<p>Seit dem Einzugsabend. Ab heute jede Nacht die neue Zahl.</p>`);
    return schritt("s-tafel",`Zahlentafel: die ${day.n} ${TAFELVERB[tafelObj().id]||"wechseln"}`,"1 Min"); }
  function briefSchritt(day,i){ const b=day.basis, mode=state.modes[i]; if(!b) return schritt("s-brief","Brief hinlegen","");
    if(val('aufwand')==="briefe"&&!mode&&day.n) return schritt("s-brief","Brief hinlegen","1 Min · abends",`<p>Die Requisite dieses Tages entfällt, der Brief funktioniert ohne.${BAUTEILE.has(day.n)?" Dieser Tag hat ein Bauteil fürs Finale ("+b.t+"); freiwillig, das Finale geht auch ohne: Dann ist die Chronik allein das Geschenk.":""}</p>`);
    const wenig = mode==="wenig" ? `<p class="m">${PROPFREI.has(day.n)?"Wenig Zeit: Dieser Brief funktioniert auch ganz ohne Vorbereitung.":"Wenig Zeit: Heute nur das Nötigste, kein Extra."}</p>` : "";
    const zeit = /^\d/.test(b.zeit) ? b.zeit : `${b.min} Min · ${b.zeit}`;
    return schritt("s-brief",`Brief hinlegen, dazu: ${b.t}`,zeit,`${wenig}<p>${lego(b.x)}</p><p class="m">Material: ${lego(b.m)}</p>`); }
  function suessHTML(day){ if(!$('#suess').checked) return ""; const x=C.suess.tage[day.n]; if(!x) return "";
    return `<div class="zug"><span class="t">Etwas Süßes <span class="minbadge">dazu</span></span><span>${x}${plural()?" Bei mehreren Kindern pro Kind dasselbe.":""} Steht nicht im Brief.</span></div>`; }
  function basisHTML(day,i){ const b=day.basis; if(!b) return ""; const mode=state.modes[i];
    if(val('aufwand')==="briefe"&&!mode&&day.n){ return `<div class="zug"><span class="t">Nur Brief <span class="minbadge">1 Min · abends</span></span><span>Brief hinlegen, Zahl umstecken, fertig. Die Requisite dieses Tages entfällt, der Brief funktioniert ohne.${BAUTEILE.has(day.n)?" Dieser Tag hat ein Bauteil fürs Finale ("+b.t+"); freiwillig, das Finale geht auch ohne: Dann ist die Chronik allein das Geschenk.":""}</span></div>`; }
    let x=lego(b.x); const pf = PROPFREI.has(day.n);
    let head = `<span class="t">Das braucht der Brief: ${b.t} <span class="minbadge">${b.min} Min · ${b.zeit}</span></span>`;
    if(mode==="wenig") head += pf ? `<span class="m">Wenig Zeit: Dieser Brief funktioniert auch ganz ohne Vorbereitung.</span>` : `<span class="m">Wenig Zeit: Heute nur das Nötigste, kein Extra.</span>`;
    return `<div class="zug">${head}<span>${x}</span><span class="m">Material: ${lego(b.m)}</span></div>`; }
  function extraHTML(day,i){ const e=day.extra; if(!e||!wantsExtra(i)||state.modes[i]) return ""; return `<div class="zug"><span class="t">Wochenend-Zugabe: ${e.t} <span class="minbadge">${e.min} Min · tagsüber</span></span><span>${lego(e.x)}</span><span class="m">Material: ${lego(e.m)}</span></div>`; }
  function haustierHint(day){ if(!$('#haustier').checked) return ""; const h={1:"Haustier: Mehlspur auf einem Tablett oder Regalbrett, nicht auf dem Boden. Hunde lecken Mehl weg.",2:"Haustier: kein Salzteig (giftig für Hunde), keine Kleinteile auf dem Boden.",4:"Haustier: Mehlspur erhöht legen, Feder außer Reichweite.",6:"Haustier: Zapfen außer Reichweite verstecken, keine Nüsse.",7:"Haustier: Socke und Watte sofort in die Kiste, nicht liegen lassen.",8:"Haustier: Socken vor der Tür sind für Hunde eine Einladung. Hinlegen, wenn die Kinder schon wach sind.",10:"Haustier: Essbares erst morgens hinlegen, Kekse nicht vor die Tür.",15:"Haustier: Kleine Bausteine abends in die Kiste.",17:"Haustier: Laterne erhöht stellen, Katzen stoßen sie um. Nur Batterie-Licht.",20:"Haustier: Mimi nicht in Hausschuhe verstecken, die der Hund kennt.",24:"Haustier: Mimis Bett und das Geschenk erhöht, auf einem Regalbrett neben der Tür."}; return h[day.n]?`<p class="tipp"><b>Haustier:</b> ${h[day.n].replace("Haustier: ","")}</p>`:""; }
  // ---- Streich-Vorschläge im Plan ----
  // Pro Tag höchstens ein Vorschlag aus C.streiche. Unter der Woche schnelle (Stufe 1–2, an leichten Tagen bis 3), am Wochenende die aufwändigen.
  // Reihenfolge hängt an den Kindernamen, damit nicht jede Familie denselben Dezember hat. Tag 1 und Tag 24 bleiben frei.
  function streichPlan(){ const pv=C.streichePlan.find(o=>o.v===val('streichPlan'))||C.streichePlan[0]; const max=pv.max, ziel=pv.ziel; const res={}; if(!max||!C.streiche) return res;
    let h=2166136261; for(const ch of ($('#kinder').value||"tomte")) h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0; const rnd=()=>{ h^=h<<13; h>>>=0; h^=h>>>17; h^=h<<5; h>>>=0; return h/4294967296; };
    const tier=$('#haustier').checked, suess=$('#suess').checked; const skip=state.streichSkip||{}, off=state.streichOff||{};
    let pool=C.streiche.filter(x=>x.f<=max&&(!x.suess||suess)&&(!x.ohneTier||!tier)); pool=pool.map(x=>[rnd(),x]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
    const used=new Set(); let folge=null; let letzterMehl=-9;
    // Mehl nie zwei Morgen hintereinander: kein Mehl-Streich an, vor oder nach einem Tag, dessen Requisite Mehl braucht, und nicht zwei Mehl-Streiche dicht beieinander
    const mehlStreich=x=>/Mehl/.test((x.m||"")+(x.x||"")); const mehlTag=k=>{ const d=tage()[k]; return !!(d&&d.basis&&/Mehl/.test((d.basis.m||"")+(d.basis.x||""))); };
    tage().forEach((day,i)=>{ if(folge){ res[i]={x:folge,teil:2}; folge=null; return; }
      if(i===0||day.n===24||state.modes[i]) return; const we=isWE(dateOf(i)); const leicht=!day.basis||day.basis.min<=3;
      const passt=x=>{ if(used.has(x.id)||(x.ab&&day.n<x.ab)) return false; if(mehlStreich(x)&&(mehlTag(i-1)||mehlTag(i)||mehlTag(i+1)||(letzterMehl>=0&&i-letzterMehl<=2))) return false; if(x.zwei) return we&&day.n<23&&!isNaN(i)&&!state.modes[i+1]; if(day.n>=22) return x.s===1&&!x.we; if(we) return true; if(x.we||x.s===4) return false; return x.s<=(leicht?3:2); };
      let cand=pool.filter(passt); if(we){ const gross=cand.filter(x=>x.s===4||x.we); if(gross.length) cand=gross.concat(cand.filter(x=>!(x.s===4||x.we))); }
      const wd=dateOf(i).getDay(); const gr=x=>(x.s===4||x.we)?0:1; const nah=x=>ziel?Math.abs(ziel-x.f):0; /* Liebe/Lustige/Freche: eigene Stufe zuerst, Lücken mit der nächstmilderen füllen; Alle: gemischt */ if(ziel) cand=cand.slice().sort((a,b)=>(we?gr(a)-gr(b):0)||nah(a)-nah(b)); else if(wd===5) cand=cand.slice().sort((a,b)=>b.f-a.f); else if(we) cand=cand.slice().sort((a,b)=>gr(a)-gr(b)||b.f-a.f);
      if(!cand.length) return; const x=cand[(skip[i]||0)%cand.length]; used.add(x.id); if(off[i]) return; if(mehlStreich(x)) letzterMehl=i; res[i]={x,teil:1}; if(x.zwei) folge=x; });
    return res; }
  let _sp=null; function streichFuer(i){ if(!_sp) _sp=streichPlan(); return _sp[i]; }
  function streichMin(x){ return x.zwei?`2 Abende, je ${x.min} Min`:(x.mk?`abends ${x.min} · mit Kind ${x.mk} Min`:`${x.min} Min`); }
  function streichSchritt(i){ if(val('streichPlan')==="aus") return ""; const off=(state.streichOff||{})[i]; const v=streichFuer(i);
    if(off) return schritt("s-streich leise","Streich: heute keiner","",`<p class="links"><button type="button" class="lnk" data-son="${i}">Doch einen zeigen</button></p>`);
    if(!v) return ""; const x=v.x; const tier=$('#haustier').checked;
    if(v.teil===2){ const a2=x.x.indexOf("Abend 2:"); return schritt("s-streich",`Streich, zweiter Abend: ${x.t}`,"",`<p>${a2>=0?x.x.slice(a2+8).trim().replace(/^./,c=>c.toUpperCase()):"Heute Abend der zweite Teil von gestern."}</p>${x.z2?zettelHTML({von:x.von,text:x.z2}):""}`); }
    return schritt("s-streich",`Streich: ${x.t}`,streichMin(x),`<p>${x.x}</p>${x.m&&x.m!=="–"?`<p class="m">Material: ${x.m}</p>`:""}${x.auf?`<p class="m">Aufräumen am Morgen: ${x.auf}</p>`:""}${tier&&x.tier?`<p class="m"><b>Haustier:</b> ${x.tier}</p>`:""}${zettelHTML({von:x.von,text:x.z})}<p class="links"><button type="button" class="lnk" data-snext="${i}">Anderer Streich</button><button type="button" class="lnk" data-soff="${i}">Heute keiner</button></p>`); }

  // ---- Ein Tag = drei Zeilen zum Abhaken. Fett steht, was zu tun ist bzw. was die Kinder morgens finden; Details erst beim Antippen. ----
  const ckOffen=new Set();
  function ckZeile(i,key,art,kopf,zeit,inner,leise,unter){ const id=i+":"+key; const on=!!((state.checks||{})[i]||{})[key];
    const box=leise?`<span class="ck-box ck-leer" aria-hidden="true"></span>`:`<button type="button" class="ck-box" data-ck="${id}" aria-pressed="${on}" aria-label="${art}: erledigt"></button>`;
    const txt=`<span class="ck-art">${art}</span><b>${kopf}</b>${zeit?`<span class="sz">${zeit}</span>`:""}${unter||""}`;
    const body=inner?`<details class="ck-d" data-ckd="${id}" ${ckOffen.has(id)?"open":""}><summary class="ck-t">${txt}</summary><div class="ck-in">${inner}</div></details>`:`<div class="ck-t">${txt}</div>`;
    return `<li class="ck ${on?"an":""} ${leise?"leise":""}" data-k="${key}">${box}${body}</li>`; }
  function ckKeys(i){ if(i===-1) return ["auf","zet","ja"]; const keys=["b","z"]; if(val('streichPlan')!=="aus"&&!(state.streichOff||{})[i]&&streichFuer(i)) keys.push("s"); return keys; }
  function ckSync(i){ const c=(state.checks||{})[i]||{}; const k=i===-1?"v":i; if(ckKeys(i).every(x=>c[x])) state.done[k]=1; else delete state.done[k]; }
  function briefZeile(day,i,core){ const b=day.basis, mode=state.modes[i];
    if(!b||(val('aufwand')==="briefe"&&!mode&&day.n)) return ckZeile(i,"b","Brief","Brief hinlegen","1 Min",core);
    const wenig = mode==="wenig" ? `<p class="m">${PROPFREI.has(day.n)?"Wenig Zeit: Der Brief geht auch ohne Vorbereitung.":"Wenig Zeit: Heute nur das Nötigste."}</p>` : "";
    return ckZeile(i,"b","Brief",`Brief + ${b.t}`,`${b.min} Min`,`${wenig}<p>${lego(b.x)}</p><p class="m">Material: ${lego(b.m)}</p>${core}`); }
  function zahlZeile(day,i){ if(i===0) return ckZeile(i,"z","Zahlentafel",`Die ${day.n} steht schon`,""); return ckZeile(i,"z","Zahlentafel",`Die ${day.n} ${TAFELVERB[tafelObj().id]||"wechseln"}`,"1 Min"); }
  function streichZeile(i){ if(val('streichPlan')==="aus") return ""; const off=(state.streichOff||{})[i]; const v=streichFuer(i);
    if(off) return ckZeile(i,"s","Streich","Heute keiner","",`<p class="links"><button type="button" class="lnk" data-son="${i}">Doch einen</button></p>`,true);
    if(!v) return ""; const x=v.x; const tier=$('#haustier').checked;
    const info=[x.m&&x.m!=="–"?`Material: ${x.m}`:"", x.auf?`Aufräumen: ${x.auf}`:""].filter(Boolean).join(" · ");
    const zet=t=>t?zettelHTML({von:x.von,text:t}):"";
    if(v.teil===2){ const a2=x.x.indexOf("Abend 2:"); return ckZeile(i,"s","Streich, Teil 2",x.mo,"",`<p>${a2>=0?x.x.slice(a2+8).trim().replace(/^./,c=>c.toUpperCase()):"Heute Abend der zweite Teil von gestern."}</p>${zet(x.z2)}`); }
    const kick="Streich"+(x.wann?" · "+x.wann:""); const tierZeile=tier&&x.tier?`<p class="m">Haustier: ${x.tier}</p>`:"";
    return ckZeile(i,"s",kick,x.mo,streichMin(x),`<p>${x.x}</p>${info?`<p class="m">${info}</p>`:""}${zet(x.z)}${tierZeile}<p class="links"><button type="button" class="lnk" data-snext="${i}">Anderer Streich</button><button type="button" class="lnk" data-soff="${i}">Heute keiner</button></p>`); }
  function doneBtn(i){ return `<button type="button" class="done-btn" data-done="${i}" aria-pressed="${!!state.done[i]}">${state.done[i]?"Vorbereitet ✓":"Als vorbereitet markieren"}</button>`; }
  function answerHTML(i,label){ return `<div class="antwort"><label for="a${i}">${label}</label><textarea id="a${i}" data-ans="${i}" placeholder="Für die Chronik am Ende: was die Kinder geantwortet, gemalt oder gesagt haben">${state.answers[i]||""}</textarea></div>`; }
  // Ein Tag in drei Ebenen: steps = die Handgriffe am Abend, core = der Brieftext, more = alles Optionale.
  // Reihenfolge Brief, Zahlentafel, Streich: erst die Tür (zwei kurze Schritte), dann der Streich. So stehen am Handy alle drei Zeilen im ersten Blick.
  function dayParts(day,i){ let steps="", core="", more=""; const labels=[]; const mode=state.modes[i];
    let brief=""; if(day.brief) brief+=letterHTML(briefParas(day,i),day.ps);
    if(day.zettelDoppel) brief+=day.zettelDoppel.map(zettelHTML).join(""); else if(day.zettel) brief+=zettelHTML(day.zettel);
    if(mode==="reise"){ core+=brief; const r=C.notfall.find(n=>n.id==="reise"); core+=`<div class="zug"><span class="t">Ihr seid unterwegs. Tomte reist mit.</span><span>Diesen Brief am Abend vor der Abfahrt legen. Unterwegs reicht eine kleine Spur pro Abend. Dieser Tag entfällt sonst.</span></div>`+letterHTML(kurz()&&r.kurz?r.kurz:r.brief); }
    else { const vor=new Date(dateOf(i)); vor.setDate(vor.getDate()-1); steps=`<p class="ck-kopf">Am Abend davor · ${fmt(vor)}</p><ol class="cks">${briefZeile(day,i,brief)}${zahlZeile(day,i)}${streichZeile(i)}</ol>`; if(day.extra){ const e=day.extra, on=wantsExtra(i); more+=`<div class="zug"><span class="t">Wochenend-Zugabe: ${e.t} <span class="minbadge">${e.min} Min · tagsüber</span></span><span>${lego(e.x)}</span><span class="m">Material: ${lego(e.m)}</span><span><button type="button" class="btn btn-ghost btn-mini" data-i="${i}" data-l="${on?"basis":"we"}" data-zug>${on?"Im Elternplan ✓":"In den Elternplan übernehmen"}</button></span></div>`; labels.push("Zugabe"); } }
    const nxt=tage()[i+1]; if(nxt&&nxt.ohne){ more+=`<p class="tipp"><b>Keine Lust gehabt?</b> Nicht gemacht heißt: nichts passiert, Tomte erwähnt es nicht. <button type="button" class="btn btn-ghost btn-mini" data-nope="${i}">${state.nope&&state.nope[i]?"Morgen-Brief ohne Dank ✓":"Morgen-Brief ohne Dank"}</button></p>`; }
    const su=suessHTML(day); if(su){ more+=su; labels.push("Süßes"); }
    if($('#klein').checked&&C.klein[day.n]){ more+=`<div class="zug"><span class="t">Kleinigkeit <span class="minbadge">Türchen ${day.n}</span></span><span>${lego(C.klein[day.n])}${plural()?" Bei mehreren Kindern: pro Kind eins.":""} Ohne Begründung hinlegen, Tomte erwähnt sie nicht.</span></div>`; labels.push("Kleinigkeit"); }
    more+=`<p class="tipp"><b>Für euch:</b> ${day.tipp}</p>`+haustierHint(day); labels.push("Tipps");
    return {steps:steps, core:core, more:more, labels:labels}; }
  function dayBody(day,i){ const p=dayParts(day,i); return p.steps+p.core+p.more; }

  function januarList(){ const b=val('bleibt'); if(b==="24") return []; return C.januar.filter(j=>b==="31"||j.datum<="01-06"); }
  function janDate(j){ const y=startDate().getFullYear()+1; const [m,d]=j.datum.split("-"); return new Date(y,+m-1,+d); }
  function januarHTML(){ const L=januarList(); if(!L.length) return ""; let h=`<div class="kap"><h3>Nachspiel · Januar, Tomte ist müde</h3></div>`;
    L.forEach((j,k)=>{ const key="j"+k; let paras=(kurz()&&j.kurz?j.kurz:j.brief).slice(); if(j.briefEnde&&val('bleibt')==="6") paras.push(j.briefEnde); h+=`<div class="day ${state.done[key]?"done":""}"><div class="day-head"><span class="num">☾</span><h4>${j.titel}</h4><span class="date">${fmt(janDate(j))} · von ${j.von==="rubi"?"Rubi":"Tomte"}</span></div>${letterHTML(paras)}<div class="zug"><span class="t">${j.basis.t} <span class="minbadge">${j.basis.min} Min · ${j.basis.zeit}</span></span><span>${j.basis.x}</span><span class="m">Material: ${j.basis.m}</span></div><p class="tipp"><b>Für euch:</b> ${j.tipp}</p>${doneBtn(key)}</div>`; });
    return h; }

  // ---- Geschichte und Medien ----
  function buildGeschichte(){
    var G=C.geschichte; if(!G) return;
    $('#gTitel').textContent=G.titel; $('#gUnter').textContent=G.unter;
    $('#gKapitel').innerHTML=G.kapitel.map(function(k){
      return '<details class="kap-item"><summary><span class="num">'+k.n+'</span><span>'+k.t+'</span><span class="wann">'+k.wann+'</span></summary>'+
             '<div class="kap-text">'+k.text.map(function(t){return '<p>'+t+'</p>';}).join("")+'</div></details>';
    }).join("");
    $('#gEltern').innerHTML='<b>Für euch:</b> '+G.eltern;
    $('#gPrint').onclick=function(){
      var cells=C.geschichte.kapitel.map(function(k){
        return '<div class="sheet"><p class="eyebrow">Kapitel '+k.n+' · vorlesen '+k.wann+'</p><h3 class="pt">'+k.t+'</h3>'+
               k.text.map(function(t){return '<p class="gp">'+t+'</p>';}).join("")+'</div>';
      }).join("");
      openPV(C.geschichte.titel,'<style>.gp{font-size:12pt;line-height:1.75;margin:0 0 9pt;max-width:38em}</style>'+cells,
        "Sieben Seiten. Am Abend vor dem Einzug vorlesen, oder eines pro Tag in der ersten Woche.");
    };
  }
  const MED=(C.medien||[]).filter(function(m){return m.status!=="fertig";});
  function buildMedien(){
    if(!C.medien||!$('#medienGrid')) return;
    $('#medienGrid').innerHTML=MED.map(function(m,i){
      var fertig=m.status==="fertig";
      return '<div class="med"><span class="typ">'+m.typ+'</span><h4>'+m.t+'</h4><p>'+m.x+'</p>'+
        '<p class="wann">'+m.wann+'</p>'+
        '<div class="acts">'+
          (fertig?'<a class="btn btn-ghost" href="'+m.datei+'" target="_blank" rel="noopener">Öffnen</a>'
                 :'<button type="button" class="btn btn-ghost" data-skript="'+i+'">Text zeigen</button>')+
        '</div><div id="sk'+i+'"></div></div>';
    }).join("");
    $('#medienGrid').querySelectorAll('[data-skript]').forEach(function(b){
      b.onclick=function(){
        var i=+b.dataset.skript, box=$('#sk'+i), m=MED[i];
        if(box.innerHTML){ box.innerHTML=""; b.textContent="Text zeigen"; return; }
        box.innerHTML='<div class="skript">'+m.skript.join("\n")+'</div><p class="tipp" style="margin-top:9px"><b>Für euch:</b> '+m.eltern+'</p>';
        b.textContent="Text verbergen";
      };
    });
  }

  // ---- Render ----
  function heuteHTML(){ const ti=todayIndex(); const L=tage().length; const vAb=spaetStart()?-1:-2; // ti = Index des Briefs, der heute Morgen lag; heute Abend bereiten wir ti+1 vor
    if(ti < -2){ const n=-ti-1; return `<div class="heute"><p class="eyebrow">Heute</p><h3>Noch ${n} ${n===1?"Tag":"Tage"} bis zum Einzug</h3><p>Bis dahin: Tür und Briefkasten besorgen oder basteln, Mehl, Backpapier und ein LED-Teelicht mit verschraubtem Batteriefach bereitlegen, Druckpaket drucken, Tomte-Kiste anlegen.</p></div>`; }
    if(ti > L-1) return "";
    const prep = ti+1; // -1 = Vorabend vorbereiten (am Abend davor)
    let inner="";
    if(prep===-1){ const v=C.vorabend; inner=`<p class="eyebrow">Heute Abend vorbereiten · Vorabend, ${fmt(dateOf(vAb))}</p><h3>${v.titel} <span class="minbadge">${v.basis.min} Min</span></h3><p><button type="button" class="btn btn-primary btn-mini" data-openheute="-1">Im Kalender öffnen</button> ${doneBtn("v")}</p>`; }
    else if(prep<=L-1){ const day=tage()[prep]; inner=`<p class="eyebrow">Heute Abend vorbereiten · Brief für morgen früh, ${fmt(dateOf(prep))}</p><h3>Tag ${day.n} · ${fill(day.titel)} <span class="minbadge">${eveningMin(prep)} Min</span></h3><p><button type="button" class="btn btn-primary btn-mini" data-openheute="${prep}">Im Kalender öffnen</button> ${doneBtn(prep)}</p>`; }
    else { inner=`<p class="eyebrow">Heute</p><h3>Der letzte Brief lag heute Morgen da.</h3><p>Mimi schläft vor der Tür. Am 6. Januar zieht sie ins Winterquartier.</p>`; }
    const lag = ti>=0 ? `<p class="help">Heute Morgen lag: Tag ${tage()[ti].n} · ${fill(tage()[ti].titel)}</p>` : (ti===-1?`<p class="help">Heute Morgen lag: der Zettel von ${spaetStart()?"Tomte":"Rubi"}.</p>`:"");
    return `<div class="heute">${inner}${lag}</div>`; }

  function render(){ buildNotfall(); const out=$("#out"); out.dataset.built="1"; _sp=null; 
    const kapNames={1:"Kapitel 1 · Einzug",2:"Kapitel 2 · Hilfe, die schiefgeht",3:"Kapitel 3 · Tomtes Geheimnis",4:"Kapitel 4 · Abschied"};
    let html=`<div class="out-head"><div><p class="eyebrow">Euer Plan</p><h3>24 Tage für ${names()}</h3></div><div class="actions"><button class="btn btn-primary" id="pBriefe">Briefe drucken</button><button class="btn btn-ghost" id="pPlan">Elternplan</button><a class="btn btn-ghost" id="pDruck" href="druckpaket/tomtini-druckpaket.pdf" download>Druckpaket</a><button class="btn btn-ghost" id="pChronik">Chronik</button><button class="btn btn-ghost" id="pLink">Plan-Link</button></div></div>`;
    { const sd=startDate(), T=tage(), letzter=dateOf(T.length-1);
      if(spaetStart()) html+=`<p class="tipp spaet"><b>Einzug am ${fmt(sd)}:</b> Tomte steigt direkt bei Tag ${T[0].n} ein, die Tage davor fallen weg. Zahlentafel und Kalender zeigen den echten Tag, das Finale bleibt am 24. Dezember.</p>`;
      else if(!(sd.getMonth()===11&&sd.getDate()===1)) html+=`<p class="tipp spaet"><b>Einzug am ${fmt(sd)}:</b> Der letzte Brief liegt am ${fmt(letzter)}. Die Zahlentafel zählt dann Tomtes Tage bei euch, nicht das Datum. Für das Finale an Heiligabend den Einzug auf den 1. Dezember stellen.</p>`; }
    if(todayIndex()< -2) html+=heuteHTML();
    html+=kalHTML();
    html+=januarHTML();
    out.innerHTML=html;
    bindKal(out);
    bindDay(out);
    $('#pBriefe').onclick=()=>printBriefe(); $('#pPlan').onclick=()=>printPlan(); $('#pChronik').onclick=()=>printChronik();
    $('#pLink').onclick=()=>{ const l=planLink(); showLink(l); if(navigator.clipboard) navigator.clipboard.writeText(l).then(()=>toast("Plan-Link kopiert")).catch(()=>{}); };
    showDetail(false);
    save(); }

  // ---- Kalender-Raster: A = klappt unter der Reihe auf, B = eigenes Fenster ----
  let openDay=null, openInit=false, prevSig=null;
  const kalView="a"; try{ localStorage.removeItem("tomtini-ansicht"); }catch(e){}
  function vorabendHTML(){ const v=C.vorabend; const spaet=spaetStart(); const n0=spaet?tage()[0].n:1;
    const einzugKopf=`Tür und Zahlentafel mit der ${n0}`;
    const einzugText=spaet?lego(v.ja.x).replace(/mit der 1\b/,"mit der "+n0):lego(v.ja.x);
    const steps=`<p class="ck-kopf">${spaet?"Am Abend vor dem ersten Brief":"Zwei Abende vor dem ersten Brief"}</p><ol class="cks">${ckZeile(-1,"auf","Aufbau","Briefkasten an die Fußleiste","5 Min",`<p>Davor mit einer Gabel drei Vogelspuren in einen Teelöffel Mehl auf Backpapier drücken. Mehr nicht.</p><p class="m">Material: Briefkasten, Mehl, Backpapier, Gabel</p>`)}${ckZeile(-1,"zet","Zettel",spaet?"Tomtes Zettel davorlegen":"Rubis Zettel davorlegen","1 Min",letterHTML(vorabendParas()))}${ckZeile(-1,"ja","Einzug",einzugKopf,`${v.ja.min} Min`,`<p>${einzugText}</p><p class="m">Material: ${lego(v.ja.m)}</p>`)}</ol>`; const core="";
    const more=`${wantsExtra(-1)||val('aufwand')==="we"?`<div class="zug"><span class="t">Wochenend-Zugabe: ${v.extra.t} <span class="minbadge">${v.extra.min} Min · tagsüber</span></span><span>${v.extra.x}</span><span class="m">Material: ${v.extra.m}</span></div>`:""}<p class="tipp"><b>Vorher vorlesen:</b> „Wie Tomte zu euch kam“, Kapitel 1, 2, 3 und 6 (<a href="#geschichte">hier</a>). Danach weiß das Kind, wer da einzieht und warum ihn niemand sehen darf.</p><p class="tipp"><b>Für euch:</b> ${v.tipp}</p>`;
    return {steps:steps, core:core, more:more, labels:["Vorlesen","Tipps"]}; }
  function eveningMin(i){ if(i<0) return C.vorabend.basis.min; const day=tage()[i], mode=state.modes[i];
    if(mode==="reise") return 2; if(val('aufwand')==="briefe"&&!mode) return 1;
    let m=1+(day.basis&&mode!=="wenig"?(+day.basis.min||0):0); if(mode==="wenig"&&day.basis&&!PROPFREI.has(day.n)) m+=Math.min(+day.basis.min||0,3);
    const s=val('streichPlan')!=="aus"&&!(state.streichOff||{})[i]&&streichFuer(i); if(s&&s.teil!==2) m+=(+s.x.min||0); return m; }
  function kalHTML(){ const kapNames={1:"Einzug",2:"Hilfe, die schiefgeht",3:"Tomtes Geheimnis",4:"Abschied"}; const ti=todayIndex();
    if(!openInit){ openInit=true; const p=ti+1; if(p>=-1&&p<=23) openDay=p; }
    let h=`<div class="kal-kopf"><h3>Die 24 Tage</h3></div>`;
    h+=`<p class="kal-legende"><span><i class="mk-min">7 Min</i> am Abend</span><span><i class="mk">●</i> Streich geplant <i class="mk">○</i> zweiter Abend</span></p>`;
    h+=`<div class="kal" id="kal">`;
    const vd=dateOf(spaetStart()?-1:-2);
    h+=`<button type="button" class="kal-vor ${state.done.v?"done":""} ${ti>=0?"vorbei":""} ${openDay===-1?"offen":""}" data-open="-1" aria-expanded="${openDay===-1}"><span class="kn">0</span><span class="kt">Vorabend · ${C.vorabend.titel}</span><span class="kd">${fmt(vd)} · Zettel von ${spaetStart()?"Tomte":"Rubi"}${state.done.v?" · ✓":""}</span></button>`;
    const newSig={};
    tage().forEach((day,i)=>{ const d=dateOf(i), mode=state.modes[i]; const s=val('streichPlan')!=="aus"&&!(state.streichOff||{})[i]&&streichFuer(i); const k=$('#klein').checked&&C.klein[day.n]; const sig=s?s.x.id+":"+s.teil:""; const neu=prevSig!==null&&prevSig[i]!==sig; newSig[i]=sig;
      const cls=["kal-tag", state.done[i]?"done":"", i<ti?"vorbei":"", i===ti?"heute":"", mode?"m-"+mode:"", openDay===i?"offen":"", neu?"neu":"", i===0||tage()[i-1]&&tage()[i-1].kap!==day.kap?"kap-start":""].join(" ");
      h+=`<button type="button" class="${cls}" data-open="${i}" aria-expanded="${openDay===i}" title="Tag ${day.n} · ${fill(day.titel).replace(/"/g,"&quot;")} · Kapitel ${day.kap}: ${kapNames[day.kap]}"><span class="kn">${day.n}</span><span class="kd">${WD[d.getDay()]}</span><span class="km"><i class="mk-min">${eveningMin(i)} Min</i>${s?`<i class="mk mk-f" aria-label="Streich${s.teil===2?", zweiter Abend":""}">${s.teil===2?"○":"●"}</i>`:""}${state.done[i]?'<span class="sr">vorbereitet</span>':""}</span>${mode==="reise"?'<span class="kx">unterwegs</span>':mode==="wenig"?'<span class="kx">wenig Zeit</span>':""}</button>`; });
    h+=`</div>`; prevSig=newSig; return h; }
  function detailHTML(i){ const isV=i===-1; const day=isV?null:tage()[i]; const p=isV?vorabendHTML():dayParts(day,i); const mode=isV?null:state.modes[i];
    const titel=isV?C.vorabend.titel:fill(day.titel); const d=isV?dateOf(spaetStart()?-1:-2):dateOf(i);
    let head=`<div class="kd-kopf"><span class="num">${isV?0:day.n}</span><div><h4>${titel}</h4><p class="date">${isV?"Vorabend · "+fmt(d):"Die Kinder finden es am "+fmt(d)}${mode==="wenig"?" · wenig Zeit":mode==="reise"?" · unterwegs":""}</p></div><button type="button" class="kd-zu" data-close aria-label="Schließen">×</button></div>`;
    const umschalter=isV?"":`<div class="zug"><span class="t">Dieser Tag</span><span class="mode tmode" role="group" aria-label="Dieser Tag">${[["","Normal"],["wenig","Wenig Zeit"],["reise","Unterwegs"]].map(([v,t])=>`<button type="button" data-tmode="${v}" data-ti="${i}" aria-pressed="${(mode||"")===v}">${t}</button>`).join("")}</span></div>`;
    if(false){ const on=wantsExtra(i); head+=`<span class="mode"><button type="button" data-i="${i}" data-l="basis" aria-pressed="${!on}">Nötiges</button><button type="button" data-i="${i}" data-l="we" aria-pressed="${on}">+ Zugabe</button></span>`; }
    const mehr=isV?p.labels:["Wenig Zeit, Unterwegs"].concat(p.labels,["Chronik"]);
    const body=(p.steps||"")+p.core+(mode==="reise"?doneBtn(i):"")+`<details class="kd-mehr" ${state.mehrOffen?"open":""}><summary>Mehr: ${mehr.join(", ")}</summary><div class="kd-mehr-in">${umschalter}${p.more}${isV?"":answerHTML(i,"Antwort der Kinder (für die Chronik)")}</div></details>`;
    const prev=i>-1?i-1:null, next=i<tage().length-1?i+1:null; const lab=j=>j===-1?"Vorabend":"Tag "+tage()[j].n;
    const nav=`<div class="kd-nav">${prev!==null?`<button type="button" class="btn btn-ghost btn-mini" data-go="${prev}">‹ ${lab(prev)}</button>`:"<span></span>"}${next!==null?`<button type="button" class="btn btn-ghost btn-mini" data-go="${next}">${lab(next)} ›</button>`:"<span></span>"}</div>`;
    return `<div class="day kd ${state.done[isV?"v":i]?"done":""}">${head}${body}${nav}</div>`; }
  function bindDay(root){
    root.querySelectorAll('[data-zug]').forEach(b=>b.onclick=()=>{ state.dayLevel[b.dataset.i]=b.dataset.l; rerender(); });
    root.querySelectorAll('[data-tmode]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.ti, v=b.dataset.tmode; if(v) state.modes[i]=v; else delete state.modes[i]; rerender(); });
    root.querySelectorAll('[data-nope]').forEach(b=>b.onclick=()=>{ state.nope=state.nope||{}; const k=b.dataset.nope; if(state.nope[k]) delete state.nope[k]; else state.nope[k]=1; rerender(); });
    root.querySelectorAll('[data-snext]').forEach(b=>b.onclick=()=>{ const k=b.dataset.snext; state.streichSkip=state.streichSkip||{}; state.streichSkip[k]=(state.streichSkip[k]||0)+1; rerender(); });
    root.querySelectorAll('[data-soff]').forEach(b=>b.onclick=()=>{ state.streichOff=state.streichOff||{}; state.streichOff[b.dataset.soff]=1; rerender(); });
    root.querySelectorAll('[data-son]').forEach(b=>b.onclick=()=>{ delete state.streichOff[b.dataset.son]; rerender(); });
    root.querySelectorAll('[data-ck]').forEach(b=>b.onclick=()=>{ const [a,k]=b.dataset.ck.split(":"); const i=+a; state.checks=state.checks||{}; const c=state.checks[i]=state.checks[i]||{}; if(c[k]) delete c[k]; else c[k]=1; ckSync(i); const fid=b.dataset.ck; rerender(); const nb=document.querySelector(`[data-ck="${fid}"]`); if(nb) nb.focus({preventScroll:true}); });
    root.querySelectorAll('details.ck-d').forEach(d=>d.addEventListener('toggle',()=>{ d.open?ckOffen.add(d.dataset.ckd):ckOffen.delete(d.dataset.ckd); }));
    root.querySelectorAll('[data-done]').forEach(b=>b.onclick=()=>{ const k=b.dataset.done; if(state.done[k]) delete state.done[k]; else state.done[k]=1; rerender(); });
    root.querySelectorAll('textarea[data-ans]').forEach(t=>t.addEventListener('input',()=>{ state.answers[t.dataset.ans]=t.value; save(); }));
    root.querySelectorAll('details.kd-mehr').forEach(dt=>dt.addEventListener('toggle',()=>{ state.mehrOffen=dt.open; }));
    root.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{ const was=openDay; openDay=null; rerender(); focusTile(was); });
    root.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{ openDay=+b.dataset.go; rerender(); if(kalView==="a") scrollToDetail(); else { const s=$('#kalSheet .ks-in'); if(s) s.scrollTop=0; } });
    root.querySelectorAll('.heute [data-openheute]').forEach(b=>b.onclick=()=>{ openDay=+b.dataset.openheute; rerender(); if(kalView==="a") scrollToDetail(); });
  }
  function bindKal(root){
    root.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.open; openDay = (openDay===i && kalView==="a") ? null : i; rerender(); if(openDay!==null&&kalView==="a") scrollToDetail(true); });
  }
  function focusTile(i){ if(i===null) return; const t=document.querySelector('#kal [data-open="'+i+'"]'); if(t) t.focus({preventScroll:true}); }
  function scrollToDetail(soft){ const el=document.querySelector('#kal>.kd'); if(!el) return; const r=el.getBoundingClientRect(); const navH=64;
    // Ziel: Die Schritt-Zeilen (Brief, Zahlentafel, Streich) stehen nach dem Aufklappen ohne Scrollen im Bild.
    const ks=el.querySelectorAll('.ck .ck-t'); const last=ks.length?ks[ks.length-1].getBoundingClientRect():null;
    // Sanft heißt: nicht scrollen, wenn der Tag schon gut im Bild steht und alle Schritt-Zeilen sichtbar sind.
    if(soft && r.top>navH && r.top<window.innerHeight*0.55 && (!last||last.bottom<=window.innerHeight)) return;
    // Über dem Tag bleiben 90 px von der Kachelreihe stehen; auf kleinen Bildschirmen weniger, wenn sonst eine Schritt-Zeile abgeschnitten wäre.
    let luft=90; if(last){ const fehlt=(last.bottom-r.top)+navH+luft+12-window.innerHeight; if(fehlt>0) luft=Math.max(8,luft-fehlt); }
    window.scrollTo({top:window.scrollY+r.top-navH-luft,behavior:"smooth"}); }
  function placeInline(){ const kal=$('#kal'); if(!kal) return; const old=kal.querySelector(':scope>.kd'); if(old) old.remove(); if(openDay===null||kalView!=="a") return;
    const tmp=document.createElement('div'); tmp.innerHTML=detailHTML(openDay); const panel=tmp.firstElementChild;
    if(openDay===-1){ kal.querySelector('.kal-vor').after(panel); }
    else { const tiles=[...kal.querySelectorAll('.kal-tag')]; const cols=getComputedStyle(kal).gridTemplateColumns.split(' ').filter(Boolean).length||6; const end=Math.min(tiles.length-1, Math.floor(openDay/cols)*cols+cols-1); tiles[end].after(panel);
      panel.style.setProperty('--pfeil', ((openDay%cols)+.5)/cols*100+'%'); }
    bindDay(panel); }
  function sheetEl(){ let s=$('#kalSheet'); if(s) return s; s=document.createElement('div'); s.id="kalSheet"; s.className="kal-sheet"; s.setAttribute('role','dialog'); s.setAttribute('aria-modal','true'); s.setAttribute('aria-label','Tag im Plan');
    s.innerHTML='<div class="ks-hinter" data-ksclose></div><div class="ks-box"><div class="ks-griff" aria-hidden="true"></div><div class="ks-in"></div></div>'; document.body.appendChild(s);
    s.querySelector('[data-ksclose]').onclick=()=>{ const was=openDay; openDay=null; rerender(); focusTile(was); };
    return s; }
  function showDetail(){ placeInline(); const s=$('#kalSheet');
    if(kalView!=="b"||openDay===null){ if(s&&s.classList.contains('open')){ s.classList.remove('open'); document.documentElement.classList.remove('ks-lock'); } return; }
    const sh=sheetEl(); const inn=sh.querySelector('.ks-in'); const keep=sh.classList.contains('open')?inn.scrollTop:0; inn.innerHTML=detailHTML(openDay); bindDay(inn); inn.scrollTop=keep;
    if(!sh.classList.contains('open')){ sh.classList.add('open'); document.documentElement.classList.add('ks-lock'); const z=inn.querySelector('[data-close]'); if(z) z.focus({preventScroll:true}); } }
  document.addEventListener('keydown',e=>{ if(e.key==="Escape"&&openDay!==null&&$('#out').dataset.built&&!document.querySelector('.overlay.open')){ const was=openDay; openDay=null; rerender(); focusTile(was); } });
  let _rz; window.addEventListener('resize',()=>{ clearTimeout(_rz); _rz=setTimeout(()=>{ if(kalView==="a"&&openDay!==null) placeInline(); },120); });

  function showLink(l){ $('#linkField').value=l; $('#linkDlg').classList.add('open'); $('#linkField').focus(); $('#linkField').select(); }
  function rerender(){ buildNotfall(); buildStreiche(); if($('#out').dataset.built) render(); else save(); }
  $('#form').addEventListener('submit',e=>{ e.preventDefault(); render(); $('#out').scrollIntoView({behavior:"smooth",block:"start"}); });
  document.querySelectorAll('input[name=streichPlan],input[name=aufwand],input[name=alter],input[name=bleibt],input[name=elternChip],#nikolaus,#lego,#figur,#haustier,#klein,#suess,#tafel').forEach(el=>el.addEventListener('change',()=>{ if(el.name==="elternChip") $('#eltern').value=""; rerender(); }));
  ['kinder','eltern','ritual','essen'].forEach(id=>$('#'+id).addEventListener('input',()=>{ if(id==="eltern"&&$('#eltern').value) document.querySelectorAll('input[name=elternChip]').forEach(r=>r.checked=false); rerender(); }));
  $('#start').addEventListener('change',()=>{ buildCal(); rerender(); });

  // ---- Notfall ----
  function buildTafel(){ const sel=$('#tafel'); if(sel.options.length) return;
    sel.innerHTML=C.tafel.map(t=>`<option value="${t.id}">${t.t}</option>`).join("");
    const upd=()=>{ const t=tafelObj(); $('#tafelHelp').innerHTML=t.x+' <span class="wer">'+t.wer+'</span>'; };
    sel.onchange=()=>{ upd(); rerender(); }; upd(); }
  function buildNotfall(){ const grid=$('#notfallGrid'); grid.innerHTML="";
    const mk=(id,list,art)=>{ const g=$(id); g.innerHTML=""; list.forEach(n=>{ if(n.id==="streit"&&!plural()) return; const b=document.createElement('button'); b.innerHTML=`<span>${n.titel}</span><small>Brief von ${vonName(n.von)}</small>`; b.onclick=()=>openNotfall(n,null,art); g.appendChild(b); }); };
    mk('#tagGrid',C.tagsueber,'tag'); mk('#hilfeGrid',C.hilfe,'hilfe');
  C.notfall.forEach(n=>{ if(n.id==="geschwister"&&!plural()) return; const b=document.createElement('button'); b.innerHTML=`<span>${n.titel}</span><small>Brief von ${vonName(n.von)}</small>`; b.onclick=()=>openNotfall(n,null,'nacht'); grid.appendChild(b); }); } buildTafel(); buildNotfall(); buildGeschichte(); buildMedien();
  const stOffen=new Set(), streichOffen=new Set();
  function buildStreiche(){ const grid=$('#streichGrid'), ft=$('#streichFrech'); if(!grid||!C.streiche) return;
    $('#streichZahl').textContent=C.streiche.length; const tier=$('#haustier').checked;
    const planV=val('streichPlan')||"lieb"; const ziel=(C.streichePlan.find(o=>o.v===planV)||{ziel:1}).ziel;
    const pass=x=>!ziel||x.f===ziel;
    // Ein Schalter für beides: dieselben vier Werte wie im Generator, synchron
    ft.innerHTML=C.streichePlan.map(o=>`<label><input type="radio" name="streichFrechSync" value="${o.v}" ${o.v===planV?"checked":""}><span>${o.t.charAt(0).toUpperCase()+o.t.slice(1)}</span></label>`).join("");
    ft.querySelectorAll('input').forEach(r=>{ r.onchange=()=>{ setRadio('streichPlan',r.value); C.streicheStufen.forEach(st=>stOffen.add(st.s)); rerender(); }; }); const rs=$('#streichReset'); if(rs){ rs.hidden=(planV==="lieb"&&!stOffen.size); rs.onclick=()=>{ setRadio('streichPlan','lieb'); stOffen.clear(); streichOffen.clear(); rerender(); const f=document.querySelector('#streichFrech input:checked'); if(f) f.focus({preventScroll:true}); }; }
    const fname=f=>C.streicheFrech.find(o=>o.f===f).t;
    const badge=(x,st)=>[x.zwei?`2 Abende, je ${x.min} Min`:(x.mk?`abends ${x.min} · mit Kind ${x.mk} Min`:`${x.min} Min`), x.we&&st.s<4?"Wochenende":"", x.ab?`ab Tag ${x.ab}`:""].filter(Boolean).join(" · ");
    const sichtbar=C.streiche.filter(pass).length, alle=C.streiche.length, wahl=(C.streichePlan.find(o=>o.v===planV)||{t:""}).t;
    const hinweis=`<p class="st-zahl">${ziel?`${sichtbar} von ${alle} Streichen, Auswahl „${wahl.charAt(0).toUpperCase()+wahl.slice(1)}“`:`Alle ${alle} Streiche`}</p>`;
    grid.innerHTML=hinweis+C.streicheStufen.map(st=>{ const list=C.streiche.filter(x=>x.s===st.s&&pass(x)).sort((a,b)=>(a.min+(a.mk||0))-(b.min+(b.mk||0))||a.f-b.f); const leer=!list.length;
      return `<details class="st-stufe ${leer?"leer":""}" data-s="${st.s}" ${!leer&&stOffen.has(st.s)?"open":""}><summary><span class="st-n">${st.s}</span><span class="st-t">${st.kurz}<small>${st.t}</small></span><span class="st-z">${leer?"keine":list.length+" "+(list.length===1?"Streich":"Streiche")}</span></summary><div class="streich-grid">${list.map(x=>`<details class="streich" data-id="${x.id}" ${streichOffen.has(x.id)?"open":""}><summary><h4><span>${x.t}</span></h4><p class="mo">Morgens: ${x.mo}</p><p class="marken"><span class="minbadge">${badge(x,st)}</span><span class="frech f${x.f}">${fname(x.f)}</span></p></summary><div class="streich-in"><p class="tun">${x.x}</p>${x.m&&x.m!=="–"?`<p class="m">Material: ${x.m}</p>`:""}${x.auf?`<p class="m">Aufräumen am Morgen: ${x.auf}</p>`:""}${zettelHTML({von:x.von,text:x.z})}${x.z2?zettelHTML({von:x.von,text:x.z2}):""}${tier&&x.tier?`<p class="m">Haustier: ${x.tier}</p>`:""}</div></details>`).join("")}</div></details>`; }).join("");
    grid.querySelectorAll('details.st-stufe').forEach(d=>{ const sm=d.querySelector(':scope>summary'); if(d.classList.contains('leer')){ sm.setAttribute('aria-disabled','true'); sm.onclick=e=>e.preventDefault(); return; } d.addEventListener('toggle',()=>{ const k=+d.dataset.s; d.open?stOffen.add(k):stOffen.delete(k); const rs=$('#streichReset'); if(rs) rs.hidden=((val('streichPlan')||'lieb')==='lieb'&&!stOffen.size); }); });
    grid.querySelectorAll('details.streich').forEach(d=>d.addEventListener('toggle',()=>{ d.open?streichOffen.add(d.dataset.id):streichOffen.delete(d.dataset.id); }));
  }
  buildStreiche();
  function nfParas(n){ return kurz()&&n.kurz?n.kurz:n.brief; }
  /* Notfall, Tagsüber und Tomte erzählt öffnen sich wie ein Kalendertag: wenige Zeilen zum Abhaken, der Brief darin */
  function openNotfall(n,who,art){ art=art||'nacht'; const all=allNames(); if(n.einzeln&&all.length>1&&!who){ who=all[0]; } onlyName=who||null;
    $('#ovTitle').textContent=n.titel;
    let sel=""; if(n.einzeln&&all.length>1){ sel=`<p class="tipp" style="margin:0 0 12px"><b>An:</b> ${all.map(x=>`<button type="button" class="btn btn-ghost btn-mini" data-who="${x.replace(/"/g,'')}" aria-pressed="${x===who}">${x}</button>`).join(" ")}</p>`; }
    const brief=`<div class="letter">${nfParas(n).map(p=>`<p>${fill(p)}</p>`).join("")}</div>`;
    const kopf={nacht:"Heute Abend",tag:"Heute Nachmittag",hilfe:"Wenn es passt"}[art];
    const hin={nacht:"An die Tür legen, bevor die Kinder aufwachen",tag:"Am Nachmittag an die Tür legen",hilfe:"An die Tür legen, wenn das Kind schläft"}[art];
    const Z=[]; const N=900;
    if(n.elternskript) Z.push(ckZeile(N,"vor","Zuerst","Ohne Tomte reden","",`<p>${n.elternskript}</p>`));
    Z.push(ckZeile(N,"b","Brief","Drucken oder abschreiben","1 Min",sel+brief));
    if(n.auszug) Z.push(ckZeile(N,"a","Zettel","Auszugs-Zettel, nur wenn das Kind es möchte","",`<p>${fill(n.auszug.text)}</p>`));
    Z.push(ckZeile(N,"h","Hinlegen",hin,""));
    if(n.morgen) Z.push(ckZeile(N,"m","Morgens","Das sagen, ohne Brief","",`<p>${n.morgen}</p>`));
    $('#ovLetter').classList.remove('letter');
    $('#ovLetter').innerHTML=`<p class="ck-kopf">${kopf}</p><ol class="cks">${Z.join("")}</ol>`;
    $('#ovTipp').innerHTML=`<b>Für euch:</b> ${n.tipp}`;
    const bd=$('#ovLetter').querySelector('[data-ckd="900:b"]'); if(bd) bd.open=true;
    $('#ovLetter').querySelectorAll('[data-ck]').forEach(b=>b.onclick=()=>{ const on=b.getAttribute('aria-pressed')!=='true'; b.setAttribute('aria-pressed',on); b.closest('li').classList.toggle('an',on); });
    $('#ovLetter').querySelectorAll('[data-who]').forEach(b=>b.onclick=()=>openNotfall(n,b.dataset.who,art));
    $('#ov').classList.add('open'); const dlg=$('#ov .dialog'); if(dlg) dlg.scrollTop=0; $('#ovPrint').onclick=()=>{ $('#ov').classList.remove('open'); const paras=nfParas(n); printSingle(n.titel+(who?" · für "+who:""),paras,n.von); onlyName=null; }; }
  $('#ovClose').onclick=()=>{ onlyName=null; $('#ov').classList.remove('open'); };
  $('#ov').addEventListener('click',e=>{ if(e.target.id==="ov"){ onlyName=null; $('#ov').classList.remove('open'); } });

  // ---- Druck ----
  let pvY=0; /* Zurück aus der Druckansicht: wieder an die Stelle, an der man war */
  function openPV(title,pagesHTML){ $('#pvTitle').textContent=title; $('#pvPages').innerHTML=pagesHTML; if(!$('#pv').classList.contains('open')) pvY=window.scrollY; $('#pv').classList.add('open'); window.scrollTo(0,0); }
  $('#pvClose').onclick=()=>{ $('#pv').classList.remove('open'); window.scrollTo(0,pvY); };
  $('#pvPrint').onclick=()=>{ let ok=false; try{ const before=Date.now(); window.print(); ok=(Date.now()-before)>150 || !window.frameElement; }catch(e){ ok=false; } if(!ok){ $('#pvHint').style.display="block"; } };
  function cell(tag,paras,note,small,ps){ return `<div class="cell"><div class="tag"><span>${tag}</span><span>Tomtini</span></div><div class="body ${small?"small":""}">${paras.map(p=>fill(p)).filter(x=>x.trim()).map(x=>`<p>${x}</p>`).join("")}${ps&&showPS()?`<p style="font-size:11pt;margin-top:2mm">${fill(ps)}</p>`:""}</div>${(Array.isArray(note)?note:note?[note]:[]).map(n=>`<div class="note"><b>${vonName(n.von)}</b>„${fill(n.text)}“</div>`).join("")}</div>`; }
  function sheets(cells,cut){ let out=""; for(let i=0;i<cells.length;i+=4){ const chunk=cells.slice(i,i+4); while(chunk.length<4) chunk.push(`<div class="cell empty"></div>`); out+=`<div class="sheet"><div class="cut">${cut}</div><div class="grid4">${chunk.join("")}</div></div>`; } return out; }
  function printBriefe(){ const cells=[]; cells.push(cell("Vorabend · von "+(spaetStart()?"Tomte":"Rubi"),vorabendParas(),null,false));
    tage().forEach((day,i)=>{ const paras=briefParas(day,i); const long=paras.join(" ").length>520;
      if(day.zettelDoppel){ cells.push(cell("Tag "+day.n,paras,null,false)); day.zettelDoppel.forEach(z=>cells.push(cell("Tag "+day.n+" · Zettel von "+vonName(z.von),[z.text],null))); return; }
      cells.push(cell("Tag "+day.n,paras,day.zettelDoppel||day.zettel||null,long,day.ps)); });
    januarList().forEach(j=>{ let ps=(kurz()&&j.kurz?j.kurz:j.brief).slice(); if(j.briefEnde&&val('bleibt')==="6") ps.push(j.briefEnde); cells.push(cell("Januar · "+j.titel,ps,null,false)); });
    const pushN=(tag,n)=>{ const all=allNames(); if(n.einzeln&&all.length>1){ all.forEach(w=>{ onlyName=w; cells.push(cell(tag+" · "+n.titel+" · für "+w,nfParas(n),null,false)); }); onlyName=null; } else cells.push(cell(tag+" · "+n.titel,nfParas(n),null,false)); if(n.auszug){ cells.push(cell(tag+" · Auszugs-Zettel",[n.auszug.text],null)); } };
    if(C.vorabend.nein) cells.push(cell("Vorabend · Rubis Warte-Zettel (bei Nein)",[C.vorabend.nein.text],null));
    C.notfall.forEach(n=>{ if(n.id==="geschwister"&&!plural()) return; pushN("Notfall",n); });
    C.tagsueber.forEach(n=>pushN("Tagsüber",n));
    C.hilfe.forEach(n=>{ if(n.id==="streit"&&!plural()) return; pushN("Tomte erzählt",n); });
    openPV("Briefe von Tomte",sheets(cells,"An den gestrichelten Linien schneiden, vier Briefe pro Blatt. Ohne Datum, damit nichts verrutscht. Notfall-, Tagsüber- und Hilfe-Briefe kommen in die Tomte-Kiste, für den passenden Moment.")); }
  function printSingle(title,paras,von){ openPV(title,sheets([cell(title+" · von "+vonName(von),paras,null,false)],"Notfall-Brief: ausschneiden und hinlegen.")); }
  function printPlan(){ const rows=[]; const v=C.vorabend; const vAb=spaetStart()?-1:-2;
    const row=(d,label,b,e,mode,n)=>{ const mins=(b?b.min:0)+(e?e.min:0); return `<tr><td class="ck"><span></span></td><td class="d">${fmt(d)}</td><td><strong>${label}</strong>${mode?` <em>(${mode==="wenig"?"wenig Zeit":"unterwegs"})</em>`:""}<div class="mat">${b?b.t+" · "+b.zeit:""}${e?" · Zugabe: "+e.t:""}</div></td><td class="mat">${lego((b?b.m:"")+(e?" · "+e.m:""))}</td><td>${mins}</td></tr>`; };
    rows.push(row(dateOf(vAb),"Vorlesen · "+C.geschichte.titel,{t:"Kapitel 1, 2, 3 und 6",x:"Am Abend davor vorlesen: Woher Tomte kommt, warum ihn niemand sehen darf, wie die Tür entsteht. Kapitel 4 und 5 (Mimi und Rubi) kommen an Tag 2 bis 4 dazu, Kapitel 7 an Tag 1.",m:"Ausdruck oder Bildschirm",min:8,zeit:"abends, vor Rubis Zettel"},null,null,0));
    rows.push(row(dateOf(vAb),"Vorabend · "+v.titel,v.basis,(val('aufwand')==="we"?v.extra:null),null,0));
    rows.push(row(dateOf(-1),v.ja.t,v.ja,null,null,0));
    const kl=$('#klein').checked; const sv=streichPlan(); tage().forEach((day,i)=>rows.push(row(dateOf(i),day.n+" · "+fill(day.titel),day.basis,(wantsExtra(i)&&!state.modes[i]?day.extra:null),state.modes[i],day.n)+(kl&&C.klein[day.n]?`<tr><td></td><td></td><td class="mat" colspan="3">Kleinigkeit: ${lego(C.klein[day.n])}</td></tr>`:"")+(sv[i]?`<tr><td></td><td></td><td class="mat" colspan="2">Streich-Vorschlag${sv[i].teil===2?", zweiter Abend":""}: ${sv[i].x.t}${sv[i].teil===1&&sv[i].x.m!=="–"?" · "+sv[i].x.m:""}</td><td class="mat">${sv[i].teil===1?"+"+sv[i].x.min:""}</td></tr>`:"")));
    januarList().forEach(j=>rows.push(row(janDate(j),"Januar · "+j.titel,j.basis,null,null,0)));
    const total=rows.length, mid=Math.max(3,Math.ceil(rows.length/2)); const head=`<h3 class="pt">Elternplan · ${tage().length} Tage mit Tomte</h3><p class="pt-sub">Für ${names()} · Minuten sind ehrlich geschätzt, „abends vorher“ heißt: am Abend vor dem Brief. Vergessen? Notfall-Brief aus der Kiste. Kalender nie verschieben: Tag = Datum.</p>`;
    const table=r=>`<table><thead><tr><th></th><th>Datum</th><th>Brief und Vorbereitung</th><th>Material</th><th>Min</th></tr></thead><tbody>${r.join("")}</tbody></table>`;
    openPV("Elternplan",`<div class="sheet">${head}${table(rows.slice(0,mid))}</div><div class="sheet"><h3 class="pt">Elternplan · Teil 2</h3><p class="pt-sub">Zweite Hälfte. Chronik rechtzeitig vor dem 21. drucken, Finale am 22. packen, der 23. bleibt leicht.</p>${table(rows.slice(mid))}</div>${hilfeSheet()}<div class="sheet"><h3 class="pt">Einkaufsliste · einmal, nicht 24-mal</h3><p class="pt-sub">Alles andere ist Papier, Drucker und Wohnung. Haken, was schon da ist.</p>${einkauf()}</div>`); }
  function medienSheet(){
    const o=MED.map(m=>`<tr><td><strong>${m.t}</strong></td><td class="mat">${m.wann}</td><td class="mat">${m.typ}</td></tr>`).join("");
    return `<div class="sheet"><h3 class="pt">Hören und sehen</h3><p class="pt-sub">Kein Konto, keine App. Das Handy liegt neben der Tür, der Bildschirm zeigt keine Knöpfe. Erst ab 5 Jahren, nicht bei Kindern, die abends ängstlich sind. Auf tomtini.kids stehen außerdem drei Textstücke: das Fenster in Tomtes Werkstatt, das Suchbild „Wo ist Mimi?“ und sein Notizbuch.</p><table><thead><tr><th>Text zum Vorlesen</th><th>Wann</th><th>Was</th></tr></thead><tbody>${o}</tbody></table></div>`; }
  function hilfeSheet(){ const t=C.tagsueber.map(n=>`<tr><td><strong>${n.titel}</strong></td><td class="mat">${n.tipp}</td></tr>`).join(""); const h=C.hilfe.filter(n=>!(n.id==="streit"&&!plural())).map(n=>`<tr><td><strong>${n.titel}</strong></td><td class="mat">${n.tipp}</td></tr>`).join(""); const e=C.notfall.filter(n=>n.elternskript&&!(n.id==="geschwister"&&!plural())).map(n=>`<tr><td><strong>${n.titel}</strong></td><td class="mat">${n.elternskript}</td></tr>`).join(""); return `<div class="sheet"><h3 class="pt">Briefe für zwischendurch</h3><p class="pt-sub">Nicht an Tage gebunden. Liegen gedruckt in der Kiste. Grundsatz: Tomte ist ein guter Wichtel, immer. Er droht nie, meldet nichts, prüft nichts, erzieht nicht. Ein Nein des Kindes hat nie eine Folge.</p><table><thead><tr><th>Tagsüber (am Nachmittag hinlegen)</th><th>Wann</th></tr></thead><tbody>${t}</tbody></table><table style="margin-top:6mm"><thead><tr><th>Tomte erzählt</th><th>Wie, und was nicht</th></tr></thead><tbody>${h}</tbody></table><table style="margin-top:6mm"><thead><tr><th>Wenn ein Kind fragt oder sieht</th><th>Zuerst ohne Tomte sprechen</th></tr></thead><tbody>${e}</tbody></table></div>`; }
  function einkauf(){ const items=[["Tür","Tomtes Haus aus Papier oder aus Klemmbausteinen (Anleitungen auf tomtini.kids) oder eine gekaufte Tür.","nach dem Briefkasten"],["Zahlentafel","Grüne 8er-Platte plus helle 1×2/1×3-Steine für die Ziffern (Muster 0–9 im Druckpaket) oder das Zahlenschild aus dem Papier-Set.","nach dem Briefkasten"],["Mehl, Backpapier, eine Gabel","Für die wenigen Spur-Tage (Vorabend, Tag 1, Tag 4).","Vorabend"],["Ein Blatt Watte oder ein Wattepad, ein alter Socken","Wird an Tag 7 gesammelt und am Ende Mimis Bett.","Tag 7"],["Klemmbausteine (vorhandene)","Für Tomtes Baum an Tag 15. Standardsteine, keine Neukäufe.","Tag 15"],["Batterie-Teelicht","Laterne an Tag 17. Keine Knopfzelle offen liegen lassen, kein echtes Feuer.","Tag 17"],["Packpapier, mindestens 50 × 70 cm","Aus einem Paket. Das Kinderpapier für das Finale, Tag 19.","Tag 19"],["Ein kleiner Stern","Aus Pappe oder Holz, passt oben auf den Baum. Tag 21.","Tag 21"],["Ein Tannenzapfen, eine Feder","Von draußen. Tage 6 und 24.","Tag 6"],["Etwas Süßes, einmal","Ein Keks oder Ähnliches, Tag 10.","Tag 10"]]; if($('#suess').checked) items.push(["Etwas Süßes (Schalter an)","Schokotaler, Lebkuchen, Gummibärchen, Mandarinen, ein Mini-Riegel, Marshmallows. An 12 von 24 Tagen, nie als Belohnung.","Tag 1"]); if($('#klein').checked) items.push(["Kleinigkeiten (Schalter an)","Aufkleber, Radiergummi, Buntstifte, bunte Socken, Fensterkreide, Mandarinen, Wachsmaler, Goldfolie, ein besonderer Baustein. Das Puzzle kommt aus dem Druckpaket.","Tag 1"]); return `<table><thead><tr><th></th><th>Was</th><th>Wofür</th><th>Bis</th></tr></thead><tbody>${items.map(x=>`<tr><td class="ck"><span></span></td><td><strong>${lego(x[0])}</strong></td><td class="mat">${lego(x[1])}</td><td class="mat">${x[2]}</td></tr>`).join("")}</tbody></table>`; }
  function printChronik(){ let pages=`<div class="sheet chron" style="justify-content:center;text-align:center"><p class="eyebrow">Tomtini</p><h3 class="pt" style="font-size:30pt">Unsere Geschichte</h3><p class="pt-sub">24 Tage mit Tomte, Mimi und Rubi · für ${names()} · ${MONL[startDate().getMonth()]} ${startDate().getFullYear()}</p><p style="font-family:var(--hand);font-size:16pt;color:#2b2a52;margin-top:10mm">„Ich habe ${plural()?"euch":"dich"} nie gesehen. Und ${plural()?"ihr":"du"} mich nicht. Und trotzdem kennen wir uns jetzt.“</p></div>`;
    const T=tage(), voll=Math.max(0,T.length-3);
    T.slice(0,voll).forEach((day,i)=>{ const paras=briefParas(day,i); pages+=`<div class="sheet chron"><p class="eyebrow">Tag ${day.n} · ${fmt(dateOf(i))}</p><h3 class="pt" style="font-size:18pt">${fill(day.titel)}</h3><div class="cl">${paras.map(p=>fill(p)).filter(x=>x.trim()).map(x=>`<p>${x}</p>`).join("")}</div><div class="ca"><b>${plural()?"Eure":"Deine"} Hälfte</b>${state.answers[i]?state.answers[i].replace(/</g,"&lt;"):"<span style='color:#8a8494'>Hier klebt euer Bild oder eure Antwort.</span>"}</div><div class="night"><b>Tomtes Nachtseite</b>${nightText(day)}</div></div>`; }); T.slice(voll).forEach(day=>{ pages+=`<div class="sheet chron"><p class="eyebrow">Tag ${day.n}</p><h3 class="pt" style="font-size:18pt">Hier schreibt ${plural()?"ihr":"du"}</h3><div class="ca" style="min-height:60%"><span style='color:#8a8494'>Was an diesem Tag passiert ist. Bild, Satz oder beides.</span></div></div>`; });
    openPV("Chronik",pages); }
  function nightText(day){ const n={1:"Tomte hat die Tür dreimal geprüft, ob sie wirklich nur von innen aufgeht. Dann ist er davor eingeschlafen.",2:"Rubi hat das Schild rückwärts gelesen. Tomte hat es dreimal umgedreht, bis es stimmte.",3:"Mimi lag auf dem Brief. Eine Stunde Suche, drei Zentimeter entfernt.",4:"Rubi hat den Hund noch zweimal größer gemacht, bis Mimi eingeschlafen ist.",5:"Tomte hat nachts versucht, den Kühlschrank zu schrumpfen. Der Kühlschrank hat gebrummt.",6:"Mimi hat den Zapfen versteckt und sofort vergessen, wo. Tomte auch.",7:"Die weichen Sachen wurden gewogen, gefaltet und für wichtig befunden.",8:"Tomte hat Socken sortiert. Nach Farbe. Rubi hat dreimal geseufzt.",9:"Hausschuhe zu zweit. Tomte war so stolz, dass er Rubi geweckt hat.",10:"Der Toaster hat geknurrt. Tomte hat zurückgeknurrt. Mimi hat auf seinem Rücken geschlafen. Der Toaster hat gewonnen.",11:"Mimi war nachts wach. Alle haben es bemerkt.",12:"Mimi wollte wissen, wie das Gesicht war. Rubi hat es dreimal erzählt, jedes Mal größer.",13:"Die Girlande war zu kurz. Tomte hat den Türgriff dafür entschuldigt.",14:"Mimi und Rubi haben gestritten. Tomte hat gehämmert, damit er nichts hört.",15:"Der Baum steht. Rubi sitzt oben. Er sagt, er sieht alles.",16:"Rubi hat in der Tanne geschimpft. Der Schnee hat nicht zugehört.",17:"Zum ersten Mal Licht in der Werkstatt. Tomte hat gesehen, wie unordentlich es ist, und die halbe Nacht aufgeräumt.",18:"Tomte hat lange über das Lieblingsbild nachgedacht. Dann hat er es eingeklebt.",19:"Das bunte Papier wurde glatt gestrichen. Zwölfmal.",20:"Mimi lag im Warmen und hat nichts von alledem mitbekommen.",21:"Der Stern passte nicht durch die Tür. Tomte hat ihn draußen gelassen, für den Baum.",22:"Tomte hat gepackt. Dann wieder ausgepackt. Dann gepackt.",23:"Rubi: siebenmal Schrank. Tomte hat mitgezählt und nichts gesagt.",24:"Das Licht ging aus. Mimi hat sich in die Socke gekuschelt. Tomte ist losgegangen, und das Haus hat geschlafen."}; return n[day.n]||""; }

  window.TOMTINI_APP={ openPV:openPV, fill:fill, tag:function(i){ return briefParas(tage()[i],i); }, zettel:function(i){ const d=tage()[i]; return d.zettelDoppel||(d.zettel?[d.zettel]:[]); } };
  // ---- Start ----
  const had=load(); buildCal(); if(had){ render(); if(location.hash.startsWith('#p=')) toast("Plan geladen"); }
})();
