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

const videos=$('#videos'), track=$('.track'), first=$('.track .gold'), second=$('.jade'), trigger=$('.button');
let active;
function launch(scroll){
  active?.abort();
  $('.law').hidden=false;
  $('.videos .wrap').classList.remove('away');
  const top=Math.max(0,scrollY+videos.getBoundingClientRect().top);
  first.style.cssText=second.style.cssText='';
  if(reduced.matches){
    if(scroll){videos.scrollIntoView();videos.focus({preventScroll:true});history.replaceState(null,'','#videos')}
    return;
  }
  active=new AbortController();
  const ctrl=active;
  const ball=$('.button .orb').cloneNode();
  ball.classList.add('flying');
  const source=$('.button .orb').getBoundingClientRect(), from=scrollY;
  if(scroll){document.body.append(ball);trigger.classList.add('sent')}
  const size=second.offsetWidth;
  const d=(track.clientWidth-size*2)/2;
  let frame;
  function clean(){
    cancelAnimationFrame(frame);
    trigger.classList.remove('sent');
    ball.remove();
    first.style.cssText=second.style.cssText='';
  }
  ctrl.signal.onabort=clean;
  for(const event of ['touchstart','wheel','keydown','resize','pointerdown']){
    window.addEventListener(event,()=>ctrl.abort(),{signal:ctrl.signal,once:true,passive:true});
  }
  first.style.visibility=scroll?'hidden':'visible';
  const start=performance.now(),flight=scroll?660:0;
  function move(now){
    const t=now-start;
    if(t<flight){
      const f=t/flight;
      scrollTo({top:from+(top-from)*(f*f*(3-2*f)),behavior:'instant'});
      const dest=track.getBoundingClientRect(), arc=Math.min(130,innerHeight*.16);
      const x=source.x+(dest.x-source.x)*f;
      const y=source.y+(dest.y-source.y)*f-4*arc*f*(1-f);
      ball.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+(source.width/size+(1-source.width/size)*f)+')';
    }else{
      if(ball.isConnected){
        scrollTo({top,behavior:'instant'});
        videos.focus({preventScroll:true});
        history.replaceState(null,'','#videos');
        ball.remove();
        trigger.classList.remove('sent');
        first.style.visibility='visible';
      }
      const progress=Math.min(2,(t-flight)/540);
      first.style.transform='translateX('+Math.min(1,progress)*d+'px)';
      second.style.transform='translateX('+Math.max(0,progress-1)*d+'px)';
      if(progress>=2){
        ctrl.signal.onabort=null;
        ctrl.abort();
        return;
      }
    }
    frame=requestAnimationFrame(move);
  }
  frame=requestAnimationFrame(move);
}
trigger.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();launch(true)
};
$('.repeat').onclick=()=>launch(false);

const pages=[[399,'Теория'],[420,'Практика'],[452,'Разбор'],[467,'Памятка']];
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
  page.alt='Окружность. '+title+', страница '+num;
  if(open){
    reader.showModal();
    pages.forEach(([n])=>{new Image().src='assets/p'+n+'.webp'});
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
$('.volume').onclick=$('.browse').onclick=()=>display(0,true);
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
