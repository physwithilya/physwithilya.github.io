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
      if(scrollY>innerHeight||document.body.classList.contains('performing'))return;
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
const player=$('#player'),video=$('#player video'),reader=$('#reader'),page=$('#page'),paper=$('.paper'),zoom=$('#zoom');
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
// A regular cube in parallel projection. Adjacent faces share one edge.
const corners=Array.from({length:8},(_,n)=>[n&1?1:-1,n&2?1:-1,n&4?1:-1]);
const faces=[[0,1,3,2],[4,6,7,5],[0,2,6,4],[1,5,7,3],[0,4,5,1],[2,3,7,6]];
function cubePath(attr){
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');
 for(const [key,value] of Object.entries(attr))path.setAttribute(key,value);
 return solid.appendChild(path)
}
const panes=faces.map(()=>cubePath({stroke:'none',fill:'#28a47d'}));
const behind=cubePath({'stroke-dasharray':'3 5','stroke-width':'1.55',opacity:'.54',fill:'none'});
const rim=cubePath({'stroke-width':'2.05',fill:'none'});
const edges=[];
for(let i=0;i<8;i++)for(const bit of [1,2,4]){
 if(i&bit)continue;
 const j=i|bit;
 edges.push([i,j,faces.flatMap((f,k)=>f.includes(i)&&f.includes(j)?[k]:[])])
}
function drawCube(t){
 // Rock about the isometric view. Keep the verticals upright throughout.
 const yaw=Math.PI/4+.237*Math.sin(t*.52),pitch=Math.atan(1/Math.sqrt(2))+.067*Math.sin(t*.38);
 const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const points=corners.map(([x,y,z])=>{
  const u=x*cy-z*sy,w=x*sy+z*cy;
  return [(u*34).toFixed(2)+','+((y*cp-w*sp)*34).toFixed(2),w*cp+y*sp]
 });
 const shown=faces.map((f,i)=>{
  const depth=f.reduce((d,j)=>d+points[j][1],0)/4;
  panes[i].setAttribute('d',depth>0?'M'+f.map(j=>points[j][0]).join('L')+'Z':'');
  panes[i].setAttribute('fill-opacity',(.05+Math.max(0,depth)*[.11,.11,.21,.21,.04,.04][i]).toFixed(3));
  return depth>0
 });
 let front='',back='';
 for(const [i,j,[a,b]] of edges){
  const line='M'+points[i][0]+'L'+points[j][0];
  if(shown[a]||shown[b])front+=line;else back+=line
 }
 rim.setAttribute('d',front);behind.setAttribute('d',back)
}
let motionID,visible=true,lastTick=-100;
function diagram(ms){
 if(!visible||document.hidden||document.querySelector('dialog[open]'))return;
 if(ms-lastTick>=32||reduced.matches){
 lastTick=ms;
 const t=ms/1000;
 drawCube(t);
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
reduced.addEventListener?.('change',runDiagrams);document.addEventListener('visibilitychange',runDiagrams);
const backgroundWatch=new MutationObserver(runDiagrams);
all('dialog').forEach(el=>backgroundWatch.observe(el,{attributes:true,attributeFilter:['open']}));runDiagrams();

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

// Frame-by-frame introduction. The homepage, profile and physics film share one click path.
const show=$('#show'),persona=$('.persona'),actor=$('.actor'),smart=$('.smart'),veil=$('.veil'),
 foot=$('.foot'),leftFoot=foot.firstElementChild,rightFoot=foot.lastElementChild,profile=$('.profile'),target=$('.film.phone'),device=$('.device'),
 portrait=$('.portrait'),still=$('.original'),stack=$('.stack');
const W=()=>show.clientWidth,H=()=>show.clientHeight,clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t,
 smooth=t=>t*t*(3-2*t),curve=t=>t<.5?4*t*t*t:1-4*(1-t)**3;
const segment=(t,a,b)=>clamp((t-a)/(b-a)),ease=(t,a,b)=>smooth(segment(t,a,b));
let raf,state='idle',home,run=0,sceneReady=false;
function blend(a,b,t){return a.map((v,i)=>mix(v,b[i],t))}
function animate(ms,fn,done){
  cancelAnimationFrame(raf);
  let start,elapsed=0;
  function frame(now){
    if(start!=null)elapsed+=Math.min(now-start,55);
    start=now;const t=clamp(elapsed/ms);
    fn(t);
    if(t<1)raf=requestAnimationFrame(frame);else done()
  }
  raf=requestAnimationFrame(frame)
}
function place(x,y,w,h,angle=0,tilt=0){
  const sw=smart.offsetWidth,sh=smart.offsetHeight;
  smart.style.transform='translate3d('+(x-sw/2)+'px,'+(y-sh/2)+'px,0) perspective(1200px) rotateZ('+angle+'deg) rotateY('+tilt+'deg) scale('+w/sw+','+h/sh+')';
}
function zoomPos(){return [W()/2,H()/2,smart.offsetWidth,smart.offsetHeight]}
function scrollAt(y){window.scrollTo({top:y,behavior:'instant'})}

// Sprite registration: crop, optical centre, crown, sole, then screen centre, width, height, rotation.
// The cells in the drawings have different margins. The coordinates refer to the unscaled originals.
const frames={
 sit:[
  [135,12,234,497,95.5,3,494,176,93.5,39,69,0],
  [647,12,231,497,95.5,3,494,176,93,39,70,0],
  [1159,12,230,497,95.5,3,494,176,93,39,70,0],
  [135,524,234,496,96,3,493,176,93.5,39,69,0],
  [647,524,239,496,95,3,493,176,93,39,70,0],
  [1159,524,242,496,95,3,493,176,93.5,39,69,0]
 ],
 rise:[
  [127,13,177,325,75.5,3,322,129.5,70.5,26,45,0],
  [463,15,183,323,93,3,320,145.5,72.5,26,45,0],
  [826,18,193,320,104.5,3,317,166,75,27,48,0],
  [1211,18,193,320,96.5,3,317,166,74.5,27,47,0],
  [101,351,189,318,88,3,315,162.5,77,26,46,0],
  [463,350,192,319,83,3,316,165.5,73,26,46,0],
  [824,346,193,323,84,3,320,167,73,27,46,0],
  [1216,339,182,330,72.5,2,327,156,69.5,27,47,0],
  [109,681,172,341,78,3,338,146.5,72,26,44,0],
  [474,680,163,342,81.5,3,339,137,70,25,44,0],
  [845,675,151,347,77,3,344,126.5,71.5,26,43,0],
  [1226,673,141,349,70.5,3,346,116,70,25,42,0]
 ],
 stride:[
  [137,9,120,325,58,3,322,99,60,21,36,0],
  [519,9,122,325,60,3,322,101,59.5,21,35,0],
  [903,9,122,325,60,3,322,101,59.5,21,35,0],
  [1287,9,122,325,60.5,3,322,101,59.5,21,35,0],
  [136,350,121,323,59,3,320,100,58.5,21,35,0],
  [518,350,122,325,61,3,322,102,58.5,21,35,0],
  [901,350,124,325,63,3,322,103,59.5,21,35,0],
  [1281,350,128,325,67,3,322,107.5,59.5,22,35,0],
  [126,691,131,324,70,3,321,110,60.5,21,35,0],
  [520,691,121,323,60,3,320,100,60.5,21,35,0],
  [903,691,122,324,61,3,321,101.5,60.5,22,35,0],
  [1289,691,120,324,59,3,321,99.5,60.5,22,35,0]
 ],
 present:[
  [132,6,121,328,60.75,3,325,102,59.5,19,33,0],
  [514,7,123,327,62.5,3,324,103,67,21,36,0],
  [896,8,128,326,64,3,323,105,71.5,23,41,0],
  [1276,8,134,326,68.25,3,323,110,79.5,25,45,0],
  [124,349,136,326,69.25,3,323,110,80,27,48,0],
  [507,349,142,326,70,3,323,111.5,83.5,32,57,0],
  [889,349,146,326,72.25,3,323,113.5,85.5,34,61,0],
  [1272,350,148,325,73.25,3,322,115,85,35,64,0],
  [121,691,150,325,72.5,3,322,113.5,88.5,38,69,0],
  [504,691,153,325,73.5,3,322,111.5,87,44,80,0],
  [887,691,161,325,74.5,3,322,113.5,87,50,92,0],
  [1269,691,177,325,77.5,3,322,117.5,88,62,114,0]
 ],
 catch:[
  [132,10,127,324,63.25,3,321,105,66.5,23,39,0],
  [513,13,130,321,65.5,3,318,108,74,23,40,0],
  [891,14,137,320,71,3,317,113.5,79,24,40,0],
  [1266,14,147,320,80.25,3,317,124,87,25,42,-1],
  [114,354,148,320,80.75,3,317,124,87,25,42,-2],
  [497,354,151,321,81.5,3,318,125.75,95,25,44,-3.5],
  [880,354,154,321,82.5,3,318,127,109,25,44,-5.7],
  [1264,356,156,319,82.75,3,316,129.5,124.5,25,43,9],
  [114,697,163,319,80.75,3,316],
  [501,699,162,317,77.75,3,314],
  [885,702,165,314,77.75,3,311],
  [1273,705,162,311,73.75,3,308]
 ]
};
const ctx=actor.getContext('2d',{alpha:true});
const sheets=new Map(),bookArt=$('.volume img');
let lastDrawing,layout,backdrop;
function prepare(name){
 if(!sheets.has(name)){
  const img=new Image();
  img.decoding='async';img.src='assets/ilya-'+name+'.webp';
  const p=img.decode().then(()=>img,()=>{sheets.delete(name);return null});
  sheets.set(name,{img,p})
 }
 return sheets.get(name).p
}
function prime(){
 if(!reduced.matches)for(const name of Object.keys(frames))prepare(name)
}
if(!navigator.connection?.saveData&&!reduced.matches){
 if(document.readyState==='complete')prime();
 else window.addEventListener('load',prime,{once:true})
}
persona.addEventListener('pointerenter',prime);
persona.addEventListener('focus',prime);
const readyIn=(p,ms)=>new Promise(resolve=>{
 const timer=setTimeout(()=>resolve(false),ms);
 p.then(x=>{clearTimeout(timer);resolve(x)},()=>{clearTimeout(timer);resolve(false)})
});

// The handset is part of each drawing. The artwork sits inside its glass and leaves a rim for the fingers.
function jacket(px,py,w,h,deg){
 ctx.save();
 ctx.translate(px,py);ctx.rotate(deg*Math.PI/180);
 const a=Math.min(w*.86,h*.46),b=h*.918;
 ctx.beginPath();
 if(ctx.roundRect)ctx.roundRect(-a/2,-b/2,a,b,a*.127);else ctx.rect(-a/2,-b/2,a,b);
 ctx.clip();
 ctx.fillStyle='#061d17';ctx.fillRect(-a,-b,a*2,b*2);
 if(bookArt.naturalWidth){
  const high=a*bookArt.naturalHeight/bookArt.naturalWidth;
  ctx.drawImage(bookArt,-a/2,-high/2,a,high)
 }
 const shade=ctx.createLinearGradient(-a*.57,-b*.28,a*.54,b*.39);
 shade.addColorStop(0,'#defafa31');shade.addColorStop(.4,'#bafff407');
 shade.addColorStop(.43,'#efffff16');shade.addColorStop(.61,'#defafa00');shade.addColorStop(1,'#001d1a42');
 ctx.fillStyle=shade;ctx.fillRect(-a,-b,a*2,b*2);
 ctx.fillStyle='#030907';ctx.beginPath();
 if(ctx.roundRect)ctx.roundRect(-a*.14,-b*.48,a*.28,a*.075,a*.04);else ctx.rect(-a*.14,-b*.48,a*.28,a*.075);
 ctx.fill();
 ctx.fillStyle='#d2e8e4';ctx.fillRect(-a*.13,b*.463,a*.26,b*.009);
 ctx.restore()
}
// One exposure at a time. No animated body meshes and no blending of limbs between drawings.
function draw(name,n){
 const key=name+n;
 const [x,y,w,h,axis,top,sole,u,v,a,b,angle]=frames[name][n];
 const scale=536/(sole-top);
 if(lastDrawing!==key){
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,actor.width,actor.height);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  ctx.setTransform(scale*2,0,0,scale*2,444-axis*scale*2,1136-sole*scale*2);
  ctx.drawImage(sheets.get(name).img,x,y,w,h,0,0,w,h);
  if(a)jacket(u,v,a,b,angle);
  lastDrawing=key;actor.dataset.frame=key
 }
 return a?[(u-axis)*scale,(v-sole)*scale,a*scale,b*scale,angle]:null
}
function measure(){
 const r=portrait.getBoundingClientRect(),width=W(),height=H();
 const narrow=width<681,top=Math.max(16,Math.min(height*.14,$('header').getBoundingClientRect().bottom+4));
 const base=r.bottom-r.height*.012;
 const seated=r.height*.984,origin=r.left+r.width*.383;
 const limit=Math.min(height-top-28,width*1.14);
 const stand=Math.min(limit*.87,seated*1.23);
 const full=Math.min(limit*.973,seated*1.52);
 const planted=Math.min(height-26,Math.max(stand+top,base+seated*.04));
 const floor=Math.min(height-18,Math.max(top+full+5,planted+.055*height));
 const targetX=narrow?width*.5:Math.min(width*.675,origin);
 const start=Math.min(width-stand*.28,Math.max(stand*.23,origin+seated*.096));
 layout={r,seated,base,origin,stand,full,planted,floor,start,targetX,width,height};
 backdrop=zoomPos()
}
function shadow(el,x,y,s,opacity){
 el.style.transform='translate3d('+(x-82*s)+'px,'+(y-22*s)+'px,0) scale('+s+')';
 el.style.opacity=opacity
}
// Continuous movement of the camera and shadows, independently timed drawings for the action.
function expose(name,n,cx,y,h,on=1,step=0){
 const k=h/536,p=draw(name,n);
 const box=[cx-222*k,y-568*k,k];
 actor.style.transform='translate3d('+box[0]+'px,'+box[1]+'px,0) scale('+k+')';
 actor.style.opacity=on;
 const stride=Math.sin(2*Math.PI*step),spread=h*(.093-.034*stride*stride);
 shadow(leftFoot,cx-spread,y,k*.66,on*(1-.74*Math.max(0,-stride)));
 shadow(rightFoot,cx+spread,y,k*.66,on*(1-.74*Math.max(0,stride)));
 if(!p)return null;
 return {hand:[cx+p[0]*k,y+p[1]*k,p[2]*k,p[3]*k],angle:p[4],box}
}
function switchToArt(){
 still.style.opacity=0;
 stack.style.opacity=1;
 actor.style.opacity=1;foot.style.opacity=1
}
function approach(ms){
 const {origin,seated,base,planted,floor,stand,full,start,targetX}=layout;
 const rise=ease(ms,566,1350),turn=ease(ms,310,795),walk=segment(ms,1320,2260),
       stride=smooth(walk),roll=Math.sin(2*Math.PI*walk),reach=ease(ms,2220,3020);
 const lean=ease(ms,365,780)*(1-ease(ms,815,1340));
 const cx=mix(mix(origin,start,turn),targetX,stride)+seated*.075*lean
           -stand*.018*roll+full*.012*reach;
 const h=mix(mix(seated,stand,rise),full,stride)-seated*.035*lean+full*.019*reach;
 const floorY=mix(mix(base,planted,rise),floor,stride)-stand*.011*roll*roll;
 veil.style.opacity=.66*ease(ms,100,1840);
 foot.style.opacity=ease(ms,715,1320);
 // At 11–15 drawings per second the hands and feet remain legible on smaller screens.
 if(ms<374)return expose('sit',Math.min(5,Math.floor(ms/62)),cx,floorY,h);
 if(ms<1320)return expose('rise',Math.floor(12*(ms-374)/946),cx,floorY,h);
 if(ms<2260)return expose('stride',Math.min(11,Math.floor(12*walk)),cx,floorY,h,1,walk);
 return expose('present',Math.min(11,Math.floor((ms-2260)/70)),cx,floorY,h)
}
function handoff(grasp,z){
 const {hand,box:[x,y,k]}=grasp;
 const g=blend(hand,backdrop,smooth(z));
 if(backdrop[3]/backdrop[2]<1.5)g[2]=mix(g[3]/1.94,backdrop[2],ease(z,.4,1));
 const grow=1+.56*ease(z,0,.72);
 const alpha=1-ease(z,.17,.59);
 actor.style.transform='translate3d('+(g[0]+(x-hand[0])*grow)+'px,'+(g[1]+(y-hand[1])*grow)+'px,0) scale('+k*grow+')';
 actor.style.opacity=alpha;foot.style.opacity=alpha;
 smart.style.opacity=ease(z,.008,.088);
 veil.style.opacity=.66+.34*ease(z,.1,.79);
 place(...g);
 const p=ease(z,.42,.975);
 profile.style.opacity=ease(z,.42,.65);
 profile.style.transform='translateY('+100*(1-p)**2+'%)'
}
function reset(){
 ++run;cancelAnimationFrame(raf);
 state='idle';show.className='';document.body.classList.remove('crash','performing');
 smart.className='smart';profile.style.transform='';
 for(const el of [veil,actor,foot,smart,profile]){el.style.opacity=0;el.style.translate=''}
 still.style.opacity=stack.style.opacity='';lastDrawing=null;delete actor.dataset.frame;
 show.querySelectorAll('.shard').forEach(el=>el.remove());
 runDiagrams()
}
function leave(){
 const finished=state==='done';show.close();reset();
 (finished?target:persona).focus({preventScroll:true})
}
function ready(){
 state='profile';profile.style.transform='';show.className='ready';smart.style.opacity=profile.style.opacity=1;
 actor.style.opacity=foot.style.opacity=0;veil.style.opacity=1;
 place(...zoomPos());smart.focus({preventScroll:true})
}
function cutToFilm(){
 state='done';leave();
 target.scrollIntoView({block:'center',behavior:'instant'})
}
persona.onclick=async()=>{
 if(state!=='idle')return;
 reset();target.classList.remove('broken');state='entrance';
 document.body.classList.add('performing');cancelAnimationFrame(motionID);
 show.showModal();home=scrollY;measure();sceneReady=false;
 if(reduced.matches){ready();return}
 const id=run;
 prime();
 const loaded=await readyIn(Promise.all(['sit','rise','stride','present'].map(prepare)),3500);
 if(id!==run)return;
 if(!loaded||!loaded.every(Boolean)||!ctx){ready();return}
 measure();sceneReady=true;
 let grasp=approach(0);
 switchToArt();
 animate(3510,t=>{grasp=approach(t*3080)},()=>{
   state='offer';animate(1200,t=>handoff(grasp,t),ready)
 })
};
show.oncancel=e=>{e.preventDefault();leave()};
show.querySelector('.close').onclick=e=>{e.stopPropagation();leave()};
show.onclick=()=>{if(state==='profile')depart()};
async function depart(){
 state='return';show.className='moving';$('.videos .wrap').classList.remove('away');
 if(reduced.matches||!sceneReady){cutToFilm();return}
 const id=run,loaded=await readyIn(prepare('catch'),1600);
 if(id!==run)return;
 if(!loaded){cutToFilm();return}
 measure();
 const grasp=approach(3080);
 handoff(grasp,1);
 animate(980,t=>handoff(grasp,1-t),()=>{
   state='retreat';smart.style.opacity=profile.style.opacity=0;
   let dropped;
   animate(2110,t=>{
    const ms=t*1850,{targetX,full,floor,start,planted,stand}=layout;
    const back=segment(ms,560,1340),s=smooth(back);
    const bob=Math.sin(back*2*Math.PI);
    const cx=mix(targetX,start,s)+full*.012*(1-ease(ms,0,590))+stand*.018*bob;
    const h=mix(full,stand,s)+full*.019*(1-ease(ms,0,590));
    const base=mix(floor,planted,s)-stand*.01*bob*bob;
    if(ms<560)expose('present',11-Math.floor(ms*12/560),cx,base,h);
    else if(ms<1340)expose('stride',11-Math.floor(12*back),cx,base,h,1,1-back);
    else{
     const p=segment(ms,1340,1850);
     dropped=expose('catch',Math.min(7,Math.floor(8*p)),cx+stand*p*.012,base,h*(1-.022*p))
    }
   },()=>fall(dropped))
 })
}
window.addEventListener('resize',()=>{
 if(!show.open||state==='fall'||state==='impact')return;
 measure();if(state==='profile')place(...backdrop)
});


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

function fall({hand,angle}){
 state='fall';document.body.classList.add('crash');smart.classList.add('falling');
 const box=target.getBoundingClientRect();
 const to=Math.max(0,Math.min(document.documentElement.scrollHeight-H(),home+box.top+box.height/2-H()*.57));
 const w=device.offsetWidth,h=device.offsetHeight;
 const [px,py]=hand,{start,stand,planted}=layout;
 smart.style.opacity=1;
 let end;
 animate(1190,t=>{
    const progress=ease(t,.195,.945);
    scrollAt(mix(home,to,progress));
    const r=device.getBoundingClientRect();
    end=[r.x+r.width/2,r.y+r.height/2-(to-scrollY),w,h];
    const catchUp=ease(t,0,.395);
    expose('catch',8+Math.min(3,Math.floor(t*13)),start+stand*(.012+.023*catchUp),planted,stand*(.978-.047*catchUp));
    actor.style.translate=foot.style.translate='0 '+(home-scrollY)+'px';
    veil.style.opacity=.66*(1-ease(t,0,.5));
    const turn=t*t*(2-t),reach=t*(1-t),magnify=ease(t,.14,.95);
    const spin=angle+52*t+(381-angle-52)*turn;
    const d=mix(hand[2],w,magnify),e=mix(hand[3],h,magnify);
    const edge=(Math.abs(Math.cos(spin*Math.PI/180))*d+Math.abs(Math.sin(spin*Math.PI/180))*e)*.5;
    const x=mix(px,end[0],turn)+stand*.148*reach;
    const y=mix(py,end[1],t*t)+stand*.41*reach+H()*.10*Math.sin(t*Math.PI)**2*(1-t);
    place(Math.max(edge+4,Math.min(x,W()-edge-4)),y,d,e,spin,Math.sin(t*6.28)*29)
 },()=>impact(end))
}


// A continuous family of harmonic curves, with a moving point on the principal curve.
function installWave(){
 const hero=$('.hero'),canvas=$('.harmonics'),pen=canvas.getContext('2d');
 if(!pen)return;
 const tau=2*Math.PI;
 let w,h,ratio,runID=0,inView=true,clock=0,stamp=0,targetX=.32,targetY=.5,weight=0,x0=.32,y0=.5,energy=0;
 const allowed=()=>inView&&!document.hidden&&!document.querySelector('dialog[open]')&&!reduced.matches;
 function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight;ratio=Math.min(window.devicePixelRatio||1,2);
  if(!w||!h)return;
  canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
  pen.setTransform(ratio,0,0,ratio,0,0);
  paint()
 }
 function paint(){
  const phone=w<681;
  const time=reduced.matches?1.7:clock,offset=.17*Math.sin(time*.4);
  const a=h*(phone?.124:.29);
  const v=h*(phone?.278:.5);
  const tilt=(.5-y0)*energy;
  const center=phone?.54:.38;
  const pulse=1+.09*Math.sin(.63*time);
  const f=(u,j)=>{
   const d=(u-x0)*(phone?3.5:5);
   const shift=energy/(1+d*d);
   const phase=(u-center)*(phone?5.4:7.5)+time*.32-j*.57-.52+offset;
   return v+a*(Math.sin(phase)*(pulse+j*.26+shift*.16)+j*.16+Math.cos(phase*1.72+.35*time)*.23-tilt*shift*1.4);
  };
  pen.clearRect(0,0,w,h);
  const fade=pen.createLinearGradient(0,0,w,0);
  fade.addColorStop(0,'rgba(9,126,91,.35)');
  fade.addColorStop(.14,'rgba(12,134,95,.15)');
  fade.addColorStop(.31,'rgba(3,128,98,.1)');
  fade.addColorStop(.46,'rgba(13,127,99,.29)');
  fade.addColorStop(.66,'rgba(17,135,97,.11)');
  fade.addColorStop(.83,'rgba(21,143,103,.10)');
  fade.addColorStop(1,'rgba(21,143,103,.27)');
  pen.strokeStyle=fade;
  const steps=Math.max(80,Math.ceil(w/8));
  for(let i=0;i<16;i++){
   const j=i/15;
   pen.lineWidth=i===0?1.55:.88;
   pen.globalAlpha=i===0?.97:.72-j*.4;
   pen.beginPath();
   for(let p=0;p<=steps;p++){
    let u=p/steps;
    pen.lineTo(u*w,f(u,j))
   }
   pen.stroke()
  }
  pen.globalAlpha=1;
  const u=(.078+time*.044)%1,s=Math.min(1,Math.min(u,1-u)*30);
  const px=u*w,py=f(u,0);
  const trail=pen.createLinearGradient(px-w*.132,0,px,0);
  trail.addColorStop(0,'rgba(0,117,78,0)');trail.addColorStop(1,'rgba(0,117,78,.58)');
  pen.strokeStyle=trail;pen.lineWidth=1.5;pen.beginPath();
  for(let j=25;j>=0;j--){const a=u-j*.00533;pen.lineTo(a*w,f(a,0))}
  pen.stroke();
  for(let k=2;k>0;k--){
   pen.fillStyle=k===1?'#098262':'rgba(24,152,115,.14)';
   pen.beginPath();pen.arc(px,py,(k===1?3.8:9)*s,0,tau);pen.fill()
  }
 }
 function update(ms){
  if(!stamp||ms-stamp>30){
   const dt=stamp?Math.min(ms-stamp,72)/1000:0;
   clock+=dt;stamp=ms;
   const mix=1-Math.exp(-4.3*dt);
   x0+=(targetX-x0)*mix;y0+=(targetY-y0)*mix;energy+=(weight-energy)*mix;
   paint()
  }
  runID=requestAnimationFrame(update)
 }
 function play(){
  cancelAnimationFrame(runID);stamp=0;
  if(allowed())runID=requestAnimationFrame(update);
  else if(reduced.matches){energy=0;paint()}
 }
 hero.addEventListener('pointermove',e=>{
  if(reduced.matches||e.pointerType==='touch')return;
  const b=canvas.getBoundingClientRect();
  targetX=(e.clientX-b.left)/w;targetY=(e.clientY-b.top)/h;weight=1
 },{passive:true});
 hero.addEventListener('pointerleave',()=>weight=0);
 hero.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'){
   const b=canvas.getBoundingClientRect();
   targetX=(e.clientX-b.left)/w;targetY=(e.clientY-b.top)/h;weight=1;
   setTimeout(()=>weight=0,640)
  }
 },{passive:true});
 if('ResizeObserver'in window)new ResizeObserver(resize).observe(canvas);
 else window.addEventListener('resize',resize);
 if('IntersectionObserver'in window)new IntersectionObserver(items=>{inView=items[0].isIntersecting;play()}).observe(hero);
 const pause=new MutationObserver(play);
 all('dialog').forEach(el=>pause.observe(el,{attributes:true,attributeFilter:['open']}));
 document.addEventListener('visibilitychange',play);reduced.addEventListener?.('change',play);
 resize();play()
}
installWave();

// The letters settle along the same wave, then stay still while the reader looks around.
const word=$('.math-word');
if(!reduced.matches&&word.animate){
 const glyphs=Array.from(word.textContent,(ch,k)=>{
  const span=document.createElement('span');
  span.textContent=ch;return span
 });
 word.replaceChildren(...glyphs);
 function typeWave(entrance){
  if(reduced.matches)return;
  glyphs.forEach((g,k)=>{
   const v=Math.sin(k*.67);
   const steps=entrance?[
    {opacity:.05,transform:'translateY(' + (.42-v*.16) + 'em) rotate('+(-6+v*5)+'deg)'},
    {opacity:1,transform:'translateY(-.035em) rotate(0deg)',offset:.74},
    {opacity:1,transform:'none'}
   ]:[{transform:'none'},{transform:'translateY(-.075em)',color:'#078360',offset:.46},{transform:'none'}];
   g.animate(steps,{duration:entrance?864:660,delay:k*(entrance?39:45),easing:'cubic-bezier(.27,.64,.34,1)',fill:'backwards'})
  })
 }
 typeWave(true);
 word.addEventListener('pointerenter',e=>{
  if(e.pointerType==='mouse'&&!word.getAnimations({subtree:true}).length)typeWave(false)
 })
}

// All prices remain visible. A native radio group works with touch and arrow keys.
const rates=$('.rates'),choices=$('.options'),cursor=$('.cursor'),qty=$('.qty span'),money=$('.money'),digits=$('.digits');
const minus=$('.less'),plus=$('.more');
let count=1,displayed=digits.textContent.replace(/ /g,' ');
function chooseRate(){
 const active=choices.querySelector('input:checked').parentElement;
 cursor.style.height=active.offsetHeight+'px';
 cursor.style.transform='translateY('+active.offsetTop+'px)';
 choices.classList.add('positioned')
}
const five=$('.five'),wasPrice=five.querySelector('del'),offer=five.querySelector('.offer-copy');
const rubles=value=>String(value).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₽';
five.onclick=()=>{if(count!==5){count=5;calculate()}};
function offerFor(unit){
 const gross=unit*count;
 // One explicitly priced bundle, ordinary per-lesson rates for every other quantity.
 const selected=count===5;
 const discount=selected?Math.round(gross*7/100):0;
 const saving='Скидка 7% · −'+rubles(discount);
 const summary=selected?'5 занятий, скидка 7%, экономия '+rubles(discount)+', цена без скидки '+rubles(gross):'Выбрать 5 занятий со скидкой 7%';
 five.setAttribute('aria-label',summary);
 five.setAttribute('aria-disabled',String(selected));
 wasPrice.hidden=!selected;
 wasPrice.textContent=selected?rubles(gross):'';
 offer.textContent=selected?saving:'5 занятий со скидкой 7%';
 rates.classList.toggle('bundle',selected);
 if(selected&&!reduced.matches&&five.animate)five.animate([{opacity:.65,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'});
 return rubles(gross-discount)
}

function calculate(){
 const item=choices.querySelector('input:checked');
 const noun=count%100>=11&&count%100<=14?'занятий':count%10===1?'занятие':[2,3,4].includes(count%10)?'занятия':'занятий';
 const total=offerFor(Number(item.value));
 const old=displayed;
 qty.textContent=count+' '+noun;
 minus.disabled=count===1;
 plus.disabled=count===99;
 money.querySelector('.sr').textContent=item.nextElementSibling.textContent+', '+qty.textContent+(count===5?', скидка 7%':'')+', всего '+total;
 // Only compare with the target value. A quick second tap may catch two digits in the same slot.
 if(old===total&&digits.childElementCount)return;
 displayed=total;
 digits.replaceChildren(...Array.from(total,(c,i)=>{
  const span=document.createElement('span');
  const before=old.at(i-total.length);
  const now=document.createElement('span');now.textContent=c;span.append(now);
  if(c!==before&&/\d/.test(c)&&!reduced.matches&&span.animate){
    const was=document.createElement('span');
    was.textContent=/^[0-9]$/.test(before)?before:'';span.append(was);
    const opts={duration:390,delay:24*i,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'};
    now.animate([{transform:'translateY(108%)'},{transform:'none'}],opts);
    was.animate([{transform:'none'},{transform:'translateY(-108%)'}],opts).finished.then(()=>was.remove(),()=>was.remove())
  }
  return span
 }))
}
minus.onclick=()=>{count=Math.max(1,count-1);calculate()};
plus.onclick=()=>{count=Math.min(99,count+1);calculate()};
choices.onchange=()=>{chooseRate();calculate()};
chooseRate();calculate();
if('ResizeObserver'in window){
 const watch=new ResizeObserver(chooseRate);
 for(const label of choices.querySelectorAll('label'))watch.observe(label)
}else window.addEventListener('resize',chooseRate);
document.fonts.ready.then(chooseRate);
// Three independent small demonstrations. A closed panel never runs a timeline.
function setupExperiments(){
 const trial=$('#trial'),ray=$('#classroom'),beam=$('#notes');
 const motion=new Map();
 function stop(el){
  const task=motion.get(el);
  if(task){cancelAnimationFrame(task.id);motion.delete(el)}
 }
 function slide(el,ms,paint,finish=()=>{}){
  stop(el);
  if(reduced.matches||el.inert||document.hidden){paint(1);finish();return}
  const task={id:null,complete(){stop(el);paint(1);finish()}};
  motion.set(el,task);
  let start;
  function tick(now){
   if(start==null)start=now;
   const t=clamp((now-start)/ms);
   paint(t);
   if(t<1)task.id=requestAnimationFrame(tick);
   else{motion.delete(el);finish()}
  }
  task.id=requestAnimationFrame(tick)
 }
 function settle(){for(const task of [...motion.values()])task.complete()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)settle()});
 reduced.addEventListener?.('change',()=>{if(reduced.matches)settle()});
 const parts=trial.querySelectorAll('.pieces path'),pair=$('.pair'),single=$('.single');
 let progress=0,toSingle=false;
 function rearrange(u){
  progress=u;
  // First slide two triangles to the corners, then the third along the hypotenuse.
  // The fourth stays in place. All four are rigid, with the same area throughout.
  const a=ease(u,.08,.5),b=ease(u,.5,.91);
  parts[0].setAttribute('transform','translate('+(-54*a)+' 0)');
  parts[1].setAttribute('transform','translate(0 '+(72*a)+')');
  parts[2].setAttribute('transform','translate('+(72*b)+' '+(-54*b)+')');
  pair.setAttribute('opacity',1-ease(u,0,.17));
  single.setAttribute('opacity',ease(u,.83,1))
 }
 function shift(){
  const initial=progress;
  toSingle=!toSingle;
  const end=Number(toSingle);
  slide(trial,Math.max(470,1660*Math.abs(end-initial)),t=>rearrange(mix(initial,end,t)),()=>{
   $('.rearranged').textContent=toSingle?'Остался один квадрат. Его площадь равна 25.':'Остались два квадрата площадью 9 и 16. Вместе это 25.'
  })
 }
 $('.rebuild').onclick=shift;
 const angle=$('.angle'),inRay=$('.in-ray'),outRay=$('.out-ray');
 const set=(el,key,value)=>el.setAttribute(key,value);
 const optics=$('.optics .plot');
 function light(degrees){
  const q=degrees*Math.PI/180;
  const x=32*Math.sin(q),y=-32*Math.cos(q);
  set(inRay,'transform','rotate('+-degrees+')');
  set(outRay,'transform','rotate('+degrees+')');
  set($('.sector.in'),'d','M0 0V-32A32 32 0 0 0 '+-x+' '+y+'Z');
  set($('.sector.out'),'d','M0 0V-32A32 32 0 0 1 '+x+' '+y+'Z');
  for(const [sign,label] of [[-1,$('.alpha')],[1,$('.beta')]]){
   set(label,'x',sign*61*Math.sin(q/2));set(label,'y',5-61*Math.cos(q/2))
  }
  $('.degrees').textContent=degrees+'°';
  angle.value=degrees;
  set(angle,'aria-valuetext',degrees+'°. Угол отражения тоже '+degrees+'°')
 }
 const arm=$('.arm'),lever=$('.lever'),load=$('.left-load'),mass=$('.right-load');
 let tilt=0,position=3;
 function rocking(x,t){
  tilt=t;position=x;
  set(lever,'transform','translate(101 62) rotate('+t+')');
  set(load,'transform','translate(-34 0) rotate('+-t+')');
  set(mass,'transform','translate('+(17*x)+' 0) rotate('+-t+')')
 }
 function balance(n,immediate=false){
  const init=tilt,x=position,final=12*Math.tanh((n-4)*.85);
  arm.value=n;$('.distance').textContent=n+' м';
  $('.moments').textContent='2 · 2 '+(n<4?'>':n>4?'<':'=')+' 1 · '+n;
  set(arm,'aria-valuetext',n+' м');
  beam.classList.remove('balanced');
  const end=()=>{
   rocking(n,final);
   beam.classList.toggle('balanced',n===4);
   $('.result').textContent=n===4?'Равновесие. Моменты сил равны, по 4 Н·м.':n<4?'Левая сторона перевешивает.':'Правая сторона перевешивает.'
  };
  stop(beam);
  if(immediate){end();return}
  slide(beam,830,t=>{
   const offset=(1-t)**2*Math.cos(t*7.7);
   rocking(mix(x,n,ease(t,0,.38)),final+(init-final)*offset)
  },end)
 }
 function bindInput(input,panel,draw){
  input.oninput=()=>{stop(panel);draw(+input.value)};
  input.onpointerdown=()=>panel===beam?motion.get(panel)?.complete():stop(panel);
  input.onkeydown=()=>panel===beam?motion.get(panel)?.complete():stop(panel)
 }
 function direct(svg,panel,draw){
  let active;
  function move(e){
   if(active!==e.pointerId)return;
   const matrix=svg.getScreenCTM();
   if(matrix)draw(new DOMPoint(e.clientX,e.clientY).matrixTransform(matrix.inverse()))
  }
  svg.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   active=e.pointerId;svg.setPointerCapture(active);stop(panel);move(e)
  };
  svg.onpointermove=move;
  svg.onlostpointercapture=()=>{active=null}
 }
 light(+angle.value);balance(+arm.value,true);rearrange(0);
 bindInput(angle,ray,light);
 bindInput(arm,beam,n=>balance(n));
 direct(optics,ray,p=>light(Math.round(Math.min(70,Math.max(20,Math.atan2(Math.abs(p.x-95),Math.max(1,124-p.y))*180/Math.PI)))));
 direct($('.balance .plot'),beam,p=>{
  const n=Math.max(1,Math.min(5,Math.round((p.x-101)/(17*Math.cos(tilt*Math.PI/180)))));
  if(+arm.value!==n||Math.abs(n-position)>.01)balance(n)
 });
 function illustrate(panel){
  if(panel.inert||reduced.matches)return;
  if(panel===trial)shift();
  if(panel===ray){
   const initial=+angle.value;
   slide(ray,2050,t=>light(Math.round(initial+((initial>44?24:60)-initial)*Math.sin(Math.PI*t)**2)))
  }
  if(panel===beam){
   const n=+arm.value;
   if(n===4)return;
   const strength=tilt;
   slide(beam,1160,t=>rocking(n,strength*(1-Math.cos(t*10)*(1-t)**2)))
  }
 }
 const samples=[trial,ray,beam];
 const pending=new Set([trial]);
 if('IntersectionObserver' in window){
  const watcher=new IntersectionObserver(entries=>{
   for(const e of entries){
    const panel=e.target.closest('.topic-panel');
    if(e.intersectionRatio>=.48&&pending.delete(panel))illustrate(panel);
    if(!e.isIntersecting)motion.get(panel)?.complete()
   }
  },{threshold:.48});
  samples.forEach(panel=>watcher.observe(panel.querySelector('.experiment')))
 }
 for(const panel of samples)panel.addEventListener('pointerdown',()=>pending.delete(panel),{passive:true});
 all('.topic h3 button').forEach(button=>{
  const panel=document.getElementById(button.getAttribute('aria-controls'));
  function toggle(open){
   pending.delete(panel);
   motion.get(panel)?.complete();
   button.setAttribute('aria-expanded',String(open));
   panel.inert=!open;
   if(open){
    if(!reduced.matches&&button.animate){
     const path=button.querySelector('.pencil');
     path?.animate([{strokeDasharray:1,strokeDashoffset:1},{strokeDasharray:1,strokeDashoffset:0}],{duration:760,easing:'ease-out'})
    }
    illustrate(panel)
   }
  }
  button.onclick=()=>toggle(panel.inert)
 })
}
setupExperiments();
const pages=[[0,'Введение'],[867,'Теория'],[891,'Практика'],[910,'Разбор'],[920,'Памятка']];
const sheet=n=>n<2?'assets/oge-cover.webp':'assets/p'+n+'.webp';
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
function installJacket(){
 const solidBook=$('.hardback'),loop=$('.folio-mark');
 // Ruled curves on the back recall the infinity loop on the original cover.
 for(let n=0;n<43;n++){
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  let d='';const v=n/42;
  for(let i=0;i<=124;i++){
   const t=i*Math.PI/62;
   const x=150+(116-22*v)*Math.cos(t);
   const y=135+(36+22*v)*Math.sin(2*t)+23*(v-.5)*Math.cos(t);
   d+=(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)
  }
  path.setAttribute('d',d+'Z');path.setAttribute('stroke','#8fefc8');path.setAttribute('stroke-width','.82');
  path.setAttribute('opacity',(.29+.49*v).toFixed(2));loop.append(path)
 }
 const rest=-23,mod=a=>((a+180)%360+360)%360-180;
 let yaw=rest,pitch=7,roll=-6,active,raf,wanted=null,blockClick=false,opening=false;
 function pose(y,p,r){
  yaw=y;pitch=p;roll=r;
  const cosine=Math.cos(y*Math.PI/180);
  solidBook.style.transform='perspective(510cqw) rotateZ('+r+'deg) rotateX('+p+'deg) rotateY('+y+'deg)';
  solidBook.style.setProperty('--glint',50-.48*mod(y)+'%');
  volume.style.setProperty('--projection',.31+.69*Math.abs(cosine));
  volume.style.setProperty('--shade',.6+.38*Math.abs(cosine));
 }
 function stop(){
  cancelAnimationFrame(raf);raf=0;wanted=null
 }
 function glide(y,p,r,duration,then,linear=false){
  stop();
  if(reduced.matches||duration===0){pose(y,p,r);then?.();return}
  const a=yaw,b=pitch,c=roll;wanted=y;
  let start;
  function tick(now){
   if(start==null)start=now;
   const raw=clamp((now-start)/duration);
   const t=linear?smooth(raw):1-(1-raw)**3;
   pose(mix(a,y,t),mix(b,p,t),mix(c,r,t));
   if(raw>=1){stop();pose(mod(y),p,r);then?.()}
   else raf=requestAnimationFrame(tick)
  }
  raf=requestAnimationFrame(tick)
 }
 function open(){
  if(opening||reader.open)return;
  opening=true;
  const delta=mod(-yaw);
  const duration=Math.min(720,190+3*Math.abs(delta));
  glide(yaw+delta,0,0,duration,()=>{
   opening=false;
   openReader()
  })
 }
 function turn(dir){
  if(opening)return;
  const y=wanted??yaw;
  // Quarter turns make the spine and page block easy to inspect.
  const next=dir>0?Math.floor((y+1)/90)*90+90:Math.ceil((y-1)/90)*90-90;
  const target=next===0&&Math.abs(y)<45?dir*90:next;
  glide(target,6,0,680,null,true)
 }
 function revolve(){
  if(opening)return;
  if(reduced.matches){pose(mod(yaw+180),0,0);return}
  glide(yaw+360,7,-4,3100,null,true)
 }
 function endGesture(e){
  if(!active||active.id!==e.pointerId)return;
  const h=active;
  active=null;
  volume.classList.remove('turning');
  blockClick=h.dragged||e.type==='pointercancel';
  if(!h.dragged||e.type==='pointercancel')return;
  const drift=performance.now()-h.last<84?Math.max(-46,Math.min(46,h.speed*76)):0;
  glide(yaw+drift,pitch,0,340)
 }
 function home(){if(!opening)glide(yaw+mod(rest-yaw),7,-6,620)}
 volume.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary||opening||active)return;
  stop();blockClick=false;
  active={id:e.pointerId,x:e.clientX,y:e.clientY,a:yaw,p:pitch,r:roll,w:volume.offsetWidth,dragged:false,last:performance.now(),speed:0};
  volume.setPointerCapture(e.pointerId)
 });
 volume.addEventListener('pointermove',e=>{
  const h=active;
  if(!h||h.id!==e.pointerId)return;
  const dx=e.clientX-h.x,dy=e.clientY-h.y;
  if(!h.dragged){
   const touch=e.pointerType==='touch';
   if((touch&&Math.abs(dx)<Math.abs(dy))||Math.hypot(dx,dy)<(touch?8:5))return;
   h.dragged=true;
   volume.classList.add('turning')
  }
  const now=performance.now();
  const y=h.a+dx/h.w*210;
  h.speed=h.speed*.48+.52*(y-yaw)/Math.max(8,now-h.last);h.last=now;
  const vertical=e.pointerType==='touch'?dy*.65:dy;
  const p=Math.min(70,Math.max(-70,h.p-vertical*92/h.w));
  pose(y,p,h.r*(1-clamp(Math.abs(dx)/h.w*2.7)))
 });
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])volume.addEventListener(evt,endGesture);
 volume.onclick=e=>{
  if(blockClick&&e.detail){blockClick=false;return}
  open()
 };
 $('.browse').onclick=open;
 $('.turn-left').onclick=()=>turn(-1);
 $('.turn-right').onclick=()=>turn(1);
 $('.revolve').onclick=revolve;
 volume.onkeydown=e=>{
  if(opening)return;
  switch(e.key){
   case 'ArrowLeft':turn(-1);break;
   case 'ArrowRight':turn(1);break;
   case 'ArrowUp':case 'ArrowDown':
    glide(yaw,Math.max(-75,Math.min(75,pitch+(e.key==='ArrowDown'?-25:25))),0,380);break;
   case 'Home':home();break;
   default:return;
  }
  e.preventDefault()
 };
 document.addEventListener('keydown',e=>{
  if(opening&&e.key==='Escape'){opening=false;home()}
 });
 reader.addEventListener('close',()=>{if(!reader.open)home()});
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&opening){stop();opening=false;pose(rest,7,-6)}
 });
 pose(rest,7,-6)
}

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
const foreword=$('.foreword'),peek=$('.peek button'),noteTip=$('#tipText');
function hint(open){
 peek.setAttribute('aria-expanded',String(open));
 foreword.classList.toggle('hinted',open);
 noteTip.setAttribute('aria-hidden',String(!open))
}
hint(false);
peek.onclick=()=>hint(peek.getAttribute('aria-expanded')!=='true');
foreword.querySelectorAll('[data-go]').forEach(btn=>btn.onclick=()=>display(+btn.dataset.go));
function showSheet(index){
 const [id]=pages[index];
 foreword.hidden=id!==0;foreword.inert=id!==0;
 page.style.visibility=id===0?'hidden':'';
 if(id)page.src=sheet(id);
}
function display(index,open=false){
 if(index<0||index>=pages.length||(!open&&index===current))return;
 const before=current,backwards=index<before&&!open;
 const [num,title]=pages[index],src=sheet(num);
 const old=open?sheet(1):sheet(pages[before][0]);
 const token=++serial;
 if(!open)endEntrance();
 flip?.cancel();flip=null;
 if(foreword.contains(document.activeElement)&&index!==0)all('.chapters button')[index].focus({preventScroll:true});
 current=index;
 enlarge(false);
 if(open)hint(false);
 prev.disabled=index===0;next.disabled=index===pages.length-1;zoom.disabled=!num;
 $('.controls span').textContent=!num?'От автора':num===920?'№ 23 · Памятка':'№ 23 · Задача 11';
 all('.chapters button').forEach((el,k)=>el.setAttribute('aria-pressed',String(k===index)));
 answer.hidden=num!==891;
 page.alt=!num?'':num===920?'Задание 23. Памятка. Геометрия, основные формулы. Страница 920':'Задача 11. '+title+', страница '+num;
 leaf.hidden=true;
 if(open){foreword.hidden=true;page.style.visibility=''}
 const arrival=open?bringCover():null;
 if(reduced.matches||!leaf.animate){showSheet(index);return}
 let rafId;
 const finish=()=>{
  if(serial!==token)return;
  endEntrance();showSheet(index);leaf.hidden=true;flip=null
 };
 flip={cancel(){cancelAnimationFrame(rafId);leaf.hidden=true}};
 // The frontispiece is a real interactive leaf. Its links and the diagram move with the paper.
 if(open||before===0||index===0){
   const imageURL=open?sheet(1):(backwards?old:src);
   Promise.all([preparePaper(imageURL),arrival]).then(([image])=>{
    if(serial!==token||!reader.open)return;
    if(!image){finish();return}
    let lid;
    if(open){
     page.style.visibility='hidden';
     foreword.hidden=false;foreword.inert=true;
     lid=document.createElement('div');lid.className='hardcover';binding.append(lid);
     lid.appendChild(document.createElement('i'));lid.appendChild(document.createElement('span')).className='inside'
    }else{
     page.src=imageURL;page.style.visibility='';
     lid=foreword;lid.hidden=false;lid.inert=true;
    }
    const shade=document.createElement('div');shade.className='spineShade';binding.append(shade);
    binding.classList.add('unfolding');
    const opts={duration:open?2650:1460,easing:open?'cubic-bezier(.39,.03,.35,1)':'cubic-bezier(.36,.1,.24,1)',fill:'both',direction:backwards?'reverse':'normal'};
    const motion=lid.animate([{transform:'rotateY(0)'},{transform:'rotateY(-159deg)',offset:.88},{transform:'rotateY(-178deg)'}],opts);
    const fade=lid.lastElementChild.animate([{opacity:1,offset:.77},{opacity:0}],opts);
    const light=open?lid.firstElementChild.animate([{opacity:0},{opacity:1,offset:.28},{opacity:0,offset:.53},{opacity:0}],opts):null;
    const shadow=shade.animate([{transform:'scaleX(1)',opacity:.43},{transform:'scaleX(.68)',opacity:1,offset:.45},{transform:'scaleX(.07)',opacity:0}],opts);
    const clear=()=>{
     for(const a of [motion,fade,light,shadow])a?.cancel();
     if(open)lid.remove();
     shade.remove();binding.classList.remove('unfolding')
    };
    flip.cancel=clear;
    motion.finished.then(()=>{clear();finish()},()=>{})
   }).catch(finish);
   return
 }
 foreword.hidden=true;foreword.inert=true;page.style.visibility='';
 page.src=old;
 const source=backwards?src:old,under=backwards?old:src;
 Promise.all([preparePaper(source),preparePaper(under)]).then(([image,back])=>{
    if(serial!==token||!reader.open)return;
    if(!image||!back){finish();return}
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
  showSheet(current);
}
reader.onclose=()=>{if(reader.open)return;endEntrance();settle();enlarge(false)};
function openReader(){
  if(reader.open)return;
  display(0,true);
  pages.slice(1).forEach(([n])=>preparePaper(sheet(n)));
};
installJacket();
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
  if(e.key==='ArrowRight'){e.preventDefault();display(current+1)}
  if(e.key==='ArrowLeft'){e.preventDefault();display(current-1)}
});
binding.ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null};
binding.ontouchend=e=>{
  if(!touch||paper.classList.contains('zoom'))return;
  let dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
  if(Math.abs(dx)>44&&Math.abs(dx)>1.6*Math.abs(dy))display(current-Math.sign(dx));
  touch=null;
};
