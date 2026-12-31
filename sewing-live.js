(function(){
 const d=window.SEW_LIVE, f=document.querySelector('#sewing');if(!d||!f)return;
 const v=f.querySelector('video'), player=f.querySelector('.player'), stage=player.parentNode;if(!v||!player)return;
 const el=(tag,cl,txt)=>{const e=document.createElement(tag);if(cl)e.className=cl;if(txt)e.textContent=txt;return e};
 const grid=el('div','sew-live-grid');stage.insertBefore(grid,player);grid.append(player);
 const side=el('aside','sew-live-evidence');grid.append(side);
 const head=el('div','sew-live-flag');head.append(el('span','', 'LIVE / SOURCE'),el('span','sew-live-time','0.000 s'));side.append(head);
 const lanes=el('div','sew-live-lanes');grid.after(lanes);
 const names={speech:'语音字位',visual:'视觉动作',sound:'音效事件'};
 const refs={speech:'lockstitch.svg',visual:'stitch.mjs',sound:'lockstitch.svg'};
 const row={};const pointers=[];
 function seek(t){const go=()=>{v.currentTime=t;v.play().catch(()=>{})};if(v.readyState<1){v.addEventListener('loadedmetadata',go,{once:true});v.load()}else go()}
 for(const k of Object.keys(names)){
  const block=el('div','sew-live-block');const label=el('div','sew-live-label');label.append(el('span','',names[k]),el('small','',refs[k]));block.append(label,el('div','sew-live-now',''),el('pre',''));side.append(block);row[k]=block;
  const lane=el('div','sew-live-lane'),track=el('div','sew-live-track');lane.append(el('span','sew-live-lane-label',names[k]),track);lanes.append(lane);
  for(const ev of d[k]){const b=el('button','sew-live-event');b.setAttribute('data-track',k);b.style.left=(100*ev.start/d.duration)+'%';b.style.width=(100*(ev.end-ev.start)/d.duration)+'%';b.title=ev.label+' '+ev.start.toFixed(3)+' s';b.setAttribute('aria-label',b.title);b.onclick=()=>seek(ev.start);b._ev=ev;track.append(b)}
  const cursor=el('i','sew-live-cursor');track.append(cursor);pointers.push(cursor)
 }
 lanes.append(el('p','sew-live-note','点击轨道定位影片；随播放刷新真实字位、动作和声音事件。动作标记为关键时刻（区间为示意高亮，不代表动作持续时间）。'));
 function update(){
  const t=v.currentTime||0;head.querySelector('.sew-live-time').textContent=t.toFixed(3)+' s';
  for(const k of Object.keys(names)){const active=d[k].find(e=>e.start<=t&&t<e.end),at=[...d[k]].reverse().find(e=>e.start<=t)||d[k][0],e=active||at;
    row[k].classList.toggle('active',!!active);row[k].querySelector('.sew-live-now').textContent=(active?'● ':'')+e.label;row[k].querySelector('pre').textContent=refs[k]+':'+e.line+'\n'+(e.code.length>175?e.code.slice(0,175)+' …（节选）':e.code);
  }
  for(const b of lanes.querySelectorAll('button')) b.classList.toggle('active',b._ev.start<=t&&t<b._ev.end);
  for(const p of pointers)p.style.left=(Math.min(100,100*t/d.duration))+'%';
 }
 v.addEventListener('timeupdate',update);v.addEventListener('seeked',update);v.addEventListener('loadedmetadata',update);update()
})();
