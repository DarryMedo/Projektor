/* ================= Shared curator engine — station context =================
   Each curator writes a small technical summary of its current state to localStorage
   (`projektor-station-v1`: {version:1, <category>:{at, values}}). Other curators offer those values
   through PAGE.stationImport groups; nothing is applied until the user presses »Prevzemi«.
   Patches never touch private keys (notes, retailers) and always go through merge(). */
const STATION_KEY="projektor-station-v1";
const CAT_SL={projector:"kurator projektorjev",sensor:"kurator senzorjev",pc:"kurator računalnikov"};
const CAT_PAGE={projector:"index.html",sensor:"kurator-senzorji.html",pc:"kurator-racunalniki.html"};
function readStation(store){try{const o=JSON.parse(store.getItem(STATION_KEY)||"null");return o&&typeof o==="object"&&o.version===1?o:{version:1};}catch(e){return {version:1};}}
function writeStation(store,cat,values){
  const st=readStation(store),prev=st[cat];
  if(prev&&JSON.stringify(prev.values)===JSON.stringify(values))return false;
  st[cat]={at:now().toISOString(),values};store.setItem(STATION_KEY,JSON.stringify(st));return true;
}
function cleanPatch(s,patch){const p={};Object.keys(patch||{}).forEach(k=>{if(!PRIVATE_KEYS.includes(k)&&k!=="prio"&&k in s)p[k]=patch[k];});return p;}
function stationGroups(station,s){
  return (PAGE.stationImport||[]).map(g=>{
    const src=station[g.from];if(!src||!src.values||typeof src.values!=="object")return null;
    let patch;try{patch=g.map(src.values,s);}catch(e){patch=null;}if(!patch)return null;
    const clean=cleanPatch(s,patch);if(!Object.keys(clean).length)return null;
    const applied=merge(s,clean);
    const pending=Object.keys(clean).some(k=>JSON.stringify(s[k])!==JSON.stringify(applied[k]));
    return {id:g.id,label:g.label,from:g.from,at:src.at,patch:clean,pending,summary:g.describe(src.values)};
  }).filter(Boolean);
}
function applyPatch(s,patch){return merge(s,cleanPatch(s,patch));}
function fmtWhen(iso){const d=new Date(iso);return isNaN(d)?"":d.toLocaleString("sl-SI",{day:"numeric",month:"numeric",hour:"2-digit",minute:"2-digit"});}
function renderStation(){
  const el=$("#stationPanel");if(!el)return;
  if(!(PAGE.stationImport||[]).length){el.hidden=true;return;}
  const groups=stationGroups(readStation(STORE),S);
  const srcs=[...new Set(PAGE.stationImport.map(g=>g.from))];
  if(!groups.length){el.innerHTML=`<p class="st-empty">Podatki iz drugih kuratorjev: še ni shranjenih. Ko izpolnite ${srcs.map(c=>`<a href="${CAT_PAGE[c]}">${CAT_SL[c]}</a>`).join(" ali ")}, jih boste lahko prevzeli tukaj.</p>`;return;}
  const anyPending=groups.some(g=>g.pending);
  const nPend=groups.filter(g=>g.pending).length;
  el.innerHTML=`<details class="stpanel"${anyPending?" open":""}><summary class="st-head"><h3>Podatki iz drugih kuratorjev</h3><span class="st-count">${nPend?`${nPend} za prevzem`:"vse prevzeto"}</span>${anyPending?'<button class="btn primary" type="button" data-st="*">Prevzemi vse</button>':""}</summary>
    <ul class="st-list">${groups.map(g=>`<li><div><b>${g.label}</b><small>${esc(g.summary)} · iz <a href="${CAT_PAGE[g.from]}">${CAT_SL[g.from]}</a>${g.at?`, ${esc(fmtWhen(g.at))}`:""}</small></div>
      ${g.pending?`<button class="btn" type="button" data-st="${g.id}">Prevzemi</button>`:'<span class="st-ok">✓ prevzeto</span>'}</li>`).join("")}</ul></details>`;
}
function onStationClick(e){
  const b=e.target.closest("[data-st]");if(!b)return;e.preventDefault();
  const groups=stationGroups(readStation(STORE),S).filter(g=>g.pending&&(b.dataset.st==="*"||g.id===b.dataset.st));
  groups.forEach(g=>{S=applyPatch(S,g.patch);});
  if(groups.length){writeInputs();update();}
}
