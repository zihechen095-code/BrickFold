const E=require('../../engine')
Page({
 onShareAppMessage(){
  return {title:'拼格 · 把照片变成立体积木',path:'/pages/home/home'}
 },
 onShareTimeline(){
  return {title:'拼格 · 免费制作立体积木和分层图纸',query:''}
 },
 data:{names:['人像','物体','风景'],tips:['坐姿模板取色，建议用居中单人照。','轮廓加厚，建议用纯色背景，左上角留白。','暗处隆起，亮处降低，形成微缩地形。'],kind:0,level:4,glasses:true,flat:false,step:0,max:1},
 onReady(){
  this.angle=-.48
  this.createSelectorQuery().select('#preview').node(r=>{
   this.cv=r.node;this.cv.width=this.cv.height=640
   this.g=this.cv.getContext('2d');this.refresh({})
  }).exec()
 },
 refresh(changes,pixels=this.pixels){
  this.stop()
  const d=Object.assign({},this.data,changes)
  try{this.B=E.build(d.kind,pixels,d.level,d.glasses)}
  catch(err){wx.showToast({title:err.message,icon:'none'});return}
  this.pixels=pixels
  const max=this.B[this.B.length-1][0]
  this.setData({...changes,max,step:max,loaded:!!pixels,count:this.B.length},()=>this.render())
 },
 render(){
  const {step,flat}=this.data
  E.draw(this.g,this.B,step,this.angle,flat)
  const counts={}
  this.B.filter(b=>b[0]===step).forEach(b=>{const key=b[6]+' / '+b[5];counts[key]=(counts[key]||0)+1})
  this.setData({parts:'本层零件 / 色号　'+Object.keys(counts).map(k=>k+' × '+counts[k]).join('　')})
 },
 photo(){
  wx.chooseMedia({count:1,mediaType:['image'],success:r=>{
   const img=this.cv.createImage()
   img.onload=()=>{
    const s=Math.min(img.width,img.height)
    this.g.drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,16,16)
    const pixels=this.g.getImageData(0,0,16,16).data
    this.render();this.refresh({},pixels)
   }
   img.onerror=()=>wx.showToast({title:'图片读取失败',icon:'none'})
   img.src=r.tempFiles[0].tempFilePath
  }})
 },
 mode(e){this.refresh({kind:+e.currentTarget.dataset.i})},
 specs(e){this.refresh({glasses:e.detail.value})},
 level(e){this.refresh({level:e.detail.value})},
 start(e){this.x=e.touches[0].clientX},
 move(e){const x=e.touches[0].clientX;this.angle+=(x-this.x)/90;this.x=x;E.draw(this.g,this.B,this.data.step,this.angle,this.data.flat)},
 toggle(){this.setData({flat:!this.data.flat},()=>this.render())},
 step(e){this.stop();this.setData({step:e.detail.value},()=>this.render())},
 stop(){clearInterval(this.timer);this.setData({playing:false})},
 onHide(){this.stop()},onUnload(){clearInterval(this.timer)},
 play(){
  if(this.data.playing)return this.stop()
  this.setData({step:0,playing:true},()=>this.render())
  this.timer=setInterval(()=>{
   if(this.data.step>=this.data.max)return this.stop()
   this.setData({step:this.data.step+1},()=>this.render())
  },750)
 },
 send(e){
  this.stop()
  const ext=e.currentTarget.dataset.ext,fileName='BrickFold.'+ext,filePath=wx.env.USER_DATA_PATH+'/'+fileName
  const fail=()=>wx.showToast({title:'导出失败，请在手机微信中重试',icon:'none'})
  wx.getFileSystemManager().writeFile({filePath,data:E.files(this.B)[ext],encoding:'utf8',fail,success:()=>{
   if(!wx.shareFileMessage)return fail()
   wx.shareFileMessage({filePath,fileName,fail})
  }})
 },
 png(){this.stop();wx.canvasToTempFilePath({canvas:this.cv,success:r=>wx.previewImage({urls:[r.tempFilePath]}),fail:()=>wx.showToast({title:'导出失败'})})}
})
