// Spot data, boards and scoring. Edit the two EDIT ME lists to tune picks.
/* ---- EDIT ME: boards. face = [too small, good from, good to, too big] in feet ---- */
const BOARDS=[
 {name:"Puddle Jumper 5'11\"",face:[1,1.8,3.2,5],why:'41L gets you going in small, weak surf'},
 {name:"Quiver Killer 6'1\"",face:[2,3,5.5,7.5],why:'your all-rounder for this size'},
 {name:"Hypto Krypto 6'2\"",face:[2.5,3.5,6.5,8.5],clean:.05,why:'good paddle and hold in clean, solid surf'},
 {name:"Custom twin pin 6'6\"",face:[3,4.5,7.5,9.5],clean:.12,types:['reef','point'],why:'pin and channels suit clean, lined-up walls'},
 {name:"Anvil 7'0\"",face:[.4,.8,1.8,3.2],why:'extra length and paddle keep small days fun'},
 {name:"Anvil 7'0\"",face:[6,7.5,11,14],why:'extra length and paddle to get in early on big days'}];
/* ---- EDIT ME: spots. face=compass direction the beach looks; swell=[from,to] degrees it accepts;
   tide=[best low,best high] ft; size=[min,good from,good to,max] face ft; q=wave quality 0-1; gain=size boost ---- */
const S=(name,area,lat,lon,type,face,swell,tide,size,q,x={})=>({name,area,lat,lon,type,face,swell,tide,size,q,gain:1,tz:9410230,...x});
const SPOTS=[
S('La Jolla Shores','San Diego',32.857,-117.258,'beach',285,[245,310],[1,4],[1,2,5,7],.7,{gain:.85}),
S('Scripps Pier','San Diego',32.866,-117.256,'beach',270,[195,310],[1,4],[1.5,2.5,6,8],.82),
S("Black's",'San Diego',32.889,-117.254,'beach',265,[195,310],[1,4.5],[2,4,9,13],1,{gain:1.2,heavy:7,note:'Powerful, with a long cliff hike down and back.'}),
S('Windansea','San Diego',32.830,-117.282,'reef',265,[190,310],[1,4],[2,3.5,8,11],.92,{heavy:7,note:'Shallow reef, heavy shorebreak and a tight local crowd.'}),
S('Bird Rock','San Diego',32.814,-117.275,'reef',250,[190,300],[1,4],[2,3,7,9],.86,{note:'Rocky entry and exit.'}),
S('PB Point / Tourmaline','San Diego',32.805,-117.264,'reef',240,[190,290],[0,3.5],[1.5,2.5,6,9],.7),
S('Pacific Beach','San Diego',32.792,-117.257,'beach',265,[195,310],[1.5,4.5],[1,2,5,7],.68),
S('Mission Beach','San Diego',32.770,-117.254,'beach',265,[195,310],[1.5,4.5],[1,2,5,7],.7),
S('Ocean Beach','San Diego',32.750,-117.254,'beach',275,[230,310],[1,4],[1.5,2.5,5.5,8],.7,{runoff:1}),
S('Sunset Cliffs','San Diego',32.720,-117.258,'reef',255,[190,310],[0,3],[2,3.5,8,12],.9,{note:'Exits shrink at high tide. Pick yours before paddling out.'}),
S('Del Mar 15th St','North County',32.959,-117.270,'reef',260,[195,300],[1,4],[1.5,2.5,6,8],.78),
S('Cardiff Reef','North County',33.014,-117.284,'reef',255,[195,300],[0,3.5],[1.5,2.5,7,10],.82,{runoff:1}),
S("Swami's",'North County',33.034,-117.294,'point',235,[200,295],[0,3],[2.5,4,9,13],.95),
S('Beacons','North County',33.065,-117.306,'reef',255,[195,300],[1,4],[1.5,2.5,6,8],.8),
S('Oceanside Harbor','North County',33.204,-117.396,'beach',240,[180,295],[1.5,4.5],[1.5,2.5,6,8],.8),
S('Lower Trestles','Orange County',33.382,-117.590,'point',215,[170,265],[1,4.5],[2,3,8,11],1),
S('Upper Trestles','Orange County',33.385,-117.595,'point',220,[180,285],[1,4.5],[2,3,8,11],.92),
S('T-Street','Orange County',33.416,-117.620,'reef',225,[170,280],[1,4],[1.5,2.5,6,8],.82),
S('San Clemente Pier','Orange County',33.419,-117.622,'beach',225,[170,280],[1.5,4.5],[1,2,5,7],.72),
S('204s','Orange County',33.425,-117.627,'beach',225,[170,285],[1.5,4],[1.5,2.5,5.5,7.5],.72),
S('Salt Creek','Orange County',33.476,-117.725,'beach',225,[170,265],[1.5,4.5],[1.5,3,7,10],.86,{tz:9410660}),
S('Newport 56th St','Orange County',33.619,-117.941,'beach',215,[170,285],[1,4],[1.5,2.5,6,8],.82,{tz:9410660}),
S('Huntington Pier','Orange County',33.654,-118.006,'beach',215,[170,285],[1,4],[1.5,2.5,7,9],.82,{tz:9410660}),
S('El Porto','Los Angeles',33.902,-118.424,'beach',255,[235,300],[1.5,4.5],[1.5,2.5,6,8],.75,{tz:9410840}),
S('Malibu First Point','Los Angeles',34.034,-118.679,'point',170,[150,215],[1,4],[1.5,2.5,7,9],.9,{tz:9410840}),
S('County Line','Los Angeles',34.051,-118.963,'point',215,[170,285],[1,4],[1.5,2.5,7,9],.8,{tz:9410840}),
S('C Street','Ventura',34.273,-119.302,'point',210,[180,290],[1,4],[1.5,2.5,8,11],.84,{tz:9411340}),
S('Rincon','Ventura / SB',34.372,-119.478,'point',200,[248,290],[0,3],[2,3,9,13],1,{tz:9411340,runoff:1}),
S('Jalama','Central CA',34.510,-120.503,'beach',260,[200,320],[1,4],[2,3.5,8,11],.86,{tz:9412110,note:'Remote, sharky and often windy.'}),
S('Pismo Beach','Central CA',35.138,-120.645,'beach',260,[210,300],[1,4],[1.5,2.5,6,8],.72,{tz:9412110}),
S('Morro Rock','Central CA',35.374,-120.869,'beach',270,[220,320],[1.5,4.5],[1.5,3,7,9],.82,{tz:9412110}),
S('K-38','Baja',32.258,-117.000,'reef',245,[180,300],[1,4],[1.5,3,8,11],.9,{baja:1}),
S('La Fonda / K-58','Baja',32.120,-116.885,'beach',250,[185,305],[1,4],[1.5,3,8,11],.86,{baja:1,note:'Strong rips when it is big.'}),
S('Salsipuedes','Baja',31.980,-116.790,'point',250,[210,305],[0,3.5],[2.5,4,10,14],.9,{baja:1,note:'Rocky entry and steep access.'}),
S('San Miguel','Baja',31.901,-116.730,'point',220,[235,295],[0,3],[2,3.5,9,13],.94,{baja:1,runoff:1,note:'Rocky entry.'})];
const FIELDS={lat:['Home latitude',32.797],lon:['Home longitude',-117.25],wd:['Weekday max drive (min)',45],we:['Weekend max drive (min)',300],border:['Border crossing allowance (min)',90],leave:['Earliest departure (hour, 0-23)',4]};
// Live stations. Buoys correct swell size; wind stations correct the next few hours within 12 miles.
const BUOYS={'46225':['Torrey Pines',32.933,-117.391,'100'],'46258':['Mission Bay',32.749,-117.502,'220'],'46232':['Point Loma South',32.517,-117.425,'191'],'46224':['Oceanside',33.178,-117.472,'045'],'46277':['Green Beach',33.336,-117.659,'271'],'46253':['San Pedro South',33.576,-118.182,'213'],'46221':['Santa Monica Bay',33.86,-118.641,'028'],'46218':['Harvest',34.452,-120.78,'071'],'46215':['Diablo Canyon',35.204,-120.859,'076']};
const WINDS={LJAC1:['Scripps Pier',32.867,-117.257,9410230],ICAC1:['Santa Monica Pier',34.008,-118.5,9410840]};
const BUOY_FOR={'San Diego':'46258','North County':'46225','Orange County':'46277','Los Angeles':'46221','Central CA':'46215','Baja':'46232','La Jolla Shores':'46225','Scripps Pier':'46225',"Black's":'46225','Oceanside Harbor':'46224','Newport 56th St':'46253','Huntington Pier':'46253','Jalama':'46218'};
const $=id=>document.getElementById(id), D=Math.PI/180;
let cfg={time:'any',challenge:false,fav:['Pacific Beach'],home:'Pacific Beach',log:[],boards:null,baja:true,setup:false}; for(const k in FIELDS)cfg[k]=FIELDS[k][1];
try{Object.assign(cfg,JSON.parse(localStorage.surf||'{}'))}catch{}
cfg.time='any';// a leftover time filter is easy to miss, so it starts fresh each launch
const save=()=>{try{localStorage.surf=JSON.stringify(cfg)}catch{}};
const quiver=()=>cfg.boards||BOARDS;
// Other names people search for.
const AKA={'T-Street':'san clemente t street','204s':'san clemente 204','Upper Trestles':'uppers san clemente','Lower Trestles':'lowers san clemente','PB Point / Tourmaline':'tourmo pacific beach','Pacific Beach':'pb crystal pier','Ocean Beach':'ob','Mission Beach':'mb','Cardiff Reef':'encinitas','Beacons':'leucadia encinitas',"Swami's":'encinitas','C Street':'ventura point california street','El Porto':'manhattan beach','Huntington Pier':'hb','K-38':'rosarito baja mexico','San Miguel':'ensenada baja mexico','Malibu First Point':'surfrider'};
const adiff=(a,b)=>Math.abs((a-b+540)%360-180);
const lerp=(x,a,b,ya,yb)=>x<=a?ya:x>=b?yb:ya+(yb-ya)*(x-a)/(b-a);
const trap=(x,[a,b,c,d])=>x<=a||x>=d?0:x<b?(x-a)/(b-a):x<=c?1:(d-x)/(d-c);
const compass=d=>['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'][Math.round(d/22.5)%16];
const hr=h=>{h=((Math.round(h*12)/12)%24+24)%24;const m=Math.round(h%1*60),H=Math.floor(h);return (H%12||12)+(m?':'+String(m).padStart(2,'0'):'')+(H<12?'am':'pm')};
const dur=m=>m<60?m+' min':Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':'');
function drive(s){const a=Math.sin((s.lat-cfg.lat)*D/2)**2+Math.cos(s.lat*D)*Math.cos(cfg.lat*D)*Math.sin((s.lon-cfg.lon)*D/2)**2;
 const road=2*3959*Math.asin(Math.sqrt(a))*1.25;return Math.round((5+road/(28+Math.min(32,road*.8))*60+(s.baja?+cfg.border:0))/5)*5}
// Komar-Gaughan breaking height: swell height (ft) + period (s) -> approximate face (ft)
const breaker=(h,t)=>.39*9.81**.2*(t*(h*.3048)**2)**.4/.3048;
function windowFit(dir,[a,b]){const c=(a+b)/2,over=adiff(dir,c)-(b-a)/2;return lerp(over,0,35,1,.1)}
function windFit(s,sp,dir){const off=180-adiff(dir,s.face); // 0 = straight offshore
 if(sp<4)return{f:1,t:'nearly glassy'};
 if(off<=60)return{f:sp<=14?1:lerp(sp,14,28,1,.35),t:'offshore'};
 if(off<=110)return{f:lerp(sp,4,16,.95,.25),t:'cross-shore'};
 return{f:lerp(sp,4,14,.9,.12),t:'onshore'}}
// Learned corrections from session ratings. Each rating stores the correction in effect at the time plus its nudge;
// averaging those with one neutral vote keeps a single rating from swinging a spot too far.
const STEP={q:.25,z:.2};
function tuneOf(name){const l=cfg.log.filter(x=>x.spot===name),avg=k=>Math.max(-.5,Math.min(.5,l.reduce((a,x)=>a+x[k],0)/(l.length+1)));
 const q=avg('q'),z=avg('z');return{n:l.length,q,z,score:Math.exp(q),size:Math.exp(z)}}
function evalHour(s,d,i){const T=tuneOf(s.name);
 const m=d.m.hourly,w=d.w.hourly,parts=[];
 for(const p of ['swell_wave','secondary_swell_wave','wind_wave']){
  const h=m[p+'_height']?.[i],t=m[p+'_peak_period']?.[i]??m[p+'_period']?.[i],dir=m[p+'_direction']?.[i];
  if(h>0&&t>0&&dir!=null)parts.push({h:h*(d.k?.[i]??1),t,dir,f:breaker(h*(d.k?.[i]??1),t)*windowFit(dir,s.swell)*s.gain*T.size})}
 const sp=w.wind_speed_10m[i],wd=w.wind_direction_10m[i],tide=d.tide[m.time[i]],next=d.tide[m.time[i+1]];
 if(!parts.length||sp==null||wd==null)return null;
 const face=Math.hypot(...parts.map(p=>p.f)),main=parts.reduce((a,b)=>b.f>a.f?b:a);
 const period=parts.reduce((a,p)=>a+p.t*p.f**2,0)/(face**2||1);
 const want=cfg.challenge?[3,5.5,9,13]:[1.2,3,6.5,9];
 // Size ratings fix how big the waves are, not how much swell the spot handles, so its limits scale along.
 const fs=trap(face/T.size,s.size),fy=trap(face,want),size=Math.min(fs,fy),big=fs<=fy?face/T.size>s.size[2]&&'spot':face>want[2]&&'you',wind=windFit(s,sp,wd);
 const miss=tide==null?0:Math.max(s.tide[0]-tide,tide-s.tide[1],0),tf=tide==null?.75:lerp(miss,0,3,1,.25);
 const per=lerp(period,6,13,.45,1);
 let score=100*size**.8*wind.f**.8*tf**(s.type==='beach'?.5:.9)*per**.5*s.q*T.score;
 if(s.heavy&&face>s.heavy&&!cfg.challenge)score*=.6;
 score=Math.min(100,score);
 return{i,size,big,tf:tf**(s.type==='beach'?.5:.9),per,score,face,main,period,sp,wd,wind,tide,rising:next!=null&&tide!=null?next>tide:null,miss}}
function board(s,b){return quiver().map(x=>({x,v:trap(b.face,x.face)+(b.wind.f>.8?(x.clean||0):0)-(x.types&&!x.types.includes(s.type)?.3:0)})).sort((a,b)=>b.v-a.v)[0]?.x}
