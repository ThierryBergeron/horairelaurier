{
const $=i=>document.getElementById(i),D=864e5;
//nine-week rotation: for each weekday from Sunday, the two night numbers then the two day numbers
const W=[[2,6,4,8],[2,7,5,9],[3,7,1,5],[4,8,1,6],[4,9,2,6],[5,9,3,8],[1,5,3,7]];
const N={A:8,B:9,C:1,D:2,E:3,F:4,G:5,H:6,I:7},T=Object.keys(N);
const MO='janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split(' ');
const DA='dimanche lundi mardi mercredi jeudi vendredi samedi'.split(' ');
const u=t=>new Date(t),dow=t=>u(t).getUTCDay(),dn=t=>u(t).getUTCDate(),mo=t=>u(t).getUTCMonth(),yr=t=>u(t).getUTCFullYear();
const cap=s=>s[0].toUpperCase()+s.slice(1),nth=n=>n==1?'1er':n;
const long=t=>DA[dow(t)]+' '+nth(dn(t))+' '+MO[mo(t)];
//'n' night, 'd' day, 'o' off, for a date (UTC midnight, in ms) and a team letter.
//Weeks are counted from December 31, 2017 without a break, so 53-week years do not shift them.
const shift=(t,l)=>{const w=Math.floor((t-Date.UTC(2017,11,31))/(7*D)),v=((w+N[l])%9+9)%9+1,i=W[dow(t)].indexOf(v);return i<0?'o':i<2?'n':'d'};
//Quebec's statutory holidays (CNESST); e is Easter Sunday, counted in days of March
const holidays=y=>{
 const a=y%19,b=Math.floor(y/100),c=y%100,h=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30,l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7,m=Math.floor((a+11*h+22*l)/451),e=h+l-7*m+22;
 const mon=(m,d)=>Date.UTC(y,m,d+(8-dow(Date.UTC(y,m,d)))%7),f=(m,d)=>Date.UTC(y,m,d);
 return [[f(0,1),'Jour de l’An'],[f(2,e-2),'Vendredi saint'],[f(2,e+1),'Lundi de Pâques'],[mon(4,18),'Journée des patriotes'],[f(5,24),'Fête nationale'],[f(6,dow(f(6,1))==0?2:1),'Fête du Canada'],[mon(8,1),'Fête du Travail'],[mon(9,8),'Action de grâces'],[f(11,25),'Noël']];
};
const hol=t=>(holidays(yr(t)).find(h=>h[0]==t)||[])[1];
const L=new Date(),today=Date.UTC(L.getFullYear(),L.getMonth(),L.getDate());
//the chosen team is kept in this browser
let team='A',sel=today,ym=[yr(today),mo(today)],wk=today-dow(today)*D;
try{const s=localStorage.getItem('equipe');if(N[s])team=s}catch(e){}



//weather in Gatineau, by date; without an answer from the service the page simply shows none
const meteo={};
const cloud='<path d="M7 17a4 4 0 0 1 .4-8 5.5 5.5 0 0 1 10.5 1.200A3.5 3.5 0 0 1 17.5 17z"/>',up='<path d="M7 13a4 4 0 0 1 .4-8 5.5 5.5 0 0 1 10.5 1.200A3.5 3.5 0 0 1 17.5 13z"/>';
const SKY={
 clear:['ensoleillé','<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.400M17.6 17.600L19 19M19 5l-1.4 1.400M6.4 17.600L5 19"/>'],
 part:['partiellement nuageux','<path d="M8 6.500V4.500M3.5 8.500L5 9.500M12.5 8.500l1-1.3"/>'+cloud],
 cloud:['nuageux',cloud],
 fog:['brouillard',up+'<path d="M5 17h14M8 21h9"/>'],
 rain:['pluie',up+'<path d="M8 17l-1 3M12.5 17l-1 3M17 17l-1 3"/>'],
 ice:['pluie verglaçante',up+'<path d="M8 17l-1 3M17 17l-1 3M12 17v4M10.3 18l3.4 2M13.7 18l-3.4 2"/>'],
 snow:['neige',up+'<path d="M8 17v.01M12 17v.01M16 17v.01M10 21v.01M14 21v.01M6 21v.01M18 21v.01" stroke-width="3"/>'],
 storm:['orages',up+'<path d="M13 14l-3 4h4l-3 4"/>']
};
const sky=c=>c<2?'clear':c==2?'part':c==3?'cloud':c<50?'fog':[56,57,66,67].includes(c)?'ice':c<70||c>79&&c<83?'rain':c<90?'snow':'storm';
const deg=n=>String(Math.round(n)||0).replace('-','−')+'°';
const pic=m=>`<svg class="w" viewBox="0 0 24 24" aria-hidden="true">${SKY[m.k][1]}</svg>`;
const say=m=>`${cap(SKY[m.k][0])}, maximum ${deg(m.hi)}, minimum ${deg(m.lo)}`;
const loadMeteo=async()=>{
 try{
  const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude=45.43&longitude=-75.71&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=America%2FToronto&past_days=7&forecast_days=16');
  if(!r.ok)return;
  const d=(await r.json()).daily;
  d.time.forEach((t,i)=>{const c=d.weather_code[i],hi=d.temperature_2m_max[i],lo=d.temperature_2m_min[i];if([c,hi,lo].every(Number.isFinite))meteo[Date.parse(t)]={k:sky(c),hi,lo}});
  draw();
 }catch(e){}
};

const draw=()=>{
 const s=shift(sel,team);
 $('teams').innerHTML=T.map(l=>`<button data-l="${l}" aria-pressed="${l==team}" aria-label="Équipe ${l}">${l}</button>`).join('');
 const on=k=>T.filter(l=>shift(sel,l)==k),mate=on(s).find(l=>l!=team);
 $('status').innerHTML=`<em class="${s}">${{n:'De nuit',d:'De jour',o:'En congé'}[s]}</em><span>${sel==today?'Aujourd’hui, '+long(sel):cap(long(sel))}${hol(sel)?' ('+hol(sel)+')':''}. ${s=='o'?`Jour : ${on('d').join(' et ')}. Nuit : ${on('n').join(' et ')}.`:`Avec l’équipe ${mate}.`}</span>`+(meteo[sel]?`<span id="meteo" role="img" aria-label="${say(meteo[sel])}" title="${say(meteo[sel])}">${pic(meteo[sel])}${deg(meteo[sel].hi)} / ${deg(meteo[sel].lo)}</span>`:'');

 $('mt').textContent=cap(MO[ym[1]])+' '+ym[0];
 const a=Date.UTC(ym[0],ym[1],1),z=Date.UTC(ym[0],ym[1]+1,0);
 let h=DA.map(d=>`<i>${cap(d.slice(0,3))}</i>`).join('')+'<i></i>'.repeat(dow(a));
 for(let t=a;t<=z;t+=D){
  const k=shift(t,team),p=hol(t),l=t==a||dow(t)==0||shift(t-D,team)!=k,r=t==z||dow(t)==6||shift(t+D,team)!=k,name={n:'Nuit',d:'Jour',o:'Congé'}[k];
  h+=`<button data-t="${t}" class="${k}${l?' L':''}${r?' R':''}${t==sel&&sel!=today?' sel':''}${t==today?' now':''}${p?' h':''}" aria-label="${long(t)}, ${name}${p?', '+p:''}"><b>${dn(t)}</b></button>`;
 }
 $('month').innerHTML=h;

 const days=[...Array(14).keys()].map(i=>wk+i*D),c=i=>i>6?' w2':i==6?' e':'';
 $('all').innerHTML='<i></i>'+days.map((t,i)=>`<i class="${t==today?'now':''}${c(i)}">${cap(DA[dow(t)].slice(0,3))}<br>${dn(t)}${i==0||dn(t)==1?' '+MO[mo(t)].slice(0,3):''}</i>`).join('')+
  (days.some(t=>meteo[t])?'<i></i>'+days.map((t,i)=>meteo[t]?`<i class="m${c(i)}" role="img" aria-label="${say(meteo[t])}" title="${say(meteo[t])}">${pic(meteo[t])}<b>${deg(meteo[t].hi)}</b>${deg(meteo[t].lo)}</i>`:`<i class="m${c(i)}"></i>`).join(''):'')+
  T.map(l=>`<button data-l="${l}" class="${l==team?'me':''}" aria-label="Voir l’équipe ${l}">${l}</button>`+days.map((t,i)=>{const k=shift(t,l),x=i==0||shift(t-D,l)!=k,y=i==13||shift(t+D,l)!=k;return `<span class="${k}${x?' L':''}${y?' R':''}${c(i)}">${k=='o'?'':k=='n'?'N':'J'}</span>`}).join('')).join('');

 $('credit').hidden=!Object.keys(meteo).length;
 $('ht').textContent=`Les prochains fériés de l’équipe ${team}`;
 $('hol').innerHTML=[...holidays(yr(today)),...holidays(yr(today)+1)].filter(h=>h[0]>=today).slice(0,10).map(([t,n])=>{const k=shift(t,team);return `<li><div><b>${n}</b>${cap(long(t))} ${yr(t)}</div><em class="${k}">${{n:'Nuit',d:'Jour',o:'Congé'}[k]}</em></li>`}).join('');
};
const show=t=>{sel=t;ym=[yr(t),mo(t)];draw()};
const month=k=>{const t=Date.UTC(ym[0],ym[1]+k,1);ym=[yr(t),mo(t)];draw()};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.l){team=b.dataset.l;try{localStorage.setItem('equipe',team)}catch(x){}const box=b.parentNode.id;draw();document.querySelector(`#${box} [data-l=${team}]`).focus({preventScroll:true})}
 else if(b.dataset.t){sel=+b.dataset.t;draw();document.querySelector(`[data-t="${sel}"]`).focus({preventScroll:true})}
 else if(b.id=='now')show(today);
 else if(b.id=='pm')month(-1);else if(b.id=='nm')month(1);
 else if(b.id=='pw'){wk-=7*D;draw()}else if(b.id=='nw'){wk+=7*D;draw()}
});
draw();
loadMeteo();
}
