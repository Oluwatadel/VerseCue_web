// Shared by the website and the isolated desktop Studio preview.
export const seasonOptions=[['default','Default appearance'],['auto','Automatic Christmas · Dec 1–Jan 6'],['christmas','Christmas'],['advent','Advent'],['lent','Lent'],['easter','Easter'],['pentecost','Pentecost']];
export const seasonDetails={
 christmas:{label:'Christmas',greeting:'Joy to the world.',message:'Celebrating the birth of Christ. The Word, made visible.',colors:{bg:'#081b17',panel:'#132d27',deep:'#0a211c',line:'#345348',ink:'#f7f2e5',muted:'#b8cebf',gold:'#f0cb80',mint:'#a5dec1',sidebar:'#0c231d',header:'#112b23',item:'#203c30'}},
 advent:{label:'Advent',greeting:'A season of hope.',message:'Prepare the way. Share the Word.',colors:{bg:'#151027',panel:'#27203c',deep:'#1b1530',line:'#4a3e62',ink:'#f5effd',muted:'#c5b6d6',gold:'#e9c981',mint:'#d7b2df',sidebar:'#1a1430',header:'#241b39',item:'#352945'}},
 lent:{label:'Lent',greeting:'Reflect. Renew. Return.',message:'A season of prayer and reflection.',colors:{bg:'#171125',panel:'#2b223b',deep:'#1e172b',line:'#4e405e',ink:'#f5f0f8',muted:'#c8bad4',gold:'#dfc59c',mint:'#cbb1d8',sidebar:'#1c152a',header:'#292035',item:'#382d45'}},
 easter:{label:'Easter',greeting:'He is risen.',message:'Celebrating the hope of the resurrection.',colors:{bg:'#102332',panel:'#20394a',deep:'#142c3a',line:'#456174',ink:'#fff8e9',muted:'#c5d6df',gold:'#f3d590',mint:'#b5e2d2',sidebar:'#162d3b',header:'#1b3443',item:'#2c4757'}},
 pentecost:{label:'Pentecost',greeting:'One Spirit. One church.',message:'Celebrate the gift of the Holy Spirit.',colors:{bg:'#241219',panel:'#3c2328',deep:'#2c1920',line:'#67434a',ink:'#fff1e8',muted:'#dcc0bd',gold:'#f0c37e',mint:'#e4bca1',sidebar:'#2b171e',header:'#351d24',item:'#4c2c31'}}
};
export function validSeason(value){return seasonOptions.some(([key])=>key===value);}
export function resolvedSeason(value,date=new Date()){
 if(value==='auto'){const m=date.getMonth(),d=date.getDate();return m===11||(m===0&&d<=6)?'christmas':'default';}
 return validSeason(value)?value:'default';
}
export function nextSeasonCheck(date=new Date()){const next=new Date(date);next.setHours(24,0,0,100);return Math.max(1000,next.getTime()-date.getTime());}
