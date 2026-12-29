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
// The only displayed reviews are clipped screenshots, never reconstructed text.
const sources=[[
  ['vyacheslav','Вячеслав · ЕГЭ по физике','Занимались физикой для подготовки к ЕГЭ. Хорошо объясняет теорию и задачи, разбирает ошибки. Результатом довольны, экзамен сдан.'],
  ['sofia','София · ОГЭ по математике','Хороший репетитор. Дочь занималась математикой перед ОГЭ, пробелы закрыли, экзамен сдала. Всё понравилось.'],
  ['andrey','Андрей · Фрагмент отзыва','Очень довольны репетитором. Илья быстро нашёл контакт с дочерью, хотя она сначала вообще не хотела заниматься…']
],[
  ['maths','Математика · Сообщение ученика','Результаты пришли, у меня 86 баллов по математике!!! Спасииибоооо вам огромное!!!'],
  ['phys','ОГЭ по физике · Сообщение родителей','Илья, здравствуйте! Мы получили результаты — ОГЭ по физике, 5! Очень благодарны вам за подготовку и поддержку.']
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

// Phone choreography. Coordinates within each transparent 512 × 512 key pose.
const show=$('#show'),persona=$('.persona'),actor=$('.actor'),smart=$('.smart'),veil=$('.veil'),
 stack=$('.stack'),foot=$('.foot'),profile=$('.profile'),target=$('.film.phone'),device=$('.device');
const sockets=[[349,128,25],[317,92,24],[315,102,24],[324,101,24],[314,95,48]];
const W=()=>show.clientWidth,H=()=>show.clientHeight,clamp=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t,
 smooth=t=>t*t*(3-2*t),curve=t=>t<.5?4*t*t*t:1-4*(1-t)**3;
let raf,state='idle',lastPose=-1,from,home;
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
function walk(t){
  const [x,y,w,h]=from,lift=smooth(clamp(t/.52)),step=smooth(clamp((t-.18)/.82)),
    i=t<.18?0:t<.29?1:t<.47?2:t<.55?1:t<.74?3:t<.83?1:4;
  const bob=Math.sin(clamp((t-.24)/.54)*Math.PI*2)**2;
  const s=mix(h*1.04,Math.min(H()*.84,W()*1.75),lift)+step*Math.min(H()*.085,W()*.15);
  const cx=mix(x-w*.045,W()*.47,lift)+Math.sin(step*2*Math.PI)*s*.019;
  const bottom=mix(y+h*.5,H()*.92,lift)+step*.046*H()-bob*s*.018;
  return pose(i,cx,bottom,s)
}
function pose(i,x,b,s){
  if(i!==lastPose){
    actor.style.backgroundPosition=(i%3)*50+'% '+(i<3?0:100)+'%';
    let socket=sockets[i],cover=actor.firstElementChild;
    cover.hidden=!socket;
    cover.style.display=socket?'block':'none';
    if(socket){
      let [a,c,d]=socket;
      Object.assign(cover.style,{left:(a-d/2)/5.12+'%',top:(c-d)/5.12+'%',width:d/5.12+'%',height:d/2.56+'%'})
    }
    lastPose=i
  }
  const left=x-s/2,top=b-s*.97;
  actor.style.width=s+'px';actor.style.transform='translate3d('+left+'px,'+top+'px,0)';
  foot.style.transform='translate('+(x-s*.23)+'px,'+(b-s*.023)+'px) scale('+s*.46+','+s*.055+')';
  let [u,v,d]=sockets[i]||[331,192,32];
  return [left+s*u/512,top+s*v/512,s*d/512,s*d/256]
}
function reset(){
  cancelAnimationFrame(raf);
  state='idle';show.className='';document.body.classList.remove('crash');
  smart.className='smart';actor.style.clipPath='';actor.style.filter='';actor.style.translate='';
  for(const el of [veil,actor,foot,smart,stack,profile])el.style.opacity=0;
  $('.portrait').style.visibility='';$('.hint').style.visibility='';
  show.querySelectorAll('.shard').forEach(el=>el.remove());
}
function leave(){
  const finished=state==='done';
  show.close();reset();
  if(finished)target.focus({preventScroll:true});else persona.focus({preventScroll:true})
}
function ready(){
  state='profile';show.className='ready';smart.style.opacity=profile.style.opacity=1;
  actor.style.opacity=0;foot.style.opacity=0;veil.style.opacity=1;place(...zoomPos());
  smart.focus({preventScroll:true})
}
persona.onclick=()=>{
  if(state!=='idle')return;
  reset();target.classList.remove('broken');state='entrance';
  show.showModal();from=windowPos($('.portrait'));home=scrollY;
  if(reduced.matches){ready();return}
  $('.hint').style.visibility='hidden';
  const [x,y,w,h]=from;
  stack.style.width=w+'px';stack.style.height=h*.49+'px';
  animate(2030,t=>{
    const a=clamp(t/.65),z=clamp((t-.63)/.37),q=smooth(clamp(a/.14)),dest=walk(a);
    veil.style.opacity=smooth(clamp(t/.38));
    stack.style.opacity=(1-smooth(clamp((a-.12)/.52)))*q;
    stack.style.transform='translate('+(x-w*.5)+'px,'+(y+h*.01+40*a)+'px) scale('+(1-.2*a)+')';
    actor.style.opacity=q*(1-smooth(clamp(z*1.65)));
    foot.style.opacity=actor.style.opacity;
    if(q>.58)$('.portrait').style.visibility='hidden';
    smart.style.opacity=clamp(z*12);
    place(...blend(dest,zoomPos(),curve(z)),0,-Math.sin(Math.PI*z)*18);
    profile.style.opacity=smooth(clamp((z-.53)/.45))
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
  if(reduced.matches){state='done';leave();target.scrollIntoView({block:'center',behavior:'instant'});return}
  let release;
  animate(1430,t=>{
    const back=clamp((t-.32)/.62),z=smooth(clamp(t/.37)),stumble=clamp((t-.77)/.23);
    profile.style.opacity=1-smooth(clamp(t/.19));
    actor.style.opacity=smooth(clamp(t/.34));foot.style.opacity=actor.style.opacity;
    let grip=walk(1-.74*back);
    if(t>.77){
      actor.style.clipPath='polygon(0 0,100% 0,100% 30%,64% 30%,57% 42%,57% 46%,100% 46%,100% 100%,0 100%)';
      grip=pose(5,W()*.45+stumble*W()*.016,H()*.93,Math.min(H()*(.85-.035*stumble),W()*1.67));
      grip[1]-=H()*.085*(1-stumble*stumble);
      grip[0]-=H()*.015*(1-stumble);release=grip;
    }
    place(...blend(zoomPos(),grip,z),stumble*27,Math.sin(z*Math.PI)*14);
    smart.style.opacity=t>.77?1:1-clamp((t-.32)/.045)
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
  animate(1010,t=>{
    const progress=smooth(clamp(t/.86));
    scrollAt(mix(home,to,progress));
    const r=device.getBoundingClientRect();
    end=[r.x+r.width/2,r.y+r.height/2-(to-scrollY),w,h];
    actor.style.opacity=foot.style.opacity=1-smooth(clamp(t*2.15));
    actor.style.translate='0 '+(-progress*H()*.65)+'px';
    veil.style.opacity=1-smooth(clamp(t*1.8));
    let [x,y,d,e]=blend(start,end,t*t);
    const arc=Math.sin(t*Math.PI);
    const spin=27+354*t; d+=arc*w*.35;e+=arc*h*.35;
    const edge=(Math.abs(Math.cos(spin*Math.PI/180))*d+Math.abs(Math.sin(spin*Math.PI/180))*e)*.5;
    const center=Math.min(x+arc*W()*.065,W()-edge-8);
    place(center,y-arc*H()*.09,d,e,spin,Math.sin(t*6.28)*37)
  },()=>{actor.style.translate='';impact(end)})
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
function display(index,open=false){
  if(index<0||index>=pages.length)return;
  const backwards=index<current&&!open;
  const [num,title]=pages[index];
  const src=sheet(num),old=open?'assets/p1.webp':page.src;
  const token=++serial;
  flip?.cancel();
  current=index;
  enlarge(false);
  prev.disabled=index===0;next.disabled=index===pages.length-1;
  $('.controls span').textContent=num===920?'№ 23 · Памятка':'№ 23 · Задача 11';
  all('.chapters button').forEach((el,k)=>el.setAttribute('aria-pressed',String(k===index)));
  answer.hidden=index!==1;
  page.alt=num===920?'Задание 23. Памятка. Геометрия, основные формулы. Страница 920':'Задача 11. '+title+', страница '+num;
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
  page.src=sheet(pages[current][0]);
}
reader.onclose=()=>{settle();enlarge(false)};
$('.volume').onclick=$('.browse').onclick=()=>{
  display(0,true);
  pages.slice(1).forEach(([n])=>{new Image().src=sheet(n)});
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
