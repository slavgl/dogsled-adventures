// The optional post route and view controls share the existing world clock.
const photoBtn=$('#photo'),snapBtn=$('#snap'),deliveryBtn=$('#delivery'),dogName=$('#dogName')
let framing=false,photoReturn,photoTimer,petTap,petUntil=0
if(renderer.isWebGLRenderer){
 $('#daylight').hidden=photoBtn.hidden=false
 for(const b of $('#daylight').children)b.onclick=()=>{
  skyMode=b.id
  for(const option of $('#daylight').children)option.setAttribute('aria-pressed',String(option===b))
 }
}
function closePhoto(){
 framing=false
 document.body.classList.remove('framing')
 photoBtn.innerHTML=photoBtn.icon
 photoBtn.setAttribute('aria-label',photoBtn.title='Photo mode')
 snapBtn.hidden=true
 if(photoReturn==='running')go.onclick()
}
photoBtn.icon=photoBtn.innerHTML
photoBtn.onclick=()=>{
 if(framing)return closePhoto()
 photoReturn=mode
 if(mode==='running')setMode('paused')
 framing=true
 document.body.classList.add('framing')
 photoBtn.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" stroke-width="2"><path d="M6 6l12 12M6 18 18 6"/></svg>'
 photoBtn.setAttribute('aria-label',photoBtn.title='Close photo mode')
 snapBtn.hidden=false
}
snapBtn.onclick=()=>{
 renderer.render(scene,camera)
 viewport.toBlob(blob=>{
  if(!blob)return
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob);a.download='Yukon-'+skyMode+'-'+Date.now()+'.jpg'
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  snapBtn.textContent='Photo taken ✓'
  clearTimeout(photoTimer);photoTimer=setTimeout(()=>snapBtn.textContent='Save photo ↓',1400)
 },'image/jpeg',.96)
}
const teamNames=['Koda','Willow','Ash','Mika','Echo','Scout']
viewport.addEventListener('pointerdown',e=>{
 petTap=!framing&&v===0&&pointers.size===1&&mode!=='paused'?{x:e.clientX,y:e.clientY,id:e.pointerId}:null
})
viewport.addEventListener('pointerup',e=>{
 if(!petTap||petTap.id!==e.pointerId||Math.hypot(e.clientX-petTap.x,e.clientY-petTap.y)>8)return
 let closest=36,choice=-1
 dogs.forEach((dog,i)=>{
  for(let bone of [dog.body,dog.head]){
   const pos=bone.getWorldPosition(new T.Vector3()).project(camera)
   if(abs(pos.z)>1)continue
   let d=Math.hypot((pos.x+1)*innerWidth/2-e.clientX,(1-pos.y)*innerHeight/2-e.clientY)
   if(d<closest){closest=d;choice=i}
  }
 })
 if(choice===-1)return
 dogs[choice].greeting=weatherTime.value+2.3
 dogName.textContent=teamNames[choice]+'  ·  '+['Wheel','Team','Lead'][Math.floor(choice/2)]
 petUntil=weatherTime.value+2.3
})
const lanterns=[]
function lantern(parent,x,y,z){
 const lamp=group(parent,x,y,z)
 part(lamp,0x312327,0,-.16,0,.29,.06,.29)
 part(lamp,0x312327,0,.20,0,.42,.18,.42,cone)
 const light=part(lamp,0xffb350,0,0,0,.212,.3,.212)
 light.material=new T.MeshBasicMaterial({color:0xffe3a1})
 for(let a of [-1,1])for(let b of [-1,1])part(lamp,0x39272a,.11*a,0,.11*b,.021,.32,.021)
 const glow=new T.Sprite(new T.SpriteMaterial({color:0xff993f,transparent:true,blending:T.AdditiveBlending,map:soft,depthWrite:false}))
 glow.scale.setScalar(1.75);lamp.add(glow);lanterns.push(glow)
}
function postBox(name,d,side){
 const post=landmark(d,path(d)+side*4.14)
 post.rotation.y=-side*.52
 part(post,0x764b33,0,1.15,0,.18,2.65,.18)
 part(post,0x533328,0,2.36,.22,.14,.11,.75)
 part(post,0xeaf1ff,0,2.44,.22,.16,.07,.77)
 beam(post,0x693b27,[0,1.85,0],[0,2.36,.36],.08)
 lantern(post,0,2.13,.49)
 part(post,0x523123,0,1.04,.24,.84,.1,.68)
 part(post,0xbc301c,0,1.37,.26,.68,.58,.5)
 part(post,0xa0271e,0,1.66,.26,.79,.28,.61,ball)
 part(post,0xf1f6ff,0,1.73,.26,.86,.22,.69,ball)
 part(post,0x381e1b,0,1.51,.52,.45,.079,.03)
 part(post,0xf7b44e,0,1.565,.54,.53,.024,.085)
 const paper=texture(256,(c,n)=>{
  c.fillStyle='#ffe6b6';c.fillRect(0,0,n,n)
  c.fillStyle='#8a2117';c.font='bold 100px Georgia';c.textAlign='center';c.fillText('POST',128,166,236)
 })
 const label=new T.Mesh(new T.PlaneGeometry(.52,.25),new T.MeshBasicMaterial({map:paper}))
 label.position.set(0,1.29,.518);post.add(label)
 const flag=group(post,-side*.38,1.39,.29)
 part(flag,0xffb834,0,.36,0,.042,.76,.04)
 part(flag,0xd12c19,-side*.16,.64,0,.32,.22,.036)
 flag.rotation.z=-side*1.47
 batchParts(post);casts(post)
 const tick=document.createElement('b');tick.style.left='calc('+d/6+'% - 3px)';$('#bar').append(tick)
 return {name,d,side,post,flag,tick,sent:false}
}
const posts=[postBox('Otter Lake',179,-1),postBox('Airstrip',382,1)]
for(let i=0;i<posts.length;i++){
 const p=posts[i]
 lampCenters.value[i].set(p.post.position.x,-p.d)
}
const letter=group(scene)
part(letter,0xffebc3,0,0,0,.42,.26,.015)
part(letter,0xa22e21,0,0,.011,.058,.058,.016,ball)
for(let side of [-1,1])beam(letter,0xb29978,[0,0,.009],[side*.21,.13,.009],.007)
letter.visible=false
let lastPost=null,sentTime=0,activePost
function resetJourney(){
 lastPost=activePost=null
 letter.visible=false
 for(const p of posts){p.sent=false;p.tick.classList.remove('sent');p.flag.rotation.z=-p.side*1.47}
}
function finishJourney(){
 const count=1+posts.filter(p=>p.sent).length
 let result=count+' of 3 delivered · '+Math.floor(time/60)+'m '+Math.floor(time%60)+'s'
 try{
  const best=Number(localStorage.getItem('yukon-time-'+count))||Infinity
  if(time<best){
   localStorage.setItem('yukon-time-'+count,String(time))
   if(best!==Infinity)result+=' · New best'
  }
 }catch{}
 hint.innerHTML=(count===3?'All mail delivered':'Welcome to Birch Lodge')+'<br>'+result
}
function deliver(){
 if(!activePost||activePost.sent||mode!=='running'||v!==0)return
 lastPost=activePost;lastPost.sent=true;sentTime=weatherTime.value
 lastPost.tick.classList.add('sent')
 activePost=null
}
deliveryBtn.onclick=deliver
function updateJourney(dt){
 const now=weatherTime.value
 animateOutposts(now,dt)
 lake.material.color.setRGB(1-.87*polar.value,1-.78*polar.value,1-.6*polar.value)
 dogName.hidden=now>=petUntil||mode==='paused'||v>0
 lanterns.forEach((o,i)=>o.material.opacity=(.27+.42*polar.value)*(.92+.08*sin(now*5.7+i)))
 const elapsed=now-sentTime
 if(lastPost){
  const u=Math.min(1,elapsed/1.13)
  lastPost.flag.rotation.z=-lastPost.side*1.47*(1-T.MathUtils.smoothstep(elapsed,.87,1.35))
  letter.visible=u<1
  if(letter.visible){
   letter.position.set(x,1.1,-s-.5).lerp(lastPost.post.localToWorld(new T.Vector3(0,1.5,.48)),u)
   letter.position.y+=1.45*sin(PI*u);letter.rotation.set(-1.55*u,0,.35*sin(u*9))
  }
 }
 deliveryBtn.hidden=true;activePost=null
 if(mode!=='running')return
 const next=posts.find(p=>!p.sent&&p.d-s<46&&p.d-s>=-4)
 const hit=lastPost&&elapsed<2.8
 if(!next&&!hit)return
 const gap=next?next.d-s:0
 if(next&&gap<=15&&v===0)activePost=next
 if(!hit&&!activePost&&abs(leadOffset())>3.48)return
 $('#cue').textContent=''
 deliveryBtn.hidden=false;deliveryBtn.disabled=!activePost
 deliveryBtn.textContent=hit?'✓  Delivered to '+lastPost.name:activePost?'Deliver to '+next.name+'  →':next.name+'  ·  '+(gap<=15?'Brake to stop':v===0?'Hike '+Math.ceil(gap-12)+' m':gap<11+v*v/11?'Brake now':Math.ceil(gap)+' m')
}
// Wind drives the ice-fishing flag. The edge sewn to the pole stays anchored.
const signalLights=[]
function beacon(parent,x,y,z,color,radius){
 const marker=part(parent,color,x,y,z,radius,radius,radius,ball)
 marker.material=new T.MeshBasicMaterial({color})
 const glow=new T.Sprite(new T.SpriteMaterial({color,map:soft,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 marker.add(glow)
 glow.scale.setScalar(10)
 signalLights.push(glow)
 return glow
}
beacon(plane,-.6,2.47,5.42,0xff4321,.133)
beacon(plane,-.6,2.47,-5.42,0x2dffa3,.133)
const rotatingLight=beacon(plane,3.77,2.7,0,0xff3012,.123)
beacon(locomotive,4.97,2.68,0,0xffce83,.42)
for(let side of [-1,1]){
 beacon(locomotive,-45.72,1.31,side*1.05,0xff3316,.21)
 for(let k=0;k<5;k++){
  const X=-10.2*k
  for(let dir of [-1,1]){
   part(locomotive,steel,X+dir*4.59,1.8,side*1.36,.35,2.13,.08)
   part(locomotive,brass,X+dir*4.36,1.53,side*1.43,.048,1.47,.05)
  }
  part(locomotive,steel,X,3.39,side*1.29,9.98,.11,.13)
  part(locomotive,steel,X,.45,side*1.07,8.92,.23,.45)
 }
 for(let k=-8;k<=8;k++){
  part(bridge,timber,k*1.93,7.04,side*1.48,.12,.95,.12)
 }
 part(bridge,timber,0,7.56,side*1.48,31.2,.133,.133)
 part(bridge,snowWhite,0,7.66,side*1.48,31.2,.086,.168)
}
batchParts(locomotive);batchParts(bridge)
function animateOutposts(now,dt){
 if(pond.visible){
  const pos=pennant.geometry.attributes.position
  for(let i=0;i<pos.count;i++){
   const t=pos.getX(i)+.5
   pos.setZ(i,t*(.14*sin(t*7-now*5.5)+.034*sin(t*17-now*8.1+pos.getY(i))))
  }
  pos.needsUpdate=true;pennant.geometry.computeVertexNormals()
 }
 if(plane.visible)propeller.rotation.x+=dt*(4.1+1.8*sin(now*.74))
 for(let glow of signalLights)glow.material.opacity=.38+.41*polar.value
 rotatingLight.parent.visible=(now%1.62)<.16
}
requestAnimationFrame(frame)
