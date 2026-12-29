'use strict';
const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s);
const menu=$('#menu'), links=$('#links'), scene=$('.scene');
function toggle(open){
  menu.setAttribute('aria-expanded',String(open));
  links.classList.toggle('show',open);
}
menu.onclick=()=>toggle(!links.classList.contains('show'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('show')){toggle(false);menu.focus()}});
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  if(matchMedia('(pointer:fine)').matches){
    window.addEventListener('pointermove',e=>{
      if(scrollY>innerHeight)return;
      scene.style.setProperty('--dx',(e.clientX/innerWidth-.5)*24+'px');
      scene.style.setProperty('--dy',(e.clientY/innerHeight-.5)*18+'px');
    });
  }
  if(window.IntersectionObserver){
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.remove('away');observer.unobserve(entry.target)}
    }),{rootMargin:'0px 0px 25px'});
    all('.reveal').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('away');observer.observe(el)}});
  }
}
const player=$('#player'),video=$('video'),reader=$('#reader'),page=$('#page'),paper=$('.paper'),zoom=$('#zoom');
all('dialog').forEach(modal=>{
  modal.querySelector('.close').onclick=()=>modal.close();
  modal.onclick=e=>{if(e.target===modal)modal.close()};
});
all('.film').forEach(btn=>btn.onclick=()=>{
  player.setAttribute('aria-label',btn.getAttribute('aria-label'));
  video.src='assets/'+btn.dataset.src+'.mp4';
  player.showModal();video.play().catch(()=>{});
});
player.onclose=()=>{video.pause();video.removeAttribute('src');video.load()};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
// The same axes and objects stay in the page while the teacher walks.
const solid=$('#solid'),trace=$('#tracer'),guide=$('#project'),wave=$('#harmonic'),tip=$('#waveTip');
const corners=Array.from({length:8},(_,n)=>[n&1?1:-1,n&2?1:-1,n&4?1:-1]);
const faces=[[0,1,3,2],[4,6,7,5],[0,2,6,4],[1,5,7,3],[0,4,5,1],[2,3,7,6]];
const panels=faces.map(()=>solid.appendChild(document.createElementNS('http://www.w3.org/2000/svg','path')));
let motionID,visible=true,lastTick=-100;
function diagram(ms){
 if(!visible)return;
 if(ms-lastTick>=32||reduced.matches){
 lastTick=ms;
 const t=ms/1000,a=.63+t*.36,b=.48+Math.sin(.57*t)*.21;
 const points=corners.map(([x,y,z])=>{
   const X=x*Math.cos(a)-z*Math.sin(a),Z=z*Math.cos(a)+x*Math.sin(a);
   const v=y*Math.cos(b)-Z*Math.sin(b),d=Z*Math.cos(b)+y*Math.sin(b);
   const k=36/(1-.085*d);
   return [X*k,v*k,d]
 });
 const sorted=faces.map(f=>[f,f.reduce((sum,i)=>sum+points[i][2],0)]).sort((a,b)=>a[1]-b[1]);
 sorted.forEach(([f,z],i)=>{
  let p=panels[i];
  p.setAttribute('d','M'+f.map(j=>points[j].slice(0,2).join(',')).join('L')+'Z');
  p.setAttribute('stroke-dasharray',z<0?'3 5':'none');p.setAttribute('stroke-opacity',z<0?.42:.94);
  p.setAttribute('fill',z<0?'none':'rgba(36,157,113,'+(.065+z*.032)+')');
 });
 const x=54*Math.sin(t*.92+.9),y=32-96*(x/55)**2;
 trace.setAttribute('cx',x);trace.setAttribute('cy',y);guide.setAttribute('d','M'+x+' 0V'+y+'H0');
 const sine=u=>-25*Math.sin(u*.066-t*1.12);
 let d='';for(let u=-71;u<=71;u+=2)d+=(u===-71?'M':'L')+u+' '+sine(u).toFixed(1);
 wave.setAttribute('d',d);tip.setAttribute('cy',sine(0))
 }
 if(!reduced.matches)motionID=requestAnimationFrame(diagram)
}
function runDiagrams(){cancelAnimationFrame(motionID);diagram(reduced.matches?0:performance.now())}
if('IntersectionObserver' in window)new IntersectionObserver(items=>{visible=items[0].isIntersecting;runDiagrams()}).observe(scene);
reduced.addEventListener?.('change',runDiagrams);runDiagrams();

// The only displayed reviews are clipped screenshots, never reconstructed text.
const sources=[[
  ['vyacheslav','Вячеслав · ЕГЭ по физике','Занимались физикой для подготовки к ЕГЭ. Хорошо объясняет теорию и задачи, разбирает ошибки. Результатом довольны, экзамен сдан.'],
  ['sofia','София · ОГЭ по математике','Хороший репетитор. Дочь занималась математикой перед ОГЭ, пробелы закрыли, экзамен сдала. Всё понравилось.'],
  ['andrey','Андрей · Фрагмент отзыва','Очень довольны репетитором. Илья быстро нашёл контакт с дочерью, хотя она сначала вообще не хотела заниматься…'],
  ['denis','Денис · Занятия с сыном','Очень приятный преподаватель. Сын доволен. Будем ходить ещё'],
  ['semyon','Семён · Фрагмент отзыва','Обратились, потому что по физике в школе начались проблемы с оценками. Илья хорошо объясняет даже сложные темы…']
],[
  ['maths','Математика · Сообщение ученика','Результаты пришли, у меня 86 баллов по математике!!! Спасииибоооо вам огромное!!!'],
  ['phys','ОГЭ по физике · Сообщение родителей','Илья, здравствуйте! Мы получили результаты — ОГЭ по физике, 5! Очень благодарны вам за подготовку и поддержку.'],
  ['both','Математика и физика · Две пятёрки','Добрый день! Пришли результаты экзаменов, математика и физика оба на 5! Спасибо Вам огромное за подготовку, очень рады 😊'],
  ['four','Математика · Сообщение родителей','Добрый день! Математику сдали на 4. Для нас это отличный результат, спасибо Вам за помощь!'],
  ['five','Математика · Сообщение родителей','Здравствуйте, Илья! Только что узнали результат по математике — 5! Спасибо вам огромное, без вас бы не справились 🙏']
]];
const tabs=all('.sources button'),proof=$('.proof-img'),shot=proof.querySelector('img'),large=$('#zoomReview');
let source=0,review=0;
function selectProof(n){
  const list=sources[source];
  review=(n+list.length)%list.length;
  const [file,label,description]=list[review];
  tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===source)));
  proof.classList.toggle('message',!!source);
  shot.src='assets/'+file+'.webp';shot.alt=(source?'Сообщение в Telegram. ':'Отзыв на Авито, пять звёзд. ')+description;
  proof.setAttribute('aria-label','Увеличить скриншот. '+shot.alt);
  $('.step output').textContent=(review+1)+' / '+list.length;
  $('.gallery p').textContent=label;
  if(!reduced.matches)shot.animate([{opacity:.1,transform:'translateX(10px)'},{opacity:1,transform:'none'}],{duration:285});
}
tabs.forEach((tab,i)=>tab.onclick=()=>{source=i;selectProof(0)});
$('.step button:first-child').onclick=()=>selectProof(review-1);
$('.step button:last-child').onclick=()=>selectProof(review+1);
let finger,suppress=false;
proof.ontouchstart=e=>{finger=e.touches[0];suppress=false};
proof.ontouchend=e=>{
  if(!finger)return;
  const dx=e.changedTouches[0].clientX-finger.clientX;
  if(Math.abs(dx)>40&&Math.abs(dx)>1.5*Math.abs(e.changedTouches[0].clientY-finger.clientY)){
    e.preventDefault();suppress=true;selectProof(review-Math.sign(dx))
  }
  finger=null
};
proof.onclick=e=>{
  if(suppress&&e.detail){suppress=false;return}
  const img=large.querySelector('img');img.src=shot.src;img.alt=shot.alt;large.showModal()
};
$('.proof').onkeydown=e=>{
  if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();selectProof(review+(e.key==='ArrowRight'?1:-1))}
};
selectProof(0);

// Phone choreography.
const show=$('#show'),persona=$('.persona'),actor=$('.actor'),smart=$('.smart'),veil=$('.veil'),
 stack=$('.stack'),foot=$('.foot'),profile=$('.profile'),target=$('.film.phone'),device=$('.device');
// Each entry registers the body axis, crown, ground contact and phone glass in the atlas.
const data=[
[207,16,336,256,84,26,47],[590,16,334,639,87,26,46],[970,12,334,1021,84,27,47],[1334,5,335,1396,71,26,45],
[198,345,675,245,404,21,38],[574,345,676,620,405,21,37],[951,345,676,996,404,21,37],[1328,346,679,1374,405,21,37],
[197,687,1017,245,746,21,38],[575,687,1017,625,750,24,44],[941,687,1018,994,757,43,75],[1311,692,1017],
[202,9,335,249,81,23,42],[582,9,337,632,84,22,42],[965,8,336,1015,80,24,43],[1343,10,337,1394,81,25,44],
[199,345,675,242,413,22,39],[575,345,672,618,411,23,40],[954,345,673,1000,410,29,49],[1334,345,673,1381,411,36,62],
[194,688,1017,240,767,22,39],[566,690,1017,616,830,22,40],[942,690,1018],[1320,692,1017]
];
const W=()=>show.clientWidth,H=()=>show.clientHeight,clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t,
 smooth=t=>t*t*(3-2*t),curve=t=>t<.5?4*t*t*t:1-4*(1-t)**3;
const segment=(t,a,b)=>clamp((t-a)/(b-a)),ease=(t,a,b)=>smooth(segment(t,a,b));
let raf,state='idle',from,home;
const portrait=$('.portrait'),actors=[actor,actor.cloneNode(true)];
actor.after(actors[1]);
const atlas=['assets/approach.webp','assets/gesture.webp'];
const atlasReady=Promise.all(atlas.map(src=>{let img=new Image();img.src=src;return img.decode()})).then(()=>true,()=>false);
const windowPos=(el)=>{const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width,r.height]};
function place(x,y,w,h,angle=0,tilt=0){
  smart.style.transform='translate3d('+(x-smart.offsetWidth/2)+'px,'+(y-smart.offsetHeight/2)+'px,0) perspective(1200px) rotateZ('+angle+'deg) rotateY('+tilt+'deg) scale('+w/smart.offsetWidth+','+h/smart.offsetHeight+')';
}
function zoomPos(){return [W()/2,H()/2,smart.offsetWidth,smart.offsetHeight]}
function blend(a,b,t){return a.map((v,i)=>mix(v,b[i],t))}
function animate(ms,fn,done){
  cancelAnimationFrame(raf);
  const start=performance.now();
  function frame(now){
    const t=clamp((now-start)/ms);
    fn(t);
    if(t<1)raf=requestAnimationFrame(frame);else done()
  }
  frame(start)
}
function pose(el,i,x,floor,height,alpha){
 const [axis,crown,footY,u,v,w,h]=data[i],sx=i%4*384,sy=[0,342,683][Math.floor(i%12/4)];
 const k=height/(footY-crown),left=x+(sx-axis)*k,top=floor+(sy-footY)*k;
 if(el.dataset.pose!==String(i)){
   el.dataset.pose=i;
   el.style.backgroundImage='url('+atlas[i<12?0:1]+')';
   el.style.backgroundPosition=-sx+'px '+(-sy)+'px';
   const screen=el.firstElementChild;
   screen.style.display=w?'block':'none';
   if(w)Object.assign(screen.style,{width:w*.82+'px',height:h*.9+'px',left:u-sx-w*.44+'px',top:v-sy-h*.45+'px'});
 }
 el.style.opacity=alpha;
 el.style.transform='translate3d('+left+'px,'+top+'px,0) scale('+k+')';
 return w?[x+(u-axis)*k,floor+(v-footY)*k,w*k,h*k]:null
}
const rise=[[0,0],[.09,1],[.164,2],[.239,3],[.315,4],[.365,6],[.413,5],[.461,13],[.51,14],[.56,6],[.621,7],[.68,15],[.733,7],[.78,8],[.815,16],[.864,17],[.91,18],[.956,19],[1,10]];
function playPose(track,t,cx,bottom,height,opacity){
 let i=0;
 while(i<track.length-1 && t>=track[i+1][0])i++;
 const a=track[i],b=track[i+1]||a;
 const transition=a===b?0:ease(t,mix(a[0],b[0],.68),b[0]);
 const p=pose(actors[i%2],a[1],cx,bottom,height,opacity*(1-ease(transition,.48,1)));
 const other=actors[1-i%2];
 if(!transition){other.style.opacity='0';return p}
 const n=pose(other,b[1],cx,bottom,height,opacity*ease(transition,0,.52));
 return p&&n?blend(p,n,transition):p||n
}
function walk(t,opacity=1){
 const [x,y,w,h]=from;
 const standing=ease(t,.06,.36),step=segment(t,.318,.775),forward=smooth(step),reach=ease(t,.76,1);
 const sway=Math.sin(step*2*Math.PI),stride=sway*sway;
 const endX=W()>=850?Math.min(x-W()*.06,W()*.68):W()*.47;
 const endH=Math.min(H()*.796,W()*(W()<681?1.12:1.28));
 const s=mix(h*.96,Math.min(endH*.82,h*1.17),standing)+forward*(endH-Math.min(endH*.82,h*1.17))+reach*H()*.033;
 const anchor=mix(x-w*.104,x-w*.04,standing),cx=mix(anchor,endX,forward)-sway*s*.023-reach*s*.026;
 const startY=y+h*.49,restY=Math.min(startY+H()*.038,H()*.95);
 const bottom=mix(mix(startY,restY,standing),Math.min(H()*.935,Math.max(restY+H()*.08,endH+H()*.16)),forward)-stride*s*.014;
 const size=Math.max(10,Math.min(s,bottom-12));
 foot.style.opacity=opacity*standing*(1-.35*stride);
 foot.style.transform='translate('+(cx-size*.23)+'px,'+(bottom-size*.022)+'px) scale('+size*.46+','+size*.049+')';
 return playPose(rise,t,cx,bottom,size,opacity)
}
// Keep the virtual camera centered on the hand until the expanding bezel hides it.
function offer(grip,progress){
 const dest=zoomPos(),[,,w,h]=blend(grip,dest,smooth(progress));
 const u=ease(progress,.25,1),x0=mix(grip[0],dest[0],u),y0=mix(grip[1],dest[1],u);
 const moveY=y0-grip[1];
 const drift=Math.max(0,x0+w*.5-W()+4);
 const xp=x0-drift;
 for(const el of actors)el.style.translate=(xp-grip[0])+'px '+moveY*.7+'px';
 place(xp,y0,w,h,0,-Math.sin(Math.PI*progress)*7)
}
function reset(){
 cancelAnimationFrame(raf);
 state='idle';show.className='';document.body.classList.remove('crash','performing');
 smart.className='smart';
 for(const el of [veil,...actors,foot,smart,stack,profile]){el.style.opacity=0;el.style.translate=''}
 portrait.style.opacity='';$('.shadow').style.opacity='';
 show.querySelectorAll('.shard').forEach(el=>el.remove());
}
function leave(){
 const finished=state==='done';
 show.close();reset();
 if(finished)target.focus({preventScroll:true});else persona.focus({preventScroll:true})
}
function ready(){
 state='profile';show.className='ready';smart.style.opacity=profile.style.opacity=1;
 actors.forEach(el=>el.style.opacity=0);foot.style.opacity=0;veil.style.opacity=1;place(...zoomPos());
 smart.focus({preventScroll:true})
}
persona.onclick=async()=>{
 if(state!=='idle')return;
 reset();target.classList.remove('broken');state='entrance';
 document.body.classList.add('performing');
 show.showModal();from=windowPos(portrait);home=scrollY;
 if(reduced.matches){ready();return}
 const ok=await Promise.race([atlasReady,new Promise(resolve=>setTimeout(()=>resolve(false),2200))]);
 if(state!=='entrance')return;
 if(!ok){ready();return}
 const [x,y,w,h]=from;
 stack.style.width=w+'px';stack.style.height=h*.463+'px';
 stack.style.transform='translate3d('+(x-w*.5)+'px,'+(y+h*.037)+'px,0)';
 animate(4040,p=>{
    const t=p*4040,a=segment(t,120,2850),z=segment(t,2770,4040),q=ease(t,40,265);
    portrait.style.opacity=1-ease(q,.12,.9);
    stack.style.opacity=q;
    const dest=walk(a,q*(1-ease(z,.29,.585)));
    veil.style.opacity=ease(z,.12,.91);
    smart.style.opacity=ease(z,0,.115);
    offer(dest,z);
    profile.style.opacity=ease(z,.54,.97)
 },ready)
};
show.onkeydown=e=>{if(state==='profile'&&(e.key==='Enter'||e.key===' ')&&e.target===smart){e.preventDefault();depart()}};
show.oncancel=e=>{e.preventDefault();leave()};
show.querySelector('.close').onclick=e=>{e.stopPropagation();leave()};
show.onclick=()=>{if(state==='profile')depart()};
window.addEventListener('resize',()=>{if(state==='profile')place(...zoomPos())});
function scrollAt(y){window.scrollTo({top:y,behavior:'instant'})}
function depart(){
 state='return';show.className='moving';$('.videos .wrap').classList.remove('away');
 if(reduced.matches||!stack.style.width||!actors[0].dataset.pose){state='done';leave();target.scrollIntoView({block:'center',behavior:'instant'});return}
 let release,catchX,catchY,catchH;
 const retreat=[[0,8],[.26,20],[.65,22],[1,23]];
 animate(2580,p=>{
   const t=p*2580,back=segment(t,900,2090),z=segment(t,0,1000),slip=segment(t,2090,2580);
   profile.style.opacity=1-ease(t,0,470);veil.style.opacity=1-ease(t,30,950);
   const grip=walk(1-.68*back,ease(z,.415,.71));
   if(!slip){
     offer(grip,1-z);
     smart.style.opacity=1-ease(t,853,1010);
     return
   }
   const [x,y,w,h]=from;
   catchX=x-w*.04-W()*.043*ease(slip,0,.95);
   catchY=Math.min(y+h*.49+H()*.038,H()*.95);
   catchH=Math.min(H()*.796*.82,W()*(W()<681?1.12:1.28)*.82,h*1.17,catchY-12)*(1-.065*ease(slip,.12,.66));
   const held=playPose(retreat,slip,catchX,catchY,catchH,1);
   const u=segment(slip,.405,1);
   const start=held||[catchX+catchH*.139,catchY-catchH*.76,catchH*.067,catchH*.118];
   const [px,py,pw,ph]=start;
   release=[px+catchH*.135*u,py+catchH*.173*u*u,pw,ph];
   smart.style.opacity=ease(slip,.4,.52);
   place(...release,27*u)
 },()=>fall(release))
}

function crack(){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 100 200');svg.setAttribute('preserveAspectRatio','none');
  let seed=94;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  const line=(d,w)=>{const p=document.createElementNS(ns,'path');p.setAttribute('d',d);p.setAttribute('stroke','#efffff');p.setAttribute('stroke-width',w);p.setAttribute('fill','none');svg.append(p)};
  const net=[];
  for(let i=0;i<17;i++){
    const a=i*Math.PI*2/17+.14*rnd(),ray=[];let d='M28 144';
    for(let j=1;j<=23;j++){
      const b=a+(rnd()-.5)*.13,r=j*8+3*rnd(),x=28+Math.cos(b)*r,y=144+Math.sin(b)*r;
      d+=' L'+x+' '+y;ray.push([x,y]);
      if(x<0||y<0||x>100||y>200)break;
      if(j%3===0)line('M'+x+' '+y+'l'+(18*rnd()-9)+' '+(16*rnd()-8),.44)
    }
    net.push(ray);line(d,i%4===0?1.48:.75)
  }
  net.forEach((r,i)=>[0,1,3,5].forEach(j=>{
    const a=r[j],b=net[(i+1)%net.length][j];if(a&&b&&rnd()>.27)line('M'+a+'L'+b,.58)
  }));
  $('.glass').append(svg);
  smart.append($('.glass').cloneNode(true))
}
crack();
function impact(end){
  state='impact';const [x,y,w,h]=end;
  smart.classList.add('hit');target.classList.add('broken');
  target.animate([{transform:'none'},{transform:'translateY(7px) rotate(1deg)',offset:.15},{transform:'translateY(-3px)'},{transform:'none'}],{duration:410});
  for(let i=0;i<22;i++){
    const shard=document.createElement('i'),a=i*2.4,r=w*(.4+Math.random()*.62);
    shard.className='shard';Object.assign(shard.style,{left:x-w*.36+'px',top:y+h*.2+'px',width:4+Math.random()*9+'px',height:6+Math.random()*14+'px'});
    show.append(shard);const dx=r*Math.sin(a),dy=r*Math.cos(a);
    shard.animate([{transform:'scale(.4)',opacity:1},{transform:'translate('+dx+'px,'+dy+'px) rotate(120deg)',opacity:.95,offset:.46},{transform:'translate('+dx*1.4+'px,'+(dy+94)+'px) rotate(310deg)',opacity:0}],{duration:640,fill:'forwards'})
  }
  animate(720,t=>{
    const bounce=Math.sin(Math.PI*clamp(t*1.6))*(1-t);
    place(x,y-w*.15*bounce,w,h,21+9*bounce)
  },()=>{state='done';leave()})
}
function fall(start){
  state='fall';document.body.classList.add('crash');smart.classList.add('falling');
  const box=target.getBoundingClientRect(),to=home+box.top+box.height/2-H()*.57;
  const w=device.offsetWidth,h=device.offsetHeight;
  let end;
  animate(1360,t=>{
    const progress=smooth(clamp(t/.86));
    scrollAt(mix(home,to,progress));
    const r=device.getBoundingClientRect();
    end=[r.x+r.width/2,r.y+r.height/2-(to-scrollY),w,h];
    const scroll=home-scrollY;
    for(const obj of [...actors,stack,foot])obj.style.translate='0 '+scroll+'px';
    let [x,y,d,e]=blend(start,end,t*t);
    const arc=Math.sin(t*Math.PI);
    const spin=27+354*t*(.60+.40*t); d+=arc*w*.35;e+=arc*h*.35;
    const edge=(Math.abs(Math.cos(spin*Math.PI/180))*d+Math.abs(Math.sin(spin*Math.PI/180))*e)*.5;
    const center=Math.min(x+arc*W()*.065,W()-edge-8);
    place(center,y+arc*H()*.081*(1-t),d,e,spin,Math.sin(t*6.28)*37)
  },()=>impact(end))
}


const pages=[[867,'Теория'],[891,'Практика'],[910,'Разбор'],[920,'Памятка']];
const sheet=n=>'assets/p'+n+'.webp';
const answer=$('.answer');
answer.onsubmit=e=>{
  e.preventDefault();
  const result=Number(answer.querySelector('input').value.trim().replace(',','.'));
  answer.querySelector('output').textContent=result===39?'Верно! MC = 39.':result===13?'Это длина AM. Вычтите её из AC.':'Подсказка: AM ∶ MC = 1 ∶ 3.';
};
answer.querySelector('input').oninput=()=>answer.querySelector('output').textContent='';
const leaf=$('.leaf'),prev=$('#prev'),next=$('#next');
let current=0,touch,flip,serial=0;
function enlarge(on){
  zoom.setAttribute('aria-pressed',String(on));
  zoom.setAttribute('aria-label',on?'Уменьшить страницу':'Увеличить страницу');
  zoom.textContent=on?'−':'+';
  paper.classList.toggle('zoom',on);paper.scrollTo(0,0);
}
const paperCache=new Map();
function preparePaper(src){
 if(!paperCache.has(src)){
  const img=new Image();
  img.src=src;
  paperCache.set(src,img.decode().then(()=>img).catch(()=>{paperCache.delete(src);return null}))
 }
 return paperCache.get(src)
}
function display(index,open=false){
  if(index<0||index>=pages.length)return;
  const backwards=index<current&&!open;
  const [num,title]=pages[index];
  const src=sheet(num),old=open?'assets/p1.webp':sheet(pages[current][0]);
  const token=++serial;
  flip?.cancel();
  if(!open)page.src=old;
  current=index;
  enlarge(false);
  prev.disabled=index===0;next.disabled=index===pages.length-1;
  $('.controls span').textContent=num===920?'№ 23 · Памятка':'№ 23 · Задача 11';
  all('.chapters button').forEach((el,k)=>el.setAttribute('aria-pressed',String(k===index)));
  answer.hidden=index!==1;
  page.alt=num===920?'Задание 23. Памятка. Геометрия, основные формулы. Страница 920':'Задача 11. '+title+', страница '+num;
  if(open)reader.showModal();
  if(reduced.matches||!leaf.animate){page.src=src;return}
  const source=backwards?src:old,under=backwards?old:src;
  leaf.hidden=true;

  if(open)page.src=source;
  let rafId;
  flip={cancel(){cancelAnimationFrame(rafId);leaf.hidden=true}};
  const finish=()=>{if(serial===token){page.src=src;leaf.hidden=true;flip=null}};
  Promise.all([preparePaper(source),preparePaper(under)]).then(([image,back])=>{
    if(!image||!back){finish();return}
    if(serial!==token||!reader.open)return;
    page.src=under;
    const c=leaf.getContext('2d');
    if(!c){finish();return}
    const width=Math.ceil(Math.min(900,Math.max(440,leaf.parentElement.clientWidth*devicePixelRatio)));
    const height=Math.round(width*1853/1310);
    // Overscan by one leaf on the left and a margin for the curved upper edge.
    leaf.width=width*2;leaf.height=Math.ceil(height*1.25);
    leaf.style.cssText='width:200%;height:125%;top:-12.5%;left:-100%';
    leaf.hidden=false;
    const front=document.createElement('canvas');
    front.width=width;front.height=height;
    front.getContext('2d').drawImage(image,0,0,width,height);
    const pieces=84,unit=width/pieces;
    function draw(t){
      const theta=t*Math.PI,lift=Math.sin(theta);
      c.resetTransform();c.clearRect(0,0,leaf.width,leaf.height);c.translate(width,height*.125);
      const sh=c.createLinearGradient(0,0,width*(.12+.68*lift),0);
      sh.addColorStop(0,'rgba(39,29,13,'+.28*lift+')');sh.addColorStop(1,'rgba(39,29,13,0)');
      c.fillStyle=sh;c.fillRect(0,0,width,height);
      let x=0,z=0;
      const shape=[{x:0,y:0,h:height}];
      for(let j=1;j<=pieces;j++){
        const s=(j-.5)/pieces;
        const angle=theta+lift*(s-.46)*1.62;
        x+=Math.cos(angle)*unit;
        z+=Math.sin(angle)*unit;
        const mag=1+z*.085/width;
        shape.push({x:x*mag,y:height*(1-mag)*.5-height*.012*s*s*lift,h:height*mag,angle})
      }
      const last=shape[pieces].x;
      if(last>0){
        const shade=c.createLinearGradient(last,0,last+width*.115,0);
        shade.addColorStop(0,'rgba(32,23,10,'+.24*lift+')');shade.addColorStop(1,'rgba(32,23,10,0)');
        c.fillStyle=shade;c.fillRect(last,0,Math.min(width-last,width*.115),height)
      }
      c.globalAlpha=1-ease(t,.7,.98);
      for(let j=0;j<pieces;j++){
        const A=shape[j],B=shape[j+1],dx=B.x-A.x;
        if(Math.abs(dx)<.02)continue;
        c.save();c.transform(dx/unit,(B.y-A.y)/unit,0,A.h/height,A.x,A.y);
        const size=unit+Math.min(1.7,.4*unit/Math.abs(dx));
        if(dx>0){
          c.drawImage(front,j*front.width/pieces,0,front.width/pieces,front.height,0,0,size,height);
          c.fillStyle='rgba(35,21,11,'+(.24*(1-Math.cos(B.angle)))+')';
          c.fillRect(0,0,size,height);
        }else{
          const light= Math.round(220+26*Math.sin(j/pieces*3.1)-16*lift);
          c.fillStyle='rgb('+light+','+(light-1)+','+(light-7)+')';
          c.fillRect(0,0,size,height);
          if(!open){c.globalAlpha*=.036;c.drawImage(front,j*front.width/pieces,0,front.width/pieces,front.height,0,0,size,height)}
        }
        c.restore()
      }
      c.globalAlpha=1;
    }
    const start=performance.now(),duration=open?1630:1410;
    function frame(ms){
      if(serial!==token)return;
      const f=clamp((ms-start)/duration),amount=.25*f+.75*smooth(f);
      draw(backwards?1-amount:amount);
      if(f<1)rafId=requestAnimationFrame(frame);else finish()
    }
    frame(start)
  }).catch(finish);
}

function settle(){
  serial++;flip?.cancel();flip=null;leaf.hidden=true;
  page.src=sheet(pages[current][0]);
}
reader.onclose=()=>{settle();enlarge(false)};
$('.volume').onclick=$('.browse').onclick=()=>{
  display(0,true);
  pages.slice(1).forEach(([n])=>preparePaper(sheet(n)));
};
all('.chapters button').forEach((el,i)=>el.onclick=()=>{if(current!==i)display(i)});
prev.onclick=()=>display(current-1);
next.onclick=()=>display(current+1);
zoom.onclick=()=>{settle();enlarge(!paper.classList.contains('zoom'))};
page.onclick=e=>{
  const r=page.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  zoom.click();
  if(paper.classList.contains('zoom'))paper.scrollTo(x*page.clientWidth-paper.clientWidth/2,y*page.clientHeight-paper.clientHeight/2);
};
document.addEventListener('keydown',e=>{
  if(!reader.open||e.target.tagName==='INPUT'||paper.classList.contains('zoom'))return;
  if(e.key==='ArrowRight')display(current+1);
  if(e.key==='ArrowLeft')display(current-1);
});
paper.ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null};
paper.ontouchend=e=>{
  if(!touch||paper.classList.contains('zoom'))return;
  let dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
  if(Math.abs(dx)>44&&Math.abs(dx)>1.6*Math.abs(dy))display(current-Math.sign(dx));
  touch=null;
};
