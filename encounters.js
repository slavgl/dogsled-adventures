// Local coordinates are metres across the trail and metres behind the anchor.
// Only the active encounter is drawn. Reuse its rig on subsequent visits.
const winterLife=(()=>{
 const ease=T.MathUtils.smoothstep,cache=new Map(),iceKinds=['fisher','herd']
 const cream=0xffe9bf,iron=0x332833,red=0xb64125,pine=0x1b5656,wood=0x72432a
 const cylinder=new T.CylinderGeometry(.5,.5,1,10),round=new T.SphereGeometry(.5,10,8)
 const oval=(g,c,x,y,z,w,h,d)=>part(g,c,x,y,z,w,h,d,round)
 const rod=(g,c,x,y,z,w,h)=>part(g,c,x,y,z,w,h,w,cylinder)
 const light=new T.MeshBasicMaterial({color:0xffce62})
 const shine=(g,x,y,z,w,h)=>oval(g,cream,x,y,z,w,h,w).material=light
 let active,focus,drift=0,lastIce='',iceGap=0
 const density=snowfall.map(l=>l.uniforms.density.value)
 function begin(){
  if(active)active.root.visible=false
  focus=null;drift=0
  snowfall.forEach((l,i)=>l.uniforms.density.value=density[i])
 }
 function reset(){
  begin()
  for(const dog of dogs){dog.attention=0;dog.noticed=null;dog.turnTo=0}
 }
 function notice(e,p,up=0){
  focus={e,X:p.x,D:-p.z,up}
 }
 // Wheel, team and lead pairs. Delay, head turn, ear lift, wag, duration.
 const traits=[[.46,.68,.33,.65,2.35],[.72,.91,.28,.17,2.82],[.28,.56,.49,.12,1.69],
  [.39,1,.32,.51,2.09],[.05,.82,.56,.2,2.42],[.16,.49,.44,.33,1.55]]
 function woof(i){
  if(!master||muted||mode!=='running')return
  const n=audio.createBuffer(1,Math.floor(audio.sampleRate*.236),audio.sampleRate)
  const a=n.getChannelData(0)
  let phase=0
  for(let k=0;k<a.length;k++){
   const t=k/a.length
   phase+=(i?174:132)*(1+.64*sin(PI*Math.min(1,t*1.88))-.31*t+.13*Math.random())*2*PI/audio.sampleRate
   a[k]=.19*Math.min(1,t*18)*(1-t)**1.5*(sin(phase)+.62*sin(phase*2)+.32*sin(phase*4)+.42*(Math.random()-.5))
  }
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter()
  src.buffer=n;filter.type='bandpass';filter.frequency.value=i?830:620;filter.Q.value=.78
  src.connect(filter).connect(master);src.start()
 }
 function react(dog,i,a,X,D,dt){
  if(!focus&&!dog.attention)return
  const [lag,look,ears,wag,duration]=traits[i]
  let wanted=0,turn=dog.turnTo||0
  if(focus&&mode==='running'){
   const {e,up}=focus,dx=focus.X-X,dd=focus.D-D,dist=Math.hypot(dx,dd)
   const threat=['wolves','bear','moose'].includes(e.kind),bird=['owl','grouse'].includes(e.kind)
   const range=threat||e.kind==='herd'?48:bird||e.kind==='hare'?24:32
   if(dist<range&&dog.noticed!==e){
    dog.noticed=e;dog.startled=time+lag;dog.barked=false;dog.caution=threat
    dog.watcher=e.kind==='squall';dog.lookUp=0
   }
   if(dog.noticed===e){
    const t=time-dog.startled,end=duration+(threat?.87:0)
    const aim=angleGap(Math.atan2(dx,dd),a)
    wanted=ease(t,0,.29)*(1-ease(t,end-.48,end))*(1-ease(dist,range,range+10))
    if(t>=0&&t<end){
     turn=dog.watcher?-.24:clamp(-aim,-1.28,1.28)*look
     dog.lookUp=dog.watcher?-.18:up+(threat?.16:e.kind==='tracks'?-.28:.06)
     if(!dog.barked&&t>.46&&((i===0&&(threat||e.kind==='post'))||(i===3&&(e.kind==='hare'||e.kind==='grouse')))){
      dog.barked=true;dog.call=time;woof(i)
     }
    }
   }
  }
  const strength=dog.attention=(dog.attention||0)+(wanted-(dog.attention||0))*(1-Math.exp(-dt*11))
  dog.turnTo=(dog.turnTo||0)+(turn-(dog.turnTo||0))*(1-Math.exp(-dt*8))
  if(strength<.001&&!wanted){dog.attention=0;return}
  const y=dog.turnTo*strength,call=dog.barked?Math.max(0,1-abs(time-dog.call-.09)*8):0
  const h=dog.head
  h.rotation.y=h.rotation.y*(1-.72*strength)+y
  h.rotation.x+=strength*(dog.lookUp+.18*call)
  h.rotation.z+=strength*(i===1?.28:i===4?-.14:.08)*sin(3*time+i)
  dog.jaw.rotation.x-=strength*call*.26
  dog.tail.rotation.y+=strength*wag*(dog.caution?.24:1)*sin(time*(10+i)+i)
  dog.tail.rotation.x+=strength*(dog.caution?.19:-.16)
  dog.ears.forEach((ear,j)=>{
   ear.rotation.x+=strength*(dog.watcher?.44:-ears*(j===i%2?1:.65))
   ear.rotation.y-=y*.46
   ear.rotation.z+=strength*.16*sin(time*(12+i)+j*3)
  })
 }
 function world(e,u,z){
  return [e.X+u*cos(e.a)-z*sin(e.a),e.D-u*sin(e.a)-z*cos(e.a)]
 }
 function floor(e,u,z){return surfaceHeight(...world(e,u,z))}
 function site(e,u,z,r,ice){
  const [X,D]=world(e,u,z)
  if(yardDistance(X,D)<53||(ice?lakeMargin(X,D)>.89:lakeMargin(X,D)<1.065))return false
  if(trunks.some(t=>abs(X-t.X)<r+t.r&&Math.hypot(X-t.X,D-t.D)<r+t.r))return false
  const y=surfaceHeight(X,D)
  return [[r,0],[-r,0],[0,r],[0,-r]].every(([a,b])=>abs(surfaceHeight(X+a,D+b)-y)<r*.27)
 }
 function place(kind){
  for(let k=0;k<9;k++){
   const sign=k%2?-1:1,range=61+3*k
   const e={kind,special:true,a:heading,sign,X:x+range*sin(heading),D:s+range*cos(heading),t:-1}
   if(yardDistance(e.X,e.D)<64)continue
   if(kind==='squall')return e
   if(kind==='herd'){
    if([-38,-20,0,20,38].every(u=>[-11,0,11].every(z=>site(e,u,z,2,true))))return e
   }else if(kind==='post'||kind==='wolves'||kind==='tracks'){
    const offset=kind==='post'?2.7:kind==='wolves'?18+k:4
    const path=Array.from({length:kind==='post'?37:25},(_,j)=>{
     const u=sign*(offset+(kind==='tracks'?j*.83+1.1*sin(j*.59):0)),z=kind==='tracks'?-j*.92:2*j-(kind==='post'?30:24)
     return {u,z,y:floor(e,u,z)}
    })
    if(kind==='wolves'&&path[12].y<floor(e,0,0)+.45)continue
    if(path.every((p,j)=>(!j||abs(p.y-path[j-1].y)<(kind==='post'?.45:.78))&&site(e,p.u,p.z,kind==='wolves'?2.1:1.24,false))){
     e.path=path;return e
    }
   }else{
    const u=sign*(kind==='camp'?9:kind==='fisher'?6:4.45)
    if(site(e,u,0,kind==='camp'?4:1.35,kind==='fisher')){
     e.u=u;return e
    }
   }
  }
 }
 function iceVisit(last){
  if(iceGap>0){iceGap--;return}
  if(lakeMargin(x+69*sin(heading),s+69*cos(heading))>.94)return
  const kind=lastIce==='herd'?'fisher':lastIce==='fisher'?'herd':iceKinds[Math.floor(Math.random()*2)]
  const e=place(kind)||place('fisher')
  if(e&&last!==e.kind){lastIce=e.kind;iceGap=1;return e}
 }
 function birdScene(root,owl){
  const birds=[],post=group(root)
  if(owl){
   rod(post,wood,0,1.02,0,.2,2.26)
   rod(post,red,0,1.89,0,.212,.21)
   oval(post,0xfaffff,0,2.16,0,.26,.086,.269)
   batchParts(post)
  }
  for(let j=0;j<(owl?1:5);j++){
   const g=group(root),wings=[],head=group(g,0,.165,.074)
   const plumage=owl?0xf9f5e7:j%2?0x743f28:0x412d2a
   oval(g,plumage,0,0,0,.291,.44,.349).rotation.x=owl?.27:1
   oval(g,owl?cream:iron,0,-.12,-.246,.207,.061,.397)
   oval(head,plumage,0,0,0,.319,.296,.29)
   oval(head,owl?iron:0xda9451,0,-.042,.142,.052,.076,.082)
   for(const q of [-1,1]){
    if(owl)oval(head,0xfffbe7,.064*q,.012,.112,.152,.174,.082)
    oval(head,owl?0xffaf21:iron,.064*q,.005,.155,.056,.058,.023)
    oval(head,iron,.064*q,.005,.168,.03,.038,.014)
    for(let n=0;n<4;n++)oval(g,owl?0x746558:cream,q*.06,.068-n*.05,.152,.052,.017,.026).rotation.z=q*.39
    const w=group(g,.105*q,.074,0)
    oval(w,plumage,q*.199,0,0,.501,.086,.313)
    for(let i=0;i<9;i++){
     const f=oval(w,owl?(i%2?0xd6d0c8:0xfff7e6):i%2?0x573929:0x302326,q*(.27+.041*i),0,.076-i*.032,.427-i*.013,.038,.081)
     f.rotation.y=q*(.19+i*.072)
    }
    batchParts(w);wings.push(w)
   }
   batchParts(head);batchParts(g)
   g.scale.setScalar(owl?1.22:.72+j*.047)
   birds.push({g,wings,head})
  }
  return (e,t,now)=>{
   post.position.set(e.u,floor(e,e.u,0),0)
   birds.forEach(({g,wings,head},i)=>{
    const flight=Math.max(0,t-i*.105),f=ease(flight,0,.36)
    const start=e.u+i*.32*e.sign,z=i*.38
    const height=owl?2.46:.105
    g.position.set(start-e.sign*flight*(owl?4.8:3+i*.7),floor(e,start,z)+height+f*(owl?.41:1.34)+flight*(owl?1.29:1.86+i*.35)+.105*f*sin(15*flight),z-flight*(owl?7:2+i))
    g.rotation.set(1.2*f,(PI+.58*e.sign)*f,.22*f*e.sign,'YXZ')
    head.rotation.y=(1-f)*(.73*sin(now*1.6)-.49*e.sign)
    head.rotation.x=-f*.74
    wings.forEach((w,j)=>{
     w.rotation.z=(j?1:-1)*((1-f)*-1.19+f*(.19+.82*sin(flight*(owl?16:29)+i)))
     w.rotation.y=(j?1:-1)*(1-f)*.88
    })
   })
   if(t>0&&t<.25&&!owl&&!e.burst){
    e.burst=true;scatterPowder(e.X+e.u*cos(e.a),post.position.y+.13,-e.D+e.u*sin(e.a),.35,14,1)
   }
   return [birds[0].g,owl?.41:.29]
  }
 }
 // Small jointed rigs share a walk cycle but retain staggered foot phases.
 function runner(parent,kind,i){
  const deer=kind==='herd',dog=kind==='post',g=group(parent),body=group(g)
  const fur=deer?[0x926344,0x685046,0x594039][i%3]:[0x535360,0x857469,0x38363b,0x605652][i%4]
  const pale=deer?0xe7d6bd:dog?0xfff8ea:0xb7aca0,legs=[]
  const coat=(...args)=>oval(body,...args)
  coat(fur,0,.89,0,1.53,.68,.54)
  coat(pale,-.11,.79,0,1.27,.41,.45)
  coat(fur,-.42,.99,0,.71,.76,.56)
  const h=deer?1.62:1.215
  coat(pale,-.625,(h+.94)/2,0,.485,deer?1:.645,.465).rotation.z=.5
  coat(fur,-.53,(h+1.08)/2,0,.517,deer?.905:.58,.47).rotation.z=.54
  const head=group(body,-.81,h,0)
  oval(head,fur,0,0,0,.49,.405,.397)
  oval(head,pale,-.22,-.067,0,.397,.209,.24)
  oval(head,iron,-.399,-.044,0,.106,.102,.15)
  const tail=group(body,.584,.96,0)
  oval(tail,deer?pale:fur,.237,-.088,0,deer?.35:.69,.207,.172).rotation.z=-.46
  if(!deer)oval(tail,dog?pale:iron,.53,-.238,0,.287,.153,.142).rotation.z=-.46
  for(const q of [-1,1]){
   oval(head,iron,-.141,.027,q*.144,.061,.061,.049)
   if(deer){
    oval(head,fur,.086,.161,.217*q,.137,.164,.271).rotation.x=-q*.54
    if(i%4!==0){
     const tip=[.26,.715,.39*q]
     beam(head,cream,[0,.14,.08*q],tip,.048)
     beam(head,cream,tip,[-.106,.89,.442*q],.034)
     for(let k=0;k<3;k++)beam(head,cream,[.18-k*.1,.751+.042*k,.40*q], [.131-k*.16,.993+.056*k,.483*q],.029)
     beam(head,cream,[.099,.362,.2*q],[-.22,.51,.228*q],.036)
    }
   }else part(head,fur,.042,.206,q*.106,.142,.258,.142,cone).rotation.x=.19*q
   for(const end of [-1,1]){
    const upper=group(g,.49*end,.877,q*.153),lower=group(upper,0,-.409,0)
    oval(upper,fur,0,-.096,0,end===1?.375:.295,.672,.226)
    oval(lower,deer?iron:pale,0,-.18,0,.117,.544,.111)
    oval(lower,iron,-.037,-.402,0,.194,.124,.132)
    batchParts(lower);batchParts(upper);legs.push({upper,lower,q,end})
   }
   if(dog)beam(body,red,[-.48,1.21,q*.1],[-.23,.664,q*.255],.059)
  }
  batchParts(body);batchParts(head)
  g.scale.setScalar((deer?1:dog?.64:.755)*(.93+.08*sin(i*17)))
  shadow(g,2.14,.82,.47)
  return {g,pose(p){
   body.position.y=.047*sin(2*p);head.rotation.y=.13*cos(p*.34)
   tail.rotation.z=.16*cos(p);tail.rotation.y=.22*sin(p)
   for(const {upper,lower,q,end} of legs){
    const phase=p+q*1.57+(end>0?2.96:0)
    upper.rotation.z=.69*sin(phase)
    lower.rotation.z=-.57*Math.max(0,-cos(phase))
    upper.position.y=.877-.177*sin(phase)**2+.142*Math.max(0,-cos(phase))
   }
  }}
 }
 // Reuse the three coat variants and two antler silhouettes. The bones
 // still move independently. Upload the posed matrices once per mesh type.
 function herdInstances(root,pack){
  const batches=new Map()
  pack.forEach(({g},i)=>{
   root.remove(g)
   let index=0
   g.traverse(m=>{
    if(!m.isMesh)return
    const key=m.geometry===shadowPlane?'contact':
     (m.geometry.attributes.position.count<200?'part'+index:
     'coat'+(i%3)+'-'+Number(i%4===0)+'-'+index)
    index++
    if(!batches.has(key))batches.set(key,[])
    batches.get(key).push(m)
   })
  })
  const groups=[]
  for(const bones of batches.values()){
   const {geometry,material}=bones[0]
   const mesh=new T.InstancedMesh(geometry,material,bones.length)
   mesh.frustumCulled=false
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   root.add(mesh);groups.push({mesh,bones})
  }
  return ()=>{
   for(const {g} of pack)g.updateMatrixWorld(true)
   for(const {mesh,bones} of groups){
    bones.forEach((m,i)=>mesh.setMatrixAt(i,m.matrixWorld))
    mesh.instanceMatrix.needsUpdate=true
   }
  }
 }
 function procession(root,herd){
  const pack=Array.from({length:herd?24:4},(_,i)=>runner(root,herd?'herd':'wolves',i))
  const upload=herd?herdInstances(root,pack):null
  return (e,t,now)=>{
   const dist=Math.max(0,t)*(herd?6.7:5.9)
   pack.forEach(({g,pose},i)=>{
    if(herd){
     const u=e.sign*(21-dist+(i%6)*3.3+1.1*sin(i*41)),z=(Math.floor(i/6)-1.5)*4+1.21*cos(i*1.8)
     g.visible=true
     g.position.set(u,floor(e,clamp(u,-38,38),z),z);g.rotation.y=e.sign===1?0:PI
    }else{
     const z=clamp(15-dist+i*2.88,-24,24),u=e.path[0].u+1.19*cos(i*4)
     g.visible=true
     g.position.set(u,floor(e,u,z),z);g.rotation.y=-PI/2
    }
    pose(dist*(herd?2.23:3.18)+i*1.73)
   })
   if(upload)upload()
   return [herd?root:pack[0].g,0]
  }
 }
 function person(g,seated){
  const coat=seated?red:pine,torso=group(g,0,seated?.62:1.01,0)
  oval(torso,coat,0,.072,0,.585,.826,.438)
  rod(torso,iron,0,-.081,0,.51,.066).scale.z=.425
  oval(torso,0xe0a278,0,.584,.04,.269,.346,.296)
  oval(torso,0x674331,0,.486,.094,.244,.184,.203)
  oval(torso,0xe1a37c,0,.568,.19,.069,.072,.071)
  oval(torso,iron,0,.746,0,.384,.256,.36)
  oval(torso,0x855542,0,.698,0,.405,.135,.405)
  oval(torso,cream,0,.413,0,.49,.159,.448)
  for(let j=0;j<3;j++)oval(torso,cream,0,.28-.116*j,.215,.037,.037,.037)
  for(const q of [-1,1]){
   oval(torso,iron,.057*q,.608,.166,.032,.034,.023)
   oval(torso,0x855542,.156*q,.599,0,.097,.239,.219)
   const foot=seated?.41:0
   beam(g,iron,[q*.146,torso.position.y-.095,0],[q*.156,.434,foot],.183)
   beam(g,iron,[q*.156,.434,foot],[q*.156,.14,foot],.172)
   oval(g,0x452b21,q*.156,.133,foot+.064,.197,.209,.331)
  }
  const arms=[-1,1].map(q=>{
   const arm=group(torso,.248*q,.303,0)
   oval(arm,coat,0,-.18,0,.195,.467,.212)
   oval(arm,cream,0,-.37,0,.184,.102,.192)
   oval(arm,iron,0,-.47,0,.151,.21,.164)
   arm.rotation.x=-.98;batchParts(arm);return arm
  })
  batchParts(torso)
  return {torso,arms}
 }
 function traffic(root){
  const team=group(root),sledder=group(team,0,0,-1.01),{arms,torso}=person(sledder,false)
  for(const q of [-1,1]){
   beam(team,wood,[q*.34,.068,-1.37],[q*.34,.068,1.14],.062)
   beam(team,wood,[q*.34,.068,1.14],[q*.34,.342,1.52],.066)
   beam(team,wood,[q*.34,.115,-.45],[q*.34,1.036,-.62],.081)
   beam(team,red,[q*.34,.492,-.46],[q*.34,.39,1.24],.055)
  }
  beam(team,wood,[-.388,1.036,-.62],[.388,1.036,-.62],.086)
  part(team,wood,0,.233,.369,.776,.213,1.83)
  oval(team,red,0,.42,.369,.78,.678,1.695)
  for(const z of [.17,.66])part(team,cream,0,.639,z,.67,.101,.056)
  const pair=Array.from({length:4},(_,i)=>{
   const r=runner(root,'post',i)
   r.g.rotation.y=PI/2
   return r
  })
  const lines=Array.from({length:6},()=>part(root,iron,0,0,0,.027,.027,1))
  const tracks=Array.from({length:36},()=>part(root,0xabb9d0,0,0,0,.074,.022,2))
  batchParts(team);batchParts(sledder)
  const connect=(m,a,b)=>{
   m.position.copy(a).lerp(b,.5);m.scale.z=a.distanceTo(b)
   m.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),b.clone().sub(a).normalize())
  }
  return (e,t,now)=>{
   const z=-29+Math.min(64,t*8.4),u=e.path[0].u
   team.position.set(u,floor(e,u,z),z)
   team.rotation.x=-Math.atan((floor(e,u,z+.88)-floor(e,u,z-.88))/1.76)
   torso.rotation.y=-e.sign*.48
   arms[0].rotation.z=-.16;arms[1].rotation.z=.16
   arms[e.sign>0?0:1].rotation.z=-e.sign*ease(t,2.1,2.6)*(1-ease(t,4.85,5.55))*(2.46+.38*sin(now*11))
   let a=new T.Vector3(u,team.position.y+.46,z+1.36)
   for(let j=0;j<2;j++){
    const b=z+3.1+j*2.06,p=new T.Vector3(u,floor(e,u,b)+.47,b)
    connect(lines[3*j],a,p)
    for(let k=0;k<2;k++){
     const i=2*j+k,r=pair[i],w=u+(k-.5)*1.05
     r.g.position.set(w,floor(e,w,b),b);r.pose(t*17+i*2.23)
     connect(lines[3*j+1+k],a,new T.Vector3(w,r.g.position.y+.48,b))
    }
    a=p
   }
   tracks.forEach((o,i)=>{
    const d=z-2*Math.floor(i/2),w=u+(i%2?-.34:.34)
    o.visible=d>-29
    if(o.visible)connect(o,new T.Vector3(w,floor(e,w,d-1)+.028,d-1),new T.Vector3(w,floor(e,w,d+1)+.028,d+1))
   })
   return [team,.11]
  }
 }
 function lamp(g,u,y,z){
  rod(g,iron,u,y,z,.21,.274)
  shine(g,u,y,z,.255,.242)
  rod(g,iron,u,y+.144,z,.24,.048)
  rod(g,iron,u,y-.144,z,.24,.048)
 }
 function fishing(root){
  const g=group(root),human=group(g,0,0,-.94),{arms,torso}=person(human,true)
  rod(g,wood,0,.211,-.94,.6,.42)
  rod(g,0xcce6ed,0,.034,.51,1.07,.083)
  rod(g,0x133e51,0,.083,.51,.86,.036)
  lamp(g,.756,.209,.21)
  const pole=group(g,.24,.64,-.53)
  beam(pole,wood,[0,0,0],[-.23,.497,1.066],.036)
  const line=rod(pole,iron,-.23,-.023,1.066,.011,1.04)
  const fish=group(g,.01,0,.51)
  oval(fish,0x486960,0,0,0,.126,.427,.125)
  oval(fish,cream,.016,0,0,.119,.354,.104)
  part(fish,0x873f24,0,-.207,0,.146,.143,.037,cone)
  for(const q of [-1,1])oval(fish,iron,0,.121,q*.049,.029,.029,.029)
  batchParts(fish);batchParts(g);batchParts(human)
  return (e,t,now)=>{
   g.position.set(e.u,floor(e,e.u,0),0);g.rotation.y=-e.sign*.82
   t%=9.4
   const catchFish=ease(t,1.34,2.06)*(1-ease(t,3.57,4.29))
   pole.position.y=.64+.29*catchFish+.022*sin(now*4)
   line.scale.y=1.04-.382*catchFish;line.position.y=.497-line.scale.y*.5
   fish.position.y=pole.position.y+.28-line.scale.y;fish.visible=catchFish>.34
   fish.rotation.z=sin(now*24)*.46
   arms[1].rotation.x=-.98-.78*catchFish;torso.rotation.x=.18-.24*catchFish
   return [g,.04]
  }
 }
 function fireScene(root,tracks){
  const g=group(root),flames=[],smoke=[]
  if(!tracks){
   for(const q of [-1,1]){
    const tent=group(g,q*1.79,0,-2.07)
    tent.rotation.y=-q*.38
    for(const side of [-1,1]){
     part(tent,q===1?0xae532a:0x577068,side*.607,.879,0,2.32,.088,2.89).rotation.z=-side*.996
     beam(tent,wood,[side*1.29,0,1.46],[-side*.156,2.03,1.46],.084)
    }
    for(let j=0;j<19;j++)part(tent,j>11?0xc38954:iron,0,.048+j*.094,1.37,2.27-j*.119,.098,.067)
    lamp(tent,.84,.25,1.77);batchParts(tent)
   }
   for(let i=0;i<10;i++)oval(g,0x605556,.573*cos(i*.63),.078,.573*sin(i*.63),.366,.261,.366)
   for(const q of [-1,1])beam(g,wood,[q*.14,.13,-.413],[-q*.14,.26,.413],.158)
   for(const q of [-1,1])beam(g,iron,[q*.77,0,0],[0,1.53,0],.044)
   rod(g,iron,0,1.21,0,.032,.514)
   oval(g,iron,0,.839,0,.534,.422,.477);rod(g,wood,0,1.038,0,.408,.054)
   beam(g,iron,[.168,.883,0],[.422,1.013,0],.081)
   for(let i=0;i<8;i++){
    const flame=part(g,red,.214*sin(i*2.4),.379,.213*cos(i*2.4),.24,.45,.21,cone)
    flame.material=i%2?light:new T.MeshBasicMaterial({color:0xf5611d})
    flames.push(flame)
   }
   for(let i=0;i<6;i++){
    const puff=new T.Sprite(new T.SpriteMaterial({map:soft,color:0xe5cdb4,transparent:true,depthWrite:false}))
    g.add(puff);smoke.push(puff)
   }
   const glow=new T.Sprite(new T.SpriteMaterial({map:soft,color:0xff7b1d,blending:T.AdditiveBlending,depthWrite:false,transparent:true}))
   glow.position.y=.46;glow.scale.setScalar(3.9);g.add(glow);smoke.push(glow)
   // Keep the animated flame meshes out of the rigid batch.
   flames.forEach(f=>f.userData.moving=true)
  }else{
   // An abandoned courier's cache at the end of the winding tracks.
   part(g,wood,0,.331,0,1.21,.629,.742)
   part(g,red,0,.718,0,1.27,.198,.789)
   for(const q of [-1,1])part(g,iron,.415*q,.437,0,.098,.851,.812)
   part(g,cream,0,.509,.391,.421,.216,.054)
   for(const q of [-1,1])beam(g,iron,[0,.479,.424],[q*.193,.601,.424],.018)
   oval(g,0xf8faff,-.186,.826,-.026,1.009,.153,.748)
   lamp(g,.433,1.006,0)
   rod(g,wood,-.884,.93,-.154,.078,2.04)
   part(g,red,-.576,1.708,-.154,.561,.342,.027)
  }
  batchParts(g)
  const prints=tracks?Array.from({length:48},()=>oval(root,0x8696b1,0,0,0,.219,.031,.351)):[]
  return (e,t,now)=>{
   if(tracks){
    const last=e.path.at(-1)
    g.position.set(last.u,last.y,last.z);g.rotation.y=-e.sign*.72
    if(!e.laid){
     prints.forEach((m,i)=>{
      const p=e.path[i>>1],q=e.path[(i>>1)+1],u=p.u+(i%2?.5:0)*(q.u-p.u)+(i%2?.11:-.11)
      const z=p.z+(i%2?.5:0)*(q.z-p.z)
      m.position.set(u,floor(e,u,z)+.027,z);m.rotation.y=Math.atan2(q.u-p.u,q.z-p.z)
     })
     e.laid=true
    }
    if(!e.hint&&Math.hypot(x-e.X,s-e.D)<21){
    e.hint=true;messageOnTrail('Fresh prints · Follow them '+(e.sign===1?'right':'left'),2.6)
   }
   const [X,D]=world(e,last.u,last.z)
   if(!e.found&&Math.hypot(X-x,D-s)<6){
     messageOnTrail('“Save a biscuit for Scout.” — Vera',4)
    if(!muted)postSound(e.sign)
    e.found=true
    }
    return [prints[0],-.1]
   }
   g.position.set(e.u,floor(e,e.u,0),0);g.rotation.y=-e.sign*.86
   flames.forEach((f,i)=>{f.scale.y=.5+.194*sin(now*11+i*1.27);f.rotation.z=.22*cos(now*13+i)})
   smoke.forEach((p,i)=>{
    const u=(now*.31+i/6)%1
    p.material.opacity=e.fade*(i===6?.67+.11*sin(now*11):.42*sin(PI*u))
    if(i<6){p.position.set(u*u*2,1.1+4.8*u,.08);p.scale.setScalar(.48+2.2*u)}
   })
   return [g,0]
  }
 }
 function snowFront(root){
  const fog=[]
  for(let i=0;i<26;i++){
   const patch=new T.Sprite(new T.SpriteMaterial({map:soft,transparent:true,depthWrite:false}))
   root.add(patch);fog.push(patch)
  }
  return (e,t,now)=>{
   const y=floor(e,0,0)
   drift=e.fade*(1-ease(Math.hypot(x-e.X,s-e.D),5,46))
   snowfall.forEach((l,i)=>l.uniforms.density.value=density[i]*(1+drift*1.17))
   fog.forEach((p,i)=>{
    const b=(now*.062+i*.618)%1
    p.material.color.copy(scene.fog.color)
    p.material.opacity=.51*sin(b*PI)*e.fade
    p.position.set(132*(b-.5),y+3+5*cos(i*34),20*sin(i*26))
    p.scale.set(72,29,1)
   })
   return [root,-.17]
  }
 }
 function build(kind){
  const root=group(scene)
  const animate=kind==='owl'||kind==='grouse'?birdScene(root,kind==='owl'):
   kind==='herd'||kind==='wolves'?procession(root,kind==='herd'):
   kind==='post'?traffic(root):kind==='fisher'?fishing(root):
   kind==='squall'?snowFront(root):fireScene(root,kind==='tracks')
  casts(root)
  return {root,animate,presence:encounterFade(root)}
 }
 function update(e,dt,now,range){
  if(!cache.has(e.kind))cache.set(e.kind,build(e.kind))
  active=cache.get(e.kind)
  const {root,presence,animate}=active
  root.visible=true;root.position.set(e.X,0,-e.D);root.rotation.y=-e.a
  const trigger={owl:23,grouse:15,post:Math.max(32,v*4.7),wolves:Math.max(36,v*4.4),herd:Math.max(46,v*4.55),fisher:28,squall:52}
  if(e.t<0&&range<(trigger[e.kind]||128))e.t=0
  if(e.t>=0)e.t+=dt
  const end=({wolves:6.64,herd:8.58,post:7.48,owl:6,grouse:4.5,squall:18})[e.kind]||1e8
  e.fade=ease(e.age,0,1.58)*(1-ease(range,91,127))*(1-ease(e.t,end-1.23,end))
  if(e.t>=end){root.visible=false;e.expired=true;return}
  presence.value=e.fade
  const [obj,up]=animate(e,Math.max(0,e.t),now)
  const p=obj.getWorldPosition(new T.Vector3())
  notice(e,p,up)
 }
 return {begin,reset,place,iceVisit,update,react,notice,get drift(){return drift}}
})()
