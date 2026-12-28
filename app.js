const LEVELOPTS=Object.entries(LEVELS).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('');
let data,day,tab='today',map,pins,selH=null,open=null;
const TZ='America/Los_Angeles';
const nowLA=(when=new Date())=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(when).map(x=>[x.type,x.value]));return{date:`${p.year}-${p.month}-${p.day}`,h:+p.hour+p.minute/60}};
const wd=(d,o)=>new Date(d+'T12:00Z').toLocaleDateString('en-US',{timeZone:'UTC',...o});
const isWE=d=>[0,6].includes(new Date(d+'T12:00Z').getUTCDay());
// cfg.time is 'any' (best two hours of the day), 'now' (starting when you could get there) or an hour number.
const inTime=h=>typeof cfg.time!=='number'||h===cfg.time;
const BLEND=['score','face','period','sp','tide','size','tf','per','miss'];
// Conditions between two forecast hours.
function blend(hours,t){const i=hours.findIndex(h=>h.h===Math.floor(t)),a=hours[i],b=hours[i+1],f=t%1;if(!a)return hours.at(-1);
 const o={...(b&&f>=.5?b:a)};if(b)for(const k of BLEND)if(a[k]!=null&&b[k]!=null)o[k]=a[k]+(b[k]-a[k])*f;return o}
// Hours between the sun reaching a given angle below the horizon and sunrise: 6 degrees is first light, 12 is dawn.
function beforeRise(date,lat,deg){const doy=(Date.parse(date)-Date.parse(date.slice(0,4)+'-01-01'))/864e5+1,dec=-23.44*Math.cos(2*Math.PI*(doy+10)/365.25)*D;
 const H=a=>Math.acos((Math.sin(-a*D)-Math.sin(lat*D)*Math.sin(dec))/(Math.cos(lat*D)*Math.cos(dec)))/D/15;return H(deg)-H(.833)}
// Best two-hour session for one spot. free=true ignores drive limits and filters.
function session(n,date,free){
 const s=SPOTS[n],d=data[n],mins=drive(s),we=isWE(date),now=nowLA();if(!d)return null;
 if(!free&&(mins>(we?cfg.we:cfg.wd)||(s.baja&&!cfg.baja)||((s.skip||tooHard(s))&&!cfg.fav.includes(s.name))))return null;
 const k=d.w.daily.time.indexOf(date);if(k<0)return null;
 const toH=x=>+x.slice(11,13)+x.slice(14,16)/60,rise=toH(d.w.daily.sunrise[k]),set=toH(d.w.daily.sunset[k]),first=rise-beforeRise(date,s.lat,6),dawn=rise-beforeRise(date,s.lat,12),hours=[];
 d.m.hourly.time.forEach((t,i)=>{if(t.slice(0,10)!==date)return;const h=+t.slice(11,13);if(h<5||h>=set)return;const e=evalHour(s,d,i);if(e)hours.push({...e,h,dark:h<dawn-1/12})});
 let best=null;
 const atNow=free!==true&&cfg.time==='now'&&date===now.date;
 if(atNow){const go=now.h+mins/60,t=Math.ceil(Math.max(go,dawn,hours[0]?.h??0)*12-1e-6)/12;
  if(hours.length&&t+1.5<=set){const a=blend(hours,t);best={...a,h:t,now:t-go<.1,q:(a.score+blend(hours,t+1).score)/2}}}
 else for(let j=0;j+1<hours.length;j++){const a=hours[j],b=hours[j+1];
  if(b.h!==a.h+1||a.dark||b.h+.5>set||(date===now.date&&a.h<now.h+(free?-1:mins/60)))continue;
  if(!free&&a.h-mins/60<cfg.leave||free!==true&&!inTime(a.h))continue;
  const q=(a.score+b.score)/2;if(!best||q>best.q)best={...a,q}}
 if(!best)return free&&hours.length?{s,n,hours,mins,rise,set,first,dawn,rain:0,best:null}:null;
 const rain=d.w.hourly.precipitation.slice(Math.max(0,d.off+best.i-72),d.off+best.i).reduce((a,b)=>a+(b||0),0);
 return{s,n,best,hours,mins,rise,set,first,dawn,rain,rank:Math.max(0,best.q*fitOf(s,best)-mins*(we?.05:.2)-(rain>=.2?(s.runoff?15:8):0))}}
// Stands in for a spot whose area has not been downloaded yet.
const stub=n=>({s:SPOTS[n],n,hours:[],mins:drive(SPOTS[n]),best:null,wait:true});
const look=(n,date,free)=>data[n]?session(n,date,free):stub(n);
const homeN=()=>SPOTS.findIndex(s=>s.name===cfg.home);
const refN=()=>data[homeN()]?homeN():data.findIndex(Boolean);
// Hours that still have daylight and have not passed, judged at the home break.
function timeOpts(date){const r=session(refN(),date,true),now=nowLA(),today=date===now.date,hs=(r?.hours||[]).filter(h=>!h.dark&&h.h+1.5<=r.set&&(!today||h.h>now.h)).map(h=>h.h);
 return['any',...(r&&today&&now.h+1.5<=r.set?['now']:[]),...hs]}
const timeName=()=>cfg.time==='any'?'the best two hours of the day':cfg.time==='now'?'the two hours from when you could get there':`${span2(cfg.time)}`;
const days7=()=>data[refN()].w.daily.time.filter(d=>d>=nowLA().date).slice(0,7);
// My spots is the default once there is more than the home break to choose from, until the user picks a side.
const mine=()=>(cfg.scope||(cfg.fav.length>1?'mine':'all'))==='mine';
// How the day compares with this spot's own best, so a mellow home break can still have a great day.
const here=r=>{const x=r.best.q/r.s.q;return x>=80?'Great for this spot':x>=60?'Good for this spot':x>=40?'Fair for this spot':'Poor for this spot'};
const rank=date=>SPOTS.map((s,n)=>mine()&&!cfg.fav.includes(s.name)?null:session(n,date)).filter(Boolean).sort((a,b)=>b.rank-a.rank||a.mins-b.mins);
const verdict=q=>['Skip it','Marginal','Worth a surf','Good','Excellent'][ri(q)];
const ri=x=>{const q=Math.round(x);return q>=75?4:q>=58?3:q>=40?2:q>=22?1:0};
const sc=q=>`<span class="sc r${ri(q||0)}">${q==null?'–':Math.round(q)}</span>`;
// Swell and wind directions are where they come from, so the arrow points the other way.
const arr=d=>`<svg class="arr" viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(${Math.round(d+180)}deg)"><path d="M12 21V4M5 11l7-7 7 7"/></svg>`;
const strip=r=>`<span class="strip" aria-hidden="true">${r.hours.map(h=>`<i class="r${ri(h.score)}${h.dark?' dk':''}"></i>`).join('')}</span>`;
const key='<p class="key">'+['Skip it','Marginal','Worth a surf','Good','Excellent'].map((t,i)=>`<span><i class="r${i}"></i>${t}</span>`).join('')+'</p>';
const sun=h=>{const m=Math.round(h*60),H=Math.floor(m/60);return`${H%12||12}:${String(m%60).padStart(2,'0')}${H<12?'am':'pm'}`};
const cap=x=>x[0].toUpperCase()+x.slice(1);
const span2=h=>`${hr(h).slice(0,h<12&&h+2>=12?undefined:-2)} to ${hr(h+2)}`;
const range=f=>{const a=Math.max(1,Math.round(f*.85)),b=Math.max(a+1,Math.round(f*1.15));return f<.8?'under 1 ft':`${a}-${b} ft`};
const wind=b=>b.sp<4?'nearly calm':`${Math.round(b.sp)} mph ${compass(b.wd)}, ${b.wind.t}`;
const tide=b=>b.tide==null?'unavailable':`${b.tide.toFixed(1)} ft${b.rising==null?'':b.rising?', rising':', falling'}`;
function why(b){const good=[],bad=[],add=(f,g,x)=>f>=.8?g&&good.push(g):bad.push([f,x]);
 add(b.size**.8,'the size is right',b.big?'it is too big for this spot':'it is small');
 add(b.wind.f**.8,b.wind.t==='offshore'?'the wind is offshore':'the wind is light',`the wind is ${b.wind.t}`);
 if(b.tide!=null)add(b.tf,b.miss===0?`the tide is ${b.rising?'filling in':'dropping'} through this spot's best range`:'',`the tide is ${b.miss.toFixed(1)} ft outside its best range`);
 add(b.per**.5,b.period>=11?'the swell has real push':'','the swell is short and weak');
 const x=bad.sort((a,b)=>a[0]-b[0]).map(v=>v[1]),j=l=>l.length>1?l.slice(0,-1).join(', ')+' and '+l.at(-1):l[0];
 return b.q>=40&&good.length?`Because ${j(good)}.${x.length?` The catch: ${j(x)}.`:''}`:x.length?`Held back because ${j(x)}.`:'Conditions are average here.'}
// Level shows up as advice next to the score, never inside it.
const levelNote=(s,b)=>{const l=(LEVELS[cfg.level]||LEVELS.advanced)[0].toLowerCase(),t=tooHard(s)?'This spot is not suited to beginners.':tooBig(b)?cfg.level==='beginner'?'Likely too big for a beginner.':`Bigger than most ${l} surfers look for.`:'';return t&&`<p class="warn">${t}</p>`};
const warns=r=>{const w=[],s=r.s;if(s.note)w.push(s.note);if(s.heavy&&r.best?.face>s.heavy)w.push('Heavy at this size.');
 if(r.rain>=.2)w.push(`${r.rain.toFixed(1)} in of rain in the 3 days before. Expect runoff and check water quality.`);
 if(s.sewage)w.push('Often affected by Tijuana River sewage. Check the county beach advisories first.');
 if(s.baja)w.push('Bring your passport and check water quality. Tide is estimated from La Jolla.');return w.map(x=>`<p class="warn">${x}</p>`).join('')};
const press=(el,on)=>el.setAttribute('aria-pressed',on);
function render(){
 if(!data)return ensure();
 const dates=days7(),all={};
 if(!dates.includes(day))day=session(refN(),dates[0],true)?.best||!dates[1]?dates[0]:dates[1];
 const opts=timeOpts(day);if(!opts.includes(cfg.time))cfg.time='any';for(const d of dates)all[d]=rank(d);
 if(drawTime.last!==opts.join())drawTime(opts);
 $('days').innerHTML=dates.map((d,i)=>`<button data-d="${d}" aria-pressed="${d===day}" aria-label="${wd(d,{weekday:'long',day:'numeric'})}, ${all[d][0]?verdict(all[d][0].best.q):'no sessions'}"><small>${i?wd(d,{weekday:'short'}):'Today'}</small><b>${wd(d,{day:'numeric'})}</b><i class="r${all[d][0]?ri(all[d][0].best.q):0}"></i></button>`).join('');
 $('days').hidden=$('time').hidden=tab==='settings';$('timemsg').hidden=cfg.time!=='now'||tab==='settings';$('timemsg').textContent=nowMsg||(me?'Drive times are from your current location.':'');$('mapnote').textContent=`Scores are for ${timeName()}. Zoom in to turn dots into scores.`;
 document.querySelectorAll('#time button').forEach(b=>press(b,b.dataset.t===String(cfg.time)));document.querySelectorAll('.scope button').forEach(b=>press(b,(b.dataset.s==='mine')===mine()));$('challenge').checked=cfg.challenge;$('level').value=cfg.level;$('baja').checked=cfg.baja;$('f-border').hidden=!cfg.baja;$('home').value=cfg.home;
 document.querySelectorAll('#tabs button').forEach(b=>b.dataset.tab===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 for(const t of ['today','map','spots','settings'])$(t).hidden=t!==tab;
 if(tab==='today')today(all[day]);if(tab==='map'){drawMap();autoLocate()}if(tab==='spots')list();if(tab==='settings')logList();
 if(open!=null)sheet();
 ensure()}
function drawTime(opts){drawTime.last=opts.join();$('time').innerHTML=opts.map(o=>`<button data-t="${o}">${o==='any'?'Best time':o==='now'?'Now':hr(o)}</button>`).join('')}
function today(rs){
 const hn=homeN(),r=rs[0];let html='';
 if(!r&&!data[hn])html=`<p class="empty">${failed[SPOTS[hn].area]?`The forecast for ${cfg.home} did not load. Trying again shortly.`:`Loading the forecast for ${cfg.home}…`}</p>`;
 else if(!r)html=`<p class="empty">No sessions fit. ${mine()?'Switch to All spots, or try':'Try'} another day or time, or raise your drive limit in Settings.</p>`;
 else{const b=r.best,bd=board(r.s,b);
 html=`<article class="hero" data-n="${r.n}"><div class="eyebrow"><div><h1>${r.s.name}</h1><p class="when">${b.q<22?'Rest day. Least bad, ':''}${span2(b.h)}</p>${b.h<r.first?`<small>First light ${sun(r.first)}</small>`:''}</div><div>${sc(b.q)}<div class="lab">${verdict(b.q)}</div></div></div>
 <p>${cfg.fav.includes(r.s.name)?`<b>${here(r)}.</b> `:''}${why(b)}</p>${levelNote(r.s,b)}
 <div class="hbars" aria-hidden="true">${r.hours.map((h,i)=>`<div class="${h.h>=Math.floor(b.h)&&h.h<b.h+1.99?'on':h.dark?'dk':''}"><span><i style="height:${Math.max(4,h.score)}%"></i></span>${(h.h-Math.floor(b.h))%2===0?hr(h.h).slice(0,-1):'&nbsp;'}</div>`).join('')}</div>
 <dl class="stats"><div><dt>Faces</dt><dd>${range(b.face)}<small>${Math.round(b.main.t)}s ${compass(b.main.dir)} ${arr(b.main.dir)}</small></dd></div><div><dt>Wind</dt><dd>${Math.round(b.sp)} mph ${arr(b.wd)}<small>${compass(b.wd)}, ${b.wind.t}</small></dd></div><div><dt>Tide</dt><dd>${b.tide==null?'–':b.tide.toFixed(1)+' ft'}<small>${b.rising==null?'':b.rising?'Rising':'Falling'}</small></dd></div></dl>
 <div class="plan"><div><small>${b.now?'Leave':'Leave by'}</small><b>${b.now?'Now':hr(b.h-r.mins/60)}</b><small>${dur(r.mins)}${r.s.baja?' with border':' drive'}</small></div>${bd?`<div><small>Bring</small><b>${esc(bd.name)}</b></div>`:''}</div>
 ${warns(r)}<button class="more">See the full day</button></article>`}
 // Favorites always show, even past the drive limit, because the user chose them.
 const byScore=(a,b)=>(b.best?.q??-1)-(a.best?.q??-1),favs=SPOTS.map((x,n)=>cfg.fav.includes(x.name)?look(n,day,'fav'):null).filter(Boolean).sort(byScore);
 if(mine()){const other=SPOTS.map((x,n)=>cfg.fav.includes(x.name)?null:session(n,day)).filter(Boolean).sort((a,b)=>b.rank-a.rank||a.mins-b.mins)[0];
  // Only interrupt when the drive is worth it: a bigger gap on weekdays.
  if(other&&other.rank>(r?r.rank:0)+(isWE(day)?6:12))html+=`<button class="else" data-n="${other.n}"><span>Better elsewhere: <b>${other.s.name}</b> at ${hr(other.best.h)}, ${dur(other.mins)} away</span>${sc(other.best.q)}</button>`}
 const myList=`<h2>My spots</h2>${favs.length?`<div class="group">${favs.map(item).join('')}</div>`:''}${favs.length<3?'<p class="mut">Tap the star on any spot to add it here.</p>':''}`;
 html=mine()?myList+(r?'<h2>Best of my spots</h2>':'')+html:html+myList;
 html+=weekGrid();
 const per={},rest=mine()?[]:rs.filter(x=>x!==r&&!cfg.fav.includes(x.s.name)&&(per[x.s.area]=(per[x.s.area]||0)+1)<=2).slice(0,8).sort(byScore);
 if(rest.length)html+=`<h2>More spots</h2><div class="group">${rest.map(item).join('')}</div>`;
 html+=`${key}<p class="mut">Color strips run from 5am to sunset, with dark hours faded.${rest.length?' More spots shows up to two per area, chosen after your level, drive time and recent rain.':''}</p>`;
 html+=`<h2>Live near ${cfg.home}</h2>${livecard(hn)}<button class="btn" data-rate="">Rate a session you surfed</button>`;
 $('out').innerHTML=html}
function weekGrid(){if(!cfg.fav.length)return'';const ds=days7();
 return`<h2>My spots this week${typeof cfg.time==='number'?`, ${span2(cfg.time)}`:''}</h2><div class="week"><table><thead><tr><th scope="col">Spot</th>${ds.map(d=>`<th scope="col">${wd(d,{weekday:'short'}).slice(0,2)}</th>`).join('')}</tr></thead><tbody>${SPOTS.map((x,n)=>[x,n]).filter(([x])=>cfg.fav.includes(x.name)).map(([x,n])=>`<tr><th scope="row">${x.name}</th>${ds.map(d=>{const q=session(n,d,'fav')?.best?.q;return`<td><button data-n="${n}" data-day="${d}" class="r${ri(q||0)}" aria-label="${x.name}, ${wd(d,{weekday:'long'})}: ${q==null?'no session left':Math.round(q)}">${q==null?'–':Math.round(q)}</button></td>`}).join('')}</tr>`).join('')}</tbody></table></div>`}
function livecard(n){if(!data[n])return'<p class="live mut">Loading live readings…</p>';const{wave:w,wind:v}=data[n].live;if(!w&&!v)return`<p class="live mut">${liveTxt(n)}</p>`;
 const p=w?Math.round((w.ratio-1)*100):0;
 return`<div class="live"><dl class="stats">${w?`<div><dt>${w.name} buoy</dt><dd>${w.ft.toFixed(1)} ft${w.s?` at ${Math.round(w.s)}s`:''}<small>${w.dir!=null?`${compass(w.dir)} ${arr(w.dir)} `:''}${clock(w.t)}</small></dd></div>`:''}${v?`<div><dt>${v.name} wind</dt><dd>${v.mph<1?'Calm':`${Math.round(v.mph)} mph`}<small>${compass(v.dir)} ${arr(v.dir)} ${clock(v.t)}</small></dd></div>`:''}</dl>
 ${w?`<p class="mut">Forecast said ${w.mod.toFixed(1)} ft, so ${Math.abs(p)<5?'it is on track':`near-term swell is adjusted ${p>0?'up':'down'} ${Math.abs(p)}%`}.</p>`:''}</div>`}
const STAR='<svg viewBox="0 0 24 24"><path d="m12 3 2.7 5.800 6.300.8-4.600 4.400 1.200 6.300L12 17.200 6.400 20.300 7.600 14 3 9.600l6.300-.8Z"/></svg>';
const item=r=>{const f=cfg.fav.includes(r.s.name),home=r.s.name===cfg.home;return`<div class="item"><button class="go" data-n="${r.n}">${sc(r.best?.q)}<span><b>${r.s.name}<em>${r.best?hr(r.best.h):''}</em></b><small>${r.best?`${range(r.best.face)}, ${wind(r.best)}<br>`:r.wait?`${failed[r.s.area]?'Forecast did not load':'Loading forecast…'}<br>`:cfg.time==='any'?'No daylight left. ':cfg.time==='now'?'Too far to reach before dark. ':'Nothing at that time. '}${f&&r.best?`${here(r)}, `:''}${r.mi!=null?`${r.mi<10?r.mi.toFixed(1):Math.round(r.mi)} mi from you`:dur(r.mins)}${home?', home':''}</small>${strip(r)}</span></button><button class="st" data-star="${r.s.name}" aria-pressed="${f}" aria-label="${f?'Remove':'Add'} ${r.s.name} ${f?'from':'to'} my spots">${STAR}</button></div>`};
const norm=x=>x.toLowerCase().replace(/[^a-z0-9]/g,'');
const esc=x=>String(x).replace(/[&<>"']/g,m=>`&#${m.charCodeAt(0)};`);
// Every typed word must start a word in the spot's name, area or nicknames. Three letters or more can also match run together, like "tstreet".
const words=x=>x.toLowerCase().replace(/['’]/g,'').split(/[^a-z0-9]+/).filter(Boolean);
function hit(s,text){const q=words(text),hay=words(s.name+' '+s.area+' '+(AKA[s.name]||''));return q.every(a=>hay.some(b=>b.startsWith(a)))||norm(text).length>2&&norm(s.name).includes(norm(text))}
let area='';
// Areas are listed nearest to home first. Scrolling one into view downloads its forecast.
const areasNear=()=>{const[a,b]=homeAt(),far=Object.fromEntries(AREAS.map(x=>[x,Math.min(...inArea(x).map(s=>Math.hypot(s.lat-a,(s.lon-b)*.84)))]));return[...AREAS].sort((x,y)=>far[x]-far[y])};
let soonT;const soon=()=>{clearTimeout(soonT);soonT=setTimeout(ensure,400)};
const peek=new IntersectionObserver(es=>{for(const e of es){const a=e.target.dataset.load;if(e.isIntersecting)viewed.add(a);else if(!store.at[a])viewed.delete(a)}soon()});
function list(){const q=norm($('search').value)?$('search').value:'',all=areasNear();
 $('areas').hidden=!!q;$('areas').innerHTML=['',...all].map(a=>`<button data-area="${a}" aria-pressed="${a===area}">${a||'All areas'}</button>`).join('');
 const rows=SPOTS.map((s,n)=>[s,n]).filter(([s])=>q?hit(s,q):!area||s.area===area).map(([,n])=>look(n,day,'fav')).filter(Boolean);
 const fav=area||q?[]:rows.filter(r=>cfg.fav.includes(r.s.name)),shown=all.filter(a=>rows.some(r=>r.s.area===a));
 peek.disconnect();
 $('list').innerHTML=(fav.length?'<h2>My spots</h2><div class="group">'+fav.map(item).join('')+'</div>':'')+shown.map(a=>`<h2>${a}</h2><div class="group" data-load="${a}">`+rows.filter(r=>r.s.area===a).map(item).join('')+'</div>').join('')||'<p class="empty">No spots match that search. Try a town, like Encinitas, or part of the name.</p>';
 $('list').querySelectorAll('[data-load]').forEach(x=>peek.observe(x))}
$('areas').onclick=e=>{const b=e.target.closest('button');if(b){const x=$('areas').scrollLeft;area=b.dataset.area;list();ensure();$('areas').scrollLeft=x;$('areas').querySelector('[aria-pressed=true]').focus({preventScroll:true})}};
const homeAt=()=>{const s=SPOTS.find(s=>s.name===cfg.home);return[s.lat,s.lon]};
function drawMap(){
 if(!map){map=L.map('leaflet').setView(homeAt(),12);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);pins=L.layerGroup().addTo(map);map.on('zoomend',()=>{if(tab==='map')drawMap()});map.on('moveend',()=>{if(tab==='map'){drawView();soon()}})}
 map.invalidateSize();pins.clearLayers();if(me&&!meDot)markMe();
 // Favorites and higher scores get a full pin; anything they would cover becomes a dot until you zoom in.
 const taken=[],close=me&&nearest()[0][0]<60?nearest().map(x=>x[1]):[],rs=SPOTS.map((s,n)=>mine()&&!cfg.fav.includes(s.name)&&!close.includes(n)?null:look(n,day,'fav')).filter(Boolean).sort((a,b)=>cfg.fav.includes(b.s.name)-cfg.fav.includes(a.s.name)||(b.best?.q??-1)-(a.best?.q??-1));
 pinned=rs;for(const r of rs){const p=map.latLngToLayerPoint([r.s.lat,r.s.lon]),full=!taken.some(t=>Math.abs(t.x-p.x)<38&&Math.abs(t.y-p.y)<38);if(full)taken.push(p);
  L.marker([r.s.lat,r.s.lon],{title:r.s.name,alt:r.s.name,zIndexOffset:full?1000:0,icon:L.divIcon({className:'pin',iconSize:full?[36,36]:[24,24],html:full?sc(r.best?.q):`<span class="dot r${ri(r.best?.q||0)}"></span>`})}).on('click',()=>show(r.n)).addTo(pins)}
 drawView()}
// Your position is only kept while the app is open. It never changes the driving start point in Settings.
let meDot=null,meAt=0,autoTried=false,nowMsg='';
function setMe(c){me={lat:c.latitude,lon:c.longitude,acc:c.accuracy||0};meAt=Date.now();nowMsg='';markMe()}
function markMe(){if(!map)return;meDot?.remove();const at=[me.lat,me.lon];meDot=L.layerGroup([L.circle(at,{radius:Math.min(me.acc,3000),weight:0,fillColor:'#2358c9',fillOpacity:.15,interactive:false}),L.circleMarker(at,{radius:8,color:'#fff',weight:3,fillColor:'#2358c9',fillOpacity:1,interactive:false})]).addTo(map)}
// Now needs to know where you are. Without it, drive times fall back to the saved starting point.
function locateNow(){const no=t=>{nowMsg=me?'':t;render()};if(!navigator.geolocation)return no('This browser cannot share your location, so drive times start from your saved starting point.');
 if(!me)nowMsg='Finding your location…';
 navigator.geolocation.getCurrentPosition(g=>{setMe(g.coords);render()},e=>no(e.code===1?'Location is turned off for this app, so drive times start from your saved starting point.':'Could not find your location, so drive times start from your saved starting point.'),{timeout:10e3,maximumAge:0})}
function locate(tapped){const msg=t=>{$('nearmsg').textContent=t};if(tapped)msg('');
 if(!navigator.geolocation){if(tapped)msg('This browser cannot share your location.');return}
 if(tapped)$('here').classList.add('busy');
 navigator.geolocation.getCurrentPosition(g=>{$('here').classList.remove('busy');const{latitude:lat,longitude:lon}=g.coords;setMe(g.coords);
  const close=nearest();render();
  if(close[0][0]<60)map.fitBounds(L.latLngBounds([[lat,lon],...close.map(x=>[SPOTS[x[1]].lat,SPOTS[x[1]].lon])]),{padding:[45,45],maxZoom:14});},e=>{$('here').classList.remove('busy');if(tapped)msg(e.code===1?'Location is turned off for this app. On iPhone, allow it in Settings > Privacy & Security > Location Services > Safari Websites.':'Could not find your location. Try again with a clearer view of the sky.')},{enableHighAccuracy:true,timeout:10e3,maximumAge:60e3})}
const nearest=()=>SPOTS.map((s,n)=>[Math.hypot((s.lat-me.lat)*69,(s.lon-me.lon)*69.17*Math.cos(me.lat*D)),n]).filter(x=>!SPOTS[x[1]].skip).sort((a,b)=>a[0]-b[0]).slice(0,4);
const miles=s=>Math.hypot((s.lat-me.lat)*69,(s.lon-me.lon)*69.17*Math.cos(me.lat*D));
// Everything pinned inside the current map view, nearest first once the location is known, otherwise best first.
let pinned=[];
function drawView(){if(!map)return;const box=map.getBounds(),x=pinned.filter(r=>box.contains([r.s.lat,r.s.lon])).map(r=>({...r,mi:me?miles(r.s):null}));for(const r of x)viewed.add(r.s.area);
 x.sort((a,b)=>me?a.mi-b.mi:(b.best?.q??-1)-(a.best?.q??-1));const far=me&&nearest()[0][0]>=60;
 $('viewcount').textContent=x.length?`${x.length} ${x.length===1?'spot':'spots'} in view`:'No spots in view';
 $('near').innerHTML=(far?`<p class="mut">You are ${Math.round(nearest()[0][0])} miles from the nearest spot in the app.</p>`:'')+(x.length?`<p class="mut">${me?'Closest first':'Best first'}. Move or zoom the map to change this list.</p><div class="group">${x.map(r=>item(r)).join('')}</div>`:`<p class="mut">${mine()?'Switch to All spots, or move':'Move'} or zoom out to find some.</p>`)}
$('here').onclick=()=>locate(true);
$('near').onclick=e=>{const st=e.target.closest('[data-star]');if(st)return toggleFav(st.dataset.star);const b=e.target.closest('[data-n]');if(b)show(+b.dataset.n)};
// Locate on opening the map only if permission was already given, so nobody gets a surprise prompt.
function autoLocate(){if(autoTried)return;autoTried=true;navigator.permissions?.query({name:'geolocation'}).then(p=>{if(p.state==='granted')locate(false)}).catch(()=>{})}
let dayBefore=null,timeBefore='any';
function show(n,d){if(open==null){dayBefore=day;timeBefore=cfg.time}if(d)day=d;open=n;selH=null;sheet();if(!$('sheet').open)$('sheet').showModal();$('sheet').scrollTop=0;ensure()}
const sheetHead=s=>`<div class="head"><h2 id="sheetname" tabindex="-1" autofocus>${s.name}</h2><button class="ico" data-a="fav" aria-pressed="${cfg.fav.includes(s.name)}" aria-label="Favorite">${STAR}</button><button class="ico" data-a="close" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>`;
function sheet(){
 const el=$('sheet'),x=SPOTS[open];
 if(!data[open]){const bad=failed[x.area];el.innerHTML=`<div class="in">${sheetHead(x)}<p class="mut">${x.area}, ${x.type} break, ${dur(drive(x))} away.</p><p class="empty" role="status">${bad?'The forecast did not load. Check your connection.':'Loading the forecast…'}</p>${bad?'<button class="btn" data-a="retry">Try again</button>':''}</div>`;return}
 const r=session(open,day,true);if(!r){el.close();return}
 const s=r.s,hs=r.hours;if(!hs.some(h=>h.h===selH)){const x=session(open,day,'fav')?.best?.h;selH=x!=null&&hs.some(h=>h.h===Math.round(x))?Math.round(x):r.best?.h??hs.at(-1).h}
 const b=hs.find(h=>h.h===selH),mx=Math.max(4,...hs.map(h=>h.face));
 const plot=(t,note,v,m,c)=>`<div class="chart"><h3>${t}<small>${note}</small></h3><div class="plot">${hs.map(h=>`<button data-h="${h.h}" class="${h.h===selH?'sel':h.dark?'dk':''}" aria-label="${hr(h.h)}${h.dark?', dark':''}, ${t}: ${v(h).toFixed(0)}"><i class="${c(h)}" style="height:${Math.max(3,v(h)/m*100)}%"></i></button>`).join('')}</div>${axis}</div>`;
 const axis=`<div class="ax" aria-hidden="true">${hs.map((h,i)=>`<span>${i%2?'':hr(h.h).slice(0,-1)}</span>`).join('')}</div>`;
 const td=hs.filter(h=>h.tide!=null),lo=Math.min(-1,...td.map(h=>h.tide)),hi=Math.max(6,...td.map(h=>h.tide)),y=t=>(hi-t)/(hi-lo)*100;
 const week=days7().map(d=>[d,session(open,d,'fav')]);
 el.innerHTML=`<div class="in">${sheetHead(s)}
 <p class="mut">${s.area}, ${s.type} break, ${dur(r.mins)} away. </p><p class="mut">Dawn ${sun(r.dawn)}, first light ${sun(r.first)}, sunrise ${sun(r.rise)}, sunset ${sun(r.set)}</p>
 <div class="read" aria-live="polite"><div class="row">${sc(b.score)}<span><b>${verdict(b.score)}</b><small>${wd(day,{weekday:'long'})} at ${hr(b.h)}${b.dark?' (still dark)':''}${board(s,b)?`, bring the ${esc(board(s,b).name)}`:''}</small></span></div>${levelNote(s,b)}
 <dl class="stats"><div><dt>Faces</dt><dd>${range(b.face)}</dd></div><div><dt>Swell</dt><dd>${b.main.h.toFixed(1)} ft<small>${Math.round(b.main.t)}s ${compass(b.main.dir)} ${arr(b.main.dir)}</small></dd></div><div><dt>Wind</dt><dd>${Math.round(b.sp)} mph<small>${compass(b.wd)} ${arr(b.wd)}</small></dd></div><div><dt>Tide</dt><dd>${b.tide==null?'–':b.tide.toFixed(1)+' ft'}<small>${b.rising==null?'':b.rising?'Rising':'Falling'}</small></dd></div></dl></div>
 <div class="wk" role="group" aria-label="Day">${week.map(([d,x])=>`<button data-d="${d}" aria-pressed="${d===day}" aria-label="${wd(d,{weekday:'long'})}: ${x?.best?Math.round(x.best.q):'no session left'}"><small>${wd(d,{weekday:'short'})}</small><b class="r${ri(x?.best?.q||0)}">${x?.best?Math.round(x.best.q):'–'}</b></button>`).join('')}</div>
 <p>${b.h===r.best?.h?`${here(r)}. `:''}${why({...b,q:b.score})}</p>${r.best&&b.h!==r.best.h?`<p class="mut">Best two hours this day: ${span2(r.best.h)}, scoring ${Math.round(r.best.q)}.</p>`:''}
 ${plot('Session score','Tap an hour',h=>h.score,100,h=>'r'+ri(h.score))}${plot('Face height',`Peak ${range(mx===4?Math.max(...hs.map(h=>h.face)):mx)}`,h=>h.face,mx,()=>'f')}
 ${td.length===hs.length?`<div class="chart"><h3>Tide<small>Shaded: best here, ${s.tide[0]} to ${s.tide[1]} ft</small></h3><div class="plot tide"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><rect x="0" width="100" y="${y(s.tide[1])}" height="${y(s.tide[0])-y(s.tide[1])}"/><path d="M${hs.map((h,i)=>`${(i+.5)/hs.length*100} ${y(h.tide)}`).join('L')}"/></svg>${hs.map(h=>`<button data-h="${h.h}" class="${h.h===selH?'sel':''}" aria-label="${hr(h.h)}, tide ${h.tide.toFixed(1)} ft"></button>`).join('')}</div>${axis}</div>`:'<p class="mut">Tide data is unavailable right now.</p>'}
 ${warns(r)}${tuneTxt(s.name)?`<p class="mut">${tuneTxt(s.name)}</p>`:''}<button class="btn" data-a="rate">Rate a session here</button><h2>Live readings</h2>${livecard(open)}
 
 <details><summary>Hourly table</summary><table><tr><th>Time<th>Score<th>Faces<th>Wind<th>Tide</tr>${hs.map(h=>`<tr><td>${hr(h.h)}<td>${Math.round(h.score)}<td>${range(h.face)}<td>${wind(h)}<td>${tide(h)}</tr>`).join('')}</table></details>
 <div class="two"><a class="btn" target="_blank" rel="noopener" href="https://www.surfline.com/search/${encodeURIComponent(s.name.split(' / ')[0])}">Surfline cams</a><button class="btn" data-a="share">Share this session</button></div>
 <h2>Directions</h2><div class="two"><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&amp;destination=${s.lat},${s.lon}&amp;travelmode=driving">Google Maps</a><a class="btn" target="_blank" rel="noopener" href="https://maps.apple.com/place?coordinate=${s.lat},${s.lon}&amp;name=${encodeURIComponent(s.name)}">Apple Maps</a></div><p class="mut">The pin is the break itself, so routes end at the closest road. Check parking and beach access.</p>
 ${cfg.home===s.name?'':'<button class="btn" data-a="home">Make this my home break</button>'}</div>`}
async function get(u,ms=3e4){const r=await fetch(u,{signal:AbortSignal.timeout(ms)});if(!r.ok)throw Error(`${new URL(u).hostname} returned ${r.status}`);return r.json()}
// One dropped request should not leave the whole app empty.
const sure=u=>get(u,15e3).catch(()=>new Promise(r=>setTimeout(r,1500)).then(()=>get(u,15e3)));
// Forecasts are stored by area so a visit only downloads what it needs.
const AREAS=[...new Set(SPOTS.map(s=>s.area))],inArea=a=>SPOTS.filter(s=>s.area===a),areaOf=n=>SPOTS.find(s=>s.name===n)?.area;
const buoyOf=s=>BUOY_FOR[s.name]||BUOY_FOR[s.area],windOf=s=>Object.keys(WINDS).find(k=>Math.hypot((WINDS[k][1]-s.lat)*69,(WINDS[k][2]-s.lon)*57.5)<12);
let store={key:LISTKEY,at:{},m:{},w:{},bm:{},st:{},tides:{}};
const inflight=new Set(),failed={},viewed=new Set();
function use(){const all=SPOTS.map(s=>{const m=store.m[s.pt],w=store.w[s.pt];if(!store.at[s.area]||!m||!w)return;const off=w.hourly.time.indexOf(m.hourly.time[0]);if(off<0)return;
 const wh={...w.hourly};for(const k of ['wind_speed_10m','wind_direction_10m'])wh[k]=wh[k].slice(off);return{m,w:{...w,hourly:wh},off,tide:store.tides[s.tz]?.v||{}}});
 if(!all.some(Boolean))return;data=all;applyLive();render()}
const stamp=()=>'Updated '+new Date(store.at[areaOf(cfg.home)]||Math.max(...Object.values(store.at))).toLocaleString('en-US',{weekday:'short',hour:'numeric',minute:'2-digit'});
// Compare each buoy with what the wave model said for that hour and place, then scale the swell, fading over about a day.
function applyLive(){
 const hourIdx=(d,t)=>{const x=nowLA(new Date(t));return d.m.hourly.time.indexOf(`${x.date}T${String(Math.floor(x.h)).padStart(2,'0')}:00`)};
 const age=o=>(Date.now()-Date.parse(o.t))/36e5,st=store.st;
 SPOTS.forEach((s,n)=>{const d=data[n],id=buoyOf(s),o=st[id]?.wave;if(!d)return;d.live={};
  d.live.why=!id?`There is no working buoy near ${s.name}, so this is forecast only.`:!st[id]?'Live readings could not be loaded, so this is forecast only.':!o||age(o)>=3?`The ${BUOYS[id][0]} buoy has not reported in the last 3 hours, so this is forecast only.`:'The buoy could not be compared with the forecast, so this is forecast only.';
  if(o&&age(o)<3){const j=hourIdx(d,o.t),b=store.bm[id],mod=b?.wave_height[b.time.indexOf(d.m.hourly.time[j])];
   if(j>=0&&mod>.3){const ratio=Math.min(1.6,Math.max(.6,o.ft/mod));d.k=d.m.hourly.time.map((_,i)=>i<j?1:1+(ratio-1)*Math.exp(-(i-j)/12));d.live.wave={...o,name:BUOYS[id][0],mod,ratio}}}
  const w=windOf(s),v=st[w]?.wind;
  if(v&&age(v)<1.5){const j=hourIdx(d,v.t);if(j>=0){const H=d.w.hourly;H.wind_speed_10m=[...H.wind_speed_10m];H.wind_direction_10m=[...H.wind_direction_10m];
   for(let i=j;i<j+4;i++){const a=1-(i-j)/4,sp=H.wind_speed_10m[i],di=H.wind_direction_10m[i];if(sp==null||di==null)continue;
    const x=a*v.mph*Math.sin(v.dir*D)+(1-a)*sp*Math.sin(di*D),y=a*v.mph*Math.cos(v.dir*D)+(1-a)*sp*Math.cos(di*D);
    H.wind_speed_10m[i]=Math.hypot(x,y);H.wind_direction_10m[i]=(Math.atan2(x,y)/D+360)%360}
   d.live.wind={...v,name:WINDS[w][0]}}}})}
const clock=t=>new Date(t).toLocaleTimeString('en-US',{timeZone:TZ,hour:'numeric',minute:'2-digit'});
function liveTxt(n){const{wave:w,wind:v}=data[n].live,x=[];
 if(w){const p=Math.round((w.ratio-1)*100);x.push(`${w.name} buoy, ${clock(w.t)}: ${w.ft.toFixed(1)} ft${w.s?` at ${Math.round(w.s)}s`:''}${w.dir!=null?' '+compass(w.dir):''}. The forecast said ${w.mod.toFixed(1)} ft, so ${Math.abs(p)<5?'it is on track':`near-term swell is adjusted ${p>0?'up':'down'} ${Math.abs(p)}%`}.`)}
 if(v)x.push(`${v.name} wind, ${clock(v.t)}: ${v.mph<1?'calm':`${Math.round(v.mph)} mph ${compass(v.dir)}`}.`);
 return x.length?x.join(' '):data[n].live.why}
// Live readings come straight from Scripps and NOAA, so nothing has to run in the background. The GitHub job's copy is only a backup.
const BACKUP='https://raw.githubusercontent.com/mpappas57/paddle-out/live/live.json';
async function getLive(ids,wids){
 const iso=t=>t.replace(' ','T')+'Z';
 // Scripps' CDIP server runs these buoys. Ask how many samples exist, then read the last three and keep the newest good one.
 const buoys=ids.map(k=>[k,BUOYS[k]]).map(async([k,v])=>{const base=`https://thredds.cdip.ucsd.edu/thredds/dodsC/cdip/realtime/${v[3]}p1_rt.nc`;
  const head=await fetch(base+'.dds?waveTime',{signal:AbortSignal.timeout(12e3)});if(head.status===404)return{[k]:{}};// buoy is out of service
  const n=+(await head.text()).match(/waveTime = (\d+)/)?.[1];if(!(n>=3))throw Error('no samples');
  const r=await fetch(`${base}.ascii?${['waveTime','waveHs','waveTp','waveDp','waveFlagPrimary'].map(x=>`${x}%5B${n-3}:1:${n-1}%5D`).join(',')}`,{signal:AbortSignal.timeout(12e3)});
  if(!r.ok)throw Error('buoy '+r.status);const txt=await r.text(),col=x=>txt.match(new RegExp(x+'\\[3\\]\\s+([^\\n]+)'))[1].split(',').map(Number);
  const [t,h,p,d,f]=['waveTime','waveHs','waveTp','waveDp','waveFlagPrimary'].map(col),i=f.lastIndexOf(1);
  if(i<0||!(h[i]>0))throw Error('no good sample');
  // Times mark the start of a sample about 26 minutes long, so report when it finished.
  return{[k]:{wave:{t:new Date((t[i]+1560)*1e3).toISOString(),ft:h[i]*3.28084,s:p[i],dir:d[i]}}}});
 const winds=wids.map(k=>[k,WINDS[k]]).map(([k,v])=>get(`https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?product=wind&station=${v[3]}&date=latest&time_zone=gmt&units=english&format=json`,12e3)
  .then(j=>{const x=j.data[0],mph=+x.s*1.15078,dir=+x.d;if(x.s===''||x.d===''||!Number.isFinite(mph+dir))throw Error('no wind reading');return{[k]:{wind:{t:iso(x.t),mph,dir}}}}));
 const got=await Promise.allSettled([...buoys,...winds]),live=Object.assign({},...got.filter(x=>x.status==='fulfilled').map(x=>x.value));
 if(got.some(x=>x.status==='rejected')){const b=await get(BACKUP,8e3).catch(()=>null);if(b)for(const k of [...ids,...wids])if(!live[k]&&b.stations[k])live[k]=b.stations[k]}
 return live}
const STALE=30*60e3,SLOW=3*36e5; // home, favorites, the weekday range and whatever is open refresh every 30 minutes, the rest every 3 hours
const within=max=>AREAS.filter(a=>inArea(a).some(s=>(!s.baja||cfg.baja)&&drive(s)<=max));
const core=()=>[...new Set([areaOf(cfg.home),...cfg.fav.map(areaOf),...within(cfg.wd),open!=null&&SPOTS[open].area,$('rate').open&&R&&areaOf(R.spot),tab==='spots'&&area])].filter(Boolean);
// Download whatever is missing or old: first what matters most, then the weekend range and areas being looked at.
function ensure(){if(document.hidden)return;const now=Date.now(),due=(l,ms)=>l.filter(a=>!inflight.has(a)&&now-(store.at[a]||0)>ms&&now-(failed[a]||0)>60e3),c=core(),a=due(c,STALE);
 if(a.length)return void load(a);if(!cfg.setup||c.some(x=>inflight.has(x)))return;
 const b=due([...new Set([...within(Math.max(cfg.wd,cfg.we)),...viewed])],SLOW);if(b.length)load(b)}
const chunk=(l,n)=>Array.from({length:Math.ceil(l.length/n)},(_,i)=>l.slice(i*n,i*n+n));
async function load(areas){let msg='';for(const a of areas){inflight.add(a);delete failed[a]}
 $('status').textContent=!data?'':areas.some(a=>store.at[a])?'Refreshing…':'Loading more spots…';
 try{const spots=SPOTS.filter(s=>areas.includes(s.area)),pts=[...new Set(spots.map(s=>s.pt))],ids=[...new Set(spots.map(buoyOf).filter(Boolean))],wids=[...new Set(spots.map(windOf).filter(Boolean))],PAST=2;
 const parts=['swell_wave','secondary_swell_wave','wind_wave'].flatMap(p=>[p+'_height',p+'_period',p+'_direction']),start=nowLA(new Date(Date.now()-PAST*864e5)).date.replaceAll('-',''),st=[...new Set(spots.map(s=>s.tz))].filter(z=>!(store.tides[z]?.at>Date.now()-12*36e5));
 const M=`https://marine-api.open-meteo.com/v1/marine?timezone=${TZ}&cell_selection=sea&forecast_days=7&past_days=${PAST}&length_unit=imperial`,where=l=>`&latitude=${l.map(p=>p[0])}&longitude=${l.map(p=>p[1])}`;
 // A request for one place returns a single object instead of a list.
 const many=(u,l,ask)=>Promise.all(chunk(l,40).map(c=>ask(u+where(c)).then(x=>[].concat(x)))).then(x=>x.flat()),at=pts.map(i=>[POINTS[i].lat,POINTS[i].lon]);
 const [m,w,live,bm,...t]=await Promise.all([many(`${M}&hourly=${parts}`,at,sure),
  many(`https://api.open-meteo.com/v1/forecast?timezone=${TZ}&cell_selection=sea&forecast_days=7&past_days=3&wind_speed_unit=mph&precipitation_unit=inch&hourly=wind_speed_10m,wind_direction_10m,precipitation&daily=sunrise,sunset`,at,sure),
  getLive(ids,wids).catch(()=>({})),
  many(`${M}&hourly=wave_height`,ids.map(k=>[BUOYS[k][1],BUOYS[k][2]]),get).catch(()=>[]),
  ...st.map(s=>sure(`https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?product=predictions&station=${s}&datum=MLLW&time_zone=lst_ldt&units=english&interval=h&format=json&begin_date=${start}&range=${192+PAST*24}`).catch(()=>({})))]);
 if(m.length!==pts.length||w.length!==pts.length||m.some((x,i)=>w[i].hourly.time.indexOf(x.hourly.time[0])<0))throw Error('The forecast came back incomplete');
 pts.forEach((p,i)=>{store.m[p]=m[i];store.w[p]=w[i]});ids.forEach((k,i)=>{if(bm[i])store.bm[k]=bm[i].hourly});Object.assign(store.st,live);
 st.forEach((s,i)=>{if(t[i].predictions)store.tides[s]={at:Date.now(),v:Object.fromEntries(t[i].predictions.map(p=>[p.t.replace(' ','T'),+p.v]))};else msg='. Some tide data is missing.'});
 for(const a of areas)store.at[a]=Date.now();
 try{await(await caches.open('forecast')).put('./forecast.json',new Response(JSON.stringify(store)))}catch{}
 }catch(e){for(const a of areas)failed[a]=Date.now();
  if(data)msg=areas.some(a=>store.at[a])?'. Could not refresh, showing the saved copy.':'. Some spots did not load.';else $('out').innerHTML=`<p class="empty">Could not load the forecast. ${e.message}. Check your connection and reopen the app.</p>`}
 for(const a of areas)inflight.delete(a);if(data||Object.keys(store.at).length)use();
 if(data&&!inflight.size)$('status').textContent=stamp()+msg;if(R?.wait&&$('rate').open)drawRate();firstData()}
$('fields').innerHTML=Object.entries(FIELDS).filter(([k])=>k!=='lat'&&k!=='lon').map(([k,[l]])=>`<label class="field" id="f-${k}">${l}<input type="number" step="any" data-k="${k}"></label>`).join('');
const BOARDFORM='<form class="group"><label class="field">Board<input name="n" required maxlength="40" placeholder="Name and size"></label><label class="field">Good from (ft)<input name="a" type="number" min="0.5" max="20" step="0.5" required></label><label class="field">Good to (ft)<input name="b" type="number" min="1" max="30" step="0.5" required></label><button class="btn">Add board</button></form>';
function readBoard(el){const f=new FormData(el),a=+f.get('a'),b=Math.max(a+.5,+f.get('b')),name=f.get('n').trim();return name&&a>0?{name,face:[+(a*.65).toFixed(1),a,b,+(b*1.3).toFixed(1)]}:null}
function boardList(){$('boards').innerHTML=(quiver().length?`<div class="group">${quiver().map((b,i)=>`<div class="field"><span>${esc(b.name)}<small>Best around ${b.face[1]} to ${b.face[2]} ft</small></span><button class="ico" data-bdel="${i}" aria-label="Remove ${esc(b.name)}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>`).join('')}</div>`:'<p class="mut">No boards, so the app skips board advice.</p>')+BOARDFORM}
$('boards').onclick=e=>{const b=e.target.closest('[data-bdel]');if(b){cfg.boards=quiver().filter((_,i)=>i!==+b.dataset.bdel);save();boardList()}};
$('boards').onsubmit=e=>{e.preventDefault();const b=readBoard(e.target);if(b){cfg.boards=[...quiver(),b];save();boardList()}};
boardList();
const fill=()=>document.querySelectorAll('[data-k]').forEach(e=>e.value=cfg[e.dataset.k]);fill();
const changed=()=>{save();render()};
$('fields').onchange=e=>{const v=parseFloat(e.target.value);if(Number.isFinite(v)){cfg[e.target.dataset.k]=v;changed()}else fill()};
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.tab;render();scrollTo(0,0)}};
$('time').onclick=e=>{const b=e.target.closest('button');if(b){const t=b.dataset.t;cfg.time=isNaN(t)?t:+t;if(t==='now')locateNow();changed()}};
$('level').innerHTML=LEVELOPTS;$('level').onchange=e=>{cfg.level=e.target.value;changed()};
for(const k of ['challenge','baja'])$(k).onchange=e=>{cfg[k]=e.target.checked;changed()};
for(const x of document.querySelectorAll('.scope'))x.onclick=e=>{const b=e.target.closest('button');if(b){cfg.scope=b.dataset.s;changed()}};
$('home').innerHTML=[...new Set(SPOTS.map(s=>s.area))].map(a=>`<optgroup label="${a}">${SPOTS.filter(s=>s.area===a).map(s=>`<option>${s.name}</option>`).join('')}</optgroup>`).join('');
// A new home break also becomes the driving start point.
function setHome(n){if(cfg.fav.length===1&&cfg.fav[0]===cfg.home)cfg.fav=[];cfg.home=n;const s=SPOTS.find(s=>s.name===n);cfg.lat=s.lat;cfg.lon=s.lon;if(map)map.setView(homeAt(),12);if(!cfg.fav.includes(n))cfg.fav.push(n);fill();changed()}
$('home').onchange=e=>setHome(e.target.value);
// Session ratings
let R=null;
const pct=x=>Math.round(Math.abs(Math.exp(x)-1)*100);
function tuneTxt(name){const t=tuneOf(name);if(!t.n)return'';const x=[];if(pct(t.q))x.push(`scores ${pct(t.q)}% ${t.q>0?'higher':'lower'}`);if(pct(t.z))x.push(`waves ${pct(t.z)}% ${t.z>0?'bigger':'smaller'}`);
 return`Tuned by ${t.n} rating${t.n>1?'s':''}: ${x.join(', ')||'no change needed'}.`}
const rateDays=()=>[0,1,2].map(i=>nowLA(new Date(Date.now()-i*864e5)).date);
function rateHours(){const now=nowLA(),r=session(SPOTS.findIndex(s=>s.name===R.spot),R.date,true);return(r?.hours||[]).filter(h=>R.date<now.date||h.h<=now.h)}
const loaded=n=>!!data[SPOTS.findIndex(s=>s.name===n)];
function openRate(name){if(!data)return;const ds=rateDays();R={spot:name||cfg.home,date:ds[0],h:null,q:null,z:null};if(loaded(R.spot)&&!rateHours().length)R.date=ds[1];drawRate();$('rate').showModal();ensure()}
function drawRate(){R.wait=!loaded(R.spot);
 const hs=rateHours();if(hs.length&&!hs.some(h=>h.h===R.h))R.h=(hs.find(h=>!h.dark)||hs[0]).h;const e=hs.find(h=>h.h===R.h),ds=rateDays();
 const seg=(k,label,opts)=>`<h3 id="r-${k}">${label}</h3><div class="seg" role="group" aria-labelledby="r-${k}">${opts.map(([v,t])=>`<button data-k="${k}" data-v="${v}" aria-pressed="${String(R[k])===String(v)}">${t}</button>`).join('')}</div>`;
 $('rate').innerHTML=`<div class="in"><div class="head"><h2 id="ratename" tabindex="-1" autofocus>Rate a session</h2><button class="ico" data-close aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
 <div class="group" style="margin:14px 0"><label class="field">Spot<select id="rspot">${$('home').innerHTML}</select></label>
 ${hs.length?`<label class="field">Paddled out<select id="rhour">${hs.map(h=>`<option value="${h.h}"${h.h===R.h?' selected':''}>${hr(h.h)}</option>`).join('')}</select></label>`:''}</div>
 ${seg('date','Day',ds.map((d,i)=>[d,['Today','Yesterday'][i]||wd(d,{weekday:'long'})]))}
 ${e?`<div class="live row">${sc(e.score)}<span><b>App's estimate: ${verdict(e.score)}</b><small>${range(e.face)} faces, ${wind(e)}</small></span></div>
 ${seg('q','How was it, compared with that?',[[-1,'Worse'],[0,'As predicted'],[1,'Better']])}${seg('z','And the waves?',[[-1,'Smaller'],[0,'As predicted'],[1,'Bigger']])}
 ${cfg.log.some(x=>x.spot===R.spot&&x.date===R.date&&x.h===R.h)?'<p class="mut">You already rated this one. Saving replaces it.</p>':''}
 <button class="btn save" data-save ${R.q==null||R.z==null?'disabled':''}>Save rating</button>`:`<p class="empty">${R.wait?(failed[areaOf(R.spot)]?'The forecast for this spot did not load. Trying again shortly.':'Loading the forecast for this spot…'):'No surfable hours to rate that day yet. Pick an earlier day.'}</p>`}</div>`;$('rspot').value=R.spot}
$('rate').onchange=e=>{if(e.target.id==='rspot')R.spot=e.target.value;if(e.target.id==='rhour')R.h=+e.target.value;const id=e.target.id;drawRate();$(id)?.focus();ensure()};
$('rate').onclick=e=>{if(e.target===$('rate')||e.target.closest('[data-close]'))return $('rate').close();const b=e.target.closest('button');if(!b)return;
 if(b.dataset.k){const{k,v}=b.dataset;R[k]=k==='date'?v:+v;drawRate();$('rate').querySelector(`[data-k="${k}"][data-v="${v}"]`).focus();return}
 if('save'in b.dataset){const h=rateHours().find(x=>x.h===R.h);if(!h)return;const t=tuneOf(R.spot);
  cfg.log=cfg.log.filter(x=>!(x.spot===R.spot&&x.date===R.date&&x.h===R.h));
  cfg.log.push({spot:R.spot,date:R.date,h:R.h,rq:R.q,rz:R.z,q:+(t.q+R.q*STEP.q).toFixed(3),z:+(t.z+R.z*STEP.z).toFixed(3),score:Math.round(h.score),face:+h.face.toFixed(1),wind:Math.round(h.sp),wdir:Math.round(h.wd),tide:h.tide,swell:+h.main.h.toFixed(1),period:Math.round(h.main.t),sdir:Math.round(h.main.dir)});
  changed();$('rate').innerHTML=`<div class="in"><h2 tabindex="-1">Saved</h2><p>${R.spot}. ${tuneTxt(R.spot)}</p><p class="mut">See or remove ratings in Settings.</p><button class="btn" data-close>Done</button></div>`;$('rate').querySelector('[data-close]').focus()}};
function logList(){const l=cfg.log.map((x,i)=>({...x,i})).sort((a,b)=>(b.date+String(b.h).padStart(2,'0')).localeCompare(a.date+String(a.h).padStart(2,'0')));
 $('log').innerHTML=l.length?`<div class="group">${l.map(x=>`<div class="field"><span>${x.spot}<small>${wd(x.date,{month:'short',day:'numeric'})}, ${hr(x.h)}. ${['Worse','As predicted','Better'][x.rq+1]}, waves ${['smaller','as predicted','bigger'][x.rz+1]}</small></span><button class="ico" data-del="${x.i}" aria-label="Remove ${x.spot} rating"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>`).join('')}</div>${[...new Set(l.map(x=>x.spot))].map(n=>`<p class="mut">${n}: ${tuneTxt(n)}</p>`).join('')}<button class="btn" id="copylog">Copy ratings</button>`:'<p class="mut">No ratings yet. After a surf, rate it from Today or any spot page, and that spot adjusts.</p>'}
$('log').onclick=async e=>{const d=e.target.closest('[data-del]');if(d){cfg.log.splice(+d.dataset.del,1);changed()}
 else if(e.target.id==='copylog')try{await navigator.clipboard.writeText(JSON.stringify(cfg.log));e.target.textContent='Copied'}catch{e.target.textContent='Copy is not available in this browser'}};
const APP='https://mpappas57.github.io/paddle-out/';
$('share').onclick=async()=>{try{if(navigator.share)await navigator.share({title:'Paddle Out',text:'Where and when to surf today. Open in Safari, then Share > Add to Home Screen.',url:APP});else{await navigator.clipboard.writeText(APP);$('share').textContent='Link copied'}}catch(e){if(e.name!=='AbortError')$('share').textContent=APP}};
async function shareSession(btn){const s=SPOTS[open],r=session(open,day,true),url=`${APP}?spot=${encodeURIComponent(s.name)}&day=${day}`,text=r?.best?`${s.name}, ${wd(day,{weekday:'long'})} at ${hr(r.best.h)}: ${range(r.best.face)}, ${Math.round(r.best.q)}/100`:s.name;
 try{if(navigator.share)await navigator.share({title:'Paddle Out',text,url});else{await navigator.clipboard.writeText(text+' '+url);btn.textContent='Copied'}}catch(e){if(e.name!=='AbortError')btn.textContent='Sharing is not available here'}}
// Links from Share open that spot and day, once.
let link=new URLSearchParams(location.search);
function openLink(){const n=SPOTS.findIndex(s=>s.name===renamed(link?.get('spot'))),d=link?.get('day');link=null;history.replaceState(null,'',location.pathname);if(n<0)return false;show(n,days7().includes(d)?d:undefined);return true}
// First run: home break, level, favorites, boards. Existing choices are filled in.
const BASIC=[['Foamie',[.5,1,3,4.5]],['Longboard',[.5,1,4,6]],['Mid-length',[1,2,5.5,8]],['Fish',[1.2,2,4,6]],['Shortboard',[2,3,6.5,8.5]],['Step-up',[5,6.5,11,14]]].map(([name,face])=>({name,face}));
let pick;
function setup(){const own=quiver().map(b=>({b,on:true}));pick={home:cfg.home,level:cfg.level,fav:new Set(cfg.fav),boards:[...own,...BASIC.filter(b=>!own.some(o=>o.b.name===b.name)).map(b=>({b,on:false}))]};drawSetup();$('setup').showModal()}
// Picked spots stay visible first, then search matches, or the nearest spots when nothing is typed.
function drawChips(){const h=SPOTS.find(s=>s.name===pick.home),t=$('sfind').value,q=norm(t),near=SPOTS.filter(s=>s!==h&&(q?hit(s,t):!s.skip)).map(s=>[Math.hypot(s.lat-h.lat,(s.lon-h.lon)*.84),s.name]).sort((a,b)=>a[0]-b[0]).slice(0,q?20:12).map(x=>x[1]),names=q?near:[...new Set([...near,...[...pick.fav].filter(x=>x!==pick.home)])];
 $('schips').innerHTML=names.map(n=>`<button data-c="${n}" aria-pressed="${pick.fav.has(n)}">${n}</button>`).join('')||`<p class="mut">${q&&hit(h,t)?`${h.name} is your home break, so it is already included.`:'No spots match that search.'}</p>`}
function drawSetup(){
 $('setup').innerHTML=`<div class="in"><h2 tabindex="-1" autofocus style="margin-top:4px">Make it yours</h2><p class="mut">Saved only on this device. You can change all of it later in Settings.</p>
 <div class="group" style="margin-top:14px"><label class="field">Home break<select id="shome">${$('home').innerHTML}</select></label><label class="field">Level<select id="slevel">${LEVELOPTS}</select></label></div><button class="btn" data-near>Find the spot nearest me</button>
 <h2>Favorite spots</h2><p class="mut">Your home break is included. Star any other spot later.</p><input class="find" id="sfind" type="search" placeholder="Search all spots" aria-label="Search spots to add"><div class="chips" id="schips"></div>
 <h2>Your boards</h2><p class="mut">Pick what you ride, or skip this to hide board advice.</p><div class="chips">${pick.boards.map((x,i)=>`<button data-b="${i}" aria-pressed="${x.on}">${esc(x.b.name)}</button>`).join('')}</div>
 <details><summary>Add a specific board</summary>${BOARDFORM.replace('Add board','Add this board')}</details><button class="btn save" data-done>Done</button></div>`;$('shome').value=pick.home;$('slevel').value=pick.level;$('sfind').oninput=drawChips;drawChips()}
function pickHome(n){if(pick.fav.size===1&&pick.fav.has(pick.home))pick.fav.clear();pick.fav.delete(n);pick.home=n;drawSetup();$('shome').focus()}
$('setup').onchange=e=>{if(e.target.id==='shome')pickHome(e.target.value);if(e.target.id==='slevel')pick.level=e.target.value};
$('setup').onsubmit=e=>{e.preventDefault();const b=readBoard(e.target);if(b){pick.boards.push({b,on:true});const y=$('setup').scrollTop;drawSetup();$('setup').scrollTop=y}};
$('setup').onclick=e=>{const b=e.target.closest('button');if(!b||b.closest('form'))return;const x=b.dataset;
 if(x.c){pick.fav.has(x.c)?pick.fav.delete(x.c):pick.fav.add(x.c);press(b,pick.fav.has(x.c))}
 else if(x.b){const p=pick.boards[x.b];p.on=!p.on;press(b,p.on)}
 else if('near'in x)navigator.geolocation.getCurrentPosition(g=>{const{latitude:la,longitude:lo}=g.coords;pickHome(SPOTS.filter(s=>!s.skip).map(s=>[Math.hypot(s.lat-la,(s.lon-lo)*.84),s.name]).sort((a,b)=>a[0]-b[0])[0][1])},()=>{b.textContent='Location is unavailable. Choose from the list.'});
 else if('done'in x){cfg.level=pick.level;cfg.boards=pick.boards.filter(p=>p.on).map(p=>p.b);cfg.fav=[...new Set([pick.home,...pick.fav])];cfg.scope=cfg.fav.length>1?'mine':'all';if(pick.home!==cfg.home)setHome(pick.home);boardList();$('setup').close()}};
$('setup').onclose=()=>{cfg.setup=true;if(!cfg.fav.length)cfg.fav=[cfg.home];changed()};
// Move a setup between devices with a code. Anything pasted is checked field by field before it is used.
const KEEP=['home','fav','boards','level','challenge','baja','scope','wd','we','border','leave','lat','lon','log'];
const exportCode=()=>'PO1.'+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(Object.fromEntries(KEEP.map(k=>[k,k==='boards'?quiver():cfg[k]]))))));
function importCode(t){const x=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.trim().replace(/^PO1\./,'')),c=>c.charCodeAt(0)))),known=n=>SPOTS.some(s=>s.name===n),num=Number.isFinite,out={};
 x.home=renamed(x.home);x.fav=[].concat(x.fav||[]).flatMap(n=>OLD[n]||n);for(const l of x.log||[])if(l)l.spot=renamed(l.spot);
 if(!known(x.home))throw Error('no home');out.home=x.home;out.fav=[...new Set(x.fav)].filter(known);
 out.boards=(x.boards||[]).filter(b=>typeof b?.name==='string'&&b.face?.length===4&&b.face.every(num)).slice(0,30).map(b=>({name:b.name.slice(0,40),face:b.face,...(num(b.clean)&&{clean:b.clean}),...(Array.isArray(b.types)&&{types:b.types.map(String)})}));
 if(LEVELS[x.level])out.level=x.level;for(const k of ['challenge','baja'])out[k]=!!x[k];if(['mine','all'].includes(x.scope))out.scope=x.scope;
 for(const k in FIELDS)if(num(x[k]))out[k]=x[k];
 out.log=(x.log||[]).filter(r=>known(r?.spot)&&/^\d{4}-\d\d-\d\d$/.test(r.date)&&[r.h,r.q,r.z].every(num)&&[-1,0,1].includes(r.rq)&&[-1,0,1].includes(r.rz)).slice(-500);return out}
$('export').onclick=async()=>{const code=exportCode();try{await navigator.clipboard.writeText(code);$('export').textContent='Copied. Paste it in Settings on the other device.'}catch{$('code').value=code;$('movemsg').textContent='Copy the code from the box.'}};
$('import').onclick=()=>{try{Object.assign(cfg,importCode($('code').value),{setup:true});$('code').value='';fill();boardList();if(map)map.setView(homeAt(),12);changed();$('movemsg').textContent='Setup loaded.'}catch{$('movemsg').textContent='That code did not work. Copy it again from the other device.'}};
$('again').onclick=setup;
const phone=/iPhone|iPad/.test(navigator.userAgent),installed=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
if(phone&&!installed&&!cfg.noInstall){$('install').hidden=false;$('install').innerHTML='<img src="icons/180.png?v=2" alt=""><p><b>Put this on your Home Screen</b><br>In Safari, tap Share, then Add to Home Screen.</p><button class="ico" aria-label="Dismiss"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';$('install').querySelector('button').onclick=()=>{cfg.noInstall=true;save();$('install').hidden=true}}
$('days').onclick=e=>{const b=e.target.closest('button');if(b){day=b.dataset.d;render()}};
$('out').onclick=$('list').onclick=e=>{if(e.target.closest('[data-rate]'))return openRate();const st=e.target.closest('[data-star]');if(st)return toggleFav(st.dataset.star);const b=e.target.closest('[data-n]');if(b)show(+b.dataset.n,b.dataset.day)};
function toggleFav(n){cfg.fav=cfg.fav.includes(n)?cfg.fav.filter(x=>x!==n):[...cfg.fav,n];changed();[...document.querySelectorAll('[data-star]')].find(b=>b.dataset.star===n&&b.offsetParent)?.focus({preventScroll:true})}
$('search').oninput=()=>data&&list();
$('search').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
$('find').onclick=()=>{tab='spots';area='';$('search').value='';render();scrollTo(0,0);$('search').focus()};
$('sheet').onclose=()=>{open=null;if(dayBefore){day=dayBefore;cfg.time=timeBefore}dayBefore=null;render()};
$('sheet').onclick=e=>{if(e.target===$('sheet'))return $('sheet').close();const b=e.target.closest('button');if(!b)return;const n=SPOTS[open].name;
 if(b.dataset.h){const i=[...$('sheet').querySelectorAll('[data-h]')].indexOf(b),t=$('sheet').querySelector('details').open;selH=+b.dataset.h;sheet();$('sheet').querySelector('details').open=t;$('sheet').querySelectorAll('[data-h]')[i].focus({preventScroll:true})}else if(b.dataset.d){day=b.dataset.d;selH=null;render();$('sheet').scrollTop=0}
 else if(b.dataset.a==='rate')openRate(n);
 else if(b.dataset.a==='retry'){delete failed[SPOTS[open].area];ensure();sheet()}
 else if(b.dataset.a==='share')shareSession(b);
 else if(b.dataset.a==='close')$('sheet').close();
 else if(b.dataset.a==='fav')toggleFav(n)
 else if(b.dataset.a==='home')setHome(n)};
$('loc').onclick=()=>navigator.geolocation.getCurrentPosition(p=>{cfg.lat=+p.coords.latitude.toFixed(3);cfg.lon=+p.coords.longitude.toFixed(3);fill();changed()},()=>{$('status').textContent='Location is unavailable. Enter your latitude and longitude instead.'});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){moved();render()}});
// Check again after a few minutes, but only once you have allowed it.
function moved(){if(cfg.time==='now'&&me&&Date.now()-meAt>4*60e3)locateNow()}
setInterval(ensure,60e3);
// Now moves on with the clock.
setInterval(()=>{if(!document.hidden&&!document.querySelector('dialog[open]')){moved();render()}},5*60e3);
addEventListener('online',()=>{for(const a in failed)delete failed[a];ensure()});
const firstData=()=>{if(firstData.done||!data)return;firstData.done=1;if(link?.get('spot')&&openLink())return;if(!cfg.setup)setup()};
(async()=>{try{const c=await caches.match('./forecast.json');if(c){const raw=await c.json();if(raw.key===LISTKEY){for(const a in raw.at)if(Date.now()-raw.at[a]>3*864e5)delete raw.at[a];store=raw;use();if(data&&!$('status').textContent)$('status').textContent=stamp();firstData()}}}catch{}if(!inflight.size)ensure()})();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
