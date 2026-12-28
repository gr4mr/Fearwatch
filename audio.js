// Trial effect. Set false to disable synthesis for this build.
const trial=true
export function sound(settings){
 let ctx,last=-Infinity
 function play(test=false){
   if(!trial||!settings.on||!settings.volume||ctx?.state!=='running')return
   const t=ctx.currentTime
   if(!test&&t-last<.15)return
   last=t
   for(const [hz,level,tail] of [[420,.38,.48],[997,.26,.38],[1682,.19,.29],[2841,.13,.18],[5230,.15,.024]]){
     const osc=ctx.createOscillator(),gain=ctx.createGain()
     osc.frequency.value=hz
     gain.gain.setValueAtTime(.00001,t)
     gain.gain.exponentialRampToValueAtTime(level*settings.volume,t+.002)
     gain.gain.exponentialRampToValueAtTime(.00001,t+tail)
     osc.connect(gain).connect(ctx.destination)
     osc.start(t);osc.stop(t+tail)
   }
 }
 async function unlock(){
   if(!trial||!settings.on)return
   ctx??=new AudioContext()
   if(ctx.state!=='running')await ctx.resume()
 }
 return {unlock,play,blocked:()=>trial&&settings.on&&settings.volume>0&&ctx?.state!=='running'}
}
