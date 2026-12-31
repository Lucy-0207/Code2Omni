/* Visual summaries complement the original paragraphs; no new scientific
   claims or external media. Works for the Chinese and English editions. */
(()=> {
 const lang=()=>/^en/i.test(document.documentElement.lang||'')?'en':'zh';
 const element=(tag,cls)=>{let e=document.createElement(tag);e.className=cls||'';return e}
 const figures=()=>{
 const works=document.getElementById('works');
 if(!works||works.querySelector('.principle-summary'))return;
 const en=lang()==='en', d=en?[
 ['01 / REPRESENTATION','Define the content','Objects, synthesis parameters and explicit event references.','representation'],
 ['02 / AUTHORING','Compose the scene','Skill guidance shapes how content and temporal dependencies are written.','skill'],
 ['03 / EXECUTION','Render and verify','Resolve references first; then render video frames and mix audio.','render']
 ]:[
 ['01 / REPRESENTATION','表示内容','对象、声音参数和跨模态事件的时间引用。','representation'],
 ['02 / AUTHORING','创作场景','Skill 指导模型编排内容、镜头与时间依赖。','skill'],
 ['03 / EXECUTION','渲染与核验','先解析时间引用，再渲染画面并合成声音。','render']
 ];
 const icons=[
 '<rect x="5" y="5" width="28" height="30" rx="4"/><path d="m15 15-5 5 5 5m9-10 5 5-5 5m-2-12-4 14"/>',
 '<circle cx="20" cy="8" r="4"/><rect x="4" y="26" width="12" height="9" rx="2"/><rect x="24" y="26" width="12" height="9" rx="2"/><path d="M20 12v7M10 26v-7h20v7"/>',
 '<rect x="4" y="5" width="32" height="30" rx="4"/><path d="m10 11 10 6-10 6zM22 13h8M22 17h8M9 29h5l2-3 3 5 3-6 2 4h7"/>'
 ];
 const overview=element('div','principle-summary');
 d.forEach((row,i)=>{
   const a=element('a','principle-tile');a.href='#'+row[3];
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 40 40');svg.setAttribute('class','principle-mark');svg.setAttribute('aria-hidden','true');svg.innerHTML=icons[i];
   const kicker=element('span','principle-kicker');kicker.textContent=row[0];
   const title=element('strong','');title.textContent=row[1];
   const desc=element('span','');desc.textContent=row[2];a.append(svg,kicker,title,desc);overview.append(a);
 });
 const intro=works.querySelector('h2');if(intro)intro.after(overview);
 const mdct=works.querySelector('.mdct');if(mdct){
 const ps=element('div','mdct-pipeline');
 (en? [['Frame and window','Overlapping acoustic frames'],['MDCT + quantize','Frequency coefficients'],['Inverse transform','Reconstruct continuous voice']]:[['分帧与加窗','相邻声学帧部分重叠'],['MDCT 与量化','记录频率系数'],['逆变换','恢复连续语音']]).forEach(x=>{const w=element('div');const b=element('strong');b.textContent=x[0];const t=element('span');t.textContent=x[1];w.append(b,t);ps.append(w)});
 const caption=mdct.querySelector('figcaption');if(caption)caption.after(ps);
 }
 };
 document.readyState==='loading'?document.addEventListener('DOMContentLoaded',figures,{once:true}):figures();
})();
