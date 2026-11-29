/* ================= Shared curator engine — self-tests =================
   runSelftests() is pure (used by ?selftest in the browser and by tools/kurator/test.mjs). */
function memStore(init){const m=Object.assign({},init||{});return {getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v);},dump:()=>m};}
function runSelftests(){
  const res=[],T=(name,cond,detail)=>res.push({name,ok:!!cond,detail}),near=(a,b,tol)=>Math.abs(a-b)<=tol;
  PAGE.tests(T,near);
  const g=PAGE.presets[0].state(),Dg=PAGE.derive(g);
  T("Hash: kodiranje ↔ dekodiranje brez zasebnih polj",(()=>{const h=decodeHash(encodeHash(Object.assign({},g,{notes:"x",retailers:"y"})));return h&&!("notes" in h)&&!("retailers" in h)&&JSON.stringify(merge(PAGE.blank(),h).prio)===JSON.stringify(g.prio);})());
  T("Hash: neveljavna vrednost se zavrne",(()=>{const k=Object.keys(ENUM).find(k=>k!=="promptLang")||"promptLang";const bad=Object.assign({},g,{[k]:"<x>"});return merge(PAGE.blank(),bad)[k]!=="<x>";})());
  const env={schema_version:2,category:PAGE.category,generated_at:"2026-11-28",currency:"EUR",models:[PAGE.sampleModel]};
  const ok=validateResult(extractJson("Poročilo...\n```json\n"+JSON.stringify(env)+"\n```").obj);
  T("Uvoz: vzorec je veljaven",ok.ok&&ok.models.length===1,ok.errors.join("; "));
  T("Uvoz: vzorec prestane trde zahteve profila",PAGE.check(PAGE.sampleModel,g,Dg).every(x=>x.ok!==false),PAGE.check(PAGE.sampleModel,g,Dg).filter(x=>x.ok===false).map(x=>x.t).join("; "));
  T("Uvoz: napačen JSON zavrnjen",!!extractJson("```json\n{models:[}\n```").err);
  T("Uvoz: manjkajoča polja zavrnjena",!validateResult({models:[{brand:"A"}]}).ok);
  T("Uvoz: napačen tip in enum odkrita",(()=>{const m=Object.assign({},PAGE.sampleModel,{status:"maybe",[PAGE.reqNum[0]]:"veliko"});const v=validateResult({models:[m]});return !v.ok&&/status/.test(v.errors[0])&&v.errors[0].includes(PAGE.reqNum[0]);})());
  T("Uvoz: rezultat druge kategorije zavrnjen",(()=>{const other=PAGE.category==="pc"?"sensor":"pc";const v=validateResult(Object.assign({},env,{category:other}));return !v.ok&&v.wrongCategory;})());
  T("Uvoz: slab model odkrit",PAGE.check(Object.assign({},PAGE.sampleModel,PAGE.badPatch),g,Dg).some(x=>x.ok===false));
  const p=PAGE.buildPrompt(g,Dg);
  T("Poziv vsebuje 10 razdelkov in shemo",["## 1.","## 2.","## 3.","## 4.","## 5.","## 6.","## 7.","## 8.","## 9.","## 10.","\"models\""].every(x=>p.includes(x)));
  T("Poziv: vsaka trda zahteva ima oznako »Kategorija: «",(()=>{const all={};PAGE.prio.forEach(x=>all[x.k]=2);const s2=Object.assign(PAGE.blank(),g,{refurb:true,b2b:true,prio:all});
    const bad=[Dg,PAGE.derive(PAGE.blank()),PAGE.derive(s2)].flatMap(D=>D.hard).filter(h=>!/^[A-Z][A-Za-z0-9 /()-]*: /.test(h));return bad.length?bad[0]:true;})()===true);
  T("Poziv: skupna ovojnica JSON s kategorijo",(()=>{const r=PAGE.resultSchema(g);return r.schema_version===2&&r.category===PAGE.category&&Array.isArray(r.models)&&"open_questions" in r;})());
  T("Povzetek in vrstica delujeta s praznim obrazcem",(()=>{const b=PAGE.blank(),Db=PAGE.derive(b);return Array.isArray(PAGE.rail(Db,b))&&Array.isArray(PAGE.mbar(Db,b));})());
  T("Prevzem nikoli ne spremeni opomb ali trgovcev",(()=>{const s=Object.assign(PAGE.blank(),{notes:"moje",retailers:"moji"});const a=applyPatch(s,{notes:"tuje",retailers:"tuji",prio:{}});return a.notes==="moje"&&a.retailers==="moji";})());
  T("Shranjeno stanje: stari ključ se preseli, stari ostane",(()=>{if(!(PAGE.legacyKeys||[]).length)return true;
    const old=Object.assign({},g,{notes:"stare opombe"});const st=memStore({[PAGE.legacyKeys[0]]:JSON.stringify(old)});const r=readSaved(st);
    return r&&r.notes==="stare opombe"&&JSON.parse(st.dump()[PAGE.lsKey]).notes==="stare opombe"&&st.dump()[PAGE.legacyKeys[0]]===JSON.stringify(old);})());
  T("Postaja: zapis se ne ponavlja brez spremembe",(()=>{const st=memStore();const v=PAGE.stationExport(g,Dg);return writeStation(st,PAGE.category,v)&&!writeStation(st,PAGE.category,JSON.parse(JSON.stringify(v)));})());
  return res;
}
function selftest(){
  const res=runSelftests(),pass=res.filter(r=>r.ok).length;
  console.group(`${PAGE.category} selftest: ${pass}/${res.length}`);res.forEach(r=>console[r.ok?"log":"error"]((r.ok?"✓ ":"✗ ")+r.name,r.detail!==undefined?r.detail:""));console.groupEnd();
  const el=$("#selftest");el.classList.add("show");
  el.innerHTML=`<div class="wmsg ${pass===res.length?"info":""}"><b>Samotest: ${pass}/${res.length}</b><br>${res.map(r=>`${r.ok?"✓":"✗"} ${esc(r.name)}${r.ok||r.detail===undefined?"":" — "+esc(r.detail)}`).join("<br>")}</div>`;
  return {pass,total:res.length};
}
