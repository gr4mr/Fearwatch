export function feedback(){
  let sum=0,previous=-Infinity
  return (delta,now=performance.now())=>{
    if(!delta){sum=0;return ''}
    if(now-previous>900||Math.sign(delta)!==Math.sign(sum))sum=0
    previous=now
    sum+=delta
    return sum>0?'+'+sum+' GAINED':'−'+Math.abs(sum)+' SPENT'
  }
}
