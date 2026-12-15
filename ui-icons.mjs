/** Original 24-pixel emblems. All visible labels remain native HTML text. */
const ink='#4c473e',copper='#955344',honey='#d39a61',glow='#f8d592',steel='#668791',metal='#adcbc1',pine='#40816a',leaf='#8cba78',blue='#6db6ac',pap='#fff0c7';
const p=(fill,d)=>'<path fill="'+fill+'" d="'+d+'"/>';
const handle=p(ink,'M3 19h2v-3h3v-3h3v-3h3V7h5v4h-3v3h-3v3h-3v3H7v2H3z')+
 p(copper,'M4 20h3v-2h3v-3h3v-3h3V9h2v2h-2v3h-3v3h-3v3H7v1H4z')+
 p(honey,'M5 19h2v-2h3v-3h3v-3h3v1h-2v3h-3v3H8v2H5z');
const compass=p(ink,'M9 2h6v4h3v3h4v6h-4v3h-3v4H9v-4H6v-3H2V9h4V6h3z')+
 p(pine,'M10 3h4v4h4v3h3v4h-4v3h-3v4h-4v-4H7v-4H3v-3h4V7h3z')+
 p(glow,'M11 7h3v3h3v4h-3v3h-4v-3H7v-4h3V7z')+p(steel,'M11 11h3v3h-3z');
const seed=p(pine,'M10 18v-7H8V8H5V3h5v2h3v5h2V5h2V2h5v5h-3v3h-2v4h-3v4z')+
 p(leaf,'M6 4h3v2h2v3H8V7H6zM17 5h2V3h2v3h-2v2h-3z')+
 p(copper,'M4 21v-3h4v-2h9v2h3v3z')+p(glow,'M7 18h4v1H7zM14 18h3v1h-3z');
const water=p(ink,'M7 9h5V6h7v3h2v8h-4v3H7v-2H5v-4H2V9h4v2h1z')+
 p(steel,'M7 11h10v7H8v-2H6v-3H3v-2h2v2h2zM13 8h6v7h-2v-2h1V9h-5z')+
 p(blue,'M8 11h8v4H8z')+p(metal,'M9 11h5v1H9zM3 16h2v2H3zM1 18h2v2H1z');
const basket=p(ink,'M3 11h3V8h2V6h8v2h2v3h3v9h-3v2H6v-2H3z')+
 p(copper,'M4 12h16v7h-2v2H6v-2H4zM7 9h2V7h6v2h2v2h-2V9H9v2H7z')+
 p(honey,'M5 13h14v2H5zM7 17h2v3H7zM11 16h2v4h-2zM15 17h2v3h-2z')+p(leaf,'M8 11V8h3v3h3V9h4v3H8z');
const book=p(ink,'M2 5h8l2 2 2-2h8v15h-9l-1 2-1-2H2z')+
 p(pap,'M4 6h6l1 2v10H4zM14 6h6v12h-7V8z')+
 p(honey,'M6 9h4v1H6zM6 12h4v1H6zM6 15h4v1H6zM15 9h4v1h-4zM15 12h4v1h-4zM15 15h4v1h-4z')+
 p(blue,'M16 5h2v8l-1-1-1 1z');
const map=p(ink,'M2 5h6v-2h8v2h6v15h-6v2H8v-2H2z')+
 p(pap,'M4 7h4V5h8v2h4v11h-4v2H8v-2H4z')+
 p(blue,'M10 5h3v3h2v3h-3v3h2v6h-3v-5H9v-4h3V9h-2z')+
 p(pine,'M5 9h3v3H5zM15 14h3v3h-3z')+p(copper,'M16 8h3v3h-3z');
const pouch=p(ink,'M7 4h10v4h2v3h2v9h-3v2H6v-2H3v-9h2V8h2z')+
 p(copper,'M8 5h8v4h2v3h2v7h-2v2H6v-2H4v-7h2V9h2z')+
 p(honey,'M6 10h12v5h-2v4H8v-4H6z')+p(glow,'M9 9h6v2H9zM10 13h4v3h-4z')+p(ink,'M11 14h2v1h-2z');
const fish=p(ink,'M2 6h3v2h3V6h8v2h3v2h3v5h-4v2h-3v2H8v-2H5v2H2z')+
 p(steel,'M3 8h2v3h3V8h8v2h3v2h2v2h-4v2h-3v2H8v-3H5v2H3z')+
 p(blue,'M8 10h8v2h3v2h-4v2H9v-2H6v-2h2z')+p(metal,'M9 11h6v1H9z')+p(ink,'M17 11h1v2h-1z');
const hoe=handle+p(ink,'M10 3h12v5h-3v5h-4V9h-5z')+p(steel,'M11 4h10v3h-3v5h-2V8h-5z')+p(metal,'M12 4h8v1h-8z');
const pick=handle+p(ink,'M9 3h8v2h3v3h2v6h-4v-3h-2V8h-4V7H9z')+p(steel,'M10 4h7v2h3v3h1v4h-2v-3h-2V7h-5V6h-2z')+p(metal,'M11 4h5v1h-5zM18 7h1v2h-1z');
const axe=handle+p(ink,'M10 2h11v5h-2v4h-3v2h-5V9H8V5h2z')+p(steel,'M11 3h9v4h-2v4h-6V8H9V6h2z')+p(metal,'M12 3h6v2h-6zM10 7h2v2h-2zM13 10h4v1h-4z');
const rod=handle+p(ink,'M18 3h3v10h2v6h-5v-5h1V6h-1z')+p(blue,'M20 5h1v9h-1z')+p(copper,'M19 14h3v4h-3z')+p(pap,'M19 15h3v1h-3z');
const sword=handle+p(ink,'M18 2h5v5h-2v3h-3v3h-4v3h-3l-5-5h4V9h3V6h3V4h2z')+p(steel,'M19 3h3v4h-2v3h-3v3h-3l-2-2 2-2h2V6h2V4h1z')+p(metal,'M20 3h1v3h-2v3h-3v3h-2v-2h2V8h2V5h2z')+p(glow,'M8 12h2v2h2v2h-2v-2H8z');
export const toolEmblems={auto:compass,hoe,plant:seed,water,harvest:basket,pickaxe:pick,sword,clear:axe,rod};
export const panelEmblems={journal:book,quests:book,map,bag:pouch,chest:pouch,shop:basket,shipping:basket,fish,talk:book,options:compass,craft:axe,repair:hoe,upgrade:pick,entrance:pick,coop:seed,mill:seed};
