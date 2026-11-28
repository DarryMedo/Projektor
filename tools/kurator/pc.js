/* ================= PC curator (kurator-racunalniki.html) ================= */
const SWP={touchdesigner:{en:"TouchDesigner"},unity:{en:"Unity"},unreal:{en:"Unreal Engine",minTier:3},notch:{en:"Notch",minTier:3,nvidia:true},
  resolume:{en:"Resolume"},web:{en:"a browser-based kiosk app",ram:8},python:{en:"Python / OpenCV"},player:{en:"a video player (mpv/VLC)",ram:8}};
const CPLX={video:{sl:"predvajanje videa",en:"video playback",tier:1,ram:8},light2d:{sl:"lahka 2D interakcija",en:"light 2D interactive graphics",tier:1,ram:16},
  light3d:{sl:"lahek realnočasovni 3D",en:"light real-time 3D",tier:2,ram:16},heavy3d:{sl:"zahteven 3D / delci",en:"heavy real-time 3D / particles",tier:3,ram:32},
  ml:{sl:"strojno učenje na GPU",en:"GPU machine-learning inference",tier:3,ram:32}};
const TIER={1:{sl:"osnovna iGPU",en:"basic integrated graphics (Intel N-series class) is enough",w:15},
  2:{sl:"sodobna iGPU",en:"modern integrated graphics (Intel Arc / AMD Radeon 780M class or better)",w:45},
  3:{sl:"dGPU ≥ 8 GB",en:"dedicated GPU with ≥ 8 GB VRAM (GeForce RTX 4060 class or better)",w:150,vram:8},
  4:{sl:"dGPU ≥ 12 GB",en:"dedicated GPU with ≥ 12 GB VRAM (GeForce RTX 4070 class or better)",w:250,vram:12}};
const TRACK={none:{sl:"brez",en:"no body tracking on the PC"},onboard:{sl:"na senzorju",en:"tracking runs on the sensor (e.g. DepthAI); the PC only receives results"},
  cpu:{sl:"CPU (npr. Nuitrack)",en:"skeleton tracking on the PC CPU (e.g. Nuitrack)"},cuda:{sl:"NVIDIA GPU (npr. Orbbec Body Tracking)",en:"body tracking on an NVIDIA GPU via CUDA (e.g. Orbbec / Azure Kinect Body Tracking)"}};
const CODEC={none:"",h264:"H.264",hevc:"H.265/HEVC",av1:"AV1",hap:"HAP",prores:"ProRes"};
const OSP={any:"any OS",windows:"Windows 11",linux:"Linux",macos:"macOS"};
const RES_PX={wxga:[1280,800],"1080p":[1920,1080],wuxga:[1920,1200],"4ke":[3840,2160],"4kn":[3840,2160]};
const STORAGE_STEPS=[128,256,512,1024,2048,4096];

function pixelRate(n,w,h,hz){return n*w*h*hz/1e6;}
function storageFor(contentGB){const need=((contentGB||0)*1.5+64)*1.2;return STORAGE_STEPS.find(x=>x>=need)||4096;}
function gpuTier(s){
  const c=CPLX[s.complexity]||CPLX.light2d;let t=c.tier,why=[`vsebina »${c.sl}« → ${c.tier}`];
  const pr=(s.displays>0&&s.outW>0&&s.outH>0&&s.outHz>0)?pixelRate(s.displays,s.outW,s.outH,s.outHz):0;
  if(pr>520){t++;why.push(`> 4K60 slikovnih točk (${Math.round(pr)} Mpx/s) +1`);}
  if(pr>1100){t++;why.push("> 2 × 4K60 +1");}
  const sw=SWP[s.software]||{};if(sw.minTier&&t<sw.minTier){t=sw.minTier;why.push(`${sw.en} zahteva vsaj ${sw.minTier}`);}
  if(s.tracking==="cuda"&&t<3){t=3;why.push("sledenje s CUDA zahteva NVIDIA GPU");}
  return {tier:Math.min(4,t),pr,why,nvidia:!!(sw.nvidia||s.tracking==="cuda")};
}

const PAGE={
  category:"pc",lsKey:"projektor-pc-v2",legacyKeys:["projektor-kurator-racunalniki-v1"],filePrefix:"racunalnik",briefSchema:"projektor-pc-brief/1",
  steps:[
    {id:"s1",title:"Programska oprema in vsebina",sub:"Program in zahtevnost vsebine določata razred grafike, pomnilnik in procesor.",groups:[
      {kind:"grid",f:[
        {k:"software",t:"select",l:"Glavni program",o:[["touchdesigner","TouchDesigner"],["unity","Unity"],["unreal","Unreal Engine"],["notch","Notch"],["resolume","Resolume"],["web","spletni kiosk"],["python","Python / OpenCV"],["player","predvajalnik videa"]]},
        {k:"contentGB",t:"num",l:"Velikost vsebine",u:"GB",min:0,step:1},
        {k:"codec",t:"select",l:"Video kodek",o:[["none","ni videa"],["h264","H.264"],["hevc","H.265 / HEVC"],["av1","AV1"],["hap","HAP"],["prores","ProRes"]]},
        {k:"osPref",t:"select",l:"Operacijski sistem",o:[["any","vseeno"],["windows","Windows"],["linux","Linux"],["macos","macOS"]]}]},
      {kind:"opts",k:"complexity",label:"Zahtevnost vsebine",o:[["video","Predvajanje videa"],["light2d","Lahka 2D interakcija"],["light3d","Lahek realnočasovni 3D","npr. TouchDesigner, en projektor"],["heavy3d","Zahteven 3D","delci, simulacije, 4K"],["ml","Strojno učenje na GPU"]]}]},
    {id:"s2",title:"Izhodi in senzorji",sub:"Koliko zaslonov ali projektorjev poganja računalnik in kaj je nanj priključeno.",groups:[
      {kind:"grid",f:[
        {k:"displays",t:"num",l:"Število izhodov",u:"zasloni / projektorji",min:1,max:8,step:1},
        {k:"outW",t:"num",l:"Ločljivost — širina",u:"px",min:640,step:1},
        {k:"outH",t:"num",l:"Ločljivost — višina",u:"px",min:360,step:1},
        {k:"outHz",t:"num",l:"Osveževanje",u:"Hz",min:24,step:1},
        {k:"connector",t:"select",l:"Vrsta izhoda",o:[["any","vseeno"],["hdmi","HDMI"],["dp","DisplayPort"],["usbc","USB-C / Thunderbolt"]]}]},
      {kind:"opts",k:"tracking",label:"Sledenje telesu",o:[["none","Ni sledenja"],["onboard","Na senzorju","npr. OAK / DepthAI"],["cpu","Na računalniku — CPU","npr. Nuitrack"],["cuda","Na računalniku — NVIDIA GPU","npr. Orbbec Body Tracking"]]},
      {kind:"grid",style:"margin-top:14px",f:[
        {k:"usbSensors",t:"num",l:"USB 3 senzorji",min:0,max:8,step:1},
        {k:"poeSensors",t:"num",l:"PoE / mrežni senzorji",min:0,max:8,step:1},
        {k:"extraUsb",t:"num",l:"Druge USB naprave",u:"ključki, vmesniki",min:0,max:8,step:1}]}]},
    {id:"s3",title:"Delovanje",sub:"Nenadzorovana instalacija potrebuje samodejni vklop, urnik in zanesljivo hlajenje.",groups:[
      {kind:"grid",f:[
        {k:"hpd",t:"num",l:"Ure na dan",min:0,max:24,step:0.5},{k:"dpy",t:"num",l:"Dni na leto",min:0,max:366,step:1},
        {k:"life",t:"num",l:"Doba uporabe",u:"let",min:1,max:15,step:1},{k:"noiseMax",t:"num",l:"Največji hrup",u:"dB, neobvezno",min:10,max:60,step:1},
        {k:"tempMax",t:"num",l:"Najvišja temperatura okolice",u:"°C, neobvezno",min:15,max:70,step:1}]},
      {kind:"opts",k:"operator",label:"Upravljanje",o:[["staff","Osebje vklaplja / izklaplja"],["unattended","Brez nadzora / po urniku"]]},
      {kind:"checks",label:"Obvezne zahteve",f:[
        {k:"autoPower",l:"Samodejni vklop po izpadu napajanja",s:"BIOS »Power on after AC loss«"},{k:"rtcWake",l:"Vklop po urniku",s:"RTC / pmset"},
        {k:"remote",l:"Oddaljeno upravljanje",s:"vPro / AMT ali podobno"},{k:"h247",l:"Delovanje 24/7"},{k:"fanless",l:"Brez ventilatorja"},
        {k:"dusty",l:"Prašno ali toplo okolje"},{k:"vesa",l:"Montaža VESA / skrito"},{k:"wifi",l:"Wi-Fi"},{k:"dualLan",l:"Dva omrežna priključka"}]}]},
    {id:"s4",title:"Prioritete lastnosti",sub:"Obvezne lastnosti izločajo modele, zaželene določajo vrstni red in uteži točkovanja v pozivu.",groups:[{kind:"prio"}]},
    {id:"s5",title:"Proračun in čas nakupa",sub:"Cena z DDV za računalnik, pripravljen za uporabo (z RAM in SSD, razen če dovolite barebone).",groups:[
      {kind:"grid",f:[
        {k:"budMin",t:"num",l:"Proračun od",u:"z DDV",min:0,step:50},{k:"budMax",t:"num",l:"Proračun do",u:"z DDV",min:0,step:50},
        {k:"currency",t:"select",l:"Valuta",o:CURRENCY_OPTS},{k:"purchase",t:"month",l:"Mesec nakupa"},
        {k:"country",t:"select",l:"Država nakupa",o:COUNTRY_OPTS},{k:"kwh",t:"num",l:"Cena elektrike",u:"/kWh",min:0,step:0.01},
        {k:"retailers",t:"text",l:"Prednostni trgovci",u:"neobvezno, z vejico",wide:true}]},
      {kind:"checks",label:"Možnosti",f:[{k:"configured",l:"Le konfigurirane enote",s:"z RAM in SSD, brez dokupa"},{k:"refurb",l:"Sprejmem obnovljene enote"},{k:"b2b",l:"Sprejmem B2B / distributerje"}]},
      {kind:"grid",style:"margin-top:14px",f:[{k:"notes",t:"area",l:"Dodatne opombe za agenta",u:"neobvezno, ostanejo le na tej napravi",wide:true}]}]}],
  prio:[
    {k:"business",t:"Poslovna linija",d:"Dolga dobava, stabilni BIOS-i",en:"business/commercial product line (long availability, stable firmware)",w:3},
    {k:"reliability",t:"Dokazana zanesljivost",d:"Dolgoročne ocene uporabnikov",en:"proven long-term reliability (no pattern of failures in user reports)",w:3},
    {k:"upg",t:"Nadgradljiv RAM in SSD",d:"Ne prispajkano",en:"socketed (upgradeable) RAM and SSD"},
    {k:"linuxDrv",t:"Dobri gonilniki za Linux",d:"Grafika, Wi-Fi, LAN",en:"good Linux driver support (GPU, Wi-Fi, Ethernet)"},
    {k:"nvidia",t:"NVIDIA grafika",d:"CUDA, NVENC, TouchDesigner",en:"NVIDIA GPU (CUDA/NVENC)"},
    {k:"quiet",t:"Tiho delovanje",d:"≤ 30 dB pod obremenitvijo",en:"quiet under load (≤ 30 dB)"},
    {k:"lowPower",t:"Nizka poraba",d:"Manj toplote in stroškov",en:"low power draw"},
    {k:"tb",t:"Thunderbolt / USB4",d:"Za razširitve",en:"Thunderbolt 4 / USB4 port"},
    {k:"lan25",t:"2,5 GbE ali hitreje",d:"Hitro omrežje",en:"2.5 GbE or faster Ethernet"},
    {k:"compact",t:"Majhno ohišje",d:"≤ ~1 l",en:"very compact chassis (≈ 1 litre or less)"},
    {k:"service",t:"Servis v regiji",d:"Pooblaščen servis",en:"authorised service in the purchase country"},
    {k:"warranty",t:"Garancija ≥ 3 leta",d:"Ali razširljiva",en:"warranty ≥ 3 years (or extendable)"}],
  wlab:{performance:["Zmogljivost","performance fit (GPU, CPU, RAM)"],reliability:["Zanesljivost","reliability & 24/7 suitability"],io:["Priključki","I/O fit (outputs, USB, LAN)"],
    ops:["Nenadzorovano delovanje","unattended operation (auto power-on, schedule, remote)"],thermals:["Hrup in hlajenje","noise & thermals"],tco:["Strošek lastništva","total cost of ownership (incl. power)"],
    value:["Vrednost","value for money"],support:["Podpora","regional support & warranty"]},
  blank(){return {software:"touchdesigner",contentGB:null,codec:"h264",osPref:"any",complexity:"light2d",displays:1,outW:1920,outH:1080,outHz:60,connector:"any",
    tracking:"none",usbSensors:0,poeSensors:0,extraUsb:0,hpd:null,dpy:null,life:null,noiseMax:null,tempMax:null,operator:"staff",autoPower:false,rtcWake:false,remote:false,
    h247:false,fanless:false,dusty:false,vesa:false,wifi:false,dualLan:false,budMin:null,budMax:null,currency:"EUR",purchase:thisMonth(),country:"SI",kwh:0.2,retailers:"",
    configured:true,refurb:false,b2b:false,notes:"",promptLang:"en",prio:Object.fromEntries(PAGE.prio.map(p=>[p.k,0]))};},
  presets:[{label:"Galerija (TouchDesigner + Nuitrack)",state(){return Object.assign(PAGE.blank(),{software:"touchdesigner",contentGB:50,codec:"h264",osPref:"linux",complexity:"light3d",
    displays:1,outW:1920,outH:1080,outHz:60,connector:"hdmi",tracking:"cpu",usbSensors:1,poeSensors:0,extraUsb:1,hpd:10,dpy:360,life:5,noiseMax:35,operator:"unattended",
    autoPower:true,rtcWake:true,vesa:true,budMin:600,budMax:1000,configured:true,
    prio:{business:2,reliability:2,upg:1,linuxDrv:2,nvidia:0,quiet:1,lowPower:1,tb:0,lan25:0,compact:0,service:1,warranty:1}});}}],

  derive(s){
    const D={rows:[],hard:[],soft:[],warn:[],missing:[]};
    if(!(s.displays>0&&s.outW>0&&s.outH>0&&s.outHz>0))D.missing.push("izhodi");
    if(!(s.budMax>0))D.missing.push("proračun do");
    if(!/^\d{4}-\d{2}$/.test(s.purchase||""))D.missing.push("mesec nakupa");
    const g=gpuTier(s);D.g=g;const T=TIER[g.tier];
    D.rows.push({k:"Razred grafike",v:T.sl,type:g.tier>=3?"hard":"soft",
      how:`${g.why.join("; ")}.${g.pr?` <code>slikovne točke = ${s.displays} × ${s.outW} × ${s.outH} × ${s.outHz} Hz = ${nf(g.pr,0)} Mpx/s</code> (4K60 ≈ 498).`:""}`,
      why:g.tier>=3?"Integrirana grafika za to vsebino ne zadošča.":"Integrirana grafika zadošča; dGPU bi dodal hrup, porabo in ceno."});
    if(g.tier>=3){D.hard.push(`Graphics: ${T.en}${g.nvidia?"; must be NVIDIA (CUDA)":""}.`);}
    else D.soft.push({w:3,t:`Graphics: ${T.en}; a dedicated GPU is not needed and should not be paid for.`});
    if(g.nvidia&&g.tier<3)D.hard.push("Graphics: NVIDIA GPU (CUDA) required.");
    if(s.software==="touchdesigner"&&g.tier>=2)D.soft.push({w:1,t:"TouchDesigner: NVIDIA GPUs get the broadest feature support (e.g. CUDA TOPs, NVIDIA Flow); weigh this if a dGPU is in budget."});
    // RAM
    const sw=SWP[s.software]||{};let ram=Math.max(CPLX[s.complexity].ram,sw.ram&&CPLX[s.complexity].tier<2?sw.ram:0);
    if(s.software==="unreal"||g.tier===4)ram=Math.max(ram,32);if(s.tracking==="cpu"&&ram<16)ram=16;D.ram=ram;
    D.rows.push({k:"Pomnilnik (RAM)",v:`≥ ${ram} GB`,type:"hard",how:`Vsebina »${CPLX[s.complexity].sl}« → ${CPLX[s.complexity].ram} GB${s.software==="unreal"?"; Unreal → 32 GB":""}${s.tracking==="cpu"?"; sledenje na CPU → vsaj 16 GB":""}. Integrirana grafika si deli RAM.`,why:"Premalo pomnilnika povzroča zatikanja pri dolgem delovanju."});
    D.hard.push(`Memory: ≥ ${ram} GB RAM${g.tier<=2?" (integrated graphics shares it; dual-channel required)":""}.`);
    // CPU
    let thr=4;const tw=[];if(s.tracking==="cpu"){thr=8;tw.push("sledenje na CPU");}if(["unreal","notch"].includes(s.software)||["heavy3d","ml"].includes(s.complexity)){thr=Math.max(thr,8);tw.push("zahtevna vsebina");}
    if(s.tracking==="cpu"&&s.usbSensors>1){thr=12;tw.push("več senzorjev");}D.thr=thr;
    D.rows.push({k:"Procesor",v:`≥ ${thr} niti`,type:"hard",how:tw.length?tw.join(", ")+".":"Osnovna zahteva.",why:"Sledenje okostja in realnočasovna grafika tečeta vzporedno."});
    D.hard.push(`CPU: ≥ ${thr} threads, current generation (2023 or newer)${s.tracking==="cpu"?"; with headroom for CPU skeleton tracking alongside rendering":""}.`);
    // storage & codec
    const st=storageFor(s.contentGB);D.storage=st;
    D.rows.push({k:"Shramba",v:`≥ ${st>=1024?nf(st/1024,0)+" TB":st+" GB"} NVMe`,type:"hard",how:`<code>(${nf(s.contentGB||0,0)} GB × 1,5 + 64 GB sistem) × 1,2 = ${nf(((s.contentGB||0)*1.5+64)*1.2,0)} GB</code> → naslednja standardna velikost.`,why:"Prostor za vsebino, posodobitve in rezervo."});
    D.hard.push(`Storage: ≥ ${st} GB NVMe SSD.`);
    if(s.codec!=="none"){const big=s.outW>=3800;
      if((s.codec==="hevc"||s.codec==="av1")){const t=`Video: hardware decoding of ${CODEC[s.codec]} at ${s.outW}×${s.outH}@${s.outHz}${s.displays>1?` × ${s.displays} streams`:""}.`;if(big||s.codec==="av1")D.hard.push(t);else D.soft.push({w:2,t});}
      if(s.codec==="hap"||s.codec==="prores")D.soft.push({w:2,t:`Video: ${CODEC[s.codec]} is bandwidth-heavy — prefer a PCIe 4.0 NVMe with ≥ 3 GB/s sustained read.`});}
    // outputs
    if(s.displays>0&&s.outW>0){const ct={any:"",hdmi:" via HDMI",dp:" via DisplayPort",usbc:" via USB-C/Thunderbolt"}[s.connector];
      D.hard.push(`Outputs: ≥ ${s.displays} simultaneous display output${s.displays>1?"s":""} at ${s.outW}×${s.outH} @ ${s.outHz} Hz${ct}.`);
      D.rows.push({k:"Izhodi",v:`${s.displays} × ${s.outW}×${s.outH} @ ${s.outHz} Hz`,type:"hard",how:"Vneseno v koraku 02.",why:"Vsak projektor potrebuje svoj izhod."});}
    // USB & LAN
    const usb=(s.usbSensors||0)+(s.extraUsb||0);D.usb=usb;
    if(usb>0){D.hard.push(`USB: ≥ ${usb} USB 3 (5 Gbps or faster) Type-A/C ports${s.usbSensors>0?`; depth sensors need full USB 3 bandwidth, ideally ${s.usbSensors>1?"on separate controllers":"a rear port"}`:""}.`);
      D.rows.push({k:"USB 3",v:`≥ ${usb}`,type:"hard",how:`${s.usbSensors||0} senzorjev + ${s.extraUsb||0} drugih naprav.`,why:"Globinski senzorji potrebujejo polno pasovno širino USB 3."});}
    let lan=s.dualLan?2:1;if(s.poeSensors>0&&!s.dualLan)D.soft.push({w:2,t:"Network: PoE sensors connect through a PoE switch/injector — prefer 2 Ethernet ports so sensors sit on their own network."});D.lan=lan;
    if(s.dualLan||s.poeSensors>0)D.hard.push(`Ethernet: ≥ ${lan} wired port${lan>1?"s":""}.`);
    if(s.wifi)D.hard.push("Wi-Fi 6 or newer.");
    // OS & tracking
    if(s.osPref!=="any")D.hard.push(`OS: officially supports ${OSP[s.osPref]}${s.osPref==="linux"?" (all devices working with mainline drivers)":""}.`);
    if(s.osPref==="macos"&&(s.tracking==="cpu"||s.tracking==="cuda"))D.warn.push({s:"s1",t:"Na macOS ne tečeta Nuitrack niti sledenje s CUDA — izberite sledenje na senzorju ali drug OS."});
    if(s.osPref==="macos"&&(g.nvidia||g.tier>=3))D.warn.push({s:"s1",t:"Mac nima NVIDIA ali zamenljive dGPU — ta kombinacija ni izvedljiva."});
    if(s.tracking!=="none")D.hard.push(`Tracking: ${TRACK[s.tracking].en}${s.tracking==="cpu"?" — the middleware must officially support the chosen OS":""}.`);
    // operation
    if(s.operator==="unattended"&&!s.autoPower)D.warn.push({s:"s3",info:true,t:"Pri delovanju brez nadzora priporočamo samodejni vklop po izpadu napajanja."});
    if(s.autoPower)D.hard.push("Unattended: firmware option to power on automatically after AC power loss (macOS: “Start up automatically after a power failure”).");
    if(s.rtcWake)D.hard.push("Unattended: scheduled power-on (RTC wake / macOS pmset schedule).");
    if(s.remote)D.hard.push("Remote management: out-of-band control (Intel vPro/AMT, AMD DASH or equivalent) or a documented alternative.");
    if(s.h247)D.hard.push("Rated or proven for 24/7 operation.");
    if(s.fanless){D.hard.push("Cooling: fanless (passive) design.");if(g.tier>=3)D.warn.push({s:"s3",t:"Pasivno hlajenje z namensko grafiko je redko in drago — sprostite eno od zahtev."});}
    else if(s.dusty)D.soft.push({w:2,t:"Dusty/warm environment: prefer fanless or dust-filtered designs and a wide operating temperature range."});
    if(s.noiseMax>0)D.hard.push(`Noise: ≤ ${ef(s.noiseMax)} dB(A) under the stated workload.`);
    if(s.tempMax>0)D.hard.push(`Environment: operating temperature rating ≥ ${ef(s.tempMax)} °C ambient.`);
    if(s.vesa)D.hard.push("Mounting: VESA mount or bracket available.");
    // runtime & power
    if(s.hpd>0&&s.dpy>0&&s.life>0){const H=s.hpd*s.dpy*s.life,P=T.w,kwh=H*P/1000;D.hours=H;D.energy={P,kwh,cost:s.kwh>0?kwh*s.kwh:null};
      D.rows.push({k:"Obratovalne ure in elektrika",v:`${nf(H,0)} h · ~${nf(kwh,0)} kWh`,type:"info",how:`<code>${nf(s.hpd,1)} × ${nf(s.dpy,0)} × ${nf(s.life,0)} = ${nf(H,0)} h</code>; povprečna moč razreda »${T.sl}« ~${P} W${D.energy.cost!=null?` → ~${nf(D.energy.cost,0)} ${s.currency}`:""}.`,why:"Pri dolgem delovanju poraba vpliva na skupni strošek."});
      if(H>20000)D.soft.push({w:2,t:`Runtime: ≈ ${ef(H)} hours over ${ef(s.life)} years — favour business-grade units with long warranties and replaceable fans/SSD.`});}
    // budget
    if(s.budMax>0){D.hard.push(`Price: ≤ ${ef(s.budMax)} ${s.currency} including VAT${s.configured?", as a ready-to-run configuration with RAM and SSD included":" (barebone allowed — add the RAM and SSD cost to the price)"}.`);
      D.rows.push({k:"Cena",v:`≤ ${nf(s.budMax,0)} ${s.currency}`,type:"hard",how:s.configured?"Konfigurirana enota z RAM in SSD.":"Barebone dovoljen; RAM in SSD se prištejeta.",why:"Izločitveni filter."});
      if(s.budMin>s.budMax)D.warn.push({s:"s5",t:"Spodnja meja proračuna je višja od zgornje."});
      if(g.tier>=3&&s.budMax<900)D.warn.push({s:"s5",t:"Računalnik z namensko grafiko ≥ 8 GB običajno stane več kot 900 € — proračun je verjetno prenizek."});}
    prioPush(s,D);
    const W={performance:20,reliability:15,io:10,ops:10,thermals:10,tco:10,value:15,support:10};
    if(s.operator==="unattended"||s.autoPower||s.rtcWake)W.ops+=10;if(s.fanless||s.noiseMax>0||s.prio.quiet)W.thermals+=5;if(g.tier>=3)W.performance+=10;
    if(s.prio.business||s.prio.warranty||s.prio.service)W.support+=5;if(s.prio.reliability||s.h247)W.reliability+=5;
    D.weights=normWeights(W);D.soft.sort((a,b)=>b.w-a.w);
    return D;
  },
  rail(D,s){return [["Grafika",TIER[D.g.tier].sl],["RAM",`≥ ${D.ram} GB`],["Shramba",`≥ ${D.storage} GB`],["CPU",`≥ ${D.thr} niti`],
    ["Izhodi",s.displays>0&&s.outW>0?`${s.displays} × ${s.outW}×${s.outH}`:null],["USB 3",String(D.usb)],["Ure",D.hours?nf(D.hours,0)+" h":"—"],
    ["Proračun",s.budMax>0?`≤ ${nf(s.budMax,0)} ${s.currency}`:null],["Nakup",monthLabel(s.purchase,"sl")],["Trde zahteve",String(D.hard.length+1)]];},
  mbar(D,s){return [["GPU",TIER[D.g.tier].sl],["RAM",D.ram+" GB"],["SSD",D.storage+" GB","hide-s"]];},
  buildPrompt(s,D){
    const L=[],P=(...x)=>L.push(...x),mon=monthLabel(s.purchase,"en"),C=COUNTRIES[s.country]||COUNTRIES.SI,T=TIER[D.g.tier];
    P(`# Installation PC research brief${mon?` — ${mon}`:""}, ${C.en}`,"","## 1. Role and task",
      `You are an independent analyst for small-form-factor, mini and industrial PCs that run interactive installations unattended. Find the **5 most suitable computers** for the requirements below that are **purchasable in ${C.en}${mon?` on or around ${mon}`:""}**. Work from live sources, not memory.`,"");
    P(...pTiming(s));
    const uc=[`The PC runs ${SWP[s.software].en} with ${CPLX[s.complexity].en}${s.displays>0&&s.outW>0?`, driving ${s.displays} output${s.displays>1?"s":""} at ${s.outW}×${s.outH} @ ${s.outHz} Hz`:""}.`];
    if(s.tracking!=="none")uc.push(`Body tracking: ${TRACK[s.tracking].en}${s.usbSensors>0?`, ${s.usbSensors} USB 3 depth sensor${s.usbSensors>1?"s":""}`:""}${s.poeSensors>0?`, ${s.poeSensors} PoE sensor${s.poeSensors>1?"s":""}`:""}.`);
    if(D.hours)uc.push(`It runs ${ef(s.hpd,1)} h/day, ${ef(s.dpy)} days/year for ${ef(s.life)} years (≈ ${ef(D.hours)} h)${s.operator==="unattended"?", unattended on a schedule":", switched on and off by staff"}.`);
    if(s.budMax>0)uc.push(`Budget: ${s.budMin>0?ef(s.budMin)+"–":"up to "}${ef(s.budMax)} ${s.currency} including VAT.`);
    P("## 3. Use case",uc.join(" "),"");
    P(...pList("## 4. Hard requirements — exclude any model that fails one",[...D.hard,`Availability: purchasable new${s.refurb?" or refurbished (with warranty)":""} from a retailer${s.b2b?" or B2B reseller":""} serving ${C.en}${mon?` by ${mon}`:""}.`]));
    P("## 5. Soft preferences and scoring");if(D.soft.length){P("Preferences, most important first:",...D.soft.map(x=>`- ${x.t}`));}P("",...pWeights(D));
    const rd=[`Graphics class: ${T.en} (pixel rate ${ef(D.g.pr)} Mpx/s; 4K60 ≈ 498).`,`Minimums: ${D.ram} GB RAM, ${D.thr} CPU threads, ${D.storage} GB NVMe.`];
    if(s.contentGB>0)rd.push(`Content size: ${ef(s.contentGB)} GB${s.codec!=="none"?`, video in ${CODEC[s.codec]}`:""}.`);
    rd.push(`OS: ${OSP[s.osPref]}. Ports: ${D.usb} USB 3${s.dualLan||s.poeSensors>0?`, ${D.lan} Ethernet`:""}${s.wifi?", Wi-Fi":""}.`);
    if(D.energy)rd.push(`Operating hours: ${ef(D.hours)} h${D.energy.cost!=null?`; electricity ${ef(s.kwh,2)} ${s.currency}/kWh — include energy in TCO`:""}.`);
    P("## 6. Installation data",...rd.map(x=>`- ${x}`),"");
    const shops=(s.retailers||"").split(",").map(x=>x.trim()).filter(Boolean);
    P("## 7. Sources and method","Consult and cross-check, citing a URL for every figure:",
      "- **Manufacturer specifications:** ASUS NUC, Lenovo ThinkCentre Tiny, HP Elite/Pro Mini, Dell OptiPlex Micro / Pro Micro, Minisforum, Beelink, Geekom, Zotac ZBOX/Magnus, Apple Mac mini, and industrial fanless makers (OnLogic, Advantech, Cincoze) — check BIOS power options, port lists and OS support.",
      "- **Benchmarks and reviews:** Notebookcheck, ServeTheHome, Tom's Hardware, PassMark / 3DMark results, and long-term reliability reports (forums, Reddit; treat Trustpilot-style reviews with care).",
      `- **Software requirements:** ${SWP[s.software].en} system requirements and community hardware reports${s.tracking==="cpu"?"; tracking middleware (e.g. Nuitrack) OS and CPU requirements":""}${s.tracking==="cuda"?"; body-tracking SDK GPU/CUDA requirements":""}.`,
      `- **Prices and availability in ${C.en}:** ${shops.length?shops.join(", ")+"; also ":""}${retailersFor("pc",s.country).join(", ")}${s.b2b?", plus business resellers":""}.`,
      "","Method:","1. Build a long-list of at least 20 candidate configurations.","2. Apply every hard requirement; drop failures and record why.",
      "3. Verify BIOS/firmware auto power-on and scheduled wake from manuals, not marketing pages.",`4. Check price and stock at regional retailers for the exact configuration (RAM/SSD included${s.configured?"":" or added"}).`,
      `5. Compute ${ef(s.life||5)}-year TCO including electricity, then score with the weights in section 5 and pick the top 5.`,
      "","Specification rules: give the exact SKU/configuration; distinguish integrated from dedicated GPU and give VRAM; state whether RAM/SSD are included and upgradeable; quote typical (not peak) power; mark any value you could not verify.","");
    P(...pOutput(s,PAGE.resultSchema(s),"computer"),...pTail(s));
    return L.join("\n");
  },
  resultSchema(s){return {generated_at:"YYYY-MM-DD",purchase_target:s.purchase||"YYYY-MM",region:s.country,currency:s.currency,
    models:[{rank:1,brand:"",model:"",sku:"",status:"shipping | preorder | announced | discontinued",form_factor:"mini_pc | sff | industrial_fanless | mac",
      cpu:"",cpu_threads:0,gpu:"",gpu_dedicated:false,gpu_vram_gb:0,ram_gb:0,ram_upgradable_max_gb:0,storage_gb:0,storage_slots:0,display_outputs:[],max_displays:0,
      usb3_ports:0,ethernet_ports:0,ethernet_speed_gbps:0,wifi:"",os_supported:["windows","linux","macos"],auto_power_on:true,rtc_wake:true,remote_management:"",
      fanless:false,noise_db_load:0,power_w_typical:0,vesa_mount:false,warranty_years:0,configured:true,price_incl_vat:0,tco_total:0,
      price_source_url:"",price_checked_on:"YYYY-MM-DD",spec_source_url:"",score:0,score_breakdown:{},meets_all_hard_requirements:true,notes:""}],
    rejected:[{model:"",reason:""}],assumptions:[],open_questions:[]};},
  briefDerived(D){return {gpu_tier:D.g.tier,gpu_class:TIER[D.g.tier].en,nvidia_required:D.g.nvidia,pixel_rate_mpx_s:Math.round(D.g.pr),ram_gb_min:D.ram,cpu_threads_min:D.thr,
    storage_gb_min:D.storage,usb3_min:D.usb,ethernet_min:D.lan,operating_hours:D.hours||null};},
  reqNum:["ram_gb","storage_gb","price_incl_vat"],
  check(m,s,D){const out=[],add=(ok,t)=>out.push({ok,t});
    add(m.ram_gb>=D.ram,`RAM ${nf(m.ram_gb,0)} GB ${m.ram_gb>=D.ram?"≥":"<"} ${D.ram} GB`);
    add(m.storage_gb>=D.storage,`Shramba ${nf(m.storage_gb,0)} GB ${m.storage_gb>=D.storage?"≥":"<"} ${D.storage} GB`);
    if(isNum(m.cpu_threads))add(m.cpu_threads>=D.thr,`CPU ${m.cpu_threads} niti`);
    if(D.g.tier>=3){add(m.gpu_dedicated===true&&isNum(m.gpu_vram_gb)&&m.gpu_vram_gb>=TIER[D.g.tier].vram,`dGPU ${v2(m.gpu_vram_gb)} GB VRAM`);}
    if(D.g.nvidia)add(/nvidia|geforce|rtx|quadro/i.test(m.gpu||""),`NVIDIA: ${m.gpu||"?"}`);
    if(isNum(m.max_displays)&&s.displays>0)add(m.max_displays>=s.displays,`Izhodi ${m.max_displays}`);
    if(D.usb>0&&isNum(m.usb3_ports))add(m.usb3_ports>=D.usb,`USB 3: ${m.usb3_ports}`);
    if((s.dualLan||s.poeSensors>0)&&isNum(m.ethernet_ports))add(m.ethernet_ports>=D.lan,`Ethernet: ${m.ethernet_ports}`);
    if(s.osPref!=="any"&&Array.isArray(m.os_supported))add(m.os_supported.some(o=>String(o).toLowerCase().startsWith(s.osPref)),`OS: ${s.osPref}`);
    if(s.autoPower)add(m.auto_power_on===true,"Samodejni vklop");
    if(s.rtcWake)add(m.rtc_wake===true,"Vklop po urniku");
    if(s.fanless)add(m.fanless===true,"Brez ventilatorja");
    if(s.noiseMax>0&&isNum(m.noise_db_load))add(m.noise_db_load<=s.noiseMax,`Hrup ${nf(m.noise_db_load,0)} dB`);
    if(s.budMax>0)add(m.price_incl_vat<=s.budMax,`${nf(m.price_incl_vat,0)} ${s.currency} ${m.price_incl_vat<=s.budMax?"≤":">"} ${nf(s.budMax,0)}`);
    if(s.configured&&typeof m.configured==="boolean")add(m.configured,"Konfigurirano z RAM in SSD");
    if(m.status&&!/shipping/i.test(m.status))add(null,`Status: ${m.status}`);
    return out;},
  cardMeta:m=>[m.form_factor,m.cpu,m.status].filter(Boolean).join(" · "),
  cardSpecs:m=>[m.gpu||"",isNum(m.ram_gb)?m.ram_gb+" GB RAM":"",isNum(m.storage_gb)?m.storage_gb+" GB":""].filter(Boolean).join(" · "),
  tableRows:[["CPU",m=>`${m.cpu||"—"} (${v2(m.cpu_threads)} niti)`],["Grafika",m=>`${m.gpu||"—"}${m.gpu_dedicated?` · ${v2(m.gpu_vram_gb)} GB`:""}`],["RAM",m=>`${v2(m.ram_gb)} GB (do ${v2(m.ram_upgradable_max_gb)})`],
    ["Shramba",m=>`${v2(m.storage_gb)} GB · ${v2(m.storage_slots)} rež`],["Izhodi",m=>`${v2(m.max_displays)} · ${Array.isArray(m.display_outputs)?m.display_outputs.join(", "):"—"}`],
    ["USB 3 / LAN",m=>`${v2(m.usb3_ports)} / ${v2(m.ethernet_ports)}`],["Samodejni vklop / urnik",m=>`${m.auto_power_on?"da":"ne"} / ${m.rtc_wake?"da":"ne"}`],
    ["Hrup / moč",m=>`${v2(m.noise_db_load)} dB / ${v2(m.power_w_typical)} W`],["Garancija",m=>`${v2(m.warranty_years)} let`],["TCO",m=>v2(m.tco_total)]],
  sampleModel:{rank:1,brand:"Test",model:"Mini-1",cpu:"Test CPU",cpu_threads:12,gpu:"Intel Arc",gpu_dedicated:false,ram_gb:16,storage_gb:512,max_displays:4,usb3_ports:4,ethernet_ports:1,
    os_supported:["windows","linux"],auto_power_on:true,rtc_wake:true,fanless:false,noise_db_load:30,configured:true,price_incl_vat:850,status:"shipping"},
  badPatch:{ram_gb:8},
  /* Station context. Export: OS, GPU class and tracking location for the sensor curator. Import mappings:
     projector minimum resolution → output size (60 Hz); projector hours/days/life/unattended → operation;
     sensor host OS → OS; sensor tracking location → tracking; sensor USB/PoE count → sensor ports. */
  stationExport(s,D){return {os:s.osPref,gpuTier:D.g.tier,gpuNvidia:D.g.nvidia||s.prio.nvidia===2,tracking:s.tracking};},
  stationImport:[
    {id:"outputs",from:"projector",label:"Ločljivost projektorja → izhod",map:v=>{const r=RES_PX[v.minRes];return r?{outW:r[0],outH:r[1],outHz:60}:null;},describe:v=>`najnižja ločljivost ${RES_PX[v.minRes]?RES_PX[v.minRes].join("×"):"?"} @ 60 Hz`},
    {id:"ops",from:"projector",label:"Obratovalni čas in upravljanje",map:v=>isNum(v.hpd)?{hpd:v.hpd,dpy:v.dpy,life:v.life,operator:v.unattended?"unattended":"staff"}:null,
      describe:v=>`${nf(v.hpd,1)} h × ${nf(v.dpy,0)} dni × ${nf(v.life,0)} let${v.unattended?", brez nadzora":""}`},
    {id:"os",from:"sensor",label:"Operacijski sistem senzorja",map:v=>typeof v.hostOS==="string"&&v.hostOS!=="any"?{osPref:v.hostOS}:null,describe:v=>`OS ${v.hostOS}`},
    {id:"tracking",from:"sensor",label:"Kje teče sledenje",map:v=>v.trackingLoc?{tracking:v.trackingLoc}:null,describe:v=>({onboard:"na senzorju",cpu:"na računalniku (CPU)",none:"brez sledenja",cuda:"NVIDIA GPU"}[v.trackingLoc]||v.trackingLoc)},
    {id:"sensors",from:"sensor",label:"Število senzorjev",map:v=>isNum(v.usb)?{usbSensors:v.usb,poeSensors:v.poe||0}:null,describe:v=>`${v.usb} USB, ${v.poe||0} PoE`}],
  tests(T,near){
    const g=PAGE.presets[0].state(),Dg=PAGE.derive(g),with_=o=>PAGE.derive(Object.assign({},g,o));
    T("1080p60 = 124,4 Mpx/s",near(pixelRate(1,1920,1080,60),124.416,1e-6));
    T("Galerija: sodobna iGPU (razred 2)",Dg.g.tier===2,Dg.g.tier);
    T("Galerija: 16 GB RAM, 8 niti, 256 GB",Dg.ram===16&&Dg.thr===8&&Dg.storage===256,[Dg.ram,Dg.thr,Dg.storage].join("/"));
    T("2 × 4K60 lahek 3D → dGPU (razred 3)",with_({displays:2,outW:3840,outH:2160}).g.tier===3);
    T("Notch → dGPU NVIDIA",(()=>{const d=with_({software:"notch"});return d.g.tier>=3&&d.g.nvidia;})());
    T("Sledenje CUDA → NVIDIA",with_({tracking:"cuda"}).g.nvidia===true);
    T("500 GB vsebine → 1 TB",storageFor(500)===1024);
    T("Brez ventilatorja + dGPU → opozorilo",with_({fanless:true,complexity:"heavy3d"}).warn.some(w=>w.s==="s3"));
    T("Energija: 45 W × 18.000 h = 810 kWh",near(Dg.energy.kwh,810,1e-6),Dg.energy.kwh);
    T("macOS + Nuitrack → opozorilo",with_({osPref:"macos"}).warn.some(w=>w.s==="s1"));
    const st={version:1,projector:{at:"2026-11-28T10:00:00Z",values:{minRes:"1080p",hpd:10,dpy:360,life:7,unattended:true}},sensor:{at:"2026-11-28T10:00:00Z",values:{hostOS:"linux",trackingLoc:"onboard",usb:1,poe:0}}};
    const b=Object.assign(PAGE.blank(),{retailers:"moji"}),gr=stationGroups(st,b),by=id=>gr.find(x=>x.id===id)||{patch:{}};
    T("Postaja: ločljivost projektorja → izhod 1920×1080 @ 60",by("outputs").patch.outW===1920&&by("outputs").patch.outH===1080&&by("outputs").patch.outHz===60);
    T("Postaja: obratovanje iz kuratorja projektorjev",by("ops").patch.hpd===10&&by("ops").patch.life===7&&by("ops").patch.operator==="unattended");
    T("Postaja: OS, sledenje in senzorji iz kuratorja senzorjev",by("os").patch.osPref==="linux"&&by("tracking").patch.tracking==="onboard"&&by("sensors").patch.usbSensors===1);
    T("Postaja: prevzem vseh ohrani trgovce",(()=>{let s=b;gr.forEach(x=>{s=applyPatch(s,x.patch);});return s.retailers==="moji"&&s.life===7&&s.tracking==="onboard";})());
    T("Postaja: izvoz za kurator senzorjev",(()=>{const e=PAGE.stationExport(g,Dg);return e.os==="linux"&&e.gpuTier===2&&e.gpuNvidia===false;})());
  }
};
