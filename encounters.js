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
 // Assemble one deer per frame as the team approaches lake country.
 // The herd only joins the scene once all its poses can be instanced.
 const nursery=new T.Group(),deer=[]
 const preload=['fisher','tracks','camp','post','wolves','owl','grouse','squall']
 function begin(){
  if(!cache.has('herd')&&deer.length<24&&
    (deer.length||mode==='home'||lakeMargin(x,s)<1.55||lakeMargin(x+123*sin(heading),s+123*cos(heading))<1.1)){
   deer.push(runner(nursery,'herd',deer.length))
  }
  // Amortize first-use mesh construction over quiet menu and rest frames.
  if(preload.length&&(mode==='ready'||mode==='home'||mode==='running'&&v===0&&!reverseSpeed)){
   const kind=preload.shift()
   if(!cache.has(kind)){
    const rig=build(kind)
    rig.root.visible=false;cache.set(kind,rig)
   }
  }
  if(active)active.root.visible=false
  focus=null;drift=0
  snowfall.forEach((l,i)=>l.uniforms.density.value=density[i])
 }
 function reset(){
  begin()
  if(cache.has('herd'))cache.get('herd').root.visible=false
  for(const dog of dogs){dog.attention=0;dog.noticed=null;dog.turnTo=0}
 }
 function notice(e,p,up=0){
  // Keep the team's attention on the nearest visible encounter.
  const front=trail.at(-1)
  const distance=Math.hypot(p.x-front.x,-p.z-front.d)
  if(!focus||distance<focus.distance)focus={e,X:p.x,D:-p.z,up,distance}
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
 let localTrees=[]
 function site(e,u,z,r,ice){
  const [X,D]=world(e,u,z)
  if(yardDistance(X,D)<53||(ice?lakeMargin(X,D)>.89:lakeMargin(X,D)<1.065))return false
  if(localTrees.some(t=>abs(X-t.X)<r+t.r&&Math.hypot(X-t.X,D-t.D)<r+t.r))return false
  const y=surfaceHeight(X,D)
  return [[r,0],[-r,0],[0,r],[0,-r]].every(([a,b])=>abs(surfaceHeight(X+a,D+b)-y)<r*.27)
 }
 function place(kind){
  const cx=x+73*sin(heading),cd=s+73*cos(heading)
  localTrees=trunks.filter(t=>abs(t.X-cx)<60+t.r&&abs(t.D-cd)<60+t.r)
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
    if(kind==='camp'&&wayDistance(...world(e,u,0))<7.4)continue
    if(site(e,u,0,kind==='camp'?4:1.35,kind==='fisher')){
     e.u=u;return e
    }
   }
  }
 }
 // Resident herds are independent of the temporary encounter slot.
 // Keep their crossing and progress even when their terrain is unloaded.
 const herdKey='paws.residentHerds.v1'
 let residents=[]
 try{
  const saved=JSON.parse(localStorage.getItem(herdKey)||'[]')
  if(Array.isArray(saved))residents=saved.filter(e=>e?.kind==='herd'&&[e.X,e.D,e.t,e.a,e.sign].every(Number.isFinite))
 }catch{}
 function saveHerds(){
  try{localStorage.setItem(herdKey,JSON.stringify(residents,['kind','X','D','a','sign','crossing','t','age']))}catch{}
 }
 window.addEventListener('pagehide',saveHerds)
 function settleHerd(e){
  residents.push(e);saveHerds()
 }
 function visitHerds(dt,now){
  const rig=cache.get('herd')
  if(rig)rig.root.visible=false
  for(const e of residents){
   const range=Math.hypot(e.X-x,e.D-s)
   // Only the model is culled, beyond even the wide camera's fog.
   if(range>350)continue
   const previous=e.t
   e.age=Math.min(2,e.age+dt)
   update(e,dt,now,range)
   if(Math.floor(previous)!==Math.floor(e.t))saveHerds()
   break
  }
 }
 function iceVisit(last){
  if(iceGap>0){iceGap--;return}
  if(lakeMargin(x+69*sin(heading),s+69*cos(heading))>.94)return
  const kind=lastIce==='herd'?'fisher':lastIce==='fisher'?'herd':iceKinds[Math.floor(Math.random()*2)]
  const occupied=residents.some(e=>Math.hypot(e.X-x,e.D-s)<800)
  const e=place(occupied?'fisher':kind)||place('fisher')
  if(e&&last!==e.kind){lastIce=e.kind;iceGap=1;return e}
 }
 function birdScene(root,owl){
  const birds=[],post=group(root)
  if(owl){
   rod(post,wood,0,1.02,0,.192,2.254)
   for(let k=0;k<10;k++)rod(post,k%2?0x85513a:0x512e24,.089*cos(k*.628),1.03,.089*sin(k*.628),.022,2.143)
   rod(post,0x673921,0,1.919,0,.222,.15)
   part(post,wood,0,2.078,0,.473,.093,.26)
   oval(post,0xecf1fd,0,2.119,0,.503,.09,.323)
   batchParts(post)
  }
  // Primaries overlap the wrist and spread into a fan on the downstroke.
  function vane(parent,color,tip,x,y,z,length,width,sweep,side){
   const f=sculpt(parent,[[0,0,.009,width*.26],[length*.37,.009,.014,width],[length*.76,.01,.011,width*.79,tip],[length*.96,.004,.006,width*.34,tip],[length,0,.001,.001,tip]],color,color,8,.003)
   f.position.set(x,y,z)
   f.rotation.y=(side<0?PI:0)+side*sweep
   return f
  }
  const snow=0xeeeade
  for(let j=0;j<(owl?1:5);j++){
   const g=group(root),wings=[],feet=group(g),head=group(g,0,owl?.149:.101,owl?.054:.163)
   const plumage=owl?0xd8d7d2:j%2?0x884e35:0x503538
   const belly=owl?0xfff8e6:0xba8558,primary=owl?0xbabbbd:0x332832
   const body=sculpt(g,[[-.31,-.166,.013,.014],[-.203,-.096,.087,.092],[-.128,-.043,.139,.146],[-.038,0,.18,.163],[.054,.018,.174,.156],[.131,.027,.129,.109],[.175,.08,.043,.059]],plumage,belly,24,.018)
   body.rotation.y=-PI/2
   for(let k=-3;k<=3;k++)vane(g,plumage,primary,.014*k,-.11,-.147,.316-.004*k*k,.036,PI/2+k*.134,1).rotation.x=-.39
   if(owl){
    sculpt(head,[[-.164,0,.006,.006],[-.134,.018,.092,.104],[-.088,.02,.144,.143],[0,.012,.16,.154],[.097,.009,.137,.134],[.15,0,.071,.073],[.162,0,.007,.006]],snow,0xe7e3d7,28,.018)
    for(let i=0;i<13;i++){
     const a=PI*(i/12-.5)
     oval(head,i%2?snow:0xcfcfca,.13*sin(a),.046+.093*cos(a),.067,.026,.033,.071).rotation.z=-a
    }
   }else{
    oval(head,plumage,0,.009,0,.184,.203,.236)
    oval(head,iron,0,-.044,.063,.131,.117,.12)
   }
   for(const q of [-1,1]){
    if(owl){
     oval(head,0xbcb8ac,q*.063,.006,.111,.158,.185,.085).rotation.z=-q*.18
     oval(head,0xfffaeb,q*.061,.003,.12,.15,.164,.09)
     oval(head,0x463b32,q*.06,.019,.162,.068,.065,.023)
     oval(head,0xfbbf20,q*.06,.021,.171,.055,.054,.018)
     oval(head,0x1e1921,q*.06,.021,.179,.032,.039,.01)
     oval(head,0xffffff,q*.06-.006,.031,.185,.009,.009,.006)
     oval(head,0xfef8e6,q*.062,.054,.173,.106,.028,.022).rotation.z=q*.197
    }else{
     oval(head,iron,q*.074,.024,.061,.038,.038,.039)
     oval(head,red,q*.071,.053,.053,.052,.024,.075)
    }
    for(let i=0;i<5;i++){
     const y=.091-i*.045,w=(owl?.079:.064)+.027*sin(i*.98)
     const z=owl?.152-.008*(i-1)**2:.17-.007*i*i
     curve(g,owl?0x817361:0xc69266,.006,[[q*(w-.023),y,z],[q*w,y-.009,z-.01],[q*(w+.018),y-.006,z-.023]],.45)
    }
    oval(feet,belly,q*.054,-.173,0,.086,.122,.098)
    for(let k=-1;k<=1;k++)curve(feet,iron,.009,[[q*.058+k*.016,-.201,.018],[q*.058+k*.019,-.205,.064],[q*.058+k*.019,-.23,.072]],.28)
    const arm=group(g,q*.109,.077,-.026),hand=group(arm,q*.302,.012,-.028)
    oval(arm,plumage,.144*q,0,-.009,.382,.091,.259)
    for(let k=0;k<8;k++){
     vane(arm,plumage,primary,.038*q*k,0,-.046,.23+.014*k,.044,1.26-k*.068,q)
     oval(arm,k%2?primary:plumage,.04*q*k,.035,-.049,.038,.028,.124).rotation.y=q*.34
    }
    for(let k=0;k<10;k++)vane(hand,plumage,primary,.014*q*k,-.002*k,-.011*k,.458-.0021*k*k,.043,.052+.114*k,q)
    for(let k=0;k<7;k++)vane(hand,plumage,plumage,.009*q*k,.021,-.012*k,.276-.002*k*k,.044,.109+.142*k,q)
    batchParts(arm);batchParts(hand);wings.push({arm,hand,q})
   }
   curve(head,owl?0x282127:0x5e4735,.029,[[0,.004,owl?.14:.082],[0,-.018,owl?.191:.156],[0,-.058,owl?.18:.15]],.14)
   batchParts(head);batchParts(g)
   g.scale.setScalar(owl?1.22:.714+j*.047)
   batchParts(feet);birds.push({g,wings,head,feet})
  }
  return (e,t,now)=>{
   post.position.set(e.u,floor(e,e.u,0),0)
   if(owl)guardObject(post,.19)
   birds.forEach(({g,wings,head,feet},i)=>{
    const flight=Math.max(0,t-i*.108),f=ease(flight,0,.332),fold=1-f
    const phase=flight*(owl?16:32+i*.52)
    const flap=owl?1-.86*ease(flight,.96,1.59)+.69*ease(flight,2.84,3.21):1
    const start=e.u+i*.295*e.sign,z=i*.282
    const forward=flight*(.36+.64*f)
    const spread=(owl?.52:.18+.248*i)*e.sign
    const y=owl?2.407:.112
    g.position.set(start-Math.sin(spread)*forward*8,floor(e,start,z)+y+f*(owl?.32:.772)+forward*(owl?1.18:2.31+i*.26)+.062*f*flap*sin(phase),z-forward*8*cos(spread))
    g.rotation.set((owl?-.14:.23)+f*.61,(-PI+spread)*ease(flight,0,.54),.16*f*e.sign*sin(2.2*flight),'YXZ')
    head.rotation.y=fold*(.49*sin(now*1.6)-.49*e.sign)
    head.rotation.x=-f*.56+.065*cos(now*2.31)
    feet.rotation.x=f*.71;feet.position.y=.034*f
    wings.forEach(({arm,hand,q})=>{
     arm.rotation.order='ZXY'
     arm.rotation.z=q*(fold*-.56+f*(.175+.764*flap*sin(phase)))
     arm.rotation.y=q*(1.46*fold+.09)
     arm.scale.x=.675+.325*f
     arm.rotation.x=fold*.53
     hand.rotation.z=q*f*(.38*flap*sin(phase-.92)-.065)
     hand.rotation.y=q*(.094+f*.26*flap*(1+cos(phase)))
     hand.scale.x=.157+.843*f
     hand.rotation.x=.59*fold
    })
   })
   if(t>0&&t<.25&&!owl&&!e.burst){
    e.burst=true;scatterPowder(e.X+e.u*cos(e.a),post.position.y+.13,-e.D+e.u*sin(e.a),.35,14,1)
   }
   return [birds[0].g,owl?.41:.29]
  }
 }
 // Sweep a continuous, colour-graded section through a spine. In local
 // coordinates the spine runs in XY, the transverse direction is Z.
 const winterIvory=0xeee2ce
 function sculpt(g,rows,base,under=base,n=16,grain=.009,coat=0){
  const pos=[],col=[],idx=[],bone=new T.CatmullRomCurve3(rows.map(([x,y])=>new T.Vector3(x,y,0)))
  const samples=2*(rows.length-1),c=new T.Color(),dark=new T.Color(),pale=new T.Color(under)
  for(let j=0;j<=samples;j++){
   const t=j/samples,v=bone.getPoint(t),dir=bone.getTangent(t)
   const k=Math.min(rows.length-2,Math.floor(j/2)),a=rows[k],b=rows[k+1],f=j/2-k
   const h=a[2]+(b[2]-a[2])*f,w=a[3]+(b[3]-a[3])*f
   dark.setHex(a[4]??base).lerp(c.setHex(b[4]??base),f)
   for(let l=0;l<n;l++){
    const angle=2*PI*l/n,y=sin(angle),z=cos(angle)
    const edge=sin(19*angle+t*14)+.55*cos(angle*37-t*33)
    const r=1+edge*grain
    pos.push(v.x-dir.y*y*h*r,v.y+dir.x*y*h*r,z*w*r)
    c.copy(dark).lerp(pale,1-ease(y+.057*edge,-.81,-.19)).multiplyScalar((.89+.12*y)*(1+grain*6*edge))
    col.push(c.r,c.g,c.b)
    const u=j*n+l,q=j*n+(l+1)%n
    if(j)idx.push(u-n,u,q-n,q-n,u,q)
   }
  }
  // Interpolate within each surface quad, growing the guard hairs back
  // from the muzzle and down the bib. Vertex colour follows the undercoat.
  if(coat){
   let seed=3711
   const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
   for(let i=0;i<(coat===2?820:480);i++){
    const j=1+Math.floor(random()*(samples-2)),l=Math.floor(random()*n)
    const a=(j*n+l)*3,b=(j*n+(l+1)%n)*3
    const f=random(),r=random(),angle=(l+r)*2*PI/n
    const y=sin(angle),z=cos(angle)
    const sample=k=>(1-f)*((1-r)*pos[a+k]+r*pos[b+k])+f*((1-r)*pos[a+n*3+k]+r*pos[b+n*3+k])
    const x=sample(0),h=sample(1),w=sample(2)
    const length=coat===2?.041+.046*random():.018+.039*random(),off=pos.length/3
    const direction=coat===2?-.84:-.23+.36*y
    pos.push(x,h-.006*z,w+.006*y,x,h+.006*z,w-.006*y,x+length*(coat===2?.25:1),h+direction*length,w+length*z*.27)
    const shade=.69+.57*random()
    for(let k=0;k<3;k++)col.push(col[a]*shade,col[a+1]*shade,col[a+2]*shade)
    idx.push(off,off+2,off+1)
   }
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,enamelPaint);g.add(mesh);return mesh
 }
 // Smooth, tapered tines, leather traces and hand-bent runners.
 function curve(g,color,width,pts,tip=1){
  const path=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)))
  const m=pts.length*3,geo=new T.TubeGeometry(path,m,width,7,false),p=geo.attributes.position
  for(let j=0;j<=m;j++){
   const v=path.getPointAt(j/m),k=1+(tip-1)*j/m
   for(let l=j*8;l<j*8+8;l++)p.setXYZ(l,v.x+(p.getX(l)-v.x)*k,v.y+(p.getY(l)-v.y)*k,v.z+(p.getZ(l)-v.z)*k)
  }
  return part(g,color,0,0,0,1,1,1,geo)
 }
 function runner(parent,kind,i){
  const deer=kind==='herd',dog=kind==='post',g=group(parent),body=group(g)
  const fur=deer?[0x926344,0x705247,0x594138][i%3]:[0x535360,0x857469,0x38363b,0x605652][i%4]
  const pale=deer?0xe3d4b9:dog?0xfff7e9:0xbab2a2,legs=[]
  const saddle=deer?0x594133:dog?0x31333d:0x48403d
  sculpt(body,[[-.795,.98,.023,.024],[-.68,.985,.232,.153],[-.51,.932,.363,.244],[-.315,.916,.367,.262],[-.075,.918,.304,.214],[.171,.959,.236,.172],[.394,.98,.265,.21],[.57,.97,.264,.235],[.695,.975,.211,.179],[.783,.979,.078,.061]],fur,pale,24,.014,1)
  sculpt(body,[[-.59,1.179,.008,.01],[-.39,1.193,.113,.154],[.094,1.124,.082,.128],[.524,1.167,.074,.152],[.681,1.147,.008,.012]],saddle,fur,18,.015,1)
  const h=deer?1.654:1.264
  sculpt(body,[[-.454,.927,.138,.122,fur],[-.527,1.057,.249,.224,fur],[-.59,1.141,.26,.217,deer?0xad9274:fur],[-.687,deer?1.364:1.199,.201,.181],[-.809,h,.153,.146],[-.854,h+.06,.088,.087]],deer?pale:fur,fur,22,.014,2)
  const head=group(body,-.832,h,0)
  sculpt(head,deer?
   [[-.536,-.134,.038,.064],[-.467,-.128,.099,.104],[-.296,-.071,.103,.112],[-.172,.008,.154,.143],[-.063,.045,.17,.151],[.051,.053,.143,.135],[.132,.019,.067,.085]]:
   [[-.443,-.055,.02,.043],[-.354,-.058,.083,.077,pale],[-.239,-.041,.085,.089],[-.162,.008,.143,.142],[-.063,.021,.177,.165],[.063,.015,.168,.165],[.147,-.025,.084,.118]],fur,pale,22,.014,1)
  const muzzle=deer?-.508:-.42,chin=deer?-.116:-.045
  oval(head,0x241e20,muzzle,chin,0,deer?.129:.083,.087,deer?.179:.107)
  curve(head,0x392824,.01,[[muzzle,chin-.04,0],[muzzle+.049,chin-.056,.073],[muzzle+.13,chin-.057,.075]],.42)
  const tail=group(body,.666,1.04,0)
  if(deer)sculpt(tail,[[0,0,.07,.064],[.103,-.052,.099,.082],[.152,-.175,.067,.062],[.148,-.221,0,0]],pale)
  else sculpt(tail,[[0,0,.061,.066],[.163,-.03,.094,.088],[.356,-.144,.113,.105],[.552,-.261,.098,.081],[.722,-.313,.057,.056,dog?pale:saddle],[.812,-.316,0,0]],fur,dog?pale:0x847564,18,.024)
  for(const q of [-1,1]){
   const z=q*(deer?.132:.129)
   oval(head,saddle,-.181,.047,z,.112,.075,.042).rotation.z=.24
   oval(head,0x1e1717,-.179,.049,z*1.113,.056,.048,.029)
   oval(head,0xffebbc,-.194,.059,z*1.21,.012,.012,.009)
   if(deer){
    const ear=sculpt(head,[[0,0,0,0],[.076,.055,.057,.031],[.133,.104,.045,.022],[.197,.135,0,0]],fur,pale,10)
    ear.position.set(.012,.135,q*.113);ear.rotation.y=-q*1.12
    if(i%4!==0){
     const ant=group(head,.022,.144,q*.09)
     ant.scale.setScalar(.78+.225*cos(2.38*i))
     ant.rotation.x=q*.34
     curve(ant,0xb3946c,.037,[[0,0,0],[.154,.23,.044],[.315,.42,.055],[.308,.599,.082],[.138,.768,.124],[-.108,.853,.169]],.19)
     curve(ant,0xc5a979,.024,[[.092,.145,.033],[-.039,.257,.024],[-.217,.317,.042],[-.298,.427,.048]],.1)
     for(let k=0;k<3;k++)curve(ant,0xd7ba8a,.023,[[.242-k*.093,.691+k*.04,.118+k*.024],[.234-k*.124,.844+k*.056,.164],[.157-k*.144,.96+k*.033,.171]],.07)
     batchParts(ant)
    }
   }else{
    const ear=group(head,.022,.108,.103*q)
    ear.rotation.x=.29*q;ear.rotation.z=-.117
    sculpt(ear,[[0,0,.079,.064],[0,.087,.082,.055],[-.021,.17,.037,.032],[-.032,.219,.004,.005]],fur,saddle,12)
    oval(ear,0xae766a,-.066,.107,0,.043,.118,.064);batchParts(ear)
    oval(head,pale,-.157,.1,.118*q,.112,.049,.058).rotation.z=.22
    oval(head,pale,-.223,-.041,q*.082,.149,.085,.049)
   }
   for(const end of [-1,1]){
    const rear=end>0,upper=group(g,.477*end,.91,q*.152),lower=group(upper,0,-.361,0)
    const ankle=group(lower,0,-.357,0),foot=group(ankle,0,-.219,0)
    const top=rear?.173:.134,slim=deer?.034:.045
    sculpt(upper,[[0,.201,.023,.036],[0,.079,top*.91,.116],[0,-.072,top,.125],[-end*.022,-.196,top*.81,.102],[0,-.342,.073,.067],[0,-.403,.038,.043]],fur,fur,12)
    sculpt(lower,[[0,.052,.041,.04],[0,-.021,.071,.074],[.018*end,-.128,.065,.062],[.011*end,-.226,slim*1.16,slim*1.11],[0,-.349,slim*1.19,slim*1.24],[0,-.388,.025,.021]],fur,deer?saddle:pale,12)
    sculpt(ankle,[[0,.04,.012,.019],[0,-.012,slim*1.11,slim*1.19],[.004,-.121,slim*.85,slim*.92],[0,-.22,slim*1.07,slim*1.13]],deer?saddle:pale,deer?iron:pale,10)
    sculpt(foot,[[-.128,-.016,.012,.022],[-.091,-.005,.044,.053],[-.023,0,.053,.058],[.028,0,.043,.043],[.055,0,.015,.018]],deer?iron:pale,deer?iron:pale,10)
    batchParts(lower);batchParts(upper);legs.push({upper,lower,ankle,foot,q,end})
   }
   if(dog){
    curve(body,0xad381c,.028,[[-.54,1.286,0],[-.519,1.16,q*.217],[-.507,.95,q*.255],[-.518,.689,q*.19]])
    curve(body,iron,.021,[[-.495,1.146,q*.22],[-.164,1.11,q*.207],[.219,1.143,q*.172],[.574,1.227,q*.04]])
   }
  }
  batchParts(body);batchParts(head)
  g.scale.setScalar((deer?1:dog?.642:.766)*(.985+.074*sin(i*17)))
  shadow(g,2.18,.87,.47)
  return {g,pose(p,stride=1,now=0){
   const breath=.008*sin(2.7*now+i)
   const lift=(deer?.043:.064)*sin(2*p-.56)*stride
   body.position.y=lift+breath;body.rotation.z=-.057*stride*cos(p)
   head.rotation.y=.13*cos(p*.34+i)+.23*(1-stride)*sin(now*1.4+i)
   head.rotation.z=.051*stride*sin(2*p+.8)+.08*cos(now*1.7+i)
   tail.rotation.z=(dog?.37:.035)+.162*cos(p)*stride;tail.rotation.y=.194*sin(p)+.091*sin(4*now+i)
   for(const {upper,lower,ankle,foot,q,end} of legs){
    const phase=p+q*1.57+(end>0?(dog?2.23:2.69):0)
    // Linear stance keeps the paw behind as the chest advances.
    const cycle=((phase/(2*PI)+.25)%1+1)%1
    const duty=dog?.213:deer?.326:.307
    const liftAt=clamp01((cycle-duty)/(1-duty))
    const contact=cycle<duty?cycle/duty:1-ease(liftAt,0,1)
    const reach=stride*.796*(contact-.5)-.028*end
    const rise=Math.sin(PI*liftAt)**1.65
    // The hind stifle points forward, the hock back. Keep the pad
    // parallel to the ground until toe-off, then curl it under the leg.
    const heel=(end>0?-.26:-.055)+stride*(.18*sin(phase)+.44*rise)
    const dx=reach-.219*sin(heel),down=.812+lift*.38-.171*stride*rise-.219*cos(heel)
    const bend=end*Math.acos(clamp((dx*dx+down*down-.361**2-.357**2)/(.722*.357),-1,1))
    upper.position.y=down+.219*cos(heel)+.049+.173*stride*rise
    upper.rotation.z=Math.atan2(dx,down)-Math.atan2(.357*sin(bend),.361+.357*cos(bend))
    lower.rotation.z=bend
    ankle.rotation.z=heel-upper.rotation.z-bend
    foot.rotation.z=-heel+.35*stride*rise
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
     (m.geometry.attributes.position.count<200?'part'+index+'-'+(i%4===0):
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
  const pack=herd?deer:Array.from({length:4},(_,i)=>runner(root,'wolves',i))
  if(herd)nursery.clear()
  const upload=herd?herdInstances(root,pack):null
  return (e,t,now)=>{
   let run=ease(t,0,.65),dist=(t<.65?.65*((t/.65)**3-.5*(t/.65)**4):t-.325)*(herd?6.7:5.9)
   if(herd){
    // Scout ahead once. Slow to a standstill on the last safe stretch
    // of the crossing, leaving the whole group on the ice.
    if(e.crossing===undefined){
     let far=38
     while(far<142&&[-9,0,9].every(z=>lakeMargin(...world(e,-e.sign*(far+4),z))<.91))far+=4
     e.crossing=far+15
    }
    const brake=clamp((dist-e.crossing+8)/16,0,1)
    if(brake>0){
     dist=e.crossing-8+16*(brake-brake**3+.5*brake**4)
     run=1-ease(brake,0,1)
    }
    e.closest=Infinity
   }
   pack.forEach(({g,pose},i)=>{
    if(herd){
     const u=e.sign*(20-dist+(i%6)*3.17+1.12*sin(i*41)+1.79*sin(3.8*Math.floor(i/6))+.52*cos(dist*.16+i)),z=(Math.floor(i/6)-1.5)*4+1.41*cos(i*1.8)+.42*run*sin(now*1.8+i)
     g.visible=true
     const [X,D]=world(e,u,z),range=Math.hypot(X-x,D-s)
     guardPoint(X,D,.88)
     if(range<e.closest){e.closest=range;e.lookX=X;e.lookD=D}
     g.position.set(u,surfaceHeight(X,D),z);g.rotation.y=e.sign===1?0:PI
    }else{
     const z=clamp(15-dist+i*2.88,-24,24),u=e.path[0].u+1.19*cos(i*4)+.39*sin(i+dist*.23)
     g.visible=true
     guardPoint(...world(e,u,z),.71)
     g.position.set(u,floor(e,u,z),z);g.rotation.y=-PI/2-.094*cos(i+dist*.23);g.rotation.z=Math.atan2(floor(e,u,z+.57)-floor(e,u,z-.57),1.14)
    }
    pose(dist*(herd?2.59:3.14)*(1+.037*sin(i*9))+i*1.73,run,now)
   })
   if(upload)upload()
   return [herd?root:pack[0].g,0]
  }
 }
 function person(g,seated){
  const actor=winterPost.villager({root:g,X:0,D:0,color:seated?0xa34024:0x1c5e5e},seated?2:4,0,0)
  const {root,body,head,limbs,boots,breath}=actor
  root.position.set(0,0,0);root.scale.setScalar(1)
  const arms=limbs.map(l=>l.upper)
  for(const {upper,lower,q} of limbs){
   upper.rotation.set(-.44,0,q*.17);lower.rotation.x=-.91
  }
  if(seated){
   body.position.y=.52
   boots.forEach((b,j)=>{
    b.position.set(j?.16:-.16,.442,.327);b.scale.y=.58
    const thigh=group(root,b.position.x,.452,.064)
    sculpt(thigh,[[0,-.187,.099,.101],[0,.014,.132,.111],[0,.247,.11,.094],[0,.341,.062,.068]],0x313344).rotation.x=PI/2
    oval(root,0x452a1f,b.position.x,.078,.408,.212,.144,.317)
   })
  }
  return {arms,torso:body,limbs,animate(now,turn,fade){
   const u=(now*.57)%1
   head.rotation.set(.047*sin(now*1.94)+.12*Number(seated),turn,.052*cos(now*2.26))
   breath.position.set(.055*u,.043+.181*u,.21+.42*u)
   breath.scale.setScalar(.087+.31*u);breath.material.opacity=fade*.31*sin(PI*u)
   body.position.y=(seated?.52:.78)+.008*cos(now*2.8)
  }}
 }
 function traffic(root){
  const team=group(root),sledder=group(team,0,.096,-1.01),visitor=person(sledder,false),{arms,torso}=visitor
  for(const q of [-1,1]){
   curve(team,0x8d492b,.046,[[q*.34,.068,-1.4],[q*.34,.068,.2],[q*.34,.075,1.052],[q*.34,.211,1.43],[q*.34,.4,1.55]])
   for(let j=0;j<5;j++)beam(team,wood,[q*.34,.09,j*.341-.387],[q*.34,.484,j*.341-.387],.051)
   part(team,wood,q*.19,.083,-.914,.282,.063,.81)
   beam(team,wood,[q*.34,.115,-.45],[q*.34,1.036,-.62],.081)
   beam(team,red,[q*.34,.492,-.46],[q*.34,.39,1.24],.055)
  }
  beam(team,wood,[-.388,1.036,-.62],[.388,1.036,-.62],.086)
  part(team,wood,0,.233,.369,.776,.213,1.83)
  part(team,pine,0,.473,.141,.65,.459,1.074,pack)
  part(team,red,0,.488,.873,.638,.33,.431,pack)
  for(const j of [-1,1])part(team,wood,0,.479,.144+j*.369,.671,.48,.073,pack)
  curve(team,cream,.026,[[-.342,.342,1.481],[0,.387,1.574],[.342,.342,1.481]])
  lamp(team,-.362,.737,.644)
  shadow(team,1.68,3.79,.54)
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
   const z=-29+Math.min(64,Math.max(0,t-.14*ease(t,0,.28))*8.4),u=e.path[0].u
   team.position.set(u,floor(e,u,z),z)
   for(const step of [-1,0,1,2,3.1,4,5.2])guardPoint(...world(e,u,z+step),.93)
   team.rotation.x=-Math.atan((floor(e,u,z+.88)-floor(e,u,z-.88))/1.76)
   const hello=ease(t,1.8,2.64)*(1-ease(t,4.59,5.51))
   visitor.animate(now,-e.sign*.6*hello,e.fade)
   torso.rotation.y=-e.sign*.21*hello
   torso.rotation.z=.046*sin(now*4.6)
   torso.rotation.x=.12+.034*sin(now*7.31)
   visitor.limbs.forEach(({upper,lower,q})=>{
    const wave=q===-e.sign?hello:0
    upper.rotation.x=-.24-.31*wave
    lower.rotation.x=-.94+.47*wave
    lower.rotation.z=q*wave*(.75+.48*sin(now*8.61))
   })
   arms[0].rotation.z=-.16;arms[1].rotation.z=.16
   arms[e.sign>0?0:1].rotation.z=-e.sign*ease(t,2.1,2.6)*(1-ease(t,4.85,5.55))*(1.69+.13*sin(now*6))
   let a=new T.Vector3(u,team.position.y+.46,z+1.36)
   for(let j=0;j<2;j++){
    const b=z+3.1+j*2.06,p=new T.Vector3(u,floor(e,u,b)+.47,b)
    connect(lines[3*j],a,p)
    for(let k=0;k<2;k++){
     const i=2*j+k,r=pair[i],w=u+(k-.5)*1.05
     r.g.position.set(w,floor(e,w,b),b);r.pose(t*17.9+i*2.23,ease(t,0,.28),now)
     r.g.rotation.z=Math.atan2(floor(e,w,b-.48)-floor(e,w,b+.48),.96)
     const plant=Math.floor(t*5.73+i*.71)
     if(t>.28&&r.plant!==plant){
      const [X,D]=world(e,w,b-.27)
      scatterPowder(X,r.g.position.y+.04,-D,.129,4,.44)
     }
     r.plant=plant
     connect(lines[3*j+1+k],a,new T.Vector3(w,r.g.position.y+.682,b-.24))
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
  const g=group(root),human=group(g,0,0,-.94),angler=person(human,true)
  rod(g,wood,0,.208,-.94,.565,.41)
  for(const y of [.074,.328])rod(g,iron,0,y,-.94,.577,.037)
  rod(g,0xcce6ed,0,.006,.51,1.07,.079)
  rod(g,0x123644,0,.045,.51,.86,.015)
  for(let k=0;k<19;k++){
   const a=k*2*PI/19
   oval(g,k%2?0xceebff:0xeeeeff,.493*cos(a),.047,.51+.49*sin(a),.143+.076*sin(k*34),.066+.062*cos(k*14),.169)
  }
  lamp(g,.756,.213,.211);shadow(g,1.48,1.61,.52).position.z=-.86
  const bucket=group(g,-.69,0,-.49)
  rod(bucket,0x4d6976,0,.181,0,.393,.369)
  rod(bucket,iron,0,.368,0,.36,.026)
  curve(bucket,iron,.014,[[-.19,.31,0],[-.148,.502,0],[0,.58,0],[.148,.502,0],[.19,.31,0]])
  const pole=group(g,.24,.64,-.53)
  curve(pole,wood,.022,[[0,0,-.123],[0,.164,.227],[0,.271,.532],[0,.307,.819],[0,.269,1.041]],.23)
  oval(pole,iron,0,.023,.109,.061,.108,.122)
  const line=rod(g,iron,0,0,0,.009,1)
  line.userData.moving=true
  const fish=group(g,.01,0,.51),tail=group(fish,0,-.163,0)
  sculpt(fish,[[-.22,0,.018,.021],[-.109,0,.062,.043],[.024,.002,.091,.049],[.136,0,.073,.046],[.216,0,.018,.021]],0x456e69,0xc5c6a3).rotation.z=PI/2
  for(const q of [-1,1]){
   oval(tail,0xa05c39,.038*q,-.095,0,.068,.166,.043).rotation.z=.46*q
   oval(fish,iron,0,.145,q*.046,.026,.026,.026)
   oval(fish,0xb67a4b,.021,-.017,.051*q,.041,.113,.022).rotation.z=.45
  }
  const rings=[0,1].map(()=>part(g,0x8fbbbe,0,.056,.51,1,1,1,new T.TorusGeometry(1,.024,4,32)))
  rings.forEach(r=>{r.rotation.x=PI/2;r.userData.moving=true})
  batchParts(fish);batchParts(g);batchParts(human);batchParts(bucket)
  return (e,t,now)=>{
   g.position.set(e.u,floor(e,e.u,0),0);g.rotation.y=-e.sign*.82
   guardObject(g,.61,0,-.94);guardObject(g,.72,0,.49);guardObject(g,.29,-.69,-.49)
   t%=9.4
   const lift=ease(t,1.33,2.17)*(1-ease(t,3.55,4.43)),tug=.032*sin(now*4.56)
   angler.animate(now,.22+.48*lift,e.fade)
   angler.torso.rotation.x=.21-.294*lift+tug
   const {upper,lower}=angler.limbs[1]
   upper.rotation.x=-.263-.45*lift
   lower.rotation.x=-.822-.22*lift+tug
   angler.limbs[0].lower.rotation.x=-.51-.43*lift
   pole.position.copy(g.worldToLocal(lower.localToWorld(new T.Vector3(0,-.332,.034))))
   pole.rotation.set(-.26*lift+tug,-.257,0)
   const tip=g.worldToLocal(pole.localToWorld(new T.Vector3(0,.269,1.041)))
   const top=.032+.798*lift
   fish.position.set(tip.x,top-.194,tip.z);fish.visible=lift>.01
   fish.rotation.z=sin(now*18)*.28;tail.rotation.z=sin(now*23)*.59
   line.position.set(tip.x,(top+tip.y)/2,tip.z);line.scale.y=Math.max(.001,tip.y-top)
   rings.forEach((r,i)=>r.scale.setScalar(.049+.343*((now*.64+i*.5)%1)))
   return [g,.04]
  }
 }
 // Tensioned canvas panels with a sagging ridgeline, pegged seams
 // and scalloped hems. Vertex colour also carries the warm lantern light.
 function canvasTent(tent,amber){
  const material=amber?0xc37b49:0x4d7873
  const panel=(q,u,v)=>{
   const belly=sin(PI*u)*sin(PI*v)
   return [q*(1.24*u+.072*belly),1.87*(1-u)-.132*belly-.046*sin(PI*v)+.031*sin(18*v+2*u)*u,2.84*(v-.5)]
  }
  for(const q of [-1,1]){
   const pos=[],rgb=[],idx=[],c=new T.Color()
   for(let a=0;a<=12;a++)for(let b=0;b<=20;b++){
    const u=a/12,v=b/20,i=a*21+b
    pos.push(...panel(q,u,v))
    c.setHex(material).lerp(new T.Color(0xffb34c),.44*sin(u*PI)*v*v).multiplyScalar(.92-.38*u+.09*sin(19*v+u*3))
    if(a===0)c.setHex(0xfff6e7)
    rgb.push(c.r,c.g,c.b)
    if(a&&b)idx.push(...(q===1?[i-22,i-21,i-1,i-1,i-21,i]:[i-22,i-1,i-21,i-1,i,i-21]))
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx);geo.computeVertexNormals()
   tent.add(new T.Mesh(geo,enamelPaint))
   for(const v of [0,.5,1]){
    curve(tent,0x513626,.019,[0,.25,.5,.75,1].map(u=>panel(q,u,v)))
    beam(tent,cream,panel(q,.53,v),[q*1.71,.086,(v-.5)*3.27],.012)
    rod(tent,wood,q*1.71,.108,(v-.5)*3.27,.051,.281)
   }
   for(let i=0;i<5;i++)oval(tent,0xe6effd,1.22*q,-.017,i*.62-1.23,.53,.27+.134*sin(i*3.7),1.03)
   for(const end of [-1,1]){
    beam(tent,wood,[q*1.29,0,end*1.46],[-q*.156,2.067,end*1.46],.064)
    const cloth=new T.BufferGeometry()
    cloth.setAttribute('position',new T.Float32BufferAttribute([0,1.86,end*1.406,q*1.24,0,end*1.411,q*.64,0,end*1.407,q*.061,1.14,end*1.422],3))
    cloth.setIndex(q*end>0?[0,3,1,3,2,1]:[0,1,3,3,1,2]);cloth.computeVertexNormals()
    part(tent,material,0,0,0,1,1,1,cloth)
   }
   curve(tent,material,.057,[[0,1.82,1.466],[q*.134,1,1.469],[q*.477,.42,1.473],[q*.624,.037,1.472]])
  }
  const back=new T.BufferGeometry()
  back.setAttribute('position',new T.Float32BufferAttribute([-1.23,0,-1.38,1.23,0,-1.38,0,1.846,-1.38],3))
  back.setIndex([0,1,2,2,1,0]);back.computeVertexNormals()
  part(tent,0x543224,0,0,0,1,1,1,back)
  part(tent,0x452f29,0,.064,0,2.27,.093,2.79)
  oval(tent,red,-.364,.148,.223,.563,.342,1.79)
  lamp(tent,.49,.321,.986);shadow(tent,4.47,4.43,.69)
  for(const z of [-1.46,1.46])rod(tent,cream,0,1.861,z,.162,.092)
  batchParts(tent)
 }
 function fireScene(root,tracks){
  const g=group(root),flames=[],smoke=[],coals=[],billow=[],parking=[]
  if(!tracks){
   for(const q of [-1,1]){
    const tent=group(g,q*2.23,0,-2.44)
    tent.rotation.y=-q*.433
    canvasTent(tent,q===1);parking.push(tent)
   }
   shadow(g,2.86,2.87,.59)
   for(let i=0;i<12;i++){
    const a=i*PI/6
    oval(g,i%2?0x655757:0x847464,.594*cos(a),.064,.594*sin(a),.319,.194+.068*cos(i*2.1),.366).rotation.z=.181*sin(i*6)
   }
   for(let i=0;i<7;i++){
    const a=i*2.4
    curve(g,0x49251c,.076,[[.463*cos(a),.128,.463*sin(a)],[0,.208,0],[-.421*cos(a),.161,-.421*sin(a)]])
    oval(g,0xd14a18,.286*cos(a),.213,.286*sin(a),.166,.068,.161).material=light
   }
   for(let i=0;i<3;i++){
    const a=2*PI*i/3
    curve(g,wood,.032,[[.882*sin(a),0,.882*cos(a)],[0,1.44,0],[-.126*sin(a),1.67,-.126*cos(a)]])
   }
   rod(g,iron,0,1.213,0,.019,.486);rod(g,cream,0,1.481,0,.132,.09)
   oval(g,iron,0,.767,0,.546,.368,.499)
   rod(g,0x614c3c,0,.918,0,.429,.051);rod(g,wood,0,.964,0,.092,.056)
   curve(g,iron,.016,[[-.231,.806,0],[-.183,1.031,0],[0,1.129,0],[.183,1.031,0],[.231,.806,0]])
   curve(g,iron,.062,[[.183,.77,0],[.348,.836,0],[.384,.917,0],[.442,.958,0]],.53)
   const embers=new T.MeshBasicMaterial({color:0xf9661d})
   for(let i=0;i<11;i++){
    const flame=sculpt(g,[[0,0,.065,.051],[.018,.099,.091,.073],[-.031,.224,.055,.036],[.027,.334,.028,.019],[.047,.433,.001,.001]],0xffce70)
    flame.material=i%2?light:embers
    flame.position.set(.2*sin(i*2.4),.193,.21*cos(i*2.4))
    flame.userData.moving=true;flames.push(flame)
    const spark=oval(g,cream,0,0,0,.018,.043,.018)
    spark.material=light;spark.userData.moving=true;coals.push(spark)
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
   shadow(g,2.31,1.719,.56)
   part(g,0x391e19,0,.331,0,1.21,.629,.742)
   for(let j=0;j<6;j++){
    part(g,j%2?0x9d552e:0x804424,0,.07+j*.102,0,1.236,.095,.761)
    for(const q of [-1,1])oval(g,0xdeb46c,.421*q,.079+j*.102,.417,.039,.039,.032)
   }
   for(const q of [-1,1]){
    oval(g,0xf4f5ff,.521*q,.011,.177,.694,.262,.822)
    part(g,0xc89248,q*.418,.593,.424,.183,.176,.035)
   }
   for(let i=0;i<2;i++){
    const ski=group(g,.736+i*.17,0,-.3)
    ski.rotation.z=-.18-i*.129
    curve(ski,wood,.042,[[0,-.2,0],[0,1.52,0],[0,1.712,.05],[0,1.798,.16]])
    for(let k=0;k<3;k++)rod(ski,k===1?cream:red,0,1.36+k*.044,0,.096,.044)
    part(ski,iron,0,.68,.059,.079,.23,.077)
    batchParts(ski)
   }
   part(g,red,0,.718,0,1.27,.198,.789)
   for(const q of [-1,1])part(g,iron,.415*q,.437,0,.098,.851,.812)
   part(g,cream,0,.509,.391,.421,.216,.054)
   for(const q of [-1,1])beam(g,iron,[0,.479,.424],[q*.193,.601,.424],.018)
   oval(g,0xf8faff,-.186,.826,-.026,1.009,.153,.748)
   lamp(g,.433,1.006,0)
   rod(g,wood,-.884,.93,-.154,.078,2.04)
   for(let i=0;i<12;i++){
    const cloth=part(g,i===3?cream:red,-.858+i*.046,1.708,-.154,.049,.314,.023)
    cloth.userData.moving=true;billow.push(cloth)
   }
  }
  batchParts(g)
  const prints=tracks?Array.from({length:48},()=>{
   const m=group(root)
   oval(m,0x8796af,0,0,.096,.151,.031,.169)
   oval(m,0x93a2b9,0,0,-.067,.182,.029,.232)
   for(let j=0;j<3;j++)part(m,0xa9bada,0,.012,j*.052-.127,.143,.013,.018)
   oval(m,0xe5edff,.096,.021,0,.049,.062,.313)
   batchParts(m);return m
  }):[]
  return (e,t,now)=>{
   if(tracks){
    billow.forEach((m,i)=>{
     m.position.z=-.154+.076*sin(i*.506-now*6)*i/12
     m.position.y=1.706+.033*sin(i*.421-now*5.1)*i/12
     m.rotation.y=-.49*cos(i*.506-now*6)*i/12
    })
    const last=e.path.at(-1)
    g.position.set(last.u,last.y,last.z);g.rotation.y=-e.sign*.72
    guardObject(g,1.1)
    if(!e.laid){
     prints.forEach((m,i)=>{
      const p=e.path[i>>1],q=e.path[(i>>1)+1],u=p.u+(i%2?.5:0)*(q.u-p.u)+(i%2?.11:-.11)
      const z=p.z+(i%2?.5:0)*(q.z-p.z)
      m.position.set(u,floor(e,u,z)+.027,z);m.rotation.set(Math.atan((q.y-p.y)/1.32),Math.atan2(p.u-q.u,p.z-q.z)+(i%2?.092:-.092),0,'YXZ')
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
   guardObject(g,.91)
   for(const tent of parking)for(const z of [-.89,0,.89])guardObject(tent,1.35,0,z)
   if(!e.pitched){
    parking.forEach(tent=>{
     const {x,z}=tent.position,a=g.rotation.y
     tent.position.y=floor(e,e.u+x*cos(a)+z*sin(a),z*cos(a)-x*sin(a))-g.position.y
    })
    e.pitched=true
   }
   flames.forEach((f,i)=>{
    f.scale.y=.72+.324*sin(now*11+i*1.27)+.16*cos(now*17+i)
    f.rotation.z=-.16+.204*cos(now*13+i)
    const k=(now*.74+i*.382)%1
    coals[i].position.set(.22*sin(i)+k*k*.49,.347+k*1.37,.19*cos(i)+.086*sin(9*k+i))
    coals[i].scale.setScalar(.026*(1-k))
   })
   smoke.forEach((p,i)=>{
    const u=(now*.31+i/6)%1
    p.material.opacity=e.fade*(i===6?.67+.11*sin(now*11):.42*sin(PI*u))
    if(i<6){p.position.set(u*u*2,1.1+4.8*u,.08);p.scale.setScalar(.48+2.2*u)}
   })
   return [g,0]
  }
 }
 function snowFront(root){
  const fog=[],windVeil=texture(256,(ctx,n)=>{
   const a=ctx.createImageData(n,n)
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const u=(i-128)/128,v=(j-128)/128
    const noise=.56*landNoise(i,j,58,19)+.3*landNoise(i,j,26,8)+.14*landNoise(i,j,9,87)
    const k=(j*n+i)*4
    a.data[k]=a.data[k+1]=a.data[k+2]=255
    a.data[k+3]=Math.max(0,1-u*u-v*v)**2*minAlpha(noise)
   }
   function minAlpha(v){return Math.min(255,Math.max(0,512*v-64))}
   ctx.putImageData(a,0,0)
  })
  for(let i=0;i<26;i++){
   const patch=new T.Sprite(new T.SpriteMaterial({map:windVeil,transparent:true,depthWrite:false}))
   root.add(patch);fog.push(patch)
  }
  return (e,t,now)=>{
   const y=floor(e,0,0),front=6*sin(now*.37)
   const dx=x-e.X,dd=s-e.D
   drift=e.fade*(1-ease(Math.hypot(dx*cos(e.a)-dd*sin(e.a),dx*sin(e.a)+dd*cos(e.a)+front),6,49))
   snowfall.forEach((l,i)=>l.uniforms.density.value=density[i]*(1+drift*1.17))
   fog.forEach((p,i)=>{
    const low=i%3===0,b=(now*(low?.136:.065)+i*.618)%1
    p.material.color.copy(scene.fog.color)
    const u=125*(b-.5),z=front+21*sin(i*26+.07*now)
    p.material.opacity=(low?0:.24)*sin(b*PI)*e.fade*(.87+.13*cos(i*3.2+now*2))
    p.material.rotation=low?.05:.21*sin(i*11+now*.34)
    p.position.set(u,low?floor(e,u,z)+.51:y+5+5*cos(i*34+now*.24),z)
    p.scale.set(low?37:79,low?3.3+sin(now+i):32,1)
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
  if(e.kind==='herd'&&deer.length<24){
   if(!deer.length)deer.push(runner(nursery,'herd',0))
   return
  }
  if(!cache.has(e.kind))cache.set(e.kind,build(e.kind))
  const rig=cache.get(e.kind)
  if(e.kind!=='herd')active=rig
  const {root,presence,animate}=rig
  root.visible=true;root.position.set(e.X,0,-e.D);root.rotation.y=-e.a
  const trigger={owl:23,grouse:15,post:Math.max(32,v*4.7),wolves:Math.max(36,v*4.4),herd:Math.max(46,v*4.55),fisher:28,squall:52}
  if(e.t<0&&range<(trigger[e.kind]||128))e.t=0
  if(e.t>=0)e.t+=dt
  if(e.kind==='herd'){
   animate(e,Math.max(0,e.t),now)
   e.t=Math.min(e.t,25)
   presence.value=ease(e.age,0,1.58)
   if(e.closest<50)notice(e,new T.Vector3(e.lookX,0,-e.lookD))
   return
  }
  const end=({wolves:6.64,post:7.48,owl:6,grouse:4.5,squall:18})[e.kind]||1e8
  e.fade=ease(e.age,0,1.58)*(1-ease(range,91,127))*(1-ease(e.t,end-1.23,end))
  if(e.t>=end){root.visible=false;e.expired=true;return}
  presence.value=e.fade
  const [obj,up]=animate(e,Math.max(0,e.t),now)
  const p=obj.getWorldPosition(new T.Vector3())
  notice(e,p,up)
 }
 return {begin,reset,place,iceVisit,settleHerd,visitHerds,update,react,notice,get drift(){return drift}}
})()
