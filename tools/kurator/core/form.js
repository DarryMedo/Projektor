/* ================= Shared curator engine — form rendering =================
   Steps are data: grid fields, option groups (fieldset/legend), checkbox groups, the priority list, or raw html. */
function fieldHtml(f){
  const id="f_"+f.k,desc=f.h?` aria-describedby="h_${f.k}"`:"",lab=`<label for="${id}">${f.l}${f.u?` <span class="unit">${f.u}</span>`:""}</label>`,hint=f.h?`<small id="h_${f.k}">${f.h}</small>`:"";
  let ctl;
  if(f.t==="num")ctl=`<input id="${id}" data-k="${f.k}" type="number"${f.min!=null?` min="${f.min}"`:""}${f.max!=null?` max="${f.max}"`:""} step="${f.step||"any"}" inputmode="decimal"${desc}>`;
  else if(f.t==="select")ctl=`<select id="${id}" data-k="${f.k}"${desc}>${f.o.map(([v,l])=>`<option value="${esc(v)}">${l}</option>`).join("")}</select>`;
  else if(f.t==="month")ctl=`<input id="${id}" data-k="${f.k}" type="month"${desc}>`;
  else if(f.t==="area")ctl=`<textarea id="${id}" data-k="${f.k}"${desc}></textarea>`;
  else ctl=`<input id="${id}" data-k="${f.k}" type="text" autocomplete="off"${desc}>`;
  return `<div class="field${f.wide?" wide":""}" id="w_${f.k}">${lab}${ctl}${hint}</div>`;
}
function groupHtml(g){
  const lab=g.label?`<span class="grouplab">${g.label}</span>`:"";
  if(g.kind==="opts")return `<fieldset class="optset" id="w_${g.k}"><legend class="grouplab${g.hideLabel?" sr":""}">${g.label}</legend><div class="opts">${g.o.map(([v,l,sm])=>`<label><input type="radio" name="${g.k}" value="${esc(v)}" data-k="${g.k}"><span>${l}${sm?`<small>${sm}</small>`:""}</span></label>`).join("")}</div></fieldset>`;
  if(g.kind==="checks")return `<fieldset class="optset">${g.label?`<legend class="grouplab">${g.label}</legend>`:""}<div class="checks">${g.f.map(f=>`<label class="featbox" id="w_${f.k}"><input type="checkbox" data-k="${f.k}"><span>${f.l}${f.s?`<small>${f.s}</small>`:""}</span></label>`).join("")}</div></fieldset>`;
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
    <fieldset class="tri"><legend class="sr">${p.t}</legend>${PLAB.map((l,i)=>`<label><input type="radio" name="p_${p.k}" value="${i}" data-p="${p.k}"><span>${l}</span></label>`).join("")}</fieldset></div>`).join("");
  $("#presets").insertAdjacentHTML("beforeend",PAGE.presets.map((p,i)=>`<button class="btn" type="button" data-preset="${i}">${p.label}</button>`).join("")+'<button class="btn" type="button" data-preset="blank">Prazen obrazec</button>');
}
function allFields(){const out=[];PAGE.steps.forEach(st=>st.groups.forEach(g=>{
  if(g.kind==="opts")out.push({k:g.k,t:"opts",o:g.o,show:g.show});else if(g.f)g.f.forEach(f=>out.push(Object.assign({t:g.kind==="checks"?"check":f.t},f)));}));return out;}
function writeInputs(){
  $$("[data-k]").forEach(el=>{const v=S[el.dataset.k];if(el.type==="checkbox")el.checked=!!v;else if(el.type==="radio")el.checked=el.value===v;else el.value=v==null?"":v;});
  $$("[data-p]").forEach(el=>{el.checked=+el.value===(S.prio[el.dataset.p]||0);});
}
function readInput(el){if(el.type==="checkbox")return el.checked;if(el.type==="number"){const v=parseFloat(el.value);return isFinite(v)?v:null;}return el.value;}
