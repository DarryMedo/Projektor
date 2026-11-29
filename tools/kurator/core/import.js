/* ================= Shared curator engine — result import & verification =================
   The validator is derived from PAGE.resultSchema(): field types, `a | b | c` enums, required fields
   (brand, model + PAGE.reqNum). Extra fields are accepted; null is accepted for optional fields. */
function extractJson(text){
  const t=String(text||"").trim();if(!t)return {err:"Polje je prazno."};
  const blocks=[...t.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)].map(m=>m[1]);
  for(const c of (blocks.length?blocks:[t])){try{const o=JSON.parse(c);if(o&&typeof o==="object")return {obj:o};}catch(e){}}
  const i=t.indexOf("{"),j=t.lastIndexOf("}");
  if(i>=0&&j>i){try{return {obj:JSON.parse(t.slice(i,j+1))};}catch(e){return {err:"JSON ni veljaven: "+e.message};}}
  return {err:"V besedilu ni bloka JSON."};
}
function schemaSpec(){
  const tpl=PAGE.resultSchema(PAGE.blank()).models[0],spec={};
  Object.entries(tpl).forEach(([k,v])=>{
    if(typeof v==="string"&&v.includes(" | "))spec[k]={type:"enum",values:v.split(" | ").map(x=>x.trim().toLowerCase())};
    else if(Array.isArray(v))spec[k]={type:"array"};else if(v&&typeof v==="object")spec[k]={type:"object"};else spec[k]={type:typeof v};});
  return spec;
}
const TYPE_SL={number:"število",string:"besedilo",boolean:"da/ne (true/false)",array:"seznam",object:"objekt"};
function modelProblems(m,spec){
  const out=[],required=["brand","model",...PAGE.reqNum];
  required.forEach(k=>{const v=m[k];
    if(v===undefined||v===null||(typeof v==="string"&&!v.trim()))out.push(`manjka »${k}«`);
    else if(spec[k]&&spec[k].type==="number"&&!isNum(v))out.push(`»${k}« mora biti ${TYPE_SL.number}`);
    else if(spec[k]&&spec[k].type==="string"&&typeof v!=="string")out.push(`»${k}« mora biti ${TYPE_SL.string}`);});
  Object.keys(m).forEach(k=>{const sp=spec[k],v=m[k];if(!sp||v===null||v===undefined||required.includes(k))return;
    if(sp.type==="enum"){if(typeof v!=="string"||!sp.values.includes(v.toLowerCase()))out.push(`»${k}«: neznana vrednost »${String(v).slice(0,30)}« (dovoljeno: ${sp.values.join(", ")})`);}
    else if(sp.type==="number"){if(!isNum(v))out.push(`»${k}« mora biti ${TYPE_SL.number}`);}
    else if(sp.type==="string"){if(typeof v!=="string"&&!isNum(v))out.push(`»${k}« mora biti ${TYPE_SL.string}`);}
    else if(sp.type==="boolean"){if(typeof v!=="boolean")out.push(`»${k}« mora biti ${TYPE_SL.boolean}`);}
    else if(sp.type==="array"){if(!Array.isArray(v))out.push(`»${k}« mora biti ${TYPE_SL.array}`);}
    else if(sp.type==="object"){if(typeof v!=="object"||Array.isArray(v))out.push(`»${k}« mora biti ${TYPE_SL.object}`);}});
  return out;
}
const CAT_LABEL={projector:"projektorje",sensor:"senzorje",pc:"računalnike"};
function validateResult(o){
  const errors=[];
  if(!o||typeof o!=="object"||Array.isArray(o))return {ok:false,errors:["Koren mora biti objekt."],models:[]};
  if(typeof o.category==="string"&&o.category!==PAGE.category)
    return {ok:false,errors:[`Ta rezultat je za ${CAT_LABEL[o.category]||"drugo kategorijo"} (»${String(o.category).slice(0,20)}«), ne za ${CAT_LABEL[PAGE.category]}. Prilepite ga v ustrezen kurator.`],models:[],wrongCategory:true};
  if(!Array.isArray(o.models))return {ok:false,errors:["Manjka seznam »models«."],models:[]};
  if(!o.models.length)errors.push("Seznam »models« je prazen.");
  const spec=schemaSpec(),models=[];
  o.models.slice(0,10).forEach((m,i)=>{
    if(!m||typeof m!=="object"||Array.isArray(m)){errors.push(`Model ${i+1}: ni objekt.`);return;}
    const pr=modelProblems(m,spec);
    if(pr.length)errors.push(`Model ${i+1}${typeof m.model==="string"?` (${m.model.slice(0,40)})`:""}: ${pr.slice(0,3).join("; ")}${pr.length>3?` (+${pr.length-3})`:""}.`);
    models.push(m);});
  return {ok:errors.length===0,errors,models};
}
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
