// Sample data: replace with a real places API or database later.
const P = [
 ['Café 302','cafe','☕','New Cairo',150,3,60,9,24],
 ['Koshary Abou Tarek','food','🍲','Downtown',80,18,45,10,23],
 ['Zooba','food','🥙','Zamalek',140,16,60,9,24],
 ['Beanos','cafe','🧋','Zamalek',90,15,60,8,23],
 ['Al-Azhar Park','active','🌳','Downtown',60,17,90,9,22],
 ['Bowling night','active','🎳','New Cairo',200,5,75,12,24],
 ['Cairo Opera open night','events','🎭','Zamalek',250,17,120,19,23],
 ['Cairo Festival City','active','🛍️','New Cairo',0,6,120,10,23]
].map(([name,cat,icon,area,cost,km,mins,open,close],id)=>({id,name,cat,icon,area,cost,km,mins,open,close}));
const FRIENDS = ['Zara','Omar','Salma'];

let S = {tab:'home', saved:[], tasks:[], hangs:[], cat:'all', sort:'km', plan:null, open:null};
try { Object.assign(S, JSON.parse(localStorage.go2 || '{}')); } catch {}
const $ = s => document.querySelector(s);
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const hm = m => `${String(Math.floor(m/60)%24).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
const mins = t => { const [h,m] = t.split(':').map(Number); return h*60+m; };
const btn = (label,act,arg='',cls='') => `<button class="${cls}" data-act="${act}" data-arg="${arg}">${label}</button>`;
function toast(t){ const el=$('#toast'); el.textContent=t; el.style.display='block'; clearTimeout(toast.t); toast.t=setTimeout(()=>el.style.display='none',2000); }

const place = p => `<article class="card"><div class="pic ${p.cat}">${p.icon}</div>
 <h3>${p.name}</h3><p>${p.area}, ${p.km} km, ${p.cost?'about EGP '+p.cost:'free entry'}</p>
 <div class="row">${btn(S.saved.includes(p.id)?'Saved ✓':'Save','save',p.id)}${btn('Add to plan','add',p.id,'main')}
 <a href="https://www.google.com/maps/search/${encodeURIComponent(p.name+' Cairo')}" target="_blank" rel="noopener">Directions</a></div></article>`;

const timeline = list => list.map((s,i)=>`<div class="card row"><span class="time">${hm(s.at)}</span><div style="flex:1"><h3>${esc(s.name)}</h3><small>${s.note}</small></div>${btn('✕','drop',i)}</div>`).join('');

const V = {
 home(){ const h=new Date().getHours();
  return `<h1>GO2</h1><p>${h<12?'Good morning':h<18?'Good afternoon':'Good evening'}. What do you want to do today?</p>
  ${btn('Not sure? Let GO2 decide','surprise','','hero')}
  <h2>Your day</h2>${dayList()}
  <h2>Near you</h2>${[...P].sort((a,b)=>a.km-b.km).slice(0,3).map(place).join('')}`; },
 discover(){ const list=P.filter(p=>S.cat==='all'||p.cat===S.cat).sort((a,b)=>a[S.sort]-b[S.sort]);
  return `<h1>Discover</h1><div class="scroll">${['all','food','cafe','events','active'].map(c=>btn(c,'cat',c,S.cat===c?'on':'')).join('')}</div>
  <div class="row" style="margin:8px 0 16px">${btn('Nearest','sort','km',S.sort==='km'?'on':'')}${btn('Cheapest','sort','cost',S.sort==='cost'?'on':'')}</div>${list.map(place).join('')}`; },
 plan(){ return `<h1>Plan my day</h1>
  <form class="card" data-form="plan"><label>Start time<input type="time" name="start" value="17:00" required></label>
  <label>Hours free<input type="number" name="hours" value="4" min="1" max="12" required></label>
  <label>Budget (EGP)<input type="number" name="budget" value="500" min="0" required></label>
  <label>Max distance (km)<input type="number" name="km" value="20" min="1" required></label>
  <button class="main">Build my plan</button></form>
  <h2>Already busy?</h2><form class="card" data-form="task"><label>What<input name="name" placeholder="University, gym, errand" required></label>
  <label>When<input type="time" name="at" required></label><button>Add to my day</button></form><h2>Your day</h2>${dayList()}`; },
 hangouts(){ const h=S.hangs[S.open]; if(h) return hub(h);
  return `<h1>Hangouts</h1><form class="card" data-form="hang"><label>Name<input name="name" placeholder="Saturday hangout" required></label>
  <label>Date<input type="date" name="date" required></label><button class="main">Create hangout</button></form>
  ${S.hangs.map((h,i)=>`<div class="card row between"><div><h3>${esc(h.name)}</h3><small>${esc(h.date)}</small></div>${btn('Open','open',i)}</div>`).join('')||'<p>No hangouts yet. Create one and add options to vote on.</p>'}`; },
 saved(){ const l=P.filter(p=>S.saved.includes(p.id)); return `<h1>Saved</h1><br>${l.map(place).join('')||'<p>Tap Save on a place and it will show here.</p>'}`; }
};
const dayList = () => timeline(S.tasks) || '<p>Nothing planned yet.</p>';

function hub(h){ const total=h.options.reduce((n,o)=>n+o.votes,0)||1;
 return `${btn('Back','open','-1')}<h1 style="margin-top:14px">${esc(h.name)}</h1><p>${esc(h.date)}, with ${FRIENDS.join(', ')}</p>
 <h2>Vote</h2>${h.options.map((o,i)=>`<div class="card"><div class="row between"><h3>${esc(o.name)}</h3>${btn('Vote','vote',i,h.mine===i?'on':'')}</div><div class="bar" style="width:${o.votes/total*100}%"></div><small>${o.votes} votes</small></div>`).join('')}
 <form class="card" data-form="option"><select name="name">${P.map(p=>`<option>${p.name}</option>`).join('')}</select><button>Suggest this place</button></form>
 ${btn('We can’t decide: pick for us','decide','','hero')}
 <h2>Chat</h2>${h.chat.map(m=>`<div class="card">${esc(m)}</div>`).join('')}
 <form data-form="chat"><input name="msg" placeholder="Message the group" required><button class="main">Send</button></form>`; }

// Builds a plan that respects opening hours, travel, time, budget and distance.
function build({start,hours,budget,km}){
 let now=mins(start), end=now+hours*60, money=+budget; const out=[], used=new Set();
 const pool=P.filter(p=>p.km<=km).sort(()=>Math.random()-.5);
 while(true){
  const travel=out.length?30:0, t=now+travel;
  const p=pool.find(p=>!used.has(p.cat)&&p.cost<=money&&t>=p.open*60&&t+p.mins<=Math.min(end,p.close*60)&&
   !S.tasks.some(k=>k.busy&&k.at<t+p.mins&&k.at+60>t));
  if(!p) break;
  out.push({name:p.name,at:t,note:`${p.mins} min, EGP ${p.cost}`}); used.add(p.cat); money-=p.cost; now=t+p.mins;
 }
 return out;
}

const A = {
 tab:t=>{S.tab=t;S.open=null;scrollTo(0,0)},
 cat:c=>S.cat=c, sort:s=>S.sort=s,
 save:id=>{id=+id; S.saved=S.saved.includes(id)?S.saved.filter(x=>x!==id):[...S.saved,id]},
 add:id=>{const p=P[id], last=S.tasks.at(-1), at=Math.max(p.open*60,last?last.at+90:17*60);
  if(at+p.mins>p.close*60) return toast('No time left before it closes');
  S.tasks.push({name:p.name,at,note:`${p.mins} min, EGP ${p.cost}`}); S.tasks.sort((a,b)=>a.at-b.at); toast('Added to your day')},
 drop:i=>S.tasks.splice(+i,1),
 surprise:()=>{const p=P[Math.floor(Math.random()*P.length)]; toast(`Go to ${p.name}`)},
 open:i=>S.open=+i<0?null:+i,
 vote:i=>{const h=S.hangs[S.open]; if(h.mine!=null)h.options[h.mine].votes--; h.mine=+i; h.options[i].votes++},
 decide:()=>{const o=S.hangs[S.open].options; if(!o.length)return toast('Suggest a place first');
  const top=Math.max(...o.map(x=>x.votes)), best=o.filter(x=>x.votes===top); toast(`Winner: ${best[Math.floor(Math.random()*best.length)].name}`)}
};
const F = {
 plan:d=>{const plan=build(d); if(!plan.length)return toast('Nothing fits. Try more time, money or distance.');
  S.tasks=[...S.tasks.filter(k=>k.busy),...plan].sort((a,b)=>a.at-b.at); toast('Your plan is ready')},
 task:d=>{S.tasks.push({name:d.name,at:mins(d.at),note:'Your commitment',busy:true}); S.tasks.sort((a,b)=>a.at-b.at)},
 hang:d=>{S.hangs.push({name:d.name,date:d.date,options:[],chat:[]}); S.open=S.hangs.length-1},
 option:d=>{const o=S.hangs[S.open].options; o.some(x=>x.name===d.name)?toast('Already suggested'):o.push({name:d.name,votes:0})},
 chat:d=>S.hangs[S.open].chat.push('You: '+d.msg)
};

function render(){
 $('#view').innerHTML=V[S.tab]();
 $('#nav').innerHTML=[['home','Home'],['discover','Discover'],['plan','Plan'],['hangouts','Hangouts'],['saved','Saved']]
  .map(([k,l])=>btn(l,'tab',k,S.tab===k?'on':'')).join('');
 try { localStorage.go2=JSON.stringify(S); } catch {}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]'); if(b){A[b.dataset.act](b.dataset.arg); render()}});
document.addEventListener('submit',e=>{e.preventDefault(); F[e.target.dataset.form](Object.fromEntries(new FormData(e.target))); render()});
render();
