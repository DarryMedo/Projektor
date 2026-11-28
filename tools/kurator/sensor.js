/* ================= Sensor curator (kurator-senzorji.html) ================= */
const SW_EN={touchdesigner:"TouchDesigner",unity:"Unity",unreal:"Unreal Engine",openframeworks:"openFrameworks",python:"Python / OpenCV",web:"a web app (WebSocket/OSC bridge)",other:"custom software"};
const OS_EN={any:"any OS",windows:"Windows",linux:"Linux (x86-64)",macos:"macOS (Apple Silicon)"};
const HOST_EN={cpu:"an x86 mini PC without a dedicated GPU",nvidia:"an x86 PC with an NVIDIA GPU",apple:"an Apple Silicon Mac",arm:"an ARM board (Jetson / Raspberry Pi)",unknown:"a host PC not yet chosen"};
const LIGHT={dark:{sl:"temno",en:"dark / controlled lighting (projection space)"},mixed:{sl:"umetna svetloba",en:"mixed artificial lighting"},
  bright:{sl:"dnevna svetloba",en:"bright, with daylight through windows"},sun:{sl:"neposredno sonce",en:"direct sunlight / outdoors"}};
const MOUNT_EN={above:"mounted above the projection, tilted down toward visitors",front:"at chest height facing visitors",ceiling:"ceiling-mounted looking straight down",side:"at the side of the interaction zone"};
const FOOT={touch:{m:0.01,sl:"dotik stene",en:"wall touch"},hands:{m:0.012,sl:"dlani",en:"hand gestures"},skeleton:{m:0.03,sl:"okostje",en:"full-body skeleton"},
  floor:{m:0.05,sl:"tla",en:"floor interaction"},presence:{m:0.10,sl:"prisotnost",en:"presence / position"}};
const PEOPLE={"1":1,"3":3,"6":6,"10":10};

function hfovFor(width,dist){return deg(2*Math.atan(width/2/dist));}
function coverageAt(hfovDeg,dist){return 2*dist*Math.tan(rad(hfovDeg)/2);}
function depthPxNeeded(dist,hfovDeg,footM){return dist*rad(hfovDeg)/footM;}
function effDistances(s){
  if(s.mount==="ceiling"&&s.mountH>0)return {typ:s.mountH,near:Math.max(0.3,s.mountH-2),far:s.mountH};
  return {typ:s.dTyp,near:s.dNear,far:s.dFar};
}
function trackModes(s){return ["touch","hands","skeleton","floor","presence"].filter(k=>s["tr_"+k]);}

const PAGE={
  category:"sensor",lsKey:"projektor-sensor-v2",legacyKeys:["projektor-kurator-senzorji-v1"],filePrefix:"senzor",briefSchema:"projektor-sensor-brief/1",
  steps:[
    {id:"s1",title:"Območje interakcije",sub:"Kje stojijo obiskovalci in kako daleč so od senzorja. Iz tega sledita potrebni vidni kot (FOV) in doseg.",groups:[
      {kind:"grid",f:[
        {k:"zoneW",t:"num",l:"Širina območja",u:"m",min:0.3,step:0.1,h:"pri tipični razdalji"},
        {k:"dTyp",t:"num",l:"Tipična razdalja od senzorja",u:"m",min:0.2,step:0.1,show:s=>s.mount!=="ceiling"},
        {k:"dNear",t:"num",l:"Najbližji obiskovalec",u:"m",min:0.1,step:0.1,show:s=>s.mount!=="ceiling"},
        {k:"dFar",t:"num",l:"Najbolj oddaljen obiskovalec",u:"m",min:0.2,step:0.1,show:s=>s.mount!=="ceiling"},
        {k:"mountH",t:"num",l:"Višina montaže senzorja",u:"m",min:0,step:0.1}]},
      {kind:"opts",k:"mount",label:"Namestitev senzorja",o:[["above","Nad projekcijo","nagnjen proti obiskovalcem"],["front","V višini prsi","pred steno, naravnost"],["ceiling","Strop, navzdol","za tla ali pogled od zgoraj"],["side","Ob strani","bočni pogled"]]},
      {kind:"opts",k:"people",label:"Hkrati sledenih oseb",o:[["1","1"],["3","2–3"],["6","4–6"],["10","7 ali več"]]},
      {kind:"checks",label:"Kaj je treba zaznati",f:[
        {k:"tr_presence",l:"Prisotnost / položaj",s:"kje stoji obiskovalec"},{k:"tr_skeleton",l:"Okostje celega telesa",s:"poza, roke, noge"},
        {k:"tr_hands",l:"Dlani in kretnje",s:"odprta / stisnjena dlan"},{k:"tr_touch",l:"Dotik stene",s:"natančnost ~1 cm"},
        {k:"tr_floor",l:"Interakcija na tleh",s:"pogled od zgoraj"}]}]},
    {id:"s2",title:"Okolje",sub:"Svetloba in IR motnje odločajo o tehnologiji globine (ToF, aktivni stereo, strukturirana svetloba).",groups:[
      {kind:"opts",k:"light",label:"Svetloba v območju",o:[["dark","Temno / nadzorovano","prostor za projekcijo"],["mixed","Umetna svetloba","običajna razsvetljava"],["bright","Dnevna svetloba","okna, svetel prostor"],["sun","Neposredno sonce","zunaj ali ob oknu"]]},
      {kind:"checks",label:"Pogoji",f:[{k:"outdoor",l:"Zunanja postavitev",s:"vlaga, temperatura, IP65"},{k:"multiSensor",l:"Več IR senzorjev v prostoru",s:"medsebojne motnje"},
        {k:"dusty",l:"Prašno ali toplo okolje"},{k:"vandal",l:"Javni prostor brez nadzora",s:"zaščita pred dotikom in krajo"}]}]},
    {id:"s3",title:"Povezava in računalnik",sub:"Dolžina kabla, operacijski sistem in program, v katerega gredo podatki.",groups:[
      {kind:"grid",f:[
        {k:"cableLen",t:"num",l:"Kabel senzor → računalnik",u:"m",min:0,step:0.5},
        {k:"qty",t:"num",l:"Število senzorjev",min:1,max:8,step:1},
        {k:"fpsMin",t:"num",l:"Najmanj sličic na sekundo",u:"fps",min:5,step:5},
        {k:"latMax",t:"num",l:"Največja zakasnitev",u:"ms, neobvezno",min:10,step:10},
        {k:"hostOS",t:"select",l:"Operacijski sistem",o:[["any","vseeno"],["windows","Windows"],["linux","Linux"],["macos","macOS"]]},
        {k:"host",t:"select",l:"Računalnik",o:[["unknown","še ni izbran"],["cpu","x86 mini PC brez GPU"],["nvidia","x86 z NVIDIA GPU"],["apple","Apple Silicon Mac"],["arm","ARM (Jetson / Raspberry Pi)"]]},
        {k:"software",t:"select",l:"Program za vsebino",o:[["touchdesigner","TouchDesigner"],["unity","Unity"],["unreal","Unreal Engine"],["openframeworks","openFrameworks"],["python","Python / OpenCV"],["web","spletna aplikacija"],["other","drugo"]]},
        {k:"license",t:"select",l:"Programska oprema za sledenje",o:[["any","vseeno"],["free","samo brezplačna / brez naročnine"],["sub","naročnina dovoljena"]]}]}]},
    {id:"s4",title:"Prioritete lastnosti",sub:"Obvezne lastnosti izločajo modele, zaželene določajo vrstni red in uteži točkovanja v pozivu.",groups:[{kind:"prio"}]},
    {id:"s5",title:"Proračun in čas nakupa",sub:"Cena na senzor z DDV. Programsko opremo za sledenje štejemo v skupni strošek lastništva (TCO).",groups:[
      {kind:"grid",f:[
        {k:"hwMin",t:"num",l:"Strojna oprema od",u:"na senzor, z DDV",min:0,step:10},
        {k:"hwMax",t:"num",l:"Strojna oprema do",u:"na senzor, z DDV",min:0,step:10},
        {k:"swMax",t:"num",l:"Programska oprema največ",u:"na leto in senzor",min:0,step:10},
        {k:"years",t:"num",l:"Obdobje za TCO",u:"let",min:1,max:15,step:1},
        {k:"currency",t:"select",l:"Valuta",o:CURRENCY_OPTS},
        {k:"purchase",t:"month",l:"Mesec nakupa"},
        {k:"country",t:"select",l:"Država nakupa",o:COUNTRY_OPTS},
        {k:"retailers",t:"text",l:"Prednostni trgovci",u:"neobvezno, z vejico",wide:true}]},
      {kind:"checks",label:"Možnosti",f:[{k:"refurb",l:"Sprejmem obnovljene enote"},{k:"b2b",l:"Sprejmem B2B / distributerje"},{k:"accIncl",l:"Cena vključuje kable in nosilec",s:"~10 % proračuna"}]},
      {kind:"grid",style:"margin-top:14px",f:[{k:"notes",t:"area",l:"Dodatne opombe za agenta",u:"neobvezno, ostanejo le na tej napravi",wide:true}]}]}],
  prio:[
    {k:"onboard",t:"Obdelava na senzorju",d:"Sledenje teče na kameri, PC je razbremenjen",en:"on-device compute for pose/body tracking (no host-side tracking middleware needed)",w:3},
    {k:"longevity",t:"Dolgoročna razpoložljivost",d:"Ni EOL, proizvajalec obljublja dobavo",en:"long-term availability (not end-of-life; supply commitment ≥ 3–5 years)",w:3},
    {k:"sdk",t:"Zrel SDK in skupnost",d:"Vzdrževan, s primeri",en:"mature, actively maintained SDK with examples and an active community"},
    {k:"native",t:"Podpora v izbranem programu",d:"Vtičnik ali operator",en:s=>`native or well-supported integration with ${SW_EN[s.software]}`},
    {k:"poe",t:"PoE povezava",d:"En kabel za podatke in napajanje",en:"PoE interface (one cable for power and data)"},
    {k:"ip65",t:"Ohišje IP65",d:"Prah in vlaga",en:"IP65 or better enclosure"},
    {k:"tof",t:"Tehnologija ToF",d:"Dobra v temi, enakomerna globina",en:"time-of-flight depth"},
    {k:"stereo",t:"Aktivni stereo",d:"Odporen na svetlobo",en:"active stereo depth with IR pattern projector"},
    {k:"rgb",t:"Barvna kamera",d:"Poravnana z globino",en:"integrated RGB camera registered to depth"},
    {k:"sync",t:"Sinhronizacija več senzorjev",d:"Strojni sinhro",en:"hardware multi-device synchronisation"},
    {k:"ros",t:"ROS 2 podpora",d:"Za robotske projekte",en:"ROS 2 driver"},
    {k:"eu",t:"Zaloga in podpora v EU",d:"Hitra dobava, garancija",en:"EU stock and distributor support"}],
  wlab:{coverage:["Pokritost območja","coverage of the zone (FOV, range)"],tracking:["Kakovost sledenja","tracking quality (accuracy, people, latency)"],
    robustness:["Odpornost","robustness to light and IR interference"],integration:["Integracija","integration (SDK, OS, target software)"],
    tco:["Strošek lastništva","total cost of ownership (hardware + software)"],longevity:["Dolgoživost","availability & longevity"],value:["Vrednost","value for money"],support:["Podpora","regional support & warranty"]},
  blank(){return {zoneW:null,dTyp:null,dNear:null,dFar:null,mountH:null,mount:"above",people:"1",tr_presence:true,tr_skeleton:false,tr_hands:false,tr_touch:false,tr_floor:false,
    light:"mixed",outdoor:false,multiSensor:false,dusty:false,vandal:false,cableLen:null,qty:1,fpsMin:30,latMax:null,hostOS:"any",host:"unknown",software:"touchdesigner",license:"any",
    hwMin:null,hwMax:null,swMax:null,years:5,currency:"EUR",purchase:thisMonth(),country:"SI",retailers:"",refurb:false,b2b:false,accIncl:false,notes:"",promptLang:"en",
    prio:Object.fromEntries(PAGE.prio.map(p=>[p.k,0]))};},
  presets:[{label:"Galerija (1–2 osebi na ~3 m)",state(){return Object.assign(PAGE.blank(),{zoneW:4.3,dTyp:3,dNear:1.5,dFar:4.5,mountH:3,mount:"above",people:"3",
    tr_presence:true,tr_skeleton:true,tr_hands:true,light:"dark",cableLen:2,qty:1,fpsMin:30,latMax:100,hostOS:"linux",host:"cpu",software:"touchdesigner",license:"sub",
    hwMin:300,hwMax:800,swMax:200,years:5,
    prio:{onboard:1,longevity:2,sdk:1,native:1,poe:0,ip65:0,tof:0,stereo:0,rgb:0,sync:0,ros:0,eu:1}});}}],

  derive(s){
    const D={rows:[],hard:[],soft:[],warn:[],missing:[]};const e=effDistances(s);D.e=e;
    if(!(s.zoneW>0))D.missing.push("širina območja");
    if(s.mount==="ceiling"){if(!(s.mountH>0))D.missing.push("višina montaže");}
    else{if(!(s.dTyp>0))D.missing.push("tipična razdalja");if(!(s.dFar>0))D.missing.push("najbolj oddaljen");}
    if(!(s.hwMax>0))D.missing.push("proračun do");
    if(!/^\d{4}-\d{2}$/.test(s.purchase||""))D.missing.push("mesec nakupa");
    const modes=trackModes(s);D.modes=modes;
    if(!modes.length){D.missing.push("kaj zaznati");D.warn.push({s:"s1",t:"Izberite vsaj eno vrsto zaznavanja."});}
    if(s.mount==="ceiling"&&(s.tr_skeleton||s.tr_hands))D.warn.push({s:"s1",t:"Sledenje okostja in dlani od zgoraj ni zanesljivo — za to senzor namestite pred obiskovalce."});
    if(e.near>0&&e.far>0&&e.near>e.far)D.warn.push({s:"s1",t:"Najbližja razdalja je večja od najdaljše."});
    if(e.typ>0&&e.far>0&&(e.typ>e.far||(e.near>0&&e.typ<e.near)))D.warn.push({s:"s1",t:"Tipična razdalja naj bo med najbližjo in najdaljšo."});
    const qty=Math.max(1,Math.round(s.qty||1));D.qty=qty;
    // FOV
    if(s.zoneW>0&&e.typ>0){
      const perW=qty>1?s.zoneW/qty*1.1:s.zoneW;
      const h=hfovFor(perW,e.typ);D.hfov=h;D.hfovSoft=Math.min(170,h*1.1);
      D.rows.push({k:"Vodoravni vidni kot",v:`≥ ${nf(h,0)}°`,type:"hard",
        how:`<code>FOV = 2 × atan((${nf(perW,2)} m ÷ 2) ÷ ${nf(e.typ,2)} m) = ${nf(h,1)}°</code>${qty>1?` (širina ${nf(s.zoneW,2)} m ÷ ${qty} senzorje × 1,1 za prekrivanje)`:""}. Uporabite FOV globine, ne barvne kamere.`,
        why:"Senzor mora pri tipični razdalji videti celotno širino območja."});
      D.hard.push(`Horizontal depth field of view ≥ ${ef(Math.ceil(h))}° per sensor (zone ${ef(perW,2)} m wide at ${ef(e.typ,2)} m${qty>1?`; ${qty} sensors with ~10 % overlap`:""}). Use the depth FOV, not the RGB FOV.`);
      D.soft.push({w:2,t:`Field of view margin: prefer ≥ ${ef(Math.ceil(D.hfovSoft))}° so visitors at the zone edge are fully inside the frame; avoid much wider lenses than needed, as they reduce angular resolution.`});
      if(h>120)D.warn.push({s:"s1",t:`Potreben FOV ${nf(h,0)}° presega ~120° — razmislite o več senzorjih ali večji razdalji.`});
      if(e.near>0){const cn=coverageAt(h,e.near);D.covNear=cn;
        D.rows.push({k:"Pokritost pri najbližji razdalji",v:`${nf(cn,2)} m`,type:"info",how:`<code>širina = 2 × ${nf(e.near,2)} m × tan(${nf(h,1)}° ÷ 2) = ${nf(cn,2)} m</code>`,
          why:"Blizu senzorja je vidno polje ožje; obiskovalec ob robu lahko izpade."});
        if(cn<perW*0.6)D.warn.push({s:"s1",info:true,t:`Pri ${nf(e.near,1)} m senzor vidi le ${nf(cn,1)} m širine — robovi območja tam ne bodo pokriti.`});}
      if(s.tr_skeleton){const vh=deg(2*Math.atan(0.95/e.typ));D.vfov=vh;
        D.rows.push({k:"Navpični vidni kot",v:`≥ ${nf(vh,0)}°`,type:"hard",how:`Celo telo 1,9 m pri ${nf(e.typ,2)} m: <code>2 × atan(0,95 ÷ ${nf(e.typ,2)}) = ${nf(vh,1)}°</code>.`,why:"Za okostje mora biti v kadru celo telo."});
        D.hard.push(`Vertical depth field of view ≥ ${ef(Math.ceil(vh))}° (a 1.9 m tall person must fit at ${ef(e.typ,2)} m).`);}
    }
    // range
    if(e.far>0){
      D.rows.push({k:"Doseg globine",v:`${e.near>0?nf(e.near,1)+"–":"do "}${nf(e.far,1)} m`,type:"hard",
        how:`Najmanjši doseg senzorja ≤ ${nf(e.near||0,2)} m, največji uporabni doseg ≥ ${nf(e.far,2)} m (priporočeno ≥ ${nf(e.far*1.2,1)} m).`,why:"Zunaj dosega senzor obiskovalca ne zazna ali ga zazna nezanesljivo."});
      D.hard.push(`Usable tracking range: minimum ≤ ${ef(e.near||0,2)} m and maximum ≥ ${ef(e.far,2)} m for the tracking type below (not the raw depth maximum).`);
      D.soft.push({w:2,t:`Range headroom: prefer a usable tracking maximum ≥ ${ef(e.far*1.2,1)} m so accuracy at the far edge is still good.`});
    }
    // resolution
    if(modes.length&&e.far>0&&D.hfov){
      const fm=modes.map(m=>FOOT[m]).reduce((a,b)=>a.m<b.m?a:b);const px=ceilTo(depthPxNeeded(e.far,D.hfov,fm.m),10);D.px=px;D.foot=fm;
      const hardPx=s.tr_touch||s.tr_hands;
      D.rows.push({k:"Ločljivost globine",v:`≥ ${nf(px,0)} px vodoravno`,type:hardPx?"hard":"soft",
        how:`Najzahtevnejše zaznavanje: ${fm.sl} (≤ ${nf(fm.m*100,1)} cm na piksel). <code>${nf(e.far,2)} m × ${nf(rad(D.hfov),3)} rad ÷ ${nf(fm.m,3)} m = ${nf(depthPxNeeded(e.far,D.hfov,fm.m),0)} px</code>.`,
        why:hardPx?"Dlani in dotik zahtevajo drobne podrobnosti na najdaljši razdalji.":"Dovolj za zanesljivo sledenje telesu."});
      const t=`Depth resolution: ≥ ${ef(px)} horizontal depth pixels, so detail for ${fm.en} is resolvable at ${ef(e.far,2)} m (≤ ${ef(fm.m*100,1)} cm per pixel).`;
      if(hardPx)D.hard.push(t);else D.soft.push({w:2,t});
      const acc=s.tr_touch?"≤ 1 cm":s.tr_hands?"≤ 1 % of distance":"≤ 2 % of distance";
      D.soft.push({w:3,t:`Depth accuracy at ${ef(e.far,2)} m: ${acc} (stereo error grows with the square of distance — check measured values, not only datasheet claims).`});
    }
    if(modes.length){const en=modes.map(m=>FOOT[m].en).join(", ");D.hard.push(`Tracking capability: ${en}${s.tr_skeleton||s.tr_hands?", delivered by an available SDK or middleware (name it)":""}.`);}
    const ppl=PEOPLE[s.people]||1;D.ppl=ppl;
    if(ppl>1&&(s.tr_skeleton||s.tr_hands||s.tr_presence)){D.hard.push(`Simultaneous tracking of at least ${ppl} people.`);
      D.rows.push({k:"Hkrati sledene osebe",v:`≥ ${ppl}`,type:"hard",how:"Izbrano v koraku 01.",why:"Sledilni SDK mora podpirati več oseb hkrati."});}
    // technology & environment
    if(e.far>1.5||s.light!=="dark"||s.multiSensor){D.hard.push("Technology: not structured light (degrades beyond ~1.5 m, in ambient light and with several IR units).");
      D.rows.push({k:"Tehnologija",v:"ne strukturirana svetloba",type:"hard",how:`${e.far>1.5?"Doseg > 1,5 m":""}${s.light!=="dark"?" · svetloba v prostoru":""}${s.multiSensor?" · več IR enot":""}.`,why:"Strukturirana svetloba odpove pri večji razdalji in svetlobi."});}
    if(s.light==="sun"||s.outdoor){D.hard.push("Sunlight: rated for operation in direct sunlight (typically active/passive stereo; most ToF and structured-light sensors fail outdoors).");
      D.warn.push({s:"s2",t:"Sonce zaslepi večino ToF senzorjev — agent bo iskal stereo senzorje, primerne za zunanjo uporabo."});}
    else if(s.light==="bright")D.soft.push({w:3,t:"Ambient light: bright daylight — prefer active stereo or sunlight-robust ToF; ask for measured outdoor/daylight performance."});
    if(s.outdoor)D.hard.push("Enclosure: IP65 or better, operating temperature suitable for outdoor use.");
    if(s.multiSensor)D.soft.push({w:2,t:"IR interference: several IR devices share the room — prefer sensors with multi-camera interference handling or hardware sync."});
    if(s.dusty&&s.prio.ip65!==2)D.soft.push({w:1,t:"Dusty or warm environment: prefer a sealed housing."});
    if(s.vandal)D.soft.push({w:1,t:"Unattended public space: prefer a robust metal housing with secure mounting points."});
    // connection
    if(s.cableLen>0){let t,type;
      if(s.cableLen<=3){type="info";t="USB 3 deluje brez podaljškov.";}
      else if(s.cableLen<=10){type="soft";t="USB 3 potrebuje aktivni/optični podaljšek; PoE je zanesljivejši.";D.soft.push({w:2,t:`Connection: ${ef(s.cableLen,1)} m cable run — USB 3 needs an active/optical extension; prefer PoE/Ethernet or name a proven USB extension.`});}
      else{type="hard";t="USB tako daleč ne seže — potreben je PoE ali Ethernet.";D.needNet=true;D.hard.push(`Interface: PoE or Ethernet (cable run ${ef(s.cableLen,1)} m is beyond reliable USB 3 length).`);}
      D.rows.push({k:"Povezava",v:`${nf(s.cableLen,1)} m`,type,how:"USB 3 pasivno ≤ 3 m, z aktivnim podaljškom ≤ ~10 m; PoE/Ethernet do 100 m.",why:t});}
    if(s.fpsMin>0){D.hard.push(`Frame rate: ≥ ${ef(s.fpsMin)} fps for the depth stream and the tracking output.`);}
    if(s.latMax>0){D.hard.push(`Latency: end-to-end tracking latency ≤ ${ef(s.latMax)} ms (sensor + tracking).`);
      D.rows.push({k:"Zakasnitev",v:`≤ ${nf(s.latMax,0)} ms`,type:"hard",how:"Vneseno v koraku 03.",why:"Pri interakciji je zamik nad ~100 ms opazen."});}
    if(s.hostOS!=="any")D.hard.push(`Host OS: the SDK and the tracking middleware must support ${OS_EN[s.hostOS]}.`);
    if(s.hostOS==="macos"||s.host==="apple")D.warn.push({s:"s3",t:"Na macOS ne tečeta npr. Nuitrack in Orbbec Body Tracking — ostanejo predvsem rešitve z obdelavo na senzorju (npr. DepthAI)."});
    if((s.tr_skeleton||s.tr_hands)&&["cpu","apple","arm"].includes(s.host))D.hard.push(`Host compute: body tracking must run without an NVIDIA/CUDA GPU (host is ${HOST_EN[s.host]}); SDKs that require CUDA (e.g. Azure Kinect / Orbbec Body Tracking) do not qualify unless tracking runs on the sensor.`);
    if(s.host==="arm")D.hard.push("Platform: SDK supports Linux ARM64 (aarch64).");
    D.hard.push(`Integration: data reachable from ${SW_EN[s.software]} (native plugin/operator, or a documented bridge such as OSC/WebSocket/NDI).`);
    // licensing & budget
    if(s.license==="free"){D.hard.push("Software cost: body/hand tracking available with no recurring licence (bundled or open-source SDK).");}
    else if(s.license==="sub")D.soft.push({w:1,t:"Licensing: subscription middleware (e.g. Nuitrack) is acceptable but must be included in TCO."});
    if(s.hwMax>0){const eff=s.accIncl?s.hwMax*0.9:s.hwMax;D.hwEff=eff;
      D.hard.push(`Hardware price: ≤ ${ef(eff)} ${s.currency} per sensor including VAT${s.accIncl?" (cables and mount reserved ~10 %)":""}.`);
      D.rows.push({k:"Cena senzorja",v:`≤ ${nf(eff,0)} ${s.currency}`,type:"hard",how:s.accIncl?`<code>${nf(s.hwMax,0)} × 0,9</code>`:"Zgornja meja z DDV.",why:"Izločitveni filter."});
      if(s.hwMin>s.hwMax)D.warn.push({s:"s5",t:"Spodnja meja proračuna je višja od zgornje."});}
    if(s.swMax!=null&&s.swMax>=0&&s.license!=="free")D.hard.push(`Software cost: ≤ ${ef(s.swMax)} ${s.currency} per sensor per year.`);
    if(s.years>0&&s.hwMax>0){const sw=s.license==="free"?0:(s.swMax||0);const tco=qty*(s.hwMax+sw*s.years);D.tco=tco;
      D.rows.push({k:`TCO ${nf(s.years,0)} let (zgornja meja)`,v:`≤ ${nf(tco,0)} ${s.currency}`,type:"soft",how:`<code>${qty} × (${nf(s.hwMax,0)} + ${nf(sw,0)} × ${nf(s.years,0)}) = ${nf(tco,0)}</code>`,why:"Naročnina na programsko opremo v nekaj letih lahko preseže ceno senzorja."});
      D.soft.push({w:3,t:`TCO: rank by ${ef(s.years)}-year total cost per sensor (hardware + tracking software + PoE/extension accessories); state each model's TCO.`});}
    prioPush(s,D);
    const W={coverage:20,tracking:20,robustness:10,integration:15,tco:15,longevity:10,value:5,support:5};
    if(s.light==="bright"||s.light==="sun"||s.outdoor)W.robustness+=10;if(s.multiSensor)W.robustness+=5;
    if(s.prio.longevity)W.longevity+=5*s.prio.longevity;if(s.prio.sdk||s.prio.native)W.integration+=5;
    if(s.license==="free")W.tco+=5;if(s.tr_hands||s.tr_touch)W.tracking+=5;if(s.prio.eu)W.support+=5;
    D.weights=normWeights(W);D.soft.sort((a,b)=>b.w-a.w);
    return D;
  },
  rail(D,s){return [["Območje",s.zoneW>0?`${nf(s.zoneW,1)} m`:null],["Vodoravni FOV",D.hfov?`≥ ${nf(D.hfov,0)}°`:null],["Navpični FOV",D.vfov?`≥ ${nf(D.vfov,0)}°`:"—"],
    ["Doseg",D.e.far>0?`${D.e.near>0?nf(D.e.near,1)+"–":""}${nf(D.e.far,1)} m`:null],["Ločljivost",D.px?`≥ ${nf(D.px,0)} px`:"—"],["Osebe",String(D.ppl)],
    ["Kabel",s.cableLen>0?`${nf(s.cableLen,1)} m${D.needNet?" · PoE":""}`:"—"],["Senzor do",s.hwMax>0?`${nf(s.hwMax,0)} ${s.currency}`:null],["TCO",D.tco?`≤ ${nf(D.tco,0)} ${s.currency}`:"—"],
    ["Nakup",monthLabel(s.purchase,"sl")],["Trde zahteve",String(D.hard.length+1)]];},
  mbar(D,s){return [["FOV",D.hfov?"≥"+nf(D.hfov,0)+"°":null],["doseg",D.e.far>0?nf(D.e.far,1)+" m":null],["kabel",s.cableLen>0?nf(s.cableLen,1)+" m":null,"hide-s"]];},
  buildPrompt(s,D){
    const L=[],P=(...x)=>L.push(...x),mon=monthLabel(s.purchase,"en"),C=COUNTRIES[s.country]||COUNTRIES.SI,e=D.e;
    P(`# Depth sensor research brief${mon?` — ${mon}`:""}, ${C.en}`,"","## 1. Role and task",
      `You are an independent analyst for depth cameras and people-tracking systems used in interactive installations. Find the **5 most suitable depth sensors — each paired with the tracking software it needs —** for the requirements below that are **purchasable in ${C.en}${mon?` on or around ${mon}`:""}**. Work from live sources, not memory.`,"");
    P(...pTiming(s));
    const uc=[];
    if(s.zoneW>0)uc.push(`Visitors interact in a zone ${ef(s.zoneW,2)} m wide${e.typ>0?`, typically ${ef(e.typ,2)} m from the sensor`:""}${e.near>0&&e.far>0?` (from ${ef(e.near,2)} to ${ef(e.far,2)} m)`:""}. The sensor is ${MOUNT_EN[s.mount]}${s.mountH>0?` at ${ef(s.mountH,2)} m height`:""}.`);
    if(D.modes.length)uc.push(`It must detect ${D.modes.map(m=>FOOT[m].en).join(", ")} for up to ${D.ppl} ${D.ppl>1?"people":"person"} at a time.`);
    uc.push(`Lighting is ${LIGHT[s.light].en}${s.outdoor?", outdoors":""}. Data goes to ${SW_EN[s.software]} on ${HOST_EN[s.host]}${s.hostOS!=="any"?` running ${OS_EN[s.hostOS]}`:""}${s.cableLen>0?`, ${ef(s.cableLen,1)} m of cable away`:""}.`);
    if(s.hwMax>0)uc.push(`Budget: ${s.hwMin>0?ef(s.hwMin)+"–":"up to "}${ef(s.hwMax)} ${s.currency} per sensor incl. VAT${s.license==="free"?", with no recurring software cost":s.swMax>0?`, plus at most ${ef(s.swMax)} ${s.currency}/year for tracking software`:""}${D.qty>1?`; ${D.qty} sensors`:""}.`);
    P("## 3. Use case",uc.join(" "),"");
    P(...pList("## 4. Hard requirements — exclude any model that fails one",[...D.hard,`Availability: purchasable new${s.refurb?" or refurbished":""} from a retailer${s.b2b?" or B2B distributor":""} serving ${C.en}${mon?` by ${mon}`:""}; not discontinued.`]));
    P("## 5. Soft preferences and scoring");if(D.soft.length){P("Preferences, most important first:",...D.soft.map(x=>`- ${x.t}`));}P("",...pWeights(D));
    const rd=[];
    if(s.zoneW>0)rd.push(`Zone width: ${ef(s.zoneW,2)} m${D.qty>1?`, split across ${D.qty} sensors`:""}.`);
    if(e.far>0)rd.push(`Visitor distance from sensor: ${e.near>0?ef(e.near,2)+"–":"up to "}${ef(e.far,2)} m, typical ${ef(e.typ,2)} m.`);
    if(D.hfov)rd.push(`Required depth FOV: ≥ ${ef(D.hfov,1)}° horizontal${D.vfov?`, ≥ ${ef(D.vfov,1)}° vertical`:""}${D.covNear?`; at ${ef(e.near,2)} m that FOV covers ${ef(D.covNear,2)} m`:""}.`);
    if(D.px)rd.push(`Depth resolution target: ≥ ${ef(D.px)} px horizontal (${D.foot.en}, ≤ ${ef(D.foot.m*100,1)} cm/pixel at ${ef(e.far,2)} m).`);
    rd.push(`Mounting: ${MOUNT_EN[s.mount]}${s.mountH>0?`, ${ef(s.mountH,2)} m high`:""}. Lighting: ${LIGHT[s.light].en}.${s.multiSensor?" Other IR devices in the room.":""}`);
    rd.push(`Host: ${HOST_EN[s.host]}; OS ${OS_EN[s.hostOS]}; software ${SW_EN[s.software]}${s.cableLen>0?`; cable run ${ef(s.cableLen,1)} m`:""}.`);
    if(s.fpsMin>0||s.latMax>0)rd.push(`Timing: ≥ ${ef(s.fpsMin||30)} fps${s.latMax>0?`, ≤ ${ef(s.latMax)} ms latency`:""}.`);
    if(D.tco)rd.push(`TCO ceiling over ${ef(s.years)} years: ${ef(D.tco)} ${s.currency} for ${D.qty} sensor${D.qty>1?"s":""}.`);
    P("## 6. Installation data",...rd.map(x=>`- ${x}`),"");
    const shops=(s.retailers||"").split(",").map(x=>x.trim()).filter(Boolean);
    P("## 7. Sources and method","Consult and cross-check, citing a URL for every figure:",
      "- **Manufacturer datasheets and docs:** Orbbec, Luxonis (OAK / DepthAI), Intel RealSense, Stereolabs (ZED), Vzense, Analog Devices ToF, LIPS, Lucid/Basler industrial ToF; legacy Microsoft Azure Kinect only as a reference.",
      "- **Tracking middleware:** Nuitrack (3DiVi), DepthAI pose models, Orbbec Body Tracking SDK, ZED SDK body tracking, Google MediaPipe — check licence model, price, OS/ARM/GPU requirements and number of tracked people.",
      `- **Integration:** ${SW_EN[s.software]} documentation, plugins and forums; GitHub repositories and issue trackers for SDK health, OS support and end-of-life notices.`,
      `- **Prices and availability in ${C.en}:** ${shops.length?shops.join(", ")+"; also ":""}${retailersFor("sensor",s.country).join(", ")}${s.b2b?", plus B2B distributors":""}.`,
      "","Method:","1. Build a long-list of at least 15 sensor + tracking-software combinations.","2. Apply every hard requirement; drop failures and record why.",
      `3. For each survivor compute horizontal coverage at ${e.typ>0?ef(e.typ,2)+" m":"the typical distance"} from the datasheet depth FOV, and confirm usable tracking range and accuracy at ${e.far>0?ef(e.far,2)+" m":"the far edge"}.`,
      "4. Confirm the SDK/middleware runs on the stated host and OS (and ARM, if relevant), and find its licence cost.",
      `5. Check price and stock at regional retailers; compute ${ef(s.years||5)}-year TCO (hardware + software + accessories).`,"6. Score with the weights in section 5 and pick the top 5.",
      "","Specification rules: quote the depth FOV (not RGB); quote usable tracking range for the stated tracking type, not the raw depth maximum; state the licence model and yearly cost; flag EOL or last-time-buy notices; mark any value you could not verify.","");
    P(...pOutput(s,PAGE.resultSchema(s),"sensor"),...pTail(s));
    return L.join("\n");
  },
  resultSchema(s){return {generated_at:"YYYY-MM-DD",purchase_target:s.purchase||"YYYY-MM",region:s.country,currency:s.currency,
    models:[{rank:1,brand:"",model:"",sku:"",status:"shipping | preorder | announced | eol",technology:"tof | active_stereo | passive_stereo | structured_light | lidar",
      depth_resolution:"1280x800",hfov_deg:0,vfov_deg:0,range_min_m:0.0,range_max_m:0.0,tracking_range_max_m:0.0,depth_accuracy:"",fps:0,
      interface:"usb | poe | ethernet",ip_rating:"",onboard_compute:false,tracking_software:"",max_people:0,sdk_license:"free | subscription | perpetual",
      sdk_cost_per_year:0,os_supported:["windows","linux","macos","linux_arm64"],target_software_integration:"",rgb:false,multi_device_sync:false,
      price_incl_vat:0,tco_total:0,price_source_url:"",price_checked_on:"YYYY-MM-DD",spec_source_url:"",score:0,score_breakdown:{},meets_all_hard_requirements:true,notes:""}],
    rejected:[{model:"",reason:""}],assumptions:[],open_questions:[]};},
  briefDerived(D){return {hfov_min_deg:D.hfov?+D.hfov.toFixed(1):null,vfov_min_deg:D.vfov?+D.vfov.toFixed(1):null,range_m:D.e.far>0?{min:D.e.near||0,max:D.e.far}:null,
    depth_px_min:D.px||null,people:D.ppl,needs_network:!!D.needNet,tco_ceiling:D.tco||null};},
  reqNum:["hfov_deg","range_max_m","price_incl_vat"],
  check(m,s,D){const out=[],add=(ok,t)=>out.push({ok,t});
    if(D.hfov)add(m.hfov_deg>=D.hfov-0.5,`FOV ${nf(m.hfov_deg,0)}° ${m.hfov_deg>=D.hfov-0.5?"≥":"<"} ${nf(D.hfov,0)}°`);
    if(D.vfov&&isNum(m.vfov_deg))add(m.vfov_deg>=D.vfov-0.5,`Navpični FOV ${nf(m.vfov_deg,0)}°`);
    const rmax=isNum(m.tracking_range_max_m)&&m.tracking_range_max_m>0?m.tracking_range_max_m:m.range_max_m;
    if(D.e.far>0)add(rmax>=D.e.far,`Doseg do ${nf(rmax,1)} m ${rmax>=D.e.far?"≥":"<"} ${nf(D.e.far,1)} m`);
    if(D.e.near>0&&isNum(m.range_min_m))add(m.range_min_m<=D.e.near,`Najmanjši doseg ${nf(m.range_min_m,2)} m`);
    if(D.needNet&&m.interface)add(/poe|ethernet/i.test(m.interface),`Povezava: ${m.interface}`);
    if(D.hwEff)add(m.price_incl_vat<=D.hwEff,`${nf(m.price_incl_vat,0)} ${s.currency} ${m.price_incl_vat<=D.hwEff?"≤":">"} ${nf(D.hwEff,0)}`);
    if(s.license==="free"&&(isNum(m.sdk_cost_per_year)||m.sdk_license))add((m.sdk_cost_per_year||0)===0&&m.sdk_license!=="subscription","Programska oprema brez naročnine");
    else if(s.swMax!=null&&s.license!=="free"&&isNum(m.sdk_cost_per_year))add(m.sdk_cost_per_year<=s.swMax,`Programska oprema ${nf(m.sdk_cost_per_year,0)}/leto`);
    if(s.hostOS!=="any"&&Array.isArray(m.os_supported))add(m.os_supported.some(o=>String(o).toLowerCase().startsWith(s.hostOS)),`OS: ${s.hostOS}`);
    if(D.ppl>1&&isNum(m.max_people))add(m.max_people>=D.ppl,`Osebe ${m.max_people} ≥ ${D.ppl}`);
    if(s.fpsMin>0&&isNum(m.fps))add(m.fps>=s.fpsMin,`${nf(m.fps,0)} fps`);
    if(m.technology==="structured_light"&&(D.e.far>1.5||s.light!=="dark"||s.multiSensor))add(false,"Strukturirana svetloba");
    if(m.status&&!/shipping/i.test(m.status))add(/eol/i.test(m.status)?false:null,`Status: ${m.status}`);
    return out;},
  cardMeta:m=>[m.technology,m.interface,m.status].filter(Boolean).join(" · "),
  cardSpecs:m=>[isNum(m.hfov_deg)?m.hfov_deg+"° FOV":"",isNum(m.range_max_m)?"do "+m.range_max_m+" m":"",m.tracking_software||""].filter(Boolean).join(" · "),
  tableRows:[["FOV V/N",m=>`${v2(m.hfov_deg)}° / ${v2(m.vfov_deg)}°`],["Doseg",m=>`${v2(m.range_min_m)}–${v2(m.tracking_range_max_m||m.range_max_m)} m`],["Ločljivost",m=>m.depth_resolution||"—"],
    ["Tehnologija",m=>m.technology||"—"],["Povezava",m=>m.interface||"—"],["Sledenje",m=>m.tracking_software||"—"],["Osebe",m=>v2(m.max_people)],["Licenca",m=>`${m.sdk_license||"—"} · ${v2(m.sdk_cost_per_year)}/leto`],
    ["OS",m=>Array.isArray(m.os_supported)?m.os_supported.join(", "):"—"],["TCO",m=>v2(m.tco_total)]],
  sampleModel:{rank:1,brand:"Test",model:"Depth-1",technology:"active_stereo",hfov_deg:75,vfov_deg:55,range_min_m:0.5,range_max_m:8,tracking_range_max_m:6,fps:30,interface:"usb",
    sdk_license:"free",sdk_cost_per_year:0,os_supported:["windows","linux"],max_people:4,price_incl_vat:480,status:"shipping"},
  badPatch:{hfov_deg:50},
  /* Station context. Export: what other curators may adopt. Import mappings:
     projector image width → zone width; projector content "interactive" → presence + skeleton;
     PC OS → host OS; PC GPU class → host type (macOS → Apple, NVIDIA dGPU → nvidia, otherwise x86 without GPU). */
  stationExport(s,D){const qty=D.qty;return {zoneW:s.zoneW,modes:trackModes(s),hostOS:s.hostOS,host:s.host,
    usb:D.needNet?0:qty,poe:D.needNet?qty:0,trackingLoc:s.prio.onboard===2?"onboard":(s.tr_skeleton||s.tr_hands)?"cpu":"none"};},
  stationImport:[
    {id:"zone",from:"projector",label:"Širina slike → širina območja",map:v=>isNum(v.imgW)&&v.imgW>0?{zoneW:Math.round(v.imgW*100)/100}:null,describe:v=>`slika ${nf(v.imgW,2)} m`},
    {id:"modes",from:"projector",label:"Interaktivna vsebina → prisotnost in okostje",map:v=>v.content==="interactive"?{tr_presence:true,tr_skeleton:true}:null,describe:()=>"vsebina: interaktivno"},
    {id:"host",from:"pc",label:"Operacijski sistem in vrsta računalnika",map:v=>typeof v.os==="string"?{hostOS:v.os,host:v.os==="macos"?"apple":(v.gpuTier>=3&&v.gpuNvidia)?"nvidia":"cpu"}:null,
      describe:v=>`OS ${v.os==="any"?"vseeno":v.os}, grafika razreda ${v.gpuTier}${v.gpuNvidia?" (NVIDIA)":""}`}],
  tests(T,near){
    const g=PAGE.presets[0].state(),Dg=PAGE.derive(g);
    T("Galerija: FOV 4,3 m pri 3 m ≈ 71,3°",near(Dg.hfov,71.26,0.01),Dg.hfov);
    T("Galerija: pokritost pri 1,5 m = 2,15 m",near(Dg.covNear,2.15,0.01),Dg.covNear);
    T("Galerija: navpični FOV ≈ 35,1°",near(Dg.vfov,35.1,0.1),Dg.vfov);
    T("Galerija: dlani → ≥ 470 px",Dg.px===470,Dg.px);
    T("FOV in pokritost sta inverzna",near(coverageAt(hfovFor(5,2.5),2.5),5,1e-9));
    T("Dva senzorja: 8 m pri 3 m → ≈ 72,5° na senzor",near(PAGE.derive(Object.assign({},g,{zoneW:8,qty:2})).hfov,72.5,0.2));
    T("Kabel 15 m zahteva PoE",PAGE.derive(Object.assign({},g,{cableLen:15})).needNet===true);
    T("Strop: razdalja = višina montaže",(()=>{const d=PAGE.derive(Object.assign({},g,{mount:"ceiling",mountH:4,tr_skeleton:false,tr_hands:false,tr_floor:true}));return d.e.far===4&&near(d.hfov,hfovFor(4.3,4),1e-9);})());
    T("Strukturirana svetloba izločena nad 1,5 m",Dg.hard.some(h=>h.includes("not structured light")));
    T("Brez GPU: zahteva sledenje brez CUDA",Dg.hard.some(h=>h.includes("without an NVIDIA/CUDA GPU")));
    T("TCO: 1 × (800 + 200 × 5) = 1800",Dg.tco===1800,Dg.tco);
    const st={version:1,projector:{at:"2026-11-28T10:00:00Z",values:{imgW:5.3333,content:"interactive"}},pc:{at:"2026-11-28T10:00:00Z",values:{os:"linux",gpuTier:2,gpuNvidia:false}}};
    const b=Object.assign(PAGE.blank(),{notes:"moje"}),gr=stationGroups(st,b),by=id=>gr.find(x=>x.id===id)||{patch:{}};
    T("Postaja: širina slike → širina območja",by("zone").patch.zoneW===5.33);
    T("Postaja: interaktivno → prisotnost + okostje",by("modes").patch.tr_skeleton===true&&by("modes").patch.tr_presence===true);
    T("Postaja: OS in vrsta računalnika iz kuratorja računalnikov",by("host").patch.hostOS==="linux"&&by("host").patch.host==="cpu");
    T("Postaja: macOS → Apple, NVIDIA dGPU → nvidia",stationGroups({version:1,pc:{values:{os:"macos",gpuTier:2}}},b)[0].patch.host==="apple"&&stationGroups({version:1,pc:{values:{os:"windows",gpuTier:3,gpuNvidia:true}}},b)[0].patch.host==="nvidia");
    T("Postaja: prevzem vseh ohrani opombe in zaključi prevzem",(()=>{let s=b;gr.forEach(x=>{s=applyPatch(s,x.patch);});return s.notes==="moje"&&s.zoneW===5.33&&stationGroups(st,s).every(x=>!x.pending);})());
    T("Postaja: izvoz za kurator računalnikov",(()=>{const e=PAGE.stationExport(g,Dg);return e.hostOS==="linux"&&e.usb===1&&e.poe===0&&e.trackingLoc==="cpu";})());
  }
};
