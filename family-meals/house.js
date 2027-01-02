// Jobs around the house. Everything about one family's home (rooms, jobs, dates) is in their own saved data. This file only has general suggestions.
// Suggestions: name | how often (d, w, m, y) | minutes | time of year | tip
const R=t=>t.trim().split('\n').map(l=>{const[name,e,mins,season='',tip='']=l.split('|').map(s=>s.trim());return{name,n:parseInt(e),unit:e.slice(-1),mins:+mins,season,tip}});
const FLOOR='Vacuum or sweep the floor',DUST='Dust the surfaces';
const KINDS={
living:['Living room',/living|lounge|sitting|family room|open[ -]plan|play ?room|\btv\b/i,R(`
Quick tidy-up|1d|10
${FLOOR}|3d|10
${DUST}|1w|10
Mop the hard floor|1w|15
Vacuum the sofa and under the cushions|1m|10
Wash the throws and cushion covers|3m|10
Move the furniture and clean behind it|6m|30
Wash the curtains or wipe the blinds|1y|30|spring`)],
dining:['Dining area',/dining|diner|open[ -]plan/i,R(`
Wipe the table and chairs|1d|5
${FLOOR}|3d|10
Wipe down the chair legs and seats|1m|10`)],
kitchen:['Kitchen',/kitchen|open[ -]plan/i,R(`
Do the dishes and wipe the worktops|1d|15
Empty the bins and recycling|2d|5
${FLOOR}|3d|10
Mop the hard floor|1w|15
Throw out old food and wipe the fridge shelves|2w|10
Clean the hob and splashback properly|2w|10
Clean the microwave|2w|5
Descale the kettle and coffee maker|1m|10||More often if your water is hard.
Wash out the bins|1m|10
Wipe the cupboard doors and handles|1m|15
Clean the extractor hood filter|3m|15||Many metal filters can go in the dishwasher. Paper and charcoal ones are replaced instead.
Clean the oven|3m|45
Empty and deep clean the fridge|3m|30
Pull out the appliances and clean behind them|6m|40
Defrost and clean the freezer|1y|60|winter|A cold day makes this easier.`)],
pantry:['Pantry',/pantry|larder/i,R(`
${FLOOR}|2w|5
Check dates and use up older food|1m|10
Empty and wipe the shelves|6m|30`)],
sink:['Washing-up room',/washing[ -]?up|scullery/i,R(`
Scrub the sink and taps|1w|5
${FLOOR}|1w|5
Clean the plughole and drain|1m|10
Clear out and wipe under the sink|6m|15`)],
laundry:['Laundry',/laundry|utility|wash(ing)? ?room\b(?<!up room)/i,R(`
${FLOOR}|1w|5
Scrub the sink and taps|2w|5
Tidy the shelves and cleaning products|3m|15`)],
bath:['Bathroom',/bath|en[ -]?suite|shower|toilet|\bwc\b|\bloo\b/i,R(`
Clean the toilet|1w|5
Clean the basin, taps and mirror|1w|5
Clean the shower or bath|1w|10
Change the towels|1w|5
${FLOOR}|1w|5
Mop the hard floor|2w|5
Wash the bath mat|2w|5
Descale the shower head and taps|3m|15
Clean the drains and plugholes|3m|10
Clean the grout and check the sealant for mould|3m|20
Dust the extractor fan|6m|10||Switch it off at the wall first.`)],
bed:['Bedroom',/bed ?room|nursery|guest room/i,R(`
Change the bed sheets|2w|10
${FLOOR}|1w|10
${DUST}|2w|5
Vacuum under the bed|1m|10
Vacuum the mattress and turn it|6m|15||Turn it only if the maker says you can.
Wash the pillows and duvet|6m|20
Sort through clothes you no longer wear|6m|45|spring and autumn
Wash the curtains or wipe the blinds|1y|30|spring`)],
study:['Study',/study|office/i,R(`
Clear the desk and wipe it|2w|5
${FLOOR}|2w|10
${DUST}|2w|5
Clean the keyboard, mouse and screens|1m|10
Sort the papers and recycling|1m|15
Back up computers and photos|3m|15`)],
store:['Storage',/box ?room|stor(e|age)|wardrobe|dressing|closet|loft|attic|cellar|basement|garage|cupboard/i,R(`
${FLOOR}|1m|10
Check for damp, moths and pests|3m|5
Sort out and give away what you don’t need|6m|45`)],
hall:['Hall',/hall|landing|stairs|entrance|porch/i,R(`
${FLOOR}|3d|5
Tidy the shoes and coats|1w|5
Shake out and clean the doormat|2w|5`)],
yard:['Yard or garden',/yard|garden|patio|terrace/i,R(`
Sweep up and clear the leaves|2w|15
Pull out the weeds|2w|10|April to October
Clear the outdoor drains|3m|10
Wash the outdoor furniture|1y|30|spring
Scrub or pressure wash the paving|1y|60|spring
Get the yard ready for winter|1y|45|autumn|Put away furniture, drain hoses and turn off outdoor taps before the first frost.`)],
balcony:['Balcony',/balcon/i,R(`
Sweep the floor|2w|5
Clear the drain or gutter|3m|5
Wipe the railings|3m|10
Scrub the floor|1y|20|spring
Get the balcony ready for winter|1y|15|autumn`)]
};
const PLAIN=R(`
${FLOOR}|2w|10
${DUST}|2w|5`);
const WHOLE='Whole home';
const GENERAL=R(`
Test the smoke alarms|1m|5||Press the button on each one.
Wipe the light switches and door handles|2w|10
Clean the insides of the windows|3m|45
Dust the lamps, door tops and skirting boards|3m|30
Press the test button on the fuse box safety switch|6m|5||It is the button marked T on the RCD. Clocks may need setting again.
Check the first aid kit and medicine dates|1y|10
Dust and bleed the radiators|1y|30|autumn|Skip the bleeding if your building does it, or if you don’t have radiators.`);
// What the home has: [key, label, jobs]
const HAS=[
['wash','Washing machine',R(`
Do a load of washing|2d|10
Clean the washing machine drawer and seal|1m|10
Run a hot empty wash|1m|5
Clean the washing machine filter|3m|10`)],
['dish','Dishwasher',R(`
Clean the dishwasher filter|2w|5
Top up the dishwasher salt and rinse aid|1m|5
Run a dishwasher cleaner|3m|5`)],
['dry','Tumble dryer',R(`
Clean behind the dryer and its vent or condenser|3m|15||Empty the fluff filter after every load as well.`)],
['plants','House plants',R(`
Water the house plants|1w|10
Dust and feed the house plants|1m|15|April to October`)],
['pots','Outdoor plants or beds',R(`
Water the outdoor plants|2d|10|April to October
Prune and tidy the outdoor plants|1y|45|spring`)],
['lawn','Grass to mow',R(`
Mow the grass|2w|30|April to October
Feed and repair the lawn|1y|45|spring`)],
['dog','Dogs',R(`
Wash the pet bowls|1d|5
Clear up after the dogs outside|1d|5
Brush the dogs|1w|10
Wash the pet beds and blankets|2w|10
Trim the dogs’ claws|2m|15
Give the pets flea and worm treatment|3m|5||Check how often with your vet.
Book the pets’ yearly vet check|1y|5`)],
['cat','Cats',R(`
Wash the pet bowls|1d|5
Scoop the litter tray|1d|5
Empty and wash the litter tray|2w|10
Brush the cats|1w|5
Wash the pet beds and blankets|2w|10
Give the pets flea and worm treatment|3m|5||Check how often with your vet.
Book the pets’ yearly vet check|1y|5`)],
['animal','Other pets',R(`
Clean out the cage or tank|1w|20`)],
['fire','Fireplace or stove',R(`
Have the chimney swept|1y|10|autumn|Some places set how often this must be done.`)],
['ac','Air conditioning',R(`
Clean the air conditioning filters|3m|15
Service the air conditioning|1y|10|spring`)],
['co','Carbon monoxide alarm',R(`
Test the carbon monoxide alarm|1m|5`)],
['own','We own it, so the building is ours to look after',R(`
Have the boiler or heating serviced|1y|10|autumn
Clear the gutters|6m|45|spring and autumn
Look over the roof and outside walls|1y|20|spring
Check the windows and doors for draughts|1y|20|autumn
Turn the main water tap off and on|1y|5||This stops it seizing up, and everyone learns where it is.
Touch up paint and sealant|1y|60|summer`)]];
const SEASONS={spring:[3,4,5],summer:[6,7,8],autumn:[9,10,11],winter:[12,1,2],'spring and autumn':[3,4,5,9,10,11],'April to October':[4,5,6,7,8,9,10]};
const UNITS={d:'day',w:'week',m:'month',y:'year'},LEN={d:1,w:7,m:30.4,y:365};

/* ---------- dates ---------- */
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const at=s=>new Date(s+'T12:00');
export const plus=(s,n,u='d')=>{const d=at(s),k=d.getDate();if(u==='w')n*=7;if(u==='m'||u==='y'){d.setDate(1);d.setMonth(d.getMonth()+n*(u==='y'?12:1));d.setDate(Math.min(k,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()))}else d.setDate(k+n);return iso(d)};
const between=(a,b)=>Math.round((at(b)-at(a))/864e5);
export const len=j=>(+j.n||1)*(LEN[j.unit]||7);
const wd=s=>(at(s).getDay()+6)%7;
const inSeason=(j,s)=>!SEASONS[j.season]||SEASONS[j.season].includes(at(s).getMonth()+1);
// The family's time. c: the saved settings. A day in a school holiday or other break can take more than a weekday.
export const inBreak=(c,s)=>(c.breaks||[]).find(b=>b.from<=s&&b.to>=s);
export const room4=(c,s)=>{const n=inBreak(c,s)?c.hol:wd(s)>4?c.we:c.wk;return Number.isFinite(+n)?+n:30};
const LONG=j=>len(j)>=85&&j.mins>=30; // the larger jobs, which go in the holidays when there is one near enough
// How badly a job fits on a day that already has some minutes of other jobs
const strain=(c,s,mins,used)=>{const t=Math.max(1,room4(c,s));return(used+mins)/t+(mins>t?3:0)};
const usedOn=(jobs,s,not)=>jobs.reduce((t,j)=>t+(j.next===s&&j.id!==not&&len(j)>2?+j.mins||0:0),0);
const best=(c,jobs,j,days)=>{let b='',top=1e9;days.forEach((s,i)=>{const n=strain(c,s,+j.mins||0,usedOn(jobs,s,j.id))+i*.02;if(n<top){top=n;b=s}});return b};
// When a job is due again. Jobs of a week or more may move a little, to a day with time for them. Seasonal ones keep to their season:
// frequent jobs wait for it to start, rare ones move to the nearest day in it, so a late spring clean is not put off for two years.
export function nextDate(j,T,c={},jobs=[]){
  let d=plus(T,+j.n||1,j.unit);const L=len(j);
  if(!inSeason(j,d))for(let i=1;i<400;i++){const a=plus(d,i),b=plus(d,-i);if(L>100&&between(T,b)>30&&inSeason(j,b)){d=b;break}if(inSeason(j,a)){d=a;break}}
  return L<7?d:settle(j,d,T,c,jobs);
}
function settle(j,d,T,c,jobs){
  const L=len(j),w=Math.floor(LONG(j)?Math.min(60,L/3):L>=85?7:Math.min(3,L/3));
  let l=[d];for(let i=1;i<=w;i++)l.push(plus(d,-i),plus(d,i));l=l.filter(x=>x>T&&inSeason(j,x));
  const off=LONG(j)?l.filter(x=>inBreak(c,x)):[];
  return best(c,jobs,j,off.length?off:LONG(j)?l.slice(0,15):l)||d;
}
// The day in a break, or any run of days, with the most room for a job
export const dayIn=(c,jobs,j,from,to)=>{const l=[];for(let s=from;s<=to&&l.length<120;s=plus(s,1))l.push(s);return best(c,jobs,j,l)||from};
// The larger jobs that would move to a holiday, for when the dates are added later. Jobs the family has put on a day themselves stay there.
export const toBreaks=(c,jobs,T)=>{const all=jobs.map(j=>({...j})),out=[];for(const j of all)if(LONG(j)&&!j.fixed&&j.next>T&&!inBreak(c,j.next)){const d=settle(j,j.next,T,c,all);if(inBreak(c,d)){j.next=d;out.push([j.id,d])}}return out};
// First dates for new jobs, spread out so that they don't all land on the first day
export function spread(jobs,T,c={},old=[]){
  const N=400,load=Array(N).fill(0),dates=[...Array(N)].map((_,i)=>plus(T,i)),times=(j,k,f)=>{const L=len(j);for(let x=k,i=0;x<N;i++,x=Math.round(k+i*L))f(x,i)};
  const add=(j,k)=>times(j,k,x=>load[x]+=j.mins);
  for(const j of old)if(len(j)>2)add(j,Math.max(0,between(T,j.next)));
  return[...jobs].sort((a,b)=>len(a)-len(b)||b.mins-a.mins).map(j=>{
    const L=len(j);if(L<=1)return{...j,next:T};
    const look=(from,to)=>{const l=[];for(let k=from;k<to&&k<N;k++)if(inSeason(j,dates[k]))l.push(k);return l};
    let l=look(0,Math.max(1,Math.round(L)));if(!l.length)l=look(0,N);
    if(LONG(j)){const o=l.filter(k=>inBreak(c,dates[k]));if(o.length)l=o}
    let at=l[0]||0,top=1e9;
    for(const k of l){let n=0,i=0;times(j,k,(x,q)=>{if(q<8){n+=strain(c,dates[x],j.mins,load[x]);i++}});n/=i;if(n<top-.001){top=n;at=k}}
    if(L>2)add(j,at);return{...j,next:dates[at]};
  });
}
export const readRooms=t=>{const seen=new Set();return String(t||'').split(/[\n,;]/).map(s=>s.trim().replace(/^[-•*]\s*/,'').replace(/^(an?|the|and|one)\s+/i,'').slice(0,60)).filter(s=>s&&!seen.has(s.toLowerCase())&&seen.add(s.toLowerCase())).map(s=>({name:s[0].toUpperCase()+s.slice(1),kinds:Object.keys(KINDS).filter(k=>KINDS[k][1].test(s))}))};
const key=j=>j.room+'|'+j.name;
// Everything suggested for a home. The same job asked for twice in a room is kept once, at its more frequent rate.
export function suggestFor(rooms,has){
  const out=new Map(),add=(room,l)=>{for(const t of l){const j={...t,room},o=out.get(key(j));if(!o||len(j)<len(o))out.set(key(j),j)}};
  for(const r of rooms)r.kinds.length?r.kinds.forEach(k=>add(r.name,KINDS[k][2])):add(r.name,PLAIN);
  add(WHOLE,GENERAL);for(const[k,,l]of HAS)if(has.includes(k))add(WHOLE,l);
  return[...out.values()];
}
export const perDay=(l,days=1)=>Math.round(days*l.reduce((t,j)=>t+j.mins/len(j)*(SEASONS[j.season]&&len(j)<100?SEASONS[j.season].length/12:1),0));
// Today's list: the everyday jobs, then the most overdue of the others until the day's time is used. The rest can wait.
// A job longer than the day's time waits for a longer day. On the family's longest kind of day it is allowed on its own.
// Jobs done today are placed as if they were not done yet, so ticking one never moves the others.
export function sortToday(jobs,T,c={}){
  const time=room4(c,T),longest=time>0&&time>=Math.max(+c.we||0,(c.breaks||[]).some(b=>b.to>=T)?+c.hol||0:0);
  const was=j=>j.last===T&&j.prev?j.prev.next||T:j.next,pool=jobs.filter(j=>was(j)<=T),now=pool.filter(j=>len(j)<=2),later=[];
  // Put on this day by hand: always shown
  const mine=j=>j.fixed||j.last===T&&j.prev?.fixed;
  // How overdue, against how often it is done. Rare jobs count as three-weekly at most, or weekly ones would always push them out.
  const late=j=>between(was(j),T)/Math.min(len(j),21);
  let used=0;const big=pool.filter(j=>len(j)>2).sort((a,b)=>(mine(b)?1:0)-(mine(a)?1:0)||late(b)-late(a)||len(a)-len(b)||(a.id<b.id?-1:1));
  for(const j of big)if(mine(j)||used+j.mins<=time||longest&&!used){used+=+j.mins||0;now.push(j)}else later.push(j);
  const order=(a,b)=>(len(a)>2)-(len(b)>2)||a.room.localeCompare(b.room)||a.name.localeCompare(b.name)||(a.id<b.id?-1:1);
  return{now:[...now.sort(order),...jobs.filter(j=>j.last===T&&was(j)>T).sort(order)],later:later.sort(order)};
}
export const often=j=>+j.n===1?{d:'Every day',w:'Every week',m:'Every month',y:'Every year'}[j.unit]:`Every ${j.n} ${UNITS[j.unit]}s`;

/* ---------- the section in the planner ---------- */
export default function make({S,h,$,sheet,field,opts,put,patch,del,toast,uid,today,nice,find,body,v,open,close,draw,loading,wait,batch,me}){
  const set=()=>({rooms:'',has:[],wk:15,we:60,hol:90,breaks:[],no:[],...(S.settings.find(s=>s.id==='house')||{})});
  const long=m=>m>=60?`${Math.floor(m/60)} h${m%60?' '+m%60+' min':''}`:m+' min',one=(n,w)=>n+' '+w+(n===1?'':'s');
  const near=d=>{const g=between(today(),d);return g===0?'today':g===1?'tomorrow':nice(d,g>300?{day:'numeric',month:'short',year:'numeric'}:undefined)};
  const D={day:'numeric',month:'short'},span=b=>nice(b.from,D)+' to '+nice(b.to,D),ahead=()=>(set().breaks||[]).filter(b=>b.to>=today()).sort((a,b)=>a.from<b.from?-1:1);
  let all=false,by='room',fresh=[];
  const row=j=>{const T=today(),done=j.last===T,late=between(j.next,T);
    return`<li class="${done?'done':''}"><label><input type="checkbox" data-c="hdone" data-id="${h(j.id)}" ${done?'checked':''}><span>${h(j.name)}<br><small>${long(+j.mins||0)+', '+often(j).toLowerCase()}${done?(j.by?'. Done by '+h(j.by):'. Done'):late>0&&len(j)>2?'. Due '+(late===1?'yesterday':late+' days ago'):''}</small></span></label><span class="jobs"><button class="quiet" data-a="hedit" data-id="${h(j.id)}" aria-label="Edit ${h(j.name)}, ${h(j.room)}">Edit</button>${done?'':`<button class="quiet" data-a="hlater" data-id="${h(j.id)}" aria-label="Postpone ${h(j.name)}, ${h(j.room)}">Postpone</button>`}</span></li>`};
  const list=l=>{const g=new Map();for(const j of l)g.set(j.room,[...(g.get(j.room)||[]),j]);return[...g].map(([t,x])=>`<h4 class="room">${h(t)}</h4><ul class="list">${x.map(row).join('')}</ul>`).join('')};
  function paint(){
    const el=$('house'),T=today(),J=S.jobs;$('hbtns').hidden=!J.length;
    if(loading('jobs')){el.innerHTML=wait;return}
    if(!J.length){el.innerHTML='<div class="none"><h3>Keep the house ticking over</h3><p>Tell it your rooms and it suggests what to clean and check, and how often. Each day you get a short list, and the jobs are spread through the year.</p><button class="main" data-a="hsetup">Set up our home</button></div>';return}
    const{now,later}=sortToday(J,T,set()),left=now.filter(j=>j.last!==T),mins=left.reduce((t,j)=>t+(+j.mins||0),0);
    const next=J.filter(j=>j.next>T&&len(j)>2).sort((a,b)=>a.next<b.next?-1:a.next>b.next?1:a.name.localeCompare(b.name)).slice(0,8);
    const groups=new Map(),gk=j=>by==='room'?j.room:len(j)<7?'Every few days':len(j)<28?'Weekly or fortnightly':len(j)<85?'Monthly':len(j)<300?'A few times a year':'Yearly';
    if(all)for(const j of[...J].sort((a,b)=>by==='often'?len(a)-len(b)||a.name.localeCompare(b.name):gk(a).localeCompare(gk(b))||len(a)-len(b)||a.name.localeCompare(b.name)))groups.set(gk(j),[...(groups.get(gk(j))||[]),j]);
    const known=new Set([WHOLE,...readRooms(set().rooms).map(r=>r.name)]);
    el.innerHTML=`<div class="cols"><div><p class="sub" role="status">${left.length?`${one(left.length,'job')} to do today, about ${long(mins)}`:now.length?'All done for today. Well done.':'Nothing is due today.'}</p>${[['Everyday jobs',now.filter(j=>len(j)<=2)],[inBreak(set(),T)?'Today’s holiday jobs':'Today’s extra jobs',now.filter(j=>len(j)>2)]].map(([t,l])=>{const o=l.filter(j=>j.last!==T);return l.length?`<div class="bar" style="margin:20px 0 0"><h3 class="grow">${t}</h3><span class="sm">${o.length?'About '+long(o.reduce((t,j)=>t+(+j.mins||0),0)):'Done'}</span></div>${list(l)}`:''}).join('')}${later.length?`<h3 style="margin-top:28px">If you have more time</h3><p class="sub">These are due too, but they can wait.</p>${list(later)}`:''}</div>
<aside><div><h3>Coming up</h3>${next.length?`<ul>${next.map(j=>`<li><button class="jb" data-a="hlater" data-id="${h(j.id)}">${h(j.name)}<br><span class="sm">${h(j.room)}</span></button><span class="sm" style="white-space:nowrap">${h(near(j.next))}</span></li>`).join('')}</ul>`:'<p class="sub">Nothing yet.</p>'}</div><div><h3>Holidays</h3>${ahead().length?`<ul>${ahead().slice(0,3).map(b=>{const l=J.filter(j=>len(j)>=28&&j.next>=b.from&&j.next<=b.to&&j.next>T);return`<li><span>${h(b.name)}<br><span class="sm">${h(span(b))}</span></span><span class="sm" style="white-space:nowrap">${l.length?one(l.length,'bigger job'):''}</span></li>`}).join('')}</ul>`:'<p class="sub">Add your holiday dates and the bigger jobs are saved for them.</p>'}<button data-a="hsetup" style="margin-top:10px">${ahead().length?'Change holidays':'Add holidays'}</button></div></aside></div>
<div class="bar" style="margin-top:28px"><h3 class="grow">All our jobs</h3>${all?`<select id="h-by" aria-label="Group jobs by" style="width:auto;flex:0 1 170px">${[['room','By room'],['often','By how often']].map(([k,t])=>`<option value="${k}" ${k===by?'selected':''}>${t}</option>`).join('')}</select>`:''}<button data-a="hall" aria-expanded="${all}">${all?'Hide':'Show all '+J.length}</button></div>
${all?`<div class="groups">${[...groups].map(([g,l])=>`<section><div class="bar" style="margin:0"><h3 class="grow">${h(g)}</h3>${by==='room'&&!known.has(g)?`<button class="danger" data-a="hroomdel" data-r="${h(g)}" aria-label="Remove all jobs for ${h(g)}">Remove all</button>`:''}</div><ul class="list">${l.map(j=>`<li><button class="open" data-a="hlater" data-id="${h(j.id)}">${h(j.name)}<br><small>${h([by==='room'?'':j.room,often(j),long(+j.mins||0)].filter(Boolean).join('. '))}. Next ${h(near(j.next<T?T:j.next))}${j.last?'. Last done '+h(nice(j.last,{day:'numeric',month:'short'})):''}</small></button><button class="quiet" data-a="hedit" data-id="${h(j.id)}" aria-label="Edit ${h(j.name)}, ${h(j.room)}">Edit</button></li>`).join('')}</ul></section>`).join('')}</div>`:''}`;
  }
  // The short version beside the meal plan
  function side(){if(!S.jobs.length)return'';const T=today(),l=sortToday(S.jobs,T,set()).now.filter(j=>j.last!==T);
    return`<div><h3>Around the house</h3>${l.length?`<ul>${l.slice(0,5).map(j=>`<li><span>${h(j.name)}</span><span class="sm">${h(j.room)}</span></li>`).join('')}</ul>${l.length>5?`<p class="sub">and ${l.length-5} more</p>`:''}`:'<p class="sub">Nothing left to do today.</p>'}<button data-a="tab" data-t="house" style="margin-top:10px">Open house jobs</button></div>`}
  const roomList=x=>[...new Set([...readRooms(set().rooms).map(r=>r.name),WHOLE,x].filter(Boolean))];
  // One line for each holiday. When one is over its name stays, ready for next year's dates.
  const USUAL=['Easter holidays','Summer holidays','Autumn holidays','Christmas holidays'];
  const slots=l=>{const T=today(),k=(l||[]).map(b=>b.to<T?{name:b.name}:b),seen=new Set(k.filter(b=>b.from).map(b=>b.name));return[...k,...USUAL.map(name=>({name}))].filter(b=>b.from||!seen.has(b.name)&&seen.add(b.name))};
  const brk=b=>`<div class="brk" style="display:grid;grid-template-columns:1fr 1fr;gap:6px 12px;padding-block:12px;border-top:1.5px solid var(--line)"><input data-b="name" aria-label="Holiday name" value="${h(b.name)}" placeholder="Name" maxlength="40" style="grid-column:1/-1"><label class="f">First day<input type="date" data-b="from" value="${h(b.from)}"></label><label class="f">Last day<input type="date" data-b="to" value="${h(b.to)}"></label></div>`;
  const sheets={
    hsetup(){const c=set();return sheet('Our home',`<label class="f" for="h-rooms">Rooms and outdoor spaces, one on each line<textarea id="h-rooms" rows="9" placeholder="Living room&#10;Kitchen&#10;Main bedroom with ensuite&#10;Garden">${h(c.rooms)}</textarea></label><p class="sub" id="h-found" role="status" style="overflow-wrap:anywhere"></p><fieldset style="border:0;margin:0;padding:0"><legend style="font-weight:600">What needs looking after?</legend>${HAS.map(([k,l])=>`<label class="chk"><input type="checkbox" data-has="${k}" ${c.has.includes(k)?'checked':''}>${l}</label>`).join('')}</fieldset><fieldset style="border:0;margin:0;padding:0"><legend style="font-weight:600">Minutes a day for cleaning</legend><p class="sub" style="margin-bottom:8px">This is on top of everyday jobs such as the dishes.</p><div class="two" style="grid-template-columns:repeat(3,1fr);align-items:end">${field('h-wk','Weekdays',c.wk,'type="number" min="0" max="480" inputmode="numeric" required')}${field('h-we','Weekends',c.we,'type="number" min="0" max="480" inputmode="numeric" required')}${field('h-hol','Holidays',c.hol,'type="number" min="0" max="480" inputmode="numeric" required')}</div></fieldset><fieldset style="border:0;margin:0;padding:0"><legend style="font-weight:600">Holidays</legend><p class="sub">Bigger jobs are saved for these. Leave the dates blank for any you don’t know yet.</p><div id="h-breaks">${slots(c.breaks).map(brk).join('')}</div><button type="button" data-a="hbreak" style="margin-top:12px">Add another holiday</button></fieldset><button class="main" data-s="hsetup">Next: choose the jobs</button>`)},
    hjobs(){const c=set(),g=new Map();fresh.forEach((j,i)=>g.set(j.room,[...(g.get(j.room)||[]),[j,i]]));
      return sheet('Suggested jobs',`<p class="sub">Untick any you don’t want. You can change how often, or add your own, afterwards.</p><p id="h-load" role="status"></p>${[...g].map(([r,l])=>`<section><h3>${h(r)}</h3><ul class="list">${l.map(([j,i])=>`<li><label><input type="checkbox" data-job="${i}" ${c.no.includes(key(j))?'':'checked'}><span>${h(j.name)}<br><small>${often(j)}, ${long(j.mins)}${j.season?', '+j.season:''}</small></span></label></li>`).join('')}</ul></section>`).join('')}<button class="main" data-s="hjobs" style="position:sticky;bottom:12px">Add ticked jobs</button>`)},
    hlater(id){const j=find('jobs',id);if(!j)return'';const T=today(),c=set(),b=(d,l)=>`<button type="button" data-a="hmove" data-id="${h(id)}" data-d="${d}">${l}</button>`,done=j.last===T;
      const sat=plus(T,(5-wd(T)+7)%7||7),bs=ahead().filter(x=>x.to>T).slice(0,4);
      return sheet(j.name,`<p class="sub">${h(j.room)}. ${often(j)}. ${done?'Done today':j.next<=T?'Due now':'Next '+h(near(j.next))}.${j.last&&!done?' Last done '+h(nice(j.last))+(j.by?' by '+h(j.by):'')+'.':''}</p>${j.tip?`<p style="overflow-wrap:anywhere">${h(j.tip)}</p>`:''}${done||j.next<=T?'':`<div><button type="button" class="main" data-a="hdid" data-id="${h(id)}">We did it today</button></div>`}<div><h3 style="margin-bottom:10px">${j.next>T?'Move to':'Postpone to'}</h3><div class="bar" style="margin:0">${j.next>T?b(T,'Today'):''}${b(plus(T,1),'Tomorrow')}${wd(T)===4?'':b(dayIn(c,S.jobs,j,sat,plus(sat,1)),wd(T)>4?'Next weekend':'The weekend')}${b(plus(T,7),'In a week')}${b(plus(T,1,'m'),'In a month')}${bs.map(x=>b(dayIn(c,S.jobs,j,x.from>T?x.from:plus(T,1),x.to),h(x.name))).join('')}</div>${bs.length?'':'<p class="sub" style="margin-top:8px">Add your holidays under Our home to see them here.</p>'}</div><div class="bar" style="margin:0;align-items:end"><label class="f" for="h-date" style="flex:1 1 170px">Or choose a day<input type="date" id="h-date" min="${T}" value="${j.next>T?h(j.next):''}"></label><button class="main" data-s="hlater">Move it</button></div><div class="bar" style="margin:0">${len(j)>2&&j.next<=T?`<button type="button" data-a="hmove" data-skip="1" data-id="${h(id)}" data-d="${nextDate(j,T,c,S.jobs)}">Skip this time</button>`:''}<button type="button" data-a="hedit" data-id="${h(id)}">Edit this job</button></div>`)},
    hedit(id){const j=find('jobs',id);if(id&&!j)return'';const o=j||{name:'',room:roomList()[0],n:1,unit:'w',mins:10,season:'',next:today(),tip:''},sea=Object.keys(SEASONS);
      return sheet(id?'Edit job':'Add a job',`${field('j-name','Job',o.name,'required maxlength="100" autocomplete="off"')}<label class="f" for="j-room">Where<select id="j-room">${opts(roomList(o.room),o.room)}</select></label><div class="two">${field('j-n','Every',o.n,'type="number" min="1" max="99" inputmode="numeric" required')}<label class="f" for="j-unit">Period<select id="j-unit">${Object.entries(UNITS).map(([k,u])=>`<option value="${k}" ${k===o.unit?'selected':''}>${u}s</option>`).join('')}</select></label></div><div class="two">${field('j-mins','Minutes it takes',o.mins,'type="number" min="1" max="600" inputmode="numeric" required')}<label class="f" for="j-season">Time of year<select id="j-season"><option value="">Any</option>${sea.map(s=>`<option value="${s}" ${s===o.season?'selected':''}>${s[0].toUpperCase()+s.slice(1)}</option>`).join('')}</select></label></div>${field('j-next','Next due',o.next,'type="date" required')}<label class="f" for="j-tip">Notes<textarea id="j-tip" rows="2" maxlength="500">${h(o.tip)}</textarea></label><div class="bar" style="margin:0"><button class="main" data-s="hedit">Save</button>${id?`<button type="button" class="danger" data-a="hdel" data-id="${h(id)}">Delete</button>`:''}</div>`)}
  };
  const found=()=>{const l=readRooms(v('h-rooms'));$('h-found').textContent=l.length?'Suggestions for: '+l.map(r=>r.name+(r.kinds.length?'':' (basic cleaning only)')).join(', ')+'.':''};
  const ticked=()=>[...$('dlg').querySelectorAll('[data-job]:checked')].map(x=>fresh[+x.dataset.job]);
  // Minutes a week the family has, with holidays in the coming year counted at their own rate
  const free=c=>{let t=0;const T=today();for(let i=0;i<364;i++)t+=room4(c,plus(T,i));return Math.round(t/52)};
  const load=()=>{const l=[...S.jobs,...ticked()],ev=perDay(l.filter(j=>len(j)<=2)),big=perDay(l.filter(j=>len(j)>2),7),f=free(set());
    $('h-load').textContent=`Everyday jobs come to about ${long(ev)} a day. The rest average ${long(big)} a week, and you have allowed about ${long(f)}.`+(big>f?' Untick some, or expect the less urgent ones to wait.':'')};
  const move=(j,d,fixed=true)=>{patch('jobs',j.id,{next:d,fixed});toast(j.name+': '+near(d),()=>patch('jobs',j.id,{next:j.next,fixed:!!j.fixed}),'Undo')};
  // Jobs taken off the list, renamed or moved to another room are not suggested again
  const settled=l=>{const c=set();put('settings','house',{...body(c),no:[...new Set([...c.no,...l.map(key)])]})};
  const actions={
    hsetup(){open('hsetup');found()},hadd(){open('hedit','')},hedit:b=>open('hedit',b.dataset.id),hlater:b=>open('hlater',b.dataset.id),
    hall(){all=!all;draw()},
    hmove(b){const j=find('jobs',b.dataset.id);close();if(j)move(j,b.dataset.d,!b.dataset.skip)},
    hdid(b){const j=find('jobs',b.dataset.id);close();if(!j)return;tick(j.id);toast(j.name+': done',()=>tick(j.id),'Undo')},
    hbreak(){$('h-breaks').insertAdjacentHTML('beforeend',brk({}));$('h-breaks').lastElementChild.querySelector('input').focus()},
    hdel(b){const j=find('jobs',b.dataset.id);close();if(!j)return;del('jobs',j.id);settled([j]);toast(j.name+' removed',()=>put('jobs',j.id,body(j)),'Undo')},
    hroomdel(b){const l=S.jobs.filter(j=>j.room===b.dataset.r);batch(l.map(j=>['jobs',j.id]));toast(one(l.length,'job')+' removed',()=>batch(l.map(j=>['jobs',j.id,body(j)])),'Undo')}
  };
  // A second tick on the same day puts the job back as it was
  function tick(id){const j=find('jobs',id),T=today();if(!j)return;
    if(j.last===T)patch('jobs',id,{next:j.prev?.next||T,fixed:!!j.prev?.fixed,last:j.prev?.last||'',by:j.prev?.by||'',prev:null});
    else patch('jobs',id,{fixed:false,prev:{next:j.next,fixed:!!j.fixed,last:j.last||'',by:j.by||''},last:T,by:me(),next:nextDate(j,T,set(),S.jobs)})}
  const num=(id,lo,hi,d)=>Math.min(hi,Math.max(lo,Math.round(+v(id))||d));
  const saves={
    hlater(id){const j=find('jobs',id),d=v('h-date');if(!d){toast('Choose a day first.');return false}if(d<today()){toast('Choose today or a later day.');return false}close();if(j)move(j,d);return true},
    hsetup(){const rooms=readRooms(v('h-rooms')),was=JSON.stringify(set().breaks),breaks=[];if(!rooms.length){toast('Write at least one room first.');return false}
      for(const e of $('dlg').querySelectorAll('.brk')){const g=k=>e.querySelector(`[data-b=${k}]`).value.trim(),b={name:g('name')||'Holiday',from:g('from'),to:g('to')};
        if(!b.from&&!b.to)continue;if(!b.from||!b.to||b.to<b.from){toast(b.name+(b.from&&b.to?': the last day is before the first.':' needs a first and a last day.'));return false}breaks.push(b)}
      const c={...body(set()),rooms:v('h-rooms').slice(0,2000),has:[...$('dlg').querySelectorAll('[data-has]:checked')].map(x=>x.dataset.has),wk:num('h-wk',0,480,0),we:num('h-we',0,480,0),hol:num('h-hol',0,480,0),breaks};
      put('settings','house',c);S.settings=[...S.settings.filter(s=>s.id!=='house'),{...c,id:'house'}];
      const have=new Set(S.jobs.map(key));fresh=suggestFor(rooms,c.has).filter(j=>!have.has(key(j)));
      const moved=was===JSON.stringify(breaks)?[]:toBreaks(c,S.jobs,today()),old=new Map(S.jobs.map(j=>[j.id,j.next]));moved.forEach(([id,d])=>patch('jobs',id,{next:d}));
      if(fresh.every(j=>c.no.includes(key(j)))){moved.length?toast(one(moved.length,'bigger job')+' moved into your holidays',()=>moved.forEach(([id])=>patch('jobs',id,{next:old.get(id)})),'Undo'):toast('Saved');return true}
      open('hjobs');load();return false},
    hjobs(){const l=ticked(),c=set(),yes=new Set(l.map(key)),no=[...new Set([...c.no.filter(k=>!yes.has(k)),...fresh.map(key).filter(k=>!yes.has(k))])];
      put('settings','house',{...body(c),no});
      const made=spread(l,today(),c,S.jobs).map(j=>[uid(),{...j,last:'',by:''}]);
      batch(made.map(([id,j])=>['jobs',id,j]));if(l.length)toast(one(l.length,'job')+' added',()=>batch(made.map(([id])=>['jobs',id])),'Undo');return true},
    hedit(id){const d={name:v('j-name'),room:v('j-room'),n:num('j-n',1,99,1),unit:v('j-unit'),mins:num('j-mins',1,600,10),season:v('j-season'),next:v('j-next')||today(),tip:v('j-tip')};
      const o=find('jobs',id),T=today();if(id&&!o){toast('That has just been removed by someone else.');return false}
      if(o){if(key(o)!==key(d))settled([o]);
        if(d.next!==o.next)d.fixed=true;
        else if(!o.fixed&&len(o)!==len(d)){const x={...d,id},n=nextDate(x,o.last||T,set(),S.jobs);d.next=o.last?(n<T?T:n):n<o.next?n:o.next;if(d.next!==o.next)toast('Saved. Next due '+near(d.next))}}
      return id?patch('jobs',id,d):put('jobs',uid(),{...d,last:'',by:''})}
  };
  document.addEventListener('change',e=>{const t=e.target;if(t.dataset.c==='hdone')tick(t.dataset.id);if(t.id==='h-by'){by=t.value;draw()}if(t.dataset.job)load()});
  document.addEventListener('input',e=>{if(e.target.id==='h-rooms')found()});
  return{paint,side,sheets,actions,saves};
}
