'use strict';
const $ = id => document.getElementById(id);
const music = $('music'), sound = $('sound'), label = $('soundLabel');
let opened = false;
function syncSound() {
  const active = !music.paused;
  sound.setAttribute('aria-pressed',String(active));
  sound.setAttribute('aria-label',active?'Pause background music':'Play background music');
  label.textContent = active?'Sound on':'Sound off';
}
function startMusic() {
  const play = music.play();
  if(play && typeof play.catch==='function') play.catch(syncSound);
  syncSound();
}
music.addEventListener('play',syncSound);
music.addEventListener('pause',syncSound);
music.addEventListener('error',syncSound);
sound.addEventListener('click',()=>{ if(music.paused)startMusic();else music.pause(); });
$('openBook').addEventListener('click',()=>{
  if(opened)return;
  opened=true;
  startMusic();
  document.body.classList.remove('sealed');
  $('invitation').inert=false;
  $('invitation').removeAttribute('aria-hidden');
  $('opening').classList.add('turning');
  window.scrollTo(0,0);
  setTimeout(()=>{
    $('opening').classList.add('finished');
    $('opening').setAttribute('aria-hidden','true');
    $('invitation').querySelector('.hero-copy h1')?.setAttribute('tabindex','-1');
    $('invitation').querySelector('.hero-copy h1')?.focus({preventScroll:true});
  }, matchMedia('(prefers-reduced-motion:reduce)').matches?80:1400);
});
const observer = new IntersectionObserver(entries=>{
  entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target);}});
},{threshold:.1});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));

const flowers = document.querySelectorAll('.bloom-flora span');
flowers.forEach((p,i)=>p.style.setProperty('--i',i));
const grid=$('calendarGrid');
for (const day of ['S','M','T','W','T','F','S']) {
  const span=document.createElement('span');span.className='weekday';span.textContent=day;grid.append(span);
}
const start = new Date(2027,1,1).getDay();
for(let i=0;i<start;i++){const span=document.createElement('span');span.setAttribute('aria-hidden','true');grid.append(span);}
for(let i=1;i<=28;i++){
  const span=document.createElement('span');span.textContent=i;
  if(i===20){span.className='special';span.setAttribute('aria-label','20 February, Nikah date');}
  grid.append(span);
}
let bloomed=false;
$('bloom').addEventListener('click',()=>{
  if(bloomed)return;bloomed=true;
  $('bloom').setAttribute('aria-expanded','true');
  $('calendarStage').classList.add('open');
  $('calendar').setAttribute('aria-hidden','false');
  $('dateActions').hidden=false;
  $('dateHint').textContent='Our Nikah is on 20 February 2027.';
  $('dateStatus').textContent='The date is revealed: Saturday, 20 February 2027, 7:00 PM.';
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)for(let i=0;i<30;i++){
    const p=document.createElement('span');p.className='pollen-particle';
    const a=Math.random()*Math.PI*2, d=65+Math.random()*130;
    p.style.setProperty('--x',Math.cos(a)*d+'px');p.style.setProperty('--y',Math.sin(a)*d+'px');
    p.style.setProperty('--r',(Math.random()*600-300)+'deg');p.style.animationDelay=Math.random()*.25+'s';
    $('pollen').append(p);setTimeout(()=>p.remove(),2000);
  }
  setTimeout(()=>{$('bloom').hidden=true;$('dateActions').querySelector('button')?.focus({preventScroll:true});},800);
});
const eventTime=new Date('2027-02-20T19:00:00+05:30').getTime();
function countdown(){
  const t=Math.max(0,eventTime-Date.now());
  const nums=[Math.floor(t/86400000),Math.floor(t/3600000)%24,Math.floor(t/60000)%60,Math.floor(t/1000)%60];
  ['days','hours','minutes','seconds'].forEach((key,i)=>$(key).textContent=String(nums[i]).padStart(2,'0'));
}
countdown();setInterval(countdown,1000);
const events={
  majlis:{title:'Majlis-e-Imam Hussain (A.S.)',start:'20270219T143000Z',end:'20270219T163000Z',location:'Rose Garden Hall, Rajkot'},
  nikah:{title:'Aarif & Sana — Nikah',start:'20270220T133000Z',end:'20270220T153000Z',location:'Pearl Banquet, Rajkot'}
};
function icsEscape(s){return s.replace(/\\/g,'\\\\').replace(/,/g,'\\,').replace(/;/g,'\\;').replace(/\n/g,'\\n');}
document.querySelectorAll('[data-ics]').forEach(btn=>btn.addEventListener('click',()=>{
  const ev=events[btn.dataset.ics];if(!ev)return;
  const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//The Paper Garden//Nikah Invitation//EN','BEGIN:VEVENT','UID:'+btn.dataset.ics+'-aarif-sana-2027@paper-garden','DTSTAMP:'+stamp,'DTSTART:'+ev.start,'DTEND:'+ev.end,'SUMMARY:'+icsEscape(ev.title),'LOCATION:'+icsEscape(ev.location),'END:VEVENT','END:VCALENDAR'];
  const blob=new Blob([lines.join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'});
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=btn.dataset.ics+'.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}));
const blessingGarden=$('blessingGarden');
document.querySelectorAll('[data-blessing]').forEach((btn,i)=>{
  btn.setAttribute('aria-pressed','false');
  btn.addEventListener('click',()=>{
    const already=btn.getAttribute('aria-pressed')==='true';
    btn.setAttribute('aria-pressed',String(!already));
    if(already){blessingGarden.querySelector('[data-flower="'+i+'"]')?.remove();}
    else{const flower=document.createElement('span');flower.dataset.flower=i;flower.textContent=['✿','✺','❋'][i];blessingGarden.append(flower);}
    const active=[...document.querySelectorAll('[data-blessing][aria-pressed="true"]')];
    $('blessingText').textContent=active.length?(already?active[active.length-1].dataset.blessing:btn.dataset.blessing):'Your duas are our most precious gift.';
  });
});
$('share').addEventListener('click',async()=>{
  const data={title:'Aarif & Sana — The Paper Garden',text:'You are invited to celebrate our Nikah.',url:location.href};
  try{
    if(navigator.share)await navigator.share(data);
    else if(navigator.clipboard && location.protocol!=='file:'){await navigator.clipboard.writeText(location.href);$('share').textContent='Link copied';setTimeout(()=>$('share').textContent='Share invitation',2500);}
    else { $('shareStatus').textContent='Please copy the invitation address from your browser.'; $('share').textContent='Copy the page address';}
  }catch(err){if(err.name!=='AbortError'){$('share').textContent='Copy the page address';$('shareStatus').textContent='Sharing is unavailable in this browser.';}}
});
syncSound();
