(()=>{
const en=document.documentElement.lang.startsWith("en"),tr=(a,b)=>en?b:a;
const A=window.WORKBENCH_ASSETS,D=window.STUDIO_DATA;
const labels={motion:tr("画面","Visual"),speech:tr("旁白","Speech"),music:tr("音乐","Music"),sound:tr("音效","Foley"),mix:tr("成片声音","Film audio"),keys:tr("琴与贝斯","Keys & bass"),drum:tr("鼓轨","Drums")};
const colors={motion:"#7375bb",speech:"#477ba9",music:"#a8843e",sound:"#c07967",mix:"#8195b0",keys:"#567ab7",drum:"#9468b7"};
const E=(tag,cls,s)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(s!==undefined)e.textContent=s;return e};
const B=(cls,s,on)=>{const b=E("button",cls,s);b.type="button";if(on)b.addEventListener("click",on);return b};
const $=(s,p=document)=>p.querySelector(s);
const safeTime=t=>Number(t).toFixed(3);
const basename=s=>s.split("/").pop();
function init(){
for(const [id,group] of Object.entries(D||{})){
 const fig=document.getElementById(id),player=fig&&$(".player",fig),v=player&&$("video",player);
 if(!v||player.classList.contains("wb-player"))continue;
 const film=$(".film-panel",fig),caption=$("figcaption",fig),headTitle=caption?.firstElementChild?.textContent?.trim()||id,srcBtn=$('[data-view="source"]',fig),filmBtn=$('[data-view="film"]',fig);
 fig.classList.add("case-workbench");player.classList.add("wb-player");if(id==="xiaoman")fig.classList.add("wb-xiaoman");
 const bar=E("header","wb-heading"),title=E("div","wb-title",headTitle),right=E("div","wb-heading-actions"),badge=E("span","wb-state",tr("共享时间轴","Shared timeline")),sourceButton=B("wb-action",tr("完整源稿 ↗","Source & assets ↗"),()=>srcBtn?.click());
 right.append(badge,sourceButton);bar.append(title,right);
 const main=E("div","wb-main"),screen=E("div","wb-screen"),codePanel=E("aside","wb-code"),codeHead=E("div","wb-code-head"),filename=E("span","wb-filename","SVG"),codeTime=E("time","wb-code-clock","0.000 s"),cards=E("div","wb-code-cards"),sub=E("div","wb-code-note");
 codeHead.append(filename,codeTime);codePanel.append(codeHead,cards,sub);
 const large=$(".largeplay",player);screen.append(v);if(large)screen.append(large);
 main.append(codePanel,screen);player.prepend(bar,main);
 const control=$(".controlbar",player),seek=$(".seek",player);
 const time=E("output","wb-exact"),reset=B("wb-pill",tr("↺","↺"),()=>go(0,false)),rate=B("wb-pill","1×",()=>{v.playbackRate=v.playbackRate===1?.5:1;rate.textContent=v.playbackRate+"×"}),filter=B("wb-pill",tr("全部事件","All events"),()=>{mode="all";sig="";paint()});
 reset.setAttribute("aria-label",tr("回到开头","Restart"));rate.setAttribute("aria-label",tr("切换播放速度","Toggle playback speed"));
 control.classList.add("wb-bar");control.insertBefore(reset,control.children[1]);control.insertBefore(time,seek.closest(".scrub"));control.append(filter,rate);
 const compareRow=E("div","wb-compare-row");compareRow.hidden=true;player.append(compareRow);const timeline=E("div","wb-timeline"), ruler=E("div","wb-ruler"),rlabels=E("div","wb-ruler-label",tr("时间轴","Timeline")),rtrack=E("div","wb-ruler-track"),marks=E("div","wb-chapter-rail"),classes=E("div","wb-tracks"),note=E("div","wb-track-note"),thumbs=E("div","wb-thumbs");
 ruler.append(rlabels,rtrack);timeline.append(ruler,marks,classes,note);player.append(timeline);
 player.after(thumbs);
 const tip=E("div","wb-instruction",tr("点选镜头、源码或时间轴定位；彩色轨道对应真实事件，波形来自实际录音。","Click a shot, source excerpt or timeline to seek. Colored lanes show actual events; waveforms come from audio."));
 thumbs.after(tip);
 let asset=null,cur=null,variant="",mode="all",sig="",duration=1,cueNodes=[],laneNodes=[],cursorNodes=[],raf=0,limit=null,focusEvent=null,activeIndex=-1;
 function getVariant(){const s=v.getAttribute("src")||"",n=basename(s.split("?")[0]).replace(/\.mp4$/,"");let lang=s.includes("en-v1/")||/-en\.mp4/.test(s)?"en":"zh";
 if(id==="concert")lang=en?"en":"zh";const key=(id==="train"||id==="concert")?n:id;return {s,lang,key,g:group[lang]?.[key]||group.zh?.[key]} }
 function go(t,play=true,end=null){limit=end;focusEvent=null;let x=Math.max(0,Math.min(t,duration));seek.value=x;seek.dispatchEvent(new Event("input",{bubbles:true}));
 const commit=()=>{v.currentTime=x;if(play&&v.paused)$(".toggle",player)?.click();paint()};
 if(v.readyState>=1)commit();else{v.addEventListener("loadedmetadata",commit,{once:true});v.preload="auto";if(v.networkState===0)v.load()}
 if(play&&v.paused)$(".toggle",player)?.click();paint()}
 function pick(c,play=true){go(c.t,play,c.end||null)}
 function rulerBuild(){rtrack.replaceChildren();const inc=duration<=12?2:duration<=20?4:duration<=32?5:10;
 for(let t=0;t<duration-Math.max(.7,inc*.4);t+=inc){let p=E("span","",t+"s");p.style.left=100*t/duration+"%";rtrack.append(p)}
 let end=E("span","wb-end",duration.toFixed(1)+"s");rtrack.append(end);
 }
 function row(key,arr,isWave=false){const r=E("div","wb-track-row"),label=B("wb-lane-name",labels[key]||key,()=>{if(!isWave){mode=mode===key?"all":key;focusEvent=null;sig="";paint()}}),rail=E("div","wb-lane");
 label.style.setProperty("--track",colors[key]||"#bcc");r.style.setProperty("--track",colors[key]||"#bcc");
 if(isWave){label.disabled=true;label.title=tr("实际音频波形","Actual audio waveform");let svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 1000 48");svg.setAttribute("preserveAspectRatio","none");svg.setAttribute("aria-hidden","true");
 let path=document.createElementNS(svg.namespaceURI,"path"),str="";
 arr.forEach((a,i)=>{if(!a)return;let x=1000*i/arr.length;str+="M"+x.toFixed(2)+" "+(24-a[0]*23).toFixed(2)+"V"+(24-a[1]*23).toFixed(2)});
 path.setAttribute("d",str);svg.append(path);rail.append(svg);
 rail.tabIndex=0;rail.setAttribute("role","slider");rail.setAttribute("aria-label",(labels[key]||key)+" "+tr("时间位置","time position"));rail.setAttribute("aria-valuemin","0");rail.setAttribute("aria-valuemax",String(duration));rail.setAttribute("aria-valuenow","0");
 const jumpAt=ev=>{const b=rail.getBoundingClientRect();go((ev.clientX-b.left)/b.width*duration,false)};
 rail.addEventListener("pointerdown",ev=>{rail.setPointerCapture(ev.pointerId);jumpAt(ev)});rail.addEventListener("pointermove",ev=>{if(rail.hasPointerCapture(ev.pointerId))jumpAt(ev)});
 rail.addEventListener("keydown",ev=>{if(ev.key==="ArrowLeft"||ev.key==="ArrowRight"){ev.preventDefault();go((v.currentTime||0)+(ev.key==="ArrowRight"?1:-1),false)}});
 }else for(const evt of arr){const m=B("wb-event","",ev=>{ev.stopPropagation();focusEvent=evt;go(evt.a,true);focusEvent=evt;sig="";paint()});m.style.left=(100*evt.a/duration)+"%";m.style.width="max(2px,"+(100*Math.max(.01,evt.b-evt.a)/duration)+"%)";m.title=evt.label+" · "+safeTime(evt.a)+" s";m.setAttribute("aria-label",m.title);m.tabIndex=-1;rail.append(m);laneNodes.push([m,evt])}
 const c=E("span","wb-cursor");rail.append(c);cursorNodes.push(c);r.append(label,rail);classes.append(r)}
 function remapStem(a){const dst=Array(900).fill(null);for(let i=0;i<900;i++){let t=i*duration/900,off=t>=22.24&&t<27.24?t-22.24:(t>=30.92&&t<35.92?t-30.92+5:-1);if(off>=0)dst[i]=a[Math.min(a.length-1,Math.floor(off/10*a.length))]}return dst}
 function variantBuild(){
 const x=getVariant();if(x.s===variant&&asset)return;variant=x.s;cur=x.g;asset=A?.[x.s];if(!asset||!cur)return;duration=asset.duration;
 mode="all";sig="";focusEvent=null;limit=null;cueNodes=[];laneNodes=[];cursorNodes=[];classes.replaceChildren();thumbs.replaceChildren();marks.replaceChildren();rulerBuild();
 badge.textContent=cur.synced?tr("真实时间轴","Linked timeline"):tr("源稿参考","Source reference");
 const label=E("span","wb-chapter-label",tr("镜头","Shots")),rail=E("div","wb-chapter-blocks");marks.append(label,rail);
 const cues=asset.cues,first=cues[0]?.t||0;
 compareRow.replaceChildren();const pairs=cues.filter(x=>x.end);
 if(pairs.length){compareRow.hidden=false;compareRow.append(E("span","wb-compare-label",tr("对照试听","Compare listening")));for(let i=0;i<pairs.length;i++){const cc=pairs[i],b=B("wb-ab",String.fromCharCode(65+i)+" · "+(en?cc.label:(cc.labelZh||cc.label)),()=>pick(cc));b.dataset.start=cc.t;b.dataset.end=cc.end;compareRow.append(b)}
  compareRow.append(E("span","wb-ab-note",id==="xiaoman"?tr("每段 5 秒，同一合奏","5 s each · same passage"):id==="friends"?tr("同一句干声","Same dry voice"):tr("同一旋律与伴奏","Same melody & accompaniment")))
 }else compareRow.hidden=true;
 if(first>0){const p=B("wb-chapter",tr("开场","Intro"),()=>go(0));p.style.flexGrow=String(first);p.dataset.t=0;rail.append(p)}
 cues.forEach((c,i)=>{
  const l=en?c.label:(c.labelZh||c.label),b=B("wb-shot","",()=>pick(c));
  const img=E("img","");img.src=c.img;img.alt="";img.loading="lazy";
  const meta=E("span","wb-shot-meta");meta.append(E("strong","",l),E("time","",safeTime(c.t)+" s"));b.append(img,meta);thumbs.append(b);
  const ch=B("wb-chapter",l,()=>pick(c));ch.style.flexGrow=String(Math.max(.05,(cues[i+1]?.t||duration)-c.t));ch.title=l+" · "+safeTime(c.t)+"s";rail.append(ch);cueNodes.push([b,ch,c])
 });
 const c=E("span","wb-cursor");rail.append(c);cursorNodes.push(c);
 if(cur.synced)for(const k of ["motion","speech","music","sound"]){const es=cur.events.filter(e=>e.track===k);if(es.length)row(k,es)}
 if(asset.stems?.keys){row("keys",remapStem(asset.stems.keys),true);row("drum",remapStem(asset.stems.drum),true)}
 else if(asset.stems?.speech){row("speech",asset.stems.speech,true);row("sound",asset.stems.sound,true)}
 row("mix",asset.wave,true);
 note.textContent=cur.synced?tr("事件条 = 已解析时间依赖 · 波形 = 实际声音采样","Event bars = resolved timing · Waveforms = sampled audio"):tr("选段偏移未核验：仅展示源稿参考与实际成片音频，不将两者误作精确同步。","Clip offset not verified; source for reference only, waveform from the actual film.");
 }
 function compact(s){let line=s.split("\n").map(x=>x.trim()).filter(Boolean);let tag=line.find(x=>x.startsWith("<"))||line[0]||"";
 if(tag==="{"||tag==="["){return line.slice(0,5).join(" ")+(line.length>5?" …":"")}
 if(tag.length>150){let n=tag.match(/^<[^\s>]+/),attrs=[...tag.matchAll(/(?:^|\s)([\w:-]+)="([^"]*)"/g)];let keep=attrs.filter(x=>["id","begin","omni:begin","gain","dur","instrument","midi","source","attributeName"].includes(x[1])).slice(0,4);if(n&&keep.length)tag=n[0]+" "+keep.map(x=>x[1]+'="'+x[2]+'"').join(" ")+" …>";else tag=tag.slice(0,145)+"…"}
 let aux=line.find(x=>x.startsWith("#"));return tag+(aux?"\n"+aux:"")}
 function syntax(s,el){const chunks=s.split(/("(?:[^"\\]|\\.)*"|<\/?[\w:]+)/g);for(let i=0;i<chunks.length;i++){if(i%2){el.append(E("span",chunks[i].startsWith('"')?"wb-string":"wb-tag",chunks[i]))}else el.append(document.createTextNode(chunks[i]))}}
 function paint(){
 variantBuild();if(!asset||!cur)return;
 let t=v.currentTime||0;time.textContent=safeTime(t)+" / "+safeTime(duration)+" s";codeTime.textContent=safeTime(t)+" s";
 for(const c of cursorNodes){c.style.left=Math.min(100,100*t/duration)+"%";if(c.parentElement.getAttribute("role")==="slider")c.parentElement.setAttribute("aria-valuenow",String(Math.round(t*1000)/1000))}
 for(const [m,e] of laneNodes)m.classList.toggle("is-active",t>=e.a&&t<e.b);
 for(let i=0;i<cueNodes.length;i++){const [b,ch,c]=cueNodes[i],next=cueNodes[i+1]?.[2]?.t??duration+.001,on=t>=c.t&&t<next;b.setAttribute("aria-current",String(on));ch.setAttribute("aria-current",String(on))}
 for(const b of compareRow.querySelectorAll(".wb-ab"))b.setAttribute("aria-pressed",String(t>=Number(b.dataset.start)&&t<Number(b.dataset.end)));
 filter.textContent=mode==="all"?tr("全部事件","All events"):(labels[mode]||mode);
 let list=cur.events.filter(e=>mode==="all"||e.track===mode),active=list.filter(e=>e.a<=t+.0001&&e.b>t);let chosen=[],seen=new Set;
 if(focusEvent&&Math.abs(t-focusEvent.a)<.25){chosen.push(focusEvent);seen.add(focusEvent.track)}
 for(const e of active.slice().reverse())if(!seen.has(e.track)){seen.add(e.track);chosen.push(e)}
 if(!chosen.length){let closest=list.slice().sort((a,b)=>Math.abs(a.a-t)-Math.abs(b.a-t))[0];if(closest){chosen.push(closest);seen.add(closest.track)}}
 if(mode==="all"&&cur.synced){for(const k of ["motion","music","sound","speech"]){if(chosen.length>=3)break;if(seen.has(k))continue;const near=list.filter(e=>e.track===k).sort((a,b)=>Math.abs(a.a-t)-Math.abs(b.a-t))[0];if(near){chosen.push(near);seen.add(k)}}}
 if(chosen.length<3&&cur.synced&&["xiaoman","vocal","concert"].includes(id)){const nearby=list.filter(e=>e.track==="music"&&!chosen.includes(e)).sort((a,b)=>Math.abs(a.a-t)-Math.abs(b.a-t));if(nearby[0])chosen.push(nearby[0])}
 chosen=chosen.slice(0,3);
 const next=variant+"|"+mode+"|"+chosen.map(e=>e.a+":"+e.track+":"+e.label+":"+(t>=e.a&&t<e.b)).join("|");if(next===sig)return;sig=next;cards.replaceChildren();
 filename.textContent=chosen[0]?.file?.split(" · ")[0]||tr("源稿","Source");sub.textContent=cur.synced?tr("关键属性节选 · 点击跳到对应事件","Key attributes · click to seek"):tr("参考源码 · 未核验选段偏移","Reference source · offset unverified");
 if(!chosen.length)cards.append(E("span","wb-empty",tr("此时暂无事件","No event at this time")));
 for(const e of chosen){const b=B("wb-snippet","",()=>{if(cur.synced)go(e.a)});b.style.setProperty("--track",colors[e.track]||"#cbd");b.title=e.code;
 let m=E("span","wb-snippet-meta");m.append(E("b","",labels[e.track]||e.track),E("span","",e.file?.split(" · ").at(-1)||""),E("span","wb-event-state",cur.synced?(t>=e.a&&t<e.b?tr("当前","Now"):tr("邻近","Nearby")):tr("参考","Ref.")),E("time","",safeTime(e.a)+"s"));
 const titleText=!en&&id==="xiaoman"?({"Full mix":"完整混音","Drum muted":"关闭鼓轨"}[e.label]||e.label):e.label;const label=E("span","wb-snippet-label",titleText),code=E("code","");syntax(compact(e.code),code);b.append(m,label,code);
 if(!cur.synced)b.disabled=true;cards.append(b)}
 }
 const tick=()=>{paint();if(!v.paused){if(limit&&v.currentTime>=limit-.005){v.pause();limit=null;return}raf=requestAnimationFrame(tick)}};
 v.addEventListener("playing",()=>{cancelAnimationFrame(raf);tick()});for(const e of ["timeupdate","pause","ended","seeked","loadedmetadata","seeking"])v.addEventListener(e,paint);
 new MutationObserver(()=>{variant="";variantBuild();paint()}).observe(v,{attributes:true,attributeFilter:["src"]});
 paint();
}
for(const a of document.querySelectorAll(".locale-switch,[data-language-switch],nav a")){const href=a.getAttribute("href");if(location.pathname.includes("case-preview")&&href&&/^index(?:\.en)?\.html(?:#.*)?$/.test(href))a.setAttribute("href",href.replace(/index(\.en)?\.html/,"case-preview$1.html"))}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(init,100));else setTimeout(init,100);
})();