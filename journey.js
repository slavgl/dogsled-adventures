// The optional post route and view controls share the existing world clock.
const photoBtn=$('#photo'),snapBtn=$('#snap'),deliveryBtn=$('#delivery'),dogName=$('#dogName')
let framing=false,photoReturn,photoTimer,petTap,petUntil=0
if(renderer.isWebGLRenderer){
 $('#daylight').hidden=photoBtn.hidden=false
 for(const b of $('#daylight').children)b.setAttribute('aria-pressed',String(b.id===skyMode))
 for(const b of $('#daylight').children)b.onclick=()=>{
  skyPicked=true;skyMode=b.id
  for(const option of $('#daylight').children)option.setAttribute('aria-pressed',String(option===b))
 }
}
function closePhoto(){
 panShot(false)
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
 const post=landmark(d,path(d)+side*4.14,snowHeight(path(d)+side*4.14,d)-.04)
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
 if(rescueRun)searchParty.reset()
 seenSites.clear();siteNotice.hidden=true
 impressions.reset()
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
  const best=Number(localStorage.getItem('yukon-time-'+routeID+'-'+count)||(routeID==='mail'?localStorage.getItem('yukon-time-'+count):null))||Infinity
  if(time<best){
   localStorage.setItem('yukon-time-'+routeID+'-'+count,String(time))
   if(best!==Infinity)result+=' · New best'
  }else result+=' · Best '+format(best)
 }catch{}
 const routeNames=routeID!=='mail'?[routeTitle]:junctions.map(f=>f.chosen<0?f.left:f.right)
 result+='<br><span class="routeResult">'+routeNames.join('  ·  ')+'  ·  '+cleanTurns+' clean turn'+(cleanTurns===1?'':'s')+'</span>'
 result+='<br><span class="routeResult">'+seenSites.size+' of '+sites.length+' landmarks visited</span>'
 hint.innerHTML='<strong>'+(count===3?'All mail delivered':'Welcome to Birch Lodge')+'</strong>'+result
}
function deliver(){
 if(rescueRun){searchParty.act();return}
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
 alongTrail(now)
 recordSites()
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
 if(rescueRun){searchParty.update(dt);return}
 if(mode!=='running')return
 const next=posts.find(p=>!p.sent&&p.d-s<46&&p.d-s>=-4)
 const hit=lastPost&&elapsed<2.8
 if(!next&&!hit)return
 const gap=next?next.d-s:0
 if(next&&gap<=15&&v===0)activePost=next
 if(!hit&&!activePost&&abs(leadOffset())>3.48)return
 $('#cue').textContent=''
 deliveryBtn.hidden=false;deliveryBtn.disabled=!activePost
 deliveryBtn.textContent=hit?'✓  Delivered to '+lastPost.name:activePost?'Deliver to '+next.name+'  →':next.name+'  ·  '+(gap<=15?'Brake to stop':v===0?'Hike '+Math.ceil(gap-12)+' m':gap<11+v*v/(lakeRun?6.6:11)?'Brake now':Math.ceil(gap)+' m')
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
// The fox keeps its own clock once the leaders come into view.
const foxHome=landmark(294,path(294)),fox=group(foxHome)
const rustCoat=0xd75c1d,soot=0x211b21,foxFeet=[],foxEars=[],foxEyes=[]
// Longitudinal sections for the fox. Each hair follows the local surface,
// from the copper saddle down to a pale bib and the white brush tip.
function foxCoat(parent,rows,kind){
 const positions=[],colors=[],index=[],fibres=[],shades=[],normals=[],n=32
 const copper=new T.Color(rustCoat),ivory=new T.Color(0xfff2d9),gold=new T.Color(0xf78a32)
 let seed=41
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 function point(t,a){
  const u=Math.min(rows.length-1.0001,t*(rows.length-1)),i=Math.floor(u)
  const [x,y,h,w]=rows[i].map((b,k)=>b+(rows[i+1][k]-b)*(u-i))
  const v=sin(a),q=cos(a),noise=.055*sin(11*a+25*t)
  const color=copper.clone().lerp(gold,.6*(1-abs(v)))
  const bib=kind===2?T.MathUtils.smoothstep(t+noise*.45,.576,.664):
   1-T.MathUtils.smoothstep(v+noise,kind===1?-.26:-.58,kind===1?-.08:-.28)
  color.multiplyScalar(1-.26*Math.max(v,0)).lerp(ivory,bib)
  if(kind===2)color.multiplyScalar(1-.56*Math.exp(-((t-.562)**2)*196))
  return [x,y+h*v,w*q,color]
 }
 const count=rows.length*3
 for(let j=0;j<=count;j++)for(let k=0;k<n;k++){
  const [x,y,z,c]=point(j/count,2*PI*k/n)
  positions.push(x,y,z);colors.push(c.r,c.g,c.b)
  const u=j*n+k,v=j*n+(k+1)%n
  if(j)index.push(u-n,u,v-n,v-n,u,v)
 }
 const g=new T.BufferGeometry()
 g.setIndex(index)
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals();parent.add(new T.Mesh(g,hairMaterial))
 for(let k=0;k<(kind===1?900:2100);k++){
  const t=random(),a=random()*2*PI,v=sin(a),q=cos(a)
  const [x,y,z,c]=point(t,a),l=(.014+random()*.041)*(kind===1?.53:1)
  fibres.push(x,y-.004*q,z+.004*v,x,y+.004*q,z-.004*v,x+l,y+l*(.45*v-.16),z+l*.44*q)
  c.multiplyScalar(.78+random()*.44)
  for(let j=0;j<3;j++){shades.push(c.r,c.g,c.b);normals.push(.07,v,q)}
 }
 const tufts=new T.BufferGeometry()
 for(const [key,data] of Object.entries({position:fibres,normal:normals,color:shades}))tufts.setAttribute(key,new T.Float32BufferAttribute(data,3))
 parent.add(new T.Mesh(tufts,hairMaterial))
}
foxCoat(fox,[[-.5,.634,.066,.068],[-.407,.581,.147,.123],[-.306,.512,.217,.154],[-.189,.479,.196,.16],[-.054,.482,.155,.139],[.105,.51,.125,.114],[.237,.491,.15,.139],[.319,.478,.135,.12],[.396,.475,.047,.047]],0)
const vixen=group(fox,-.445,.664,0)
foxCoat(vixen,[[-.297,-.038,.018,.021],[-.246,-.043,.037,.047],[-.158,-.029,.064,.076],[-.106,.005,.106,.114],[-.032,.017,.137,.145],[.042,.003,.14,.163],[.108,-.022,.109,.12],[.153,-.028,.044,.056]],1)
part(vixen,soot,-.29,-.031,0,.058,.045,.056,ball)
part(vixen,white,-.206,-.074,0,.164,.037,.085,ball)
const plume=group(fox,.313,.50,0)
foxCoat(plume,[[0,0,.047,.056],[.105,-.017,.092,.079],[.237,-.058,.126,.12],[.393,-.083,.147,.131],[.532,-.089,.132,.12],[.653,-.103,.104,.098],[.763,-.123,.063,.061],[.845,-.153,.003,.004]],2)
for(let side of [-1,1]){
 const ear=group(vixen,.015,.10,side*.081)
 ear.rotation.x=side*.22
 const outer=new T.LatheGeometry([[.055,0],[.073,.029],[.05,.107],[.013,.19],[0,.196]].map(([x,y])=>new T.Vector2(x,y)),12)
 part(ear,soot,0,0,0,.62,1,1,outer)
 part(ear,rustCoat,-.014,0,0,.59,.92,.96,outer)
 part(ear,0xffce91,-.027,.011,0,.47,.74,.74,outer)
 part(ear,0x6d392f,-.039,.034,0,.292,.51,.54,outer)
 batchParts(ear);foxEars.push(ear)
 const eye=group(vixen,-.116,.032,side*.092)
 eye.rotation.y=side*.77
 part(eye,soot,0,0,0,.023,.032,.057,ball)
 part(eye,0xe58e2a,-.012,0,0,.009,.023,.024,ball)
 part(eye,soot,-.016,0,0,.007,.021,.01,ball)
 part(eye,white,-.019,.007,.005,.006,.006,.006,ball)
 batchParts(eye);foxEyes.push(eye)
 beam(vixen,soot,[-.244,-.065,side*.032],[-.175,-.061,side*.053],.004)
 for(let k=0;k<3;k++)beam(vixen,0xbfa892,[-.206,-.047,side*.058],[-.173+.026*k,-.061+.016*k,side*.161],.0015)
 for(let a of [-1,1]){
  const leg=group(fox,.248*a,.465,.087*side)
  const ankle=group(leg,0,-.218,0),paw=group(ankle,0,-.22,0)
  part(leg,rustCoat,0,-.073,0,a>0?.17:.11,.296,.10,ball)
  part(leg,0x713322,0,-.177,0,.088,.139,.074,ball)
  part(ankle,soot,0,-.099,0,.065,.268,.059,ball)
  part(paw,soot,-.023,-.001,0,.117,.062,.074,ball)
  foxFeet.push({leg,ankle,paw,a,side})
 }
}
fox.scale.setScalar(1.19)
batchParts(fox);batchParts(vixen);casts(fox)
const foxShadow=group(foxHome);shadow(foxShadow,1.62,.61,.54)
let crossing=-1
function wildlife(dt,now){
 if(s<240)crossing=-1
 if(!foxHome.visible)return
 if(s>Math.min(279,287-v*1.71)&&crossing<0)crossing=0
 if(crossing>=0)crossing+=dt
 const t=Math.max(0,crossing),distance=Math.min(12.1,t*6.55)
 const run=T.MathUtils.smoothstep(t,0,.16)*(1-T.MathUtils.smoothstep(t,1.55,1.84))
 const offset=5.87-distance,phase=distance*2.81
 const bank=surfaceHeight(foxHome.position.x+offset,294+distance*.19)-elevation(294)
 const beat=phase/(2*PI)
 const height=run*(-.027-.058*cos(2*phase-1.49))
 fox.rotation.z=run*.116*cos(phase-.79)
 fox.position.set(offset,bank+height+.54*(1-cos(fox.rotation.z)),-distance*.19)
 foxShadow.position.set(offset,bank+.018,-distance*.19)
 fox.rotation.y=-.19
 vixen.rotation.y=(1-run)*(1.19+.21*sin(now*2))+.17*run
 vixen.rotation.z=.09*cos(phase)*run+.047*sin(now*2.8)
 plume.rotation.z=.243*cos(phase-.94)*run-.16+.073*sin(now*1.54)
 plume.rotation.y=.19*sin(now*2)
 for(let i=0;i<2;i++){
  foxEars[i].rotation.z=-.42*run+.17*sin(now*2.5+i)*Math.max(0,cos(now*4+i))
  foxEyes[i].scale.y=1-.94*clamp01(1-abs(now%3.92-1.81)*12)
 }
 for(const {leg,ankle,paw,a,side} of foxFeet){
  const cycle=(beat+2-(a>0?.5:0)-(side>0?.12:0))%1
  const swing=clamp01((cycle-.207)/.793)
  const reach=run*(cycle<.207?1.88*(cycle-.1035):.195*cos(PI*swing)+.075*sin(2*PI*swing))
  const tilt=fox.rotation.z
  const top=.465*cos(tilt)+leg.position.x*sin(tilt)
  const down=top+(fox.position.y-bank)/fox.scale.y-.032-.148*run*sin(PI*swing)**2
  const span=Math.hypot(reach,down)
  const flex=2*Math.acos(clamp(span/.438,.1,1))
  leg.position.y=.465-Math.max(0,span-.438)
  leg.rotation.z=Math.atan2(reach,down)-tilt-a*flex*.5
  ankle.rotation.z=a*flex
  paw.rotation.z=-leg.rotation.z-ankle.rotation.z-tilt+.52*run*sin(PI*swing)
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
 storm.rotation.x=.04*sin(s*2.83)*Math.min(1,v*.15)+.12*gradeAt(s)
 flameLight.getWorldPosition(lanternWorld.value)
 lanternPower.value=flameLight.intensity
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
 gust.value=(ridgeRun?.62+.59*breeze:(.19+.7*lakeWind+.19*(1-cos(s*.057)))*breeze)
 windShift.value+=dt*gust.value*2.37
 for(let i=0;i<spindrift.length;i++){
  const mist=spindrift[i],period=3.3+i%4*.58
  const t=(now*.24+windShift.value*.42)/period+i*.683
  const u=t%1
  const d=((i*11.413+52-s)%38+38)%38
  const at=s+d
  const X=path(at)+11*(u-.5)
  mist.position.set(X,surfaceHeight(X,at)+.07+.14*sin(i*45+u*6)**2+.21*T.MathUtils.smoothstep(abs(u-.5),.31,.5),-at)
  mist.material.opacity=gust.value*(.24-.11*polar.value)*sin(PI*u)*T.MathUtils.smoothstep(d,3,11)*(1-T.MathUtils.smoothstep(d,28,38))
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
// Close roadside details are grouped by location, so only nearby clusters draw.
function roadside(d,r){
 const X=path(d)+r
 return landmark(d,X,surfaceHeight(X,d)-elevation(d))
}
function finishScenery(obj){batchParts(obj);casts(obj)}
const spruces=[],shedding=[]
const needles=[0,1,2].map(i=>new T.MeshLambertMaterial({map:firs[i].map,alphaTest:.34,side:T.DoubleSide}))
const frozenWall=new T.MeshStandardMaterial({roughness:.36,vertexColors:true})
frozenWall.onBeforeCompile=shader=>{
 shader.uniforms.iceGrain={value:terrainDetail}
 shader.vertexShader='varying vec3 frozen;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n frozen=position;')
 shader.fragmentShader='uniform sampler2D iceGrain;varying vec3 frozen;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec2 p=vec2(frozen.z+.36*frozen.x,frozen.y);
  vec3 m=texture2D(iceGrain,p*vec2(.16,.13)).rgb;
  float rime=texture2D(iceGrain,p*vec2(.32,.061)+m.rb*.008).g;
  diffuseColor.rgb*=.68+.54*m.b+.27*rime;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.93,.99),smoothstep(.49,.89,(normalize(vNormal)*mat3(viewMatrix)).y+.46*m.r)*.58);
 `)
}
const twigGeo=new T.SphereGeometry(.5,6,3)
for(const [d,r,h] of [[18,-5.7,5.3],[44,6,7],[76,5.7,5],[118,5.5,5],[148,-6,7],[201,6,6],[269,5.9,7],[302,-5.9,5],[331,-6,6],[365,6,7],[406,-6,4],[478,-6,6],[516,-6,7],[570,6,6]]){
 if(lakeRun&&lakeCover(d)>.18)continue
 const fir=roadside(d,r),boughs=group(fir)
 part(fir,0x503d31,0,h*.43,0,.35,h*1.24,.35,cone)
 for(let k=0;k<6;k++){
  const a=k*2.4
  beam(fir,bark,[0,.34,0],[.63*cos(a),-.09,.63*sin(a)],.105)
 }
 for(let k=0;k<54;k++){
  const t=k/54,a=k*2.399+.43*sin(k*8.3)+d,y=h*(.18+.78*t),len=h*(.192-.173*t)*(.83+.27*sin(k*6.73))
  const dx=cos(a)*len,dz=sin(a)*len
  beam(boughs,bark,[0,y,0],[dx,y-.38*len,dz],.037)
  for(let q=0;q<3;q++){
   const u=.34+.29*q,w=.44-.074*q
   for(let snow=0;snow<2;snow++){
    const limb=part(boughs,snow?0xe1e9fa:k%3?0x44505a:0x515e67,dx*u,y-.42*len*u+len*(snow?.104:0),dz*u,len*(snow?.54:.68),len*(snow?.139:.22),len*w*.84,twigGeo)
    limb.rotation.set(0,-a,-.53-.09*q,'YXZ')
   }
  }
 }
 finishScenery(fir);finishScenery(boughs)
 for(let j=0;j<3;j++){
  const spray=new T.Mesh(cards,needles[(j+d)%3])
  spray.position.y=h*.49;spray.scale.set(h*(.606+.045*sin(j+d)),h*1.09,1)
  spray.rotation.y=d+j*PI/3
  spray.receiveShadow=true;boughs.add(spray)
 }
 spruces.push({d,boughs})
 if(h>=6){
  const dust=new T.Sprite(new T.SpriteMaterial({map:soft,depthWrite:false,transparent:true}))
  fir.add(dust);shedding.push({dust,d,r})
 }
}
// Frozen cascade on the shaded face of the pass.
const cascade=landmark(435,path(435))
for(let k=0;ridgeRun&&k<56;k++){
 const z=(k-28)*.16,at=435-z
 const offset=-(6.16+.51*cos(k*.39)+.48*sin(k*1.84))
 const X=path(at)+offset,baseY=surfaceHeight(X,at)-elevation(435)
 const top=baseY+Math.max(.47,(surfaceHeight(path(at)-9.25,at)-elevation(435)-baseY)*(.68+.19*sin(k*.35)+.09*cos(4*k))*sin(k*PI/56)**.53)
 const height=Math.max(.4,top-baseY)
 const px=X-path(435)
 const column=part(cascade,[0x86bbd2,0xb2d8ec,0xdcebf7,0x9ec4d8][k%4],px-.64,baseY+height*.46,z,.56,height*1.19,.42,twigGeo)
 column.rotation.z=.15+.104*sin(k*1.74)
 for(let j=0;j<4;j++){
  const t=j*.245+.09
  part(cascade,j%2?0xbfd5e4:0xe4eef5,px-.8*t,baseY+(t+.062*cos(k*7.46))*height,z,.32+.37*cos(k*j)**2,.12+.51*sin(j*3+k)**2,.39,twigGeo)
 }
 part(cascade,0xe6f8fd,px-.34,top-height*.29,z,.18,height*(.29+.27*sin(k)**2),.2,cone).rotation.z=PI+.19
 part(cascade,snowWhite,px-1.36,top,z,2.1,.48,.87,twigGeo)
 part(cascade,0xcbdfea,px,baseY+.05,z,1.4,.76,1,twigGeo)
}
finishScenery(cascade)
for(const o of cascade.children)if(o.material===enamelPaint)o.material=frozenWall
// Canvas survey camp with a stovepipe and a storm lamp.
const camp=roadside(350,6.8)
camp.rotation.y=-.72
for(const a of [-1,1]){
 part(camp,0xc17438,.79*a,.94,0,2.65,.084,3.56).rotation.z=-a*.93
 part(camp,snowWhite,.76*a,1.04,0,2.42,.098,3.56).rotation.z=-a*.93
 beam(camp,trim,[0,2.09,1.85],[a*1.63,-.25,1.85],.089)
 beam(camp,trim,[0,1.98,1.86],[a*2.22,-.35,2.16],.015)
}
for(let j=0;j<22;j++){
 const width=3.25-j*.146
 part(camp,j>5?0xbf753a:0x955028,0,j*.1-.18,1.74,width,.108,.033)
}
part(camp,0x532d26,0,.51,1.79,1,1.27,.045)
part(camp,0x454047,.74,1.74,-.5,.154,2.05,.154)
lantern(camp,-1.48,1.14,1.99)
part(camp,trim,-1.48,.33,1.99,.085,1.61,.085)
finishScenery(camp)
for(const [d,r,label] of [[29,4.1,ridgeRun?'EAGLE PASS':lakeRun?'ICE LAKE':'OTTER LAKE'],[306,4.2,ridgeRun?'SUMMIT':'ICE CROSSING'],[512,4.2,'BIRCH LODGE']]){
 const post=roadside(d,r)
 post.rotation.y=-Math.sign(r)*.49
 part(post,trim,0,.79,0,.155,2,.145)
 part(post,cedar,0,1.52,0,1.96,.55,.134)
 part(post,snowWhite,0,1.81,0,2,.11,.25,ball)
 const lettering=texture(512,(c,n)=>{
  c.fillStyle='#512f26';c.fillRect(0,0,n,n)
  c.lineWidth=6;c.strokeStyle='#bb9164';c.strokeRect(9,20,494,472)
  c.scale(1,3.6);c.textAlign='center';c.fillStyle='#ffe6ad';c.font='bold 60px Georgia';c.fillText(label,256,91,461)
 })
 lettering.anisotropy=8
 const face=new T.Mesh(cards,new T.MeshBasicMaterial({map:lettering}))
 face.position.set(0,1.52,.097);face.scale.set(1.91,.5,1);post.add(face)
 finishScenery(post)
}
// Two signed forks. The centre islands stay clear until both lanes
// have room for a full team. Poles follow the outer shoulders.
for(const f of junctions){
 const side=Math.sign(f.width)
 for(const dir of [-1,1]){
  const d=f.start+4
  const post=roadside(d,dir*4.96+splitAt(d)*.5)
  post.rotation.y=-dir*.42
  part(post,trim,0,.92,0,.13,2.12,.13)
  part(post,cedar,0,1.62,0,2.75,.86,.18)
  part(post,cap,0,2.07,0,2.86,.14,.26,ball)
  const map=texture(512,(c,n)=>{
   c.fillStyle='#392c25';c.fillRect(0,0,n,n)
   c.strokeStyle='#dcac70';c.lineWidth=6;c.strokeRect(6,13,500,486)
   c.scale(1,3.25);c.fillStyle='#fff0c8';c.textAlign='center';c.font='bold 43px Georgia'
   c.fillText((dir<0?'← ':'')+(dir<0?f.left:f.right).toUpperCase()+(dir>0?' →':''),256,72,463)
   c.font='bold 29px system-ui';c.fillStyle='#fac281'
   c.fillText((dir<0?'HAW':'GEE')+'   /   '+(f===junctions[0]?(dir<0?'SLICK':'CLIMB'):(dir<0?'NARROW':'STEEP')),256,122)
  })
  map.anisotropy=8
  const sign=new T.Mesh(cards,new T.MeshBasicMaterial({map}))
  sign.scale.set(2.67,.79,1);sign.position.set(0,1.62,.106);post.add(sign)
  finishScenery(post)
 }
 for(let d=f.start+12;d<f.end-5;d+=13){
  const pole=roadside(d,splitAt(d)+side*4.63)
  part(pole,trim,0,.42,0,.094,1.33,.094)
  part(pole,0x2d7292,0,1,0,.143,.34,.143)
  part(pole,0xffedd3,0,1.03,0,.147,.067,.147)
  finishScenery(pole)
  if(abs(splitAt(d))>11.7){
   const island=roadside(d,.5*splitAt(d))
   for(let k=0;k<6;k++){
    const w=.75+.65*cos(k*1.83)**2
    part(island,0x555567,sin(k*2),-.12,k*.56-1.4,w*1.4,w*.96,w,ball).rotation.z=.36*sin(k)
    part(island,snowWhite,sin(k*2),w*.26,k*.56-1.4,w*1.28,.42,w,ball).rotation.z=.29*sin(k)
   }
   finishScenery(island)
  }
 }
}
// A snow fence marks the exposed edge of the high trail.
for(let d=425;!lakeRun&&d<455;d+=3){
 const a=courseX(d,1)+4.48,b=courseX(d+3,1)+4.48
 const fence=roadside(d,a-path(d))
 const rise=surfaceHeight(b,d+3)-fence.position.y
 part(fence,cedar,0,.48,0,.138,1.41,.138)
 part(fence,cap,0,1.19,0,.19,.08,.19,ball)
 for(const y of [.42,.93])beam(fence,cedar,[0,y,0],[b-a,y+rise,-3],.081,.113)
 beam(fence,cap,[0,1,0],[b-a,1+rise,-3],.065,.144)
 finishScenery(fence)
}
// A fractured lip of rock, with snow settling only on its upper shelves.
const slate=new T.DodecahedronGeometry(.5,0)
const stones=new T.BufferGeometry().copy(slate)
const coords=stones.attributes.position
for(let i=0;i<coords.count;i++){
 const X=coords.getX(i),Y=coords.getY(i),Z=coords.getZ(i)
 coords.setXYZ(i,X*(1+.17*sin(17*Z+Y))+.23*Y,Y*(.86+.27*cos(14*X)),Z*(1+.19*sin(Y*8)))
}
stones.computeVertexNormals()
stones.setIndex(Array.from({length:coords.count},(_,i)=>i))
for(const d of routeID==='mail'?[425,431,450,456]:[]){
 for(const side of [-1,1]){
  const ledge=roadside(d,side*4.18)
  for(let i=0;i<9;i++){
   const a=i*2.36+d*side,w=.59+1.36*sin(a)**2
   const z=i*.56-2.16,xx=side*(.23+.76*cos(2.13*a))
   const yy=surfaceHeight(ledge.position.x+xx,d-z)-ledge.position.y
   const pitch=.28*sin(a*.72)
   const stone=part(ledge,i%2?0x626579:0x707587,xx,yy-.06,z,w*1.18,w*.96,w*1.25,stones)
   stone.rotation.set(.17*cos(a),a,pitch)
   part(ledge,snowWhite,xx,yy+w*.29,z,w*1.18,w*.44,w*1.41,ball).rotation.z=pitch
  }
  finishScenery(ledge)
 }
}
// Ravens lift from the verge as the leaders approach.
const rookery=roadside(112,3.1)
const ravens=Array.from({length:4},(_,i)=>{
 const bird=group(rookery),wings=[]
 part(bird,0x161926,0,0,0,.176,.196,.47,ball)
 part(bird,0x181a26,0,.081,-.187,.156,.16,.18,ball)
 part(bird,0x11121a,0,.072,-.305,.079,.07,.15)
 for(const a of [-1,1]){
  const wing=group(bird)
  part(wing,0x202532,a*.19,.04,0,.47,.065,.23,twigGeo).rotation.z=a*.22
  for(let j=0;j<5;j++)part(wing,0x151928,a*(.43-j*.018),.084,-.065+.05*j,.354,.031,.069,twigGeo).rotation.y=-a*(.1+.14*j)
  wings.push(wing);finishScenery(wing)
 }
 finishScenery(bird)
 return {bird,wings}
})
let takeoff=-1
// A small herd silhouetted across the hollow.
const herd=Array.from({length:4},(_,i)=>{
 const d=257+3*i,obj=landmark(d,path(d)-12)
 part(obj,0x745346,0,1.12,0,1.58,.68,.52,ball)
 part(obj,0xeee2cb,.62,1.17,0,.41,.49,.53,ball)
 const head=group(obj,-.59,1.15,0)
 part(head,0xbba38a,-.14,.24,0,.48,.91,.46,ball).rotation.z=.52
 part(head,0x674a38,-.44,.64,0,.62,.33,.29,ball)
 for(const a of [-1,1]){
  beam(head,antler,[-.33,.69,.08*a],[.12,1.1,.38*a],.056)
  for(let k=0;k<3;k++)beam(head,antler,[-.24+.16*k,.78+.14*k,(.15+.1*k)*a],[-.34+.12*k,1.1+.12*k,(.18+.11*k)*a],.036)
 }
 finishScenery(obj);finishScenery(head)
 const legs=[]
 for(const a of [-1,1]){
  const pair=group(obj,0,1,0)
  for(const b of [-1,1])beam(pair,0x503b33,[b*.46,0,b*a*.16],[b*.56,-1.09,b*a*.16],.087)
  finishScenery(pair);legs.push(pair)
 }
 obj.scale.setScalar(i===2?.71:1)
 return {obj,head,legs,d}
})
// A second mail team traverses the far shore, seen in profile.
const mailRelay=landmark(192,pondX,.109)
const relayDogs=[]
for(let j=0;j<4;j++){
 const dog=group(mailRelay,-j*1.19,0,0)
 part(dog,j%2?0x292c34:0x677081,0,.56,0,.94,.41,.34,ball)
 part(dog,0xd5d4da,-.48,.71,0,.38,.3,.28,ball)
 for(let a of [-1,1])part(dog,0x242834,-.45,.89,.08*a,.1,.18,.106,cone)
 beam(dog,0x626371,[.39,.65,0],[.82,.43,0],.12)
 finishScenery(dog)
 const feet=[]
 for(let a of [-1,1]){
  const l=group(dog,0,.54,0)
  for(let b of [-1,1])beam(l,0xbcbaca,[b*.29,0,b*a*.1],[b*.31,-.55,b*a*.1],.085)
  finishScenery(l);feet.push(l)
 }
 relayDogs.push({dog,feet})
}
beam(mailRelay,trim,[-3.4,.44,0],[1.3,.38,0],.029)
part(mailRelay,wood,2.09,.14,0,1.84,.11,.66)
part(mailRelay,0x9f3822,2,.41,0,1.21,.48,.61,pack)
beam(mailRelay,cedar,[2.55,.17,0],[2.8,.96,0],.089)
finishScenery(mailRelay)
const valleyHaze=[91,172,221,320,538,598].map((d,i)=>{
 const veil=new T.Sprite(new T.SpriteMaterial({map:soft,transparent:true,depthWrite:false}))
 veil.scale.set(54,4.7+i%3,1);scene.add(veil)
 return {veil,d}
})
// Ice road beacons and the old harbour light. Each post sits on the
// actual surface, with a streak of light along the polished ice.
const lifts=[],windsocks=[],harbour=[]
if(lakeRun){
 lake.visible=false
 for(let d=12;d<550;d+=20){
  if(lakeCover(d)<.45)continue
  const side=cos(d*.031)>0?-1:1
  const lamp=roadside(d,side*4.85)
  lantern(lamp,0,1.15,0)
  const streak=new T.Mesh(shadowPlane,new T.MeshBasicMaterial({map:soft,color:0xff963c,transparent:true,opacity:.56,blending:T.AdditiveBlending,depthWrite:false}))
  streak.position.set(0,.032,1.6);streak.scale.set(.79,1,4.2)
  lamp.add(streak)
  finishScenery(lamp.children[0])
 }
 for(const [d,side] of [[54,1],[109,-1],[215,1],[269,-1],[311,1],[436,1],[505,-1]]){
  const island=roadside(d,side*(15+3*sin(d)))
  for(let j=0;j<11;j++){
   const w=1.4+1.6*sin(j+d)**2,X=sin(j*1.9)*2.74,Z=cos(j*2.7)*3
   part(island,0x354862,X,-.1,Z,w*1.3,w,w,stones).rotation.y=j
   part(island,snowWhite,X,w*.33,Z,w*1.44,.64,w*1.22,ball)
  }
  part(island,cap,0,.33,0,7.7,1.32,7.2,ball)
  if(d===54){
   for(let j=0;j<6;j++){
    const radius=1.42-.109*j
    part(island,j%2?0xb33d28:0xffefd6,0,1.4+j*1.11,0,1,1,1,new T.CylinderGeometry(radius-.11,radius,1.12,12))
   }
   const iron=0x34303a
   for(const y of [7.48,8.91])part(island,iron,0,y,0,1,1,1,new T.CylinderGeometry(1.43,1.46,.18,16))
   part(island,iron,0,9.54,0,3.13,1.18,3.13,cone)
   part(island,cap,0,9.76,0,2.84,1.09,2.84,cone)
   for(let j=0;j<8;j++)part(island,iron,.92*cos(j*PI/4),8.2,.92*sin(j*PI/4),.092,1.56,.092)
   const glass=part(island,0xffba51,0,8.21,0,1.42,1.27,1.42,new T.CylinderGeometry(.5,.5,1,12))
   glass.material.emissive.setHex(0xffad47)
   const light=new T.Sprite(new T.SpriteMaterial({color:0xffb853,map:soft,depthWrite:false,transparent:true,blending:T.AdditiveBlending}))
   light.position.set(0,8.21,1.1);light.scale.setScalar(7.6);island.add(light);harbour.push(light)
  }else{
   for(let j=0;j<3;j++){
    const tree=new T.Mesh(cards,needles[j])
    tree.rotation.y=-side*.48;tree.position.set(j*1.7-1.7,3.45+.67*j,j-1)
    tree.scale.set(3+j*.54,5.84+1.34*j,1);island.add(tree)
   }
  }
  finishScenery(island)
 }
}
if(ridgeRun){
 for(const d of [59,241,461]){
  const lift=landmark(d,path(d))
  // Follow the high side of the pass so the cabins clear every outcrop.
  const uphill=Math.sign(alpineFace(d,1))
  let clearance=13.5
  for(let x=-22;x<=22;x++)clearance=Math.max(clearance,surfaceHeight(path(d)+x,d)-elevation(d)+5.5-.24*x*uphill)
  const depth=x=>clearance+.24*x*uphill+.0019*x*x
  for(const side of [-1,1]){
   const x=side*22,base=surfaceHeight(path(d)+x,d)-elevation(d),top=depth(x)
   for(const a of [-1,1]){
    beam(lift,steel,[x+a*1.73,base-2,0],[x+a*.66,top,0],.26)
    for(let k=0;k<5;k++){
     const y=base+(top-base)*k/5
     beam(lift,steel,[x+a*(1.62-.19*k),y,0],[x-a*(1.44-.19*k),y+(top-base)/5,0],.105)
    }
   }
   part(lift,steel,x,top,0,4.8,.36,2.93)
   part(lift,cap,x,top+.24,0,4.93,.19,2.98)
   beacon(lift,x,top+.48,.71,0xff3622,.31)
   for(let k=-22;k<22;k+=2)beam(lift,steel,[k,depth(k),1.01*side],[k+2,depth(k+2),1.01*side],.056)
   const car=group(lift)
   beam(car,steel,[0,0,0],[0,-1.64,0],.16)
   part(car,0xb2271a,0,-2.92,0,2.96,2.55,1.8,pack)
   part(car,cap,0,-1.56,0,3.12,.25,1.96,pack)
   for(const a of [-1,1])for(let j=-1;j<=1;j++){
    const pane=part(car,0xffce80,j*.864,-2.38,.881*a,.74,.94,.101)
    pane.material.emissive.setHex(0xab6128)
   }
   part(car,steel,0,-4.16,0,2.81,.18,1.61)
   finishScenery(car)
   lifts.push({car,side,depth,d})
  }
  finishScenery(lift)
 }
 for(let d=21;d<590;d+=36){
  const pole=roadside(d,4.46)
  part(pole,trim,0,1.38,0,.084,3.14,.084)
  const sock=group(pole,0,2.82,0)
  for(let j=0;j<6;j++){
   const stripe=new T.CylinderGeometry(.31-.031*(j+1),.31-.031*j,.268,10)
   part(sock,j%2?0xffeed1:0xdf4022,.263*j+.13,0,0,1,1,1,stripe).rotation.z=-PI/2
  }
  finishScenery(sock);windsocks.push(sock)
 }
}
// Keep the route-specific scenery out of the other routes' visibility pass.
for(const obj of [bull,foxHome,bridge,mailRelay,...herd.map(h=>h.obj)])obj.userData.offRoute=routeID!=='mail'
pond.userData.offRoute=!lakeRun
camp.userData.offRoute=rookery.userData.offRoute=!ridgeRun
const sightAtlas={
 rescue:[],
 mail:[[68,'Moose Bend'],[143,'Alder Mill'],[294,'Fox Hollow'],[493,'Midnight Express'],[550,'Birch Bells']],
 ridge:[[59,'Eagle Tramway'],[112,'Raven Roost'],[174,'North Star Observatory'],[353,'Fire Lookout'],[435,'Crystal Falls']],
 lake:[[54,'Harbour Light'],[187,'Anglers Cove'],[324,'The Icebound Star'],[390,'Glacier Airfield'],[491,'Blue Ice Arch']]
}
const sites=sightAtlas[routeID],seenSites=new Set(),siteNotice=document.createElement('div')
siteNotice.id='sighting';siteNotice.hidden=true;siteNotice.setAttribute('role','status')
document.body.append(siteNotice)
let noticeUntil=0
const journals={}
for(const b of $('#routes').children){
 const id=b.dataset.route
 if(id==='rescue'){
  const label=document.createElement('small')
  label.textContent='Search'
  try{if(localStorage.getItem('yukon-rescue'))label.textContent='✓ Safe'}catch{}
  b.append(label);continue
 }
 let saved=[]
 try{saved=JSON.parse(localStorage.getItem('yukon-sites-'+id)||'[]')}catch{}
 const visited=new Set(sightAtlas[id].filter(([d])=>Array.isArray(saved)&&saved.includes(d)).map(([d])=>d))
 const count=document.createElement('small')
 b.append(count)
 const update=()=>count.textContent=(visited.size===sightAtlas[id].length?'✓ ':'')+visited.size+'/'+sightAtlas[id].length+' sights'
 journals[id]={visited,update};update()
}
function recordSites(){
 if(mode==='running'){
  for(const [d,name] of sites){
   if(s<d-29||s>d||seenSites.has(d))continue
   seenSites.add(d)
   const {visited,update}=journals[routeID]
   const first=!visited.has(d)
   visited.add(d);update()
   try{localStorage.setItem('yukon-sites-'+routeID,JSON.stringify([...visited]))}catch{}
   siteNotice.textContent=name
   siteNotice.dataset.label=(first?'Discovered':'Landmark')+'  ·  '+seenSites.size+' / '+sites.length
   noticeUntil=time+2.55
  }
 }
 siteNotice.hidden=mode!=='running'||time>=noticeUntil||framing||stopped
}
const movingSites=[]
function gable(root,y,w,depth){
 for(const a of [-1,1]){
  part(root,0x512f2a,a*w*.25,y,0,w*.65,.19,depth).rotation.z=-a*.67
  part(root,cap,a*w*.25,y+.13,0,w*.66,.17,depth+.09).rotation.z=-a*.67
 }
}
function windowLight(root,x,y,z,w,h){
 part(root,0x482f2d,x,y,z,w+.19,h+.18,.12)
 part(root,0xffdc8e,x,y,z+.07,w,h,.04).material=lampGlass
 part(root,trim,x,y,z+.11,.054,h,.06)
 part(root,trim,x,y,z+.11,w,.064,.06)
}
if(routeID==='mail'){
 // The mill wheel turns independently of the mill and its frozen flume.
 const mill=roadside(143,-9.3)
 mill.rotation.y=.66
 part(mill,0x9c3826,0,1.52,0,5.6,5,4.4)
 for(let i=0;i<19;i++)part(mill,0x743426,i*.3-2.7,1.87,2.21,.055,4.2,.06)
 gable(mill,4.1,6.56,5.39)
 for(let i=0;i<9;i++)part(mill,0x933222,0,4+i*.13,2.15,5.4-i*.61,.18,.14)
 windowLight(mill,-1.49,2.4,2.27,1.23,1.56)
 part(mill,trim,-1.7,4.9,-1,.77,3.27,.79)
 part(mill,cap,-1.7,6.53,-1,.93,.16,.92)
 const wheel=group(mill,1.35,1.62,2.92)
 for(let i=0;i<18;i++){
  const a=i*PI/9
  for(const z of [-.36,.36]){
   part(wheel,0x64351b,1.7*cos(a),1.7*sin(a),z,.17,.64,.13).rotation.z=a
   if(i%2===0)beam(wheel,cedar,[0,0,z],[1.7*cos(a),1.7*sin(a),z],.118)
  }
  part(wheel,wood,1.76*cos(a),1.76*sin(a),0,.37,.11,.94).rotation.z=a
 }
 part(wheel,steel,0,0,0,.44,.44,1.65,ball)
 finishScenery(wheel);finishScenery(mill)
 movingSites.push(now=>wheel.rotation.z=now*.38)
 const chapel=roadside(550,-8.9)
 chapel.rotation.y=.67
 part(chapel,0xb94734,0,1.34,0,4.5,4.9,6)
 gable(chapel,4,5.57,7)
 for(const a of [-1,1])windowLight(chapel,a*1.52,2.12,3.04,.65,1.42)
 part(chapel,0x803329,0,2.4,3.02,1.77,6.9,1.82)
 part(chapel,trim,0,1,3.95,1.19,2.27,.14)
 for(const a of [-1,1])for(const b of [-1,1])part(chapel,white,.76*a,6.62,3+.76*b,.18,1.85,.18)
 part(chapel,0x284254,0,9,3,3.31,3.85,3.31,new T.ConeGeometry(.5,1,4).rotateY(PI/4))
 const bell=group(chapel,0,7.28,3)
 part(bell,0xc58034,0,-.86,0,1,1,1,new T.CylinderGeometry(.24,.61,.92,14))
 part(bell,trim,0,-1.39,0,.19,.25,.19,ball)
 lantern(chapel,0,2.66,4.22)
 finishScenery(bell);finishScenery(chapel)
 movingSites.push(now=>bell.rotation.z=.38*sin(2.4*now))
}
if(ridgeRun){
 const dome=roadside(174,10)
 part(dome,0x586575,0,1.3,0,1,1,1,new T.CylinderGeometry(3.4,3.75,5,24))
 for(let j=0;j<16;j++){
  const a=j*PI/8
  part(dome,0xffcd88,3.52*sin(a),2.67,3.52*cos(a),.85,.74,.1).rotation.y=a
 }
 part(dome,steel,0,3.89,0,1,1,1,new T.CylinderGeometry(3.85,3.85,.44,24))
 const scope=group(dome,0,4.06,0)
 for(const side of [-1,1]){
  const shell=new T.SphereGeometry(3.49,24,12,side<0?.18:PI+.18,PI-.36,0,PI/2)
  part(scope,cap,0,0,0,1,1,1,shell).rotation.y=PI/2
 }
 part(scope,steel,0,0,0,6.41,6.42,6.41,ball)
 const tube=group(scope,0,0,0)
 tube.rotation.x=-.66
 for(const [z,r,h,tint] of [[2.2,.51,5.7,0x37485e],[4.81,.62,.42,0xc4cdd7],[5.04,.48,.05,0x193854]]){
  part(tube,tint,0,0,z,1,1,1,new T.CylinderGeometry(r,r,h,20)).rotation.x=PI/2
 }
 beacon(dome,3.53,4,0,0xff3123,.19)
 finishScenery(tube);finishScenery(scope);finishScenery(dome)
 movingSites.push(now=>scope.rotation.y=-.81+.69*sin(now*.26))
 const tower=roadside(353,-8.2)
 tower.rotation.y=.51
 for(const a of [-1,1])for(const b of [-1,1]){
  beam(tower,cedar,[a*2.14,-2,b*2.14],[a*1.48,8,b*1.48],.29)
  for(let j=0;j<2;j++){
   const r=2-.23*j
   beam(tower,wood,[a*r,j*4,b*r],[-a*(r-.23),4+j*4,b*(r-.23)],.14)
  }
 }
 part(tower,trim,0,8,0,5.55,.31,5.55)
 part(tower,0xad3922,0,9.23,0,4.16,2.32,4.16)
 for(let j=0;j<4;j++){
  const face=group(tower);face.rotation.y=j*PI/2
  for(let i=-1;i<=1;i++)windowLight(face,i*1.33,9.49,2.09,1.13,1.2)
  finishScenery(face)
 }
 part(tower,cap,0,11.14,0,1,1,1,new T.CylinderGeometry(.24,4.09,1.77,4).rotateY(PI/4))
 part(tower,steel,0,12.98,0,.11,3.1,.11)
 beacon(tower,0,14.5,0,0xff3311,.23)
 finishScenery(tower)
}
if(lakeRun){
 const ship=roadside(324,-11)
 ship.rotation.set(.06,.92,-.13)
 // A listing packet schooner. Taper the planks towards bow and stern.
 for(let j=0;j<19;j++){
  const z=(j-9)*.62,r=1-(z/6.2)**2
  part(ship,0x64342a,0,.41+.52*(1-r),z,4.2*r,2.18,.69)
  part(ship,0xbe743a,0,1.32+.52*(1-r),z,4.24*r,.17,.7)
  part(ship,cap,0,1.57+.52*(1-r),z,4.31*r,.23,.76)
  if(j%2)for(const a of [-1,1])part(ship,brass,a*2.1*r,.83,z,.098,.3,.33,ball)
 }
 part(ship,0x86472a,0,2.22,-3.26,2.55,1.41,2.55)
 part(ship,cap,0,3,-3.26,2.88,.27,2.75)
 windowLight(ship,0,2.41,-1.96,1.79,.68)
 for(const z of [-1.58,2.12]){
  const h=z<0?10.6:8.15
  beam(ship,wood,[0,1.5,z],[0,h,z],.16)
  for(const a of [-1,1]){
   beam(ship,trim,[a*1.83,1.49,z],[0,h-.53,z],.034)
   beam(ship,trim,[0,2.17,z+a*3.48],[0,h-.53,z],.037)
  }
  for(let i=0;i<2;i++){
   const y=h-1.71-i*2.14
   part(ship,wood,0,y,z,5.4-i*.7,.13,.13)
   part(ship,0xd9cdb7,0,y-.18,z,5.27-i*.7,.47,.49,ball)
  }
  lantern(ship,0,h,z)
 }
 finishScenery(ship)
 const arch=landmark(491,path(491))
 for(let j=0;j<25;j++){
  const a=PI*j/24,X=8.95*cos(a),y=9.8*sin(a)
  const size=2.4+.65*cos(j*2.4)+1.57*cos(a)**4
  part(arch,j%3?0x83c6dd:0xafddec,X,y,.28*sin(j),size,3.34,3.73,stones).rotation.z=a
  part(arch,cap,X,y+.35*size,0,size*1.18,.91,3.44,ball)
  if(j>5&&j<19){
   const h=1.16+.71*sin(7*j)
   part(arch,0xbce8fa,X,y-.97-h*.32,1,.46,h,.49,cone).rotation.x=PI
  }
 }
 finishScenery(arch)
}

function routeMotion(now){
 for(const move of movingSites)move(now)
 for(const light of harbour)light.material.opacity=.31+.64*Math.max(0,cos(now*1.3))**9
 for(const {car,side,depth,d} of lifts){
  const x=side*20*sin(.235*now+d)
  car.position.set(x,depth(x),side*1.01)
  car.rotation.z=.035*sin(now*2.13+d)
 }
 for(const sock of windsocks){
  sock.rotation.z=-.45+.32*gust.value+.081*sin(now*6+sock.parent.position.z)
  sock.rotation.y=.34*sin(.89*now)+.19*sin(now*2.7+sock.parent.position.z)
 }
}

function alongTrail(now){
 routeMotion(now)
 for(let i=0;i<needles.length;i++)needles[i].map=firs[i].map
 for(const {veil,d} of valleyHaze){
  const dist=abs(d-s)
  veil.visible=dist<99&&dist>12
  if(!veil.visible)continue
  veil.position.set(path(d)+sin(.25*now+d)*3,elevation(d)+.49,-d)
  veil.material.color.copy(scene.fog.color)
  veil.material.opacity=.235*T.MathUtils.smoothstep(dist,12,31)*(1-T.MathUtils.smoothstep(dist,70,99))
 }
 for(const {d,boughs} of spruces){
  if(abs(s-d)<110)boughs.rotation.z=.016*gust.value*sin(now*1.54+d)
 }
 for(const {dust,d,r} of shedding){
  const t=(now*.26+d*.29)%1
  dust.visible=abs(s-d)<37&&t<.41
  if(dust.visible){
   dust.position.set(-Math.sign(r)*1.1+t,2.76-16*t*t,.18)
   dust.material.opacity=.53*sin(PI*t/.41)
   dust.scale.set(.35+2*t,.47+4*t,1)
  }
 }
 if(s<72)takeoff=-1
 if(s>83&&takeoff<0)takeoff=now
 if(rookery.visible)ravens.forEach(({bird,wings},i)=>{
  const t=takeoff<0?0:Math.max(0,now-takeoff-.16*i)
  bird.position.set(-.58*i-t*(1.96+.57*i),.154+2.38*t+.14*sin(8*t),i*.42-4.9*t)
  bird.rotation.y=.57
  wings.forEach((l,k)=>l.rotation.z=(k?1:-1)*(t>0?.75*sin(17*t+i):-1.29))
 })
 herd.forEach(({obj,d,legs,head},i)=>{
  if(!obj.visible)return
  const f=clamp01((s-202)/64)
  const X=courseX(d,1)-5.6-i*1.03-2.8*f
  obj.position.set(X,surfaceHeight(X,d),-d)
  head.rotation.z=.38+.42*sin(now*1.37+i)
  legs.forEach((l,k)=>l.rotation.z=(k?1:-1)*.24*sin(now*4.8+i)*Math.min(1,v*.2)*sin(f*PI))
 })
 if(mailRelay.visible){
  mailRelay.position.x=pondX+3.75-8.56*T.MathUtils.smoothstep(s,120,185)
  relayDogs.forEach(({dog,feet},j)=>{
   const p=now*12+j*1.91,run=Math.min(1,v*.29)*sin(PI*clamp01((s-120)/65))
   dog.position.y=.034*run*cos(2*p)
   feet.forEach((l,k)=>l.rotation.z=(k?1:-1)*run*.58*sin(p))
  })
 }
}

// Search coordinates use metres east and north. No route progress gates.
function makeSearchParty(){
 for(const {obj} of landmarks)obj.userData.offRoute=true
 for(const p of posts)p.tick.hidden=true
 const routeLabel=$('#readout small')
 const compass=document.createElement('button')
 compass.setAttribute('aria-label','Toggle valley map')
 compass.id='compass'
 compass.innerHTML='<canvas width="428" height="480"></canvas><span></span>'
 document.body.append(compass)
 const chart=compass.firstChild,ctx=chart.getContext('2d')
 const call=document.createElement('button')
 call.id='callDogs';call.textContent='Call out'
 document.body.append(call)
 let expanded=false
 compass.onclick=()=>{expanded=!expanded;compass.classList.toggle('chart',expanded)}
 const journal=[],markers=[]
 let picked,flare,wreck,survivor,homeBase,stage,reply,called,info,until,near,mileage,storm,field,teamClock,trackEnd
 const at=(X,D)=>{
  const obj=group(field,X,surfaceHeight(X,D),-D)
  return {X,D,obj}
 }
 const range=o=>Math.hypot(o.X-x,o.D-s)
 const bearing=o=>Math.atan2(o.X-x,o.D-s)
 const azimuth=a=>['N','NE','E','SE','S','SW','W','NW'][(Math.round(a*4/PI)%8+8)%8]
 function tell(str,seconds=3){info=str;until=time+seconds}
 // One-time scenery, repositioned for each search.
 field=group(scene)
 homeBase=at(0,-13)
 const lodge=homeBase.obj
 lodge.rotation.y=PI
 part(lodge,0x8a3021,0,1.39,0,6.6,4.74,5)
 gable(lodge,3.87,7.9,6.5)
 for(let i=0;i<9;i++)part(lodge,0x852f21,0,3.64+i*.16,2.44,6.6-i*.71,.19,.16)
 part(lodge,trim,0,1.3,2.51,1.45,2.7,.17)
 for(let a of [-1,1])windowLight(lodge,2.1*a,1.96,2.54,1.63,1.62)
 lantern(lodge,0,3.13,2.98)
 part(lodge,steel,-2.2,4,0,.27,5.74,.27)
 beacon(lodge,-2.2,6.94,0,0xffaa49,.32)
 finishScenery(lodge)
 flare=at(0,0)
 const cache=flare.obj
 for(let a of [-1,1]){
  part(cache,0x963622,a*.95,.69,0,2.7,.1,3.65).rotation.z=-a*.79
  part(cache,cap,a*.95,.8,0,2.72,.11,3.72).rotation.z=-a*.79
 }
 for(let i=0;i<15;i++)part(cache,0xbd632a,0,i*.114,1.79,3.54-.23*i,.12,.087)
 part(cache,trim,0,.69,1.87,.91,1.41,.07)
 part(cache,wood,2.45,1.24,1.5,.12,3.12,.12)
 part(cache,0xd43517,3,2.39,1.5,1.12,.52,.11)
 lantern(cache,1.19,1,2.06);finishScenery(cache)
 const flareLight=beacon(cache,2.45,2.88,1.5,0xff4318,.52)
 const smoke=Array.from({length:16},()=>{
  const puff=new T.Sprite(new T.SpriteMaterial({map:soft,transparent:true,color:0xe75132,depthWrite:false}))
  cache.add(puff);return puff
 })
 wreck=at(0,0)
 const ruin=group(wreck.obj,0,.62,0)
 ruin.rotation.set(.13,-.71,1.22)
 for(const a of [-1,1]){
  part(ruin,cedar,a*.58,0,0,.1,.12,3.5)
  beam(ruin,wood,[a*.58,0,-1.7],[a*.58,.47,-2.15],.1)
  for(const z of [-1,1])part(ruin,wood,a*.56,.43,z,.09,1.02,.12)
  part(ruin,trim,a*.56,.91,0,.11,.1,2.88)
 }
 for(let j=0;j<11;j++)part(ruin,wood,0,.22,j*.23-1.12,1.22,.096,.18)
 part(ruin,0x984827,0,.55,0,.94,.62,1.78,pack)
 finishScenery(ruin)
 for(let j=0;j<6;j++)part(wreck.obj,j%2?0xbc3816:0x574327,1.4*sin(j*4),.13,1+j*.49,.52,.39,.77,pack).rotation.y=j
 lantern(wreck.obj,1.35,.44,1.87)
 finishScenery(wreck.obj)
 survivor=at(0,0)
 const person=group(survivor.obj)
 part(person,0xc94d21,0,.98,0,.64,.91,.47,pack)
 part(person,0xf3a82b,0,1.07,0,.66,.12,.48)
 part(person,0xd4b692,0,1.57,0,.61,.64,.56,ball)
 part(person,0x794027,0,1.56,.18,.42,.46,.31,ball)
 part(person,0x192339,0,1.61,.309,.41,.13,.081,pack)
 part(person,0x942714,0,1.394,.24,.49,.19,.19,pack)
 const sleeve=group(person,.31,1.32,0)
 part(sleeve,0xbd431c,0,.31,0,.22,.67,.23,pack)
 part(sleeve,trim,0,.68,0,.224,.25,.24,ball)
 part(person,0xb53e1f,-.34,1.02,0,.19,.62,.22,pack)
 for(const a of [-1,1]){
  part(person,0x263247,a*.155,.43,0,.259,.81,.29,pack)
  part(person,trim,a*.155,.099,.048,.27,.21,.41,pack)
 }
 finishScenery(person)
 lantern(survivor.obj,-.62,.45,.23)
 mailRelay.parent.remove(mailRelay);scene.add(mailRelay)
 mailRelay.userData.offRoute=true
 const pawPath=group(field)
 const dotGeometry=new T.CircleGeometry(1,8).rotateX(-PI/2)
 const dots=new T.InstancedMesh(dotGeometry,new T.MeshBasicMaterial({color:0x647a9e,transparent:true,opacity:.56,depthWrite:false}),900)
 pawPath.add(dots)
 const temp=new T.Object3D()
 function prints(A,B,left){
  const length=Math.hypot(A.X-B.X,A.D-B.D),a=Math.atan2(B.X-A.X,B.D-A.D)
  for(let m=2;m<length-2;m+=.73){
   const f=m/length,bend=4*sin(f*PI*2)
   for(let i=0;i<2;i++){
    const lateral=bend+(i-.5)*(left?1:.47),forward=i*.29
    const X=A.X+sin(a)*(m+forward)+cos(a)*lateral,D=A.D+cos(a)*(m+forward)-sin(a)*lateral
    temp.position.set(X,surfaceHeight(X,D)+.026,-D)
    temp.rotation.y=-a;temp.scale.set(.093,1,left?.42:.137);temp.updateMatrix()
    if(trackEnd<900)dots.setMatrixAt(trackEnd++,temp.matrix)
   }
  }
 }
 function place(o,X,D){
  o.X=X;o.D=D;o.obj.position.set(X,surfaceHeight(X,D),-D)
 }
 function reset(){
  const sign=Math.random()<.5?1:-1
  place(flare,sign*(38+18*Math.random()),66+9*Math.random())
  place(wreck,Math.random()<.5?-59:46,130+18*Math.random())
  place(survivor,(Math.random()<.5?-1:1)*(26+42*Math.random()),188+35*Math.random())
  trackEnd=0;prints(flare,wreck,true);prints(wreck,survivor,false)
  dots.count=trackEnd;dots.instanceMatrix.needsUpdate=true;dots.computeBoundingSphere()
  journal.length=markers.length=0
  stage=reply=mileage=storm=teamClock=0;called=-20;near=null;picked=false
  expanded=false;compass.classList.remove('chart')
  survivor.obj.visible=true
  tell('Find the red flare · Tap compass for map',5)
 }
 function howl(){
  if(mode!=='running'||picked||time-called<4)return
  called=time;reply=time+4.1
  const dist=range(survivor)
  tell('Howl from '+azimuth(bearing(survivor))+' · '+(dist>110?'Distant':dist>48?'Closer':'Nearby'),3)
  if(!master||muted||!audio.createStereoPanner)return
  const pan=audio.createStereoPanner()
  pan.pan.value=sin(bearing(survivor)-heading);pan.connect(master)
  for(const [offset,hz,volume] of [[.42,417,.12],[.48,838,.026],[1.21,350,.062]]){
   const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+offset
   osc.frequency.setValueAtTime(hz*.66,t)
   osc.frequency.exponentialRampToValueAtTime(hz,t+.31)
   osc.frequency.linearRampToValueAtTime(hz*.96,t+1.12)
   osc.frequency.exponentialRampToValueAtTime(hz*.63,t+1.83)
   gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(volume/(1+dist*.012),t+.31)
   gain.gain.exponentialRampToValueAtTime(.0001,t+1.83)
   osc.connect(gain).connect(pan);osc.start(t);osc.stop(t+1.85)
  }
 }
 call.onclick=howl
 function act(){
  if(mode!=='running'||!near||v!==0)return
  pulse(25)
  if(near===homeBase&&picked){
   centerView();setMode('done')
   hint.innerHTML='<strong>Everyone made it home</strong>1 musher · 4 dogs · '+Math.round(mileage)+' m<br>'+markers.length+' of 2 clues · '+Math.floor(time/60)+'m '+Math.floor(time%60)+'s'
   go.textContent='New search →'
   $('[data-route=rescue] small:last-child').textContent='✓ Safe'
   try{localStorage.setItem('yukon-rescue','safe')}catch{}
  }else if(near===survivor){
   picked=true;survivor.obj.visible=false;stage=3
   tell('Team following · Return to base',4)
  }else if(near===wreck){
   markers.push(wreck);stage=2;tell('Paw prints! Call out for a reply',4)
  }else if(near===flare){
   markers.push(flare);stage=Math.max(1,stage);tell('A note · Sled lost '+azimuth(bearing(wreck))+' of camp',4)
  }
  near=null
 }
 function drawCompass(target,delta){
  ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,214,240)
  const gold='#ffdc96'
  if(expanded){
   const pos=(X,D)=>[107+X*.72,109-(D-95)*.66]
   ctx.strokeStyle='#94b5cd36';ctx.lineWidth=1
   for(let i=0;i<9;i++){
    ctx.beginPath();ctx.moveTo(25+i*20,11);ctx.lineTo(25+i*20,210)
    ctx.moveTo(25,11+i*25);ctx.lineTo(186,11+i*25);ctx.stroke()
   }
   ctx.fillStyle='#52879f';ctx.beginPath();ctx.ellipse(...pos(40,105),22,31,0,0,PI*2);ctx.fill()
   ctx.font='bold 10px system-ui';ctx.textAlign='center'
   ctx.fillStyle=gold;ctx.fillText('N',107,10)
   ctx.beginPath();ctx.strokeStyle='#b6d5db';ctx.lineWidth=1.6
   journal.forEach(([X,D])=>ctx.lineTo(...pos(X,D)));ctx.stroke()
   for(const [o,label] of [[homeBase,'Base'],[flare,'Flare'],[wreck,'Sled']]){
    if(o===wreck&&stage<1)continue
    const [u,w]=pos(o.X,o.D)
    ctx.fillStyle=markers.includes(o)?'#a7dfcc':gold
    ctx.beginPath();ctx.arc(u,w,3,0,7);ctx.fill();ctx.fillText(label,u,w+14)
   }
   ctx.fillStyle='#fff3d4';ctx.fillText('Tap to fold map',107,229)
   ctx.save();ctx.translate(...pos(x,s));ctx.rotate(heading)
   ctx.fillStyle='#ff7955';ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(6,6);ctx.lineTo(0,3);ctx.lineTo(-6,6);ctx.fill();ctx.restore()
  }else{
   ctx.save();ctx.translate(107,120)
   for(let i=0;i<32;i++){
    ctx.rotate(PI/16);ctx.strokeStyle=i%8?'#9db9d1':'#ffebc4';ctx.lineWidth=i%8?2:6
    ctx.beginPath();ctx.moveTo(0,-91);ctx.lineTo(0,i%8?-83:-75);ctx.stroke()
   }
   ctx.rotate(delta);ctx.fillStyle=gold;ctx.beginPath();ctx.moveTo(0,-67);ctx.lineTo(32,43);ctx.lineTo(0,24);ctx.lineTo(-32,43);ctx.fill()
   ctx.restore()
  }
 }
 function update(dt){
  const now=weatherTime.value
  const active=mode==='running'&&!framing
  compass.hidden=!active;call.hidden=!active||picked
  const responding=reply>time
  const target=picked?homeBase:responding||stage===2?survivor:stage===1?wreck:flare
  const searching=stage===2&&!responding
  const dist=range(target),delta=angleGap(bearing(target),heading)
  routeLabel.textContent=picked?'Base camp':responding?'Howl':stage===2?'Search':stage?'Lost sled':'Red flare'
  $('#meters').textContent=searching?'Listen':Math.ceil(dist)+' m'
  $('#fill').style.width=(stage+1)*25+'%'
  const last=journal.at(-1)
  if(!last||Math.hypot(x-last[0],s-last[1])>2)journal.push([x,s])
  if(active){
   mileage+=v*dt
   call.disabled=time-called<4
   call.textContent=call.disabled?'Listening…':'Call out'
   compass.lastChild.textContent=expanded?'':searching?'N':azimuth(bearing(target))
   drawCompass(target,searching?-heading:delta)
   near=(picked?[homeBase]:[survivor,wreck,flare]).find(o=>!markers.includes(o)&&Math.min(range(o),Math.hypot(o.X-trail.at(-1).x,o.D-trail.at(-1).d))<13)
   const edge=abs(x)>89||abs(s-95)>129
   const prompt=stopped?'Hold Haw or Gee to turn · Hike to go':searching?'Follow paw prints or call out':dist<29?'Brake near '+routeLabel.textContent:abs(delta)>.56?(delta<0?'← Haw':'Gee →')+'  ·  '+routeLabel.textContent:'Explore · Tap compass for map'
   $('#cue').textContent=near?'':edge&&!picked?'Valley edge · Turn back':time<until?info:prompt
   if(near){
    deliveryBtn.hidden=false;deliveryBtn.disabled=!stopped
    deliveryBtn.textContent=(stopped?'':'Brake · ')+(near===homeBase?'Bring everyone inside':near===survivor?'Help the musher':near===flare?'Read the note':'Inspect the sled')
   }
  }
  storm=T.MathUtils.smoothstep(time,25,85)*(.72+.28*sin(time*.16))
  scene.fog.far=139-storm*59
  for(const layer of snowfall){
   const density=layer.uniforms.density
   density.base??=density.value;density.value=density.base*(1+1.36*storm)
  }
  flareLight.material.opacity=.68+.23*cos(11*now)
  smoke.forEach((p,i)=>{
   const u=(i/16+now*.22)%1
   p.position.set(2.45+u*u*6,2.89+u*14,1.5+.58*sin(7*u+now))
   p.material.opacity=.8*(1-u);p.scale.setScalar(2+5*u)
  })
  sleeve.rotation.z=-.66+.58*sin(now*4.5)
  survivor.obj.rotation.y=Math.atan2(x-survivor.X,survivor.D-s)
  mailRelay.visible=true
  const atTeam=picked?follow(13):{x:survivor.X+2.3,d:survivor.D-2,a:PI*.5}
  mailRelay.position.set(atTeam.x,surfaceHeight(atTeam.x,atTeam.d),-atTeam.d)
  mailRelay.rotation.y=-PI/2-atTeam.a
  teamClock+=picked?dt*v*1.45:0
  relayDogs.forEach(({feet,dog},i)=>{
   const f=teamClock+i*2,move=picked?Math.min(1,v/4):0
   dog.position.y=.032*move*sin(f*2)
   feet.forEach((foot,k)=>foot.rotation.z=(k?1:-1)*move*.57*sin(f))
  })
  if(picked){
   person.position.set(atTeam.x-2.6*sin(atTeam.a),mailRelay.position.y+.14,-atTeam.d+2.6*cos(atTeam.a))
   if(person.parent!==scene)scene.add(person)
   person.rotation.y=PI-atTeam.a;sleeve.rotation.z=2.8
  }else if(person.parent===scene){
   survivor.obj.add(person);person.position.set(0,0,0);person.rotation.y=0
  }
 }
 reset()
 // A north-up field chart keeps all headings playable without WebGL.
 function flatView(c,w,h){
  c.fillStyle='#d3e2f1';c.fillRect(0,0,w,h)
  const scale=Math.min(w/103,h/138)
  c.save()
  c.translate(w*.5,h*.52);c.scale(scale,scale);c.translate(-x,s)
  c.fillStyle='#abc6dc';c.beginPath();c.ellipse(40,-105,31,48,0,0,7);c.fill()
  c.strokeStyle='#8798ab';c.lineWidth=1;c.strokeRect(-101,-236,202,282)
  c.beginPath();journal.forEach(([X,D])=>c.lineTo(X,-D));c.stroke()
  for(const [o,label] of [[homeBase,'Base'],[flare,'Flare'],[wreck,'Sled'],[survivor,'Musher']]){
   if(o===survivor&&picked||o!==homeBase&&o!==flare&&range(o)>41)continue
   c.fillStyle='#9d371c';c.fillRect(o.X-1,-o.D-1,2,2)
   c.font='bold 3px system-ui';c.textAlign='center';c.fillText(label,o.X,-o.D-3)
  }
  c.translate(x,-s);c.rotate(heading)
  c.fillStyle='#173657';c.beginPath();c.moveTo(0,-9);c.lineTo(2,1);c.lineTo(-2,1);c.fill();c.restore()
 }
 return {reset,act,update,flatView}
}

const searchParty=rescueRun?makeSearchParty():null
requestAnimationFrame(frame)
