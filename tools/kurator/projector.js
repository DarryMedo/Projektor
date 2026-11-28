/* ================= Projector curator (index.html) — calculations ================= */

/* ================= Calculation engine (pure functions) ================= */
const AR={"16:9":16/9,"16:10":1.6,"21:9":64/27,"4:3":4/3};
const SURF={wall:{gain:0.9,en:"painted white wall"},matte:{gain:1.0,en:"matte white screen"},grey:{gain:0.8,en:"grey screen"},
  alr:{gain:1.0,en:"ALR (ambient-light-rejecting) screen"},ustalr:{gain:0.8,en:"UST-specific ALR screen"},custom:{gain:null,en:"custom surface"}};
const AMB={dark:{nits:50,sl:"temno",en:"a fully controlled, dark room"},dim:{nits:90,sl:"zatemnjeno",en:"a dim room with low lighting"},
  moderate:{nits:175,sl:"zmerno",en:"a room with moderate ambient light (lights on, curtains)"},bright:{nits:325,sl:"svetlo",en:"a bright room with daylight"}};
const NITS_PER_FL=3.426;
const DERATE={eco:0.75,color:0.75,age:0.8};
const RES=[
  {id:"wxga",lab:"WXGA",en:"WXGA (1280×800)",px:1280,rank:1},
  {id:"1080p",lab:"1080p",en:"1080p (1920×1080)",px:1920,rank:2},
  {id:"wuxga",lab:"WUXGA",en:"WUXGA (1920×1200)",px:1920,rank:2},
  {id:"4ke",lab:"4K (pomik pik)",en:"4K-enhanced / pixel-shift (3840×2160 perceived)",px:3840,rank:3},
  {id:"4kn",lab:"nativni 4K",en:"native 4K (≥3840×2160 native panel)",px:3840,rank:4}];
const resById=id=>RES.find(r=>r.id===id);

function aspectRatio(aspect,customAR){return aspect==="custom"?(customAR>0?customAR:null):(AR[aspect]||null);}
function imageSize(wallW,wallH,ar,mode,manualW){
  if(!ar)return null;
  if(mode==="manual"){return manualW>0?{w:manualW,h:manualW/ar}:null;}
  if(!(wallW>0&&wallH>0))return null;
  const w=Math.min(wallW,wallH*ar);return {w,h:w/ar};
}
function throwWindow(dMin,dMax,w){if(!(w>0&&dMax>0))return null;const mn=dMin>0?dMin:0;if(mn>dMax)return null;return {min:mn/w,max:dMax/w};}
function distanceAt(tr,w){return tr*w;}
function throwClass(tr){return tr<0.4?"ust":tr<1?"short":tr<=2?"standard":"long";}
const TCLASS={ust:{sl:"ultra kratka (UST)",en:"ultra-short-throw",lo:0,hi:0.4},short:{sl:"kratka",en:"short-throw",lo:0.4,hi:1},standard:{sl:"standardna",en:"standard-throw",lo:1,hi:2},long:{sl:"dolga",en:"long-throw",lo:2,hi:99}};
function classesInWindow(t){return Object.keys(TCLASS).filter(k=>TCLASS[k].lo<=t.max&&TCLASS[k].hi>=t.min);}
function requiredLumens(nits,areaM2,gain){return nits*areaM2*Math.PI/gain;}
function nitsToFl(n){return n/NITS_PER_FL;}
function flToNits(f){return f*NITS_PER_FL;}
function pitchLimit(distM,arcmin){return distM*Math.tan(arcmin/60*Math.PI/180);} /* metres per pixel */
function pxNeeded(widthM,distM,arcmin){return widthM/pitchLimit(distM,arcmin);}
function resClassFor(px,ar){
  const order=["wxga",(ar&&Math.abs(ar-1.6)<0.01)?"wuxga":"1080p","4ke","4kn"];
  for(const id of order){if(resById(id).px>=px)return {cls:resById(id),over:false};}
  return {cls:resById("4kn"),over:true};
}
function shiftPct(offCm,dimM){return dimM>0?Math.abs(offCm||0)/100/dimM*100:0;}
function ceil100(x){return Math.ceil(x/100)*100;}
function parseThr(t){const n=String(t).replace(/~/g,"").replace(/,/g,".").split(/[–-]/).map(parseFloat).filter(isFinite);return n.length?{min:n[0],max:n[n.length-1]}:null;}
function rangesOverlap(a,b){return a.min<=b.max+1e-9&&a.max>=b.min-1e-9;}
function lampTco(hours){const swaps=Math.floor(hours/4000);return {swaps,cost:swaps*200};} /* same rule as projektorji-capex.html */

/* ================= Calibration examples (archived, Aug 2026 — NOT live data) ================= */
const CALIBRATION_EXAMPLES=[
  {name:"ViewSonic PS502W",src:"lamp",res:"WXGA",tech:"DLP",thr:"0,52",lm:4000,vat:479},
  {name:"Acer S1386WH",src:"lamp",res:"WXGA",tech:"DLP",thr:"0,52",lm:3600,vat:483},
  {name:"InFocus IN0046ST",src:"lamp",res:"WXGA",tech:"DLP",thr:"0,52",lm:4300,vat:659},
  {name:"Epson EB-W56S",src:"lamp",res:"WXGA",tech:"3LCD",thr:"0,60–0,81",lm:3700,vat:706},
  {name:"Acer H6518STi",src:"lamp",res:"Full HD",tech:"DLP",thr:"0,50",lm:3500,vat:799},
  {name:"ViewSonic LSD300W-ST",src:"led",res:"WXGA",tech:"DLP",thr:"0,49",lm:3300,vat:838},
  {name:"BenQ MW809STH",src:"lamp",res:"WXGA",tech:"DLP",thr:"0,49",lm:3600,vat:852},
  {name:"Optoma ZW350ST",src:"laser",res:"WXGA",tech:"DLP",thr:"0,521",lm:3600,vat:1172},
  {name:"Optoma GT2000HDR",src:"laser",res:"Full HD",tech:"DLP",thr:"0,496",lm:3500,vat:1229},
  {name:"Optoma ZH350ST",src:"laser",res:"Full HD",tech:"DLP",thr:"0,496",lm:3500,vat:1348},
  {name:"ViewSonic LS610WH",src:"led",res:"WXGA",tech:"DLP",thr:"~0,49",lm:4000,vat:1425},
  {name:"Optoma UHZ36STe",src:"laser",res:"4K UHD",tech:"DLP",thr:"0,496",lm:4000,vat:1545},
  {name:"Epson EB-L210SW",src:"laser",res:"WXGA",tech:"3LCD",thr:"0,48–0,65",lm:4000,vat:1549},
  {name:"Epson EB-L210SF",src:"laser",res:"Full HD",tech:"3LCD",thr:"0,45–0,61",lm:4000,vat:1732},
  {name:"Optoma GT2100HDR",src:"laser",res:"Full HD",tech:"DLP",thr:"0,496",lm:4200,vat:1799},
  {name:"Optoma ZH451ST",src:"laser",res:"Full HD",tech:"DLP",thr:"0,496",lm:4200,vat:1829},
  {name:"Optoma ZH450ST",src:"laser",res:"Full HD",tech:"DLP",thr:"0,496",lm:4200,vat:1840},
  {name:"Optoma UHZ35ST",src:"laser",res:"4K UHD",tech:"DLP",thr:"0,496",lm:3500,vat:1990},
  {name:"ViewSonic LSD400HD-ST",src:"laser",res:"Full HD",tech:"DLP",thr:"0,50",lm:4000,vat:2225},
  {name:"Panasonic PT-TMZ400",src:"laser",res:"WUXGA",tech:"3LCD",thr:"0,43–0,54",lm:4000,vat:2290}];
const ARCH_RES_RANK={"WXGA":1,"Full HD":2,"WUXGA":2,"4K UHD":3};

/* ================= Priorities ================= */

const PROJ_PRIO=[
  {k:"lightsrc",t:"Laserski ali LED vir svetlobe",d:"Brez menjave žarnic, 20.000 h+",en:"laser or LED light source (no lamp)"},
  {k:"zoom",t:"Optični zoom",d:"Fino umerjanje velikosti slike",en:"optical zoom (≥ 1.1×)"},
  {k:"motor",t:"Motorizirana leča s spominom",d:"Zoom, fokus in premik na daljinec",en:"motorized lens (zoom/focus/shift) with lens memory"},
  {k:"shift",t:"Premik leče",d:"Poravnava brez trapezne korekcije",en:"optical lens shift (vertical and/or horizontal)"},
  {k:"tech",t:"Prednostna tehnologija",d:"Izbrana zgoraj",en:null},
  {k:"hdr",t:"HDR",d:"HDR10 / HLG za video",en:"HDR10/HLG support"},
  {k:"color",t:"Barvna natančnost",d:"Rec.709 / DCI-P3, umerjen način",en:"high colour accuracy (near-full Rec.709, ideally wide DCI-P3) with a calibrated preset"},
  {k:"contrast",t:"Visok nativni kontrast",d:"Globlje črne v temnem prostoru",en:"high native (not dynamic) contrast"},
  {k:"quiet",t:"Tiho delovanje",d:"≤ 30 dB v eco načinu",en:"low fan noise (≤ 30 dB in eco mode)"},
  {k:"sealed",t:"Zaprta optika",d:"Odpornost na prah",en:"sealed optical engine / dust-resistant design"},
  {k:"service",t:"Servisna mreža v regiji",d:"Pooblaščen servis v državi nakupa",en:"authorized service network in the purchase country"},
  {k:"warranty",t:"Garancija ≥ 3 leta",d:"Tudi za vir svetlobe",en:"warranty ≥ 3 years (or extendable), covering the light source"}];

/* ================= Derive requirements ================= */

function deriveProjector(s){
  const D={rows:[],hard:[],soft:[],warn:[],missing:[],weights:null};
  const C=Object.assign({},countryOf(s.country),{shops:retailersFor("projector",s.country)});D.country=C;
  const ar=aspectRatio(s.aspect,s.customAR);D.ar=ar;
  const img=imageSize(s.wallW,s.wallH,ar,s.sizeMode,s.manualW);D.img=img;
  if(s.sizeMode==="fill"){if(!(s.wallW>0))D.missing.push("širina stene");if(!(s.wallH>0))D.missing.push("višina stene");}
  else if(!(s.manualW>0))D.missing.push("širina slike");
  if(!(s.dMax>0))D.missing.push("največja razdalja");
  if(!(s.viewTyp>0))D.missing.push("razdalja gledanja");
  if(!(s.budMax>0))D.missing.push("proračun do");
  if(!/^\d{4}-\d{2}$/.test(s.purchase||""))D.missing.push("mesec nakupa");
  if(s.aspect==="custom"&&!ar)D.missing.push("razmerje po meri");

  if(img){
    D.area=img.w*img.h;D.diag=Math.hypot(img.w,img.h);D.diagIn=D.diag/0.0254;
    if(s.sizeMode==="manual"){
      if(s.wallW>0&&img.w>s.wallW+1e-6)D.warn.push({s:"s1",t:`Slika (${nf(img.w,2)} m) je širša od stene (${nf(s.wallW,2)} m).`});
      if(s.wallH>0&&img.h>s.wallH+1e-6)D.warn.push({s:"s1",t:`Slika (${nf(img.h,2)} m) je višja od stene (${nf(s.wallH,2)} m).`});
    }
    D.rows.push({k:"Velikost slike",v:`${nf(img.w,2)} × ${nf(img.h,2)} m · ${nf(D.diagIn,0)}″`,type:"info",
      how:s.sizeMode==="fill"?`<code>širina = min(stena ${nf(s.wallW,2)}, višina ${nf(s.wallH,2)} × ${nf(ar,3)}) = ${nf(img.w,3)} m</code>; višina = širina ÷ razmerje.`:`Ročno vnesena širina; višina = širina ÷ ${nf(ar,3)}.`,
      why:"Vse naslednje zahteve izhajajo iz širine in površine slike."});
  }
  if(s.dMin>0&&s.dMax>0&&s.dMin>s.dMax)D.warn.push({s:"s1",t:"Najmanjša razdalja je večja od največje."});
  const tw=img?throwWindow(s.dMin,s.dMax,img.w):null;D.tw=tw;
  if(tw){
    const cls=classesInWindow(tw);D.tclasses=cls;
    const vtxt=(tw.min>0?nf(tw.min,2)+"–":"≤ ")+nf(tw.max,2)+":1";
    D.rows.push({k:"Projekcijsko razmerje",v:vtxt,type:"hard",
      how:`<code>razmerje = razdalja ÷ širina = ${nf(s.dMax,2)} ÷ ${nf(img.w,2)} = ${nf(tw.max,3)}</code>${tw.min>0?`; spodnja meja ${nf(s.dMin,2)} ÷ ${nf(img.w,2)} = ${nf(tw.min,3)}`:""}. Ustrezni razredi leč: ${cls.map(c=>TCLASS[c].sl).join(", ")}. Zoom leča ustreza, če kateri koli del njenega razpona pade v interval.`,
      why:"Če razmerje leče ni v tem intervalu, slika pri dovoljeni razdalji ne bo prave velikosti."});
    if(tw.max<0.4)D.warn.push({s:"sD",t:`Pri ${nf(s.dMax,1)} m razdalje in ${nf(img.w,1)} m širine potrebujete razmerje ≤ ${nf(tw.max,2)} — ustrezajo le ultra kratkorazdaljni (UST) projektorji.`});
    else if(tw.max<1)D.warn.push({s:"sD",info:true,t:`Pri ${nf(s.dMax,1)} m razdalje in ${nf(img.w,1)} m širine potrebujete razmerje ≤ ${nf(tw.max,2)} — standardni projektorji odpadejo.`});
    if(tw.min>0&&tw.max-tw.min<0.05)D.warn.push({s:"sD",t:"Interval razmerja je zelo ozek — skoraj nujen je zoom ali prilagodljiva namestitev."});
    const trEx=Math.min(Math.max(0.49,tw.min),tw.max);D.trEx=trEx;
    D.hard.push(`Throw ratio: at an image width of ${ef(img.w,2)} m the lens must be able to reach a throw ratio ${tw.min>0?`between ${ef(tw.min,2)}:1 and ${ef(tw.max,2)}:1`:`of ${ef(tw.max,2)}:1 or less`} (lens-to-screen distance ${tw.min>0?ef(s.dMin,2)+"–":"≤ "}${ef(s.dMax,2)} m). For zoom lenses, any part of the throw range overlapping this window qualifies. Verify with the manufacturer's throw calculator at exactly this width.`);
    if(s.mount==="ust")D.hard.push("Ultra-short-throw design (note: UST throw distance is usually quoted from the screen to the back or front of the chassis — state which).");
  }
  // brightness
  const gain=s.surface==="custom"?s.customGain:SURF[s.surface].gain;D.gain=gain;
  const boost=["text","interactive"].includes(s.content)?1.2:1;
  const nits=s.nitsOverride>0?s.nitsOverride:AMB[s.ambient].nits*boost;D.nits=nits;
  if(s.surface==="custom"&&!(gain>0))D.missing.push("gain površine");
  if(s.surface==="ustalr"&&s.mount!=="ust")D.warn.push({s:"s1",t:"UST ALR platno deluje le z ultra kratkorazdaljnim projektorjem, ki sveti od spodaj."});
  if(img&&gain>0){
    const req=requiredLumens(nits,D.area,gain);D.reqLm=req;D.hardLm=ceil100(req);
    const parts=[];let f=1;if(s.deEco){f*=DERATE.eco;parts.push("eco × 0,75");}if(s.deColor){f*=DERATE.color;parts.push("barvni način × 0,75");}if(s.deAge){f*=DERATE.age;parts.push("staranje × 0,8");}
    D.derate=f;D.targetLm=ceil100(req/f);
    D.rows.push({k:"Ciljna svetlost slike",v:`${nf(nits,0)} nitov · ${nf(nitsToFl(nits),1)} fL`,type:"info",
      how:s.nitsOverride>0?"Ročno vnesena vrednost.":`Okolica »${AMB[s.ambient].sl}« = ${AMB[s.ambient].nits} nitov${boost>1?" × 1,2 (besedilo / interaktivno)":""}. <code>fL = nit ÷ 3,426</code>.`,
      why:"Svetlejši prostor sliko »spere«; za enak kontrast mora biti slika svetlejša."});
    D.rows.push({k:"Najmanjši svetlobni tok",v:`≥ ${nf(D.hardLm,0)} ANSI lm`,type:"hard",
      how:`<code>lm = nit × površina × π ÷ gain = ${nf(nits,0)} × ${nf(D.area,2)} m² × π ÷ ${nf(gain,2)} = ${nf(req,0)}</code>, zaokroženo navzgor na 100.`,
      why:"To je svetlost ob prvem vklopu v najsvetlejšem načinu — manj ne doseže cilja niti nov."});
    if(f<1)D.rows.push({k:"Priporočen tok v specifikaciji",v:`≥ ${nf(D.targetLm,0)} ANSI lm`,type:"soft",
      how:`<code>${nf(req,0)} ÷ (${parts.join(", ")}) = ${nf(req,0)} ÷ ${nf(f,3)} = ${nf(req/f,0)}</code>`,
      why:"Rezerva, da slika doseže cilj tudi v eco/barvnem načinu in po letih delovanja."});
    D.hard.push(`Brightness: manufacturer-rated ≥ ${ef(D.hardLm)} ANSI / ISO 21118 lumens (image ${ef(D.area,2)} m², target ${ef(nits)} nits ≈ ${ef(nitsToFl(nits),1)} fL, surface gain ${ef(gain,2)}).`);
    if(f<1)D.soft.push({w:3,t:`Brightness headroom: prefer ≥ ${ef(D.targetLm)} ANSI lumens rated, so the target is still met after derating (${[s.deEco&&"eco mode −25 %",s.deColor&&"colour-accurate mode −25 %",s.deAge&&"light-source ageing −20 %"].filter(Boolean).join(", ")}).`});
    if(D.hardLm>12000)D.warn.push({s:"sD",t:"Zahtevani tok presega 12.000 lm — razmislite o manjši sliki, temnejšem prostoru ali več projektorjih."});
  }
  // resolution
  const resHardByContent=["text","interactive","mixed"].includes(s.content);
  let minRes=null,minResHard=false;
  if(img&&s.viewTyp>0){
    const n2=pxNeeded(img.w,s.viewTyp,2),n1=pxNeeded(img.w,s.viewTyp,1);
    const c2=resClassFor(n2,ar),c1=resClassFor(n1,ar);D.res2=c2;D.res1=c1;D.n1=n1;D.n2=n2;
    minRes=c2.cls;minResHard=resHardByContent;
    D.rows.push({k:"Najnižja ločljivost",v:c2.cls.lab+(c2.over?" (meja presežena)":""),type:resHardByContent?"hard":"soft",
      how:`Pri ${nf(s.viewTyp,1)} m in toleranci 2′: <code>velikost piksla ≤ ${nf(s.viewTyp,1)} m × tan(2′) = ${nf(pitchLimit(s.viewTyp,2)*1000,2)} mm</code> → <code>${nf(img.w,2)} m ÷ ${nf(pitchLimit(s.viewTyp,2)*1000,2)} mm = ${nf(n2,0)} px</code> vodoravno.`,
      why:resHardByContent?"Pri besedilu in interaktivni vsebini je mreža pik moteča — zato obvezno.":"Pri videu je mreža pik manj opazna — zato le zaželeno."});
    D.rows.push({k:"Idealna ločljivost",v:c1.cls.lab+(c1.over?" (meja presežena)":""),type:"soft",
      how:`Meja ostrine vida 1′: <code>${nf(img.w,2)} m ÷ ${nf(pitchLimit(s.viewTyp,1)*1000,2)} mm = ${nf(n1,0)} px</code>.${s.viewNear>0?` Za najbližjega gledalca (${nf(s.viewNear,1)} m) bi bilo potrebnih ${nf(pxNeeded(img.w,s.viewNear,1),0)} px.`:""}`,
      why:"Nad to ločljivostjo gledalec na tipični razdalji razlike ne vidi več."});
    if(c1.cls.id!==c2.cls.id)D.soft.push({w:2,t:`Resolution: ideally ${c1.cls.en} (1-arcminute acuity at ${ef(s.viewTyp,1)} m needs ≈ ${ef(n1)} horizontal pixels).`});
  }
  if(s.resMin!=="auto"){const u=resById(s.resMin);if(!minRes||u.rank>=minRes.rank||!minResHard){minRes=u;}minResHard=true;
    D.rows.push({k:"Ločljivost (vaša izbira)",v:u.lab,type:"hard",how:"Izbrano v koraku 05.",why:"Ročno določen najnižji razred je obvezen."});}
  D.minRes=minRes;D.minResHard=minResHard;
  if(minRes){(minResHard?D.hard:D.soft).push(minResHard?`Resolution: at least ${minRes.en}.`:{w:2,t:`Resolution: prefer at least ${minRes.en}.`});}
  // lens shift
  if(img&&((s.offV||0)!==0||(s.offH||0)!==0)){
    const v=shiftPct(s.offV,img.h),h=shiftPct(s.offH,img.w);D.shift={v,h};
    D.rows.push({k:"Premik leče",v:`V ${nf(v,0)} % · H ${nf(h,0)} %`,type:s.prio.shift===2?"hard":"soft",
      how:`<code>premik = odmik ÷ višina (širina) slike = ${nf(s.offV||0,0)} cm ÷ ${nf(img.h*100,0)} cm</code>; vodoravno ${nf(s.offH||0,0)} cm ÷ ${nf(img.w*100,0)} cm.`,
      why:"Brez optičnega premika je potrebna trapezna korekcija, ki zmanjša efektivno ločljivost."});
    if(v>0||h>0){const t=`Lens shift: needs about ${ef(v)} % vertical and ${ef(h)} % horizontal shift (relative to image height/width, from the lens's nominal position).`;
      if(s.prio.shift===2)D.hard.push(t);else D.soft.push({w:2,t});
      if(v+h>15)D.warn.push({s:"s1",info:true,t:`Brez premika leče bi trapezna korekcija za ~${nf(v+h,0)} % odrezala del ločljivosti.`});}
  }
  // noise
  if(s.noiseMax>0){D.hard.push(`Noise: fan noise ≤ ${ef(s.noiseMax)} dB in the operating mode that still meets the brightness requirement.`);
    D.rows.push({k:"Hrup",v:`≤ ${nf(s.noiseMax,0)} dB`,type:"hard",how:"Vnesena meja.",why:"Ventilator je v tihem prostoru pogosto glavna pritožba."});}
  else if(s.viewNear>0&&s.viewNear<=2&&!s.prio.quiet){D.soft.push({w:1,t:"Noise: viewers are within ~2 m of the unit — prefer ≤ 30 dB in eco mode."});
    D.rows.push({k:"Hrup",v:"≤ 30 dB (eco)",type:"soft",how:`Najbližji gledalec ${nf(s.viewNear,1)} m ≤ 2 m.`,why:"Gledalci blizu enote slišijo ventilator."});}
  // runtime / TCO
  if(s.hpd>0&&s.dpy>0&&s.life>0){
    const H=s.hpd*s.dpy*s.life;D.hours=H;const lt=lampTco(H);D.lamp=lt;
    const P=(D.targetLm||D.hardLm||3000)*0.07;const kwh=H*P/1000;D.energy={P,kwh,cost:s.kwh>0?kwh*s.kwh:null};
    D.rows.push({k:"Obratovalne ure",v:`${nf(H,0)} h`,type:H>10000?"soft":"info",
      how:`<code>${nf(s.hpd,1)} h × ${nf(s.dpy,0)} dni × ${nf(s.life,0)} let = ${nf(H,0)} h</code>. Žarnica: ${lt.swaps} menjav × 200 € = ${nf(lt.cost,0)} € (pravilo iz CAPEX strani: 1 menjava na 4.000 h).`,
      why:H>10000?"Nad ~10.000 h je laser/LED skoraj vedno cenejši in zanesljivejši.":"Pri manj urah je žarnica še lahko smiselna."});
    if(D.energy.cost!=null)D.rows.push({k:"Elektrika (ocena)",v:`~${nf(D.energy.cost,0)} ${s.currency}`,type:"info",
      how:`<code>${nf(H,0)} h × ~${nf(P,0)} W ÷ 1000 × ${nf(s.kwh,2)} = ${nf(D.energy.cost,0)}</code> (~0,07 W na lumen, groba ocena).`,why:"Za primerjavo celotnega stroška lastništva."});
    if(H>10000&&s.prio.lightsrc!==2)D.soft.push({w:3,t:`Light source: ${ef(H)} operating hours over ${ef(s.life)} years — strongly prefer laser or LED rated ≥ 20,000 h; a lamp model would need ~${lt.swaps} lamp replacements.`});
  }
  // budget
  if(s.budMax>0){
    const eff=s.accIncl?s.budMax*0.85:s.budMax;D.budEff=eff;
    D.hard.push(`Price: ≤ ${ef(eff)} ${s.currency} including VAT for the projector${s.accIncl?` (total budget ${ef(s.budMax)} ${s.currency} includes mount, screen and cabling; ~15 % reserved)`:""}, at a reputable retailer in ${C.en}.`);
    D.rows.push({k:"Cena projektorja",v:`≤ ${nf(eff,0)} ${s.currency}`,type:"hard",how:s.accIncl?`<code>${nf(s.budMax,0)} × 0,85</code> (15 % za dodatke).`:"Zgornja meja proračuna z DDV.",why:"Izločitveni filter."});
    if(s.budMin>0){if(s.budMin>s.budMax)D.warn.push({s:"s6",t:"Spodnja meja proračuna je višja od zgornje."});
      else D.soft.push({w:1,t:`Budget range ${ef(s.budMin)}–${ef(s.budMax)} ${s.currency}: where possible, spread the 5 picks across this range rather than clustering at the top.`});}
  }
  // operation requirements
  const ops=[];
  if(s.operator==="unattended")ops.push("unattended / scheduled operation: network or RS-232 control plus direct power-on or auto power-on on signal");
  if(s.h247)ops.push("rated for 24/7 continuous operation");
  if(s.portrait)ops.push("portrait / 360° installation permitted by the manufacturer");
  if(s.lanctl)ops.push("LAN and/or RS-232 control (PJLink or similar)");
  if(s.hdbaset)ops.push("HDBaseT input");
  if(s.usbpow)ops.push("USB power output for a media player/stick");
  if(s.lowlag)ops.push("input lag ≤ 30 ms (1080p/60)");
  if(s.td3)ops.push("3D support");
  if(s.hdmi>0)ops.push(`at least ${s.hdmi} HDMI input${s.hdmi>1?"s":""}`);
  if(s.mount==="rear")ops.push("rear-projection mode (image flip)");
  if(s.mount==="ceiling")ops.push("ceiling mounting supported (image flip)");
  ops.forEach(o=>D.hard.push("Operation: "+o+"."));
  if(ops.length)D.rows.push({k:"Upravljanje in priključki",v:`${ops.length} zahtev`,type:"hard",how:esc(ops.join("; ")),why:"Obkljukano v koraku 04."});
  if(s.dusty&&s.prio.sealed!==2)D.soft.push({w:2,t:"Environment is dusty/warm: prefer sealed optics and filterless designs."});
  // priorities
  PROJ_PRIO.forEach(p=>{const v=s.prio[p.k];if(!v)return;
    let en=p.en;if(p.k==="tech"){if(s.techPref==="any")return;en=`${s.techPref} imaging technology`;}
    if(p.k==="service")en=`authorized service network in ${C.en}`;
    if(v===2)D.hard.push("Feature: "+en+".");else D.soft.push({w:p.k==="lightsrc"?3:2,t:"Feature: "+en+"."});});
  if(s.prio.tech&&s.techPref==="any")D.warn.push({s:"sD",info:true,t:"Prioriteta »tehnologija« je nastavljena, a tehnologija ni izbrana — upoštevana ne bo."});
  // weights
  const W={geometry:20,brightness:15,image:15,reliability:10,noise:5,tco:10,value:15,support:10};
  ["hdr","color","contrast"].forEach(k=>{if(s.prio[k])W.image+=5*s.prio[k];});
  if(s.prio.lightsrc||(D.hours>10000)){W.reliability+=10;W.tco+=5;}
  if(s.prio.quiet||s.noiseMax>0)W.noise+=10;
  if(s.prio.service||s.prio.warranty)W.support+=5;
  if(s.ambient==="bright"||s.ambient==="moderate")W.brightness+=10;
  if(s.prio.zoom||s.prio.shift||s.prio.motor)W.geometry+=5;
  const sum=Object.values(W).reduce((a,b)=>a+b,0);const Wn={};let acc=0;const keys=Object.keys(W);
  keys.forEach((k,i)=>{Wn[k]=i<keys.length-1?Math.round(W[k]/sum*100):0;acc+=Wn[k];});Wn[keys[keys.length-1]]=100-acc;
  D.weights=Wn;
  D.soft.sort((a,b)=>b.w-a.w);
  return D;
}

const WLAB={geometry:["Prileganje geometriji","fit to geometry (throw, zoom, shift)"],brightness:["Rezerva svetlosti","brightness headroom"],
  image:["Kakovost slike","image quality (contrast, colour, resolution, HDR)"],reliability:["Zanesljivost / ure","reliability & light-source life"],
  noise:["Hrup","noise"],tco:["Strošek lastništva","total cost of ownership"],value:["Vrednost za denar","value for money"],support:["Podpora v regiji","regional support & warranty"]};


/* ================= Prompt builder ================= */

const CONTENT_EN={video:"video and film",text:"presentations and text",art:"art and still images",interactive:"interactive content (touch / body tracking)",gaming:"gaming",mixed:"mixed content"};
const MOUNT_EN={ceiling:"ceiling-mounted",table:"table/shelf-mounted",floor:"floor-standing, projecting upward",rear:"rear-projection",ust:"ultra-short-throw placed close to the wall"};
function buildProjectorPrompt(s,D){
  const L=[];const P=t=>L.push(t);
  const C=D.country;const mon=monthLabel(s.purchase,"en");const ahead=monthsAhead(s.purchase);const today=now().toISOString().slice(0,10);
  P(`# Projector research brief${mon?` — ${mon}`:""}, ${C.en}`);P("");
  P("## 1. Role and task");
  P(`You are an independent projector market analyst with installer-level knowledge of projection optics. Find the **5 projector models most suitable** for the requirements below that are **purchasable in ${C.en}${mon?` on or around ${mon}`:""}**. Work from live sources, not memory.`);P("");
  P("## 2. Timing");
  P(`- Brief generated: ${today}.`);
  if(mon)P(`- Target purchase: ${s.purchase}${ahead>0?` (about ${ahead} month${ahead>1?"s":""} after this brief)`:ahead<0?" (in the past — treat as now)":" (now)"}.`);
  P("- Prefer models released or still sold at the purchase date. Check for announced successors, discontinuations and end-of-life notices.");
  if(ahead>0)P("- Because the purchase is in the future, also weigh announced and pre-order models and likely price movements; clearly label anything not yet shipping (status `announced` or `preorder`).");
  P("- Do not rely on training-data memory for prices, availability or specifications — verify every figure online on the day you run this research.");P("");
  P("## 3. Use case");
  const uc=[];
  if(D.img)uc.push(`A ${MOUNT_EN[s.mount]} projector must produce a ${ef(D.img.w,2)} × ${ef(D.img.h,2)} m (${ef(D.diagIn)}″, ${s.aspect==="custom"?ef(D.ar,2)+":1":s.aspect}) image on a ${SURF[s.surface].en}${s.surface==="custom"&&D.gain?` (gain ${ef(D.gain,2)})`:""}.`);
  uc.push(`The room is ${AMB[s.ambient].en}${s.lux>0?` (~${ef(s.lux)} lux measured)`:""} and the content is mainly ${CONTENT_EN[s.content]}.`);
  if(s.viewTyp>0)uc.push(`Viewers typically watch from ${ef(s.viewTyp,1)} m${s.viewNear>0?`, the nearest at ${ef(s.viewNear,1)} m`:""}.`);
  if(D.hours)uc.push(`It will run ${ef(s.hpd,1)} h/day, ${ef(s.dpy)} days/year for ${ef(s.life)} years (≈ ${ef(D.hours)} h in total)${s.operator==="unattended"?", largely unattended on a schedule":", switched on and off by staff"}.`);
  if(s.budMax>0)uc.push(`Budget: ${s.budMin>0?ef(s.budMin)+"–":"up to "}${ef(s.budMax)} ${s.currency} including VAT${s.accIncl?", accessories included":" for the projector alone"}.`);
  P(uc.join(" "));P("");
  P("## 4. Hard requirements — exclude any model that fails one");
  [...D.hard,`Availability: purchasable new${s.refurb?" or manufacturer-refurbished":""} from a retailer${s.b2b?" or B2B AV distributor":""} serving ${C.en}${mon?` by ${mon}`:""}.`]
    .forEach((h,i)=>P(`${i+1}. ${h}`));
  P("");
  P("## 5. Soft preferences and scoring");
  if(D.soft.length){P("Preferences, most important first:");D.soft.forEach(x=>P(`- ${x.t}`));}
  if(!s.prevgen)P("- Avoid previous-generation models when a current successor exists.");
  P("");P("Score each surviving model 0–100 using these weights:");P("");P("| Criterion | Weight |");P("|---|---|");
  Object.entries(D.weights).forEach(([k,v])=>P(`| ${WLAB[k][1]} | ${v} |`));P("");
  P("## 6. Room and image data");
  const rd=[];
  if(s.wallW>0&&s.wallH>0)rd.push(`Usable wall/screen area: ${ef(s.wallW,2)} × ${ef(s.wallH,2)} m.`);
  if(D.img)rd.push(`Target image: ${ef(D.img.w,2)} × ${ef(D.img.h,2)} m, area ${ef(D.area,2)} m², diagonal ${ef(D.diag,2)} m (${ef(D.diagIn)}″), aspect ${s.aspect==="custom"?ef(D.ar,3)+":1":s.aspect}.`);
  if(s.dMax>0)rd.push(`Lens-to-screen distance allowed: ${s.dMin>0?ef(s.dMin,2)+"–":"up to "}${ef(s.dMax,2)} m${D.tw?` → throw-ratio window ${D.tw.min>0?ef(D.tw.min,3)+"–":"≤ "}${ef(D.tw.max,3)}:1`:""}.`);
  if(D.tw&&D.img)rd.push(`Example: at ${ef(D.trEx,2)}:1 the lens would sit ${ef(distanceAt(D.trEx,D.img.w),2)} m from the screen.`);
  if((s.offV||0)!==0||(s.offH||0)!==0)rd.push(`Lens offset from image centre: ${ef(s.offV||0)} cm vertical (+ up), ${ef(s.offH||0)} cm horizontal.`);
  if(s.ceilH>0)rd.push(`Ceiling height: ${ef(s.ceilH,2)} m.`);
  rd.push(`Mounting: ${MOUNT_EN[s.mount]}. Surface: ${SURF[s.surface].en}${D.gain?`, gain ${ef(D.gain,2)}`:""}.`);
  rd.push(`Ambient: ${AMB[s.ambient].en}; target image brightness ${ef(D.nits)} nits (${ef(nitsToFl(D.nits),1)} fL).`);
  if(s.viewTyp>0)rd.push(`Viewing distance: typical ${ef(s.viewTyp,1)} m${s.viewNear>0?`, nearest ${ef(s.viewNear,1)} m`:""}.`);
  if(D.hours)rd.push(`Operating hours: ${ef(D.hours)} h over ${ef(s.life)} years${D.energy&&D.energy.cost!=null?`; electricity ${ef(s.kwh,2)} ${s.currency}/kWh`:""}.`);
  rd.forEach(x=>P(`- ${x}`));P("");
  P("## 7. Sources and method");
  P("Consult and cross-check, citing a URL for every figure:");
  P("- **Specification databases:** Projector Central (projector database and throw-distance calculator); manufacturer spec sheets and PDF manuals (Epson, BenQ, Optoma, ViewSonic, Sony, Panasonic, NEC/Sharp, Acer, Maxell, Christie, Barco, LG, XGIMI, Hisense, Vivitek) and the manufacturers' own throw calculators.");
  P("- **Reviews and measurements:** Projector Central reviews, ProjectorReviews.com, AVForums and other outlets with measured brightness, contrast and input lag.");
  const shops=(s.retailers||"").split(",").map(x=>x.trim()).filter(Boolean);
  P(`- **Prices and availability in ${C.en}:** ${shops.length?shops.join(", ")+"; also ":""}${C.shops.join(", ")}${s.b2b?", plus regional B2B AV distributors":""}.`);
  P("");P("Method:");
  P("1. Build a long-list of at least 20 candidates from the databases above.");
  P("2. Apply every hard requirement; drop failures and record why.");
  P(`3. For each survivor, verify the throw ratio with the manufacturer's calculator at exactly ${D.img?ef(D.img.w,2)+" m":"the target"} image width and record the resulting distance.`);
  P("4. Check current price and stock at regional retailers; record the date checked.");
  P("5. Score with the weights in section 5 and pick the top 5, spanning sensible price points where possible.");
  P("");P("Specification rules: use manufacturer ANSI / ISO 21118 lumens, never \"LED lumens\" or marketing lumens; distinguish native 4K from pixel-shift 4K; quote native (not dynamic) contrast when available; mark any value you could not verify.");P("");
  P("## 8. Output format");
  P("Return both:");
  P("1. **A short report** — ranking with 2–3 sentences per model, key trade-offs, a \"why not\" list of at least 5 notable rejected models, and risks/assumptions.");
  P("2. **One fenced JSON block** that matches this schema exactly (it is imported and machine-checked):");P("");
  P("```json");P(JSON.stringify(projResultSchema(s),null,2));P("```");P("");
  P("## 9. Quality bar");
  P("- Every number has a source URL. Do not invent models, prices or specifications.");
  P("- If fewer than 5 models meet all hard requirements, say so, return the ones that do, and name the single requirement whose relaxation would unlock the most suitable additional models (and which models it unlocks).");
  P("- Do not ask clarifying questions; state assumptions instead.");P("");
  if((s.notes||"").trim()){P("## Additional notes from the buyer");P(s.notes.trim());P("");}
  P("## 10. Output language");
  P(s.promptLang==="sl"?"Write the report in Slovenian. Keep the JSON keys and enum values in English.":"Write the report in English.");
  return L.join("\n");
}
function projResultSchema(s){return {generated_at:"YYYY-MM-DD",purchase_target:s.purchase||"YYYY-MM",region:s.country,currency:s.currency,
  models:[{rank:1,brand:"",model:"",model_code:"",release_date:"YYYY-MM",status:"shipping | preorder | announced | discontinued",
    light_source:"laser | led | lamp | hybrid",imaging:"3LCD | DLP | LCoS",native_resolution:"1920x1080",pixel_shift_4k:false,ansi_lumens:0,
    contrast_native:"",throw_ratio_min:0.0,throw_ratio_max:0.0,throw_distance_at_target_width_m:0.0,lens_shift_v_pct:"",lens_shift_h_pct:"",
    optical_zoom:1.0,noise_db_eco:0,light_source_life_h:0,inputs_control:[],warranty:"",price_incl_vat:0,price_source_url:"",
    price_checked_on:"YYYY-MM-DD",spec_source_url:"",score:0,score_breakdown:{},meets_all_hard_requirements:true,notes:""}],
  rejected:[{model:"",reason:""}],assumptions:[],open_questions:[]};}

/* ================= Import checks ================= */

function modelResRank(m){
  const r=String(m.native_resolution||"").match(/(\d{3,4})\s*[x×]\s*(\d{3,4})/);const w=r?+r[1]:0;
  if(w>=3800)return 4; if(m.pixel_shift_4k===true)return 3; if(w>=1900)return 2; if(w>=1200)return 1; return 0;
}
function checkModel(m,s,D){
  const out=[];const add=(ok,t)=>out.push({ok,t});
  const n=x=>typeof x==="number"&&isFinite(x);
  if(D.tw&&n(m.throw_ratio_min)&&n(m.throw_ratio_max)){
    const r={min:Math.min(m.throw_ratio_min,m.throw_ratio_max),max:Math.max(m.throw_ratio_min,m.throw_ratio_max)};
    const ok=rangesOverlap(r,D.tw);
    add(ok,`Razmerje ${nf(r.min,2)}${r.max!==r.min?"–"+nf(r.max,2):""}:1 ${ok?"pade v":"je izven"} ${D.tw.min>0?nf(D.tw.min,2)+"–":"≤ "}${nf(D.tw.max,2)}:1 → razdalja ${nf(distanceAt(Math.max(r.min,D.tw.min),D.img.w),2)} m`);
  } else add(null,"Razmerja ni mogoče preveriti");
  if(D.hardLm&&n(m.ansi_lumens))add(m.ansi_lumens>=D.hardLm,`${nf(m.ansi_lumens,0)} lm ${m.ansi_lumens>=D.hardLm?"≥":"<"} ${nf(D.hardLm,0)} lm`);
  if(D.budEff&&n(m.price_incl_vat))add(m.price_incl_vat<=D.budEff,`${nf(m.price_incl_vat,0)} ${s.currency} ${m.price_incl_vat<=D.budEff?"≤":">"} ${nf(D.budEff,0)} ${s.currency}`);
  if(D.minRes&&D.minResHard){const rr=modelResRank(m);if(rr)add(rr>=D.minRes.rank,`Ločljivost ${m.native_resolution}${m.pixel_shift_4k?" + pomik pik":""} ${rr>=D.minRes.rank?"≥":"<"} ${D.minRes.lab}`);else add(null,"Ločljivosti ni mogoče preveriti");}
  if(s.prio.lightsrc===2&&m.light_source)add(["laser","led"].includes(String(m.light_source).toLowerCase()),`Vir svetlobe: ${m.light_source}`);
  if(s.prio.tech===2&&s.techPref!=="any"&&m.imaging)add(String(m.imaging).toUpperCase()===s.techPref.toUpperCase(),`Tehnologija: ${m.imaging}`);
  if(s.noiseMax>0&&n(m.noise_db_eco))add(m.noise_db_eco<=s.noiseMax,`Hrup ${nf(m.noise_db_eco,0)} dB`);
  if(m.status&&!/shipping/i.test(m.status))add(null,`Status: ${m.status}`);
  return out;
}

/* ================= Page extras: side view, archive panel ================= */

function drawSide(D,s){
  const svg=$("#sideSvg");const title='<title id="sideTitle">Stranski pogled: projektor, razdalja in slika</title>';
  if(!D.img||!(s.dMax>0)){svg.innerHTML=title+'<text x="170" y="95" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="11" fill="var(--faint)">Vnesite mere stene in razdaljo</text>';return;}
  const wallX=318,cy=78;const k=Math.min(270/s.dMax,120/D.img.h);
  const ih=D.img.h*k,top=cy-ih/2,bot=cy+ih/2;const px=wallX-s.dMax*k;
  const ly=Math.max(8,Math.min(150,cy-(s.offV||0)/100*k));
  const pmin=s.dMin>0?wallX-s.dMin*k:null;
  let g=title+`<line x1="${wallX}" y1="4" x2="${wallX}" y2="156" stroke="var(--hair-strong)" stroke-width="2"/>`+
    `<polygon points="${px},${ly} ${wallX},${top} ${wallX},${bot}" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width=".8" opacity=".9"/>`+
    `<rect x="${wallX-4}" y="${top}" width="4" height="${ih}" fill="var(--accent)"/>`+
    `<rect x="${px-22}" y="${ly-7}" width="22" height="14" rx="2" fill="var(--ink)"/>`;
  if(pmin!=null)g+=`<line x1="${pmin}" y1="${ly-12}" x2="${pmin}" y2="${ly+12}" stroke="var(--accent)" stroke-dasharray="3 3"/>`;
  g+=`<line x1="${px}" y1="166" x2="${wallX}" y2="166" stroke="var(--muted)"/><line x1="${px}" y1="162" x2="${px}" y2="170" stroke="var(--muted)"/><line x1="${wallX}" y1="162" x2="${wallX}" y2="170" stroke="var(--muted)"/>`+
    `<text x="${(px+wallX)/2}" y="178" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="10" fill="var(--muted)">${nf(s.dMax,2)} m (največ)</text>`+
    `<text x="${wallX-8}" y="${cy+3}" text-anchor="end" font-family="IBM Plex Mono,monospace" font-size="10" fill="var(--accent)">${nf(D.img.h,2)} m</text>`;
  svg.innerHTML=g;
}

function archiveMatches(D,s){
  const ok=[],no=[];
  CALIBRATION_EXAMPLES.forEach(m=>{const r=parseThr(m.thr);const why=[];
    if(r&&!rangesOverlap(r,D.tw))why.push("razmerje");
    if(D.hardLm&&m.lm<D.hardLm)why.push("svetlost");
    if(D.budEff&&m.vat>D.budEff)why.push("cena");
    if(D.minRes&&D.minResHard&&ARCH_RES_RANK[m.res]<D.minRes.rank)why.push("ločljivost");
    if(s.prio.lightsrc===2&&m.src==="lamp")why.push("žarnica");
    if(s.prio.tech===2&&s.techPref!=="any"&&m.tech!==s.techPref)why.push("tehnologija");
    (why.length?no:ok).push({m,why});});
  return {ok,no};
}
function renderArchive(D,s){
  const ul=$("#archList");
  if(!D.tw){ul.innerHTML='<li class="ex">Najprej vnesite geometrijo.</li>';return;}
  const {ok,no}=archiveMatches(D,s);
  ul.innerHTML=ok.map(({m})=>`<li><b>${esc(m.name)}</b> — ${m.thr}:1, ${nf(m.lm,0)} lm, ${m.res}, ${m.src}, ~${nf(m.vat,0)} € (avg. 2026)</li>`).join("")+
    (ok.length?"":'<li class="ex">Noben arhivski model ne prestane vseh trdih filtrov.</li>')+
    `<li class="ex" style="list-style:none;margin-top:8px">Izpadli: ${no.map(({m,why})=>`${esc(m.name)} (${why.join(", ")})`).join("; ")||"—"}</li>`;
}

/* ================= Page definition ================= */
function projBlank(){return {wallW:null,wallH:null,aspect:"16:9",customAR:null,sizeMode:"fill",manualW:null,mount:"ceiling",dMin:null,dMax:null,
  offV:null,offH:null,ceilH:null,surface:"matte",customGain:null,viewNear:null,viewTyp:null,content:"video",ambient:"dim",lux:null,nitsOverride:null,
  deEco:false,deColor:false,deAge:true,hpd:null,dpy:null,life:null,noiseMax:null,hdmi:null,operator:"staff",h247:false,portrait:false,dusty:false,
  lanctl:false,hdbaset:false,usbpow:false,lowlag:false,td3:false,resMin:"auto",techPref:"any",budMin:null,budMax:null,currency:"EUR",
  purchase:thisMonth(),country:"SI",kwh:0.2,accIncl:false,refurb:false,prevgen:true,b2b:false,retailers:"",notes:"",promptLang:"en",
  prio:Object.fromEntries(PROJ_PRIO.map(p=>[p.k,0]))};}
function projGallery(){return Object.assign(projBlank(),{wallW:6,wallH:3,aspect:"16:9",sizeMode:"fill",mount:"ceiling",dMin:0,dMax:3.5,offV:0,offH:0,ceilH:3.6,
  surface:"wall",viewNear:2,viewTyp:5,content:"interactive",ambient:"dark",deAge:true,hpd:10,dpy:360,life:7,hdmi:1,operator:"unattended",
  lanctl:true,dusty:false,budMin:1000,budMax:3000,currency:"EUR",country:"SI",kwh:0.2,
  prio:{lightsrc:2,zoom:1,motor:0,shift:1,tech:0,hdr:0,color:1,contrast:1,quiet:1,sealed:1,service:1,warranty:1}});}
const GEO_HTML=`<div class="geo">
  <figure class="diagram" style="margin:0"><svg id="sideSvg" viewBox="0 0 340 180" role="img" aria-labelledby="sideTitle"><title id="sideTitle">Stranski pogled: projektor, razdalja in slika</title></svg>
    <figcaption>Stranski pogled (merilo približno). Polna črta = največja razdalja, črtkana = najmanjša.</figcaption></figure>
  <div class="calc-out" aria-live="polite"><div class="big" id="geoBig">—</div><div class="lbl" id="geoLbl">Vnesite mere stene in razdaljo.</div></div></div>`;
const RES_OPTS=[["auto","samodejno (iz izračuna)"],["wxga","WXGA (1280×800)"],["1080p","1080p (1920×1080)"],["wuxga","WUXGA (1920×1200)"],["4ke","4K s pomikom pik"],["4kn","nativni 4K"]];

const PAGE={
  category:"projector",lsKey:"projektor-projector-v2",legacyKeys:["projektor-curator-v1"],filePrefix:"projektor",briefSchema:"projektor-curator-brief/1",
  steps:[
    {id:"s1",title:"Prostor in montaža",sub:"Mere uporabne stene in koliko daleč od nje je lahko objektiv. Razdalja je najpogostejši razlog, da model odpade.",groups:[
      {kind:"grid",f:[
        {k:"wallW",t:"num",l:"Širina stene / platna",u:"m",min:0.3,step:0.01},
        {k:"wallH",t:"num",l:"Višina stene / platna",u:"m",min:0.2,step:0.01},
        {k:"aspect",t:"select",l:"Razmerje slike",o:[["16:9","16:9"],["16:10","16:10"],["21:9","21:9"],["4:3","4:3"],["custom","po meri"]]},
        {k:"customAR",t:"num",l:"Razmerje po meri",u:"širina ÷ višina",min:0.5,step:0.01,show:s=>s.aspect==="custom"},
        {k:"sizeMode",t:"select",l:"Velikost slike",o:[["fill","največja, ki se prilega steni"],["manual","ročno — širina slike"]]},
        {k:"manualW",t:"num",l:"Širina slike",u:"m",min:0.3,step:0.01,show:s=>s.sizeMode==="manual"}]},
      {kind:"opts",k:"mount",label:"Način namestitve",o:[["ceiling","Strop","nosilec, slika obrnjena"],["table","Miza / polica","pred gledalci"],["floor","Tla","projekcija navzgor"],["rear","Zadnja projekcija","za prosojnim platnom"],["ust","Ultra kratka (UST)","tik ob steni"]]},
      {kind:"grid",label:"Razdalja in odmik",f:[
        {k:"dMin",t:"num",l:"Najmanjša razdalja objektiv–stena",u:"m",min:0,step:0.01,h:"0 = brez spodnje meje"},
        {k:"dMax",t:"num",l:"Največja razdalja objektiv–stena",u:"m",min:0.1,step:0.01},
        {k:"offV",t:"num",l:"Navpični odmik objektiva od središča slike",u:"cm, + navzgor",step:1,h:"0, če je objektiv tam, kamor ga postavi vgrajeni fiksni odmik"},
        {k:"offH",t:"num",l:"Vodoravni odmik od središča slike",u:"cm",step:1},
        {k:"ceilH",t:"num",l:"Višina stropa",u:"m, neobvezno",min:0,step:0.01}]},
      {kind:"html",html:GEO_HTML}]},
    {id:"s2",title:"Slika",sub:"Površina določa ojačanje (gain), razdalja gledalcev pa potrebno ločljivost.",groups:[
      {kind:"opts",k:"surface",label:"Projekcijska površina",o:[["wall","Pobeljena stena","gain ≈ 0,9"],["matte","Mat belo platno","gain 1,0"],["grey","Sivo platno","gain ≈ 0,8, boljši kontrast"],
        ["alr","ALR platno","gain ≈ 1,0, zavrača stransko svetlobo"],["ustalr","UST ALR platno","gain ≈ 0,8, le za UST"],["custom","Po meri","vnesite gain"]]},
      {kind:"grid",style:"margin-top:14px",f:[
        {k:"customGain",t:"num",l:"Gain površine",min:0.3,max:3,step:0.05,show:s=>s.surface==="custom"},
        {k:"viewNear",t:"num",l:"Najbližji gledalec",u:"m od slike",min:0.2,step:0.1},
        {k:"viewTyp",t:"num",l:"Tipična razdalja gledanja",u:"m",min:0.3,step:0.1}]},
      {kind:"opts",k:"content",label:"Vsebina",o:[["video","Video / film"],["text","Predstavitve / besedilo"],["art","Umetnine / mirujoče slike"],["interactive","Interaktivno","dotik, sledenje telesu"],["gaming","Igre"],["mixed","Mešano"]]}]},
    {id:"s3",title:"Svetloba v prostoru",sub:"Svetlejši prostor zahteva svetlejšo sliko. Ciljno svetlost lahko prepišete, izgube pa vklopite ali izklopite.",groups:[
      {kind:"opts",k:"ambient",label:"Okoliška svetloba",hideLabel:true,o:[["dark","Temno, nadzorovano","kino, galerija brez oken · ~50 nitov"],["dim","Zatemnjeno","šibka razsvetljava · ~90 nitov"],
        ["moderate","Zmerno","luči prižgane, zavese · ~175 nitov"],["bright","Svetlo","dnevna svetloba · ~325 nitov"]]},
      {kind:"grid",style:"margin-top:14px",f:[
        {k:"lux",t:"num",l:"Izmerjena osvetljenost",u:"lux, neobvezno",min:0,step:1},
        {k:"nitsOverride",t:"num",l:"Ciljna svetlost slike",u:"nitov, prepiše samodejno",min:5,step:1,h:"1 fL = 3,426 nita"}]},
      {kind:"checks",label:"Izgube svetlobe (rezerva pri specifikaciji)",f:[
        {k:"deEco",l:"Delovanje v eco načinu",s:"−25 % svetlobe, tišje, daljša življenjska doba"},
        {k:"deColor",l:"Barvno natančen način slike",s:"−25 % glede na najsvetlejši način"},
        {k:"deAge",l:"Staranje vira svetlobe",s:"−20 % do sredine življenjske dobe"}]}]},
    {id:"s4",title:"Uporaba in priključki",sub:"Obratovalne ure odločajo med žarnico in laserjem; obkljukane zahteve so obvezne.",groups:[
      {kind:"grid",f:[
        {k:"hpd",t:"num",l:"Ure na dan",min:0,max:24,step:0.5},{k:"dpy",t:"num",l:"Dni na leto",min:0,max:366,step:1},
        {k:"life",t:"num",l:"Pričakovana doba uporabe",u:"let",min:1,max:20,step:1},{k:"noiseMax",t:"num",l:"Največji hrup",u:"dB, neobvezno",min:15,max:50,step:1},
        {k:"hdmi",t:"num",l:"Število HDMI vhodov",u:"najmanj",min:0,max:4,step:1}]},
      {kind:"opts",k:"operator",label:"Upravljanje",o:[["staff","Osebje vklaplja / izklaplja"],["unattended","Brez nadzora / po urniku","omrežni nadzor, samodejni vklop"]]},
      {kind:"checks",label:"Obvezne zahteve",f:[
        {k:"h247",l:"Neprekinjeno delovanje 24/7"},{k:"portrait",l:"Pokončna / 360° namestitev"},{k:"dusty",l:"Prašno ali toplo okolje",s:"poveča pomen zaprte optike"},
        {k:"lanctl",l:"Omrežni nadzor",s:"LAN / RS-232 / PJLink"},{k:"hdbaset",l:"HDBaseT vhod"},{k:"usbpow",l:"USB napajanje",s:"za predvajalnik ali ključek"},
        {k:"lowlag",l:"Nizka zakasnitev vhoda",s:"≤ 30 ms, interaktivno / igre"},{k:"td3",l:"3D"}]}]},
    {id:"s5",title:"Prioritete lastnosti",sub:"Obvezne lastnosti izločajo modele, zaželene določajo vrstni red in uteži točkovanja v pozivu.",groups:[
      {kind:"grid",style:"margin-bottom:16px",f:[
        {k:"resMin",t:"select",l:"Najnižja ločljivost",o:RES_OPTS,h:"Izbran razred postane obvezen."},
        {k:"techPref",t:"select",l:"Prednostna tehnologija",o:[["any","brez preference"],["3LCD","3LCD"],["DLP","DLP"],["LCoS","LCoS"]],h:"Enočipni DLP lahko pri nekaterih gledalcih kaže mavrični učinek."}]},
      {kind:"prio"}]},
    {id:"s6",title:"Proračun in čas nakupa",sub:"Datum nakupa je lahko v prihodnosti — agent bo upošteval napovedane modele in pričakovane cene za tisti čas.",groups:[
      {kind:"grid",f:[
        {k:"budMin",t:"num",l:"Proračun od",u:"z DDV",min:0,step:50},{k:"budMax",t:"num",l:"Proračun do",u:"z DDV",min:0,step:50},
        {k:"currency",t:"select",l:"Valuta",o:CURRENCY_OPTS},{k:"purchase",t:"month",l:"Mesec nakupa"},
        {k:"country",t:"select",l:"Država nakupa",o:COUNTRY_OPTS},{k:"kwh",t:"num",l:"Cena elektrike",u:"/kWh",min:0,step:0.01},
        {k:"retailers",t:"text",l:"Prednostni trgovci",u:"neobvezno, ločite z vejico",wide:true}]},
      {kind:"checks",label:"Možnosti",f:[
        {k:"accIncl",l:"Proračun vključuje dodatke",s:"nosilec, platno, kabli (~15 %)"},{k:"refurb",l:"Sprejmem obnovljene enote"},
        {k:"prevgen",l:"Sprejmem prejšnjo generacijo"},{k:"b2b",l:"Sprejmem B2B / distributerje"}]},
      {kind:"grid",style:"margin-top:14px",f:[{k:"notes",t:"area",l:"Dodatne opombe za agenta",u:"neobvezno, ostanejo le na tej napravi",wide:true}]}]}],
  prio:PROJ_PRIO,wlab:WLAB,
  blank:projBlank,
  presets:[{label:"Galerija (6 &times; 3 m, interaktivno)",state:projGallery}],
  derive:deriveProjector,buildPrompt:buildProjectorPrompt,resultSchema:projResultSchema,check:checkModel,
  reqNum:["ansi_lumens","throw_ratio_min","throw_ratio_max","price_incl_vat"],
  rail(D,s){const R=[["Slika",D.img?`${nf(D.img.w,2)}×${nf(D.img.h,2)} m`:null],["Razmerje",D.tw?(D.tw.min>0?nf(D.tw.min,2)+"–":"≤ ")+nf(D.tw.max,2):null],
    ["Svetl. tok",D.hardLm?`≥ ${nf(D.hardLm,0)} lm`:null],["Priporočeno",D.targetLm&&D.targetLm!==D.hardLm?`≥ ${nf(D.targetLm,0)} lm`:null],
    ["Ločljivost",D.minRes?D.minRes.lab+(D.minResHard?"":" (mehko)"):null],["Ure",D.hours?nf(D.hours,0)+" h":null],
    ["Proračun",s.budMax>0?`≤ ${nf(s.budMax,0)} ${s.currency}`:null],["Nakup",monthLabel(s.purchase,"sl")],["Država",D.country.sl],
    ["Trde zahteve",String(D.hard.length+1)],["Preference",String(D.soft.length)]];
    return R.filter(([k,v])=>v!==null||["Slika","Razmerje","Svetl. tok","Proračun","Nakup"].includes(k));},
  mbar(D,s){return [["TR",D.tw?(D.tw.min>0?nf(D.tw.min,2)+"–":"≤")+nf(D.tw.max,2):null],["lm",D.hardLm?"≥"+nf(D.hardLm,0):null],["res",D.minRes?D.minRes.lab:null,"hide-s"]];},
  renderExtra(D,s){
    if(D.img&&D.tw){$("#geoBig").textContent=`≤ ${nf(D.tw.max,2)} : 1`;
      $("#geoLbl").textContent=`Slika ${nf(D.img.w,2)} × ${nf(D.img.h,2)} m (${nf(D.diagIn,0)}″). Pri razmerju ${nf(D.trEx,2)}:1 je objektiv ${nf(distanceAt(D.trEx,D.img.w),2)} m od stene. Razredi leč: ${D.tclasses.map(c=>TCLASS[c].sl).join(", ")}.`;}
    else if(D.img){$("#geoBig").textContent=`${nf(D.img.w,2)} × ${nf(D.img.h,2)} m`;$("#geoLbl").textContent="Vnesite največjo razdaljo objektiv–stena.";}
    else{$("#geoBig").textContent="—";$("#geoLbl").textContent="Vnesite mere stene in razdaljo.";}
    ["wallW","wallH","dMax"].forEach(k=>{const f=$("#f_"+k).closest(".field");f.classList.toggle("invalid",s[k]!=null&&!(s[k]>0));});
    drawSide(D,s);renderArchive(D,s);
  },
  briefDerived(D){return {image_m:D.img?{w:+D.img.w.toFixed(3),h:+D.img.h.toFixed(3),area_m2:+D.area.toFixed(3),diagonal_in:Math.round(D.diagIn)}:null,
    throw_ratio_window:D.tw?{min:+D.tw.min.toFixed(3),max:+D.tw.max.toFixed(3)}:null,target_nits:D.nits,min_ansi_lumens:D.hardLm||null,
    recommended_ansi_lumens:D.targetLm||null,min_resolution:D.minRes?D.minRes.id:null,min_resolution_hard:D.minResHard,operating_hours:D.hours||null,
    projector_budget_incl_vat:D.budEff||null};},
  cardMeta:m=>[m.light_source,m.imaging,m.native_resolution,m.status].filter(Boolean).join(" · "),
  cardSpecs:m=>[isNum(m.ansi_lumens)?nf(m.ansi_lumens,0)+" lm":"",isNum(m.noise_db_eco)?nf(m.noise_db_eco,0)+" dB eco":""].filter(Boolean).join(" · "),
  tableRows:[["Razmerje",m=>`${nf(m.throw_ratio_min,2)}–${nf(m.throw_ratio_max,2)}`],["Razdalja pri širini",m=>isNum(m.throw_distance_at_target_width_m)?nf(m.throw_distance_at_target_width_m,2)+" m":"—"],
    ["ANSI lm",m=>nf(m.ansi_lumens,0)],["Ločljivost",m=>(m.native_resolution||"—")+(m.pixel_shift_4k?" (4K pomik)":"")],["Kontrast",m=>m.contrast_native||"—"],
    ["Premik leče V/H",m=>[m.lens_shift_v_pct,m.lens_shift_h_pct].filter(x=>x!==""&&x!=null).join(" / ")||"—"],["Zoom",m=>isNum(m.optical_zoom)?nf(m.optical_zoom,2)+"×":"—"],
    ["Hrup eco",m=>isNum(m.noise_db_eco)?nf(m.noise_db_eco,0)+" dB":"—"],["Življenjska doba",m=>isNum(m.light_source_life_h)?nf(m.light_source_life_h,0)+" h":"—"],["Garancija",m=>m.warranty||"—"]],
  /* Station context. Export only (no incoming mappings are defined for projectors):
     image size, content, ambient light, operating time, unattended flag and minimum resolution class. */
  stationExport(s,D){return {imgW:D.img?+D.img.w.toFixed(3):null,imgH:D.img?+D.img.h.toFixed(3):null,content:s.content,ambient:s.ambient,
    hpd:s.hpd,dpy:s.dpy,life:s.life,unattended:s.operator==="unattended",minRes:D.minRes?D.minRes.id:null};},
  stationImport:[],
  sampleModel:{rank:1,brand:"Test",model:"X1",ansi_lumens:4500,throw_ratio_min:0.45,throw_ratio_max:0.55,price_incl_vat:2000,native_resolution:"1920x1080",light_source:"laser"},
  badPatch:{throw_ratio_min:1.2,throw_ratio_max:1.5},
  tests(T,near){
    const g=projGallery(),Dg=deriveProjector(g);
    T("Galerija: širina slike 5,33 m",Dg.img&&near(Dg.img.w,5.333,0.005),Dg.img&&Dg.img.w);
    T("Galerija: višina slike 3,00 m",Dg.img&&near(Dg.img.h,3,0.001),Dg.img&&Dg.img.h);
    T("Galerija: razmerje ≤ 0,66",Dg.tw&&Dg.tw.max<=0.66&&near(Dg.tw.max,0.656,0.002),Dg.tw&&Dg.tw.max);
    T("Galerija: 0,49:1 → ~2,6 m",near(distanceAt(0.49,Dg.img.w),2.61,0.02),distanceAt(0.49,Dg.img.w));
    T("Razred leče: 0,49 = kratka",throwClass(0.49)==="short");
    T("Lumni: 50 nit × 2,25 m² × π ÷ 1 = 353,4",near(requiredLumens(50,2.25,1),353.43,0.05),requiredLumens(50,2.25,1));
    T("Lumni: gain 0,9 poveča zahtevo",requiredLumens(60,16,0.9)>requiredLumens(60,16,1));
    T("fL ↔ nit: 14 fL = 47,96 nit",near(flToNits(14),47.964,0.01)&&near(nitsToFl(flToNits(14)),14,1e-9));
    T("Piksel pri 3 m, 1′ = 0,873 mm",near(pitchLimit(3,1)*1000,0.8727,0.001),pitchLimit(3,1)*1000);
    T("2 m slika pri 3 m → 2292 px → 4K pomik",near(pxNeeded(2,3,1),2292,2)&&resClassFor(pxNeeded(2,3,1),16/9).cls.id==="4ke");
    T("1000 px → WXGA",resClassFor(1000,16/9).cls.id==="wxga");
    T("16:10 izbere WUXGA",resClassFor(1500,1.6).cls.id==="wuxga");
    T("Galerija: najnižja ločljivost 1080p (trdo)",Dg.minRes&&Dg.minRes.id==="1080p"&&Dg.minResHard,Dg.minRes&&Dg.minRes.id);
    T("Premik: 30 cm pri 3 m = 10 %",near(shiftPct(30,3),10,1e-9));
    T("Razčlenitev razmerja »0,60–0,81«",(()=>{const r=parseThr("0,60–0,81");return r.min===0.6&&r.max===0.81;})());
    T("Žarnica: 25.200 h = 6 menjav",lampTco(25200).swaps===6);
    T("Hash: galerija se ohrani",(()=>{const h=decodeHash(encodeHash(g));return h&&h.wallW===6&&h.prio.lightsrc===2;})());
    T("Uvoz: preozko razmerje odkrito",checkModel(Object.assign({},PAGE.sampleModel,{throw_ratio_min:1.2,throw_ratio_max:1.5}),g,Dg).some(x=>x.ok===false));
    T("Arhiv: galerija → 10 modelov, nobena žarnica",(()=>{const r=archiveMatches(Dg,g);return r.ok.length===10&&r.ok.every(x=>x.m.src!=="lamp");})(),archiveMatches(Dg,g).ok.length);
    T("Postaja: izvoz za druge kuratorje",(()=>{const e=PAGE.stationExport(g,Dg);return near(e.imgW,5.333,0.001)&&e.minRes==="1080p"&&e.unattended===true&&e.hpd===10;})());
  }
};
