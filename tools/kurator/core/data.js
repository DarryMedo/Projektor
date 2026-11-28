"use strict";
/* ================= Shared curator engine — data =================
   Countries, currencies and retailer lists per category (projector | sensor | pc). */
const COUNTRIES={SI:{sl:"Slovenija",en:"Slovenia"},HR:{sl:"Hrvaška",en:"Croatia"},AT:{sl:"Avstrija",en:"Austria"},DE:{sl:"Nemčija",en:"Germany"},
  IT:{sl:"Italija",en:"Italy"},UK:{sl:"Združeno kraljestvo",en:"United Kingdom"},US:{sl:"ZDA",en:"United States"}};
const COUNTRY_OPTS=Object.entries(COUNTRIES).map(([k,v])=>[k,v.sl]);
const CURRENCY_OPTS=[["EUR","EUR"],["USD","USD"],["GBP","GBP"],["CHF","CHF"]];
const RETAILERS={
  projector:{SI:["ceneje.si","Big Bang (bigbang.si)","Mimovrste (mimovrste.com)","Amazon.de","idealo.de","geizhals.eu"],
    HR:["jeftinije.hr","Links (links.hr)","Instar (instar-informatika.hr)","Amazon.de","idealo.de","geizhals.eu"],
    AT:["geizhals.at","MediaMarkt.at","Amazon.de","idealo.at"],DE:["idealo.de","geizhals.de","Amazon.de","MediaMarkt.de","Projektoren-Datenbank / Beamer-Discount"],
    IT:["trovaprezzi.it","idealo.it","Amazon.it","MediaWorld.it"],UK:["pricespy.co.uk","Projector Point (projectorpoint.co.uk)","Amazon.co.uk","Currys"],
    US:["B&H Photo","Adorama","Amazon.com","Best Buy","ProjectorScreen.com"]},
  sensor:{SI:["ceneje.si","Luxonis shop","Orbbec store","MyBotShop.de","Reichelt","Botland","RobotShop EU","Mouser","DigiKey"],
    HR:["Luxonis shop","Orbbec store","MyBotShop.de","Reichelt","Botland","Mouser","DigiKey"],AT:["geizhals.at","MyBotShop.de","Reichelt","Luxonis shop","Orbbec store","Mouser"],
    DE:["MyBotShop.de","Reichelt","Generation Robots","idealo.de","Luxonis shop","Orbbec store","Mouser"],IT:["RobotShop EU","Generation Robots","Luxonis shop","Orbbec store","Mouser"],
    UK:["The Pi Hut","RobotShop","Luxonis shop","Orbbec store","Mouser UK"],US:["Luxonis shop","Orbbec store","RobotShop","Mouser","DigiKey","B&H Photo"]},
  pc:{SI:["ceneje.si","Big Bang","Mimovrste","Amazon.de","geizhals.eu","idealo.de"],HR:["jeftinije.hr","Links","Instar","Amazon.de","geizhals.eu"],
    AT:["geizhals.at","MediaMarkt.at","Amazon.de"],DE:["geizhals.de","idealo.de","Amazon.de","Alternate","Cyberport"],IT:["trovaprezzi.it","Amazon.it","idealo.it"],
    UK:["pricespy.co.uk","Scan","Overclockers UK","Amazon.co.uk"],US:["B&H Photo","Newegg","Amazon.com","CDW"]}};
function retailersFor(cat,country){const t=RETAILERS[cat]||{};return t[country]||t.SI||[];}
function countryOf(code){return COUNTRIES[code]||COUNTRIES.SI;}
