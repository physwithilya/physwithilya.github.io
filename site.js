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
const cinema=$('.cinema');
const fullscreen=()=>document.fullscreenElement||document.webkitFullscreenElement;
function shrink(){
  if(fullscreen()!==cinema)return;
  const off=document.exitFullscreen||document.webkitExitFullscreen;
  if(off)Promise.resolve(off.call(document)).catch(()=>{});
}
function screenChange(){
  if(fullscreen()===cinema){
    if(!player.open){shrink();return}
    cinema.classList.add('expanded');
  }else if(cinema.classList.contains('expanded')){
    cinema.classList.remove('expanded');
    if(player.open)player.close()
  }
}
for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,screenChange);
all('.film').forEach(btn=>btn.onclick=()=>{
  player.setAttribute('aria-label',btn.getAttribute('aria-label'));
  video.src='assets/'+btn.dataset.src+'.mp4';
  player.showModal();
  // Keep the exit button inside the fullscreen element. The dialog also fills a tab without the API.
  const enter=cinema.requestFullscreen||cinema.webkitRequestFullscreen;
  if(enter)try{Promise.resolve(enter.call(cinema)).catch(()=>{})}catch{}
  video.play().catch(()=>{});
});
player.onclose=()=>{
  if(player.open)return;
  cinema.classList.remove('expanded');
  video.pause();shrink();video.removeAttribute('src');video.load()
};

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
// The same axes and objects stay in the page while the teacher walks.
const solid=$('#solid'),trace=$('#tracer'),guide=$('#project'),wave=$('#harmonic'),tip=$('#waveTip');
const corners=Array.from({length:8},(_,n)=>[n&1?1:-1,n&2?1:-1,n&4?1:-1]);
const faces=[[0,1,3,2],[4,6,7,5],[0,2,6,4],[1,5,7,3],[0,4,5,1],[2,3,7,6]];
const panels=faces.map(()=>solid.appendChild(document.createElementNS('http://www.w3.org/2000/svg','path')));
let motionID,visible=true,lastTick=-100;
function diagram(ms){
 if(!visible)return;
 if(ms-lastTick>=(document.body.classList.contains("performing")?88:32)||reduced.matches){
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

// The original screenshots are accompanied by optional, readable transcriptions.
const sources=[[
  ['vyacheslav','Вячеслав · ЕГЭ по физике','Занимались физикой для подготовки к ЕГЭ. Хорошо объясняет теорию и задачи, разбирает ошибки. Результатом довольны, экзамен сдан.'],
  ['sofia','София · ОГЭ по математике','Хороший репетитор. Дочь занималась математикой перед ОГЭ, пробелы закрыли, экзамен сдала. Всё понравилось.'],
  ['andrey','Андрей · Фрагмент отзыва','Очень довольны репетитором. Илья быстро нашёл контакт с дочерью, хотя она сначала вообще не хотела заниматься…'],
  ['denis','Денис · Занятия с сыном','Очень приятный преподаватель. Сын доволен. Будем ходить ещё'],
  ['semyon','Семён · Фрагмент отзыва','Обратились, потому что по физике в школе начались проблемы с оценками. Илья хорошо объясняет даже сложные темы…']
],[
  ['maths','Математика · Сообщение ученика','Результаты пришли, у меня 86 баллов по математике!!! 🥳🥳🥳 Спасибоооо вам огромное!!!'],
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
  const img=large.querySelector('img');img.src=shot.src;img.alt=shot.alt;
  large.querySelector('p').textContent=sources[source][review][2];
  large.querySelector('details').open=false;
  large.classList.toggle('message',!!source);
  large.showModal();large.scrollTop=0
};
$('.proof').onkeydown=e=>{
  if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();selectProof(review+(e.key==='ArrowRight'?1:-1))}
};
selectProof(0);

// Phone choreography.
const show=$('#show'),persona=$('.persona'),actor=$('.actor'),smart=$('.smart'),veil=$('.veil'),
 stack=$('.stack'),foot=$('.foot'),profile=$('.profile'),target=$('.film.phone'),device=$('.device');

const W=()=>show.clientWidth,H=()=>show.clientHeight,clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t,
 smooth=t=>t*t*(3-2*t),curve=t=>t<.5?4*t*t*t:1-4*(1-t)**3;
const segment=(t,a,b)=>clamp((t-a)/(b-a)),ease=(t,a,b)=>smooth(segment(t,a,b));
let raf,state='idle',from,home;
const portrait=$('.portrait'),actors=[actor];
const skin=new Image(),jacket=new Image();
skin.src='assets/walk.webp';jacket.src='assets/p1.webp';
const atlasReady=Promise.all([skin.decode(),jacket.decode(),stack.decode()]).then(()=>true,()=>false);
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
// A single costume. Project joints at variable depth, draw each link about its own local axis.
const pen=actor.getContext('2d');
const resolution=Math.min(2,Math.max(1.2,Math.round(Math.min(innerHeight*.8,innerWidth*1.12)*devicePixelRatio/49)/10));
actor.width=Math.round(400*resolution);actor.height=Math.round(540*resolution);
const pi=Math.PI,sin=Math.sin,cos=Math.cos;
function layer(x,y,angle,scale,draw){
  pen.save();pen.translate(x,y);pen.rotate(angle);pen.scale(scale,scale);draw();pen.restore()
}
function cut(path,x,y,w,h,anchorX,anchorY){
  pen.save();pen.translate(-anchorX,-anchorY);pen.clip(new Path2D(path));
  pen.drawImage(skin,x,y,w,h,x,y,w,h);pen.restore()
}
function fill(path,color){pen.fillStyle=color;pen.fill(new Path2D(path))}
function grad(x,w,colors){
 const g=pen.createLinearGradient(x,0,x+w,0);
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
const knit=['#383536','#302e2e','#282626','#262424','#1f1d1d','#191717','#151414'];
const chinos=['#73564a','#694d40','#62463a','#5d4338','#583e34','#4f372e','#402d27'];
function link(a,b,r,s,tones,fold,cuff=false){
 const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.max(.5,Math.hypot(dx,dy));
 const angle=Math.atan2(-dx,dy);
 layer(a[0],a[1],angle,1,()=>{
  const arc=new Path2D();
  arc.arc(0,0,r,pi,2*pi);
  arc.quadraticCurveTo(r+1,l*.36,s,l);
  if(cuff)arc.quadraticCurveTo(0,l+2,-s,l);else arc.arc(0,l,s,0,pi);
  arc.quadraticCurveTo(-r-1,l*.45,-r,0);arc.closePath();
  pen.clip(arc);
  const c=Math.max(r,s)+1;
  pen.fillStyle=grad(-c,c*2,cos(angle)<0?tones.slice().reverse():tones);
  pen.fillRect(-c,-r,c*2,l+s+r);
  // Fine fabric and seam shading.
  pen.globalAlpha=.13;
  for(let i=-r+2;i<r;i+=2){
    pen.fillStyle=i%4?'#b7ac961f':'#08040035';pen.fillRect(i,-r,1,l+s+r)
  }
  pen.globalAlpha=1;
  if(fold){
    pen.translate(0,l);pen.scale(s/20,s/20);
    fill('M-20 -6Q-10 -1 8 -6Q-10 3 -20 1Z','#11090024');
    fill('M-19 -5Q-11 -7 4 -6Q-11 -4 -19 -3Z','#faf1de0c')
  }
 })
}
function sleeve(a,b,c,dist){
 link(b,c,15,11.4*dist,knit,false);
 layer(c[0],c[1],Math.atan2(b[0]-c[0],c[1]-b[1]),dist,()=>{
   fill('M-12 -11Q0 -9 12 -11L11 3Q0 5 -11 3Z',grad(-12,24,knit))
 })
}
function boot(x,y,side,roll,depth){
 layer(x,y,roll,depth,()=>{
  if(side<0)cut('M697 458L733 458L733 500H678V472Z',678,458,56,42,716,460);
  else cut('M769 458H804L834 476V502H768Z',768,458,66,44,788,460)
 })
}
function handset(hand,scale,angle,drop){
 const [x,y]=hand;
 layer(x,y,angle,scale,()=>{
   if(drop>0){
    cut('M1296 617L1312 596L1376 591L1377 663L1316 665Z',1295,591,84,76,1323,660);
    return
   }
   cut('M805 64H858V124L832 148L817 139L811 121Z',805,64,54,86,828,140);
   pen.beginPath();pen.roundRect(-11.9,-71.5,26.6,49.8,3.8);pen.clip();
   pen.fillStyle='#063126';pen.fillRect(-13,-73,30,55);
   pen.drawImage(jacket,-12,-66,26.6,37.65);
   const shine=pen.createLinearGradient(-14,-63,16,-25);
   shine.addColorStop(0,'#e2feff50');shine.addColorStop(.55,'#ffffff00');shine.addColorStop(1,'#02150f70');
   pen.fillStyle=shine;pen.fillRect(-13,-73,30,55);
   pen.fillStyle='#030808';pen.beginPath();pen.roundRect(-3,-71,9,2,1);pen.fill()
 });
 return [x+scale*(1.4*cos(angle)+47*sin(angle)),y+scale*(1.4*sin(angle)-47*cos(angle)),29*scale,54*scale]
}
function walk(t,opacity=1,slip=0){
 const [x,y,w,h]=from;
 const standing=ease(t,.015,.32),sit=1-standing,step=segment(t,.308,.797),forward=smooth(step),reach=ease(t,.735,1);
 const sway=sin(step*2*pi),stride=sway*sway,lean=sin(pi*standing);
 const stumble=ease(slip,.04,.82),rescue=ease(slip,.26,1);
 const endX=W()>=850?Math.min(x-W()*.06,W()*.68):W()*.47;
 const endH=Math.min(H()*.796,W()*(W()<681?1.12:1.28));
 const s=mix(h*.99,Math.min(endH*.82,h*1.17),standing)+forward*(endH-Math.min(endH*.82,h*1.17))+reach*H()*.033;
 const anchor=mix(x-w*.104,x-w*.04,standing),cx=mix(anchor,endX,forward)-sway*s*.018-reach*s*.027;
 const startY=y+h*.49,restY=Math.min(startY+H()*.038,H()*.95);
 const bottom=mix(mix(startY,restY,standing),Math.min(H()*.935,Math.max(restY+H()*.08,endH+H()*.16)),forward);
 const size=Math.max(10,Math.min(s,bottom-12)),k=size/490;
 foot.style.opacity=opacity*standing*(1-.35*stride);
 foot.style.transform='translate('+(cx-size*.23)+'px,'+(bottom-size*.022)+'px) scale('+size*.46+','+size*.049+')';
 actor.style.opacity=opacity;actor.dataset.pose='rig';
 actor.style.transform='translate3d('+(cx-200*k)+'px,'+(bottom-520*k)+'px,0) scale('+k+')';
 pen.resetTransform();pen.clearRect(0,0,actor.width,actor.height);pen.scale(resolution,resolution);pen.translate(200,30);
 const hipX=-9*sit-9*stumble+lean*5,hipY=245-20*sit+18*lean-6*stride+14*stumble+4*reach;
 const yaw=.012*lean+.035*sway+.025*sit-.083*stumble+.018*reach;
 const chestX=hipX+12*sit+20*lean+4*sway-11*stumble-6*reach;
 const shoulderY=hipY-122+9*lean+6*reach;
 const depth=(z)=>1050/(1050-z);
 // Alternate planted and lifted feet. The nearer knee advances toward the lens first.
 function leg(side){
  const first=side<0,lift=(first?Math.max(0,sway):Math.max(0,-sway))**2;
  const phase=-side*sin(pi*step)*sin(2*pi*step),z=82*phase+lift*48;
  const hip=[hipX+side*22,hipY+16];
  const heel=[mix(side*(35+13*stumble)+side*7*phase,first?8:77,sit),mix(455-28*lift+phase*6,first?448:356,sit)];
  const knee=[mix((heel[0]+hip[0])/2+side*(4*lift)+17*stumble+(first?-2:2),first?31:99,sit),mix(hipY+107-22*lift,first?265:232,sit)];
  const calf=depth(z),joint=depth(z+60*sit);
  boot(heel[0],heel[1],side,(first?-.09:.06)*lift+(first?-.42:.14)*sit,calf);
  link(knee,heel,18.7*joint,15.8*calf,chinos,false,true);
  link(hip,knee,25,19.5*joint,chinos,true);
 }
 layer(hipX,hipY,0,1,()=>fill('M-45 -13Q-53 23 -33 29L0 21L33 27Q50 19 46 -13Z',grad(-47,94,chinos)));
 leg(1);leg(-1);
 const L=[chestX-51,shoulderY+5],R=[chestX+51,shoulderY+6*lean-4*reach];
 const elbowL=[chestX-75+21*sit+7*sway-8*stumble,shoulderY+76-12*stumble+6*sit];
 const handL=[mix(chestX-73+10*sway+8*reach,1,sit)+74*rescue,shoulderY+134-19*sit-16*stride-65*rescue+7*sway];
 const elbowR=[chestX+74+7*sway-4*sit-9*reach+14*stumble,shoulderY+65-12*sit-22*reach+8*stumble];
 const handR=[mix(chestX+76+8*sway,79,sit)-18*reach+34*stumble,shoulderY+14-15*sit+6*sway+25*reach+28*stumble-16*rescue];
 const handScale=1+.8*reach+.07*sit;
 link(R,elbowR,18.5,16,knit,true);link(L,elbowL,19,16,knit,true);
 layer(chestX,shoulderY,yaw,1,()=>{
   const tilt=Math.atan2(chestX-hipX,121)-yaw;
   layer(0,0,tilt,1,()=>{
     cut('M690 112L729 94L774 91L818 111L800 157L801 246L706 246L710 165Z',688,91,134,157,756,126);
   });
   layer(-1, -22+3*lean+4*reach, .062*sit-.065*lean-.04*sway+.09*stumble,1,()=>{
     if(slip>.45)cut('M1160 523H1248V602L1229 632L1200 627L1167 593Z',1160,523,89,110,1207,627);
     else cut('M714 4H797V79L773 95L771 103L753 112L736 105L734 88L714 80Z',714,4,84,110,754,104)
   })
 });
 sleeve(L,elbowL,handL,1);
 layer(...handL,-1.22*sit-.24*sway-1.6*rescue,1+.11*stride,()=>{
   cut('M669 262L691 262L705 300L698 301L697 316L663 306Z',663,262,44,57,681,264)
 });
 link(elbowR,handR,16,12*handScale,knit,false);
 const tilt=.066*sway-.025*sit+.12*stumble;
 const grip=handset(handR,handScale,tilt,slip>.42);
 return [cx+grip[0]*k,bottom+(grip[1]-490)*k,grip[2]*k,grip[3]*k]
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
 smart.className='smart';profile.style.transform='';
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
 state='profile';profile.style.transform='';show.className='ready';smart.style.opacity=profile.style.opacity=1;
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
 animate(4640,p=>{
    const t=p*4640,a=segment(t,150,3280),z=segment(t,3230,4640),q=ease(t,45,295);
    portrait.style.opacity=1-ease(q,.12,.9);
    stack.style.opacity=q;
    const dest=walk(a,q*(1-ease(z,.29,.585)));
    veil.style.opacity=ease(z,.12,.91);
    smart.style.opacity=ease(z,0,.115);
    if(z>0)offer(dest,z);
    profile.style.opacity=1;profile.style.transform='translateY('+((1-ease(z,.52,.985))*110)+'%)'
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
 let release;
 animate(3020,p=>{
   const t=p*3020,back=segment(t,1070,2330),z=segment(t,0,1150),slip=segment(t,2330,3020);
   profile.style.transform='translateY('+(110*ease(t,0,520))+'%)';veil.style.opacity=1-ease(t,40,1070);
   const grip=walk(1-.68*(back+.38*(smooth(back)-back)),ease(z,.415,.71),slip);
   if(!slip){
     if(z<1)offer(grip,1-z);else actor.style.translate="";
     smart.style.opacity=1-ease(t,982,1130);
     return
   }
   const u=segment(slip,.42,1);
   if(!u)release=grip;
   const [px,py,pw,ph]=release||grip;
   smart.style.opacity=ease(slip,.35,.42);
   const drop=[px+pw*1.72*u,py+ph*(2.45*u*u-.4*u),pw,ph];
   place(...drop,27*u);
   if(p===1)release=drop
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
const volume=$('.volume'),binding=$('.binding');
let entry;
function endEntrance(){
  entry?.cancel();entry=null;
  volume.style.visibility='';
  reader.classList.remove('opening');
}
function bringCover(){
  const start=volume.getBoundingClientRect();
  const view=getComputedStyle(volume),rotation=view.transform,shadow=view.boxShadow;
  const w=volume.offsetWidth,h=volume.offsetHeight;
  const move=!reduced.matches&&leaf.animate;
  page.src=sheet(1);
  if(move)reader.classList.add('opening');
  reader.showModal();
  if(!move)return;
  const target=binding.getBoundingClientRect();
  const matrix=new DOMMatrix(rotation==='none'?undefined:rotation);
  const corners=[[-1,-1],[-1,1],[1,-1],[1,1]].map(([x,y])=>matrix.transformPoint({x:x*w/2,y:y*h/2}));
  const dx=start.left-Math.min(...corners.map(p=>p.x/p.w))-target.left-target.width/2;
  const dy=start.top-Math.min(...corners.map(p=>p.y/p.w))-target.top-target.height/2;
  const offset='translate3d('+dx+'px,'+dy+'px,0) ',scale='scale('+w/target.width+','+h/target.height+')';
  volume.style.visibility='hidden';
  entry=binding.animate([
    {transform:offset+(rotation==='none'?'':rotation)+scale,boxShadow:shadow},
    {transform:'translate3d(0,0,0) rotateY(0deg) scale(1)',boxShadow:getComputedStyle(binding).boxShadow,offset:.87},
    {transform:'none'}
  ],{duration:1640,easing:'cubic-bezier(.36,.03,.24,1)'});
  return entry.finished.catch(()=>{});
}
function display(index,open=false){
  if(index<0||index>=pages.length)return;
  if(!open)endEntrance();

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
  const arrival=open?bringCover():null;
  if(reduced.matches||!leaf.animate){page.src=src;return}
  const source=backwards?src:old,under=backwards?old:src;
  leaf.hidden=true;

  if(open)page.src=source;
  let rafId;
  flip={cancel(){cancelAnimationFrame(rafId);leaf.hidden=true}};
  const finish=()=>{if(serial===token){endEntrance();page.src=src;leaf.hidden=true;flip=null}};
  Promise.all([preparePaper(source),preparePaper(under),arrival]).then(([image,back])=>{
    if(!image||!back){finish();return}
    if(serial!==token||!reader.open)return;
    page.src=under;
    if(open){
      // A stiff, two-sided cover hinged at the left edge, followed by flexible paper leaves.
      const lid=document.createElement('div'),shade=document.createElement('div');
      lid.className='hardcover';shade.className='spineShade';
      const glint=lid.appendChild(document.createElement('i'));
      binding.append(shade,lid);
      const opts={duration:2740,easing:'cubic-bezier(.39,.03,.35,1)',fill:'both'};
      const motion=lid.animate([{transform:'rotateY(0deg)'},{transform:'rotateY(-159deg)',offset:.88},{transform:'rotateY(-178deg)'}],opts);
      const fade=lid.animate([{opacity:1,offset:.77},{opacity:0}],opts);
      const light=glint.animate([{opacity:0},{opacity:1,offset:.28},{opacity:0,offset:.53},{opacity:0}],opts);
      const shadow=shade.animate([{transform:'scaleX(1)',opacity:.5},{transform:'scaleX(.68)',opacity:1,offset:.45},{transform:'scaleX(.07)',opacity:0}],opts);
      const clearCover=()=>{for(const a of [motion,fade,light,shadow])a.cancel();lid.remove();shade.remove()};
      flip.cancel=clearCover;
      motion.finished.then(()=>{clearCover();finish()},()=>{});
      return
    }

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
        const size=unit+Math.min(2.3,1.3*unit/Math.abs(dx));
        if(dx>0){
          c.drawImage(front,j*front.width/pieces,0,front.width/pieces,front.height,0,0,size,height);
          c.fillStyle='rgba(35,21,11,'+(.24*(1-Math.cos(B.angle)))+')';
          c.fillRect(0,0,size,height);
        }else{
          const light= Math.round(220+26*Math.sin(j/pieces*3.1)-16*lift);
          c.fillStyle='rgb('+light+','+(light-1)+','+(light-7)+')';
          c.fillRect(0,0,size,height);
          c.globalAlpha*=.036;c.drawImage(front,j*front.width/pieces,0,front.width/pieces,front.height,0,0,size,height)
        }
        c.restore()
      }
      c.globalAlpha=1;
    }
    const start=performance.now(),duration=1480;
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
reader.onclose=()=>{endEntrance();settle();enlarge(false)};
$('.volume').onclick=$('.browse').onclick=()=>{
  if(reader.open)return;
  display(0,true);
  pages.slice(1).forEach(([n])=>preparePaper(sheet(n)));
};
all('.chapters button').forEach((el,i)=>el.onclick=()=>{if(current!==i)display(i)});
prev.onclick=()=>display(current-1);
next.onclick=()=>display(current+1);
zoom.onclick=()=>{endEntrance();settle();enlarge(!paper.classList.contains('zoom'))};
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
