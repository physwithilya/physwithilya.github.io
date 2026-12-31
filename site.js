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
const corners=Array.from({length:8},(_,n)=>[n&1?1:-1,n&2?1:-1,n&4?1:-1]);
const faces=[[0,1,3,2],[4,6,7,5],[0,2,6,4],[1,5,7,3],[0,4,5,1],[2,3,7,6]];
const panels=faces.map(()=>solid.appendChild(document.createElementNS('http://www.w3.org/2000/svg','path')));
let motionID,visible=true,lastTick=-100;
function diagram(ms){
 if(!visible||document.body.classList.contains('performing'))return;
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

// Ilya at 60 fps. The same 3D rig, camera, costume and phone are used for frame zero and both movements.
const show=$('#show'),persona=$('.persona'),actor=$('.actor'),smart=$('.smart'),veil=$('.veil'),
 foot=$('.foot'),leftFoot=foot.firstElementChild,rightFoot=foot.lastElementChild,profile=$('.profile'),target=$('.film.phone'),device=$('.device'),
 portrait=$('.portrait'),still=$('.mascot'),seat=$('.seat');
const W=()=>show.clientWidth,H=()=>show.clientHeight,clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t,
 smooth=t=>t*t*(3-2*t),curve=t=>t<.5?4*t*t*t:1-4*(1-t)**3;
const segment=(t,a,b)=>clamp((t-a)/(b-a)),ease=(t,a,b)=>smooth(segment(t,a,b));
let raf,state='idle',home,run=0,movie=null,watcher=null;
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
function place(x,y,w,h,angle=0,tilt=0){
  const sw=smart.offsetWidth,sh=smart.offsetHeight;
  smart.style.transform='translate3d('+(x-sw/2)+'px,'+(y-sh/2)+'px,0) perspective(1200px) rotateZ('+angle+'deg) rotateY('+tilt+'deg) scale('+w/sw+','+h/sh+')';
}
function zoomPos(){return [W()/2,H()/2,smart.offsetWidth,smart.offsetHeight]}
function scrollAt(y){window.scrollTo({top:y,behavior:'instant'})}

// Decoder choice is based on actual transparent pixels, not just VP9 support.
function media(src){
 const v=document.createElement('video');
 v.muted=v.defaultMuted=v.playsInline=v.disablePictureInPicture=true;
 v.disableRemotePlayback=true;v.preload='auto';v.tabIndex=-1;
 const loaded=new Promise(resolve=>{
   v.onloadeddata=()=>resolve(true);v.onerror=()=>resolve(false);
 });
 v.src='assets/'+src;v.load();
 return {v,loaded}
}
function transparent(v){
 try{
   const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
   c.drawImage(v,0,0,64,122);
   return c.getImageData(1,1,1,1).data[3]<5&&c.getImageData(24,56,1,1).data[3]>230
 }catch{return location.protocol==='file:'}
}
// For browsers that decode WebM as opaque, use the same frames in H.264 with a separate matte.
// The two halves are sampled in the same pass, so a dropped frame cannot offset the alpha channel.
function matteRenderer(v){
 const canvas=document.createElement('canvas');
 canvas.width=v.videoWidth/2;canvas.height=v.videoHeight;
 const gl=canvas.getContext('webgl',{alpha:true,antialias:false,preserveDrawingBuffer:true,depth:false});
 if(gl){
  const program=gl.createProgram();
  function attach(type,source){
   const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
   gl.attachShader(program,shader)
  }
  attach(gl.VERTEX_SHADER,'attribute vec2 pos; varying vec2 uv; void main(){ uv=vec2(.25+.25*pos.x,.5-.5*pos.y);gl_Position=vec4(pos,0.,1.); }');
  attach(gl.FRAGMENT_SHADER,'precision highp float; varying vec2 uv; uniform sampler2D tex; void main(){vec3 rgb=texture2D(tex,uv).rgb;float a=texture2D(tex,uv+vec2(.5,0.)).r;gl_FragColor=vec4(rgb*a,a);}');
  gl.linkProgram(program);
  if(gl.getProgramParameter(program,gl.LINK_STATUS)){
   gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
   const p=gl.getAttribLocation(program,'pos');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
   gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
   for(const param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
   return {canvas,paint(){
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,v);
    gl.drawArrays(gl.TRIANGLES,0,3)
   }}
  }
 }
 const out=document.createElement('canvas'),read=document.createElement('canvas');
 const w=out.width=Math.min(396,canvas.width,Math.max(284,Math.ceil(innerHeight*.48))),h=out.height=Math.round(w*1.9);
 read.width=w*2;read.height=h;
 const ctx=read.getContext('2d',{willReadFrequently:true}),dest=out.getContext('2d');
 return {canvas:out,paint(){
  ctx.drawImage(v,0,0,w*2,h);
  const a=ctx.getImageData(0,0,w*2,h),data=a.data;
  for(let y=0;y<h;y++)for(let i=y*w*8,j=i+w*4;i<j;i+=4)data[i+3]=data[i+w*4];
  dest.putImageData(a,0,0,0,0,w,h)
 }}
}
let approach,back;
async function clipFor(name,matteOnly=false){
 if(!matteOnly&&document.createElement('video').canPlayType('video/webm; codecs="vp9"')){
   const clip=media(name+'.webm');
   if(await clip.loaded&&transparent(clip.v))return {v:clip.v,node:clip.v};
 }
 const packed=media(name+'-matte.mp4');
 if(!await packed.loaded)return null;
 const {canvas,paint}=matteRenderer(packed.v);
 return {v:packed.v,node:canvas,paint}
}
function prepare(){
 if(!approach){
  const apple=/Apple/.test(navigator.vendor)&&/Mobile|Safari/.test(navigator.userAgent)&&!/Chrome\//.test(navigator.userAgent);
  approach=clipFor('stand27',apple).catch(()=>null)
 }
 return approach
}
function prepareBack(clip){
 if(!back)back=clipFor('back27',!!clip.paint).catch(()=>null);
 return back
}

function timed(p,ms){
 return new Promise(resolve=>{
  const id=setTimeout(()=>resolve(null),ms);
  p.then(x=>{clearTimeout(id);resolve(x)},()=>{clearTimeout(id);resolve(null)})
 })
}
function seek(v,t){
 if(Math.abs(v.currentTime-t)<.008&&!v.seeking)return Promise.resolve(true);
 return new Promise(resolve=>{
  v.addEventListener('seeked',()=>resolve(true),{once:true});
  v.currentTime=t
 })
}
if(!reduced.matches&&!navigator.connection?.saveData){
 if(document.readyState==='complete')prepare();else window.addEventListener('load',prepare,{once:true})
}
persona.addEventListener('pointerenter',()=>{if(!reduced.matches)prepare()});
function unwatch(){
 if(watcher)watcher();
 watcher=null
}
// Synchronize camera and release with decoded frames, even if a device drops frames or buffers.
function roll(clip,offset,last,tick,done,fail){
 unwatch();
 const v=clip.v,id=run;
 let cb,watchdog,previous=-1,stopped=false;
 const native=!!v.requestVideoFrameCallback;
 function finish(ok){
  if(stopped||id!==run)return;
  unwatch();
  if(ok)done();else fail()
 }
 function pump(now,info){
   if(stopped||id!==run)return;
   const f=Math.min(last,Math.round((info?info.mediaTime:v.currentTime)*60)+offset);
   if(f!==previous){
     previous=f;
     try{if(clip.paint)clip.paint();tick(f)}catch{return finish(false)}
     clearTimeout(watchdog);watchdog=setTimeout(()=>finish(false),4000)
   }
   if(f>=last||v.ended)return finish(true);
   cb=native?v.requestVideoFrameCallback(pump):requestAnimationFrame(pump)
 }
 v.onended=()=>finish(true);v.onerror=()=>finish(false);
 watcher=()=>{
   stopped=true;clearTimeout(watchdog);v.onended=v.onerror=null;v.pause();
   if(native)v.cancelVideoFrameCallback(cb);else cancelAnimationFrame(cb)
 };
 watchdog=setTimeout(()=>finish(false),4000);
 cb=native?v.requestVideoFrameCallback(pump):requestAnimationFrame(pump);
 v.play().catch(()=>finish(false))
}

// World coordinates in the 736×1376 render. The books stay on the page.
// Use the soles as vertical reference while the hips rise. Dolly only as he walks.
let rig;
function frameRig(){
 const r=portrait.getBoundingClientRect(),k=r.width/523;
 const base=r.top+774*k;
 const top=Math.min(H()*.24,Math.max(12,$('header').getBoundingClientRect().bottom+10));
 const bottom=Math.min(H()-17,Math.max($('.hero').getBoundingClientRect().bottom-7,top+H()*.765));
 const standing=Math.min(k,(bottom-top)/1054,(W()-28)/600);
 const forward=Math.min(k*1.14,(bottom-top)/1131,(W()-30)/600);
 const heel=Math.min(bottom-39*standing,Math.max(top+1014*standing,base));
 const finalHeel=Math.max(1014*forward+top,Math.min(heel+H()*.018,bottom-116*forward));
 const cx=r.x+254*k;
 const center=W()<681?W()/2:Math.min(W()*.71,cx);
 const ahead=Math.max(28+258*forward,Math.min(W()-270*forward,center));
 rig={k,base,standing,forward,heel,cx,ahead,finalHeel}
}
function camera(f){
 const {k,base,standing,forward,heel,cx,ahead,finalHeel}=rig;
 const up=ease(f,21,81),walk=ease(f,76,191)-ease(f,287,374);
 const scale=mix(mix(k,standing,up),forward,walk);
 const x=mix(cx,ahead,walk);
 const y=mix(mix(base,heel,up),finalHeel,walk);
 return [x-320*scale,y-1074*scale,scale]
}

function body(f,z=0){
 const [x,y,k]=camera(f);
 const a=ease(f,19,57);
 actor.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+k+')';
 // A contact shadow for each planted sole, independent of the other foot's swing.
 const step=(a,b)=>ease(f,a,b);
 const lift=(a,b)=>Math.sin(Math.PI*step(a,b));
 const left=step(82,119),right=step(117,154),settle=step(152,184);
 const firstBack=step(291,328),lastBack=step(326,366);
 function contact(el,dx,dy,height){
  el.style.transform='translate3d('+(x+(dx-82)*k)+'px,'+(y+(dy-22)*k)+'px,0) scale('+k+')';
  el.style.opacity=(1-z)*(1-.84*height)*a;
 }
 contact(leftFoot,241-19*left-22*settle+14*firstBack,1051+54*left+53*settle-50*firstBack,lift(82,119)+lift(152,184)+lift(291,328));
 contact(rightFoot,379-19*right+13*lastBack,1063+106*right-92*lastBack,lift(117,154)+lift(326,366));
 seat.style.opacity=1-a;
 actor.style.opacity=1-z
}

function grip(f){
 // Projected centers, widths and angle from the phone's own geometry.
 const [x,y,k]=camera(f);
 const [cx,cy,w]=f<300?[408.49,464.87,76.37]:[572.25,530.38,65.65];
 return [x+(cx-48)*k,y+(cy-160)*k,w*k,w*1.94*k]
}
function handoff(f,t){
 const a=grip(f),b=zoomPos(),p=smooth(t),g=blend(a,b,p);
 // Keep the casing portrait until it fills most of the view, even on a short landscape screen.
 if(b[3]/b[2]<1.5)g[2]=mix(g[3]/1.94,b[2],ease(p,.36,1));
 const q=ease(t,.47,1),move=1-(1-q)**2;
 const [x,y,k]=camera(f),push=1+.64*p;
 body(f,ease(t,.13,.68));
 actor.style.transform='translate3d('+(g[0]+(x-a[0])*push)+'px,'+(g[1]+(y-a[1])*push)+'px,0) scale('+k*push+')';
 smart.style.opacity=ease(t,0,.105);place(...g);
 profile.style.opacity=ease(t,.47,.68);
 profile.style.transform='translateY('+((1-move)*100)+'%)';
 veil.style.opacity=p
}
function reset(){
 ++run;cancelAnimationFrame(raf);unwatch();
 if(movie)movie.v.pause();
 for(const source of [approach,back])source?.then(clip=>{if(clip&&clip.v.paused&&clip.v.currentTime>.001)clip.v.currentTime=0})
 actor.replaceChildren();movie=null;
 state='idle';show.className='';document.body.classList.remove('crash','performing');runDiagrams();
 smart.className='smart';profile.style.transform='';
 for(const el of [veil,actor,foot,smart,profile]){el.style.opacity=0;el.style.translate=''}
 seat.style.opacity=still.style.opacity='';
 show.querySelectorAll('.shard').forEach(el=>el.remove());
}
function leave(){
 const finished=state==='done';
 show.close();reset();
 (finished?target:persona).focus({preventScroll:true})
}
function ready(){
 state='profile';profile.style.transform='';show.className='ready';smart.style.opacity=profile.style.opacity=1;
 actor.style.opacity=foot.style.opacity=0;veil.style.opacity=1;place(...zoomPos());
 smart.focus({preventScroll:true})
}
function cutToFilm(){
 state='done';leave();
 target.scrollIntoView({block:'center',behavior:'instant'})
}
function mount(clip){
 foot.style.opacity=1;movie=clip;
 actor.replaceChildren(clip.node);
 if(clip.paint)clip.paint()
}
persona.onclick=async()=>{
 if(state!=='idle')return;
 reset();target.classList.remove('broken');state='entrance';
 document.body.classList.add('performing');cancelAnimationFrame(motionID);
 show.showModal();home=scrollY;frameRig();
 if(reduced.matches){ready();return}
 const id=run;
 const first=await timed(prepare(),3900);
 if(id!==run)return;
 if(!first){approach=null;ready();return}
 if(!await timed(seek(first.v,0),1200)){if(id===run)ready();return}
 if(id!==run)return;
 try{mount(first)}catch{movie=null;ready();return}
 body(0);
 // Paint the dialog and its compositing layers while the matching poster is still visible.
 actor.style.opacity=0;
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 if(id!==run)return;
 roll(first,0,249,f=>{
  body(f);
  // Don't compete with the weight shift and first step for the video decoder.
  if(f>=118&&!back)prepareBack(first);
  if(still.style.opacity!=="0"){
   if(f>0){actor.style.opacity=1;still.style.opacity=0}else actor.style.opacity=0
  }
 },()=>{
  still.style.opacity=0;
  state='offer';animate(1190,t=>handoff(249,t),ready)
 },()=>{movie=null;still.style.opacity=1;seat.style.opacity=1;ready()})
};
show.oncancel=e=>{e.preventDefault();leave()};
show.querySelector('.close').onclick=e=>{e.stopPropagation();leave()};
show.onclick=()=>{if(state==='profile')depart()};
async function depart(){
 state='return';show.className='moving';$('.videos .wrap').classList.remove('away');
 if(reduced.matches||!movie){cutToFilm();return}
 const id=run,second=await timed(prepareBack(movie),2600);
 if(id!==run)return;
 if(!second){back=null;cutToFilm();return}
 if(!await timed(seek(second.v,0),1800)){if(id===run)cutToFilm();return}
 if(id!==run)return;
 try{mount(second)}catch{cutToFilm();return}
 frameRig();
 animate(920,t=>handoff(250,1-t),()=>{
   state='retreat';smart.style.opacity=profile.style.opacity=0;
   function release(){
    if(state==='retreat')fall(grip(395))
   }
   roll(second,250,427,f=>{
    body(f);
    if(f>=395)release()
   },release,()=>{if(state==='retreat')cutToFilm()})
 })
}
window.addEventListener('resize',()=>{
 if(!show.open||state==='fall'||state==='impact')return;
 frameRig();
 if(state==='profile')place(...zoomPos())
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
function fall(start){
 state='fall';document.body.classList.add('crash');smart.classList.add('falling');
 const box=target.getBoundingClientRect();
 const to=Math.max(0,Math.min(document.documentElement.scrollHeight-H(),home+box.top+box.height/2-H()*.57));
 const w=device.offsetWidth,h=device.offsetHeight;
 const [px,py]=start,k=camera(395)[2];
 smart.style.opacity=1;
 let end;
 animate(1240,t=>{
    const progress=ease(t,.165,.94);
    scrollAt(mix(home,to,progress));
    const r=device.getBoundingClientRect();
    end=[r.x+r.width/2,r.y+r.height/2-(to-scrollY),w,h];
    actor.style.translate=foot.style.translate='0 '+(home-scrollY)+'px';
    const turn=t*t*(2-t),reach=t*(1-t),magnify=ease(t,.15,.98);
    const spin=9.83+24.57*t+346.6*turn;
    const d=mix(start[2],w,magnify),e=mix(start[3],h,magnify);
    const edge=(Math.abs(Math.cos(spin*Math.PI/180))*d+Math.abs(Math.sin(spin*Math.PI/180))*e)*.5;
    const x=mix(px,end[0],turn)+101*k*reach;
    // The camera catches up as the phone accelerates. Start at the hand's release velocity.
    const y=mix(py,end[1],t*t)+355*k*reach+H()*.10*Math.sin(t*Math.PI)**2*(1-t);
    place(Math.max(edge+4,Math.min(x,W()-edge-4)),y,d,e,spin,Math.sin(t*6.28)*29)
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
