import {startLily} from './lily.js';
import {letter} from './data/letter.js';
import {months} from './data/months.js';
import {resolutions} from './data/resolutions.js';
const $=s=>document.querySelector(s), calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const el=(tag,text,cls)=>{const e=document.createElement(tag);e.textContent=text||'';if(cls)e.className=cls;return e};
history.scrollRestoration='manual';
let stopLily=()=>{};
startLily($('#c')).then(stop=>{stopLily=stop;$('#load').hidden=true}).catch(e=>{console.warn(e);$('#load').textContent="The 3D bouquet couldn't load on this device. You can still carry on."}).finally(()=>$('#ask').hidden=false);

let left=5+Math.floor(Math.random()*4);
$('#no').onclick=e=>{const b=e.currentTarget,z=$('#zone');
 if(--left<=0){b.hidden=true;$('#q').textContent='Ohh really baby?';$('#go').hidden=false;$('#go').focus();return}
 const W=z.clientWidth-b.offsetWidth,H=z.clientHeight-b.offsetHeight,ox=b.offsetLeft,oy=b.offsetTop;let x,y,i=0;
 do{x=Math.random()*W;y=Math.random()*H}while(Math.hypot(x-ox,y-oy)<90&&++i<30);
 b.style.left=x+'px';b.style.top=y+'px'};
$('#go').onclick=()=>{stopLily();$('#lily').hidden=true;$('main').hidden=false;$('iframe').src='rose.html';scrollTo(0,0)};

const art=$('article');letter.forEach(t=>art.append(el('p',t)));
function reveal(){const s=$('#letter'),r=s.getBoundingClientRect(),p=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)));
 const n=art.children.length;[...art.children].forEach((q,i)=>q.style.opacity=Math.min(1,Math.max(0,p*(n+1)-i)));
 art.style.transform=`translateY(${-Math.max(0,art.scrollHeight-innerHeight*.82)*p}px)`}
addEventListener('scroll',reveal,{passive:true});addEventListener('resize',reveal);

const audio=new Audio(),deck=$('#deck');let m=0,k=0,sound=false,turning=false,fade;
audio.volume=.7;
function status(){const s=months[m].songs[k],on=!audio.paused;deck.classList.toggle('on',on);
 $('#now').textContent=!s?'No songs yet':!s.audio?'Add a song file for '+months[m].month:on?'Playing: '+s.title:s.title;
 $('#play').textContent=!sound?'Enable sound':on?'Pause':'Play'}
audio.onplay=audio.onpause=status;audio.onended=()=>{k=(k+1)%months[m].songs.length;load()};
function load(){clearInterval(fade);const src=months[m].songs[k]?.audio;
 const start=()=>{audio.pause();audio.volume=+$('#vol').value;
  if(src){audio.src=src;if(sound)audio.play().catch(status)}else audio.removeAttribute('src');list();status()};
 if(audio.paused)return start();
 fade=setInterval(()=>{const v=audio.volume-.1;if(v>0&&!/iP(hone|ad)/.test(navigator.userAgent))audio.volume=v;else{clearInterval(fade);start()}},30)}
function list(){$('#songs').replaceChildren(...months[m].songs.map((s,i)=>{const li=el('li'),b=el('button',`${s.title}, ${s.artist}`);b.append(el('small',s.note));b.setAttribute('aria-current',i===k);b.onclick=()=>{k=i;sound=true;load()};li.append(b);return li}))}
function draw(){const d=months[m],ph=el('div',d.photo?'':'Your photo here','photo');if(d.photo)ph.style.backgroundImage=`url("${d.photo}")`;
 $('#card').replaceChildren(ph,el('h2',d.month),el('p',d.caption));$('#mname').textContent=`${m+1} of 12`}
async function turn(dir){if(turning)return;turning=true;const c=$('#card'),t=calm?1:320;
 await c.animate({transform:['none',`rotateY(${-90*dir}deg)`],opacity:[1,0]},t).finished;
 m=(m+dir+12)%12;k=0;draw();load();
 await c.animate({transform:[`rotateY(${50*dir}deg)`,'none'],opacity:[0,1]},t).finished;turning=false}
$('#prev').onclick=()=>turn(-1);$('#next').onclick=()=>turn(1);
let sx=null;$('#card').onpointerdown=e=>sx=e.clientX;$('#card').onpointerup=e=>{const d=e.clientX-sx;if(sx!==null&&Math.abs(d)>40)turn(d<0?1:-1);sx=null};$('#card').onpointercancel=()=>sx=null;
$('#card').onkeydown=e=>{if(e.key==='ArrowRight')turn(1);if(e.key==='ArrowLeft')turn(-1)};
$('#play').onclick=()=>{if(!sound||audio.paused){sound=true;if(audio.src)audio.play().catch(status)}else audio.pause();status()};
$('#vol').oninput=e=>audio.volume=+e.target.value;
document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause()});
draw();load();

const icons={heart:'♡',sparkles:'✧',star:'☆',moon:'☾',flower:'❀',music:'♪'};
$('#res>div').replaceChildren(...resolutions.map(r=>{const d=el('div','','res');d.append(el('b',icons[r.icon]||'♡'),el('h3',r.title),el('p',r.description));return d}));
$('#star').onclick=()=>{const p=$('#secret');p.textContent='My favourite part of every year is knowing I get to spend another one loving you.';p.classList.add('show')};
