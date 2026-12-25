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
// San Clemente to the border follows the spot list from the surfcheck watch app; swell, tide and size settings are estimates.
S('204s','San Clemente',33.4419,-117.6478,'beach',225,[170,285],[1.5,4],[1.5,2.5,5.5,7.5],.72),
S('North Beach','San Clemente',33.4315,-117.633,'beach',225,[170,280],[1.5,4.5],[1,2,5,7],.66),
S('Linda Lane','San Clemente',33.4226,-117.6235,'beach',225,[170,280],[1.5,4.5],[1,2,5,7],.7),
S('San Clemente Pier','San Clemente',33.419,-117.621,'beach',225,[170,280],[1.5,4.5],[1,2,5,7],.72),
S('T-Street','San Clemente',33.4159,-117.6178,'reef',225,[170,280],[1,4],[1.5,2.5,6,8],.82),
S('Lost Winds','San Clemente',33.4101,-117.6118,'beach',225,[170,280],[1.5,4.5],[1,2,5,7],.72),
S('Riviera','San Clemente',33.408,-117.6101,'beach',225,[170,280],[1.5,4.5],[1,2,5.5,7.5],.74),
S('Calafia','San Clemente',33.4051,-117.607,'beach',225,[170,280],[1.5,4.5],[1,2,5.5,7.5],.72),
S('San Clemente State','San Clemente',33.401,-117.604,'beach',225,[170,280],[1.5,4.5],[1.5,2.5,6,8],.76),
S('Cottons','San Clemente',33.39,-117.599,'point',215,[170,265],[1,4.5],[2.5,4,10,13],.9),
S('Upper Trestles','San Clemente',33.3853,-117.5945,'point',220,[180,285],[1,4.5],[2,3,8,11],.92),
S('Lower Trestles','San Clemente',33.382,-117.59,'point',215,[170,265],[1,4.5],[2,3,8,11],1),
S('Middles','San Clemente',33.38,-117.586,'reef',215,[175,280],[1,4],[1.5,2.5,6,8],.8),
S('Churches','San Clemente',33.3792,-117.5798,'point',210,[170,275],[1,4],[1.5,2.5,7,9],.8),
S('San O - The Point','San Clemente',33.3757,-117.5708,'reef',215,[170,280],[0,3.5],[1,2,6,9],.68,{note:'Soft and slow, best on a longer board.'}),
S("San O - Old Man's",'San Clemente',33.3722,-117.5675,'reef',215,[170,280],[0,4],[1,2,5.5,8],.64,{note:'Soft and slow, best on a longer board.'}),
S('San O - Dogpatch','San Clemente',33.37,-117.5635,'reef',215,[170,280],[0,3.5],[1,1.5,5,7],.6,{note:'Soft and slow, best on a longer board.'}),
S('Oceanside Harbor','Oceanside / Carlsbad',33.204,-117.396,'beach',240,[180,295],[1.5,4.5],[1.5,2.5,6,8],.8),
S('Oceanside Pier North','Oceanside / Carlsbad',33.1945,-117.386,'beach',240,[180,295],[1.5,4.5],[1.5,2.5,6,8],.77),
S('Oceanside Pier South','Oceanside / Carlsbad',33.1915,-117.3845,'beach',240,[180,295],[1.5,4.5],[1.5,2.5,6,8],.77),
S('Tamarack','Oceanside / Carlsbad',33.1457,-117.3461,'beach',240,[185,295],[1.5,4.5],[1,2.5,6,8],.75),
S('Terramar','Oceanside / Carlsbad',33.129,-117.3365,'reef',245,[190,295],[0.5,3.5],[1.5,2.5,7,9],.78),
S('Ponto','Oceanside / Carlsbad',33.0844,-117.3123,'beach',250,[190,300],[1.5,4.5],[1.5,2.5,6,8],.76),
S('Grandview','Encinitas / Cardiff',33.0791,-117.311,'beach',250,[190,300],[1,4],[1.5,2.5,6,8],.78),
S('Leucadia','Encinitas / Cardiff',33.0696,-117.3073,'beach',255,[195,300],[1,4],[1.5,2.5,6,8],.75),
S('Beacons','Encinitas / Cardiff',33.065,-117.306,'reef',255,[195,300],[1,4],[1.5,2.5,6,8],.8),
S('Stone Steps','Encinitas / Cardiff',33.0535,-117.3015,'reef',255,[195,300],[1,4],[1.5,2.5,6,8],.76,{note:'Little beach left at high tide.'}),
S('Moonlight Beach','Encinitas / Cardiff',33.0478,-117.298,'beach',255,[195,300],[1.5,4.5],[1,2,5,7],.7),
S('D Street','Encinitas / Cardiff',33.045,-117.2975,'beach',255,[195,300],[1,4],[1.5,2.5,6,8],.76),
S('Boneyards','Encinitas / Cardiff',33.0376,-117.2956,'reef',245,[200,295],[0,3],[2.5,4,8,11],.78,{note:'Rocky, long paddle.'}),
S("Swami's",'Encinitas / Cardiff',33.0344,-117.2932,'point',235,[200,295],[0,3],[2.5,4,9,13],.95),
S('Pipes','Encinitas / Cardiff',33.0262,-117.2885,'reef',250,[195,300],[0.5,3.5],[1.5,2.5,6,9],.78),
S('San Elijo','Encinitas / Cardiff',33.0215,-117.2865,'reef',250,[195,300],[0.5,3.5],[1.5,2.5,6,8],.75),
S('Suckouts','Encinitas / Cardiff',33.0165,-117.2845,'reef',255,[195,300],[1,4],[2,3,7,9],.8,{note:'Shallow and hollow.'}),
S('Cardiff Reef','Encinitas / Cardiff',33.014,-117.284,'reef',255,[195,300],[0,3.5],[1.5,2.5,7,10],.82,{runoff:1}),
S("George's",'Encinitas / Cardiff',33.0105,-117.2815,'beach',260,[195,300],[1,4],[1.5,2.5,6,8],.73),
S('Seaside Reef','Encinitas / Cardiff',33.0022,-117.2787,'reef',260,[200,300],[0.5,3.5],[2,3,7,9],.86),
S('Tabletops','Encinitas / Cardiff',32.9979,-117.2765,'reef',260,[200,300],[0,3],[2,3,7,9],.79),
S('Pillbox','Del Mar',32.9912,-117.2745,'beach',260,[195,300],[1,4],[1.5,2.5,6,8],.75),
S('Seascape Sur','Del Mar',32.9861,-117.2725,'beach',260,[195,300],[1,4],[1.5,2.5,6,8],.74),
S('Del Mar Rivermouth','Del Mar',32.9748,-117.27,'beach',260,[195,300],[1,4],[1.5,2.5,6,8],.78,{runoff:1}),
S('Del Mar 25th St','Del Mar',32.9694,-117.2693,'beach',260,[195,300],[1,4],[1.5,2.5,6,8],.75),
S('Del Mar 15th St','Del Mar',32.959,-117.27,'reef',260,[195,300],[1,4],[1.5,2.5,6,8],.78),
S('Del Mar 8th St','Del Mar',32.952,-117.267,'reef',260,[195,300],[1,4],[1.5,2.5,6,8],.75),
S('Torrey Pines','Del Mar',32.9315,-117.2621,'beach',265,[195,305],[1,4],[1.5,2.5,6,8],.76,{runoff:1}),
S("Black's",'La Jolla',32.889,-117.254,'beach',265,[195,310],[1,4.5],[2,4,9,13],1,{gain:1.2,heavy:7,note:'Powerful, with a long cliff hike down and back.'}),
S('Scripps Pier','La Jolla',32.866,-117.256,'beach',270,[195,310],[1,4],[1.5,2.5,6,8],.82),
S('La Jolla Shores','La Jolla',32.857,-117.258,'beach',285,[245,310],[1,4],[1,2,5,7],.7,{gain:.85}),
S('Rockpile','La Jolla',32.8512,-117.2735,'reef',320,[270,325],[1,4],[3,4.5,9,12],.72,{heavy:6,note:'Shallow rock reef that needs a solid northwest swell.'}),
S('Boomer Beach','La Jolla',32.8503,-117.2747,'reef',315,[265,325],[1,4],[3,4,8,11],.7,{skip:1,heavy:5,note:'A bodysurfing beach. Check the posted rules before bringing a board.'}),
S('Hospitals','La Jolla',32.8455,-117.279,'reef',285,[230,315],[1,4],[3,4,8,11],.78,{heavy:6,note:'Shallow rock reef.'}),
S('Horseshoe','La Jolla',32.8425,-117.281,'reef',280,[220,310],[1.5,4.5],[3,4,8,11],.84,{heavy:6,note:'Shallow, heavy reef with a local crowd.'}),
S('Marine Street','La Jolla',32.837,-117.2814,'beach',270,[195,310],[1,4],[1.5,2.5,5,7],.6,{heavy:4,note:'Heavy shorebreak, mostly bodysurfed.'}),
S('Windansea','La Jolla',32.830,-117.282,'reef',265,[190,310],[1,4],[2,3.5,8,11],.92,{heavy:7,note:'Shallow reef, heavy shorebreak and a tight local crowd.'}),
S('Big Rock','La Jolla',32.8275,-117.2815,'reef',265,[200,310],[1.5,4.5],[2.5,4,8,10],.86,{heavy:5,note:'Very shallow, hollow left over rock.'}),
S('Bird Rock','La Jolla',32.814,-117.275,'reef',250,[190,300],[1,4],[2,3,7,9],.86,{note:'Rocky entry and exit.'}),
S('PB Point','Pacific / Mission Beach',32.8066,-117.2689,'reef',240,[190,290],[0,3.5],[2,3,8,11],.76,{note:'Rocky entry and exit.'}),
S('Tourmaline','Pacific / Mission Beach',32.805,-117.263,'reef',240,[190,290],[0,3.5],[1,2,6,9],.66,{note:'Soft, best on a longer board.'}),
S('Crystal Pier','Pacific / Mission Beach',32.7961,-117.2575,'beach',262,[195,305],[1.5,4.5],[1,2,5,7],.7),
S('Pacific Beach','Pacific / Mission Beach',32.792,-117.257,'beach',265,[195,310],[1.5,4.5],[1,2,5,7],.68),
S('Pacific Beach Drive','Pacific / Mission Beach',32.7906,-117.2554,'beach',265,[195,310],[1.5,4.5],[1,2,5,7],.68),
S('Mission Beach','Pacific / Mission Beach',32.770,-117.254,'beach',265,[195,310],[1.5,4.5],[1,2,5,7],.7),
S('South Mission Jetty','Pacific / Mission Beach',32.7615,-117.2528,'beach',265,[195,310],[1.5,4.5],[1.5,2.5,6,8],.76),
S('Ocean Beach','Point Loma',32.750,-117.254,'beach',275,[230,310],[1,4],[1.5,2.5,5.5,8],.7,{runoff:1}),
S('Cliffs - Luscombs','Point Loma',32.7215,-117.2568,'reef',255,[190,310],[0,3],[2,3.5,8,12],.88,{note:'Exits shrink at high tide.'}),
S('Sunset Cliffs','Point Loma',32.720,-117.258,'reef',255,[190,310],[0,3],[2,3.5,8,12],.9,{note:'Exits shrink at high tide. Pick yours before paddling out.'}),
S('Cliffs - Garbage','Point Loma',32.7178,-117.256,'reef',255,[190,310],[0,3],[2,3.5,8,12],.88,{note:'Exits shrink at high tide.'}),
S('Cliffs - Abs','Point Loma',32.715,-117.2555,'reef',255,[190,310],[0,3],[2,3.5,8,12],.88,{note:'Exits shrink at high tide.'}),
S('Cliffs - New Break','Point Loma',32.7105,-117.2562,'reef',255,[190,310],[0,3],[2,3.5,8,12],.88,{note:'Long walk in. Exits shrink at high tide.'}),
S("Cliffs - Ralph's",'Point Loma',32.7065,-117.256,'reef',245,[180,300],[0,3],[2.5,4,9,13],.9,{note:'Long paddle or boat in, near a naval base.'}),
S('Zuniga Jetty','South Bay',32.6689,-117.2231,'beach',200,[165,270],[1,4],[2,3,8,11],.76,{skip:1,note:'Boat access, next to a naval base.'}),
S('Coronado Beach','South Bay',32.6832,-117.188,'beach',215,[165,275],[1.5,4.5],[1,2,6,8],.7,{sewage:1}),
S('Silver Strand','South Bay',32.6334,-117.143,'beach',245,[180,290],[1.5,4.5],[1.5,2.5,6,8],.7,{sewage:1}),
S('Imperial Beach Pier','South Bay',32.579,-117.1346,'beach',265,[185,300],[1.5,4.5],[1.5,2.5,6,8],.74,{skip:1,sewage:1}),
S('Tijuana Sloughs','South Bay',32.5565,-117.1325,'reef',260,[185,300],[1,4],[4,6,13,18],.8,{skip:1,sewage:1,heavy:8,note:'Remote big-wave spot, far offshore.'}),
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
const BUOY_FOR={'San Clemente':'46277','Salt Creek':'46277','Oceanside / Carlsbad':'46224','Encinitas / Cardiff':'46225','Del Mar':'46225','La Jolla':'46258','Pacific / Mission Beach':'46258','Point Loma':'46258','South Bay':'46232','Rockpile':'46225','Boomer Beach':'46225','Los Angeles':'46221','Central CA':'46215','Baja':'46232','La Jolla Shores':'46225','Scripps Pier':'46225',"Black's":'46225','Newport 56th St':'46253','Huntington Pier':'46253','Jalama':'46218'};
const $=id=>document.getElementById(id), D=Math.PI/180;
let cfg={time:'any',challenge:false,fav:['Pacific Beach'],home:'Pacific Beach',log:[],boards:null,baja:true,setup:false}; for(const k in FIELDS)cfg[k]=FIELDS[k][1];
// Each person's setup lives on their own device. New visitors start with no boards and an intermediate level.
let isNew=false;try{isNew=!localStorage.surf}catch{}
cfg.level='advanced';if(isNew){cfg.level='intermediate';cfg.boards=[];cfg.fav=[]}
try{Object.assign(cfg,JSON.parse(localStorage.surf||'{}'))}catch{}
// Preferred face heights: [too small, good from, good to, too big], normally and with Challenge me on.
const LEVELS={beginner:['Beginner',[.6,1,2.5,4],[1,2,4,5.5]],intermediate:['Intermediate',[1,2,5,7],[1.8,3.5,7,9]],advanced:['Advanced',[1.2,3,6.5,9],[3,5.5,9,13]]};
const tooHard=s=>cfg.level==='beginner'&&(!!s.heavy||s.type!=='beach'&&!/^Soft/.test(s.note||''));
// This spot was split in two; carry saved choices over.
const OLD={'PB Point / Tourmaline':['Tourmaline','PB Point']},renamed=n=>OLD[n]?.[0]||n;
cfg.home=renamed(cfg.home);cfg.fav=[...new Set(cfg.fav.flatMap(n=>OLD[n]||n))];for(const x of cfg.log)x.spot=renamed(x.spot);
cfg.time='any';// a leftover time filter is easy to miss, so it starts fresh each launch
const save=()=>{try{localStorage.surf=JSON.stringify(cfg)}catch{}};
const quiver=()=>cfg.boards||BOARDS;
// Other names people search for.
const AKA={'T-Street':'t street','204s':'204','Upper Trestles':'uppers','Lower Trestles':'lowers','Cottons':'trestles','Middles':'trestles','Churches':'trestles church','San O - The Point':'san onofre',"San O - Old Man's":'san onofre','San O - Dogpatch':'san onofre','PB Point':'pacific beach','Tourmaline':'tourmo pb','Crystal Pier':'pb','Pacific Beach Drive':'pb','Cliffs - Luscombs':'sunset cliffs','Cliffs - Garbage':'sunset cliffs','Cliffs - Abs':'sunset cliffs','Cliffs - New Break':'sunset cliffs',"Cliffs - Ralph's":'sunset cliffs','Imperial Beach Pier':'ib','Coronado Beach':'north island','Pacific Beach':'pb crystal pier','Ocean Beach':'ob','Mission Beach':'mb','Cardiff Reef':'encinitas','Beacons':'leucadia encinitas',"Swami's":'encinitas','C Street':'ventura point california street','El Porto':'manhattan beach','Huntington Pier':'hb','K-38':'rosarito baja mexico','San Miguel':'ensenada baja mexico','Malibu First Point':'surfrider'};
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
 const want=(LEVELS[cfg.level]||LEVELS.advanced)[cfg.challenge?2:1],hard=tooHard(s);
 // Size ratings fix how big the waves are, not how much swell the spot handles, so its limits scale along.
 const fs=trap(face/T.size,s.size),fy=trap(face,want),size=Math.min(fs,fy),big=fs<=fy?face/T.size>s.size[2]&&'spot':face>want[2]&&'you',wind=windFit(s,sp,wd);
 const miss=tide==null?0:Math.max(s.tide[0]-tide,tide-s.tide[1],0),tf=tide==null?.75:lerp(miss,0,3,1,.25);
 const per=lerp(period,6,13,.45,1);
 let score=100*size**.8*wind.f**.8*tf**(s.type==='beach'?.5:.9)*per**.5*s.q*T.score;
 if(s.heavy&&face>s.heavy&&!(cfg.challenge&&cfg.level==='advanced'))score*=.6;
 if(hard)score*=.4;
 score=Math.min(100,score);
 return{i,size,big,hard,tf:tf**(s.type==='beach'?.5:.9),per,score,face,main,period,sp,wd,wind,tide,rising:next!=null&&tide!=null?next>tide:null,miss}}
function board(s,b){return quiver().map(x=>({x,v:trap(b.face,x.face)+(b.wind.f>.8?(x.clean||0):0)-(x.types&&!x.types.includes(s.type)?.3:0)})).sort((a,b)=>b.v-a.v)[0]?.x}
// Neighbouring spots within 2 km fall in the same forecast cell, so they share one download.
const POINTS=[];
for(const s of SPOTS){const i=POINTS.findIndex(p=>Math.hypot((p.lat-s.lat)*111,(p.lon-s.lon)*93)<2);s.pt=i<0?POINTS.push({lat:s.lat,lon:s.lon})-1:i}
const LISTKEY=SPOTS.map(s=>s.name+s.pt).join();
