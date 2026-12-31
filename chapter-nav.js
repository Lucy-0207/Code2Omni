
(()=>{'use strict';
const page=document.body.dataset.chapter, en=document.documentElement.lang.startsWith('en'), suffix=en?'.en.html':'.html';
const anchorMap={enables:'enables',joint:'enables',sync:'enables',sewing:'enables',xiaoman:'enables',edit:'enables',vocal:'enables',friends:'enables',reuse:'enables',concert:'enables',convert:'enables',postcard:'enables','pc-svg':'enables','pc-out':'enables','extra-showcases':'enables',works:'works',representation:'works',skill:'works',render:'works',typewriter:'works','carmen-study':'showcase',showcase:'showcase',finale:'showcase'};
const currentHash=()=>decodeURIComponent(location.hash.slice(1));
function legacy(){const target=anchorMap[currentHash()];if(page==='index'&&target&&target!==page){location.replace(target+suffix+location.hash);return true}return false}
if(legacy())return;
const side=document.getElementById('chapter-sidebar'), btn=document.querySelector('.mobile-nav-toggle'),bar=document.querySelector('.chapter-progress');
function open(on){side?.classList.toggle('is-open',on);btn?.setAttribute('aria-expanded',String(on));if(on)update()}
btn?.addEventListener('click',()=>open(btn.getAttribute('aria-expanded')!=='true'));
side?.addEventListener('click',e=>{if(e.target.closest('a'))open(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){open(false);btn?.focus()}});
document.addEventListener('click',e=>{if(btn&&side&&!btn.contains(e.target)&&!side.contains(e.target))open(false)});
const anchors=[...document.querySelectorAll('.chapter-subnav a[data-section]')];
const nav=anchors[0]?.parentElement;
let active='',pending=false;
function paintGlass(link){
  if(!nav||!link||!link.offsetHeight)return;
  const y=link.offsetTop, h=link.offsetHeight;
  nav.style.setProperty('--glass-top',y+'px');
  nav.style.setProperty('--glass-height',h+'px');
  nav.classList.add('glass-ready');
}
function repaint(){pending=false;const top=scrollY+Math.min(180,innerHeight*.25);const list=anchors.map(a=>[a,document.getElementById(a.dataset.section)]).filter(x=>x[1]);let found=list[0]?.[0];
for(const [a,t] of list)if(t.getBoundingClientRect().top+scrollY<=top)found=a;
if(list.length&&scrollY>0&&scrollY+innerHeight>=document.documentElement.scrollHeight-4)found=list.at(-1)[0];
active=found?.dataset.section||'';anchors.forEach(a=>{if(a===found){if(a.getAttribute('aria-current')!=='location')a.setAttribute('aria-current','location')}else if(a.hasAttribute('aria-current'))a.removeAttribute('aria-current')});paintGlass(found);
if(bar)bar.style.width=Math.min(100,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)*100))+'%';
}
function update(){if(!pending){pending=true;requestAnimationFrame(repaint)}}
addEventListener('scroll',update,{passive:true});addEventListener('resize',update);addEventListener('hashchange',()=>{legacy();update()});addEventListener('load',()=>{if(currentHash()==='extra-showcases')document.getElementById('extra-showcases')?.scrollIntoView({block:'start',behavior:'instant'});update()});repaint();
document.querySelector('[data-locale-link]')?.addEventListener('click',e=>{const a=e.currentTarget;const h=currentHash();const id=document.getElementById(h)?h:active;if(id)a.href=a.href.split('#')[0]+'#'+encodeURIComponent(id)});
})();
