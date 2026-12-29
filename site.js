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
const bio=$('#bio'), persona=$('.persona');
persona.onclick=()=>{
  const r=persona.getBoundingClientRect();
  bio.showModal();
  const b=bio.getBoundingClientRect();
  bio.style.transformOrigin=(r.x+r.width*.5-b.x)+'px '+(r.y+r.height*.5-b.y)+'px';
};
$('#bio a').onclick=()=>bio.close();

// Orthographic sphere. Rotate the leather seams in object space and light in view space.
const launch=$('.launch'), videos=$('#videos'), dock=$('.equation'), icon=$('.launch canvas');
function basketball(canvas){
  const n=canvas.width,ctx=canvas.getContext('2d'),img=ctx.createImageData(n,n),d=img.data;
  const mesh=[];
  for(let i=0;i<n*n;i++){
    let x=(i%n+.5)*2/n-1,y=(Math.floor(i/n)+.5)*2/n-1;
    const r=x*x+y*y;if(r>1)continue;
    const z=Math.sqrt(1-r),lam=Math.max(0,-.52*x-.63*y+.57*z);
    const gloss=Math.pow(Math.max(0,-.38*x-.46*y+.803*z),28);
    const rim=Math.pow(1-z,3)*Math.max(0,x+.3);
    const grain=(Math.sin(i*174.652)*137.83%1)*.056;
    const light=.59+.53*lam+grain;
    mesh.push([i*4,x*.882+y*.471,y*.882-x*.471,z,light,gloss,rim,Math.min(1,(1-r)*n/3)])
  }
  return angle=>{
    const a=Math.cos(angle),b=Math.sin(angle);
    for(let i=0;i<mesh.length;i++){
      const m=mesh[i],j=m[0],x=m[1]*a+m[3]*b,y=m[2],z=m[3]*a-m[1]*b;
      const u=x*.87-y*.493,v=y*.87+x*.493;
      const dist=Math.min(Math.abs(u),Math.abs(v),Math.abs(Math.abs(z)-.77+.39*u*u));
      const seam=Math.min(1,Math.max(0,(dist-.018)*90));
      const L=m[4],h=m[5],r=m[6];
      d[j]=(47+192*seam)*L+53*h+78*r;
      d[j+1]=(28+92*seam)*L*L+66*h+69*r;
      d[j+2]=(17+8*seam)*L+67*h+49*r;
      d[j+3]=255*m[7]
    }
    ctx.putImageData(img,0,0)
  }
}
const paint=basketball(icon);
paint(.42);
let hoverFrame;
launch.onpointerenter=()=>{
  if(reduced.matches)return;
  const then=performance.now();
  function turn(now){
    const t=Math.min(1,(now-then)/760);
    paint(.42+Math.PI*2*(1-(1-t)**3));
    if(t<1)hoverFrame=requestAnimationFrame(turn);
  }
  cancelAnimationFrame(hoverFrame);hoverFrame=requestAnimationFrame(turn)
};
const formula=()=>[...dock.children].forEach((el,i)=>el.animate([
  {opacity:0,transform:'translateY(15px) scale(.5)'},{opacity:1,transform:'translateY(-5px) scale(1.13)',offset:.7},
  {opacity:1,transform:'none'}],{duration:380,delay:i*80,fill:'backwards',easing:'ease-out'}));
const center=r=>[r.x+r.width/2,r.y+r.height/2];
let pending;
function throwBall(fromHero){
  pending?.abort();
  $('.videos .wrap').classList.remove('away');
  const films=Array.from(all('.film'));
  const mobile=matchMedia('(max-width:680px)').matches;
  const y0=scrollY,top=y0+videos.getBoundingClientRect().top;
  const start=center((fromHero?icon:$('.repeat')).getBoundingClientRect());
  const rects=films.map(el=>el.getBoundingClientRect());
  const end=dock.getBoundingClientRect();
  const floor=Math.min(top,Math.max(0,document.documentElement.scrollHeight-innerHeight));
  const bottom=Math.max(floor,end.bottom+y0+24-innerHeight);
  if(reduced.matches){
    if(fromHero){videos.scrollIntoView();videos.focus({preventScroll:true});history.replaceState(null,'','#videos')}
    return
  }
  const controller=pending=new AbortController();
  const canvas=document.createElement('canvas'),ball=document.createElement('canvas');
  ball.width=ball.height=126;
  const draw=basketball(ball),ctx=canvas.getContext('2d');
  canvas.className='flight';
  const dpr=Math.min(devicePixelRatio,2);
  canvas.width=innerWidth*dpr;canvas.height=innerHeight*dpr;ctx.scale(dpr,dpr);
  document.body.append(canvas);
  videos.classList.add('playing');
  if(fromHero)launch.classList.add('sent');
  const rad=mobile?24:34;
  const points=rects.map((r,i)=>[r.x+r.width*(i?.7:.34),r.top+y0-rad+3]);
  const finish=[end.x+(mobile?5:7),end.y+y0+end.height/2];
  const arc=(a,b,t,h)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-4*t*(1-t)*h];
  let frame,then=performance.now(),started=false,hits=0,trail=[],animations=[];
  const smooth=t=>t*t*(3-2*t);
  const first=fromHero?800:650,second=first+610,last=second+540;
  function impact(k){
    const el=films[k];
    animations.push(el.animate([{transform:'none'},{transform:'translateY(9px) rotate('+(k?'.7':'-.7')+'deg) scale(.985)',offset:.2},{transform:'translateY(-4px)',offset:.57},{transform:'none'}],{duration:450,easing:'ease-out'}));
    const shock=document.createElement('i');
    shock.className='shock';shock.style.left=(k?70:34)+'%';el.append(shock);
    shock.onanimationend=()=>shock.remove()
  }
  controller.signal.onabort=()=>{
    cancelAnimationFrame(frame);canvas.remove();videos.classList.remove('playing');launch.classList.remove('sent');
    animations.forEach(a=>a.cancel());all('.shock').forEach(el=>el.remove());
  };
  const originalWidth=innerWidth;
  window.addEventListener('resize',()=>{if(innerWidth!==originalWidth)controller.abort()},{signal:controller.signal});
  for(const event of ['pointerdown','wheel','keydown','touchstart']){
    window.addEventListener(event,()=>controller.abort(),{signal:controller.signal,passive:true,once:true});
  }
  function tick(now){
    let t=Math.max(0,now-then);
    const f=Math.min(1,t/first),g=Math.max(0,Math.min(1,(t-first)/610)),h=Math.max(0,Math.min(1,(t-second)/540));
    const mid=Math.min(bottom,Math.max(floor,points[0][1]-(mobile?.31:.38)*innerHeight));
    const sy=y0+(mid-y0)*smooth(f)+(bottom-mid)*smooth(g);
    window.scrollTo({top:sy,behavior:'instant'});
    let p,r=rad,scale=1;
    if(t<first){
      const target=[points[0][0],points[0][1]-mid];
      p=arc(start,target,f,Math.min(fromHero?145:90,Math.max(38,start[1]-.1*innerHeight)));
      p[0]+=Math.sin(f*Math.PI)*(fromHero?1:-1)*Math.min(135,innerWidth*.22);
      p[1]+=scrollY;
      r=(fromHero?icon.offsetWidth/2:10)*(1-f)+rad*f+Math.sin(f*Math.PI)*(mobile?14:29)
    }else if(t<second){
      p=arc(points[0],points[1],g,Math.max(32,Math.min(mobile?164:174,points[0][1]-mid-44)));
    }else{
      p=arc(points[1],finish,h,Math.min(175,innerHeight*.23));
      r=rad*(1-h*h)+(mobile?5:7)*h*h;
    }
    if(t>=first&&hits===0){impact(0);hits++}
    if(t>=second&&hits===1){impact(1);hits++}
    if(t>=last&&!started){
      started=true;
      videos.classList.remove('playing');formula();
      if(fromHero){videos.focus({preventScroll:true});history.replaceState(null,'','#videos')}
    }
    const age=t<first?-1:t<second?t-first:t-second;
    if(age>=0&&age<140)scale=1-.26*Math.sin(Math.PI*age/140);
    ctx.clearRect(0,0,innerWidth,innerHeight);
    const [x,y]=[p[0],p[1]-scrollY];
    trail.push([x,y,now]);trail=trail.filter(v=>now-v[2]<135);
    ctx.lineCap='round';
    for(let i=1;i<trail.length;i++){
      ctx.strokeStyle='rgba(228,136,35,'+(.35*i/trail.length)+')';ctx.lineWidth=(i/trail.length)*r*.77;
      ctx.beginPath();ctx.moveTo(...trail[i-1].slice(0,2));ctx.lineTo(...trail[i].slice(0,2));ctx.stroke()
    }
    for(let i=0;i<2;i++){
      const dt=t-(i?second:first),q=points[i],qy=q[1]+rad-scrollY;
      if(Math.abs(dt)<220){
        ctx.fillStyle='rgba(21,51,38,'+(.28*(1-Math.abs(dt)/220))+')';
        ctx.beginPath();ctx.ellipse(q[0],qy,rad*.96,5,0,0,Math.PI*2);ctx.fill()
      }
      if(dt>0&&dt<350){
        const life=dt/350;ctx.strokeStyle='rgba(0,104,75,'+(1-life)+')';ctx.lineWidth=2.6;
        for(let j=0;j<7;j++){
          const theta=(.06+j*.147)*Math.PI;
          const ray=d=>[q[0]+Math.cos(theta)*d,qy-Math.sin(theta)*d];
          ctx.beginPath();ctx.moveTo(...ray(rad*(1+life*1.8)));ctx.lineTo(...ray(rad*(1.9+life)));ctx.stroke()
        }
      }
    }
    if(t<last){
      draw(.42+12*Math.PI*t/last);
      ctx.save();ctx.translate(x,y);ctx.shadowColor='#43200d45';ctx.shadowBlur=14;ctx.shadowOffsetY=8;
      ctx.scale(1/scale,scale);ctx.drawImage(ball,-r,-r,r*2,r*2);ctx.restore()
    }
    if(t<last+160)frame=requestAnimationFrame(tick);
    else controller.abort()
  }
  frame=requestAnimationFrame(tick)
}
launch.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();throwBall(true)
};
$('.repeat').onclick=()=>throwBall(false);


const stories=all('.stories button'),quotes=all('.response figure');
let selected=0;
function choose(i){
  selected=(i+stories.length)%stories.length;
  stories.forEach((s,k)=>{
    s.setAttribute('aria-pressed',String(k===selected));
    quotes[k].hidden=k!==selected
  });
  const row=$('.stories'),el=stories[selected];
  row.scrollTo({left:el.offsetLeft+el.offsetWidth/2-row.clientWidth/2,behavior:reduced.matches?'auto':'smooth'})
}
stories.forEach((s,k)=>s.onclick=()=>choose(k));
$('.step button:first-child').onclick=()=>choose(selected-1);
$('.step button:last-child').onclick=()=>choose(selected+1);
let finger;
$('.response').ontouchstart=e=>finger=e.touches[0];
$('.response').ontouchend=e=>{
  if(!finger)return;
  const dx=e.changedTouches[0].clientX-finger.clientX;
  if(Math.abs(dx)>50&&Math.abs(dx)>1.5*Math.abs(e.changedTouches[0].clientY-finger.clientY))choose(selected-Math.sign(dx));
  finger=null
};

const chapters=[
  [[790,'Теория'],[809,'Практика'],[839,'Разбор'],[840,'График'],[841,'Ответ'],[860,'Памятка']],
  [[869,'Теория'],[886,'Практика'],[905,'Разбор'],[920,'Памятка']]
];
let pages=chapters[0];
const leaf=$('.leaf'),prev=$('#prev'),next=$('#next');
let current=0,touch,flip,serial=0;
function enlarge(on){
  zoom.setAttribute('aria-pressed',String(on));
  zoom.setAttribute('aria-label',on?'Уменьшить страницу':'Увеличить страницу');
  zoom.textContent=on?'−':'+';
  paper.classList.toggle('zoom',on);paper.scrollTo(0,0);
}
function display(index,open=false){
  if(index<0||index>=pages.length)return;
  const backwards=index<current&&!open;
  const [num,title]=pages[index];
  const src='assets/p'+num+'.webp',old=open?'assets/p1.webp':page.src;
  const token=++serial;
  flip?.cancel();
  current=index;
  enlarge(false);
  prev.disabled=index===0;next.disabled=index===pages.length-1;
  $('.controls span').textContent=title+' · '+num;
  page.alt=(pages===chapters[0]?'Графики. ':'Геометрия. ')+title+', страница '+num;
  if(open){
    reader.showModal();

  }
  if(reduced.matches||!leaf.animate){page.src=src;return}
  $('.leaf img').src=backwards?src:old;
  page.src=backwards?old:src;
  leaf.hidden=false;
  const frames=[
    {transform:'rotateY(0deg)',opacity:1},
    {transform:'rotateY(-65deg)',opacity:1,offset:.42},
    {transform:'rotateY(-145deg)',opacity:.82,offset:.77},
    {transform:'rotateY(-178deg)',opacity:0}
  ];
  flip=leaf.animate(frames,{duration:open?890:580,direction:backwards?'reverse':'normal',easing:'cubic-bezier(.36,.02,.22,1)',fill:'both'});
  flip.onfinish=()=>{if(serial===token&&flip){page.src=src;leaf.hidden=true;flip.cancel();flip=null}};
}
function settle(){
  serial++;flip?.cancel();flip=null;leaf.hidden=true;
  page.src='assets/p'+pages[current][0]+'.webp';
}
reader.onclose=()=>{settle();enlarge(false)};
function chapter(i){
  if(reader.open&&pages===chapters[i])return;
  all('.chapters button').forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)));
  pages=chapters[i];
  display(0,!reader.open);
  pages.slice(1).forEach(([n])=>{new Image().src='assets/p'+n+'.webp'});
}
$('.volume').onclick=$('.browse').onclick=()=>chapter(0);
all('.chapters button').forEach((el,i)=>el.onclick=()=>chapter(i));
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
  if(!reader.open||paper.classList.contains('zoom'))return;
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
