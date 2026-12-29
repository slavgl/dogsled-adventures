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
 if(activePost){
  const marker=activePost.post.localToWorld(new T.Vector3(0,1.48,.48)).project(camera)
  if(abs(marker.z)<1&&Math.hypot((marker.x+1)*innerWidth*.5-e.clientX,(1-marker.y)*innerHeight*.5-e.clientY)<44){
   deliver();return
  }
 }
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
 runnerMarks.reset()
 lastPost=activePost=null
 letter.visible=false
 for(const p of posts){p.sent=false;p.tick.classList.remove('sent');p.flag.rotation.z=-p.side*1.47}
}
function finishJourney(){
 const count=1+posts.filter(p=>p.sent).length
 const format=secs=>Math.floor(secs/60)+'m '+String(Math.floor(secs%60)).padStart(2,'0')+'s'
 let result=count+' of 3 delivered · '+format(time)
 Array.from($('#postmarks').children).forEach((el,i)=>{
  const success=i===2||posts[i].sent
  el.classList.toggle('inked',success)
  el.setAttribute('aria-label',el.textContent+(success?' delivered':' missed'))
 })
 try{
  const best=Number(localStorage.getItem('yukon-time-'+count))||Infinity
  if(time<best){
   localStorage.setItem('yukon-time-'+count,String(time))
   if(best!==Infinity)result+=' · New best'
  }else result+=' · Best '+format(best)
 }catch{}
 hint.innerHTML='<strong>'+(count===3?'All mail delivered':'Welcome to Birch Lodge')+'</strong>'+result
}
function deliver(){
 if(!activePost||activePost.sent||mode!=='running'||v!==0)return
 lastPost=activePost;lastPost.sent=true;sentTime=weatherTime.value
 postSound(lastPost.side)
 lastPost.tick.classList.add('sent')
 activePost=null
}
deliveryBtn.onclick=deliver
function updateJourney(dt){
 const now=weatherTime.value
 flicker(now)
 weather(dt,now)
 arrival(now)
 animateOutposts(now,dt)
 wildlife(dt,now)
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
// Twin compressions under the runners, following the sled through turns.
const runnerMarks=(()=>{
 const max=176,geo=new T.BufferGeometry(),points=new Float32Array(max*12),uv=[],indices=[]
 const map=texture(64,(ctx,n)=>{
  const edge=ctx.createLinearGradient(0,0,n,0)
  for(let [at,color] of [[0,'#344f7e00'],[.25,'#2a385ea0'],[.55,'#5972a180'],[.72,'#aabde5aa'],[1,'#ffffff00']])edge.addColorStop(at,color)
  ctx.fillStyle=edge;ctx.fillRect(0,0,n,n)
 })
 for(let i=0;i<max;i++){
  for(let k of [0,2]){
   const j=i*4+k
   uv.push(0,0,1,0)
   if(i)indices.push(j-4,j,j-3,j-3,j,j+1)
  }
 }
 geo.setAttribute('position',new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices)
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map,transparent:true,opacity:.56,side:T.DoubleSide,depthWrite:false}))
 mesh.frustumCulled=false;mesh.material.forceSinglePass=true;scene.add(mesh)
 let count=0,px=0,pz=0
 function reset(){count=0;geo.setDrawRange(0,0)}
 reset()
 function add(angle){
  if(!renderer.isWebGLRenderer||count&&Math.hypot(x-px,s-pz)<.23)return
  px=x;pz=s
  if(count===max){points.copyWithin(0,12);count--}
  let i=12*count++
  for(let delta of [-.447,-.343,.343,.447]){
   const X=x+delta*cos(angle)-.56*sin(angle),Z=-s+delta*sin(angle)+.56*cos(angle)
   points[i++]=X;points[i++]=.009+snowHeight(X,-Z);points[i++]=Z
  }
  geo.attributes.position.needsUpdate=true;geo.setDrawRange(0,(count-1)*12)
 }
 return {add,reset}
})()
// The fox keeps its own clock once the leaders come into view.
const foxHome=landmark(294,path(294)),fox=group(foxHome)
const rustCoat=0xc84e16,soot=0x30202a
part(fox,rustCoat,0,.46,0,.82,.35,.31,ball)
part(fox,white,-.12,.407,0,.576,.295,.278,ball)
part(fox,rustCoat,-.3,.561,0,.36,.47,.31,ball).rotation.z=.55
const vixen=group(fox,-.423,.699,0)
part(vixen,rustCoat,0,0,0,.34,.31,.323,ball)
part(vixen,white,-.07,-.055,0,.31,.19,.315,ball)
part(vixen,rustCoat,-.142,-.028,0,.32,.127,.166,ball)
part(vixen,soot,-.285,-.027,0,.062,.057,.074,ball)
const plume=group(fox,.31,.493,0)
part(plume,rustCoat,.35,-.058,0,.84,.29,.284,ball).rotation.z=-.16
part(plume,white,.696,-.124,0,.34,.17,.174,ball).rotation.z=-.26
const foxFeet=[]
for(let side of [-1,1]){
 part(vixen,soot,.008,.141,side*.093,.115,.22,.136,cone).rotation.x=side*.25
 part(vixen,rustCoat,-.014,.134,side*.083,.107,.206,.135,cone).rotation.x=side*.25
 part(vixen,soot,-.099,.025,side*.109,.051,.037,.046,ball)
 for(let a of [-1,1]){
  const leg=group(fox,.263*a,.469,.089*side)
  const ankle=group(leg,-.039*a,-.21,0)
  part(leg,rustCoat,-.02*a,-.08,0,.17,.317,.133,ball).rotation.z=-.2*a
  part(ankle,soot,0,-.113,0,.075,.249,.061,ball)
  part(ankle,soot,-.022,-.225,0,.128,.061,.073,ball)
  foxFeet.push({leg,ankle,a,side})
 }
}
fox.scale.setScalar(1.15)
batchParts(fox);batchParts(vixen);casts(fox)
const foxShadow=group(foxHome);shadow(foxShadow,1.62,.61,.54)
let crossing=-1
function wildlife(dt,now){
 if(s<240)crossing=-1
 if(!foxHome.visible)return
 if(s>265&&crossing<0)crossing=0
 if(crossing>=0)crossing+=dt
 const t=Math.max(0,crossing),distance=Math.min(13.1,t*6)
 const run=T.MathUtils.smoothstep(t,0,.2)*(1-T.MathUtils.smoothstep(t,1.84,2.18))
 const offset=5.87-distance
 const phase=distance*2.87
 const bank=.27*T.MathUtils.smoothstep(abs(offset),3.66,5.83)
 const lift=run*.136*(.5+.5*sin(phase))
 fox.position.set(offset,bank+lift,-distance*.14)
 foxShadow.position.set(offset,bank+.018,-distance*.14)
 fox.rotation.z=run*.147*cos(phase)
 fox.rotation.y=-.14
 vixen.rotation.y=(1-run)*(1.03+.21*sin(now*2))
 vixen.rotation.z=-.08+.049*sin(now*2.8)
 plume.rotation.z=.18*cos(phase-.7)*run-.18+.08*sin(now*1.54)
 plume.rotation.y=.19*sin(now*2)
 for(const {leg,ankle,a,side} of foxFeet){
  const angle=phase+.34*side+PI*(a>0?1:0)
  leg.rotation.z=run*.91*sin(angle)-a*.05
  ankle.rotation.z=a*run*.81*(.5+.5*cos(angle))
 }
}
// Brass storm lantern lashed to the front bow.
const storm=group(sled,-.39,.478,-1.03)
const flameLight=new T.PointLight(0xffb35a,0,3.7,1.45)
flameLight.position.set(.04,.27,.02);storm.add(flameLight)
const roundBase=new T.CylinderGeometry(.5,.5,1,16)
part(storm,hide,0,.031,0,.169,.068,.164,roundBase)
part(storm,brass,0,.072,0,.18,.023,.18,roundBase)
part(storm,brass,0,.224,0,.18,.029,.18,roundBase)
part(storm,0x452d24,0,.261,0,.154,.061,.15,cone)
const burner=part(storm,0xffc355,0,.152,0,.117,.154,.117,roundBase)
burner.material=new T.MeshBasicMaterial({color:0xffdc88})
const flare=new T.Sprite(new T.SpriteMaterial({map:soft,color:0xff963a,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
flare.position.set(0,.155,.024);flare.scale.setScalar(.56);storm.add(flare)
for(const k of [-1,1]){
 part(storm,brass,k*.069,.161,0,.014,.191,.019)
 for(const q of [-1,1])beam(storm,hide,[k*.05,.081,q*.05],[-k*.05,.219,q*.05],.006)
}
part(storm,brass,0,.269,0,1,1,1,new T.TorusGeometry(.038,.007,6,14))
batchParts(storm)
function flicker(now){
 const f=.94+.036*sin(now*8.2)+.024*sin(now*13.1)
 flameLight.intensity=(.094+.89*polar.value)*f
 flare.material.opacity=(.33+.53*polar.value)*f
 storm.rotation.z=.075*lean+.023*sin(phase)*Math.min(1,v*.25)
}
// Drifting surface powder is tied to the ground beneath each eddy.
const spindrift=Array.from({length:18},(_,i)=>{
 const sprite=new T.Sprite(new T.SpriteMaterial({map:soft,transparent:true,color:0xf5f5ff,depthWrite:false}))
 sprite.scale.set(2.8+i%4,.24+.12*(i%3),1)
 sprite.material.rotation=.024*sin(i)
 scene.add(sprite)
 return sprite
})
const moosePuff=new T.Sprite(new T.SpriteMaterial({map:soft,color:0xfef5e4,transparent:true,depthWrite:false}))
neck.add(moosePuff)
function weather(dt,now){
 const lakeWind=Math.exp(-((s-178)**2)/2200)
 const breeze=.5+.5*sin(now*.78+sin(now*.421))
 gust.value=(.19+.7*lakeWind+.19*(1-cos(s*.057)))*breeze
 windShift.value+=dt*gust.value*2.37
 for(let i=0;i<spindrift.length;i++){
  const mist=spindrift[i],period=3.3+i%4*.58
  const t=now/period+i*.683
  const u=t%1
  const d=((i*11.413+52-s)%38+38)%38
  const at=s+d
  const X=path(at)+11*(u-.5)
  mist.position.set(X,.09+.14*sin(i*45+u*6)**2+.21*T.MathUtils.smoothstep(abs(u-.5),.31,.5),-at)
  mist.material.opacity=gust.value*.30*sin(PI*u)*T.MathUtils.smoothstep(d,3,11)*(1-T.MathUtils.smoothstep(d,28,38))
  mist.visible=mist.material.opacity>.009
 }
 if(bull.visible){
  const u=(now*.37)%1
  moosePuff.position.set(-1.35-.85*u,.092+.37*u,.12+.33*u)
  moosePuff.material.opacity=.38*sin(PI*u)
  moosePuff.scale.setScalar(.17+1.13*u)
 }
}
// Two soft mechanical clicks for the spring-loaded flap.
function postSound(side){
 if(!master||muted||!impact)return
 for(const [delay,rate,level] of [[.02,2.01,.12],[.12,1.77,.068],[.91,.74,.23],[1.01,1.32,.1]]){
  const node=audio.createBufferSource(),volume=audio.createGain()
  node.buffer=impact;node.playbackRate.value=rate;volume.gain.value=level
  node.connect(volume)
  if(audio.createStereoPanner){
   const p=audio.createStereoPanner();p.pan.value=side*.59;volume.connect(p).connect(master)
  }else volume.connect(master)
  node.start(audio.currentTime+delay)
 }
}
// Warm bulbs tucked beneath the eaves. Keep the bulbs in one geometry.
const bulbs=group(hut)
const halos=[]
const lampGlass=new T.MeshBasicMaterial({color:0xffe1a2})
const wreath=group(hut,0,3.026,3.96)
for(let i=0;i<30;i++){
 const angle=2*PI*i/30
 part(wreath,i%3?0x194530:0x32634b,.32*cos(angle),.32*sin(angle),0,.18,.17,.149,ball)
 if(i%3===1)part(wreath,0xd42623,.296*cos(angle),.296*sin(angle),.089,.073,.067,.062,ball)
}
for(let side of [-1,1]){
 part(wreath,0xb9221d,.075*side,-.26,.12,.19,.142,.063,ball).rotation.z=side*.36
 part(wreath,0xb9221d,.068*side,-.392,.106,.069,.21,.04).rotation.z=side*.3
 for(let j=0;j<11;j++){
  const x=side*(.235+j*.495),y=5.89-abs(x)*.424-.153-.115*abs(sin(j*.63))
  part(bulbs,0x352223,x,y+.086,5.68,.039,.19,.037)
  const bulb=part(bulbs,0xffe1a2,x,y,5.68,.065,.102,.065,ball)
  bulb.material=lampGlass
  const halo=new T.Sprite(new T.SpriteMaterial({color:0xffad50,map:soft,blending:T.AdditiveBlending,opacity:.4,transparent:true,depthWrite:false}))
  halo.position.set(x,y,5.72);halo.scale.setScalar(.41);bulbs.add(halo);halos.push(halo)
 }
 const pile=group(hut,side*4.56,.04,5.86)
 for(let i=0;i<3;i++){
  for(let k=0;k<4-i;k++){
   const X=(k-(3-i)/2)*.255
   part(pile,0x543122,X,.146+.231*i,0,.264,1.03,.264,roundBase).rotation.x=PI/2
   part(pile,0xb98758,X,.146+.231*i,.52,.217,.038,.217,roundBase).rotation.x=PI/2
  }
 }
 part(pile,cap,0,.788,0,.901,.17,1.17,ball)
 batchParts(pile)
}
batchParts(wreath);batchParts(bulbs)
const steam=[]
for(let i=0;i<13;i++){
 const puff=new T.Sprite(new T.SpriteMaterial({map:soft,color:0xf2e4d5,transparent:true,depthWrite:false}))
 bridge.add(puff);steam.push(puff)
}
const stack=group(locomotive,2.37,3.31,0)
part(stack,steel,0,.28,0,.47,.69,.47,roundBase)
part(stack,steel,0,.65,0,.66,.13,.66,roundBase)
batchParts(stack)
function arrival(now){
 if(hut.visible)for(let i=0;i<halos.length;i++){
  halos[i].material.opacity=(.31+.35*polar.value)*(.93+.067*sin(now*1.87+i*5.6))
 }
 if(bridge.visible){
  for(let i=0;i<steam.length;i++){
   const puff=steam[i],u=(now*.61+i/steam.length)%1
   puff.visible=trainDeparted&&trainX>-81&&trainX<100
   if(!puff.visible)continue
   puff.position.set(trainX+2.37-u*19,11+4.4*u+.47*sin(i*98)*u,.94*u*sin(i*23))
   puff.scale.setScalar(1.4+5.6*u)
   puff.material.opacity=(.44-.21*polar.value)*sin(u*PI)
  }
 }
}
requestAnimationFrame(frame)
