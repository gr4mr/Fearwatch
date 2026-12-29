 // A rising rush of air, a short scrape at the apex and a fading steel edge.
 export function slash(rate){
   const data=new Float32Array(Math.ceil(.52*rate))
   let seed=3819,air=0,edge=0,peak=0
   for(let i=0;i<data.length;i++){
     const t=i/rate,u=t-.094
     seed=(Math.imul(seed,1664525)+1013904223)>>>0
     const noise=seed/2147483648-1
     const sweep=Math.exp(-((u/(u<0?.048:.075))**2))
     air+=(noise-air)*(1-Math.exp(-6.283*(190+1250*sweep)/rate))
     edge+=(noise-edge)*(1-Math.exp(-6.283*5300/rate))
     const scrape=Math.exp(-((u/.021)**2))
     let sample=air*sweep*1.6+(edge-air)*(.45*scrape+.09*sweep)
     if(u>0){
       const attack=1-Math.exp(-u*900)
       for(const [hz,amp,decay] of [[1217,.105,17],[2035,.085,14],[3182,.055,23],[4771,.045,48]]){
         sample+=attack*amp*Math.exp(-u*decay)*Math.sin(6.283185*(hz*u+2.3*(1-Math.exp(-u*40))))
       }
     }
     data[i]=Math.tanh(sample*1.8)*Math.min(1,t*150,(.52-t)*100)
     peak=Math.max(peak,Math.abs(data[i]))
   }
   return data.map(v=>v*.88/peak)
 }
