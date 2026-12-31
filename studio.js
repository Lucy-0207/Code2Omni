/* An additional inspection view over the same player; never replaces its controls. */
(()=>{function init(){
 const D=window.STUDIO_DATA;if(!D)return;
 const en=document.documentElement.lang.toLowerCase().startsWith('en');
 const tr=(a,b)=>en?b:a;
 const labels={speech:tr('语音字词','Speech'),motion:tr('视觉动作','Visual'),sound:tr('音效','Sound'),music:tr('音乐','Music')};
 const $=(s,x)=>x.querySelector(s), E=(tag,cl,txt)=>{let e=document.createElement(tag);if(cl)e.className=cl;if(txt)e.textContent=txt;return e};
 for(const [id,catalog] of Object.entries(D)){
 const fig=document.getElementById(id),v=fig&&$('.player video',fig),player=v&&v.closest('.player');
 if(!v||!player||$('.studio-grid',fig))continue;
 const base=player.closest('.duo')||player,container=base.parentNode;
 const grid=E('div','studio-grid'),left=E('div','studio-picture'),aside=E('aside','studio-reader');
 container.insertBefore(grid,base);grid.append(left,aside);left.append(base);
 // Legacy excerpts already shown immediately next to picture now become redundant,
 // but legacy timeline/cue controls and source download panels stay intact.
 const old=$('.live',fig),excerpt=$('.excerpt',fig);
 if(old)old.hidden=true;if(excerpt)excerpt.hidden=true;
 const head=E('div','studio-head'), badge=E('span','studio-badge',tr('源稿联动','SOURCE IN SYNC')),clock=E('time','studio-clock','0.000 s');
 head.append(badge,clock);aside.append(head);
 const overlay=E('div','film-event-overlay');overlay.hidden=true;player.append(overlay);
 const laneBox=E('div','film-timeline'), rowTitle=E('div','film-timeline-heading',tr('共享时间轴 · 点击事件跳转','Shared timeline · Select an event'));
 const scrub=E('input','film-scrub');scrub.type='range';scrub.min='0';scrub.max='1';scrub.step='.001';scrub.value='0';scrub.setAttribute('aria-label',tr('拖动播放进度','Scrub playback'));
 const lanes=E('div','film-lanes');laneBox.append(rowTitle,scrub,lanes);aside.append(laneBox);
 let laneNodes=[],laneDuration=0;
 function buildLanes(){lanes.replaceChildren();laneNodes=[];if(!cur?.synced){laneBox.hidden=true;return}laneBox.hidden=false;
 const maxEvent=Math.max(1,...cur.events.map(e=>e.b));
 laneDuration=Number.isFinite(v.duration)&&v.duration>0?v.duration:maxEvent;
 scrub.max=String(laneDuration);
 for(const [k,n] of Object.entries(labels)){
  const es=cur.events.filter(e=>e.track===k);if(!es.length)continue;
  const row=E('div','film-lane '+k),label=E('button','film-lane-label',n),rail=E('div','film-lane-rail');
  label.type='button';label.onclick=()=>{mode=mode===k?'all':k;keys='';paint()};
  for(const e of es){const mark=E('button','film-mark');mark.type='button';mark.tabIndex=-1;mark.style.left=(100*e.a/laneDuration)+'%';mark.style.width='max(3px,'+Math.max(0.25,100*(e.b-e.a)/laneDuration)+'%)';mark.title=e.label+' · '+e.a.toFixed(2)+' s';mark.setAttribute('aria-label',mark.title);mark.onclick=()=>seek(e.a);rail.append(mark);laneNodes.push([mark,e]);}
  const cursor=E('span','film-playhead');rail.append(cursor);row.append(label,rail);lanes.append(row)
 }
 }
 scrub.addEventListener('input',()=>{if(v.readyState>=1)v.currentTime=Number(scrub.value)});scrub.addEventListener('change',()=>{if(v.readyState<1)seek(Number(scrub.value))});
 v.addEventListener('loadedmetadata',()=>{if(cur)buildLanes()});
 const tabs=E('div','studio-tabs');aside.append(tabs);
 const title=E('div','studio-active-title'),code=E('div','studio-code'),refs=E('div','studio-events');
 const codeDrawer=E('details','film-code-drawer');codeDrawer.open=true;const summary=E('summary','film-code-summary',tr('当前事件的源代码','Source at the current event'));codeDrawer.append(summary,title,code);aside.append(refs,codeDrawer);
 let cur,mode='all',keys='',groupSignature='',buttons=[],raf=0,previousMode='';
 const mainBtn=E('button','studio-filter',tr('全部','All'));mainBtn.type='button';mainBtn.dataset.filter='all';tabs.append(mainBtn);
 for(const [k,n] of Object.entries(labels)){let b=E('button','studio-filter',n);b.type='button';b.dataset.filter=k;tabs.append(b)}
 const help=E('small','studio-note',tr('随播放器时间更新。点击事件定位；代码为源文件的选段。','Updates with playback. Click a cue to seek; code is excerpted from the source file.'));aside.append(help);
 function choose(){
 const src=v.getAttribute('src')||'',filename=src.split('/').pop().replace(/\.mp4(?:[?#].*)?$/,'');
 const lang=id==='train'?(/-en$/.test(filename)?'en':'zh'):(/en-v1|(?:-|_)en(?:\.|-)/i.test(src)?'en':'zh');
 const variant=(id==='train'||id==='concert')?filename:id;
 const family=catalog[lang]||catalog.zh;
 return {lang,variant,g:family?.[variant]||family?.[id]||Object.values(family||{})[0]};
 }
 function seek(t){const go=()=>{v.currentTime=t;v.play().catch(()=>{})};if(v.readyState<1){v.addEventListener('loadedmetadata',go,{once:true});v.preload='metadata';v.load()}else go()}
 tabs.addEventListener('click',e=>{let b=e.target.closest('button[data-filter]');if(!b)return;mode=b.dataset.filter;keys='';paint()});
 function updateGroup(){
 const x=choose(),signature=x.lang+'|'+x.variant;if(!x.g||signature===groupSignature)return;
 cur=x.g;groupSignature=signature;keys='';mode='all';buildLanes();
 badge.textContent=cur.synced?tr('源稿联动','SOURCE IN SYNC'):tr('源稿参考','SOURCE REFERENCE');
 help.textContent=cur.synced?tr('随播放时间显示当前事件。点击定位；代码为源文件节选。','Follows playback. Click to seek; source excerpts.'):tr('源文件的全片时钟与此节选偏移尚未核验，以下仅为源稿参考。','The original timebase and this clip offset were not verified. Source reference only.');
 for(const b of tabs.children)b.hidden=b.dataset.filter!=='all'&&!cur.events.some(e=>e.track===b.dataset.filter);
 // Sparse cue markers, downsampled to keep the list compact.
 refs.replaceChildren();buttons=[];
 if(cur.synced){
 const sparse=cur.events.filter(e=>e.track!=='speech'), all=sparse.length?sparse:cur.events;
 const step=Math.max(1,Math.ceil(all.length/7));
 for(let i=0;i<all.length;i+=step){let ev=all[i],b=E('button','studio-cue');b.type='button';b.append(E('time','',ev.a.toFixed(2)+'s'),E('span','',ev.label));b.title=ev.label;b.onclick=()=>seek(ev.a);refs.append(b);buttons.push([b,ev])}
 }
 }
 function syntax(s,root){let chunks=s.split(/("(?:[^"\\]|\\.)*"|<\/?[\w:]+|\b(?:true|false|null)\b)/g);chunks.forEach((t,i)=>{if(i%2){let p=E('span',t.startsWith('"')?'studio-string':'studio-tag',t);root.append(p)}else root.append(document.createTextNode(t))})}
 function paint(){
 updateGroup();if(!cur)return;
 let t=v.currentTime||0;clock.textContent=t.toFixed(3)+' s';
 if(cur.synced&&laneDuration){scrub.value=String(t);for(const c of lanes.querySelectorAll('.film-playhead'))c.style.left=Math.min(100,100*t/laneDuration)+'%';
 for(const [mark,event] of laneNodes)mark.classList.toggle('active',event.a<=t&&t<event.b);
 }
 for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.filter===mode));
 const avail=cur.events.filter(e=>mode==='all'||mode===e.track);
 let active=avail.filter(e=>e.a<=t+.0001&&t<e.b+.0001);
 if(!cur.synced)active=avail.slice(0,1);
 if(active.length&&mode==='all'){
 let seen=new Set; active=active.slice().reverse().filter(e=>!seen.has(e.track)&&seen.add(e.track)).reverse();
 }
 if(active.length>4)active=active.slice(-4);
 const visible=cur.synced?active.filter(e=>e.track==='speech'||e.track==='sound'||e.track==='motion'||e.track==='music'):[];overlay.hidden=!visible.length;
 const summaryLabel=visible.map(e=>labels[e.track]+' · '+e.label).join('  /  ');
 if(overlay.textContent!==summaryLabel)overlay.textContent=summaryLabel;
 
 const sig=groupSignature+'|'+mode+'|'+active.map(e=>e.a+':'+e.label+':'+e.track).join('~');
 buttons.forEach(([b,e])=>b.setAttribute('aria-current',String(t>=e.a&&t<e.b)));
 if(keys===sig)return;keys=sig;code.replaceChildren();
 title.textContent=active.length?tr('当前关联事件','ACTIVE EVENTS'):tr('当前无此类事件','NO ACTIVE EVENT');
 for(const e of active){let wrap=E('section','studio-snippet'),meta=E('div','studio-meta'),mark=E('span','studio-kind '+e.track,labels[e.track]||e.track);
 meta.append(mark,E('span','studio-file',e.file));wrap.append(meta,E('div','studio-event-label',e.label));let pre=E('pre','');let c=E('code','');syntax(e.code,c);pre.append(c);wrap.append(pre);code.append(wrap)}
 if(!active.length)code.append(E('div','studio-idle',tr('当前时刻没有对应的已核验事件。可继续播放，或点击下方时刻。','No verified event is active at this timestamp. Continue playback or choose a cue.')));
 }
 function tick(){paint();if(!v.paused)raf=requestAnimationFrame(tick)}
 v.addEventListener('playing',()=>{cancelAnimationFrame(raf);tick()});
 for(const event of ['timeupdate','seeked','seeking','loadedmetadata','pause','ended'])v.addEventListener(event,paint);
 new MutationObserver(()=>{groupSignature='';paint()}).observe(v,{attributes:true,attributeFilter:['src']});
 paint();
 }
 }
 // The archive's existing inline script registers its DOMContentLoaded handler before
 // this file. A microtask also handles insertion order in generated locale pages.
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>queueMicrotask(init));else queueMicrotask(init);
})();
