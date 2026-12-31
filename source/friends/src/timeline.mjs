import native from '../qa/native.json' with {type:'json'}
import cast from './cast.json' with {type:'json'}
export const {rate,duration,samples,events}=native
export const get=id=>events.find(e=>e.id===id)
export const word=(id,i)=>get(id).words[i-1].start/rate
export const clamp=x=>Math.min(1,Math.max(0,x)), mix=(a,b,v)=>a+(b-a)*v
export function ease(x){x=clamp(x);return x*x*(3-2*x)}
export const ramp=(t,a,b)=>ease((t-a)/(b-a))
export const turn=get('recognition').seconds, off=word('join',4)
export const dialogue=events.filter(e=>cast[e.id]).map(e=>({...e,...cast[e.id]}))
// Longitudinal separation in metres. Accelerate into a jog then coast to a walk.
// A single distance sample controls perspective, heading, and the audio send.
const first=word('far',1),last=word('near',5)+.36
export const control={far:22,near:1.45,farDb:-17,nearDb:-1,farHz:620,nearHz:5200}
export function scene(t){
 const {far,near,farDb,nearDb,farHz,nearHz}=control
 const u=clamp((t-first)/(last-first))
 const d=mix(far,near,.24*u+.76*ease(u))+Math.max(0,first-t)*1.28
 const q=clamp((far-d)/(far-near))
 const pull=ramp(t,turn+.43,off+1.05),walk=ramp(t,off-.32,off+.66)
 const lens=1.53-.813*pull+.156*ramp(t,off+.9,duration+.9)
 const ratio=3.35/(3.35+d-near)
 const scale=lens*ratio
 const x=640+154*(1-ratio)+scale*(212+66*pull+44*Math.sin(Math.PI*q))
 const horizon=335-93*pull
 return {d,q,db:mix(farDb,nearDb,q),hz:farHz*(nearHz/farHz)**q,pan:.49-.27*q,wet:.38-.265*q,
  scale,x,horizon,lens,pull,walk,rev:1-ramp(t,last-.95,last+.12),face:ramp(t,turn,get('recognition').end/rate)}
}
