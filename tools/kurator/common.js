"use strict";
/* ================= Shared curator engine (kurator-*.html) =================
   A page defines `const PAGE = {...}` (steps, prio, blank(), presets, derive(), buildPrompt(), check(), ...).
   This file renders the form from PAGE.steps, keeps state (localStorage + URL hash), renders derived
   requirements, the research prompt and the result import. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const nf=(x,d=0)=>x==null||!isFinite(x)?"—":Number(x).toLocaleString("sl-SI",{minimumFractionDigits:d,maximumFractionDigits:d});
const ef=(x,d=0)=>Number(x).toLocaleString("en-GB",{minimumFractionDigits:d,maximumFractionDigits:d});
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const MONTHS_EN=["January","February","March","April","May","June","July","August","September","October","November","December"];
const MONTHS_SL=["januar","februar","marec","april","maj","junij","julij","avgust","september","oktober","november","december"];
function monthLabel(ym,lang){const m=/^(\d{4})-(\d{2})$/.exec(ym||"");if(!m)return null;return (lang==="sl"?MONTHS_SL:MONTHS_EN)[+m[2]-1]+" "+m[1];}
function monthsAhead(ym){const m=/^(\d{4})-(\d{2})$/.exec(ym||"");if(!m)return 0;const d=new Date();return (+m[1]-d.getFullYear())*12+(+m[2]-1-d.getMonth());}
function thisMonth(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");}
const PLAB=["ni pomembno","zaželeno","obvezno"];
const COUNTRIES={SI:{sl:"Slovenija",en:"Slovenia"},HR:{sl:"Hrvaška",en:"Croatia"},AT:{sl:"Avstrija",en:"Austria"},DE:{sl:"Nemčija",en:"Germany"},
  IT:{sl:"Italija",en:"Italy"},UK:{sl:"Združeno kraljestvo",en:"United Kingdom"},US:{sl:"ZDA",en:"United States"}};
const COUNTRY_OPTS=Object.entries(COUNTRIES).map(([k,v])=>[k,v.sl]);
const CURRENCY_OPTS=[["EUR","EUR"],["USD","USD"],["GBP","GBP"],["CHF","CHF"]];
function ceilTo(x,step){return Math.ceil(x/step)*step;}
function deg(r){return r*180/Math.PI;}
function rad(d){return d*Math.PI/180;}

/* ---------- form rendering ---------- */
function fieldHtml(f){
  const id="f_"+f.k,lab=`<label for="${id}">${f.l}${f.u?` <span class="unit">${f.u}</span>`:""}</label>`,hint=f.h?`<small>${f.h}</small>`:"";
  let ctl;
  if(f.t==="num")ctl=`<input id="${id}" data-k="${f.k}" type="number"${f.min!=null?` min="${f.min}"`:""}${f.max!=null?` max="${f.max}"`:""} step="${f.step||"any"}" inputmode="decimal">`;
  else if(f.t==="select")ctl=`<select id="${id}" data-k="${f.k}">${f.o.map(([v,l])=>`<option value="${esc(v)}">${l}</option>`).join("")}</select>`;
  else if(f.t==="month")ctl=`<input id="${id}" data-k="${f.k}" type="month">`;
  else if(f.t==="area")ctl=`<textarea id="${id}" data-k="${f.k}"></textarea>`;
  else ctl=`<input id="${id}" data-k="${f.k}" type="text" autocomplete="off">`;
  return `<div class="field${f.wide?" wide":""}" id="w_${f.k}">${lab}${ctl}${hint}</div>`;
}
function groupHtml(g){
  const lab=g.label?`<span class="grouplab">${g.label}</span>`:"";
  if(g.kind==="opts")return lab+`<div class="opts" role="radiogroup" aria-label="${esc((g.label||g.k).replace(/<[^>]+>/g,""))}" id="w_${g.k}">${g.o.map(([v,l,sm])=>`<label><input type="radio" name="${g.k}" value="${esc(v)}" data-k="${g.k}"><span>${l}${sm?`<small>${sm}</small>`:""}</span></label>`).join("")}</div>`;
  if(g.kind==="checks")return lab+`<div class="checks">${g.f.map(f=>`<label class="featbox" id="w_${f.k}"><input type="checkbox" data-k="${f.k}"><span>${f.l}${f.s?`<small>${f.s}</small>`:""}</span></label>`).join("")}</div>`;
  if(g.kind==="prio")return lab+'<div class="criteria" id="prioList"></div>';
  if(g.kind==="html")return g.html;
  return lab+`<div class="fgrid"${g.style?` style="${g.style}"`:""}>${g.f.map(fieldHtml).join("")}</div>`;
}
function renderForm(){
  $("#formSteps").innerHTML=PAGE.steps.map((st,i)=>`<section id="${st.id}"><div class="sec-head"><span class="sec-num">${String(i+1).padStart(2,"0")}</span><h2>${st.title}</h2></div>
    <p class="sec-sub">${st.sub}</p><div class="panel">${st.groups.map(groupHtml).join("")}<div class="warns" id="warn_${st.id}" aria-live="polite"></div></div></section>`).join("");
  const n=PAGE.steps.length;[["numD",n+1],["numP",n+2],["numI",n+3]].forEach(([id,v])=>$("#"+id).textContent=String(v).padStart(2,"0"));
  $("#railNav").innerHTML=[...PAGE.steps.map(s=>s.id),"sD","sP","sI"].map((id,i)=>`<a href="#${id}">${String(i+1).padStart(2,"0")}</a>`).join("");
  if($("#prioList"))$("#prioList").innerHTML=PAGE.prio.map(p=>`<div class="criterion"><div class="ctitle">${p.t}<span class="cdesc">${p.d}</span></div>
    <div class="tri" role="radiogroup" aria-label="${esc(p.t)}">${PLAB.map((l,i)=>`<label><input type="radio" name="p_${p.k}" value="${i}" data-p="${p.k}"><span>${l}</span></label>`).join("")}</div></div>`).join("");
  $("#presets").insertAdjacentHTML("beforeend",PAGE.presets.map((p,i)=>`<button class="btn" type="button" data-preset="${i}">${p.label}</button>`).join("")+'<button class="btn" type="button" data-preset="blank">Prazen obrazec</button>');
}
function allFields(){const out=[];PAGE.steps.forEach(st=>st.groups.forEach(g=>{
  if(g.kind==="opts")out.push({k:g.k,t:"opts",o:g.o,show:g.show});else if(g.f)g.f.forEach(f=>out.push(Object.assign({t:g.kind==="checks"?"check":f.t},f)));}));return out;}

/* ---------- state ---------- */
const PRIVATE_KEYS=["retailers","notes"];
let S,FIELDS,ENUM;
function hashKeys(){return Object.keys(PAGE.blank()).filter(k=>!PRIVATE_KEYS.includes(k));}
function encodeHash(s){const o={};hashKeys().forEach(k=>o[k]=s[k]);return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/,"");}
function decodeHash(h){try{return JSON.parse(decodeURIComponent(escape(atob(h))));}catch(e){return null;}}
function merge(base,src){
  if(!src||typeof src!=="object")return base;const out=Object.assign({},base);
  Object.keys(base).forEach(k=>{
    if(k==="prio"){if(src.prio&&typeof src.prio==="object"){out.prio=Object.assign({},base.prio);PAGE.prio.forEach(p=>{const v=src.prio[p.k];if(v===0||v===1||v===2)out.prio[p.k]=v;});}return;}
    if(!(k in src))return;const v=src[k];
    if(v===null){if(base[k]===null||typeof base[k]==="number")out[k]=null;return;}
    if(base[k]===null||typeof base[k]==="number"){if(typeof v==="number"&&isFinite(v))out[k]=v;return;}
    if(typeof v===typeof base[k])out[k]=v;});
  Object.keys(ENUM).forEach(k=>{if(k in out&&!ENUM[k].includes(out[k]))out[k]=base[k];});
  if(out.purchase&&!/^\d{4}-\d{2}$/.test(out.purchase))out.purchase=base.purchase;
  return out;
}
function loadState(){
  const m=location.hash.match(/^#s=([A-Za-z0-9+/]+)$/);let saved=null;
  try{saved=JSON.parse(localStorage.getItem(PAGE.lsKey)||"null");}catch(e){}
  if(m){const h=decodeHash(m[1]);if(h){const b=merge(PAGE.blank(),h);if(saved){b.retailers=typeof saved.retailers==="string"?saved.retailers:"";b.notes=typeof saved.notes==="string"?saved.notes:"";}return b;}}
  if(saved)return merge(PAGE.blank(),saved);
  return PAGE.presets[0].state();
}
function saveState(){try{localStorage.setItem(PAGE.lsKey,JSON.stringify(S));}catch(e){}try{history.replaceState(null,"","#s="+encodeHash(S));}catch(e){}}
function writeInputs(){
  $$("[data-k]").forEach(el=>{const v=S[el.dataset.k];if(el.type==="checkbox")el.checked=!!v;else if(el.type==="radio")el.checked=el.value===v;else el.value=v==null?"":v;});
  $$("[data-p]").forEach(el=>{el.checked=+el.value===(S.prio[el.dataset.p]||0);});
}
function readInput(el){if(el.type==="checkbox")return el.checked;if(el.type==="number"){const v=parseFloat(el.value);return isFinite(v)?v:null;}return el.value;}

/* ---------- prompt helpers ---------- */
function pTiming(s){const L=[],mon=monthLabel(s.purchase,"en"),ahead=monthsAhead(s.purchase);
  L.push("## 2. Timing",`- Brief generated: ${new Date().toISOString().slice(0,10)}.`);
  if(mon)L.push(`- Target purchase: ${s.purchase}${ahead>0?` (about ${ahead} month${ahead>1?"s":""} after this brief)`:ahead<0?" (in the past — treat as now)":" (now)"}.`);
  L.push("- Prefer models released or still sold at the purchase date. Check for announced successors, discontinuations and end-of-life notices.");
  if(ahead>0)L.push("- Because the purchase is in the future, also weigh announced and pre-order models and likely price movements; clearly label anything not yet shipping (status `announced` or `preorder`).");
  L.push("- Do not rely on training-data memory for prices, availability or specifications — verify every figure online on the day you run this research.","");return L;}
function pList(title,items){return [title,...items.map((h,i)=>`${i+1}. ${h}`),""];}
function pWeights(D){return ["Score each surviving model 0–100 using these weights:","","| Criterion | Weight |","|---|---|",...Object.entries(D.weights).map(([k,v])=>`| ${PAGE.wlab[k][1]} | ${v} |`),""];}
function pOutput(s,schema,noun){return ["## 8. Output format","Return both:",
  `1. **A short report** — ranking with 2–3 sentences per ${noun}, key trade-offs, a "why not" list of at least 5 notable rejected ${noun}s, and risks/assumptions.`,
  "2. **One fenced JSON block** that matches this schema exactly (it is imported and machine-checked):","","```json",JSON.stringify(schema,null,2),"```",""];}
function pTail(s){const L=["## 9. Quality bar","- Every number has a source URL. Do not invent models, prices or specifications.",
  "- If fewer than 5 models meet all hard requirements, say so, return the ones that do, and name the single requirement whose relaxation would unlock the most suitable additional models (and which models it unlocks).",
  "- Do not ask clarifying questions; state assumptions instead.",""];
  if((s.notes||"").trim())L.push("## Additional notes from the buyer",s.notes.trim(),"");
  L.push("## 10. Output language",s.promptLang==="sl"?"Write the report in Slovenian. Keep the JSON keys and enum values in English.":"Write the report in English.");return L;}
function normWeights(W){const sum=Object.values(W).reduce((a,b)=>a+b,0),keys=Object.keys(W),out={};let acc=0;
  keys.forEach((k,i)=>{if(i<keys.length-1){out[k]=Math.round(W[k]/sum*100);acc+=out[k];}});out[keys[keys.length-1]]=100-acc;return out;}
function prioPush(s,D,en){PAGE.prio.forEach(p=>{const v=s.prio[p.k];if(!v)return;const t=typeof p.en==="function"?p.en(s):p.en;if(!t)return;
  if(v===2)D.hard.push("Feature: "+t+".");else D.soft.push({w:p.w||2,t:"Feature: "+t+"."});});}

/* ---------- import & verification ---------- */
function extractJson(text){
  const t=String(text||"").trim();if(!t)return {err:"Polje je prazno."};
  const blocks=[...t.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)].map(m=>m[1]);
  for(const c of (blocks.length?blocks:[t])){try{const o=JSON.parse(c);if(o&&typeof o==="object")return {obj:o};}catch(e){}}
  const i=t.indexOf("{"),j=t.lastIndexOf("}");
  if(i>=0&&j>i){try{return {obj:JSON.parse(t.slice(i,j+1))};}catch(e){return {err:"JSON ni veljaven: "+e.message};}}
  return {err:"V besedilu ni bloka JSON."};
}
function validateResult(o){
  const errors=[];
  if(!o||typeof o!=="object"||Array.isArray(o))return {ok:false,errors:["Koren mora biti objekt."],models:[]};
  if(!Array.isArray(o.models))return {ok:false,errors:["Manjka seznam »models«."],models:[]};
  if(!o.models.length)errors.push("Seznam »models« je prazen.");
  const models=[];
  o.models.slice(0,10).forEach((m,i)=>{
    if(!m||typeof m!=="object"){errors.push(`Model ${i+1}: ni objekt.`);return;}
    const miss=["brand","model"].filter(k=>typeof m[k]!=="string"||!m[k].trim());
    const num=PAGE.reqNum.filter(k=>typeof m[k]!=="number"||!isFinite(m[k]));
    if(miss.length||num.length)errors.push(`Model ${i+1}${m.model?` (${String(m.model).slice(0,40)})`:""}: manjka ali ni pravilnega tipa — ${[...miss,...num].join(", ")}.`);
    models.push(m);});
  return {ok:errors.length===0,errors,models};
}
const isNum=x=>typeof x==="number"&&isFinite(x);
const safeUrl=u=>typeof u==="string"&&/^https?:\/\//i.test(u)?u:null;
function renderImport(){
  const box=$("#importBox").value,msgs=$("#importMsgs"),out=$("#importOut");msgs.innerHTML="";out.innerHTML="";
  if(!box.trim())return;
  const ex=extractJson(box);if(ex.err){msgs.innerHTML=`<div class="wmsg">${esc(ex.err)}</div>`;return;}
  const v=validateResult(ex.obj);v.errors.forEach(e=>msgs.insertAdjacentHTML("beforeend",`<div class="wmsg">${esc(e)}</div>`));
  if(!v.models.length)return;
  const D=PAGE.derive(S);const cur=esc(ex.obj.currency||S.currency);
  const ms=v.models.slice().sort((a,b)=>(+a.rank||99)-(+b.rank||99)).slice(0,5);
  const checks=ms.map(m=>PAGE.check(m,S,D));const fails=checks.filter(c=>c.some(x=>x.ok===false)).length;
  msgs.insertAdjacentHTML("beforeend",`<div class="wmsg ${fails?"":"info"}">${fails?`${fails} od ${ms.length} modelov krši vsaj eno trdo zahtevo.`:`Vseh ${ms.length} modelov prestane preverljive trde zahteve.`}${ex.obj.generated_at?` Rezultat z dne ${esc(ex.obj.generated_at)}.`:""}</div>`);
  let h='<div class="cards">';
  ms.forEach((m,i)=>{const c=checks[i],fail=c.some(x=>x.ok===false),pu=safeUrl(m.price_source_url),su=safeUrl(m.spec_source_url);
    h+=`<article class="mcard ${i===0&&!fail?"r1":""} ${fail?"fail":""}"><div class="mtop"><span class="rk">${esc(m.rank||i+1)}</span><div><div class="mn">${esc(m.brand)} ${esc(m.model)}</div>
      <div class="ms">${esc(PAGE.cardMeta(m))}</div></div><span class="mp">${isNum(m.price_incl_vat)?nf(m.price_incl_vat,0)+" "+cur:"—"}</span></div>
      <div class="ms">${esc(PAGE.cardSpecs(m))}${isNum(m.score)?` · ocena ${nf(m.score,0)}`:""}</div>
      <ul>${c.map(x=>`<li class="${x.ok===true?"ok":x.ok===false?"bad":"na"}">${x.ok===true?"✓":x.ok===false?"✗":"?"} ${esc(x.t)}</li>`).join("")}</ul>
      ${m.notes?`<p class="mnote">${esc(String(m.notes).slice(0,400))}</p>`:""}
      <div class="links">${pu?`<a href="${esc(pu)}" target="_blank" rel="noopener noreferrer nofollow">cena</a>`:""}${pu&&su?" · ":""}${su?`<a href="${esc(su)}" target="_blank" rel="noopener noreferrer nofollow">specifikacije</a>`:""}${m.price_checked_on?` · preverjeno ${esc(m.price_checked_on)}`:""}</div></article>`;});
  h+=`</div><div class="cmp-wrap" style="margin-top:16px"><table class="cmp"><thead><tr><th scope="col">Lastnost</th>${ms.map(m=>`<th scope="col">${esc(m.brand)} ${esc(m.model)}</th>`).join("")}</tr></thead><tbody>`;
  PAGE.tableRows.forEach(([lab,f])=>{h+=`<tr><th scope="row">${lab}</th>${ms.map(m=>`<td class="num">${esc(f(m))}</td>`).join("")}</tr>`;});
  h+=`<tr><th scope="row">Cena z DDV</th>${ms.map(m=>`<td class="num">${isNum(m.price_incl_vat)?nf(m.price_incl_vat,0):"—"}</td>`).join("")}</tr>`;
  h+=`<tr><th scope="row">Trde zahteve</th>${checks.map(c=>{const f=c.some(x=>x.ok===false);return `<td class="${f?"bad":"ok"}">${f?"krši":"ustreza"}</td>`;}).join("")}</tr></tbody></table></div>`;
  if(Array.isArray(ex.obj.rejected)&&ex.obj.rejected.length)h+=`<details class="how" style="margin-top:14px"><summary>Zavrnjeni modeli (${ex.obj.rejected.length})</summary><ul>${ex.obj.rejected.slice(0,30).map(r=>`<li style="font-size:13px">${esc(r&&r.model)} — ${esc(r&&r.reason)}</li>`).join("")}</ul></details>`;
  out.innerHTML=h;
}
const v2=x=>isNum(x)?x:"—";

/* ---------- update loop ---------- */
let lastPrompt="",lastD=null;
function update(){
  FIELDS.forEach(f=>{if(f.show){const el=$("#w_"+f.k);if(el)el.style.display=f.show(S)?"":"none";}});
  const D=PAGE.derive(S);lastD=D;
  $$(".warns[id^=warn_]").forEach(el=>{const id=el.id.slice(5);el.innerHTML=D.warn.filter(w=>w.s===id).map(w=>`<div class="wmsg ${w.info?"info":""}">${esc(w.t)}</div>`).join("");});
  $("#reqBody").innerHTML=D.rows.length?D.rows.map(r=>`<tr><th scope="row">${r.k}</th><td class="num">${esc(r.v)}</td><td><span class="tag ${r.type}">${{hard:"trdo",soft:"mehko",info:"podatek"}[r.type]}</span></td>
    <td><details class="how"><summary>${esc(r.why)}</summary><p>${r.how}</p></details></td></tr>`).join(""):'<tr><td colspan="4">Vnesite podatke v prvih korakih.</td></tr>';
  $("#weights").innerHTML=Object.entries(D.weights).map(([k,v])=>`${PAGE.wlab[k][0]} <b style="color:var(--accent)">${v}</b>`).join(" &middot; ");
  if(PAGE.renderExtra)PAGE.renderExtra(D);
  const R=PAGE.rail(D);
  $("#railList").innerHTML=R.map(([k,v])=>`<div class="rrow"><dt>${k}</dt><dd class="${v==null?"miss":""}">${v==null?"manjka":esc(v)}</dd></div>`).join("");
  const mi=$("#railMissing");mi.className="missing"+(D.missing.length?"":" ok");
  mi.textContent=D.missing.length?`Manjka: ${D.missing.join(", ")}`:"Vsi ključni podatki so vneseni.";
  $("#mbarVals").innerHTML=PAGE.mbar(D).map(([k,v,cls])=>`<span class="${cls||""}">${k} <b>${esc(v==null?"—":v)}</b></span>`).join("")+
    `<span style="color:var(--${D.missing.length?"warn":"good"})">${D.missing.length?"manjka "+D.missing.length:"✓"}</span>`;
  lastPrompt=PAGE.buildPrompt(S,D);$("#promptOut").textContent=lastPrompt;
  saveState();
}
function onInput(e){const el=e.target;
  if(el.dataset.p!=null){if(el.checked){S.prio[el.dataset.p]=+el.value;update();}return;}
  const k=el.dataset.k;if(!k)return;if(el.type==="radio"&&!el.checked)return;S[k]=readInput(el);update();}
function download(name,text,type){const b=new Blob([text],{type});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
function flash(t){const s=$("#copyStatus");s.textContent=t;clearTimeout(flash.t);flash.t=setTimeout(()=>s.textContent="",2600);}
function buildBrief(s,D){const o={};hashKeys().forEach(k=>o[k]=s[k]);
  return {schema:PAGE.briefSchema,generated_at:new Date().toISOString(),inputs:Object.assign(o,{retailers:s.retailers,notes:s.notes}),
    derived:PAGE.briefDerived(D),hard_requirements:D.hard,soft_preferences:D.soft.map(x=>x.t),scoring_weights:D.weights,result_schema:PAGE.resultSchema(s)};}

/* ---------- self-test ---------- */
function selftest(){
  const res=[],T=(name,cond,detail)=>res.push({name,ok:!!cond,detail}),near=(a,b,tol)=>Math.abs(a-b)<=tol;
  PAGE.tests(T,near);
  const g=PAGE.presets[0].state(),Dg=PAGE.derive(g);
  T("Hash: kodiranje ↔ dekodiranje brez zasebnih polj",(()=>{const h=decodeHash(encodeHash(g));return h&&!("notes" in h)&&!("retailers" in h)&&JSON.stringify(merge(PAGE.blank(),h).prio)===JSON.stringify(g.prio);})());
  T("Hash: neveljavna vrednost se zavrne",(()=>{const k=Object.keys(ENUM)[0];const bad=Object.assign({},g,{[k]:"<x>"});return merge(PAGE.blank(),bad)[k]!=="<x>";})());
  const sample={generated_at:"2026-11-28",currency:"EUR",models:[PAGE.sampleModel]};
  const ok=validateResult(extractJson("Poročilo...\n```json\n"+JSON.stringify(sample)+"\n```").obj);
  T("Uvoz: vzorec je veljaven",ok.ok&&ok.models.length===1,ok.errors.join("; "));
  T("Uvoz: vzorec prestane trde zahteve profila",PAGE.check(PAGE.sampleModel,g,Dg).every(x=>x.ok!==false),PAGE.check(PAGE.sampleModel,g,Dg).filter(x=>x.ok===false).map(x=>x.t).join("; "));
  T("Uvoz: napačen JSON zavrnjen",!!extractJson("```json\n{models:[}\n```").err);
  T("Uvoz: manjkajoča polja zavrnjena",!validateResult({models:[{brand:"A"}]}).ok);
  T("Uvoz: slab model odkrit",PAGE.check(Object.assign({},PAGE.sampleModel,PAGE.badPatch),g,Dg).some(x=>x.ok===false));
  const p=PAGE.buildPrompt(g,Dg);
  T("Poziv vsebuje 10 razdelkov in shemo",["## 1.","## 2.","## 3.","## 4.","## 5.","## 6.","## 7.","## 8.","## 9.","## 10.","\"models\""].every(x=>p.includes(x)));
  const pass=res.filter(r=>r.ok).length;
  console.group(`${PAGE.lsKey} selftest: ${pass}/${res.length}`);res.forEach(r=>console[r.ok?"log":"error"]((r.ok?"✓ ":"✗ ")+r.name,r.detail!==undefined?r.detail:""));console.groupEnd();
  const el=$("#selftest");el.classList.add("show");
  el.innerHTML=`<div class="wmsg ${pass===res.length?"info":""}"><b>Samotest: ${pass}/${res.length}</b><br>${res.map(r=>`${r.ok?"✓":"✗"} ${esc(r.name)}${r.ok||r.detail===undefined?"":" — "+esc(r.detail)}`).join("<br>")}</div>`;
  return {pass,total:res.length};
}

/* ---------- boot ---------- */
function boot(){
  renderForm();FIELDS=allFields();
  ENUM={promptLang:["en","sl"]};FIELDS.forEach(f=>{if(f.o)ENUM[f.k]=f.o.map(o=>o[0]);});
  document.addEventListener("input",onInput);document.addEventListener("change",onInput);
  $("#copyBtn").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(lastPrompt);flash("Kopirano ✓");}
    catch(e){const r=document.createRange();r.selectNodeContents($("#promptOut"));const sel=getSelection();sel.removeAllRanges();sel.addRange(r);flash("Označeno — pritisnite ⌘C / Ctrl+C");}});
  $("#dlMd").addEventListener("click",()=>{download(`${PAGE.filePrefix}-raziskava-${S.purchase||"brief"}.md`,lastPrompt,"text/markdown");flash("Preneseno ✓");});
  $("#dlJson").addEventListener("click",()=>{download(`${PAGE.filePrefix}-brief-${S.purchase||"brief"}.json`,JSON.stringify(buildBrief(S,lastD),null,2),"application/json");flash("Preneseno ✓");});
  $("#importBtn").addEventListener("click",renderImport);
  $("#importClear").addEventListener("click",()=>{$("#importBox").value="";renderImport();});
  $("#presets").addEventListener("click",e=>{const b=e.target.closest("[data-preset]");if(!b)return;
    S=b.dataset.preset==="blank"?PAGE.blank():PAGE.presets[+b.dataset.preset].state();writeInputs();update();});
  S=loadState();writeInputs();update();
  if(/[?&]selftest\b/.test(location.search))window.__selftest=selftest();
}
