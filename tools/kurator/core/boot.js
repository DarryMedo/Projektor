/* ================= Shared curator engine — update loop, events, boot ================= */
let lastPrompt="",lastD=null,lastStatus="";
function update(){
  FIELDS.forEach(f=>{if(f.show){const el=$("#w_"+f.k);if(el)el.style.display=f.show(S)?"":"none";}});
  const D=PAGE.derive(S);lastD=D;
  $$(".warns[id^=warn_]").forEach(el=>{const id=el.id.slice(5);el.innerHTML=D.warn.filter(w=>w.s===id).map(w=>`<div class="wmsg ${w.info?"info":""}">${esc(w.t)}</div>`).join("");});
  $("#reqBody").innerHTML=D.rows.length?D.rows.map(r=>`<tr><th scope="row">${r.k}</th><td class="num">${esc(r.v)}</td><td><span class="tag ${r.type}">${{hard:"trdo",soft:"mehko",info:"podatek"}[r.type]}</span></td>
    <td><details class="how"><summary>${esc(r.why)}</summary><p>${r.how}</p></details></td></tr>`).join(""):'<tr><td colspan="4">Vnesite podatke v prvih korakih.</td></tr>';
  const status=`${D.hard.length} trdih zahtev, ${D.soft.length} preferenc${D.missing.length?`, manjka: ${D.missing.join(", ")}`:""}.`;
  if(status!==lastStatus){$("#reqStatus").textContent=status;lastStatus=status;}
  $("#weights").innerHTML=Object.entries(D.weights).map(([k,v])=>`${PAGE.wlab[k][0]} <b style="color:var(--accent)">${v}</b>`).join(" &middot; ");
  if(PAGE.renderExtra)PAGE.renderExtra(D,S);
  $("#railList").innerHTML=PAGE.rail(D,S).map(([k,v])=>`<div class="rrow"><dt>${k}</dt><dd class="${v==null?"miss":""}">${v==null?"manjka":esc(v)}</dd></div>`).join("");
  const mi=$("#railMissing");mi.className="missing"+(D.missing.length?"":" ok");
  mi.textContent=D.missing.length?`Manjka: ${D.missing.join(", ")}`:"Vsi ključni podatki so vneseni.";
  $("#mbarVals").innerHTML=PAGE.mbar(D,S).map(([k,v,cls])=>`<span class="${cls||""}">${k} <b>${esc(v==null?"—":v)}</b></span>`).join("")+
    `<span style="color:var(--${D.missing.length?"warn":"good"})">${D.missing.length?"manjka "+D.missing.length:"✓"}</span>`;
  lastPrompt=PAGE.buildPrompt(S,D);$("#promptOut").textContent=lastPrompt;
  saveState();
  writeStation(STORE,PAGE.category,PAGE.stationExport(S,D));renderStation();
}
function onInput(e){const el=e.target;
  if(el.dataset.p!=null){if(el.checked){S.prio[el.dataset.p]=+el.value;update();}return;}
  const k=el.dataset.k;if(!k)return;if(el.type==="radio"&&!el.checked)return;S[k]=readInput(el);update();}
function download(name,text,type){const b=new Blob([text],{type});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
function flash(t){const s=$("#copyStatus");s.textContent=t;clearTimeout(flash.t);flash.t=setTimeout(()=>s.textContent="",2600);}
function buildBrief(s,D){const o={};hashKeys().forEach(k=>o[k]=s[k]);
  return {schema:PAGE.briefSchema,generated_at:now().toISOString(),inputs:Object.assign(o,{retailers:s.retailers,notes:s.notes}),
    derived:PAGE.briefDerived(D),hard_requirements:D.hard,soft_preferences:D.soft.map(x=>x.t),scoring_weights:D.weights,result_schema:PAGE.resultSchema(s)};}
function boot(){
  renderForm();initEngine();
  document.addEventListener("input",onInput);document.addEventListener("change",onInput);
  $("#copyBtn").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(lastPrompt);flash("Kopirano ✓");}
    catch(e){const r=document.createRange();r.selectNodeContents($("#promptOut"));const sel=getSelection();sel.removeAllRanges();sel.addRange(r);flash("Označeno — pritisnite ⌘C / Ctrl+C");}});
  $("#dlMd").addEventListener("click",()=>{download(`${PAGE.filePrefix}-raziskava-${S.purchase||"brief"}.md`,lastPrompt,"text/markdown");flash("Preneseno ✓");});
  $("#dlJson").addEventListener("click",()=>{download(`${PAGE.filePrefix}-brief-${S.purchase||"brief"}.json`,JSON.stringify(buildBrief(S,lastD),null,2),"application/json");flash("Preneseno ✓");});
  $("#importBtn").addEventListener("click",renderImport);
  $("#importClear").addEventListener("click",()=>{$("#importBox").value="";renderImport();});
  $("#presets").addEventListener("click",e=>{const b=e.target.closest("[data-preset]");if(!b)return;
    S=b.dataset.preset==="blank"?PAGE.blank():PAGE.presets[+b.dataset.preset].state();writeInputs();update();});
  $("#stationPanel").addEventListener("click",onStationClick);
  window.addEventListener("storage",e=>{if(e.key===STATION_KEY)renderStation();});
  S=loadState();writeInputs();update();
  if(/[?&]selftest\b/.test(location.search))window.__selftest=selftest();
}
