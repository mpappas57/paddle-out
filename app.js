let data,day,at=0,tab='today',map,pins,selH=null,open=null;
const TZ='America/Los_Angeles';
const nowLA=(when=new Date())=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(when).map(x=>[x.type,x.value]));return{date:`${p.year}-${p.month}-${p.day}`,h:+p.hour+p.minute/60}};
const wd=(d,o)=>new Date(d+'T12:00Z').toLocaleDateString('en-US',{timeZone:'UTC',...o});
const isWE=d=>[0,6].includes(new Date(d+'T12:00Z').getUTCDay());
const inTime=h=>({any:true,am:h<=8,mid:h>=9&&h<=14,pm:h>=15})[cfg.time];
// Hours between the sun reaching a given angle below the horizon and sunrise: 6 degrees is first light, 12 is dawn.
function beforeRise(date,lat,deg){const doy=(Date.parse(date)-Date.parse(date.slice(0,4)+'-01-01'))/864e5+1,dec=-23.44*Math.cos(2*Math.PI*(doy+10)/365.25)*D;
 const H=a=>Math.acos((Math.sin(-a*D)-Math.sin(lat*D)*Math.sin(dec))/(Math.cos(lat*D)*Math.cos(dec)))/D/15;return H(deg)-H(.833)}
// Best two-hour session for one spot. free=true ignores drive limits and filters.
function session(n,date,free){
 const s=SPOTS[n],d=data[n],mins=drive(s),we=isWE(date),now=nowLA();
 if(!free&&mins>(we?cfg.we:cfg.wd))return null;
 const k=d.w.daily.time.indexOf(date);if(k<0)return null;
 const toH=x=>+x.slice(11,13)+x.slice(14,16)/60,rise=toH(d.w.daily.sunrise[k]),set=toH(d.w.daily.sunset[k]),first=rise-beforeRise(date,s.lat,6),dawn=rise-beforeRise(date,s.lat,12),hours=[];
 d.m.hourly.time.forEach((t,i)=>{if(t.slice(0,10)!==date)return;const h=+t.slice(11,13);if(h<5||h>=set)return;const e=evalHour(s,d,i);if(e)hours.push({...e,h,dark:h<dawn-1/12})});
 let best=null;
 for(let j=0;j+1<hours.length;j++){const a=hours[j],b=hours[j+1];
  if(b.h!==a.h+1||a.dark||b.h+.5>set||(date===now.date&&a.h<now.h+(free?-1:mins/60)))continue;
  if(!free&&(a.h-mins/60<cfg.leave||!inTime(a.h)))continue;
  const q=(a.score+b.score)/2;if(!best||q>best.q)best={...a,q}}
 if(!best)return free&&hours.length?{s,n,hours,mins,rise,set,first,dawn,rain:0,best:null}:null;
 const rain=d.w.hourly.precipitation.slice(Math.max(0,d.off+best.i-72),d.off+best.i).reduce((a,b)=>a+(b||0),0);
 return{s,n,best,hours,mins,rise,set,first,dawn,rain,rank:Math.max(0,best.q-mins*(we?.05:.2)-(rain>=.2?(s.runoff?15:8):0))}}
const rank=date=>SPOTS.map((s,n)=>cfg.only&&!cfg.fav.includes(s.name)?null:session(n,date)).filter(Boolean).sort((a,b)=>b.rank-a.rank);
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
function why(b){const good=[],bad=[];
 if(b.wind.f>.8)good.push(b.wind.t==='offshore'?'the wind is offshore':'the wind is light');else bad.push(`the wind is ${b.wind.t}`);
 if(b.tide!=null)(b.miss===0?good:bad).push(b.miss===0?`the tide is ${b.rising?'filling in':'dropping'} through this spot's best range`:`the tide is ${b.miss.toFixed(1)} ft outside its best range`);
 if(b.period>=11)good.push('the swell has real push');
 const c=x=>x.length>1?x.slice(0,-1).join(', ')+' and '+x.at(-1):x[0];
 return good.length?`Because ${c(good)}.${bad.length?` The catch: ${c(bad)}.`:''}`:`The catch: ${c(bad)}.`}
const warns=r=>{const w=[],s=r.s;if(s.note)w.push(s.note);if(s.heavy&&r.best?.face>s.heavy)w.push('Heavy at this size.');
 if(r.rain>=.2)w.push(`${r.rain.toFixed(1)} in of rain in the 3 days before. Expect runoff and check water quality.`);
 if(s.baja)w.push('Bring your passport and check water quality. Tide is estimated from La Jolla.');return w.map(x=>`<p class="warn">${x}</p>`).join('')};
const press=(el,on)=>el.setAttribute('aria-pressed',on);
function render(){
 if(!data)return;
 const dates=data[0].w.daily.time.filter(d=>d>=nowLA().date).slice(0,7),all={};for(const d of dates)all[d]=rank(d);
 if(!dates.includes(day))day=session(0,dates[0],true)?.best||!dates[1]?dates[0]:dates[1];
 $('days').innerHTML=dates.map((d,i)=>`<button data-d="${d}" aria-pressed="${d===day}" aria-label="${wd(d,{weekday:'long',day:'numeric'})}, ${all[d][0]?verdict(all[d][0].best.q):'no sessions'}"><small>${i?wd(d,{weekday:'short'}):'Today'}</small><b>${wd(d,{day:'numeric'})}</b><i class="r${all[d][0]?ri(all[d][0].best.q):0}"></i></button>`).join('');
 $('days').hidden=tab==='settings';
 document.querySelectorAll('#time button').forEach(b=>press(b,b.dataset.t===cfg.time));$('only').checked=cfg.only;$('challenge').checked=cfg.challenge;$('home').value=cfg.home;
 document.querySelectorAll('#tabs button').forEach(b=>b.dataset.tab===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 for(const t of ['today','map','spots','settings'])$(t).hidden=t!==tab;
 if(tab==='today')today(all[day]);if(tab==='map')drawMap();if(tab==='spots')list();if(tab==='settings')logList();
 if(open!=null)sheet()}
function today(rs){
 const hn=SPOTS.findIndex(s=>s.name===cfg.home),r=rs[0];let html='';
 if(!r)html=`<p class="empty">No sessions fit. ${cfg.only?'Turn off Favorites only in Settings, or try':'Try'} another day or time, or raise your drive limit in Settings.</p>`;
 else{const b=r.best,bd=board(r.s,b);
 html=`<article class="hero" data-n="${r.n}"><div class="eyebrow"><div><h1>${r.s.name}</h1><p class="when">${b.q<22?'Rest day. Least bad, ':''}${span2(b.h)}</p>${b.h<r.first?`<small>First light ${sun(r.first)}</small>`:''}</div><div>${sc(b.q)}<div class="lab">${verdict(b.q)}</div></div></div>
 <p>${why(b)}</p>
 <div class="hbars" aria-hidden="true">${r.hours.map((h,i)=>`<div class="${h.h===b.h||h.h===b.h+1?'on':h.dark?'dk':''}"><span><i style="height:${Math.max(4,h.score)}%"></i></span>${h.h===b.h||(h.h-b.h)%2===0?hr(h.h).slice(0,-1):'&nbsp;'}</div>`).join('')}</div>
 <dl class="stats"><div><dt>Faces</dt><dd>${range(b.face)}<small>${Math.round(b.main.t)}s ${compass(b.main.dir)} ${arr(b.main.dir)}</small></dd></div><div><dt>Wind</dt><dd>${Math.round(b.sp)} mph ${arr(b.wd)}<small>${compass(b.wd)}, ${b.wind.t}</small></dd></div><div><dt>Tide</dt><dd>${b.tide==null?'–':b.tide.toFixed(1)+' ft'}<small>${b.rising==null?'':b.rising?'Rising':'Falling'}</small></dd></div></dl>
 <div class="plan"><div><small>Leave by</small><b>${hr(b.h-r.mins/60)}</b><small>${dur(r.mins)}${r.s.baja?' with border':' drive'}</small></div><div><small>Bring</small><b>${bd.name}</b></div></div>
 ${warns(r)}<button class="more">See the full day</button></article>`}
 const favs=[cfg.home,...cfg.fav.filter(x=>x!==cfg.home)].map(x=>session(SPOTS.findIndex(s=>s.name===x),day,true)).filter(Boolean);
 if(favs.length)html+=`<h2>Your spots</h2><div class="favs">${favs.map(f=>`<button class="fav" data-n="${f.n}"><span class="row">${sc(f.best?.q)}<span><b>${f.s.name}</b><small>${f.s.name===cfg.home?'Home break':f.s.area}</small></span></span>${strip(f)}<small>${f.best?`Best at ${hr(f.best.h)}, ${range(f.best.face)}`:'No daylight left today'}</small></button>`).join('')}</div>`;
 html+='<button class="btn" data-rate="">Rate a session you surfed</button>';
 html+=`<h2>Live near ${cfg.home}</h2>${livecard(hn)}`;
 if(rs.length>1)html+=`<h2>Next best</h2><div class="group">${rs.slice(1,9).map(item).join('')}</div>${key}<p class="mut">Color strips run from 5am to sunset, with dark hours faded. Order also counts drive time and recent rain.</p>`;
 $('out').innerHTML=html}
function livecard(n){const{wave:w,wind:v}=data[n].live;if(!w&&!v)return`<p class="live mut">${liveTxt(n)}</p>`;
 const p=w?Math.round((w.ratio-1)*100):0;
 return`<div class="live"><dl class="stats">${w?`<div><dt>${w.name} buoy</dt><dd>${w.ft.toFixed(1)} ft${w.s?` at ${Math.round(w.s)}s`:''}<small>${w.dir!=null?`${compass(w.dir)} ${arr(w.dir)} `:''}${clock(w.t)}</small></dd></div>`:''}${v?`<div><dt>${v.name} wind</dt><dd>${v.mph<1?'Calm':`${Math.round(v.mph)} mph`}<small>${compass(v.dir)} ${arr(v.dir)} ${clock(v.t)}</small></dd></div>`:''}</dl>
 ${w?`<p class="mut">Forecast said ${w.mod.toFixed(1)} ft, so ${Math.abs(p)<5?'it is on track':`near-term swell is adjusted ${p>0?'up':'down'} ${Math.abs(p)}%`}.</p>`:''}</div>`}
const item=r=>`<button class="item" data-n="${r.n}">${sc(r.best?.q)}<span><b>${r.s.name}<em>${r.best?hr(r.best.h):''}</em></b><small>${r.best?`${range(r.best.face)}, ${wind(r.best)}. `:''}${dur(r.mins)}</small>${strip(r)}</span></button>`;
function list(){const q=$('search').value.trim().toLowerCase(),rows=SPOTS.map((s,n)=>session(n,day,true)).filter(r=>r&&(r.s.name+r.s.area).toLowerCase().includes(q));
 const fav=rows.filter(r=>cfg.fav.includes(r.s.name)),areas=[...new Set(rows.map(r=>r.s.area))];
 $('list').innerHTML=(fav.length?'<h2>Favorites</h2><div class="group">'+fav.map(item).join('')+'</div>':'')+areas.map(a=>`<h2>${a}</h2><div class="group">`+rows.filter(r=>r.s.area===a).map(item).join('')+'</div>').join('')||'<p class="empty">No spots match that search.</p>'}
function drawMap(){
 if(!map){map=L.map('leaflet').setView([32.86,-117.27],11);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);pins=L.layerGroup().addTo(map)}
 map.invalidateSize();pins.clearLayers();
 SPOTS.forEach((s,n)=>{const r=session(n,day,true);L.marker([s.lat,s.lon],{title:s.name,alt:s.name,zIndexOffset:Math.round((r?.best?.q||0)*10),icon:L.divIcon({className:'pin',iconSize:[36,36],html:sc(r?.best?.q)})}).on('click',()=>show(n)).addTo(pins)})}
function show(n){open=n;selH=null;sheet();if(!$('sheet').open)$('sheet').showModal();$('sheet').scrollTop=0}
function sheet(){
 const r=session(open,day,true),el=$('sheet');if(!r){el.close();return}
 const s=r.s,hs=r.hours,fav=cfg.fav.includes(s.name);if(!hs.some(h=>h.h===selH))selH=r.best?.h??hs.at(-1).h;
 const b=hs.find(h=>h.h===selH),mx=Math.max(4,...hs.map(h=>h.face));
 const plot=(t,note,v,m,c)=>`<div class="chart"><h3>${t}<small>${note}</small></h3><div class="plot">${hs.map(h=>`<button data-h="${h.h}" class="${h.h===selH?'sel':h.dark?'dk':''}" aria-label="${hr(h.h)}${h.dark?', dark':''}, ${t}: ${v(h).toFixed(0)}"><i class="${c(h)}" style="height:${Math.max(3,v(h)/m*100)}%"></i></button>`).join('')}</div>${axis}</div>`;
 const axis=`<div class="ax" aria-hidden="true">${hs.map((h,i)=>`<span>${i%2?'':hr(h.h).slice(0,-1)}</span>`).join('')}</div>`;
 const td=hs.filter(h=>h.tide!=null),lo=Math.min(-1,...td.map(h=>h.tide)),hi=Math.max(6,...td.map(h=>h.tide)),y=t=>(hi-t)/(hi-lo)*100;
 const week=data[0].w.daily.time.filter(d=>d>=nowLA().date).map(d=>[d,session(open,d,true)]);
 el.innerHTML=`<div class="in"><div class="head"><h2 id="sheetname" tabindex="-1" autofocus>${s.name}</h2><button class="ico" data-a="fav" aria-pressed="${fav}" aria-label="Favorite"><svg viewBox="0 0 24 24"><path d="m12 3 2.700 5.800 6.300.8-4.600 4.400 1.200 6.300L12 17.200 6.400 20.300 7.600 14 3 9.600l6.300-.8Z"/></svg></button><button class="ico" data-a="close" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
 <p class="mut">${s.area}, ${s.type} break, ${dur(r.mins)} away. </p><p class="mut">Dawn ${sun(r.dawn)}, first light ${sun(r.first)}, sunrise ${sun(r.rise)}, sunset ${sun(r.set)}</p>
 <div class="read" aria-live="polite"><div class="row">${sc(b.score)}<span><b>${verdict(b.score)}</b><small>${wd(day,{weekday:'long'})} at ${hr(b.h)}${b.dark?' (still dark)':''}, bring the ${board(s,b).name}</small></span></div>
 <dl class="stats"><div><dt>Faces</dt><dd>${range(b.face)}</dd></div><div><dt>Swell</dt><dd>${b.main.h.toFixed(1)} ft<small>${Math.round(b.main.t)}s ${compass(b.main.dir)} ${arr(b.main.dir)}</small></dd></div><div><dt>Wind</dt><dd>${Math.round(b.sp)} mph<small>${compass(b.wd)} ${arr(b.wd)}</small></dd></div><div><dt>Tide</dt><dd>${b.tide==null?'–':b.tide.toFixed(1)+' ft'}<small>${b.rising==null?'':b.rising?'Rising':'Falling'}</small></dd></div></dl></div>
 ${plot('Session score','Tap an hour',h=>h.score,100,h=>'r'+ri(h.score))}${plot('Face height',`Peak ${range(mx===4?Math.max(...hs.map(h=>h.face)):mx)}`,h=>h.face,mx,()=>'f')}
 ${td.length===hs.length?`<div class="chart"><h3>Tide<small>Shaded: best here, ${s.tide[0]} to ${s.tide[1]} ft</small></h3><div class="plot tide"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><rect x="0" width="100" y="${y(s.tide[1])}" height="${y(s.tide[0])-y(s.tide[1])}"/><path d="M${hs.map((h,i)=>`${(i+.5)/hs.length*100} ${y(h.tide)}`).join('L')}"/></svg>${hs.map(h=>`<button data-h="${h.h}" class="${h.h===selH?'sel':''}" aria-label="${hr(h.h)}, tide ${h.tide.toFixed(1)} ft"></button>`).join('')}</div>${axis}</div>`:'<p class="mut">Tide data is unavailable right now.</p>'}
 ${warns(r)}${tuneTxt(s.name)?`<p class="mut">${tuneTxt(s.name)}</p>`:''}<button class="btn" data-a="rate">Rate a session here</button><h2>Live readings</h2>${livecard(open)}
 <h2>Best session each day</h2><div class="group">${week.map(([d,x])=>x?.best?`<button class="item" data-d="${d}">${sc(x.best.q)}<span><b>${wd(d,{weekday:'long'})}<em>${hr(x.best.h)}</em></b><small>${range(x.best.face)}, ${wind(x.best)}</small>${strip(x)}</span></button>`:'').join('')}</div>${key}
 <details><summary>Hourly table</summary><table><tr><th>Time<th>Score<th>Faces<th>Wind<th>Tide</tr>${hs.map(h=>`<tr><td>${hr(h.h)}<td>${Math.round(h.score)}<td>${range(h.face)}<td>${wind(h)}<td>${tide(h)}</tr>`).join('')}</table></details>
 <div class="two"><a class="btn" target="_blank" rel="noopener" href="https://www.surfline.com/search/${encodeURIComponent(s.name.split(' / ')[0])}">Surfline cams</a><a class="btn" target="_blank" rel="noopener" href="https://maps.apple.com/?daddr=${s.lat},${s.lon}">Directions</a></div>
 ${cfg.home===s.name?'':'<button class="btn" data-a="home">Make this my home break</button>'}</div>`}
async function get(u,ms=3e4){const r=await fetch(u,{signal:AbortSignal.timeout(ms)});if(!r.ok)throw Error(`${new URL(u).hostname} returned ${r.status}`);return r.json()}
function use(raw){const{m,w,tides}=raw;data=SPOTS.map((s,n)=>{const off=w[n].hourly.time.indexOf(m[n].hourly.time[0]);if(off<0)throw Error('forecast times did not line up');
 const wh={...w[n].hourly};for(const k of ['wind_speed_10m','wind_direction_10m'])wh[k]=wh[k].slice(off);return{m:m[n],w:{...w[n],hourly:wh},off,tide:tides[s.tz]||{}}});at=raw.at;applyLive(raw);render()}
const stamp=()=>'Updated '+new Date(at).toLocaleString('en-US',{weekday:'short',hour:'numeric',minute:'2-digit'});
// Compare each buoy with what the wave model said for that hour and place, then scale the swell, fading over about a day.
function applyLive({live,bm}){
 const hourIdx=(d,t)=>{const x=nowLA(new Date(t));return d.m.hourly.time.indexOf(`${x.date}T${String(Math.floor(x.h)).padStart(2,'0')}:00`)};
 const age=o=>(Date.now()-Date.parse(o.t))/36e5,st=live?.stations||{},ids=Object.keys(BUOYS);
 SPOTS.forEach((s,n)=>{const d=data[n],id=BUOY_FOR[s.name]||BUOY_FOR[s.area],o=st[id]?.wave;d.live={};
  d.live.why=!live?'Live readings could not be loaded, so this is forecast only.':!id?`There is no working buoy near ${s.name}, so this is forecast only.`:!o||age(o)>=3?`The ${BUOYS[id][0]} buoy has not reported in the last 3 hours, so this is forecast only.`:'The buoy could not be compared with the forecast, so this is forecast only.';
  if(o&&age(o)<3){const j=hourIdx(d,o.t),mod=bm?.[ids.indexOf(id)]?.hourly.wave_height[j];
   if(j>=0&&mod>.3){const ratio=Math.min(1.6,Math.max(.6,o.ft/mod));d.k=d.m.hourly.time.map((_,i)=>i<j?1:1+(ratio-1)*Math.exp(-(i-j)/12));d.live.wave={...o,name:BUOYS[id][0],mod,ratio}}}
  const mi=w=>Math.hypot((w[1]-s.lat)*69,(w[2]-s.lon)*57.5),w=Object.keys(WINDS).filter(k=>mi(WINDS[k])<12)[0],v=st[w]?.wind;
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
async function getLive(){
 const iso=t=>t.replace(' ','T')+'Z';
 // Scripps' CDIP server runs these buoys. Ask how many samples exist, then read the last three and keep the newest good one.
 const buoys=Object.entries(BUOYS).map(async([k,v])=>{const base=`https://thredds.cdip.ucsd.edu/thredds/dodsC/cdip/realtime/${v[3]}p1_rt.nc`;
  const head=await fetch(base+'.dds?waveTime',{signal:AbortSignal.timeout(12e3)});if(head.status===404)return{};// buoy is out of service
  const n=+(await head.text()).match(/waveTime = (\d+)/)?.[1];if(!(n>=3))throw Error('no samples');
  const r=await fetch(`${base}.ascii?${['waveTime','waveHs','waveTp','waveDp','waveFlagPrimary'].map(x=>`${x}%5B${n-3}:1:${n-1}%5D`).join(',')}`,{signal:AbortSignal.timeout(12e3)});
  if(!r.ok)throw Error('buoy '+r.status);const txt=await r.text(),col=x=>txt.match(new RegExp(x+'\\[3\\]\\s+([^\\n]+)'))[1].split(',').map(Number);
  const [t,h,p,d,f]=['waveTime','waveHs','waveTp','waveDp','waveFlagPrimary'].map(col),i=f.lastIndexOf(1);
  if(i<0||!(h[i]>0))throw Error('no good sample');
  // Times mark the start of a sample about 26 minutes long, so report when it finished.
  return{[k]:{wave:{t:new Date((t[i]+1560)*1e3).toISOString(),ft:h[i]*3.28084,s:p[i],dir:d[i]}}}});
 const winds=Object.entries(WINDS).map(([k,v])=>get(`https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?product=wind&station=${v[3]}&date=latest&time_zone=gmt&units=english&format=json`,12e3)
  .then(j=>{const x=j.data[0],mph=+x.s*1.15078,dir=+x.d;if(x.s===''||x.d===''||!Number.isFinite(mph+dir))throw Error('no wind reading');return{[k]:{wind:{t:iso(x.t),mph,dir}}}}));
 const got=await Promise.allSettled([...buoys,...winds]),live=Object.assign({},...got.filter(x=>x.status==='fulfilled').map(x=>x.value));
 if(got.some(x=>x.status==='rejected')){const b=await get(BACKUP,8e3).catch(()=>null);if(b)return{stations:{...b.stations,...live}}}
 return Object.keys(live).length?{stations:live}:null}
let busy=false;
async function load(){if(busy)return;busy=true;$('status').textContent=data?'Refreshing…':'';
 try{const q='latitude='+SPOTS.map(s=>s.lat)+'&longitude='+SPOTS.map(s=>s.lon)+`&timezone=${TZ}&cell_selection=sea&forecast_days=7`,PAST=2;
 const parts=['swell_wave','secondary_swell_wave','wind_wave'].flatMap(p=>[p+'_height',p+'_period',p+'_direction']),start=nowLA(new Date(Date.now()-PAST*864e5)).date.replaceAll('-',''),st=[...new Set(SPOTS.map(s=>s.tz))];
 const B=Object.values(BUOYS),[m,w,live,bm,...t]=await Promise.all([get(`https://marine-api.open-meteo.com/v1/marine?${q}&past_days=${PAST}&length_unit=imperial&hourly=${parts}`),
  get(`https://api.open-meteo.com/v1/forecast?${q}&past_days=3&wind_speed_unit=mph&precipitation_unit=inch&hourly=wind_speed_10m,wind_direction_10m,precipitation&daily=sunrise,sunset`),
  getLive().catch(()=>null),
  get(`https://marine-api.open-meteo.com/v1/marine?latitude=${B.map(b=>b[1])}&longitude=${B.map(b=>b[2])}&timezone=${TZ}&cell_selection=sea&forecast_days=7&past_days=${PAST}&length_unit=imperial&hourly=wave_height`).catch(()=>null),
  ...st.map(s=>get(`https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?product=predictions&station=${s}&datum=MLLW&time_zone=lst_ldt&units=english&interval=h&format=json&begin_date=${start}&range=${192+PAST*24}`).catch(()=>({})))]);
 const raw={key:SPOTS.map(s=>s.name).join(),at:Date.now(),m,w,live,bm,tides:Object.fromEntries(st.map((s,i)=>[s,Object.fromEntries((t[i].predictions||[]).map(p=>[p.t.replace(' ','T'),+p.v]))]))};
 use(raw);$('status').textContent=stamp()+(t.some(x=>!x.predictions)?'. Some tide data is missing.':'');
 try{await(await caches.open('forecast')).put('./forecast.json',new Response(JSON.stringify(raw)))}catch{}
 }catch(e){if(data)$('status').textContent=stamp()+'. Could not refresh, showing the saved copy.';else $('out').innerHTML=`<p class="empty">Could not load the forecast. ${e.message}. Check your connection and reopen the app.</p>`}
 busy=false}
$('fields').innerHTML=Object.entries(FIELDS).map(([k,[l]])=>`<label class="field">${l}<input type="number" step="any" data-k="${k}"></label>`).join('');
$('boards').innerHTML=[...new Set(BOARDS.map(b=>b.name))].map(n=>`<div class="field">${n}<small>${BOARDS.filter(b=>b.name===n).map(b=>`${b.face[1]}-${b.face[2]}`).join(' and ')} ft</small></div>`).join('');
const fill=()=>document.querySelectorAll('[data-k]').forEach(e=>e.value=cfg[e.dataset.k]);fill();
const changed=()=>{save();render()};
$('fields').onchange=e=>{const v=parseFloat(e.target.value);if(Number.isFinite(v)){cfg[e.target.dataset.k]=v;changed()}else fill()};
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.tab;render();scrollTo(0,0)}};
$('time').onclick=e=>{const b=e.target.closest('button');if(b){cfg.time=b.dataset.t;changed()}};
for(const k of ['only','challenge'])$(k).onchange=e=>{cfg[k]=e.target.checked;changed()};
$('home').innerHTML=[...new Set(SPOTS.map(s=>s.area))].map(a=>`<optgroup label="${a}">${SPOTS.filter(s=>s.area===a).map(s=>`<option>${s.name}</option>`).join('')}</optgroup>`).join('');
// A new home break also becomes the driving start point.
function setHome(n){cfg.home=n;const s=SPOTS.find(s=>s.name===n);cfg.lat=s.lat;cfg.lon=s.lon;if(!cfg.fav.includes(n))cfg.fav.push(n);fill();changed()}
$('home').onchange=e=>setHome(e.target.value);
// Session ratings
let R=null;
const pct=x=>Math.round(Math.abs(Math.exp(x)-1)*100);
function tuneTxt(name){const t=tuneOf(name);if(!t.n)return'';const x=[];if(pct(t.q))x.push(`scores ${pct(t.q)}% ${t.q>0?'higher':'lower'}`);if(pct(t.z))x.push(`waves ${pct(t.z)}% ${t.z>0?'bigger':'smaller'}`);
 return`Tuned by ${t.n} rating${t.n>1?'s':''}: ${x.join(', ')||'no change needed'}.`}
const rateDays=()=>[0,1,2].map(i=>nowLA(new Date(Date.now()-i*864e5)).date);
function rateHours(){const now=nowLA(),r=session(SPOTS.findIndex(s=>s.name===R.spot),R.date,true);return(r?.hours||[]).filter(h=>R.date<now.date||h.h<=now.h)}
function openRate(name){if(!data)return;const ds=rateDays();R={spot:name||cfg.home,date:ds[0],h:null,q:null,z:null};if(!rateHours().length)R.date=ds[1];drawRate();$('rate').showModal()}
function drawRate(){
 const hs=rateHours();if(hs.length&&!hs.some(h=>h.h===R.h))R.h=(hs.find(h=>!h.dark)||hs[0]).h;const e=hs.find(h=>h.h===R.h),ds=rateDays();
 const seg=(k,label,opts)=>`<h3 id="r-${k}">${label}</h3><div class="seg" role="group" aria-labelledby="r-${k}">${opts.map(([v,t])=>`<button data-k="${k}" data-v="${v}" aria-pressed="${String(R[k])===String(v)}">${t}</button>`).join('')}</div>`;
 $('rate').innerHTML=`<div class="in"><div class="head"><h2 id="ratename" tabindex="-1" autofocus>Rate a session</h2><button class="ico" data-close aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
 <div class="group" style="margin:14px 0"><label class="field">Spot<select id="rspot">${SPOTS.map(s=>`<option${s.name===R.spot?' selected':''}>${s.name}</option>`).join('')}</select></label>
 ${hs.length?`<label class="field">Paddled out<select id="rhour">${hs.map(h=>`<option value="${h.h}"${h.h===R.h?' selected':''}>${hr(h.h)}</option>`).join('')}</select></label>`:''}</div>
 ${seg('date','Day',ds.map((d,i)=>[d,['Today','Yesterday'][i]||wd(d,{weekday:'long'})]))}
 ${e?`<div class="live row">${sc(e.score)}<span><b>App's estimate: ${verdict(e.score)}</b><small>${range(e.face)} faces, ${wind(e)}</small></span></div>
 ${seg('q','How was it, compared with that?',[[-1,'Worse'],[0,'As predicted'],[1,'Better']])}${seg('z','And the waves?',[[-1,'Smaller'],[0,'As predicted'],[1,'Bigger']])}
 ${cfg.log.some(x=>x.spot===R.spot&&x.date===R.date&&x.h===R.h)?'<p class="mut">You already rated this one. Saving replaces it.</p>':''}
 <button class="btn save" data-save ${R.q==null||R.z==null?'disabled':''}>Save rating</button>`:'<p class="empty">No surfable hours to rate that day yet. Pick an earlier day.</p>'}</div>`}
$('rate').onchange=e=>{if(e.target.id==='rspot')R.spot=e.target.value;if(e.target.id==='rhour')R.h=+e.target.value;const id=e.target.id;drawRate();$(id)?.focus()};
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
const phone=/iPhone|iPad/.test(navigator.userAgent),installed=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
if(phone&&!installed&&!cfg.noInstall){$('install').hidden=false;$('install').innerHTML='<img src="icons/180.png?v=2" alt=""><p><b>Put this on your Home Screen</b><br>In Safari, tap Share, then Add to Home Screen.</p><button class="ico" aria-label="Dismiss"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';$('install').querySelector('button').onclick=()=>{cfg.noInstall=true;save();$('install').hidden=true}}
$('days').onclick=e=>{const b=e.target.closest('button');if(b){day=b.dataset.d;render()}};
$('out').onclick=$('list').onclick=e=>{if(e.target.closest('[data-rate]'))return openRate();const b=e.target.closest('[data-n]');if(b)show(+b.dataset.n)};
$('search').oninput=()=>data&&list();
$('sheet').onclose=()=>{open=null};
$('sheet').onclick=e=>{if(e.target===$('sheet'))return $('sheet').close();const b=e.target.closest('button');if(!b)return;const n=SPOTS[open].name;
 if(b.dataset.h){const i=[...$('sheet').querySelectorAll('[data-h]')].indexOf(b),t=$('sheet').querySelector('details').open;selH=+b.dataset.h;sheet();$('sheet').querySelector('details').open=t;$('sheet').querySelectorAll('[data-h]')[i].focus({preventScroll:true})}else if(b.dataset.d){day=b.dataset.d;selH=null;render();$('sheet').scrollTop=0}
 else if(b.dataset.a==='rate')openRate(n);
 else if(b.dataset.a==='close')$('sheet').close();
 else if(b.dataset.a==='fav'){cfg.fav=cfg.fav.includes(n)?cfg.fav.filter(x=>x!==n):[...cfg.fav,n];changed()}
 else if(b.dataset.a==='home')setHome(n)};
$('loc').onclick=()=>navigator.geolocation.getCurrentPosition(p=>{cfg.lat=+p.coords.latitude.toFixed(3);cfg.lon=+p.coords.longitude.toFixed(3);fill();changed()},()=>{$('status').textContent='Location is unavailable. Enter your latitude and longitude instead.'});
const STALE=30*60e3; // refresh when the forecast is older than 30 minutes
const freshen=()=>{if(!document.hidden&&Date.now()-at>STALE)load()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){render();freshen()}});
setInterval(freshen,60e3);
(async()=>{render();try{const c=await caches.match('./forecast.json');if(c){const raw=await c.json();if(raw.key===SPOTS.map(s=>s.name).join()&&Date.now()-raw.at<3*864e5)use(raw)}}catch{}load()})();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
