/* ================= Shared curator engine — formatting & helpers ================= */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const nf=(x,d=0)=>x==null||!isFinite(x)?"—":Number(x).toLocaleString("sl-SI",{minimumFractionDigits:d,maximumFractionDigits:d});
const ef=(x,d=0)=>Number(x).toLocaleString("en-GB",{minimumFractionDigits:d,maximumFractionDigits:d});
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const MONTHS_EN=["January","February","March","April","May","June","July","August","September","October","November","December"];
const MONTHS_SL=["januar","februar","marec","april","maj","junij","julij","avgust","september","oktober","november","december"];
/* `CURATOR_NOW` (ISO string) pins the clock for headless tests; the browser never sets it. */
function now(){return (typeof CURATOR_NOW!=="undefined"&&CURATOR_NOW)?new Date(CURATOR_NOW):new Date();}
function monthLabel(ym,lang){const m=/^(\d{4})-(\d{2})$/.exec(ym||"");if(!m)return null;return (lang==="sl"?MONTHS_SL:MONTHS_EN)[+m[2]-1]+" "+m[1];}
function monthsAhead(ym){const m=/^(\d{4})-(\d{2})$/.exec(ym||"");if(!m)return 0;const d=now();return (+m[1]-d.getFullYear())*12+(+m[2]-1-d.getMonth());}
function thisMonth(){const d=now();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");}
function ceilTo(x,step){return Math.ceil(x/step)*step;}
function deg(r){return r*180/Math.PI;}
function rad(d){return d*Math.PI/180;}
const isNum=x=>typeof x==="number"&&isFinite(x);
const v2=x=>isNum(x)?x:"—";
const safeUrl=u=>typeof u==="string"&&/^https?:\/\//i.test(u)?u:null;
const PLAB=["ni pomembno","zaželeno","obvezno"];
