// Draw the trail and team without WebGL.
function softwareView(){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 function render(){
 const w=canvas.width,h=canvas.height,f=Math.min(h*.94,w*1.23),horizon=h*.31
 ctx.drawImage(sky,0,0,w,h*.92)
 ctx.fillStyle='#dae6f8';ctx.fillRect(0,horizon,w,h)
 function point(X,Y,d){
 const k=f/(d+2.55)
 return [w/2+(X-x)*k,horizon+(2.48-Y)*k,k]
 }
 function poly(color,...points){
 ctx.fillStyle=color;ctx.beginPath()
 for(let p of points)ctx.lineTo(p[0],p[1])
 ctx.closePath();ctx.fill()
 }
 function oval(color,X,Y,a,b){
 ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(X,Y,a,b,0,0,7);ctx.fill()
 }
 function stroke(a,b,width,color){
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()
 }
 for(let j=100;j>=-1;j--){
 const d=j-s%1,a=path(s+d),b=path(s+d+1)
 for(const [r,l,color] of [[-3.4,3.4,lakeCover(s+d)>.4?'#7cadce':'#b5c9e6'],[-1,-.93,'#95aecf'],[.93,1,'#95aecf']])
 poly(color,point(a+r,0,d),point(a+l,0,d),point(b+l,0,d+1),point(b+r,0,d+1))
 if(junction(s+d)){
  const A=courseX(s+d,1),B=courseX(s+d+1,1)
  for(const [r,l,color] of [[-3.1,3.1,iceAt(s+d,1)>.3?'#81b9dc':'#b5c9e6'],[-.63,-.55,'#809cbe'],[.55,.63,'#809cbe']])
   poly(color,point(A+r,0,d),point(A+l,0,d),point(B+l,0,d+1),point(B+r,0,d+1))
 }
 for(const o of obstacles)if(abs(o.d-s-d)<.45){
  const cx=courseX(o.d,o.lane)
  for(let i=0;i<9;i++){
   const [X,Y,k]=point(cx+(.31+i*.41)*o.side,.08,d)
   const h=(.19+.15*sin(i*5)**2+.032*i)*k
   oval(o.kind==='Rockfall'?'#656f85':o.kind==='Broken ice'?'#559bbf':'#acbed9',X,Y,.53*k,h)
   oval('#eef6ff',X,Y-.66*h,.48*k,h*.49)
  }
  stroke(point(cx+o.side,0,d),point(cx+o.side,1.2,d),Math.max(2,24/(d+3)),'#d04b22')
 }
 if(Math.abs(s+d-618)<.01){
 const [X,Y,k]=point(path(600),0,d)
 ctx.fillStyle='#894739';ctx.fillRect(X-5*k,Y-4*k,k*10,k*4)
 poly('#fffafa',[X-6*k,Y-4*k],[X,Y-7*k],[X+6*k,Y-4*k])
 for(let side of [-1,1]){ctx.fillStyle='#ffbf65';ctx.fillRect(X+side*3*k-k,Y-3*k,2*k,1.6*k)}
 }
 for(let side of [-1,1]){
 let n=Math.round(s+d)*side
 if(n%3||clearTrees(a+side*(6+4*(1+sin(n*43))),s+d)||abs(splitAt(s+d)-side*(6+4*(1+sin(n*43))))<5)continue
 const [X,Y,k]=point(a+side*(6+4*(1+sin(n*43))),0,d)
 if(X<-3*k||X>w+3*k)continue
 ctx.globalAlpha=Math.max(0,Math.min(1,1.35-d*.014))
 ctx.fillStyle='#604a46';ctx.fillRect(X-.15*k,Y-3*k,.3*k,3*k)
 for(let t=0;t<4;t++){
 let bottom=Y-(1+t*1.35)*k,r=(2-.33*t)*k
 for(let color of ['#234155','#eef4ff']){
 poly(color,[X-r,bottom],[X,bottom-3.4*k],[X+r,bottom]);bottom-=.34*k;r*=.9
 }}
 ctx.globalAlpha=1
 }}
 let last=point(x,.35,-.7)
 for(let i=0;i<6;i+=2){
 let pos=dogs[i].root.position,mid=point(pos.x+.615,.56,-pos.z-s)
 stroke(last,mid,2,'#44312d');last=mid
 }
 for(let i=5;i>=0;i--){
 let dog=dogs[i],pos=dog.root.position,d=-pos.z-s
 const [X,Y,k]=point(pos.x,dog.body.position.y,d),fur=['#30364a','#77808e','#64738a','#303044','#3b4654','#929eae'][i]
 stroke(point(pos.x+(i%2?-.615:.615),.56,d),[X,Y],2,'#44312d')
 oval('#8ea4c4',X,Y+.62*k,.32*k,.12*k)
 for(let a of [-1,1]){
 let u=X+a*.14*k
 stroke([u,Y],[u,Y+k*(.51+a*.09*sin(phase+i)*Math.min(v/4,1))],.1*k,'#fffafa')
 poly(fur,[u-.085*k,Y-.42*k],[u,Y-.69*k],[u+.08*k,Y-.42*k])
 }
 oval(fur,X,Y-.34*k,.23*k,.23*k);oval(fur,X,Y,.255*k,.37*k)
 for(let a of [-1,1])stroke([X+a*.19*k,Y-.26*k],[X-a*.19*k,Y+.1*k],k*.048,'#ff572a')
 oval('#fffaf0',X+.12*k*sin(phase+i),Y+.15*k,.07*k,.135*k)
 }
 oval('#ac4528',w/2,h*1.02,f*.24,f*.17)
 for(let i=0;i<flakes.length;i+=3){
 let [X,Y,k]=point(x+flakes[i],flakes[i+1],-flakes[i+2])
 if(k>0&&k<f)oval('#fff',X,Y,1.3,1.3)
 }
 }
 return {domElement:canvas,setPixelRatio(){},setSize(w,h){canvas.width=w;canvas.height=h},render}
}
