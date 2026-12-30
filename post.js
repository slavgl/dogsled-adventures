// Echo Lake. Places, letter bag, and story all share the same open-world coordinates.
const winterPost=(()=>{
 const towns=settlements,stock=0x54332c,snow=0xf1f3ff
 const pole=new T.CylinderGeometry(.5,.5,1,9)
 const flagGlass=new T.MeshBasicMaterial({color:0xffce67})
 const stationObjects=[]
 function block(X,D,r){const p={X,D,r,building:true};trunks.push(p);cabinPosts.push(p)}
 function izba(town,id,k,dx,dd,yaw){
  const X=town.X+dx,D=town.D+dd
  const h=group(town.root,dx,surfaceHeight(X,D),-dd)
  h.rotation.y=yaw
  const stain=[0x91502e,0x75402c,0x935837,0x6a4134][(id+k)%4],paint=town.color
  const b=(...args)=>part(h,...args)
  b(stock,0,1.04,0,5.9,3.9,4.8)
  for(let j=0;j<13;j++){
   const y=.1+j*.24
   for(const sign of [-1,1]){
    b(j%3?stain:stock,0,y,2.4*sign,.29,6.53,.29,pole).rotation.z=PI/2
    b(stain,sign*2.91,y+.1,0,.29,5.47,.29,pole).rotation.x=PI/2
   }
  }
  for(let j=0;j<10;j++)b(stain,0,3.13+j*.21,0,5.84-j*.57,.23,4.89)
  gable(h,3.98,7.05,6.23)
  for(const side of [-1,1]){
   b(paint,side*1.75,4.01,3.13,4.51,.23,.11).rotation.z=-side*.67
   for(let j=0;j<11;j++)b(0xffeac8,side*(.24+.3*j),5.14-j*.24,3.2,.135,.135,.06).rotation.z=.78
   for(let j=0;j<12;j++)b(snow,side*3.49,2.49,j*.48-2.65,.042,.08+.29*(.5+.5*sin(j*35+id)),.045,cone).rotation.x=PI
   const u=1.78*side
   windowLight(h,u,1.76,2.59,1.14,1.25)
   for(const q of [-1,1]){
    b(paint,u+q*.75,1.76,2.62,.29,1.5,.11)
    b(0xffedbf,u+q*.75,1.76,2.70,.16,.16,.04).rotation.z=.78
   }
   b(paint,u,2.5,2.7,1.96,.16,.17)
   b(snow,u,2.62,2.72,2,.09,.23)
   b(snow,u,1.06,2.73,1.71,.105,.24)
   for(const z of [-1,1]){
    b(paint,side*3.09,1.63,z,.14,1.49,1.37)
    b(0xffbd73,side*3.18,1.63,z,.04,1.2,1.08).material=lampGlass
    b(stock,side*3.22,1.63,z,.054,1.2,.072)
    b(stock,side*3.22,1.63,z,.054,.072,1.1)
   }
  }
  // Individual trades are readable from the yard even without the chart.
  if(id===1){
   b(0x205d57,0,3.7,2.53,1.01,1.01,.14)
   b(snow,0,3.7,2.64,.22,.76,.08);b(snow,0,3.7,2.64,.76,.22,.08)
  }else if(id===2){
   for(const q of [-1,1]){
    b(0xd6a269,0,3.72,2.61,.08,2.28,.07).rotation.z=q*1.03
    b(0xc2864d,q*.92,4.26,2.6,.25,.64,.09,ball).rotation.z=-q*1.03
   }
  }else if(id===3){
   for(let j=-3;j<=3;j++){
    const length=.21+.11*cos(j*2)
    b(stock,j*.32,3.74,2.59,.02,.66,.02)
    b([0xdd4a28,0x6ec7bf,0xeabc47][(j+3)%3],j*.32,3.45-length,2.59,.28,.32,.28,ball)
   }
  }else if(id===0){
   b(0xecd7ad,0,3.75,2.61,1.35,.77,.09)
   for(const side of [-1,1])b(stock,side*.315,3.91,2.68,.78,.049,.03).rotation.z=side*.54
   b(paint,0,3.68,2.72,.17,.17,.055,ball)
  }else{
   b(brass,0,3.87,2.59,.69,.69,.26,new T.CylinderGeometry(.26,.53,1,12))
   b(brass,0,3.48,2.6,.16,.15,.13,ball)
  }
  // Carved attic, back window and alternate plank shutters.
  b(paint,0,3.06,2.59,5.85,.14,.18)
  for(const q of [-1,1]){
   b(paint,1.48*q,1.57,-2.54,1.41,1.58,.13)
   b(0xffbd73,1.48*q,1.57,-2.63,1.13,1.31,.045).material=lampGlass
   b(stock,1.48*q,1.57,-2.67,.06,1.32,.06)
   b(stock,1.48*q,1.57,-2.67,1.15,.055,.06)
   if(k%2===0)for(let j=0;j<4;j++)b(stock,1.78*q,1.22+.32*j,2.79,1.15,.036,.045)
  }
  b(paint,0,1.22,2.63,1.16,2.4,.15)
  for(let j=0;j<3;j++)b(stock,0,.28-j*.12,2.83+j*.24,1.64,.17,.47)
  b(brass,.34,1.31,2.76,.095,.095,.07,ball)
  b(0x76574a,1.31,4.8,-1,.56,2.06,.58)
  b(snow,1.31,5.83,-1,.76,.16,.73)
  for(let j=0;j<5;j++)b(snow,(j-2)*1.3,-.09,-2.46,2.3,.72,1.48,ball)
  finishScenery(h)
  for(const a of [-2.25,0,2.25])for(const z of [-1.68,0,1.68])
   block(X+a*cos(yaw)+z*sin(yaw),D+a*sin(yaw)-z*cos(yaw),2.17)
  if(!k)for(let n=0;n<5;n++){
   const wisp=new T.Sprite(new T.SpriteMaterial({map:soft,color:0xffecdd,transparent:true,depthWrite:false}))
   h.add(wisp);town.smoke.push(wisp)
  }
 }
 function villager(t,id){
  const man=id===2||id===4,skin=0xffbe91,wool=[0xe6c392,0xffda91,0xc24b32,0x45776b,0xe7ae63][id]
  const angle=[75,29,11,17,24][id]*PI/180
  const u=7*sin(angle),d=7*cos(angle)
  const root=group(t.root,u,surfaceHeight(t.X+u,t.D+d),-d)
  const body=group(root)
  for(let j of [-1,1]){
   part(body,stock,.135*j,.21,0,.212,.52,.24,pole)
   part(body,0x271e26,.135*j,.094,.049,.24,.21,.37,ball)
   part(body,stock,.046*j,1.57,.154,.026,.033,.024,ball)
   part(body,wool,.154*j,1.53,.005,.093,.22,.18,ball)
  }
  part(body,t.color,0,.825,0,.69,.97,.49,new T.CylinderGeometry(.37,.51,1,13))
  part(body,wool,0,.39,0,.7,.105,.51,pole)
  part(body,stock,0,.88,0,.625,.103,.477,pole)
  part(body,skin,0,1.54,0,.329,.397,.322,ball)
  part(body,skin,0,1.521,.157,.067,.073,.058,ball)
  if(man)part(body,id===4?0xbda997:stock,0,1.422,.025,.32,.24,.315,ball)
  part(body,t.color,0,1.733,0,.425,.34,.407,ball)
  part(body,wool,0,1.683,0,.44,.107,.42,pole)
  part(body,wool,0,1.314,0,.55,.208,.457,ball)
  part(body,wool,.132,1.158,.203,.137,.382,.084).rotation.z=.28
  part(body,t.color,.298,1.04,0,.208,.59,.24,pole).rotation.z=.21
  part(body,wool,.36,.749,0,.194,.236,.195,ball)
  const arm=group(body,-.244,1.236,0)
  part(arm,t.color,0,.238,0,.19,.537,.207,pole)
  part(arm,wool,0,.552,0,.186,.233,.19,ball)
  finishScenery(body);finishScenery(arm)
  block(t.X+u,t.D+d,1.1)
  return {root,arm,body}
 }
 function buildTown(t,id){
  t.root=group(scene,t.X,0,-t.D);t.smoke=[]
  const azimuths=[[-51,64,111,-108],[-109,4,112,162],[-88,-23,28,-145],[13,75,132,-14],[-80,0,69,-32]][id]
  azimuths.forEach((deg,k)=>{
   const a=deg*PI/180,r=13.8+(k%2)*1.6
   izba(t,id,k,r*sin(a),r*cos(a),-a)
  })
  const a=[-78,-12,-51,56,-52][id]*PI/180
  const u=7.8*sin(a),d=7.8*cos(a)
  const plinth=group(t.root,u,surfaceHeight(t.X+u,t.D+d),-d)
  plinth.rotation.y=-a
  block(t.X+u,t.D+d,1.45)
  const height=id===4?7.3:3.8
  for(const sign of [-1,1]){
   part(plinth,stock,sign*.64,height/2,0,.2,height,.23)
   part(plinth,t.color,sign*.64,1.14,0,.235,1.38,.27)
  }
  part(plinth,stock,0,height,0,1.88,.26,1.29)
  gable(plinth,height+.42,2.08,1.7)
  if(id===4){
   t.bell=group(plinth,0,height-.18,0)
   part(t.bell,brass,0,-.86,0,1.08,1.38,1.08,new T.CylinderGeometry(.27,.58,1,20))
   part(t.bell,brass,0,-1.59,0,.33,.44,.33,ball)
   for(const y of [-1.48,-1.36])part(t.bell,0x9d5621,0,y,0,1.27,.058,1.27,pole)
   for(const q of [-1,1]){
    part(plinth,stock,q*1.17,1.57,0,.21,3.38,.23).rotation.z=q*.36
    part(plinth,stock,q*.48,4.84,0,.043,4.84,.043,pole)
   }
   block(t.X+u,t.D+d,2.1)
  }
  part(plinth,stock,0,2.03,0,2.77,.74,.25)
  part(plinth,snow,0,2.44,0,2.87,.11,.38)
  const name=texture(512,(c,n)=>{
   c.fillStyle='#412824';c.fillRect(0,0,n,n)
   c.fillStyle='#ffdf9d';c.textAlign='center';c.font='bold 76px Georgia'
   c.save();c.scale(1,3.55);c.fillText(t.name,256,99,476);c.restore()
  })
  const sign=new T.Mesh(new T.PlaneGeometry(2.69,.69),new T.MeshBasicMaterial({map:name}))
  sign.position.set(0,2.03,.14);plinth.add(sign)
  finishScenery(plinth)
  t.actor=villager(t,id)
  t.lit=group(plinth,0,3.1,0)
  part(t.lit,brass,0,0,0,.51,.87,.52,pole).material=flagGlass
  const glow=new T.Sprite(new T.SpriteMaterial({map:soft,color:0xffa834,blending:T.AdditiveBlending,depthWrite:false}))
  t.lit.add(glow);glow.scale.setScalar(4)
  if(id===4){
   t.lit.children[0].material=new T.MeshBasicMaterial({color:0xff341d})
   glow.material.color.setHex(0xff3211)
   for(const y of [-.44,.44])part(t.lit,brass,0,y,0,.72,.1,.72,pole)
   part(t.lit,brass,0,.59,0,.78,.26,.78,cone)
  }
  t.halo=glow
  // Local material copies let a whole hamlet fade in without touching the team.
  t.paints=new Map()
  t.root.traverse(o=>{
   if(!o.isMesh)return
   const m=o.material
   if(!t.paints.has(m)){
    const copy=m.clone();copy.transparent=true;copy.forceSinglePass=true
    t.paints.set(m,copy)
   }
   o.material=t.paints.get(m)
  })
  stationObjects.push(t)
 }
 if(renderer.isWebGLRenderer)towns.forEach(buildTown)

 // Lash the actual consignment to the canvas bag below the handlebars.
 const packet=group(sled,0,.597,-.49)
 const letterPack=group(packet),tin=group(packet),lamp=group(packet),parcel=group(packet)
 part(letterPack,0xf2d9a2,0,.025,0,.41,.036,.26)
 for(const q of [-1,1])part(letterPack,stock,q*.095,.045,-.05,.229,.005,.008).rotation.y=q*.52
 part(letterPack,0x982919,0,.051,.01,.069,.017,.069,pole)
 part(tin,0x397573,0,.102,0,.39,.204,.33,pack)
 part(tin,0xd7b881,0,.204,0,.405,.028,.337,pack)
 part(tin,snow,0,.221,0,.157,.008,.048)
 part(tin,snow,0,.222,0,.048,.008,.157)
 part(parcel,0xca8d48,0,.096,0,.46,.183,.36,pack)
 for(const q of [-1,1])part(parcel,0x69331e,q*.125,.1,0,.036,.19,.375,pack)
 part(lamp,0x99271a,0,.171,0,.217,.322,.217,pole).material=new T.MeshBasicMaterial({color:0xff4926})
 for(const y of [.036,.325])part(lamp,brass,0,y,0,.285,.075,.285,pole)
 for(const q of [-1,1])part(lamp,stock,q*.121,.173,0,.023,.303,.024)
 packet.visible=false
 const key='dogsled.zvon.v1'
 let step=0,west=true,rounds=0,active=false,dialog=false
 try{
  const save=JSON.parse(localStorage.getItem(key))
  if(save&&Number.isInteger(save.step)&&save.step>=0&&save.step<=5){
   step=save.step;west=!!save.west;rounds=save.rounds||0
  }
 }catch{}
 function save(){
  try{localStorage.setItem(key,JSON.stringify({step,west,rounds}))}catch{}
 }
 // Once the five lights are lit the bag continues to circulate.
 const after=[
  [2,'A bent rudder hinge','Lev says he can make anything float. Give him this hinge and ask him to prove it.','A hinge from a piano! Did Vera tell you it was from a boat?'],
  [4,'A wooden swallow','Misha thinks the swallows won’t come back this year. Hang this one from the belfry.','Look how it turns in the wind. Now I can tell which way the weather’s coming.'],
  [1,'A jar of cloudberries','Anya lets the children count her stitches. Give her these for the ones who get all the way to ten.','Ten? Yesterday we got to a hundred and lost count because we were both laughing.'],
  [3,'A sketch of the moon','My smallest patient wants to know if Galina can make the moon fit in his pocket.','Tell him I’ll need till Thursday. The moon’s a fiddly thing.'],
  [0,'A glass moon','Vera is taking the boy home today. Wrap this in your scarf.','He’s asleep. I’ll leave it where he can find it when he wakes up.']
 ]
 function letters(){
  const a=[1,'Medicine tin','The lake froze before the last ferry got through. Anya’s clinic is down to its last tin. Take this one to the island.','Good. Now I can close the clinic for supper. Wait. You’re going back out? I have two things that can’t stay here.']
  const love=[2,'A sealed love letter','Lev asked me to marry him in September. I wrote back the same day. It’s December and the letter’s still in my pocket.','She said yes. She wrote it on the back of my shopping list. I’ve been buying salt every week just to see her.']
  const lens=[3,'A cracked red lens','Our signal lamp went dark when the ferry stopped. Galina made the glass. She’ll know how to mend it.','That’s my father’s glass. See the tiny bubbles? He swore they were stars. I’ve kept a spare for twenty years.']
  const north=[4,'The fifth lantern',west?'Lev’s frame fits the new glass. Get it to Misha at the bell tower. Tell him the light is for two people tonight.':'The red glass sits snug in its frame. Take it to Misha. Ask him to ring twice for the wedding.','Four villages have put a light in a window. You take the rope. I’ll ring the bell. Twice, you said?']
  const home=[0,'The missing page','Vera thought her husband’s last logbook page went down with his ferry. I found it folded inside the old lantern. Take it home.','“If the ice comes early, put a lamp in each village window. Vera will know the way.” He still thought I drove the team. Thank you for bringing his handwriting home.']
  return [a,west?love:lens,west?[3,lens[1],'Take Anya’s broken lens to Galina. I’ve packed a new brass frame around it. She’ll grumble about the rivets.',lens[3]]:[2,love[1],'Anya’s letter is still in your bag. Give it to Lev with the new glass. He’ll need to make a frame.',love[3]],north,home]
 }
 function job(){return step===5?after[rounds%5]:letters()[step]}
 function origin(){return step===5?(rounds?after[(rounds-1)%5][0]:0):step?letters()[step-1][0]:0}
 function target(){return towns[job()[0]]}
 function distance(t){return Math.hypot(x-t.X,s-t.D)}
 function atDoor(){return distance(target())<=19.5&&v<.15&&!retreat}
 const css=document.createElement('style')
 css.textContent=`
 #postHud{position:fixed;z-index:4;top:78px;left:50%;transform:translateX(-50%);width:min(53vw,225px);padding:8px 5px;background:#102335e8;border-radius:20px;font:600 12px system-ui;display:grid;grid-template-columns:31px auto;align-items:center;text-align:left;line-height:1.3}
 #postHud span{display:block;font:600 11px system-ui;color:#ffe1ab}
 #postHud svg{width:23px;height:23px;justify-self:center;fill:#ffda90;stroke:#9e572e}
 #postHud.arrived{background:#933619;border-color:#ffc978}
 #postal{position:fixed;inset:0;background:#0b172955;display:grid;align-items:safe center;justify-items:center;z-index:18;overflow-y:auto;overscroll-behavior:contain;padding:15px 0 max(15px,env(safe-area-inset-bottom));backdrop-filter:blur(3px)}
 #postal,#postal *{touch-action:pan-y}
 #postCard{width:min(92vw,368px);border-radius:20px;background:#fbefd4;color:#2d302c;box-shadow:0 12px 48px #0d192880;overflow:hidden;text-align:left}
 #postCard .band{padding:14px 18px;background:#15364a;color:#ffdfab;display:flex;align-items:center;justify-content:space-between;letter-spacing:1.6px;text-transform:uppercase;font-size:10px}
 #postCard .sheet{padding:17px 20px 19px;background:radial-gradient(ellipse at 25% 20%,#fff9e8,#f1dfbd)}
 #postCard h2{font:italic bold 26px Georgia;margin:0 0 7px;color:#273d43}
 #postCard h3{font:bold 19px Georgia;margin:0 0 3px}
 #postCard p{font:17px/1.34 Georgia;margin:11px 0 14px}
 #postCard .note{font:600 12px/1.5 system-ui;letter-spacing:.12px;color:#65533e}
 #postCard .sig{display:flex;gap:13px;align-items:center;margin:10px 0}
 #postCard svg{width:66px;height:66px;flex-shrink:0;stroke:none}
 #postCard button{font:650 14px system-ui;border:1px solid #bfaa84;box-shadow:none;background:#fff7e6;color:#253c42;width:100%;border-radius:13px;margin-top:8px;min-height:44px;padding:11px 9px}
 #postCard button.primary{background:#a23d21;border-color:#8f3319;color:#fff7e6}
 #postCard canvas{width:100%;height:auto;border-radius:13px;background:#cedcca}
 #postCard .stamps{display:flex;gap:5px;margin:8px 0}
 #postCard .stamps b{flex:1;height:5px;background:#c9b692;border-radius:6px}
 #postCard .stamps b.done{background:#be512e}
 body.inPost header,body.inPost section,body.inPost footer,body.inPost>button,body.inPost #views{visibility:hidden}
 @media(max-height:520px){#postHud{top:55px;width:195px}}
 `
 document.head.append(css)
 const box=document.createElement('div'),hud=document.createElement('button')
 box.id='postal';box.hidden=hud.hidden=true;hud.id='postHud';hud.setAttribute('aria-label','Open postal chart')
 box.setAttribute('role','dialog');box.setAttribute('aria-modal','true')
 hud.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 2 21 21 12 17 3 21Z"/></svg><div><strong></strong><span></span></div>'
 document.body.append(hud,box)
 const arrow=hud.firstChild,goal=hud.querySelector('strong'),line=hud.querySelector('span')
 const region=$('#stamp + div small'),roam=$('#roam')
 function portrait(i){
  const cloth=['#a13e2d','#24736d','#356181','#b46a29','#5c4367'][i]
  const hair=['#d6c6a7','#682f22','#8c472b','#412c30','#ddd3bd'][i]
  const beard=i===2||i===4
  return `<svg viewBox="0 0 80 80" aria-hidden="true">
  <circle cx="40" cy="40" r="39" fill="#e3cca4"/><circle cx="40" cy="40" r="36" fill="#315367"/>
  <path d="M12 62Q18 50 40 50T68 62Q40 91 12 62" fill="${cloth}"/>
  <path d="M19 53Q14 12 40 11Q65 12 61 53L41 66Z" fill="${hair}"/>
  <path d="M23 31Q40 15 57 31L55 46Q40 69 25 46Z" fill="#edb482"/>
  <path d="M24 34l10-2m11 0 10 2" stroke="#633b2c" stroke-width="2"/>
  <path d="M39 37 36 44 41 44" fill="#c47a59"/>
  <path d="M25 43h5m19 0h5" stroke="#da8767" stroke-width="4"/>
  <circle cx="32" cy="38" r="1.8" fill="#172c36"/><circle cx="47" cy="38" r="1.8" fill="#172c36"/>
  ${beard?'<path d="M22 38Q40 59 58 38L55 54 40 64 25 54Z" fill="'+hair+'"/>':''}
  <path d="M35 48q5 4 10-1" stroke="#8b4232" fill="none" stroke-width="1.6"/>
  ${i===0||i===3?'<g fill="none" stroke="#473424" stroke-width="1.4"><circle cx="32" cy="39" r="6"/><circle cx="47" cy="39" r="6"/><path d="M38 39h3"/></g>':''}
  <path d="M17 33Q19 6 40 6Q61 6 63 33Q42 19 17 33" fill="${cloth}"/>
  <path d="M19 29Q40 21 61 29" fill="none" stroke="${beard?'#50382e':'#f5d695'}" stroke-width="7"/>
  <path d="M16 56Q35 69 62 56L59 65 33 74Z" fill="#e7a84b"/>
  <path d="M23 59 46 68" stroke="#a43825" stroke-width="2"/>
  </svg>`
 }
 function person(id){
  const t=towns[id]
  return '<div class="sig">'+portrait(id)+'<div><h3>'+t.person+'</h3><div class="note">'+t.trade+' · '+t.name+'</div></div></div>'
 }
 let returnMode,ceremony
 function toll(){
  if(!audio||muted)return
  for(const [hz,strength] of [[231,.066],[468,.046],[652,.032],[1027,.019],[1568,.009]]){
   const oscillator=audio.createOscillator(),volume=audio.createGain(),t=audio.currentTime
   oscillator.frequency.value=hz
   volume.gain.setValueAtTime(.00001,t);volume.gain.linearRampToValueAtTime(strength,t+.016)
   volume.gain.exponentialRampToValueAtTime(.00001,t+2.75)
   oscillator.connect(volume).connect(audio.destination);oscillator.start(t);oscillator.stop(t+2.8)
  }
 }
 function raiseLamp(){
  if(!renderer.isWebGLRenderer){dispatch();return}
  ceremony={clock:0,bells:0}
  box.hidden=true
 }
 function cameraShot(dt){
  if(!ceremony)return
  const t=towns[4],c=ceremony
  c.clock+=dt
  const elapsed=c.clock,rise=T.MathUtils.smoothstep(elapsed,0,1.85)
  if(c.bells<2&&elapsed>1.73+1.18*c.bells){c.bells++;toll()}
  t.lit.position.y=3.05+rise*1.41
  t.halo.material.opacity=.12+rise*.51
  t.halo.scale.setScalar(2+rise*2.6)
  t.bell.rotation.z=reduceMotion?0:.42*sin(5.32*(elapsed-1.21))*T.MathUtils.smoothstep(elapsed,1.21,1.6)*(1-T.MathUtils.smoothstep(elapsed,3.1,4.35))
  const base=t.lit.parent.getWorldPosition(new T.Vector3())
  camera.position.copy(base).add(new T.Vector3(2.85,reduceMotion?3:1.8+1.95*rise,8.25))
  camera.lookAt(base.x,base.y+4+.42*rise,base.z)
  if(elapsed>4.45){ceremony=null;dispatch()}
 }

 function show(title,body,actions){
  if(!dialog){
   returnMode=mode
   if(mode==='running')setMode('paused')
   valley.openMap(false);showAngles(false);dialog=true
   document.body.classList.add('inPost')
  }
  box.hidden=false;box.setAttribute('aria-label',title)
  box.innerHTML='<div id="postCard"><div class="band">Echo Lake · Winter Post <span>'+(step<5?'0'+(step+1)+' / 05':'Afterword')+'</span></div><div class="sheet"><h2>'+title+'</h2>'+body+'</div></div>'
  const sheet=box.querySelector('.sheet')
  if(step<5&&title!=='Echo Lake'){
   const stamps=document.createElement('div')
   stamps.className='stamps'
   stamps.innerHTML=Array.from({length:5},(_,i)=>'<b class="'+(i<step+Number(title.startsWith('Delivered'))?'done':'')+'"></b>').join('')
   sheet.querySelector('h2').after(stamps)
  }
  actions.forEach(([label,fn],i)=>{
   const b=document.createElement('button');b.textContent=label;b.onclick=fn
   if(!i)b.className='primary'
   sheet.append(b)
  })
  box.scrollTop=0
  sheet.querySelector('button')?.focus({preventScroll:true})
 }
 function close(){
  dialog=false;box.hidden=true;document.body.classList.remove('inPost')
  if(returnMode==='running')go.onclick()
 }
 const startRun=go.onclick
 function launchPost(){
  // A handoff starts with the dogs facing the open part of the next crossing.
  const from=towns[origin()],to=target()
  const a=Math.atan2(to.X-from.X,to.D-from.D)
  returnMode='ready';close()
  mode='done';startRun()
  x=from.X;s=from.D;streamTerrain(x,s)
  for(const f of trail){f.x=x+sin(a)*f.length;f.d=s+cos(a)*f.length;f.a=a}
  heading=viewYaw=a;lean=0;active=true
  $('#restart').textContent='Back to post'
  roam.textContent='Free roam'
  $('h1').textContent='The Fifth Light'
  messageOnTrail(to.name)
 }
 function intro(){
  if(step===5)return show('The winter post',person(0)+'<p>“You can stay for tea. But if you’re heading out, there’s a parcel on the bench.”</p><div class="note">Five lights lit · '+rounds+' extra deliveries</div>',
    [['Continue the errands',()=>dispatch(true)],['Replay The Fifth Light',()=>show('Start a new story?','<p>This will replace your completed route and errand count on this device.</p>',[['Keep progress',intro],['Start again',()=>{step=rounds=0;west=true;save();go.textContent='The Fifth Light →';hint.textContent='Carry the winter post across Echo Lake.';intro()}]])],['Back',close]])
  if(step)return dispatch(true)
  show('The Fifth Light',person(0)+
   '<p>“My husband used to steer the last ferry home by five lights. One in each village. The ferry’s gone now, and last night I counted just four.”</p>'+
   '<div class="note">Vera slips a tin of medicine under the blanket. Your first stop is Anya’s clinic on the island.</div>',
   [['Take the medicine →',launchPost],['See the five villages',()=>atlas(intro)],['Back',close]])
 }
 function dispatch(resume=false){
  const id=origin(),to=target(),from=towns[id]
  show(job()[1],person(id)+'<p>“'+job()[2]+'”</p><div class="note">'+from.name+' → '+to.name+' · '+Math.round(Math.hypot(from.X-to.X,from.D-to.D))+' m<br>Brake near '+to.name+' and tap the delivery button.</div>',
    [[(resume?'Resume from '+from.name:'Set out for '+to.name)+' →',launchPost],['See route map',()=>atlas(()=>dispatch(resume))],...(resume?[['Back',close]]:[])])
 }
 function handoff(){
  if(!atDoor())return
  const current=job(),id=current[0]
  const next=()=>{
   if(step===5)rounds++
   else step++
   save()
   if(step===4)return raiseLamp()
   if(step===5&&rounds===0)return finale()
   dispatch()
  }
  const choose=toWest=>{west=toWest;next()}
  const actions=step===0?[['Love letter first · '+towns[2].name,()=>choose(true)],['Signal lamp first · '+towns[3].name,()=>choose(false)]]:[[step===3?'Raise the fifth light →':step===4?'Light Vera’s window →':'Take the next parcel →',next]]
  show('Delivered · '+towns[id].name,person(id)+'<div class="note">Received · '+current[1]+'</div><p>“'+current[3]+'”</p>'+
   (step===0?'<div class="note">Anya hands you a sealed letter and a broken red lens. Whose door will you knock on first?</div>':''),actions)
  if(!muted)postSound(1)
 }
 function finale(){
  show('Five lights on the ice',person(0)+'<p>“'+(west?'Lev skated all the way to the clinic before supper. Anya made him take off his skates before he got down on one knee.':'Galina caught the last of the daylight. The red lamp was already burning when Lev crossed the ice to ask Anya again.')+'”</p><p>From the belfry, two notes roll across the lake. Vera sets the logbook page beside her lamp.</p><div class="note">Five deliveries complete. The winter post stays open.</div>',
   [['Carry village errands',()=>dispatch()],['Stay and explore',()=>{active=false;close();plainTitle()}]])
 }

 // North-up postal chart. Shorelines and islands use the same field as the sled.
 let relief
 function atlas(back){
  const t=target(),inRun=active&&!dialog&&mode==='running'
  const from=inRun?{X:x,D:s}:towns[origin()]
  show('Echo Lake', '<canvas width="600" height="568" aria-label="Postal chart of Echo Lake"></canvas><p class="note">Gold dots show the bearing to '+t.name+'. The red arrow marks your team. Choose your own path around the islands.</p>',[[inRun?'Back to the sled':'Back to the letter',back]])
  const c=box.querySelector('canvas').getContext('2d')
  c.scale(2,2)
  const scale=Math.min(.79,126/Math.max(1,abs(from.X-22)),114/Math.max(1,abs(from.D-133)))
  const pt=(X,D)=>[150+(X-22)*scale,142+(133-D)*scale]
  if(!relief||relief.scale!==scale){
   relief=document.createElement('canvas');relief.width=300;relief.height=284;relief.scale=scale
   const g=relief.getContext('2d')
   for(let j=0;j<284;j+=2)for(let i=0;i<300;i+=2){
    const X=22+(i-150)/scale,D=133+(142-j)/scale
    const edge=lakeMargin(X,D),h=landHeight(X,D,edge)
    g.fillStyle=edge<.9?'#437993':edge<1?'#6799ae':edge<1.08?'#e5e3c7':h>24?'#ebeddf':h>15?'#b2c2bc':h>7?'#95aeaa':'#b5cbb3'
    g.fillRect(i,j,2,2)
    if(edge>1.15&&terrainRandom(i,j,6)>.984){
     g.fillStyle='#567970';g.beginPath();g.moveTo(i,j-3);g.lineTo(i+2,j+2);g.lineTo(i-2,j+2);g.fill()
    }
   }
  }
  c.drawImage(relief,0,0)
  const [u,w]=pt(from.X,from.D)
  c.lineCap='round'
  if(inRun){
   c.strokeStyle='#f5f2db';c.lineWidth=1.6;c.beginPath()
   for(const [X,D] of valley.journal)c.lineTo(...pt(X,D))
   c.stroke()
  }
  c.setLineDash([2,5]);c.lineWidth=3;c.strokeStyle='#ffcb61'
  c.beginPath();c.moveTo(u,w);c.lineTo(...pt(t.X,t.D));c.stroke();c.setLineDash([])
  c.textAlign='center';c.font='bold 12px system-ui'
  c.fillStyle='#163a48';c.fillText('N ↑',21,21)
  for(const [i,q] of towns.entries()){
   const [px,py]=pt(q.X,q.D),bw=70
   const left=Math.max(3,Math.min(227,px-35)),top=py+(i===0?9:-30)
   c.fillStyle=q===t?'#a33f20':'#123447'
   c.beginPath();c.roundRect(left,top,bw,20,6);c.fill()
   c.beginPath();c.arc(px,py,7,0,7);c.fill()
   c.fillStyle='#fff2d1';c.fillText(q.name,left+35,top+14)
   c.fillStyle=q===t?'#ffcb57':'#f8ecd6';c.fillRect(px-3,py-3,6,6)
  }
  c.translate(u,w);c.rotate(inRun?heading:Math.atan2(t.X-from.X,t.D-from.D))
  c.beginPath();c.moveTo(0,-10);c.lineTo(7,8);c.lineTo(0,5);c.lineTo(-7,8);c.closePath()
  c.strokeStyle='#fff5e2';c.lineWidth=3;c.stroke();c.fillStyle='#c84224';c.fill()
 }
 function bag(){
  if(!active||mode!=='running'||dialog)return
  if(atDoor())return handoff()
  atlas(close)
 }
 hud.onclick=bag
 const normalMap=$('#mapToggle').onclick
 $('#mapToggle').onclick=()=>active?atlas(close):normalMap()
 function plainTitle(){
  $('h1').textContent=routeTitle
  $('#restart').textContent='Back to cabin'
  roam.textContent=step?'Winter post':'The Fifth Light'
 }
 function startFree(){
  active=false;plainTitle()
  if(mode!=='ready')mode='done'
  startRun()
 }
 go.onclick=()=>mode==='ready'?intro():startRun()
 roam.onclick=()=>mode==='ready'||active?startFree():intro()
 $('#restart').onclick=()=>active?launchPost():startFree()
 const keyboard=window.onkeydown
 window.onkeydown=e=>{
  if(dialog){
   if(e.code==='Escape'&&returnMode==='running'&&box.querySelector('canvas'))close()
   return
  }
  if(active&&mode==='running'&&!framing&&['KeyM','KeyE'].includes(e.code)){
   if(!e.repeat)bag()
   return
  }
  keyboard(e)
 }
 go.textContent=step===5?'Village errands →':step?'Continue post →':'The Fifth Light →'
 hint.innerHTML=step===5?'Five lights are burning. The post is open.':step?'Your next parcel is waiting in '+towns[origin()].name+'.':'Five villages. One lamp gone dark.<br>Carry the winter post across Echo Lake.'

 function update(dt){
  packet.visible=active&&!ceremony
  tin.visible=step===0
  lamp.visible=step===3
  letterPack.visible=step===4||step<3&&job()[0]===2
  parcel.visible=!lamp.visible&&!letterPack.visible&&!tin.visible
  const now=weatherTime.value
  for(const [id,t] of stationObjects.entries()){
   const range=distance(t)
   t.root.visible=range<162
   if(!t.root.visible)continue
   const fade=1-T.MathUtils.smoothstep(range,104,162)
   if(t.fade!==fade){for(const m of t.paints.values())m.opacity=fade;t.fade=fade}
   t.lit.visible=id!==4||step>=4
   if(id===4&&!ceremony)t.lit.position.y=4.46
   if(!ceremony||id!==4)t.halo.material.opacity=(.54+.07*sin(now*4+id))*fade
   const {root,arm,body}=t.actor
   root.visible=range<62
   root.rotation.y=Math.atan2(x-t.X-root.position.x,t.D-root.position.z-s)
   const wave=1-T.MathUtils.smoothstep(range,11,30)
   arm.rotation.z=2.97-wave*(2.37+.35*sin(now*4.3+id))
   body.rotation.z=.023*sin(now*1.71+id)
   t.smoke.forEach((m,i)=>{
    const u=(now*.157+i/5)%1
    m.position.set(1.31+u*u*(2.7+gust.value)+.23*u*sin(now+i),5.9+5.6*u,-1+.25*u*sin(now+u*3))
    m.scale.setScalar(.74+2.85*u);m.material.opacity=.32*fade*sin(PI*u)
   })
  }
  hud.hidden=!active||framing||mode!=='running'||dialog
  let nearby=towns.findIndex(t=>distance(t)<20)
  if(nearby>=0)region.textContent='Echo Lake · '+towns[nearby].name
  else if(active&&region.textContent.endsWith('Free roam'))region.textContent='Echo Lake · Winter post'
  if(!active)return
  const to=target(),d=distance(to),ready=atDoor()
  if(!hud.hidden){
   goal.textContent=ready?'Deliver to '+to.person:to.name+' · '+Math.ceil(d)+' m'
   line.textContent=ready?'Tap to hand over':d<19.5?'Hold Brake to deliver':job()[1]
   arrow.style.transform='rotate('+(Math.atan2(to.X-x,to.D-s)-heading)+'rad)'
   hud.classList.toggle('arrived',ready)
   hud.setAttribute('aria-label',ready?'Deliver to '+to.person:'Open postal chart for '+to.name)
   if(d<19.5)$('#cue').textContent=ready?'Tap the delivery above':'Hold Brake to stop'
   else if(d<32&&v>4)$('#cue').textContent='Approaching '+to.name+' · Brake'
   else if(time-treeStop>2&&time<4)$('#cue').textContent='Follow the arrow · Tap for map'
  }
 }
 return {update,cameraShot}
})()
requestAnimationFrame(frame)
