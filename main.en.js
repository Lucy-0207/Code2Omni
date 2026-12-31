'use strict';
(()=>{
const $=(selector,scope=document)=>scope.querySelector(selector);
const $$=(selector,scope=document)=>[...scope.querySelectorAll(selector)];
function symbol(btn,name,label){
  $('svg',btn).innerHTML=document.getElementById('i-'+name).innerHTML;
  btn.setAttribute('aria-label',label);
  btn.title=label;
}
function time(t){
  return [Math.floor(t/60),Math.floor(t%60)].map(v=>String(v).padStart(2,'0')).join(':')
}
const controller=new Map();
const media=$$('audio, video');
function silenceOthers(v){media.forEach(w=>{if(w!==v&&!w.paused)w.pause()})}
const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(!isIntersecting && !target.paused && !document.fullscreenElement && !target.webkitDisplayingFullscreen)target.pause();
}));
for(const v of media){
  v.addEventListener('play',()=>silenceOthers(v));
  observer.observe(v);
}
for(const box of $$('.player')){
 const v=$('video',box), fig=box.closest('.case'), seek=$('.seek',box), playBtn=$('.toggle',box);
 const wall=box.classList.contains('wall');
 const clocks=[$('.elapsed',box),$('.length',box)];
 let end=null,timer,frame=0,markTimes=[],pending=null,version=0;
 const duration=()=>isFinite(v.duration)?v.duration:Number(seek.max);
 const dt=()=>pending??v.currentTime;
 const notice=$('.error',box);
 function draw(){
   const t=dt(),d=duration();
   seek.value=t;
   seek.style.setProperty('--pos',Math.min(100,t/d*100)+'%');
   seek.setAttribute('aria-valuetext',t.toFixed(2)+' seconds of '+d.toFixed(2)+' seconds');
   clocks[0].textContent=time(t);
   clocks[1].textContent=time(d);
 }
 function ticks(){
   $('.ticks',box).innerHTML=markTimes.map(t=>'<i style="left:'+(100*t/duration())+'%"></i>').join('');
 }
 function update(){
   frame=0;
   if(v.paused)return;
   if(end!=null&&pending==null&&v.currentTime>=end){
     const stop=end;end=null;v.pause();v.currentTime=stop;
   }
   draw();
   if(!v.paused)frame=requestAnimationFrame(update);
 }
 function show(){
   box.classList.remove('idle');
   clearTimeout(timer);
   if(!v.paused)timer=setTimeout(()=>box.classList.add('idle'),2800)
 }
 function play(){
   if(v.ended){end=null;v.currentTime=0}
   silenceOthers(v);notice.textContent='';
   v.play().catch(e=>{
     if(e.name!=='AbortError'){
       notice.textContent='Playback failed. Try again or open the film directly. ';
       const link=document.createElement('a');link.href=v.src;link.textContent='Open MP4 ↗';notice.append(link);
     }
   })
 }
 function go(t,until=null){
   end=until;
   const desired=Math.max(0,Math.min(t,duration()));
   box.classList.add('begun');
   if(v.readyState===0){
     pending=desired;
     if(v.preload==='none'||v.networkState===v.NETWORK_NO_SOURCE){v.preload='auto';v.load()}
     v.currentTime=desired;
   }else{pending=null;v.currentTime=desired}
   draw();
 }
 function playAt(t,until=null){
   const rect=v.getBoundingClientRect();
   if(rect.bottom<130 || rect.top>innerHeight-100)box.scrollIntoView({block:'center',behavior:'instant'});
   go(t,until);play()
 }
 function toggle(){if(v.paused)play();else v.pause()}
 function sound(){
   $$('.audio-toggle',box).forEach(b=>{
     symbol(b,v.muted?'muted':'sound',v.muted?'Unmute':'Mute');
     if($('span',b))$('span',b).textContent=v.muted?'Unmute':'Sound on';
   });
   const start=$('.watch span',box);if(start)start.textContent=v.muted?'Play muted':'Play with sound';
 }
 async function fullscreen(){
   try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else if(box.requestFullscreen)await box.requestFullscreen();
    else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();
   }catch{v.controls=true}
 }
 function loadVariant(name,d){
   if(name===box.dataset.file)return;
   const running=!v.paused, started=box.classList.contains('begun');
   const t=v.ended?0:Math.min(dt(),Math.max(0,d-.06));
   v.pause();end=null;pending=null;
   box.dataset.file=name;seek.max=d;
   v.poster='stills/'+name+'.jpg';v.src='media/'+name+'.mp4';
   if(fig.id!=='train')$('.source-panel img',fig).src=v.poster;
   const id=++version;
   if(started){pending=t;v.preload='auto';v.load();v.currentTime=t;if(running)play()}
   notice.textContent='';
   queueMicrotask(()=>{if(id===version){draw();ticks()}})
 }
 controller.set(v,{playAt,go,loadVariant});
 v.controls=false;
 v.setAttribute('aria-keyshortcuts','Space ArrowLeft ArrowRight M F');
 v.title='Space to play or pause · Left and right arrows to seek · M to mute · F for fullscreen';
 v.addEventListener('loadedmetadata',()=>{
   seek.max=v.duration;
   if(pending!==null){const pos=pending;pending=null;v.currentTime=pos}
   draw();ticks();
 });
 v.addEventListener('play',()=>{
   if(document.activeElement?.matches('.watch,.largeplay')&&box.contains(document.activeElement))v.focus({preventScroll:true});
   box.classList.add('begun');show();symbol(playBtn,'pause','Pause');
   if(!frame)frame=requestAnimationFrame(update)
 });
 v.addEventListener('pause',()=>{show();symbol(playBtn,'play','Play');draw()});
 v.addEventListener('ended',()=>{
   end=null;box.classList.remove('begun');
   if(wall){v.load();seek.value=0;draw()}
 });
 v.addEventListener('timeupdate',()=>{
   if(end!=null&&pending==null&&!v.paused&&v.currentTime>=end){
     const stop=end;end=null;v.pause();v.currentTime=stop;
   }
   if(v.paused)draw()
 });
 v.addEventListener('volumechange',sound);
 $('.full',box).onclick=fullscreen;
 document.addEventListener('fullscreenchange',()=>{
   const fs=document.fullscreenElement===box;
   symbol($('.full',box),fs?'exit':'full',fs?'Exit fullscreen':'Enter fullscreen');show()
 });
 $$('.watch,.toggle,.largeplay,video',box).forEach(b=>b.addEventListener('click',toggle));
 $$('.audio-toggle',box).forEach(b=>b.onclick=()=>{v.muted=!v.muted;sound()});
 seek.addEventListener('input',()=>go(Number(seek.value)));
 box.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey)return;
   const k=e.key.toLowerCase();
   if(e.target===seek&&k.startsWith('arrow')){
     e.preventDefault();go(dt()+(k==='arrowright'||k==='arrowup'?1:-1));return;
   }
   if((k===' '||k==='enter')&&e.target.closest('a,button'))return;
   const action={' ':toggle,enter:toggle,k:toggle,m:()=>v.muted=!v.muted,f:fullscreen,arrowright:()=>go(dt()+5),arrowleft:()=>go(dt()-5)}[k];
   if(typeof action==='function'){e.preventDefault();action();show()}
 });
 for(const event of ['pointermove','pointerdown','focusin'])box.addEventListener(event,show);

 if(fig&&window.initCues)markTimes=window.initCues(fig,v,playAt);
 ticks();sound();draw()
}
for(const fig of $$('.case')){
 const v=$('video',fig),api=controller.get(v);
 const value=key=>$('[data-'+key+'][aria-pressed=true]',fig)?.dataset[key];
 function note(){
   if(fig.id==='concert'){
     const piece=value('track')==='swan'?'Tchaikovsky, Swan Lake · Dance of the Swans':'Mozart, Eine kleine Nachtmusik in G major · K. 525';
     $('.selection',fig).textContent=piece+'  /  '+(value('part')==='flute'?'Flute handoff · 17.750–24.125 s':'Ensemble · 44.000–60.000 s')
   }
 }
 for(const btn of $$('.options button',fig))btn.onclick=()=>{
   for(const b of $$('button',btn.parentNode))b.setAttribute('aria-pressed',String(b===btn));
   if(btn.dataset.view){
     const isSrc=btn.dataset.view==='source';
     if(isSrc)v.pause();
     else $$('audio',fig).forEach(a=>a.pause());
     $('.film-panel',fig).hidden=isSrc;
     $('.source-panel',fig).hidden=!isSrc;
   }else if(fig.id==='train'){
     api.loadVariant(value('weather')+'-'+value('lang'),10.24);
   }else if(fig.id==='concert'){
     const name=value('track'),flute=value('part')==='flute';
     api.loadVariant(flute?'flute'+name[0].toUpperCase()+name.slice(1):name,flute?6.375:16);
     note()
   }
 };
 note()
}
for(const b of $$('[data-goto]'))b.onclick=()=>{
 $('#typewriter [data-view=film]').click();
 const video=$('#typewriter video');video.pause();
 controller.get(video).go(+b.dataset.goto);$('#typewriter').scrollIntoView();video.focus({preventScroll:true})
};
const menu=$('nav button'),toc=$('#toc');
function reveal(on){
 toc.hidden=!on;
 menu.setAttribute('aria-expanded',on);
 symbol(menu,on?'close':'menu',on?'Close contents':'Open contents');
}
menu.onclick=()=>reveal(toc.hidden);
document.addEventListener('click',e=>{if(!menu.contains(e.target))reveal(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!toc.hidden){reveal(false);menu.focus()}});
$('nav').addEventListener('focusout',e=>{if(e.relatedTarget&&!$('nav').contains(e.relatedTarget))reveal(false)});
const links=$$('.jump a'), targets=links.map(a=>$(a.hash));
const bar=$('.progress');
function progress(){
 const y=scrollY+innerHeight*.29;
 const current=targets.filter(t=>t.offsetTop<=y).length-1;
 links.forEach((a,i)=>{if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
 bar.style.width=Math.max(0,Math.min(100,(scrollY-targets[0].offsetTop)/(targets.at(-1).offsetTop-targets[0].offsetTop)*100))+'%'
}
addEventListener('scroll',progress,{passive:true});addEventListener('resize',progress);progress()
})();
