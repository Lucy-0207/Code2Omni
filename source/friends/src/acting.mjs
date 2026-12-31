import {part as P} from './plates.mjs'
import {stride,approachCycles} from './gait.mjs'
import {n,at,g,p,line,e,url,op} from './art.mjs'
import {scene,ramp,dialogue,rate,turn,off,word,get,clamp,mix} from './timeline.mjs'
const {sin,cos,PI}=Math
// Register the catch with the original proof at frame 265.
const key=()=>Math.round(word('near',3)*25)/25
const reg=t=>pulse(t,key()-.39,.78)
export const wrap=(id,h,tr='')=>g(tr,h,'id="'+id+'"')
export const rot=(a,x,y,h)=>g('rotate('+n(a)+' '+x+' '+y+')',h)
export const pulse=(t,start,len)=>sin(PI*clamp((t-start)/len))**2
const hold=(t,a,b,c,d)=>ramp(t,a,b)-ramp(t,c,d)
const blinks={Jun:[.32,2.4,4.98,7.41,9.08,10.36,12.52],Man:[1.76,3.17,5.28,6.92,9.17,10.2,11.76,12.8],Lin:[1.53,3.29,5.84,7.49,9.24,11.74,12.74]}
function voice(id,t){
 let d=dialogue.find(e=>e.who===id&&t>=e.seconds&&t<e.end/rate)
 if(!d)return 0
 let w=d.words.find(a=>t>=(a.start/ rate-.032)&&t<(a.end/rate))
 if(!w)return 0
 let u=(t-w.start/rate+.032)/(Math.min(.46,(w.end-w.start)/rate)+.032)
 return (.21+.79*pulse(u,-.08,1.08))*ramp(t,d.seconds,d.seconds+.07)*(1-ramp(t,d.end/rate-.13,d.end/rate))
}
const config={
 Jun:[182,183,184,185,186,187,188,192,414,326,'M359 273Q383 284 400 271M438 270Q450 277 459 268'],
 Lin:[282,null,283,284,285,286,288,292,1088,395,'M1098 346Q1117 353 1136 339M1039 344Q1052 350 1063 344'],
 Man:[382,383,384,385,386,388,390,394,745,467,'M695 411Q715 427 740 416']
}
function expression(id,t){
 const [b,l,white,iris,lashes,spark,lip,end,x,y,shut]=config[id]
 const talking=voice(id,t),smile=id==='Man'?hold(t,turn+.33,turn+.56,11.45,11.88):id==='Lin'?hold(t,11.42,11.8,12.15,12.65)*.44:0
 const blink=Math.max(...blinks[id].map(v=>pulse(t,v-.09,.19)))
 const look=id==='Jun'?-4*(1-ramp(t,turn+.19,turn+.5))-2*pulse(t,2.7,.91):id==='Man'?-2.4*pulse(t,5.1,.89):1.4*sin(t*1.8)
 const rise=-(talking*4+5*smile+3*pulse(t,9.63,.55)*(id==='Lin'))
 const brows=wrap(id+'-brows',at(0,rise,P(b)))
 const flat=1-blink
 const center=[0,272,343,416][['','Jun','Lin','Man'].indexOf(id)]
 const eyes=wrap(id+'-eyes',blink>.74?line(shut,'#442332',4.3):g('translate(0 '+n(center*blink)+') scale(1 '+n(flat)+')',(l?P(l):'')+P(white)+at(look,0,P(iris))+P(lashes)+at(look,0,P(spark))))
 let mouth
 if(reg(t)>.999)return wrap(id+'-brows',P(b))+wrap(id+'-eyes',P(b+1,lip-1))+wrap(id+'-mouth',P(lip,end-1))
 const v=Math.max(smile,talking,id==='Lin'?hold(t,10.49,10.59,10.71,10.84)*.82:0)
 if(id==='Jun'){
  const h=6+v*19
  mouth=v<.14?P(lip):p('M390 322Q415 333 441 322Q421 '+n(334+h*1.42)+' 390 322','#b45141')+p('M392 323Q415 333 440 322Q421 '+n(331+h*1.37)+' 392 323','#702e33')+p('M397 325Q416 332 436 324L431 330Q414 335 401 329','#fff2c2')+line('M411 '+n(342+v*9)+'q6 2 12 -1','#c97150',2)
 }else{
  let height=.34+v*(id==='Lin'?.87:1.21),width=.96-.19*talking*(.5+.5*cos(t*16))
  if(id==='Man'&&smile>.92){height=1;width=1}
  mouth=g('translate('+x+' '+y+') scale('+n(width)+' '+n(height)+') translate(-'+x+' -'+y+')',P(lip))
 }
 return brows+eyes+(id==='Lin'?P(287):id==='Man'?P(389):'')+wrap(id+'-mouth',mouth)
}
export function jun(t,zones){
 let nod=6*pulse(t,1.45,.59)+7*pulse(t,2.66,.78)+4*pulse(t,4.29,1.03)+5*pulse(t,5.8,.54)+5*pulse(t,8.49,.84)-5*pulse(t,10.41,.91)
 let x=-84*(1-ramp(t,turn-.02,turn+.62))+9*sin(1.53*t)+17*pulse(t,5.31,1.88)-36*ramp(t,off-.46,off+.47)
 let y=4*sin(t*3)-5*pulse(t,2,.45)
 const a=(nod+1.7*sin(t*3.6)-1.2)*(1-reg(t));x*=1-reg(t);y*=1-reg(t)
 let hair=rot(.95*sin(4*t),347,228,P(192)+P(423))
 let face=P(173)+expression('Jun',t)+hair+P(201,204)
 let portrait=wrap('Jun-head',rot(7+a,359,270,face))
 let sleeve=rot(1.5*sin(t*2.1)-3*pulse(t,5.53,1.47),189,495,P(165))
 let shift=hold(t,.44,1.02,2.06,2.64)+hold(t,5.46,5.91,6.71,7.27)
 // thumb hooks under the leather webbing as Jun readjusts his pack
 let hand=p('M-47 42Q-39 -15 -18 -33L10 -54Q21 -59 21 -45L12 -32L44 -23Q58 -19 51 -6Q58 4 50 12Q53 24 43 29Q41 44 24 46L-6 57L-23 78Z',url('junSkin'))+
 p('M-32 29L-7 15L22 29L47 17L36 40L-8 60L-30 64','#cd6545')+
 line('M51 -6L21 -13Q15 -13 12 -5M50 12L20 5Q12 7 13 14M43 29L16 22M-9 -21L13 -32','#b85942',2.5)+line('M-26 -18L7 -50M22 -29L46 -21','#ffe396',4)
 let fy=718-93*shift+6*sin(t*6),fx=242-10*shift
 let bend=wrap('Jun-cuff',at(fx,fy,hand,1,13+5*sin(t*4))+
 p(`M72 806Q89 739 ${fx-74} ${fy+2}L${fx+42} ${fy+66}Q239 878 182 909Q50 933 72 806Z`,url('teal'))+
 at(fx,fy,p('M-80 9L-55 -8L47 49L33 93L-93 42Z','#285659')+line('M-59 -5L44 52M-79 22L25 80','#639488',3)+e(17,61,6,6,'#dfaf62')))

 let lower=ramp(t,8.31,9.23)
 bend=rot(135*lower,144,836,bend)
 zones.push([x+402,y+284,119,121],[fx+x,fy+y+280*lower,76,85])
 return wrap('Jun',at(x,y,P(138,142)+rot(.5*sin(t*3),200,438,P(159))+sleeve+P(427)+bend+portrait+P(432)))
}
// Rear drawing turns through the nape. Side locks overlap the profile in
// two passing poses. No interpolation of the facial contour.
export function bob(t,angle=0){
 const sway=5*sin(4.6*t)+angle*13
 return wrap('bob-back',rot(sway*.34,612,358,
 p('M488 381C493 255 649 223 727 307Q777 351 761 436Q755 506 802 522Q772 530 752 508L772 544Q718 544 679 520L689 544Q652 540 606 553L549 533L554 546Q470 536 451 509L484 511L437 469Q493 477 488 381',url('bob'))+
 p('M498 358Q491 490 456 473L498 502L516 481L497 522Q568 544 581 507L574 542L665 534L644 489L681 519Q730 554 770 540L737 489L752 505L736 404Q731 480 704 461L674 422L690 492L632 465L638 484L575 439L560 476L533 446L503 478Z','#322237')+
 p('M493 389Q508 270 636 268Q562 278 544 365L551 318ZM586 354Q611 283 696 301Q629 301 623 389L621 337ZM702 304Q753 327 761 405L742 374L750 433Q724 340 702 304','#8f482e')+
 p('M515 317Q600 217 717 292Q766 331 764 392L749 352L752 368Q695 239 515 317','#ffc250')+
 line('M475 428Q475 292 580 269M542 403Q546 492 474 503M579 421Q599 512 516 540M710 388Q697 527 759 539M771 371Q762 253 616 263','#6d3431',2.5)+P(412,414)+at(-57+angle*66,0,P(415))))
}
export function man(t,zones){
 let f=scene(t).face,r=1-f,exit=ramp(t,off-.23,off+.46)
 let dx=117*r+7*sin(t*1.98)+14*pulse(t,2.39,1.36)-17*exit,dy=3*sin(t*3.43)+11*pulse(t,turn,.49)+6*exit
 let nod=2*sin(t*3.68)+9*pulse(t,2.59,.55)+6*pulse(t,3.08,.44)+5*pulse(t,4.04,1.25)+8*pulse(t,7.16,.4)+5*pulse(t,8.17,.56)+6*pulse(t,11.85,.5)
 let a=-6+nod+11*exit-5*pulse(t,turn+.34,.6)
 dx*=1-reg(t);dy*=1-reg(t);a=mix(a,-6,reg(t))
 let front=P(374)+expression('Man',t)+P(394)+rot(.65*sin(4*t),653,337,P(396))+P(403)+rot(9*sin(t*5)+19*sin(PI*f),640,462,P(406))+P(408,415)
 let profile=rot(a,666,421,front)
 let left=f<.5
 let head=left?g('translate(1250 0) scale(-1 1)',P(312)+profile):P(312)+profile
 if(f>.1&&f<.9){
  const back=bob(t,f*2-1)
  if(f>.23&&f<.77)head=back
  else {
    const d=left?f:1-f
    const reach=78-58*ramp(d,.10,.23)
    head+=at(left?reach:-reach,2,back)
  }
 }
 const lift=ramp(t,turn+.14,key())-ramp(t,off-.56,off+.19)
 const wag=(13*sin(12.7*(t-key()))+3*sin(6*t))*lift*(1-reg(t))
 const elbow=-75*(1-lift)+wag*.37+3*sin(t*3)*(1-lift)
 const wrist=-7+wag+4*sin(t*4)*(1-reg(t))
 let fingers=P(350).replace('rotate(-7 901 498)','rotate('+n(wrist)+' 901 498)')
 if(lift<.71)fingers=at(901,529,P(259),.97,28).replace('id="Lin-grip"','id="Man-grip" transform="translate(-1210 -577)"')
 let drop=235*sin(PI*lift)+87*pulse(lift,.64,.36)
 let arm=at(0,drop,rot(elbow,789,920,wrap('Xiaoman-wrist',fingers)+P(361)+P(371)))
 let sleeve=P(357)+P(370)
 let handX=dx+789+110*cos(elbow*PI/180)+457*sin(elbow*PI/180),handY=dy+drop+920+110*sin(elbow*PI/180)-457*cos(elbow*PI/180)
 zones.push([dx+mix(531,717,f),dy+407,112,125],[handX,handY,89,120])
 let pack=at(r*60,5*sin(t*3)*(1-reg(t)),P(327))
 return wrap('Xiaoman',at(dx,dy,P(313,317)+wrap('Man-pack',pack)+P(345)+wrap('Man-sleeve',sleeve)+wrap('Man-head',head)+arm+P(430)))
}
// Projection for the new, taller drawing. Use the original longitudinal model
// continuously, easing the last metre as she brakes and steps sideways.
export function approach(t){
 const s=scene(t),u=clamp(s.scale/s.lens)
 const z=1.023*(1-(1-u)**(1.18+.57*ramp(u,.31,.77)))
 const x=1070+63*s.q+64*sin(s.q*PI)-18*ramp(t,off-.4,off+.48)
 return {x,z,y:590-274*z}
}
export function lin(t,zones){
 const {x,z,y}=approach(t),s=scene(t)
 const running=ramp(t,word('far',1)-.1,word('far',1)+1.1)*(1-ramp(t,10.13,11.49))
 const phase=approachCycles(t)*2*PI
 const brake=ramp(t,turn-.95,turn+.58)
 const step=cos(phase),amp=1-ramp(t,10.46,11.5)
 const up=amp*(5+4*running)*cos(phase*2)+1.6*sin(t*5.8)+4*pulse(t,11.4,.48)
 const wave=Math.max(hold(t,word('far',1)-.42,word('far',1)+.16,4.93,5.78),hold(t,8.95,9.43,10.05,10.6))
 let drift=amp*9*sin(phase)+3*sin(t*2.5)
 let lean=3.8*(1-brake)+2*ramp(t,11,11.83)+1.5*step*amp+.6*sin(t*4)
 let tilt=-9+1.2*cos(phase*2-.9)*amp+1.2*sin(4.3*t)-3*pulse(t,11.7,.53)
 lean*=1-reg(t);tilt=mix(tilt,-9,reg(t))
 let hair=rot((24*(1-brake)+9*running*sin(phase-1.25)+3*sin(6*t)+26*ramp(t,10.8,12.02))*(1-reg(t)),1203,267,P(219))+P(225)
 let face=P(273)+expression('Lin',t)+P(292)+rot(sin(6*t),1110,274,P(295))
 const grip=rot((2*sin(4*t)+4*step*running)*(1-reg(t)),1365,738,P(259,266))
 let right=wrap('Lin-strap-arm',P(255)+grip)
 let arm=P(229)
 if(brake<.48){
  const a=7*step+28*wave-9*ramp(brake,.18,.48)
  const angle=-110*(1-wave)+23*wave+6*sin(t*10)*wave+9*step+57*ramp(brake,.12,.48)
  const alpha=(angle+a)*PI/180,beta=a*PI/180
  const wx=1060-80*cos(beta)-235*sin(beta)-179*cos(alpha)+198*sin(alpha)
  const wy=510+235*cos(beta)-80*sin(beta)-179*sin(alpha)-198*cos(alpha)
  zones.push([x+z*(wx-1120+drift),y+z*(wy-362+up),87*z+15,125*z+14])
  const fingers=wave>.61?g('translate(8 9) scale(-.82 .82) translate(-899 -533)',P(350)):g('translate(0 2) scale(.93) translate(-1213 -569)',P(259).replace('Lin-grip','Lin-fist'))
  const fore=rot(angle,0,0,at(-179,-198,rot(-28+wave*21,0,0,fingers))+
    p('M-208 -151L-138 -222L28 -62Q85 19 12 56Q-54 80 -99 6Z',url('sleeve'))+
    p('M-176 -119L-123 -78L-146 -119L-45 5L37 22Q-11 101 -85 21Z','#a72832')+
    p('M-211 -157L-143 -231L-102 -191L-185 -110Z','#f86537')+line('M-208 -157L-143 -228M-193 -130L-120 -204','#ffcd64',5))
  arm=rot(a,1060,510,p('M1118 504Q1046 431 1008 531L935 701Q891 800 990 814L1084 718Z',url('sleeve'))+
   p('M1085 480Q1021 474 998 576L935 712L1027 578Z','#ffbf62')+at(980,745,fore))
 }
 // A single anatomical pelvis anchor for the original illustration; the
 // jacket hem lies around x=1230, NOT the face origin at x=1120.
 const pelvisX=1230,pelvisY=841
 const close=ramp(z,.65,.90),pivotX=mix(pelvisX,1120,close),pivotY=mix(pelvisY,372,close)
 const bodyAngle=lean-5, rad=bodyAngle*PI/180
 const joint=(px,py)=>({x:pivotX+(px-pivotX)*cos(rad)-(py-pivotY)*sin(rad),y:pivotY+(px-pivotX)*sin(rad)+(py-pivotY)*cos(rad)})
 const hips=joint(pelvisX,pelvisY)
 // The upper trousers overlap the leg roots inside the jacket, with a single
 // continuous waistband, rounded pelvis and modest crotch seam.
 const trousers=z>.78?P(234):p('M1097 779Q1209 770 1339 758Q1378 801 1384 874L1369 922Q1324 943 1253 927L1228 950L1195 930Q1143 943 1091 918L1089 854Z',url('denim'))+
  p('M1101 805Q1168 833 1230 821L1197 915L1155 924L1106 900Z','#53404a','',1,.49)+line('M1100 838Q1224 851 1368 821M1230 849L1233 923','#a86f55',2.4,.7)
 let body=rot(bodyAngle,pivotX,pivotY,wrap('Lin-tail',hair)+P(227)+wrap('Lin-pump',arm)+
   trousers+P(237,251)+right+P(428)+wrap('Lin-head',rot(tilt,1128,345,face))+P(431))
 // Hip and knee foreshortening. The shoe remains at its world contact
 // during support while the trunk advances.
 let legs='',shadow='',contacts=''
 if(z<=.78){
  for(const side of (step<0?[1,-1]:[-1,1])){
   const foot=stride(t,side,approachCycles,k=>{const a=approach(k);return {...a,x:a.x+(pelvisX-1120)*a.z,ground:a.y+a.z*1350}},{stance:.62,spread:67,lift:(64+30*running)*amp})
   const ax=(foot.x-x)/z-drift
   const ay=330-up+(foot.y-y)/z-foot.raise
   const root=joint(pelvisX+side*66,pelvisY+2)
   const hx=root.x-1120,hy=root.y
   const heelHeight=foot.raise, kx=hx+(ax-hx)*.48+side*13*Math.sin(Math.PI*foot.u)
   const thigh=hy+(ay-80-hy)*.50-heelHeight*.12
   const sx=foot.x, sy=foot.y
   contacts+=at(sx,sy,e(0,0,70,15,'#542e42','',1,.49-.25*clamp(heelHeight/80))+p('M34 1L-48 -3L-283 77L-178 72Z','#784254','',1,.33-.22*clamp(heelHeight/80)),foot.z)
   const boot=at(ax,ay,p('M-37 -89L43 -86L61 -23L51 1H-56Q-75 -19 -37 -89','#ffe4ac')+p('M-58 -25L-31 -72L28 -78L52 -32L9 -45L-7 -34Z','#ac5642')+line('M-52 -17H51M-15 -54H14','#fffbdb',6),1,foot.pitch*side)
   // Curved fabric follows the knee, and the lower leg tapers into the shoe.
   legs+=at(1120,0,boot+p(`M${n(hx-72)} ${n(hy-48)}Q${n(hx-82)} ${n(hy-68)} ${n(hx+74)} ${n(hy-51)}Q${n(kx+69)} ${n(thigh-75)} ${n(kx+58)} ${n(thigh)}Q${n(ax+51)} ${n(ay-220)} ${n(ax+45)} ${n(ay-68)}L${n(ax-48)} ${n(ay-68)}Q${n(ax-51)} ${n(ay-222)} ${n(kx-54)} ${n(thigh)}Q${n(hx-72)} ${n(hy+181)} ${n(hx-72)} ${n(hy-48)}Z`,url('denim'))+
    p(`M${n(kx-47)} ${n(thigh-72)}Q${n(kx+20)} ${n(thigh+15)} ${n(kx+43)} ${n(thigh-12)}L${n(kx-26)} ${n(thigh+22)}L${n(ax-39)} ${n(ay-112)}Z`,'#70505a','',1,.52)+line(`M${n(kx-52)} ${n(thigh)}Q${n(ax-49)} ${n(ay-210)} ${n(ax-45)} ${n(ay-77)}l90 -5`,'#b57b57',3.5))
  }
  shadow=contacts+at(x+(pelvisX-1120+32)*z,y+1350*z,p('M98 -7L-430 171L-628 187L-132 12L-91 -9Z','#73384b','',1,.44)+e(0,1,172,19,'#603342','',1,.21),z)
 }
 zones.push([x+drift*z-22*z,y+up*z+23*z,120*z+20,113*z+20],[x+137*z,y+186*z,80*z+6,94*z+6])
 if(z<.53)zones.push([x,y+728*z,239*z+28,931*z+22])
 return shadow+wrap('Lin',at(mix(x+drift*z,1145,reg(t)),mix(y+up*z,321,reg(t)),at(-1120,-330,legs+body),mix(z,1,reg(t))))
}
