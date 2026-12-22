// Each brick is [layer, x, z, width, depth, LDraw colour, part].
const palette={0:['Black','#182634'],1:['Blue','#2264ab'],2:['Green','#208451'],4:['Red','#ce3837'],14:['Yellow','#faca38'],15:['White','#faf8ef'],19:['Tan','#edce9b'],25:['Orange','#f38827'],70:['Reddish Brown','#693b2c'],71:['Light Bluish Gray','#b6c2cd'],72:['Dark Bluish Gray','#576471'],378:['Sand Green','#94b7a6']}
function match(rgb,ids=Object.keys(palette).map(Number)){
 let best=Infinity,result
 for(const id of ids){
  const hex=palette[id][1]
  let dist=rgb.reduce((s,v,j)=>s+[2,3,1][j]*(v-parseInt(hex.slice(1+j*2,3+j*2),16))**2,0)
  if(dist<best){best=dist;result=id}
 }
 return result
}
function build(mode,data,level=6,glasses=true){
 const layers=[],B=[[0,0,0,16,16,0,91405]]
 function box(y,x,z,w,d,c){
  const a=layers[y]||(layers[y]=Array(256).fill(-1))
  for(let i=x;i<x+w;i++)for(let j=z;j<z+d;j++)a[i+j*16]=c
 }
 const sample=(x,z)=>data?Array.from(data.slice((z*16+x)*4,(z*16+x)*4+3)):[130,184,159]
 function avg(x,z,w,d){
  let a=[0,0,0]
  for(let i=x;i<x+w;i++)for(let j=z;j<z+d;j++)sample(i,j).forEach((v,k)=>a[k]+=v/w/d)
  return a
 }
 if(mode===0){
  const hair=data?match(avg(6,1,4,2),[0,70,19,72]):70
  const skin=data?match(avg(7,5,2,2),[19,70,25]):19
  const shirt=match(avg(5,9,6,3)),pants=data?match(avg(5,13,6,3)):72
  for(let y=1;y<=18;y++){
   if(y<=6){
    box(y,2,3,12,7,71)
    for(let x of [4,9])box(y,x,10,3,y===1?5:3,y===1?15:pants)
    box(y,7,10,2,2,y>=5?pants:71);if(y>=5)box(y,4,4,8,6,pants)
   }else if(y<=10){
    box(y,2,3,12,7,shirt)
    box(y,4,10,3,2,skin);box(y,9,10,3,2,skin)
    if(y===7||y===8||y===9||y===10)box(y,7,10,2,2,skin)
   }else{
    box(y,3,3,10,7,hair)
    if(y<18){
     box(y,4,7,8,5,skin)
     if(y===12)box(y,7,11,2,1,4)
     if(glasses&&y>=13&&y<=16)box(y,4,10,8,2,15)
     if(y===14||y===15)for(let x of [5,9])box(y,x,11,2,1,0)
    }
   }
  }
 }else if(mode===1){
  // Estimate the silhouette against a plain background, then extrude it.
  let bg=avg(0,0,2,2),found=0
  for(let x=0;x<16;x++){
   let top=16,bottom=-1
   for(let j=0;j<16;j++)if(sample(x,j).reduce((s,v,i)=>s+(v-bg[i])**2,0)>2304){top=Math.min(top,j);bottom=j}
   if(!data){top=3+Math.floor(Math.abs(x-7.5)**2/6);bottom=14}
   if(bottom<0)continue
   found++
   for(let y=1;y<=16-top;y++){
    const j=16-y
    box(y,x,8-level,1,2*level,j>bottom?71:match(sample(x,j)))
   }
  }
  if(!found)throw Error('轮廓不明显，请换用纯色背景照片')
 }else{
  for(let z=0;z<16;z++)for(let x=0;x<16;x++){
   const rgb=sample(x,z),lum=(rgb[0]+2*rgb[1]+rgb[2])/1020
   const h=data?1+Math.round(level*(1-lum)):1+Math.round(level*(1+Math.sin(x*.55)*Math.cos(z*.42))/2)
   for(let y=1;y<=h;y++)box(y,x,z,1,1,y<h?72:data?match(rgb):h<3?1:h>5?15:2)
  }
 }
 // Merge runs, alternating direction to bridge joints.
 layers.forEach((a,y)=>{
  const s=y%2?1:16
  a.forEach((color,i)=>{
   if(color<0)return
   let n=1
   while(n<4&&(s===16||i%16+n<16)&&a[i+s*n]===color)n++
   for(let j=0;j<n;j++)a[i+s*j]=-1
   B.push([y,i%16,i>>4,s===1?n:1,s===16?n:1,color,[0,3005,3004,3622,3010][n]])
  })
 })
 return B
}
function files(B){
 const rows=['0 BrickFold'],q={};let last=0
 for(const [l,x,z,w,d,c,id] of B){
  if(last!==l){rows.push('0 STEP');last=l}
  rows.push([1,c,(8-x-w/2)*20,-8-l*24,(8-z-d/2)*20,d>w?'0 0 1 0 1 0 -1 0 0':'1 0 0 0 1 0 0 0 1',id+'.dat'].join(' '))
  const key=[id,palette[c][0],c].join(',');q[key]=(q[key]||0)+1
 }
 return {ldr:rows.join('\n'),csv:'Part,Color,LDrawColor,Quantity\r\n'+Object.keys(q).map(k=>k+','+q[k]).join('\r\n')}
}
function draw(g,B,step,angle,flat=false){
 const C=Math.cos(angle),S=Math.sin(angle)
 g.fillStyle=flat?'#f1f5ef':'#dbeae7';g.fillRect(0,0,640,640)
 function point(x,z,h){x-=8;z-=8;return [320+21*(C*x-S*z),522+6*(S*x+C*z)-20*h]}
 function face(pts,tint){
  g.beginPath();pts.forEach(([x,z,h])=>g.lineTo(...point(x,z,h)));g.closePath()
  g.fillStyle=color;g.fill();g.fillStyle=tint;g.fill();g.strokeStyle='rgba(0,0,0,.25)';g.stroke()
 }
 let color
 const order=B.filter(p=>p[0]<=step).sort((a,b)=>a[0]-b[0]||S*(a[1]-b[1]+(a[3]-b[3])/2)+C*(a[2]-b[2]+(a[4]-b[4])/2))
 if(flat){
  g.fillStyle='#bac9cc'
  for(let i=0;i<256;i++)g.fillRect(31+38*(i%16),31+38*(i>>4),8,8)
 }
 for(let [l,x,z,w,d,c] of order){
  color=palette[c][1]
  if(flat){
   if(l!==step)continue
   g.fillStyle=color;g.fillRect(16+x*38,16+z*38,w*38,d*38)
   g.strokeStyle='#53606d';g.strokeRect(16+x*38,16+z*38,w*38,d*38)
   g.fillStyle=[14,15,19,71,378].includes(c)?'#142434':'white';g.font='bold 16px sans-serif';g.textAlign='center';g.fillText(String(c),16+(x+w/2)*38,22+(z+d/2)*38);continue
  }
  const h=l*1.2+.4,b=Math.max(0,h-1.2),X=x+w,Z=z+d,u=S>0?X:x,v=C>0?Z:z
  face([[x,v,b],[X,v,b],[X,v,h],[x,v,h]],'rgba(0,0,0,.03)')
  face([[u,z,b],[u,Z,b],[u,Z,h],[u,z,h]],'rgba(0,0,0,.21)')
  face([[x,z,h],[X,z,h],[X,Z,h],[x,Z,h]],'rgba(255,255,255,.18)')
  g.fillStyle=color
  for(let i=x;i<X;i++)for(let j=z;j<Z;j++){
   const [a,t]=point(i+.5,j+.5,h)
   g.save();g.translate(a,t-2);g.scale(1,.45);g.beginPath();g.arc(0,0,5.6,0,7);g.fill();g.stroke();g.restore()
  }
 }
}
module.exports={build,draw,files,palette}

