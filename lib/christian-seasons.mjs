export const seasonOptions=[["default", "Default appearance"], ["auto", "Automatic Christian seasons"], ["christmas", "Christmas"], ["newyear", "New Year"], ["advent", "Advent"], ["lent", "Lent"], ["easter", "Easter"], ["pentecost", "Pentecost"]];
export const seasonDetails={"christmas": {"label": "Christmas", "greeting": "Joy to the world.", "message": "Celebrating the birth of Christ. The Word, made visible.", "colors": {"bg": "#081b17", "panel": "#132d27", "deep": "#0a211c", "line": "#345348", "ink": "#f7f2e5", "muted": "#b8cebf", "gold": "#f0cb80", "mint": "#a5dec1", "sidebar": "#0c231d", "header": "#112b23", "item": "#203c30"}}, "advent": {"label": "Advent", "greeting": "A season of hope.", "message": "Prepare the way. Share the Word.", "colors": {"bg": "#151027", "panel": "#27203c", "deep": "#1b1530", "line": "#4a3e62", "ink": "#f5effd", "muted": "#c5b6d6", "gold": "#e9c981", "mint": "#d7b2df", "sidebar": "#1a1430", "header": "#241b39", "item": "#352945"}}, "lent": {"label": "Lent", "greeting": "Reflect. Renew. Return.", "message": "A season of prayer and reflection.", "colors": {"bg": "#171125", "panel": "#2b223b", "deep": "#1e172b", "line": "#4e405e", "ink": "#f5f0f8", "muted": "#c8bad4", "gold": "#dfc59c", "mint": "#cbb1d8", "sidebar": "#1c152a", "header": "#292035", "item": "#382d45"}}, "easter": {"label": "Easter", "greeting": "He is risen.", "message": "Celebrating the hope of the resurrection.", "colors": {"bg": "#102332", "panel": "#20394a", "deep": "#142c3a", "line": "#456174", "ink": "#fff8e9", "muted": "#c5d6df", "gold": "#f3d590", "mint": "#b5e2d2", "sidebar": "#162d3b", "header": "#1b3443", "item": "#2c4757"}}, "pentecost": {"label": "Pentecost", "greeting": "One Spirit. One church.", "message": "Celebrate the gift of the Holy Spirit.", "colors": {"bg": "#241219", "panel": "#3c2328", "deep": "#2c1920", "line": "#67434a", "ink": "#fff1e8", "muted": "#dcc0bd", "gold": "#f0c37e", "mint": "#e4bca1", "sidebar": "#2b171e", "header": "#351d24", "item": "#4c2c31"}}, "newyear": {"label": "New Year", "greeting": "A new year. The same living Word.", "message": "Begin the year with faith, gratitude and purpose.", "colors": {"bg": "#08182b", "panel": "#162c44", "deep": "#0b2036", "line": "#365471", "ink": "#fff7df", "muted": "#c2d3e6", "gold": "#efcd82", "mint": "#b4e2dd", "sidebar": "#0c2035", "header": "#102940", "item": "#203c56"}}};
export function validSeason(value){return seasonOptions.some(([key])=>key===value);}
export function calendarDate(serverTime,fallback=new Date()){const date=new Date(serverTime||'');return Number.isFinite(date.getTime())&&date.getFullYear()>=2000&&date.getFullYear()<=2200?date:fallback;}
export function celebrationYear(serverTime,fallback=new Date()){const date=calendarDate(serverTime,fallback);return date.getFullYear()+(date.getMonth()===11?1:0);}
export function automaticSeason(date=new Date()){
 const y=date.getFullYear(),m=date.getMonth(),d=date.getDate();
 const day=Date.UTC(y,m,d),span=86400000;
 if(m===11&&d===31||m===0&&d<=3)return 'newyear';
 if(m===11&&d>=25||m===0&&d<=6)return 'christmas';
 const christmas=Date.UTC(y,11,25),weekday=new Date(christmas).getUTCDay();
 const advent=christmas-(weekday===0?28:weekday+21)*span;
 if(day>=advent&&day<christmas)return 'advent';
 // Gregorian Easter computus; all comparisons use calendar days to avoid DST shifts.
 const a=y%19,b=Math.floor(y/100),c=y%100,f=Math.floor((b+8)/25);
 const h=(19*a+b-Math.floor(b/4)-Math.floor((b-f+1)/3)+15)%30;
 const l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7;
 const k=Math.floor((a+11*h+22*l)/451),n=h+l-7*k+114;
 const easter=Date.UTC(y,Math.floor(n/31)-1,n%31+1);
 if(day>=easter-46*span&&day<easter)return 'lent';
 if(day>=easter&&day<easter+49*span)return 'easter';
 if(day>=easter+49*span&&day<easter+56*span)return 'pentecost';
 return 'default';
}
export function resolvedSeason(value,date=new Date()){return value==='auto'?automaticSeason(date):validSeason(value)?value:'default';}
export function nextSeasonCheck(date=new Date()){const next=new Date(date);next.setHours(24,0,0,100);return Math.max(1000,next.getTime()-date.getTime());}
