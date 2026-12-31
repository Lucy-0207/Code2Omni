// Heel-to-toe gait. Each support foot is anchored at the same projected
// ground position between heel strike and toe-off; swing is C1 continuous.
const clamp=x=>Math.max(0,Math.min(1,x)), smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
const lerp=(a,b,v)=>a+(b-a)*v
export function stride(t,side,cycles,project,{stance=.61,spread=65,lift=95}={}){
 const f=cycles(t)+(side<0?.5:0), u=f-Math.floor(f)
 const target=Math.floor(f)-(side<0?.5:0)
 const inv=v=>{let l=t-3,r=t+3;for(let k=0;k<36;k++){let m=(l+r)/2;if(cycles(m)<v)l=m;else r=m}return(l+r)/2}
 const a=project(inv(target)), b=project(inv(target+1))
 const s=smooth((u-stance)/(1-stance)), swing=u>stance
 const x=lerp(a.x+side*spread*a.z,b.x+side*spread*b.z,s)
 const y=lerp(a.ground,b.ground,s)
 const z=lerp(a.z,b.z,s)
 const v=clamp((u-stance)/(1-stance)), raise=swing?lift*Math.sin(Math.PI*v)**2:0
 const pitch=swing?9*Math.sin(2*Math.PI*v):3*Math.sin(Math.PI*clamp(u/stance))
 return {x,y,z,raise,pitch,u,swing}
}
// Integrate a smooth change of cadence, instead of multiplying time by
// instantaneous speed (which causes sudden skips in stride phase).
function integ(t,a,b){if(t<=a)return 0;if(t>=b)return t-b+(b-a)/2;const u=(t-a)/(b-a);return (b-a)*(u*u*u-.5*u*u*u*u)}
export const approachCycles=t=>.82*t+.28*integ(t,2.8,4.6)-.58*integ(t,9.1,11.8)
