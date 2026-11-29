/* ================= Shared curator engine — state, URL hash, storage =================
   A page defines `const PAGE = {...}`. State lives in `S`; only technical inputs go into the URL hash. */
const PRIVATE_KEYS=["retailers","notes"];
let S,FIELDS=[],ENUM={promptLang:["en","sl"]};
function initEngine(){FIELDS=allFields();ENUM={promptLang:["en","sl"]};FIELDS.forEach(f=>{if(f.o)ENUM[f.k]=f.o.map(o=>o[0]);});}
function hashKeys(){return Object.keys(PAGE.blank()).filter(k=>!PRIVATE_KEYS.includes(k));}
function encodeHash(s){const o={};hashKeys().forEach(k=>o[k]=s[k]);return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/,"");}
function decodeHash(h){try{return JSON.parse(decodeURIComponent(escape(atob(h))));}catch(e){return null;}}
/* Type- and enum-safe merge of untrusted input (hash, storage, station patches) onto a base state. */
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
const STORE={getItem(k){try{return localStorage.getItem(k);}catch(e){return null;}},setItem(k,v){try{localStorage.setItem(k,v);}catch(e){}}};
/* Saved form: current key first; otherwise migrate the first legacy key found (legacy entry is left untouched). */
function readSaved(store){
  const parse=k=>{try{const o=JSON.parse(store.getItem(k)||"null");return o&&typeof o==="object"&&!Array.isArray(o)?o:null;}catch(e){return null;}};
  const cur=parse(PAGE.lsKey);if(cur)return merge(PAGE.blank(),cur);
  for(const k of PAGE.legacyKeys||[]){const old=parse(k);if(old){const m=merge(PAGE.blank(),old);store.setItem(PAGE.lsKey,JSON.stringify(m));return m;}}
  return null;
}
function loadState(store){
  const m=location.hash.match(/^#s=([A-Za-z0-9+/]+)$/);const saved=readSaved(store||STORE);
  if(m){const h=decodeHash(m[1]);if(h){const b=merge(PAGE.blank(),h);if(saved){b.retailers=saved.retailers;b.notes=saved.notes;}return b;}}
  return saved||PAGE.presets[0].state();
}
function saveState(){STORE.setItem(PAGE.lsKey,JSON.stringify(S));try{history.replaceState(null,"","#s="+encodeHash(S));}catch(e){}}
