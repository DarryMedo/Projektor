/* ================= Shared curator engine — research-prompt helpers =================
   All three curators share the 10-section skeleton; sections 2, 8, 9 and 10 come only from here. */
function pTiming(s){const L=[],mon=monthLabel(s.purchase,"en"),ahead=monthsAhead(s.purchase);
  L.push("## 2. Timing",`- Brief generated: ${now().toISOString().slice(0,10)}.`);
  if(mon)L.push(`- Target purchase: ${s.purchase}${ahead>0?` (about ${ahead} month${ahead>1?"s":""} after this brief)`:ahead<0?" (in the past — treat as now)":" (now)"}.`);
  L.push("- Prefer models released or still sold at the purchase date. Check for announced successors, discontinuations and end-of-life notices.");
  if(ahead>0)L.push("- Because the purchase is in the future, also weigh announced and pre-order models and likely price movements; clearly label anything not yet shipping (status `announced` or `preorder`).");
  L.push("- Do not rely on training-data memory for prices, availability or specifications — verify every figure online on the day you run this research.","");return L;}
function pList(title,items){return [title,...items.map((h,i)=>`${i+1}. ${h}`),""];}
function pWeights(D){return ["Score each surviving model 0–100 using these weights:","","| Criterion | Weight |","|---|---|",...Object.entries(D.weights).map(([k,v])=>`| ${PAGE.wlab[k][1]} | ${v} |`),""];}
function pOutput(s,schema){return ["## 8. Output format","Return both:",
  `1. **A short report** — ranking with 2–3 sentences per model, key trade-offs, a "why not" list of at least 5 notable rejected models, and risks/assumptions.`,
  "2. **One fenced JSON block** that matches this schema exactly (it is imported and machine-checked):","","```json",JSON.stringify(schema,null,2),"```",""];}
function pTail(s){const L=["## 9. Quality bar","- Every number has a source URL. Do not invent models, prices or specifications.",
  "- If fewer than 5 models meet all hard requirements, say so, return the ones that do, and name the single requirement whose relaxation would unlock the most suitable additional models (and which models it unlocks).",
  "- Do not ask clarifying questions; state assumptions instead.",""];
  if((s.notes||"").trim())L.push("## Additional notes from the buyer",s.notes.trim(),"");
  L.push("## 10. Output language",s.promptLang==="sl"?"Write the report in Slovenian. Keep the JSON keys and enum values in English.":"Write the report in English.");return L;}
/* Same availability line for every category (section 4, last item). */
function pAvailability(s,countryEn){const mon=monthLabel(s.purchase,"en");
  return `Availability: purchasable new${s.refurb?" or refurbished (with warranty)":""} from a retailer${s.b2b?" or B2B distributor":""} serving ${countryEn}${mon?` by ${mon}`:""}; not discontinued.`;}
/* Shared JSON envelope for all result schemas; `model` is the per-category model template. */
function resultEnvelope(s,model){return {schema_version:2,category:PAGE.category,generated_at:"YYYY-MM-DD",purchase_target:s.purchase||"YYYY-MM",region:s.country,currency:s.currency,
  models:[model],rejected:[{model:"",reason:""}],assumptions:[],open_questions:[]};}
function normWeights(W){const sum=Object.values(W).reduce((a,b)=>a+b,0),keys=Object.keys(W),out={};let acc=0;
  keys.forEach((k,i)=>{if(i<keys.length-1){out[k]=Math.round(W[k]/sum*100);acc+=out[k];}});out[keys[keys.length-1]]=100-acc;return out;}
function prioPush(s,D){PAGE.prio.forEach(p=>{const v=s.prio[p.k];if(!v)return;const t=typeof p.en==="function"?p.en(s):p.en;if(!t)return;
  if(v===2)D.hard.push("Feature: "+t+".");else D.soft.push({w:p.w||2,t:"Feature: "+t+"."});});}
