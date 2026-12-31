// The forecast, the clock and the road share a single timeline.
// One real minute is half an hour here. No elapsed wall time on load.
const winterKey='embers.homestead.1'
function freshWinter(){
 return {minutes:16*60+10,seed:Math.floor(Math.random()*1e6),where:'home',started:false,
  step:0,west:true,rounds:0,track:null,cleared:0,mail:-1,done:[],notes:[],read:[],energy:100,waxed:false}
}
const winter=freshWinter()
try{
 const saved=JSON.parse(localStorage.getItem(winterKey))
 if(saved?.started&&Number.isFinite(saved.minutes))Object.assign(winter,saved)
}catch{}
const postbag=[
 [2,'A light for the dock','Vera','Lev is keeping the dock open for the night crossing. Could you take him this box of lamp wicks?','There’s enough here to keep the landing lit till thaw. Watch for my signal on your way home.','The first boat lantern is burning again. You can see it from the schoolhouse.'],
 [3,'The blue mitten','Nina','I found a blue mitten in the mail cart. Galina stitched a little fox on the thumb. Please take it home to her.','I made those for my sister. She has been wearing two left mittens all week!','My sister found the other one inside her coat. I owe you a pair of mittens.'],
 [4,'Letters for the choir','Vera','Misha needs these hand-copied songs for the children. Keep them dry.','Just in time. The children have been making up the last verse.','We kept their verse. It’s about a team of six dogs crossing the lake.'],
 [1,'A parcel of seeds','Lev','For the windowsill at the clinic. Anya misses green things in winter.','I’ll put them on the warm shelf above the stove.','The first little leaves are out. The children check them every morning.']
]
function winterSave(){
 winter.started=true
 try{localStorage.setItem(winterKey,JSON.stringify(winter))}catch{if(!winter.warned){winter.warned=true;messageOnTrail('Storage unavailable · Session only')}}
}
function forecast(minutes,X=0,D=homeD){
 // A seeded chain of pressure fronts. Adjacent districts sample the same
 // front at slightly different times and open lake ice amplifies wind.
 const hash=k=>terrainRandom(k,winter.seed,37)
 const table=[
  [0,0,0,5],[.42,0,.07,10],[.36,.28,.05,12],[.68,.68,.13,23],
  [.97,1,.12,39],[.23,.05,.92,4],[.12,.13,0,7]]
 const t=(minutes-970-X*.049-D*.018)/144,slot=Math.floor(t)
 const index=k=>k>=0&&k<7?[6,0,2,3,4,1,5][k]:Math.floor(hash(k)*table.length)
 const a=table[index(slot)],b=table[index(slot+1)]
 const u=T.MathUtils.smoothstep(t-slot,.38,1)
 const [cloud,snow,fog,wind]=a.map((n,i)=>n+(b[i]-n)*u)
 const ice=1-T.MathUtils.smoothstep(lakeMargin(X,D),.86,1.16)
 const exposure=1+ice*.38+T.MathUtils.smoothstep(surfaceHeight(X,D),7,32)*.35
 const lights=(Math.floor((minutes+360)/1440)===0||hash(Math.floor((minutes+360)/1440)+420)>.55)?1:.04
 const temp=Math.round(-18+5*cos((minutes-840)*PI/720)+cloud*3-3*ice)
 const night=minutes%1440>1100||minutes%1440<450
 const label=fog>.5?'Freezing fog':snow>.84?'Blizzard':snow>.5?'Heavy snow':snow>.19?'Light snow':cloud>.3?'Overcast':night&&lights>.5?'Aurora':night?'Moonlight':'Clear'
 return {cloud,snow,fog,wind:Math.round(wind*exposure),temp,lights,label}
}
function buildYard({izba,block,panes,oldPaint,timbers,pineFinish}){
 const root=group(scene,0,surfaceHeight(0,homeD),-homeD)
 const wood=0x673727,cedar=0x9a5933,paint=0x1c5451,cream=0xffdeab,snow=0xe4ecfb
 const pole=new T.CylinderGeometry(.5,.5,1,12)
 const cabin={X:0,D:homeD,root:group(scene,0,0,-homeD),color:paint,smoke:[],glows:[]}
 // The gable faces south. Leave the centre of the yard open to Pinewood.
 izba(cabin,0,0,5.58,8.28,-.31)
 const exterior=cabin.root.children[0]
 const solid=group(root),lights=[],posts=[]
 function join(g){finishScenery(g);for(const m of g.children)if(m.material===enamelPaint)m.material=oldPaint}
 function sign(g,text,x,y,z,w,h){
  const map=texture(512,(c,n)=>{
   c.scale(2,2)
   c.fillStyle='#173633';c.fillRect(0,0,n,n)
   c.strokeStyle='#dbac69';c.lineWidth=6;c.strokeRect(6,10,244,236)
   c.scale(1,w/h);c.fillStyle='#ffecbf';c.textAlign='center';c.textBaseline='middle'
   c.font='bold 43px Georgia';c.fillText(text,128,128*h/w,220)
  })
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  map.anisotropy=8;g.add(m);m.position.set(x,y,z);return m
 }
 const bulb=new T.MeshBasicMaterial({color:0xffda81})
 function halo(g,x,y,z,size,color=0xff913d){
  const glow=new T.Sprite(new T.SpriteMaterial({map:soft,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  glow.position.set(x,y,z);glow.scale.setScalar(size);g.add(glow);lights.push(glow)
 }
 function lantern(g,x,y,z){
  part(g,wood,x,y+.16,z,.29,.07,.29)
  part(g,wood,x,y-.16,z,.25,.06,.25)
  part(g,cream,x,y,z,.175,.29,.175).material=bulb
  for(const q of [-1,1])part(g,wood,x+q*.095,y,z,.024,.32,.2)
  halo(g,x,y,z+.14,1.18)
 }
 for(const q of [-1,1]){
  halo(exterior,q*1.78,1.75,2.9,3)
  lantern(exterior,q,1.9,4.28)
 }
 sign(exterior,'FIREWEED',0,3.74,2.735,1.43,.44)
 // Carved posts carry a slack strand of small amber lights to the sheds.
 function garland(a,b,n){
  const c=new T.Vector3(...a),d=new T.Vector3(...b),pts=[]
  for(let j=0;j<=n;j++){
   const u=j/n,p=c.clone().lerp(d,u);p.y-=.62*sin(PI*u);pts.push(p)
   part(solid,cream,p.x,p.y-.058,p.z,.089,.138,.089,ball).material=bulb
   halo(root,p.x,p.y-.084,p.z,.58)
  }
  part(solid,0x3a2923,0,0,0,1,1,1,new T.TubeGeometry(new T.CatmullRomCurve3(pts),24,.016,5))
 }
 garland([-6.8,3.42,-2.9],[2.4,3.19,-4.42],14)
 for(const q of [-1,1]){
  const X=q*6.8,Z=-2.9
  part(solid,wood,X,1.71,Z,.17,3.6,.17,pole)
  part(solid,snow,X,3.55,Z,.29,.14,.29,ball)
  block(X,homeD-Z,1.27)
 }
 // Six individually painted, snow-capped dog houses and bowls.
 const beds=[]
 for(let i=0;i<6;i++){
  const a=-.25+i*.245,X=-7.28+3.75*(1-cos(a)),Z=3.6-8.8*sin(a)
  const g=group(root,X,0,Z);g.rotation.y=PI*.5-a*.66
  const tint=[paint,0x763a29,0x374d66,0x805236,0x823529,paint][i]
  for(let k=0;k<7;k++)part(g,k%2?wood:cedar,0,k*.14+.07,0,1.43,.147,1.37,pack)
  for(const q of [-1,1]){
   part(g,tint,q*.76,.49,0,.09,.98,1.53)
   part(g,tint,q*.45,1.18,0,1.09,.14,1.78).rotation.z=-q*.51
   part(g,snow,q*.45,1.28,0,1.15,.16,1.85,pack).rotation.z=-q*.51
   part(g,cream,q*.345,.35,.724,.065,.65,.074)
  }
  part(g,0x20181c,0,.37,.7,.67,.73,.061,pack)
  part(g,0x262123,0,.095,1.3,.38,.17,.38,pole)
  part(g,0x93a3ad,0,.18,1.3,.4,.044,.4,pole)
  part(g,0x483329,0,.212,1.3,.32,.038,.32,pole)
  sign(g,teamNames[i],0,.914,.835,1.08,.314)
  block(X,homeD-Z,1.73)
  beds.push({x:X+2.05*sin(g.rotation.y),z:Z+2.05*cos(g.rotation.y),yaw:g.rotation.y-PI})
  join(g)
 }
 // Open-front sled workshop, board walls, workbench and spare runners.
 const shop=group(root,7.9,0,1.8);shop.rotation.y=-1.1
 for(let j=-8;j<=8;j++)part(shop,j%2?wood:cedar,j*.26,1.32,-1.44,.25,2.83,.14)
 for(const q of [-1,1]){
  for(let k=0;k<9;k++)part(shop,wood,q*2.12,k*.284,0,.225,.293,3.24)
  part(shop,cedar,q*2.09,1.36,1.47,.212,2.72,.21)
  part(shop,paint,q*1.19,3.05,0,2.78,.19,3.96).rotation.z=-q*.46
  part(shop,snow,q*1.19,3.17,0,2.91,.168,4.04,pack).rotation.z=-q*.46
  lantern(shop,q*1.96,1.91,1.61)
  for(let j=0;j<7;j++)part(shop,cedar,q*1.94,j*.139,.45,.174,.174,1.36,pole).rotation.x=PI/2
  block(7.9+q*1.57*sin(.47),homeD-1.8-q*1.57*cos(.47),2.65)
 }
 part(shop,wood,0,.91,-.8,3.32,.15,.99)
 for(const q of [-1,1])part(shop,wood,q*1.44,.46,-.85,.18,.92,.65)
 // Pegboard, hatchet and slotted spanners above a pair of runners on trestles.
 part(shop,paint,-.36,1.8,-1.31,2.61,1.28,.09)
 part(shop,cedar,-.36,2.41,-1.24,2.72,.092,.24)
 for(let j=0;j<6;j++){
  const u=-1.41+j*.386,h=.81-.066*j
  part(shop,j<3?0xc37a3e:0xabb7b4,u,2.09-.48*h,-1.18,.059,h,.076).rotation.z=.11
  part(shop,0x56616a,u-.033,2.08,-1.15,j<2?.242:.134,j===0?.21:.098,.094)
 }
 for(let j=0;j<4;j++){
  part(shop,j%2?0x9c4133:paint,-1.27+j*.29,1.11,-.63,.228,.245,.228,pole)
  part(shop,cream,-1.27+j*.29,1.25,-.63,.238,.039,.238,pole)
 }
 lantern(shop,.84,1.18,-.59)
 for(const q of [-1,1]){
  part(shop,0xdea564,1.44+.16*q,1.15,.68,.114,2.36,.114,pack).rotation.z=-.21
  for(const side of [-1,1])part(shop,cedar,q*.84-.29,.36,.93+side*.27,.117,.79,.104).rotation.x=-side*.35
  part(shop,paint,q*.84-.29,.74,.93,.166,.118,.97)
  part(shop,0xe1ae72,-.36,.839,.93+q*.28,2.6,.082,.096,pack)
  part(shop,0x443022,-.36,.88,.93+q*.28,2.6,.017,.108)
  for(let j=0;j<9;j++){
   const a=(j+.5)*PI/18
   part(shop,0xdeb17b,.94+.329*sin(a),1.168-.329*cos(a),.93+q*.28,.078,.079,.093).rotation.z=a
  }
 }
 part(shop,0xf5bc56,-.88,.95,1.21,.248,.109,.141,pack)
 sign(shop,'WORKSHOP',0,2.74,1.6,2.08,.43);join(shop)

 // Red tin postbox, raised signal flag, envelope slot and a packed cap.
 const box=group(root,2.36,0,2.04);box.rotation.y=-.4
 part(box,wood,0,.66,0,.174,1.39,.173)
 part(box,0xa33820,0,1.45,0,.68,.67,.6,pack)
 part(box,snow,0,1.81,0,.78,.127,.68,pack)
 part(box,0x351c18,0,1.59,.31,.46,.068,.024)
 sign(box,'POST',0,1.337,.317,.48,.193)
 const flag=group(box,.36,1.46,0)
 part(flag,brass,0,.31,0,.04,.68,.04)
 part(flag,red,.129,.583,0,.246,.15,.035)
 block(2.36,homeD-2.04,1.42,true)
 join(box)
 // Hearth stones, split firewood, snow-covered seat and warm pool of light.
 const fire=group(root,-2.17,0,1.8),flames=[]
 for(let i=0;i<13;i++){
  const a=i*2*PI/13
  part(fire,0x504644,.59*cos(a),.113,.59*sin(a),.37,.27+.07*sin(a*3),.33,ball)
  const flame=part(fire,cream,.27*cos(a),.32,.27*sin(a),.169,.5,.203,cone)
  flame.material=new T.MeshBasicMaterial({color:i%2?0xff9a31:0xffdf7d})
  flame.userData.moving=true;flames.push(flame)
 }
 for(let j=0;j<5;j++)part(fire,wood,0,.146+.049*j,0,.13,1.03,.13,pole).rotation.set(PI/2,0,j*1.8)
 halo(fire,0,.48,0,2.63);block(-2.17,homeD-1.8,1.69,true);join(fire)
 const embers=new T.PointLight(0xff8b38,6,5,1.7);fire.add(embers);embers.position.y=.91
 // Stagger the gate rails to frame the departure trail.
 for(const side of [-1,1]){
  const edge=k=>[side*(2.48+.87*k),8.05-.31*k]
  for(let i=0;i<6;i++){
   const [X,Z]=edge(i)
   part(solid,wood,X,.55,Z,.16,1.17,.16,pole)
   part(solid,snow,X,1.13,Z,.261,.155,.273,ball)
   if(i===0)lantern(solid,X,1.36,Z)
   const [px,pz]=edge(i+1)
   for(const y of [.41,.88,.965])beam(solid,y>.9?snow:cedar,[X,y,Z],[px,y,pz],y>.9?.096:.121)
   block(X,homeD-Z,1.28,true)
  }
 }
 // Uneven drifts, clumps of willow and spruce saplings beside the gate.
 const shrubList=[]
 for(const q of [-1,1])for(let i=0;i<33;i++){
  const z=4.5+terrainRandom(i,q,421)*11
  const x=q*(3.6+terrainRandom(i,q,883)*5.8+Math.max(0,8-z)*1.03)
  const scale=.51+terrainRandom(i,q,32)*1.68
  part(solid,0xdde6f1,x,-.04,z,scale*1.58,.25+.29*scale,scale,ball)
  if(i%3===0)shrubList.push([x,z,.5+scale*.62])
 }
 for(const [i,[x,z,h]] of shrubList.entries()){
  if(i%2===0){
   const m=new T.Mesh(willow,enamelPaint)
   m.position.set(x,.55*h,z);m.scale.setScalar(h);m.rotation.y=i;solid.add(m)
  }
 }
 // Shelter belt around the clearing, keeping both trail entrances open.
 const stands=new Map()
 for(let i=-2;i<122;i++){
  const a=i*2.39996,r=13+(i*7.73)%21,X=i<0?(i===-1?-3.9:4.15):sin(a)*r,Z=i<0?-29-i*3:cos(a)*r
  if(abs(X)<(Z<0?3.8:Math.max(4.3,12-Z*.25)))continue
  const h=i<0?18+i*1.52:6.2+(i*4.31)%10,w=h*(i<0?.736:.51+.16*cos(17*i)),kind=abs(i)%3
  const m=new T.Matrix4().makeRotationY(i*1.61).scale(new T.Vector3(w,h,w)).setPosition(X,worldSurface(X,homeD-Z)-root.position.y+h*.48,Z)
  for(const geom of [kind===2?pineTrunk:woodCores[kind],forestCrowns[kind]]){
   if(!stands.has(geom))stands.set(geom,[])
   stands.get(geom).push(m.clone())
  }
  block(X,homeD-Z,1.43)
 }
 for(const [i,[x,z,h]] of shrubList.entries()){
  if(i%2!==0){
   const m=new T.Matrix4().makeRotationY(i).scale(new T.Vector3(h*.87,h,h*.87)).setPosition(x,h*.47,z)
   for(const geom of [woodCores[0],forestCrowns[0]])stands.get(geom).push(m.clone())
  }
 }
 // These materials use world-space instance offsets in the fog shader.
 for(const [geometry,list] of stands){
  const m=new T.InstancedMesh(geometry,geometry.attributes.uv&&forestCrowns.includes(geometry)?branchPaint:corePaint,list.length)
  list.forEach((matrix,i)=>m.setMatrixAt(i,matrix.setPosition(matrix.elements[12],matrix.elements[13]+root.position.y,matrix.elements[14]-homeD)))
  m.castShadow=m.receiveShadow=true;scene.add(m);posts.push(m)
 }
 join(solid)
 // A furnished room on the same site. The open fourth wall is behind
 // the lens. The window looks into the live yard through the timber frame.
 const inside=group(root,-.4,0,.3),room=group(inside)
 const boards=0x75442c,iron=0x2b292a
 for(let i=-13;i<=13;i++){
  part(room,i%2?boards:0x875335,i*.28,.012,0,.273,.11,6.6)
  part(room,boards,i*.28,3.48,0,.272,.12,6.6)
 }
 for(let j=0;j<15;j++){
  const y=j*.24+.135
  for(const q of [-1,1]){
   const log=part(room,wood,q*3.51,y,0,6.76,.265,.265,timbers[j%6])
   log.rotation.y=PI/2;log.material=pineFinish[j%4]
   const opening=j>=4&&j<=10
   part(room,wood,q*(opening?2.29:1.74),y,-3,opening?2.49:3.58,.265,.265,timbers[j%6]).material=pineFinish[j%4]
  }
 }
 for(const q of [-1,1]){
  part(room,cream,q*1.05,1.81,-2.82,.117,1.9,.2)
  part(room,cedar,0,1.81+q*.84,-2.78,2.4,.136,.36)
  part(room,0x733220,q*1.22,1.85,-2.66,.32,2.01,.154,pack)
  for(let i=0;i<6;i++)part(room,i%2?0x873a27:0x702712,q*(1.06+i*.061),1.85,-2.56,.064,2.01,.078)
 }
 part(room,cream,0,1.81,-2.8,.047,1.73,.052)
 part(room,cream,0,1.92,-2.8,2.12,.056,.052)
 for(let i=0;i<5;i++)part(room,wood,-2.8+i*1.4,3.34,0,.18,.28,6.69)
 // Stove, stovepipe, kettle, split logs and hearth.
 part(room,iron,-1.95,.66,-1.68,1.06,1.18,.91,pack)
 part(room,iron,-2.01,2.16,-1.91,.252,2.42,.252,pole)
 part(room,brass,-1.95,.676,-1.208,.85,.696,.043,pack)
 part(room,iron,-1.95,.676,-1.167,.795,.627,.048,pack)
 const hot=new T.MeshBasicMaterial({color:0xff8b35})
 part(room,cream,-1.95,.68,-1.13,.69,.46,.05,pack).material=hot
 for(let j=0;j<6;j++)part(room,iron,-2.25+.12*j,.68,-1.08,.028,.498,.04)
 for(let j=0;j<13;j++){
  const m=part(room,0xb57747,-2.81+(j%3)*.211,.19+.193*Math.floor(j/3),-.99,.196,.83,.196,pole)
  m.rotation.x=PI*.5
 }
 part(room,0x435557,-1.75,1.41,-1.49,.458,.37,.428,ball)
 part(room,iron,-1.75,1.59,-1.49,.289,.067,.285,pole)
 part(room,brass,-1.75,1.65,-1.49,.08,.08,.08,ball)
 part(room,iron,-1.75,1.55,-1.49,1,1,1,new T.TorusGeometry(.207,.016,6,24))
 // Patchwork blanket and pillows on a built-in pine bunk.
 part(room,cedar,2.19,.338,-.8,1.55,.5,2.95,pack)
 part(room,cream,2.19,.645,-.8,1.56,.23,2.94,pack)
 part(room,cream,2.19,.827,-1.81,1.24,.22,.634,pack)
 part(room,0x9e3828,2.19,.737,-.37,1.62,.214,2.073,pack)
 for(let i=0;i<4;i++)part(room,i%2?0xcc8653:0xffdb9d,2.2,.85,.345+i*.069,1.59,.012,.026)
 // Writing desk, radio and letters under the window.
 part(room,cedar,0,.852,-2.157,2.16,.141,1.08,pack)
 for(const q of [-1,1])for(const z of [-2.55,-1.77])part(room,wood,.923*q,.462,z,.114,.82,.13)
 part(room,0x593021,-.603,1.18,-2.23,.741,.49,.373,pack)
 part(room,0x242321,-.603,1.18,-2.032,.649,.369,.06)
 for(let i=0;i<7;i++)part(room,cedar,-.873+i*.046,1.18,-1.993,.017,.279,.03)
 part(room,cream,-.434,1.26,-1.992,.229,.08,.02).material=bulb
 for(const u of [-.499,-.361])part(room,brass,u,1.119,-1.979,.079,.079,.036,ball)
 for(let j=0;j<4;j++)part(room,cream,.21+.056*j,.935+.013*j,-1.95,.53,.014,.371).rotation.y=j*.16
 lantern(room,.737,1.16,-2.27)
 part(room,paint,0,.094,.18,2.55,.041,2.49)
 for(let i=0;i<15;i++)part(room,i%3?0xd4905c:0x953e25,0,.12,1.32-i*.16,2.51,.011,.067)
 // Linen pennants, stamped envelopes and a shelf of the courier’s journals.
 for(const q of [-1,1]){
  part(room,wood,q*1.89,2.02,-2.65,.774,.071,.34)
  for(let i=0;i<6;i++)part(room,[paint,0x713129,0x9f6736,0x314a65][i%4],q*(1.64+i*.089),2.18,-2.61,.082,.3+.09*cos(i),.194)
 }
 for(let i=0;i<9;i++)part(room,0xa63427,.013*i+.139,1.006,-1.923,.088,.014,.078,ball)
 for(const q of [-1,1]){
  part(room,cedar,q*.89,1.002,-2.298,.21,.166,.202,pole)
  for(let i=0;i<7;i++)part(room,paint,q*.89+i*.009-.03,1.14,-2.298,.014,.275,.013).rotation.z=.36*sin(i*3)
 }
 const wreath=group(room,0,2.931,-2.682)
 for(let j=0;j<24;j++){
  const a=j*PI/12
  part(wreath,j%2?0x264738:0x315f48,.274*sin(a),.274*cos(a),0,.127,.172,.12,ball).rotation.z=-a+.46
  if(j%3===0)part(wreath,0xc63c21,.276*sin(a),.277*cos(a),.064,.06,.064,.069,ball)
 }
 join(wreath);join(room)
 const stove=new T.PointLight(0xff893c,10,7,1.56)
 stove.position.set(-1.53,1.2,-.44);inside.add(stove)
 const deskLight=new T.PointLight(0xffb05a,3,5,1.6)
 deskLight.position.set(.66,1.66,-1.52);inside.add(deskLight)
 inside.visible=false
 const biscuit=part(root,0xb66826,0,0,0,.11,.057,.084,ball)
 biscuit.visible=false
 return {beds,root,flag,inside,biscuit,update(t,indoors){
  const near=Math.hypot(x,s-homeD)<167
  root.visible=near;solid.visible=shop.visible=fire.visible=box.visible=!indoors
  cabin.root.visible=near&&!indoors
  inside.visible=indoors
  for(const mesh of posts)mesh.visible=near
  if(!near)return
  embers.intensity=4+1.4*sin(t*7)+.53*cos(t*21)
  hot.color.setRGB(1,.205+.074*cos(t*6),.033)
  stove.intensity=8.5+1.2*sin(t*4.61)+.69*cos(t*11)
  flames.forEach((m,i)=>{m.scale.y=.46+.21*sin(7*t+i)+.16*cos(9*t+4*i);m.position.y=.16+.5*m.scale.y;m.rotation.z=.16*sin(t*6+i)})
  lights.forEach((m,j)=>m.material.opacity=(.33+.44*polar.value+.04*cos(t*3+j)))
  cabin.smoke.forEach((m,i)=>{
   const u=(t*.12+i/5)%1;m.position.set(1.31+u*u*(1.4+gust.value),5.82+u*4,-1+.35*sin(6*u+t))
   m.scale.setScalar(.64+u*3.49);m.material.opacity=.53*sin(PI*u)
  })
 }}
}
function makeHome(post){
 const yard=post.build()
 const css=document.createElement('style')
 css.textContent=`
 .atHome header,.atHome section,.atHome #camera,.atHome #dogName,.atHome #cue,.atHome #forkGuide,.atHome #runSettings,.atHome #photo,.atHome #pan{display:none!important}
 #hearth{position:fixed;inset:0;z-index:8;pointer-events:none;background:linear-gradient(#091a30aa,transparent 24%,transparent 67%,#081b32cc);font:500 14px system-ui}
 #hearth button,#winterClock{border:1px solid #ffda974d;background:#112538eb;border-radius:14px;font:650 14px system-ui;color:#fff4d9;padding:11px 15px;min-height:43px}
 #hearth button:active{transform:scale(.97)}
 #hearth .gold{background:linear-gradient(#ffe8b3,#ffca79);color:#202e3e;border-color:#fff2c4}
 #homeHead{display:flex;align-items:center;justify-content:space-between;gap:7px;padding: max(16px,env(safe-area-inset-top)) 4vw 0;text-shadow:0 2px 9px #071829}
 #homeHead strong{font:italic bold clamp(23px,6.4vw,36px) Georgia;display:block;letter-spacing:-.7px}
 #hearth small{font:750 10px system-ui;letter-spacing:1.8px;color:#ffda9c;text-transform:uppercase}
 #hearth #homeWeather{text-align:left;padding:7px 12px;font-size:12px;line-height:1.5}
 #hearth #homeExit{border-radius:50%;width:43px;height:43px;padding:0;font-size:22px}
 #hearth #homeNav{position:absolute;bottom:max(16px,env(safe-area-inset-bottom));width:min(94vw,510px);left:50%;transform:translateX(-50%);display:flex;gap:7px;flex-wrap:wrap;justify-content:center}
 #homeNav button{flex:1 1 auto;white-space:nowrap}
 #homeNav .caption{width:100%;text-align:center;text-shadow:0 2px 5px #000;font-size:15px;margin-bottom:5px}
 #homePanel{position:absolute;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(92vw,420px);max-height:77svh;overflow:auto;pointer-events:auto;touch-action:pan-y;padding:19px;border:1px solid #ffe6b766;border-radius:21px;background:linear-gradient(145deg,#203849fa,#102136fa);box-shadow:0 14px 42px #07152966}
 #homePanel *{touch-action:pan-y}
 #homePanel h2{margin:4px 0 10px;color:#fff3d4;font:italic bold 27px Georgia}
 #homePanel p{line-height:1.5;margin:8px 0 14px;color:#e7eef2}
 #homePanel .letter{background:#fae7be;color:#493620;padding:16px 17px;border-radius:6px;font:17px/1.45 Georgia}
 #homePanel button{margin-top:7px;display:block;width:100%;text-align:left;background:#0e21348a}
 #homePanel button:last-child{text-align:center;background:transparent;border-color:transparent}
 #homePanel .row{display:grid;grid-template-columns:55px 1fr auto;gap:7px;padding:10px 0;border-bottom:1px solid #ffebc526;font-size:13px}
 #homePanel .row b{color:#ffd799}
 #hearth .pin{position:absolute;padding:7px 11px;font-size:12px;min-height:35px;border-radius:30px;transform:translate(-50%,-100%);white-space:nowrap;border-color:#f4d8998c;box-shadow:0 3px 10px #0c213975}
 #hearth .pin:active{transform:translate(-50%,-100%)}
 .pin:after{content:"";width:6px;height:6px;background:#ffdb96;position:absolute;bottom:-10px;left:50%;border-radius:50%;box-shadow:0 0 6px #ffae40}
 #hearth .pin.below{transform:translate(-50%,-38%)}
 .pin.below:after{bottom:auto;top:-10px}
 #winterClock{position:fixed;z-index:3;top:185px;right:4%;padding:6px 10px;font-size:12px;min-height:38px}
 body:not(.running) #winterClock,.inPost #winterClock{display:none}
 #winterClock b{display:block;color:#ffd493;font-size:10px}
 #hearth.sleeping{background:#081a35a1}
 #homeHead>div{flex:1}
 .campaign #preferences #daylight,.campaign #preferences small{display:none!important}
 @media(max-height:520px){
 #hearth #homePanel{bottom:8px;max-height:calc(100svh - 16px);width:min(51vw,390px);left:auto;right:10px;transform:none}
 #hearth #homeNav{bottom:8px;width:min(93vw,620px)}
 #homeHead{padding-top:7px}#winterClock{top:164px;right:3%}
 #hearth .pin{font-size:11px;padding:6px 9px}
 }
 `
 document.head.append(css)
 const ui=document.createElement('div')
 ui.id='hearth';ui.hidden=true
 ui.innerHTML='<div id="homeHead"><div><small id="homeDate"></small><strong id="homeName"></strong></div><button id="homeWeather"></button><button id="homeExit" aria-label="Save and exit">×</button></div><div id="homePins"></div><div id="homeNav"></div><div id="homePanel" hidden></div>'
 document.body.append(ui)
 const nav=$('#homeNav'),panel=$('#homePanel'),pins=$('#homePins'),clock=document.createElement('button')
 clock.id='winterClock';clock.hidden=true;document.body.append(clock)
 const arrive=document.createElement('button')
 arrive.id='arriveHome';arrive.textContent='Come home';arrive.hidden=true
 arrive.style.cssText='position:fixed;bottom:26%;left:50%;transform:translateX(-50%);padding:12px 20px;background:#ffdc95;color:#112336;border-radius:16px;font:bold 16px Georgia;z-index:4'
 document.body.append(arrive)
 arrive.onclick=()=>post.travelHome()
 const equipment=[]
 for(const d of dogs){
  d.body.traverse(m=>{if(m.userData.strap||m.material===webbing)equipment.push(m)})
  equipment.push(d.tug)
 }
 let place='yard',selected=0,action='',started=0,skip=null,saveIn=0,weatherKey='',current=forecast(winter.minutes)
 let cameraInit=false,roadPanel=false,locked=false,viewTime=0
 const live=()=>mode==='home'||post.active()
 const atHome=()=>mode==='home'
 const fmt=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(Math.floor(m)%60).padStart(2,'0')
 const date=()=>new Date(Date.UTC(2027,0,14+Math.floor(winter.minutes/1440))).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})
 const rest=()=>winter.energy>68?'Well rested':winter.energy>32?'Getting tired':'Needs rest'
 const unread=()=>winter.notes.filter(n=>n.at<=winter.minutes&&!winter.read.includes(n.index))
 const available=()=>postbag.map((_,i)=>i).filter(i=>!winter.done.includes(i)).slice(0,2)
 const tripMinutes=i=>Math.ceil((winterWays.find(w=>w.i===0&&w.j===i)?.metres||1000)/21)
 function button(parent,label,fn,gold=false){
  const b=document.createElement('button');b.textContent=label
  b.onclick=e=>{e.stopPropagation();if(!skip)fn()}
  if(gold)b.className='gold'
  parent.append(b);return b
 }
 function caption(str){const el=document.createElement('div');el.className='caption';el.textContent=str;nav.append(el)}
 function sheet(title,body,options,backFn=back){
  panel.hidden=false;nav.hidden=pins.hidden=true
  panel.innerHTML='<small>Fireweed · '+date()+'</small><h2>'+title+'</h2>'+body
  options.forEach(([label,fn],i)=>button(panel,label,fn,i===0))
  button(panel,'Back',backFn);panel.scrollTop=0
 }
 function hidePanel(){
  panel.hidden=true
  if(roadPanel){
   roadPanel=false;ui.hidden=true;$('#homeHead').hidden=false
   if(mode==='paused')go.onclick()
   return
  }
  nav.hidden=false;pins.hidden=place!=='yard'
 }
 function back(){
  if(skip)return
  if(!panel.hidden){hidePanel();return}
  if(place==='yard')post.title()
  else showPlace('yard')
 }
 function forecastSheet(){
  let body='<p>'+date()+' · '+fmt(winter.minutes)+' · '+current.label+'</p>'
  for(const h of [0,2,4,6,9,12]){
   const m=winter.minutes+h*60,f=forecast(m,x,s)
   body+='<div class="row"><b>'+fmt(m)+'</b><span>'+f.label+'</span><span>'+f.temp+'° · '+f.wind+' km/h</span></div>'
  }
  sheet('Valley forecast',body+'<p>Sunrise 08:45 · Sunset 17:00<br>Team · '+rest()+'</p>',atHome()?[['Sleep or wait',sleepMenu]]:[['Return home · '+Math.round(Math.hypot(x,s-homeD)/22)+' min',()=>{roadPanel=false;post.travelHome()}]])
 }
 function sleepMenu(){
  const now=winter.minutes
  function until(minute){return (minute-now%1440+1440)%1440||1440}
  const options=[['By the fire · 30 min',30],['Rest · 2 hours',120],['Sleep until dawn · 08:45',until(525)],['Wait for night · 21:00',until(1260)]]
  if(current.snow>.5){
   let n=15;while(n<1440&&forecast(now+n).snow>.25)n+=15
   if(n<1440)options.unshift(['Wait for lighter snow · '+fmt(now+n),n])
  }
  sheet('By the fire','<p>The team is '+rest().toLowerCase()+'. The dogs rest while you sleep. Mail arrives at 07:00.</p><label>Wake at <input id="wake" type="time" value="12:00" style="border:0;border-radius:6px;padding:6px"></label>',
   [...options.map(([name,n])=>[name,()=>sleep(n)]),['Wait until selected time',()=>{const val=$('#wake').value;if(val){const [h,m]=val.split(':').map(Number);sleep(until(h*60+m))}}]])
 }
 function sleep(amount){
  hidePanel();showPlace('yard')
  skip={from:winter.minutes,amount,elapsed:0,duration:reduceMotion?.15:3.5}
  ui.classList.add('sleeping');pins.hidden=true;nav.replaceChildren();caption('The team is resting…')
 }
 function readLetter(index){
  const story=index===-1
  const item=story?post.story():postbag[index],destination=settlements[item[0]]
  const origin=story?post.origin():0
  const sender=story?settlements[origin].person:item[2]
  const text=story?item[2]:item[3]
  const mins=origin?Math.round(Math.hypot(settlements[origin].X-destination.X,settlements[origin].D-destination.D)/22):tripMinutes(item[0])
  const arrival=forecast(winter.minutes+mins,destination.X,destination.D)
  sheet(item[1],'<div class="letter">'+text+'<br><br>— '+sender+'</div><p>'+destination.person+' · '+destination.name+'<br>About '+mins+' min in the valley · '+arrival.label+' on arrival</p>',
   [[post.hasTrip()?'Resume delivery':origin?'Continue from '+settlements[origin].name:'Harness team & depart',()=>post.depart(index)]],mailbox)
 }
 function mailbox(){
  const jobs=post.hasTrip()?[winter.mail]:[-1,...available()]
  const notes=winter.notes.filter(n=>n.at<=winter.minutes)
  const choices=jobs.map(i=>[(i<0?'The Fifth Light · ':'')+(i<0?post.story():postbag[i])[1]+' →',()=>readLetter(i)])
  for(const {index} of notes){
   const msg=postbag[index],person=settlements[msg[0]].person
   choices.push([(winter.read.includes(index)?'':'New · ')+'A note from '+person,()=>{
    if(!winter.read.includes(index))winter.read.push(index)
    winterSave()
    sheet('From '+person,'<div class="letter">'+msg[5]+'<br><br>— '+person+'</div>',[],mailbox)
   }])
  }
  sheet('Mailbox','<p>'+(post.hasTrip()?'Your current delivery is packed and waiting.':'Choose one delivery for your next run.')+'</p>',choices)
 }
 function interact(kind){
  action=kind;started=weatherTime.value
  nav.querySelector('.caption').textContent=teamNames[selected]+' · '+({pet:'Leans in for a scratch',play:'Ready to play!',treat:'A little salmon treat'})[kind]
 }
 function showPlace(type){
  // Cut between composed scenes so the lens never passes through walls.
  if(place!==type||type==='kennel'){
   cameraInit=false
   if(!reduceMotion)viewport.animate([{opacity:.36},{opacity:1}],{duration:320,easing:'ease-out'})
  }
  place=type;viewTime=0;action='';hidePanel();nav.replaceChildren();pins.replaceChildren()
  $('#homeName').textContent=({yard:'Home',kennel:'The kennel',cabin:'The cabin',shop:'Workshop'})[place]
  if(type==='yard'){
   weatherKey=''
   const spots=[['Cabin',3.1,5.85,-6.7,()=>showPlace('cabin')],['Kennel',-5.78,2.13,-.18,()=>showPlace('kennel')],['Workshop',7.4,3.76,2.58,()=>showPlace('shop')],['Mailbox',2.36,.08,3.62,mailbox]]
   for(const [label,X,Y,Z,fn] of spots){
    const tag=button(pins,label,fn);tag.className='pin'
    if(label==='Mailbox')tag.classList.add('below')
    tag.point=new T.Vector3(X,Y+yard.root.position.y,Z-homeD)
   }
   button(nav,'Choose delivery',mailbox,true)
   button(nav,'Rest',sleepMenu)
   button(nav,'Free roam',()=>post.startFree())
  }else if(type==='kennel'){
   caption(teamNames[selected]+' · '+(selected+1)+' / 6')
   button(nav,'‹',()=>cycle(-1)).ariaLabel='Previous dog'
   button(nav,'Pet',()=>interact('pet'),true)
   button(nav,'Play',()=>interact('play'))
   button(nav,'Treat',()=>interact('treat'))
   button(nav,'›',()=>cycle(1)).ariaLabel='Next dog'
   button(nav,'Yard',back)
  }else if(type==='cabin'){
   button(nav,'Sleep',sleepMenu,true);button(nav,'Radio',forecastSheet)
   button(nav,'Desk',mailbox);button(nav,'Yard',back)
  }else{
   caption(winter.waxed?'Runners waxed · '+rest():'Team · '+rest())
   button(nav,'Prepare sled',()=>{
    const options=[['Choose delivery',mailbox],['Check forecast',forecastSheet]]
    if(!winter.waxed)options.unshift(['Wax runners · 10 min',()=>{
     winter.waxed=true;winter.minutes+=10;winter.energy=Math.min(100,winter.energy+4)
     winterSave();showPlace('shop')
    }])
    sheet('Ready for the trail','<p>Six dogs · '+rest()+'</p><p>'+(winter.waxed?'Fresh wax on both runners.':'Warm the wax by the stove and rub it into the runners.')+' The sled glides farther between pushes until your next delivery.</p>',options)
   },true)
   button(nav,'Yard',back)
  }
 }
 // Project scene targets onto the canvas. The labelled buttons are always
 // available too, including when two props overlap on a narrow phone.
 viewport.addEventListener('pointerup',e=>{
  if(!atHome()||!panel.hidden||skip||!cameraInit)return
  let nearest=1,hit
  function target(x,y,z,rx,ry,fn){
   const p=new T.Vector3(x,y,z).add(yard.root.position).project(camera)
   if(Math.abs(p.z)>1)return
   const px=(p.x+1)*innerWidth/2,py=(1-p.y)*innerHeight/2
   const d=Math.hypot((px-e.clientX)/Math.max(23,rx*innerHeight),(py-e.clientY)/Math.max(23,ry*innerHeight))
   if(d<nearest){nearest=d;hit=fn}
  }
  if(place==='yard'){
   target(4.4,2.4,-8,.118,.096,()=>showPlace('cabin'))
   target(7.1,1.45,1.8,.085,.07,()=>showPlace('shop'))
   target(2.36,.95,2.04,.043,.05,mailbox)
   target(-2.17,.38,1.8,.04,.04,sleepMenu)
   target(0,.55,0,.04,.06,mailbox)
   yard.beds.forEach(({x,z},i)=>target(x,.54,z,.058,.036,()=>{selected=i;showPlace('kennel')}))
  }else if(place==='cabin'){
   target(-1.12,1.2,-2,.059,.07,forecastSheet)
   target(.05,1,-2,.068,.083,mailbox)
   target(1.8,.65,-1,.16,.13,sleepMenu)
   target(-2.35,.86,-1.38,.111,.124,sleepMenu)
  }else if(place==='kennel'){
   const {x,z}=yard.beds[selected]
   target(x,.77,z,.28,.31,()=>interact('pet'))
  }else target(7.9,1.32,1.8,.26,.26,()=>nav.querySelector('button').click())
  hit?.()
 })
 function cycle(step){selected=(selected+step+6)%6;showPlace('kennel')}
 $('#homeWeather').onclick=()=>{if(!skip)forecastSheet()}
 $('#homeExit').onclick=()=>{if(!skip)post.title()}
 clock.onclick=()=>{
  if(!post.active()||mode!=='running')return
  roadPanel=true;setMode('paused');ui.hidden=false;$('#homeHead').hidden=true;forecastSheet()
 }
 function equip(home){
  webbing.visible=!home
  for(const o of equipment)o.visible=!home
  for(const r of ropes)if(r)r.mesh.visible=!home
 }
 function enter(){
  cameraInit=false;skip=null;roadPanel=false
  document.body.classList.add('atHome');ui.hidden=false;$('#homeHead').hidden=false
  equip(true);showPlace('yard')
 }
 function leave(){
  if(atHome())winterSave()
  document.body.classList.remove('atHome');ui.hidden=true;panel.hidden=true
  roadPanel=false;equip(false);yard.biscuit.visible=false
 }
 function placeDog(root,i){
  const bed=yard.beds[i]
  root.position.set(bed.x,0,bed.z-homeD)
  return -bed.yaw
 }
 function greet(dog,i){
  const t=weatherTime.value-started
  if(i!==selected||place!=='kennel')return
  const {head,tail,body}=dog
  head.rotation.y*=.24
  if(!action||t>2.5){
   if(action){action='';nav.querySelector('.caption').textContent=teamNames[i]+' · '+(i+1)+' / 6'}
   return
  }
  const beat=sin(PI*t/2.5)
  tail.rotation.y+=beat*.92*sin((10+i*.7)*t)
  if(action==='pet'){
   head.rotation.z+=.39*beat;head.rotation.x+=.29*beat
   dog.eyes.x+=(1-dog.eyes.x)*.89*beat;dog.ears[0].rotation.x-=.49*beat
  }else if(action==='play'){
   const bow=beat*(.6+.4*cos(8*t))
   body.rotation.x-=.31*bow;body.position.y-=.085*bow;tail.rotation.x-=.55*beat
   dog.jaw.rotation.x-=.23*beat;dog.tongue.scale.z+=.52*beat
  }else{
   head.rotation.x+=.31*beat;dog.jaw.rotation.x-=beat*(.14+.13*sin(t*19))
   if(t<1.18){
    yard.biscuit.visible=true
    const pt=head.localToWorld(new T.Vector3(0,-.13,-.43-.27*(1-t/1.18)))
    yard.biscuit.position.copy(yard.root.worldToLocal(pt))
   }
  }
 }

 const eye=new T.Vector3(),aim=new T.Vector3(),focus=new T.Vector3()
 function cameraTick(dt){
  if(!atHome())return
  viewTime+=dt
  const narrow=camera.aspect<.95
  let angle=narrow?64:51
  if(place==='kennel'){
   const {x,z,yaw}=yard.beds[selected]
   const r=narrow?2.32:2.61
   eye.set(x-r*sin(yaw+.33),.91,z-r*cos(yaw+.33))
   aim.set(x+.129,.664,z+.09);angle=narrow?54:40
  }else if(place==='cabin'){
   eye.set(-.4,1.72,narrow?3.48:2.86);aim.set(-.4,1.38,-2.6);angle=narrow?91:56
  }else if(place==='shop'){
   eye.set(narrow?-.15:1.7,1.98,5.61);aim.set(7.65,1.39,1.83);angle=narrow?68:46
  }else{
   const distance=Math.max(13.8,7.39/(Math.tan(angle*PI/360)*camera.aspect))
   eye.set(-.85+(reduceMotion?0:.36*sin(weatherTime.value*.12)),7.1+(distance-13)*.29,distance)
   aim.set(0,1.45,-1.32)
  }
  const k=!cameraInit||reduceMotion?1:1-Math.exp(-dt*6.7)
  eye.add(yard.root.position);aim.add(yard.root.position)
  if(!cameraInit){camera.position.copy(eye);focus.copy(aim)}
  homeEye.lerp(eye,k);if(!cameraInit)homeEye.copy(eye)
  focus.lerp(aim,k);camera.position.copy(homeEye);camera.lookAt(focus)
  homeFov+=(angle-homeFov)*k
  camera.fov=homeFov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
  cameraInit=true;sightLine.value.w=0
  for(const b of pins.children){
   const q=b.point.clone().project(camera)
   b.style.left=clamp(innerWidth*(.5+.5*q.x),52,innerWidth-52)+'px'
   b.style.top=clamp(innerHeight*(.5-.5*q.y),108,innerHeight-87)+'px'
  }
 }
 const homeEye=new T.Vector3()
 let homeFov=62
 function tick(dt){
  yard.biscuit.visible=false
  const home=atHome()
  if(!live())return
  if(document.hidden)dt=0
  if(skip){
   skip.elapsed+=dt
   const f=T.MathUtils.smoothstep(skip.elapsed,0,skip.duration)
   winter.minutes=skip.from+f*skip.amount
   if(f>=1){
    winter.energy=Math.min(100,winter.energy+skip.amount*.42)
    skip=null;ui.classList.remove('sleeping');showPlace('yard');winterSave()
   }
  }else if((home&&panel.hidden)||mode==='running'){
   winter.minutes+=dt*.5
   winter.energy=clamp(winter.energy+dt*(home?.19:v<.1?.06:-.078*v/13),0,100)
   saveIn+=dt
   if(saveIn>10){if(home)winterSave();saveIn=0}
  }
  current=forecast(winter.minutes,x,s)
  if(home){
   const key=date()+fmt(winter.minutes)+current.label+current.temp+unread().length
   if(weatherKey!==key){
    weatherKey=key;$('#homeDate').textContent='Fireweed · '+date()
    $('#homeWeather').innerHTML=fmt(winter.minutes)+' · '+current.temp+'°<br>'+current.label
    if(pins.lastElementChild)pins.lastElementChild.textContent='Mailbox'+(unread().length?' •':'')
   }
  }
 }
 let wasHome=false
 function render(){
  const home=atHome(),indoor=home&&place==='cabin'
  yard.update(weatherTime.value,indoor)
  yard.flag.rotation.z=unread().length||!post.hasTrip()&&available().length?0:-1.45
  if(home!==wasHome){equip(home);wasHome=home}
  if(home){for(const cord of ropes)if(cord)cord.mesh.visible=false}
  sled.visible=!indoor
  for(const dog of dogs)dog.root.visible=!indoor
  const sky=live()
  document.body.classList.toggle('campaign',sky)
  arrive.hidden=mode!=='running'||v>.12||reverseSpeed>.1||Math.hypot(x,s-homeD)>16||time<2
  clock.hidden=!post.active()||mode!=='running'
  if(!clock.hidden){
   const label=fmt(winter.minutes)+'<b>'+current.label+'</b>'
   if(clock.innerHTML!==label)clock.innerHTML=label
  }
  for(const layer of snowfall){
   layer.userData.layer.visible=!indoor
   if(sky)layer.uniforms.density.value*=current.snow
  }
  for(const layer of squalls)if(sky){
   layer.userData.layer.visible=!indoor&&current.snow>.4
   layer.uniforms.density.value*=current.snow
  }
  if(indoor)powder.visible=false
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&atHome())winterSave()})
 window.addEventListener('pagehide',()=>{if(atHome())winterSave()})
 return {reading:()=>roadPanel,tick,camera:cameraTick,render,live,back,enter,leave,placeDog,greet,get conditions(){return current}}
}
