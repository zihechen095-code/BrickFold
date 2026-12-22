const {build,files}=require('./engine'),assert=require('assert')
for(let mode=0;mode<3;mode++)for(let k=0;k<=8;k++){
 const data=k?Uint8ClampedArray.from({length:1024},(_,i)=>(i*17+k)%255):null
 const B=build(mode,data,k||4,k%2===0),seen=new Set()
 for(const [l,x,z,w,d] of B){
  let support=false
  for(let i=x;i<x+w;i++)for(let j=z;j<z+d;j++){
   assert(i>=0&&i<16&&j>=0&&j<16)
   let key=[l,i,j].join()
   assert(!seen.has(key));seen.add(key)
   if(seen.has([l-1,i,j].join()))support=true
  }
  assert(!l||support)
 }
 const {ldr,csv}=files(B)
 assert.equal(ldr.split('0 STEP').length,B[B.length-1][0]+1)
 assert.equal(ldr.split('\n').filter(v=>v.startsWith('1 ')).length,B.length)
 assert.equal(csv.split('\n').slice(1).reduce((s,v)=>s+Number(v.split(',')[3]),0),B.length)
}
console.log('27 cases passed')
