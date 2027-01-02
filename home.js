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
 izba(cabin,0,0,fireweedSite.u,fireweedSite.d,fireweedSite.yaw)
 const exterior=cabin.root.children[0]
 const solid=group(root),lights=[]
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
 garland([-6.43,2.26,-3.8],[2.4,3.19,-4.42],14)
 {
  const X=2.4,Z=-4.42
  part(solid,wood,X,1.71,Z,.17,3.6,.17,pole)
  part(solid,snow,X,3.55,Z,.29,.14,.29,snowLip(6))
  block(X,homeD-Z,1.27)
 }
 // Six individually painted houses beneath an open-front timber snow shed.
 // Keep the eave behind the little gables for a clear view from the yard.
 const beds=[],shelter=group(root,-7.05,0,0)
 shelter.rotation.y=PI/2
 part(shelter,wood,0,2.15,.51,11.68,.186,.189)
 part(shelter,cedar,0,2.085,-.38,11.95,.143,2.31).rotation.x=-.18
 part(shelter,snow,0,2.207,-.39,12.03,.166,2.37,pack).rotation.x=-.18
 for(let k=0;k<=6;k++){
  const u=(k-3)*1.9
  for(const z of [-1.19,.53]){
   const h=z<0?1.88:2.18
   part(shelter,wood,u,h*.5,z,.144,h,.148)
   for(const q of [-1,1])if(k+q>=0&&k+q<=6)
    beam(shelter,cedar,[u,h-.47,z],[u+.49*q,h-.056,z],.087)
  }
  if(k%2===0||k===3){
   part(shelter,wood,u,2.106,.83,.088,.091,.55)
   lantern(shelter,u,1.882,1.064)
  }
 }
 join(shelter)
 for(let i=0;i<6;i++){
  const X=-7.05,Z=(2.5-i)*1.9
  const g=group(root,X,0,Z);g.rotation.y=PI/2
  const tint=[0x236764,0x973e35,0x285479,0xb4772f,0x345943,0x733c50][i]
  const trim=[0xe8ba67,cream,0xf2d2a1,0x274b4f,0xf5c77c,0xf2c69b][i]
  // Hollow doorway, low sill and a plaid bed deep in the shadow of the box.
  part(g,0x21191c,0,.699,-.725,1.55,1.41,.11)
  part(g,0x392529,0,.019,.036,1.64,.083,1.66)
  part(g,0x9e3828,0,.095,.082,1.28,.114,1.17,pack)
  for(let k=0;k<4;k++)part(g,k%2?trim:tint,0,.138,.555+.027*k,1.14,.026,.022)
  for(const q of [-1,1]){
   part(g,tint,q*.777,.598,0,.093,1.23,1.55)
   for(let k=0;k<8;k++)part(g,k%2?wood:cedar,q*.615,.075+.148*k,.731,.378,.144,.134)
   part(g,tint,q*.79,.566,.828,.11,1.17,.095)
   part(g,trim,q*.439,.527,.818,.073,1.018,.11)
   beam(g,trim,[q*.44,.804,.818],[q*.22,1.041,.818],.069,.102)
   // Painted gable fascia, pale carved edge, and a rolled white overhang.
   beam(g,tint,[0,1.747,.063],[q*.914,1.124,.063],.125,1.943)
   beam(g,trim,[0,1.733,1.056],[q*.929,1.105,1.056],.084,.061)
   part(g,snow,q*.45,1.519,.078,1.128,.123,2.031,pack).rotation.z=-q*.598
   for(let k=0;k<3;k++)part(g,trim,q*.61,.39+k*.168,.816,.072,.072,.027).rotation.z=.785
  }
  for(let k=0;k<7;k++)part(g,tint,0,1.071+.095*k,.74,Math.min(1.602,1.97-.276*k),.096,.143)
  part(g,trim,0,1.04,.824,.963,.079,.093)
  part(g,wood,0,1.211,.898,1.074,.295,.069)
  sign(g,teamNames[i],0,1.211,.936,1.042,.261)
  // A different painted motif on the crest of each house.
  const mark=texture(128,c=>{
   c.fillStyle='#fce1a2';c.textAlign='center';c.textBaseline='middle'
   c.font='bold 104px Georgia';c.fillText(['\u2605','\u263d','\u2660','\u2665','\u2726','\u2600'][i],64,64)
  })
  const crest=new T.Mesh(new T.PlaneGeometry(.27,.248),new T.MeshBasicMaterial({map:mark,alphaTest:.44}))
  crest.position.set(0,1.475,.822);g.add(crest)
  // Enamel rim around a flared bowl, tucked clear of the doorway.
  const bx=.665
  part(g,tint,bx,.095,1.32,1,.98,1,new T.CylinderGeometry(.19,.148,.183,16))
  part(g,cream,bx,.187,1.32,.39,.025,.39,pole)
  part(g,0x573831,bx,.205,1.32,.351,.021,.351,pole)
  for(let j=0;j<9;j++)part(g,j%2?0x78472d:0x8d6036,bx+.094*sin(4*j),.219,1.32+.099*cos(4*j),.061,.053,.069,ball)
  block(X,homeD-Z,1.73)
  beds.push({x:X+2.05,z:Z,yaw:-PI/2})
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
 // The hearth shares the weather clock with the snow and the stove.
 const fire=group(root,-2.17,0,1.8)
 block(-2.17,homeD-1.8,1.69,true)
 const randFire=i=>terrainRandom(i,17,611)
 const rock=new T.IcosahedronGeometry(.5,2)
 const stoneVerts=rock.attributes.position
 for(let j=0;j<stoneVerts.count;j++){
  const a=stoneVerts.getX(j),b=stoneVerts.getY(j),c=stoneVerts.getZ(j)
  const r=1+.142*sin(9*a+4*b)*cos(13*c-3*b)+.074*sin(16*b+c)
  stoneVerts.setXYZ(j,a*r,.83*b*r,c*r)
 }
 for(let i=0;i<15;i++){
  const a=i*2*PI/15,r=.634+.056*sin(19*i)
  const m=part(fire,[0x504c50,0x433e3f,0x675956,0x443c39][i%4],r*cos(a),.082,r*sin(a),.27+.092*randFire(i),.234+.158*randFire(i+33),.304,rock)
  m.rotation.set(.21*sin(13*i),-a,.24*cos(7*i))
 }
 part(fire,0x211d21,0,.045,0,1.28,.097,1.28,pole)
 for(let i=0;i<81;i++){
  const a=i*2.4,r=.505*Math.sqrt(i/81),size=.088+.09*randFire(97+i)
  const m=part(fire,i%5<3?0x2c2427:i%5===3?0x9d2810:0xfe5b12,r*cos(a),.093+.032*randFire(i+67),r*sin(a),size,size*.64,size,rock)
  m.rotation.y=a
 }
 join(fire)
 const heatUniforms={clock:weatherTime,noiseField:{value:weatherNoise},wind:gust}
 const burnGLSL=`
  uniform sampler2D noiseField;
  uniform float clock,wind;
  float billow(vec3 q){
   vec3 f=fract(q),i=floor(q);
   f=f*f*(3.-2.*f);
   vec2 uv=i.xy+f.xy+i.z*vec2(37.,17.)+.5;
   return mix(texture2D(noiseField,uv/256.,-6.).r,texture2D(noiseField,(uv+vec2(37.,17.))/256.,-6.).r,f.z);
  }
  vec3 spectrum(float h){
   vec3 reds=mix(vec3(.55,.018,.001),vec3(1.4,.243,.006),smoothstep(.0,.38,h));
   return mix(reds,vec3(1.6,1.11,.53),smoothstep(.28,.96,h));
  }
  float plume(vec3 p){
   vec3 flow=p*vec3(7.9,2.42,7.9)-vec3(.31,2.27,.25)*clock;
   float curl=billow(flow)-.5;
   flow.y-=clock*.54;
   return curl+.39*(billow(flow*2.18+curl)-.5)+.14*(billow(flow*4.37)-.5);
  }
 `
 const emberWood=new T.ShaderMaterial({
  uniforms:heatUniforms,
  vertexShader:`varying vec3 logPos;void main(){
   logPos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:burnGLSL+`
   varying vec3 logPos;
   void main(){
    vec3 p=logPos;
    float grain=billow(p*vec3(6.,3.,6.));
    float glow=1.-smoothstep(.13,.5,abs(p.y)+.13*(grain-.5));
    float crack=1.-smoothstep(.015,.088,abs(grain-.48));
    float ash=billow(21.*p);
    vec3 charred=mix(vec3(.013,.008,.007),vec3(.115,.069,.048),ash*ash);
    float spark=glow*(.72+.28*sin(clock*2.8+grain*14.+p.y*7.));
    gl_FragColor=vec4(charred+vec3(1.,.133,.01)*spark*(crack+.22*ash),1.);
    #include <colorspace_fragment>
   }`
 })
 const logs=new T.CylinderGeometry(.42,.52,1,11)
 for(let j=0;j<6;j++){
  const a=j*2.4,r=j<3?.305:.239
  const log=part(fire,wood,r*cos(a),.179+j*.036,r*sin(a),.145,.9-.035*j,.145,logs)
  log.rotation.set(0,-a,0);log.rotateX(PI*.5+.27*sin(13*j))
  log.material=emberWood;log.castShadow=true
 }
 // Sample the rising fuel in world space, from the front face of a
 // small volume. A low fixed step count bounds cost on mobile.
 const flameMat=new T.ShaderMaterial({
  uniforms:heatUniforms,transparent:true,depthWrite:false,
  vertexShader:`varying vec3 entry,ray;
   void main(){
    entry=position;
    ray=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:burnGLSL+`
   varying vec3 entry,ray;
   void main(){
    vec3 dir=normalize(ray);
    vec3 stop=(vec3(.75,.635,.69)-sign(dir)*entry)/max(abs(dir),vec3(.00001));
    float stepSize=min(min(stop.x,stop.y),stop.z)/16.;
    vec3 sum=vec3(0.);
    float opacity=0.;
    for(int i=0;i<16;i++){
     vec3 p=entry+dir*stepSize*(float(i)+.5);
     p.y+=.635;
     float h=p.y;
     p.x-=h*h*(.067+min(.18,.085*wind))+.079*h*sin(clock*3.1-h*6.);
     p.z+=.061*h*cos(4.2*clock-7.*h);
     float r=length(p.xz);
     if(r>.59-.21*h)continue;
     float n=plume(p);
     float core=.59-1.42*r-.62*h;
     float split=.16*cos(p.x*23.+1.16*sin(clock*2.8-h*5.)+n*2.)*cos(p.z*18.+h*2.);
     float fuel=core+split+.68*n;
     float density=smoothstep(-.018,.067,fuel)*smoothstep(.085,.238,h)*(1.-smoothstep(.91,1.22,h));
     float heat=clamp(2.13*fuel+.12*(1.-h)+.24*n,0.,1.);
     float a=(1.-exp(-density*stepSize*8.1))*(1.-opacity);
     sum+=a*spectrum(heat);
     opacity+=a;
    }
    if(opacity<.012)discard;
    gl_FragColor=vec4(sum/opacity,opacity);
    #include <colorspace_fragment>
   }`
 })
 const plume=new T.Mesh(new T.BoxGeometry(1.5,1.27,1.38),flameMat)
 plume.position.y=.734;fire.add(plume)
 const embers=new T.PointLight(0xff8836,6,4.9,1.8)
 fire.add(embers)
 halo(fire,0,.467,0,2.22,0xff7426)
 const smokePuffs=[]
 const soot=texture(128,(c,n)=>{
  for(let i=0;i<105;i++){
   const a=2.4*i,r=Math.sqrt(randFire(i+100))*.344*n
   const x=n/2+r*cos(a),y=n/2+r*sin(a)
   const g=c.createRadialGradient(x,y,0,x,y,18)
   g.addColorStop(0,'#ffffff4d');g.addColorStop(1,'#ffffff00')
   c.fillStyle=g;c.fillRect(x-18,y-18,36,36)
  }
 })
 for(let i=0;i<11;i++){
  const puff=new T.Sprite(new T.SpriteMaterial({map:soot,color:0x968e91,transparent:true,depthWrite:false}))
  fire.add(puff);smokePuffs.push(puff)
 }
 const sparks=new T.BufferGeometry(),flecks=new Float32Array(26*3)
 sparks.setAttribute('position',new T.BufferAttribute(flecks,3))
 sparks.setAttribute('color',new T.BufferAttribute(new Float32Array(flecks.length),3))
 const cinders=new T.Points(sparks,new T.PointsMaterial({size:.025,vertexColors:true,map:soft,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 cinders.frustumCulled=false;fire.add(cinders)
 function burn(t){
  const breeze=Math.min(1,.18+.34*gust.value),flutter=sin(5.9*t+.67*sin(9*t))+.47*sin(13.7*t)
  embers.position.set(.054*sin(4.7*t),.669+.043*flutter,.066*cos(t*4.1))
  embers.intensity=4.52+.61*flutter+.42*cos(t*2.26)
  plume.visible=cinders.visible=Math.hypot(x+2.17,s-homeD+1.8)<80
  for(const [i,puff] of smokePuffs.entries()){
   const u=(i/11+t*.303)%1
   const radius=.49+u*1.89
   puff.position.set(breeze*(.154+u*u*3)+.172*sin(t*2-u*6+i),.74+u*2.61,.153*cos(3*u+i))
   puff.scale.set(radius,radius*1.19,1)
   puff.material.rotation=.45*t+i
   puff.material.opacity=.138*sin(PI*u)*(1-.73*u)
  }
  for(let i=0;i<sparks.attributes.position.count;i++){
   const u=(i*.618+t*(.51+.09*cos(i*8)))%1
   const a=i*79+u*4,r=.063+.219*randFire(i)+u*.22
   const fade=sin(PI*u)**.7*(.78+.22*sin(i+21*t))
   sparks.attributes.color.setXYZ(i,fade,fade*.41*(1-u),.05*fade)
   sparks.attributes.position.setXYZ(i,r*cos(a)+breeze*u*u,.28+u*(.69+1.39*randFire(i+217)),r*sin(a))
  }
  sparks.attributes.position.needsUpdate=sparks.attributes.color.needsUpdate=true
 }
 // Stagger the gate rails to frame the departure trail.
 for(const side of [-1,1]){
  const edge=k=>[side*(2.48+.87*k),8.05-.31*k]
  for(let i=0;i<6;i++){
   const [X,Z]=edge(i)
   part(solid,wood,X,.55,Z,.16,1.17,.16,pole)
   part(solid,snow,X,1.13,Z,.243,.103+.023*cos(i*4),.262,snowLip(i+side))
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
  if(q<0&&z<7.6)continue
  const scale=.51+terrainRandom(i,q,32)*1.68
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
  m.castShadow=m.receiveShadow=true;scene.add(m)
  const batch=forestBatch(m)
  if(batch.low)scene.add(batch.low)
  homeForest.push(batch)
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
  for(let i=0;i<8;i++){
   const cloth=part(room,i%2?0x873a27:0x702712,q*(1.03+i*.054),1.85,-2.56+.038*cos(i*3),.066,2.01,.078,pack)
   cloth.rotation.z=.015*sin(i*4)
  }
  for(const y of [.949,1.002,2.73])part(room,0xf2c17d,q*1.226,y,-2.478,.462,.022,.028)
  part(room,brass,q*1.556,2.895,-2.5,.124,.124,.124,ball)
 }
 // Rime gathers along the pane edges, leaving the middle clear.
 const frost=texture(256,(c,n)=>{
  for(let i=0;i<3400;i++){
   const x=terrainRandom(i,1,59)*n,y=terrainRandom(i,2,34)*n
   const edge=Math.min(x,n-x,y,(n-y)*.66)
   if(edge>18+6*cos(.2*x)+5*sin(.34*y))continue
   const l=(1-edge/34)*terrainRandom(i,5,81)*7
   c.strokeStyle='#dbedf56a';c.beginPath()
   c.moveTo(x-l,y+l);c.lineTo(x,y);c.lineTo(x+l*.49,y+.66*l);c.stroke()
  }
 })
 const glass=new T.MeshBasicMaterial({map:frost,transparent:true,opacity:.68,depthWrite:false})
 for(const q of [-1,1])for(const v of [-1,1]){
  const m=new T.Mesh(new T.PlaneGeometry(1.04,v<0?.91:.706),glass)
  m.position.set(.529*q,v<0?1.46:2.29,-2.847);room.add(m)
 }
 part(room,cream,0,1.81,-2.8,.047,1.73,.052)
 part(room,cream,0,1.92,-2.8,2.12,.056,.052)
 for(let i=0;i<5;i++)part(room,wood,-2.8+i*1.4,3.34,0,.18,.28,6.69)
 // Stove, stovepipe, kettle, split logs and hearth.
 part(room,0x342f31,-1.95,.115,-1.57,1.54,.074,1.65)
 const castIron=new T.MeshLambertMaterial({color:0x26222a})
 part(room,iron,-1.95,.66,-1.68,1.06,1.18,.91,pack).material=castIron
 for(const y of [.21,1.22])part(room,iron,-1.95,y,-1.68,1.107,.071,.964,pack).material=castIron
 for(let i=0;i<5;i++)part(room,iron,-2.01,1.36+.422*i,-1.91,.293,.047,.293,pole).material=castIron
 part(room,iron,-1.95,.287,-1.183,.49,.118,.085,pack)
 part(room,brass,-1.95,.29,-1.121,.182,.033,.053)
 part(room,brass,-1.52,.76,-1.087,.217,.053,.059)
 part(room,iron,-2.01,2.16,-1.91,.252,2.42,.252,pole)
 part(room,brass,-1.95,.676,-1.208,.85,.696,.043,pack)
 part(room,iron,-1.95,.676,-1.167,.795,.627,.048,pack)
 const fireGlass=new T.ShaderMaterial({
  uniforms:heatUniforms,
  vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:burnGLSL+`
   varying vec2 p;
   void main(){
    vec3 col=vec3(.046,.009,.003);
    for(int i=0;i<4;i++){
     float n=plume(vec3(p.x,p.y*.78,float(i)*.193));
     float h=.53-p.y*.72+n*.87-.31*abs(p.x-.5);
     col+=spectrum(h+.19)*smoothstep(-.04,.123,h)*.42;
    }
    float coal=billow(vec3(p.x*12.,p.y*9.,.17*clock));
    col=mix(col,vec3(.29,.022,.003)+vec3(.9,.12,.004)*coal,smoothstep(.1,.16,.19-p.y+.13*coal));
    gl_FragColor=vec4(col*(.56+.44*sin(3.142*p.x)),1.);
    #include <colorspace_fragment>
   }`
 })
 const pane=new T.Mesh(new T.PlaneGeometry(.69,.467),fireGlass)
 pane.position.set(-1.95,.68,-1.11);room.add(pane)
 for(let j=0;j<4;j++)part(room,iron,-2.19+.16*j,.68,-1.08,.021,.492,.042)
 halo(room,-1.95,.68,-1.02,1.45,0xff6525)
 for(let j=0;j<13;j++){
  const m=part(room,0x85472b,-2.81+(j%3)*.211,.19+.193*Math.floor(j/3),-.99,.196,.83,.196,pole)
  m.rotation.x=PI*.5
  const end=part(room,0xd59761,m.position.x,m.position.y,-.573,.164,.016,.164,pole)
  end.rotation.x=PI*.5
 }
 part(room,0x435557,-1.75,1.41,-1.49,.458,.37,.428,ball)
 part(room,iron,-1.75,1.59,-1.49,.289,.067,.285,pole)
 part(room,brass,-1.75,1.65,-1.49,.08,.08,.08,ball)
 part(room,iron,-1.75,1.55,-1.49,1,1,1,new T.TorusGeometry(.207,.016,6,24))
 // Patchwork blanket and pillows on a built-in pine bunk.
 part(room,cedar,2.19,.338,-.8,1.55,.5,2.95,pack)
 part(room,cream,2.19,.645,-.8,1.56,.23,2.94,pack)
 part(room,cream,2.19,.827,-1.81,1.24,.22,.634,pack)
 const quilt=new T.PlaneGeometry(2.22,2.46,48,48)
 const seam=quilt.attributes.position
 for(let i=0;i<seam.count;i++){
  const u=seam.getX(i),v=seam.getY(i),ox=Math.max(0,abs(u)-.73),oz=Math.max(0,-v-.92)
  const fold=.019*sin(12*u+3*v)+.014*cos(18*v+u*6)+.011*sin(29*u+sin(v*7))
  seam.setXYZ(i,Math.sign(u)*(Math.min(.73,abs(u))+.101*Math.tanh(ox*10)),.81+fold-Math.hypot(ox,oz)*Math.tanh(11*(ox+oz)),-v-oz+.106*Math.tanh(oz*10))
 }
 quilt.computeVertexNormals()
 const blanket=new T.Mesh(quilt,new T.MeshLambertMaterial({map:wool,side:T.DoubleSide}))
 blanket.position.set(2.19,0,-.26);room.add(blanket)
 part(room,cream,2.19,.813,-1.44,1.6,.136,.193,pack)
 for(const q of [-1,1]){
  const post=2.19+q*.776
  part(room,wood,post,.68,-2.32,.109,1.22,.11,pole)
  part(room,brass,post,1.34,-2.32,.151,.151,.151,ball)
 }
 for(let i=0;i<4;i++)part(room,cedar,2.19,.85+i*.12,-2.32,1.52,.11,.08)
 part(room,0x36514d,2.19,.976,-1.93,.92,.41,.284,pack).rotation.x=-.21
 for(let j=0;j<7;j++)part(room,cream,1.86+.11*j,.99,-1.782,.066,.066,.025).rotation.z=PI*.25
 // Writing desk, radio and letters under the window.
 part(room,cedar,0,.852,-2.157,2.16,.141,1.08,pack)
 for(const q of [-1,1])for(const z of [-2.55,-1.77])part(room,wood,.923*q,.462,z,.114,.82,.13)
 // Drawers, leather blotter, ink bottle and pen under the radio.
 for(const side of [-1,1]){
  part(room,wood,side*.47,.726,-1.84,.912,.146,.18)
  part(room,brass,side*.47,.725,-1.72,.087,.061,.051,ball)
 }
 part(room,0x304342,.194,.923,-2.01,.84,.014,.621)
 part(room,0x19353f,.225,1.024,-2.39,.133,.164,.132,pack)
 part(room,brass,.225,1.114,-2.39,.09,.042,.088,pole)
 part(room,0x462827,.441,1.004,-1.874,.021,.427,.021,pole).rotation.set(1.57,0,.76)
 part(room,0x593021,-.603,1.18,-2.23,.741,.49,.373,pack)
 part(room,0x242321,-.603,1.18,-2.032,.649,.369,.06)
 for(let i=0;i<7;i++)part(room,cedar,-.873+i*.046,1.18,-1.993,.017,.279,.03)
 part(room,cream,-.434,1.26,-1.992,.229,.08,.02).material=bulb
 for(const u of [-.499,-.361])part(room,brass,u,1.119,-1.979,.079,.079,.036,ball)
 for(let j=0;j<4;j++)part(room,cream,.21+.056*j,.935+.013*j,-1.95,.53,.014,.371).rotation.y=j*.16
 lantern(room,.737,1.16,-2.27)
 // Woven wool, oil-darkened floorboards, and framed prints.
 function print(parent,map,x,y,z,w,h,yaw=0,horizontal=false){
  map.anisotropy=4
  const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map}))
  panel.position.set(x,y,z);panel.rotation.y=yaw
  if(horizontal)panel.rotation.x=-PI*.5
  parent.add(panel);return panel
 }
 function weave(c,n){
  for(let i=0;i<n;i+=2){
   c.fillStyle=i%6?'#140d1e22':'#ffffdd21';c.fillRect(0,i,n,1)
   c.fillStyle='#fff9d811';c.fillRect(i,0,1,n)
  }
 }
 const carpet=texture(512,(c,n)=>{
  c.fillStyle='#762822';c.fillRect(0,0,n,n)
  for(let i=0;i<6;i++){
   c.lineWidth=[12,5,4,20,6,2][i];c.strokeStyle=['#231e2d','#d29c64','#e6c69b','#214042','#e5ac61','#f6e6bb'][i]
   const inset=[6,16,23,36,49,56][i];c.strokeRect(inset,inset,n-2*inset,n-2*inset)
  }
  for(let x=0;x<5;x++)for(let y=0;y<5;y++){
   c.save();c.translate(96+80*x,96+80*y);c.rotate(PI/4)
   for(let j=0;j<4;j++){
    const r=28-j*7
    c.fillStyle=[(x+y)%2?'#bd663c':'#e0aa69','#1c353b','#ddad77','#8f3929'][j]
    c.fillRect(-r,-r,r*2,r*2)
   }
   c.restore()
  }
  weave(c,n)
 })
 print(room,carpet,0,.111,.47,2.49,2.94,0,true)
 for(let j=0;j<75;j++)for(const q of [-1,1])
  part(room,j%3?0xd3ab81:0x863c2a,(j-37)*.033,.095,.47+1.51*q,.018,.011,.11+.045*sin(j))
 const floor=texture(1024,(c,n)=>{
  for(let i=0;i<26;i++){
   const x=i*n/26
   c.fillStyle=['#643e30','#815540','#684132','#734430','#885940'][i*3%5];c.fillRect(x,0,40,n)
   for(let j=0;j<125;j++){
    c.strokeStyle=j%3?'#2b130c20':'#ffcb8826';c.lineWidth=.35+(j%5)*.18;c.beginPath()
    for(let k=0;k<=n;k+=8)c.lineTo(x+1+j*.293+1.23*sin(i*21+j*.08+k*.013)+.57*sin(.047*k+j*.13),k)
    c.stroke()
   }
   c.fillStyle='#211719';c.fillRect(x,0,1.7,n)
   for(let k=120+90*(i*7%4);k<n;k+=506){
    c.fillRect(x,k,40,1.3)
    for(const a of [6,33])for(const b of [-5,6])c.fillRect(x+a,k+b,2,2)
   }
  }
  const g=c.createRadialGradient(512,512,90,512,512,626)
  g.addColorStop(0,'#200e0800');g.addColorStop(1,'#130806ce');c.fillStyle=g;c.fillRect(0,0,n,n)
 })
 print(room,floor,0,.076,0,7.02,6.6,0,true)
 function shadow(x,z,w,d,y=.082){
  const m=new T.Mesh(shadowPlane,new T.MeshBasicMaterial({map:soft,color:0x160c0a,transparent:true,opacity:.88,depthWrite:false}))
  m.position.set(x,y,z);m.scale.set(w,1,d);room.add(m)
 }
 shadow(0,-2.2,3.68,2.73);shadow(2.18,-.74,2.9,4.65);shadow(-2.25,-1.53,3.8,3.28)
 shadow(-.57,-2.2,1.18,.8,.929);shadow(.71,-2.23,.89,.63,.929)
 // A lake at dusk, painted in layers on the wall above the bed.
 const dusk=texture(512,(c,n)=>{
  const g=c.createLinearGradient(0,0,0,n)
  for(const [f,col] of [[0,'#224569'],[.46,'#e69472'],[.58,'#ffcb82'],[1,'#405682']])g.addColorStop(f,col)
  c.fillStyle=g;c.fillRect(0,0,n,n);c.fillStyle='#ffefbe';c.beginPath();c.arc(173,205,41,0,PI*2);c.fill()
  for(let j=0;j<3;j++){
   c.fillStyle=['#986877','#574964','#23394b'][j]
   c.beginPath();c.moveTo(0,339)
   for(let i=0;i<=n;i+=4)c.lineTo(i,191+52*j+38*sin(i*.026+2*j)+31*cos(i*.011-j*5)+11*sin(i*.13+4*j)+6*cos(i*3))
   c.lineTo(n,339);c.fill()
  }
  for(let i=0;i<96;i++){
   c.fillStyle=i%3?'#ffdf9b77':'#3e445355';c.fillRect(182+94*sin(i*81),342+1.72*i,43*sin(i),2)
  }
  for(let i=0;i<34;i++){
   const x=i%2?387+125*sin(i*61):42+55*sin(i*67),h=175+121*cos(i*7)
   c.fillStyle='#132937'
   for(let j=0;j<10;j++){
    const y=513-h+j*h*.096,w=h*(.034+j*.008)
    c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y+h*.22);c.lineTo(x-w,y+h*.22);c.fill()
   }
  }
  weave(c,n)
 })
 function framePrint(parent,map,x,y,z,w,h){
  part(parent,0x382119,x,y,z,w+.23,h+.23,.079)
  part(parent,brass,x,y,z+.043,w+.15,h+.15,.023)
  part(parent,0xe4cb9e,x,y,z+.059,w+.12,h+.12,.021)
  print(parent,map,x,y,z+.074,w,h)
 }
 const right=group(inside,3.32,0,0),left=group(inside,-3.32,0,0)
 right.rotation.y=-PI/2;left.rotation.y=PI/2
 framePrint(right,dusk,-.92,2.05,0,1.42,1.08)
 const chart=texture(512,(c,n)=>{
  c.fillStyle='#edd8a7';c.fillRect(0,0,n,n)
  const at=t=>[192+t.X*.182,455-t.D*.19]
  c.strokeStyle='#88664340';c.lineWidth=1
  for(let j=0;j<n;j+=32){c.strokeRect(j,0,n,n);c.strokeRect(0,j,n,n)}
  for(let i=0;i<29;i++){
   c.fillStyle='#789d99';c.beginPath();c.ellipse(23+(i*131)%469,62+(i*73)%420,5+i%11,10+i%21,i,0,PI*2);c.fill()
  }
  c.setLineDash([6,5]);c.strokeStyle='#9d4330';c.lineWidth=3
  for(const way of winterWays){
   c.beginPath();c.moveTo(...at(settlements[way.i]));c.lineTo(...at(settlements[way.j]));c.stroke()
  }
  c.fillStyle='#462826';c.font='bold 34px Georgia';c.fillText('LONG LAKE',261,49);c.font='bold 21px Georgia'
  for(const t of settlements){const [x,y]=at(t);c.beginPath();c.arc(x,y,7,0,PI*2);c.fill();c.fillText(t.name,x>300?x-103:x-21,y-13)}
  weave(c,n)
 })
 framePrint(left,chart,.07,2.07,0,1.41,1.28)
 // Bench with a wrapped parcel, boots and a pair of ash skis.
 part(left,cedar,0,.55,.31,1.87,.108,.54)
 for(const u of [-.79,.79])part(left,wood,u,.31,.31,.13,.5,.49)
 part(left,0xc18c4a,.4,.79,.33,.63,.39,.45,pack)
 for(const q of [-1,1])part(left,cream,.4+q*.155,.79,.33,.021,.405,.465)
 for(const u of [-.55,-.28]){
  part(left,0x36231d,u,.228,.63,.24,.21,.41,pack)
  part(left,0x513327,u,.348,.51,.245,.48,.239,pack)
  part(left,cream,u,.551,.51,.254,.098,.26,pole)
 }
 for(const u of [-1.35,-1.11]){
  part(left,0xb07b43,u,1.22,.29,.187,2.41,.09,pack).rotation.x=-.149
  part(left,0x792a21,u,2.25,.181,.191,.12,.086)
  part(left,iron,u,.91,.42,.15,.26,.13)
 }
 join(left);join(right)
 // A bedside chest with a stack of clothbound books and a candle.
 const chest=group(inside,2.43,0,1.25)
 part(chest,wood,0,.415,0,1.22,.669,.716)
 for(const q of [-1,1]){
  part(chest,cedar,0,.41+.158*q,.373,1.13,.273,.042)
  part(chest,brass,0,.41+.158*q,.429,.083,.078,.059,ball)
 }
 part(chest,cedar,0,.788,0,1.314,.093,.796)
 for(let j=0;j<3;j++){
  const volume=group(chest,-.228,.877+j*.088,.032)
  volume.rotation.y=-.45+j*.24
  part(volume,cream,0,0,0,.396,.066,.33)
  const cover=[paint,0x9e6929,0x702e24][j]
  for(const q of [-1,1])part(volume,cover,0,q*.037,0,.42,.014,.353)
  part(volume,cover,-.199,0,0,.029,.076,.351)
  join(volume)
 }
 part(chest,brass,.296,.87,.01,.263,.061,.259,pole)
 part(chest,cream,.296,1.038,.01,.118,.327,.119,pole)
 part(chest,cream,.296,1.248,.01,.041,.103,.041,ball).material=bulb
 halo(chest,.296,1.25,.01,.61)
 join(chest);shadow(2.45,1.25,1.98,1.54)
 const candle=new T.PointLight(0xffa654,1.25,2.66,1.55)
 candle.position.set(2.55,1.36,1.35);inside.add(candle)
 // Linen pennants, stamped envelopes and a shelf of the courier’s journals.
 for(const q of [-1,1]){
  part(room,wood,q*1.89,2.02,-2.65,.774,.071,.34)
  for(let i=0;i<6;i++)part(room,[paint,0x713129,0x9f6736,0x314a65][i%4],q*(1.64+i*.089),2.18,-2.61,.082,.3+.09*cos(i),.194)
 }
 part(room,0xa63427,.318,.989,-1.928,.087,.029,.081,ball)
 for(const q of [-1,1]){
  part(room,cedar,q*.89,1.002,-2.298,.21,.166,.202,pole)
  for(let i=0;i<7;i++)part(room,paint,q*.89+i*.009-.03,1.14,-2.298,.014,.275,.013).rotation.z=.36*sin(i*3)
 }
 // Spruce cuttings and small beeswax lights across the curtain rail.
 const swag=group(inside,0,2.937,-2.51)
 part(swag,brass,0,-.042,0,3.09,.047,.046,pole).rotation.z=PI/2
 for(let j=0;j<=60;j++){
  const x=(j-30)*.05,y=-.185*sin(PI*abs(x)/1.5)
  for(const side of [-1,1]){
   const tip=part(swag,[0x1f392c,0x365439,0x26472f][(j+side+3)%3],x,y+.048*side,.074,.047,.204+.025*sin(j),.073,ball)
   tip.rotation.z=side*.97+.184*sin(j*57)
  }
  if(j%5===0){
   part(swag,cream,x,y-.067,.138,.045,.063,.045,ball).material=bulb
   halo(inside,x,2.87+y,-2.344,.281)
  }
 }
 join(swag)
 const wreath=group(room,0,2.931,-2.271)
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
 // The treat sits on the open palm. Local +Z runs from the fingers to the elbow.
 const biscuit=group(root),mitten=group(biscuit),salmon=group(biscuit)
 biscuit.userData.salmon=salmon
 const palm=0x75442d,welt=0xcb9863,knit=0x213444,parka=0x9e3924
 part(mitten,knit,0,-.043,.073,.139,.075,.223,pack)
 part(mitten,welt,0,-.025,.066,.143,.028,.213,pack)
 part(mitten,palm,0,-.019,.063,.138,.034,.209,pack)
 part(mitten,palm,.067,-.004,.079,.061,.066,.119,pack).rotation.x=.42
 for(const side of [-1,1])for(let j=0;j<8;j++)
  part(mitten,welt,side*.062,-.009,.006+j*.013,.003,.003,.007,ball)
 // Ribbed wool cuff and stitched storm sleeve.
 const arm=group(mitten,0,-.048,.146)
 arm.rotation.x=.49
 for(let j=0;j<8;j++)
  part(arm,j===1||j===5?welt:knit,0,0,j*.012,.151,.016,.139,pole).rotation.x=PI*.5
 part(arm,parka,0,0,.976,1,1,1,new T.CylinderGeometry(.16,.095,1.8,18)).rotation.x=PI*.5
 for(let j=0;j<3;j++)
  part(arm,j===1?0x70291d:parka,0,0,.117+j*.036,.208,.063,.207,pack).rotation.x=PI*.5
 part(arm,knit,0,.101,.313,.048,.012,.26,pack).rotation.x=-.04
 part(arm,brass,0,.11,.216,.021,.007,.021,pole)
 batchParts(arm);batchParts(mitten)
 part(salmon,0x813e21,0,.003,0,.064,.013,.096,pack)
 part(salmon,0xe17643,0,.014,0,.063,.022,.095,pack)
 for(let j=0;j<4;j++)for(const side of [-1,1])
  part(salmon,0xffc186,side*.012,.025,j*.018-.027,.028,.003,.004,ball).rotation.y=side*.42
 batchParts(salmon)
 biscuit.visible=false
 return {beds,root,flag,inside,biscuit,update(t,indoors,overview){
  const near=Math.hypot(x,s-homeD)<132
  root.visible=near;solid.visible=shop.visible=fire.visible=box.visible=!indoors
  if(overview)shop.visible=box.visible=false
  fire.visible=!indoors&&Math.hypot(x+2.17,s-homeD+1.8)<45
  cabin.root.visible=near&&!indoors
  inside.visible=indoors
  if(!near)return
  // Keep the extra point light and animated particles out of the ride.
  embers.visible=mode==='home'
  if(!indoors&&Math.hypot(x+2.17,s-homeD+1.8)<45)burn(t)
  else plume.visible=cinders.visible=false
  candle.intensity=1.32+.1*sin(t*7.3)
  deskLight.intensity=3.9+.17*sin(t*5.3)+.09*cos(t*11)
  stove.intensity=8.5+1.2*sin(t*4.61)+.69*cos(t*11)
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
 #homeNav .roster{display:grid;grid-template-columns:repeat(3,1fr);width:100%;gap:5px}
 #hearth .roster button{padding:6px;min-height:38px}
 @media(min-width:610px){#homeNav .roster{grid-template-columns:repeat(6,1fr)}}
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
 #hearth #homeNav:has(.roster){flex-wrap:nowrap;width:96vw;max-width:700px}
 #homeNav:has(.roster) .caption{display:none}
 #homeNav .roster{grid-template-columns:repeat(6,1fr)}
 #hearth .roster button{padding:4px 3px;font-size:12px}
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
 // Wrap the original double coat round the tucked legs. The brush
 // follows the outside of the haunch and crosses the muzzle.
 function sleepingCoat(dog){
  const bed=group(dog.root)
  for(const brush of [false,true])for(const src of brush?dog.brushMeshes:dog.backMeshes){
   if(src.userData.strap||src.material===webbing||src.geometry.attributes.position.count<450)continue
   const g=src.geometry.clone(),p=g.attributes.position,n=g.attributes.normal
   g.morphAttributes={}
   for(let j=0;j<p.count;j++){
    const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
    const a=brush?1.73+z*3.22:(z+.03)*3.98
    const c=cos(a),s=sin(a),radius=(brush?.313+.12*z:.215)-x*(brush?1.36:x>0?1.24:1.1)
    const height=brush?.134+1.19*y-.137*sin(4.44*z):.168+.97*y
    p.setXYZ(j,radius*s,height,radius*c)
    if(n){
     const nx=n.getX(j),nz=n.getZ(j)
     n.setXYZ(j,-nx*s+nz*c,n.getY(j),-nx*c-nz*s)
    }
   }
   // Preserve the feathery tip without stretching guard hairs round the bend.
   if(brush&&!g.index)for(let j=2;j<p.count;j+=3){
    for(let axis=0;axis<3;axis++){
     const k=j*3+axis,base=(p.array[k-3]+p.array[k-6])*.5
     p.array[k]=base+.44*(p.array[k]-base)
    }
   }
   g.computeBoundingSphere()
   const mesh=new T.Mesh(g,src.material)
   mesh.castShadow=src.castShadow;mesh.receiveShadow=true;bed.add(mesh)
  }
  // The tucked haunch fills the hollow between chest and flank.
  for(const src of dog.backMeshes){
   if(src.material!==hairMaterial)continue
   const thigh=new T.Mesh(src.geometry,src.material)
   thigh.scale.set(.83,.58,.405)
   thigh.rotation.set(.12,1.17,-.29)
   thigh.position.set(.082,.067,-.027)
   bed.add(thigh)
  }
  bed.visible=false
  return bed
 }
 const sleepers=dogs.map((d,i)=>i===0||i===4?sleepingCoat(d):null)
 function curl(dog,i,sleeping){
  const coat=sleepers[i]
  if(!coat)return
  coat.visible=sleeping;dog.napping=sleeping
  for(const m of dog.body.children){
   if(m!==dog.head&&m!==dog.tug&&m.material!==webbing&&!m.userData.strap)m.visible=!sleeping
  }
 }

 const awakeUntil=dogs.map(()=>0)
 let look=0,tilt=0,drag=null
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
  else showPlace(place==='dog'?'kennel':'yard')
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
  if(kind!=='pet'||awakeUntil[selected]>started){
   if(sleepers[selected]?.visible&&!reduceMotion)viewport.animate([{opacity:.26},{opacity:1}],{duration:390})
   awakeUntil[selected]=started+32
  }
  nav.querySelector('.caption').textContent=teamNames[selected]+' · '+({pet:'Leans in for a scratch',play:'Ready to play!',treat:'A little salmon treat'})[kind]
 }
 function showPlace(type){
  // Cut between composed scenes so the lens never passes through walls.
  drag=null
  if(type==='cabin')look=tilt=0
  // A close-up calls the pair back to the kennel threshold.
  if(type==='dog'&&(selected===2||selected===3)){
   if(chaseTime%8>2.1&&chaseTime%8<7.4&&!reduceMotion)
    viewport.animate([{opacity:.06},{opacity:1}],{duration:340})
   chaseTime=0
  }
  const zoom=['yard','kennel','dog'].includes(place)&&['yard','kennel','dog'].includes(type)
  if(place!==type&&!zoom){
   cameraInit=false
   if(!reduceMotion)viewport.animate([{opacity:.36},{opacity:1}],{duration:320,easing:'ease-out'})
  }
  place=type;viewTime=0;action='';hidePanel();nav.replaceChildren();pins.replaceChildren()
  $('#homeName').textContent=({yard:'Home',kennel:'The kennel',dog:teamNames[selected],cabin:'The cabin',shop:'Workshop'})[place]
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
   caption('Tap a dog to get closer')
   const roster=document.createElement('div');roster.className='roster';nav.append(roster)
   teamNames.forEach((name,i)=>button(roster,name,()=>visitDog(i)))
   button(nav,'Yard',back)
  }else if(type==='dog'){
   caption(teamNames[selected]+' · '+(selected+1)+' / 6')
   button(nav,'‹',()=>cycle(-1)).ariaLabel='Previous dog'
   button(nav,'Pet',()=>interact('pet'),true)
   button(nav,'Play',()=>interact('play'))
   button(nav,'Treat',()=>interact('treat'))
   button(nav,'›',()=>cycle(1)).ariaLabel='Next dog'
   button(nav,'All dogs',back)
  }else if(type==='cabin'){
   caption('Drag to look around')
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
 function visitDog(i){selected=i;showPlace('dog')}
 viewport.addEventListener('pointerdown',e=>{
  if(!atHome()||place!=='cabin'||!panel.hidden||skip||drag||e.button!==0)return
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,look,tilt,moved:false}
  viewport.setPointerCapture(e.pointerId)
 })
 viewport.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(Math.hypot(dx,dy)<5&&!drag.moved)return
  drag.moved=true
  look=clamp(drag.look-dx*2.1/innerWidth,-.91,.91)
  tilt=clamp(drag.tilt+dy*1.5/innerHeight,-.44,.31)
 })
 for(const event of ['pointercancel','lostpointercapture'])viewport.addEventListener(event,e=>{
  if(drag?.id===e.pointerId)drag=null
 })
 viewport.addEventListener('pointerup',e=>{
  if(drag){
   if(drag.id!==e.pointerId)return
   const moved=drag.moved;drag=null
   if(moved)return
  }
  if(!atHome()||!panel.hidden||skip||!cameraInit)return
  let nearest=1,hit
  function target(x,y,z,rx,ry,fn){
   const p=new T.Vector3(x,y,z).add(yard.root.position).project(camera)
   if(Math.abs(p.z)>1||Math.abs(p.x)>1.14||Math.abs(p.y)>1.14)return
   const px=(p.x+1)*innerWidth/2,py=(1-p.y)*innerHeight/2
   const d=Math.hypot((px-e.clientX)/Math.max(23,rx*innerHeight),(py-e.clientY)/Math.max(23,ry*innerHeight))
   if(d<nearest){nearest=d;hit=fn}
  }
  if(place==='yard'||place==='kennel'){
   // Project live body centres before the stationary house signs.
   for(const i of [2,3]){
    const root=dogs[i].root.position
    target(root.x,.49,root.z+homeD,.052,.052,()=>place==='yard'?showPlace('kennel'):visitDog(i))
   }
   if(hit&&nearest<.78){hit();return}
  }
  if(place==='yard'){
   target(4.4,2.4,-8,.118,.096,()=>showPlace('cabin'))
   target(7.1,1.45,1.8,.085,.07,()=>showPlace('shop'))
   target(2.36,.95,2.04,.043,.05,mailbox)
   target(-2.17,.38,1.8,.04,.04,sleepMenu)
   target(0,.55,0,.04,.06,mailbox)
   yard.beds.forEach(({x,z},i)=>target(x,.54,z,.058,.036,()=>showPlace('kennel')))
  }else if(place==='cabin'){
   target(-1.12,1.2,-2,.059,.07,forecastSheet)
   target(.05,1,-2,.068,.083,mailbox)
   target(1.8,.65,-1,.16,.13,sleepMenu)
   target(1.8,.72,.48,.14,.13,sleepMenu)
   target(-2.35,.86,-1.38,.111,.124,sleepMenu)
  }else if(place==='kennel'){
   yard.beds.forEach(({x,z,yaw},i)=>{
    for(const [offset,height] of [[0,.32],[.4,.73],[-1.74,.84],[-1.45,1.41]])
     target(x-offset*sin(yaw),height,z-offset*cos(yaw),.06,.065,()=>visitDog(i))
   })
  }else if(place==='dog'){
   const pt=dogs[selected].head.getWorldPosition(new T.Vector3()).sub(yard.root.position)
   target(pt.x,pt.y,pt.z,.28,.31,()=>interact('pet'))
  }else target(7.9,1.32,1.8,.26,.26,()=>nav.querySelector('button').click())
  hit?.()
 })
 function cycle(step){visitDog((selected+step+6)%6)}
 $('#homeWeather').onclick=()=>{if(!skip)forecastSheet()}
 $('#homeExit').onclick=()=>{if(!skip)post.title()}
 clock.onclick=()=>{
  if(!post.active()||mode!=='running')return
  roadPanel=true;setMode('paused');ui.hidden=false;$('#homeHead').hidden=true;forecastSheet()
 }
 function equip(home){
  if(!home){
   for(const [i,dog] of dogs.entries())curl(dog,i,false)
  }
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
 // A closed run between the fire ring, sled and kennel thresholds.
 // Distance sampling keeps both dogs apart through the bends. Reversing
 // the loop after the next invitation puts the other dog in front.
 let chaseTime=0
 const loop=new T.CatmullRomCurve3([
  [-5,.95],[-5,-.95],[-4.49,-2.49],[-3.43,-3.12],[-2.07,-2.63],
  [-1.89,-1.41],[-3.13,-.49],[-3.99,1.23],[-4.57,1.62]
 ].map(([x,z])=>new T.Vector3(x,0,z)),true)
 loop.arcLengthDivisions=loop.points.length*64
 const trackLength=loop.getLength(),gap=loop.getLengths()[64]
 const at=new T.Vector3(),tangent=new T.Vector3(),rearPoint=new T.Vector3()
 function playPair(i){
  const phase=chaseTime%8,dir=chaseTime%16<8?1:-1
  const side=i===2?-1:1,leader=side===dir
  const ease=T.MathUtils.smoothstep
  const pulse=(a,b,c,d)=>ease(phase,a,b)*(1-ease(phase,c,d))
  const bow=leader?pulse(.16,.54,1.03,1.54):.62*pulse(.73,1.15,1.48,1.96)
  const partnerLow=leader?.62*pulse(.73,1.15,1.48,1.96):pulse(.16,.54,1.03,1.54)
  const hop=leader?pulse(1.25,1.51,1.55,1.86):0
  const paw=leader?0:pulse(.14,.41,.56,.83)
  const tip=pulse(7.14,7.45,7.64,7.99)
  const t=clamp((phase-2.08-(leader?0:.17))/4.48,0,1)
  const progress=t*t*(3-2*t)
  const distance=(i===2?0:gap)+dir*progress*trackLength
  const u=distance/trackLength+1
  loop.getPointAt(u%1,at)
  // Average the direction over a body length on tight turns.
  loop.getPointAt((u+.67/trackLength)%1,tangent)
  loop.getPointAt((u+1-.67/trackLength)%1,rearPoint)
  tangent.sub(rearPoint)
  const facing=PI*.5+side*1.03
  const turn=leader?pulse(1.43,2.37,6.92,7.29):pulse(1.94,2.42,6.31,7.22)
  const heading=Math.atan2(dir*tangent.x,-dir*tangent.z)
  const pivot=leader?pulse(1.49,1.88,2.02,2.34):pulse(6.42,6.74,6.87,7.2)
  return {x:at.x,z:at.z,angle:facing+turn*angleGap(heading,facing),
   speed:6*t*(1-t)*trackLength/4.48+.76*pivot,
   bow,hop,paw,tip,approach:bow,partnerLow}
 }
 function placeDog(root,i){
  const bed=yard.beds[i],watch=place==='dog'&&selected===i
  const inset=i===1?1.06:i===5?.51:0
  const play=!watch&&(i===2||i===3)?playPair(i):null
  dogs[i].playPose=play
  root.position.set(play?play.x:bed.x-inset,0,(play?play.z:bed.z)-homeD)
  return play?play.angle:-bed.yaw+(watch?0:.12*sin(i*5))
 }
 function greet(dog,i){
  const t=weatherTime.value-started
  const {head,tail,body}=dog
  const now=weatherTime.value,watch=place==='dog'&&selected===i
  const nap=sleepers[i]&&now>=awakeUntil[i]&&!(watch&&awakeUntil[i]>0&&awakeUntil[i]>=now-viewTime)
  const play=dog.playPose,sit=i===1||i===5
  curl(dog,i,!!nap)
  head.rotation.y*=watch?.24:.58
  if(nap){
   const breath=sin(now*1.83+i)
   body.position.set(0,0,0);body.rotation.set(0,0,0)
   sleepers[i].scale.y=1+.026*breath
   head.position.set(-.186,.212+.006*breath,-.183)
   head.rotation.set(-.19,-.884,-.13,'YXZ')
   dog.eyes.x=1;dog.jaw.rotation.x=0
   dog.ears[0].rotation.x+=.18+.13*Math.pow(Math.max(0,cos(now*2.6+i)),19)
   dog.ears[1].rotation.x+=.21
  }else if(sit){
   body.position.set(0,.384+.006*sin(now*2+i),.022)
   body.rotation.set(.706,0,.012*sin(now+i))
   head.rotation.x=-.51+.05*cos(now*2+i)
   head.position.y=.145
   dog.throat.rotation.x=.16
   tail.rotation.set(.03,1.53+.14*sin(now*3+i),0)
   if(!watch)head.rotation.y=.53*sin(now*.78+i)
  }else if(play&&play.speed>.01){
   tail.rotation.x-=.31
   tail.rotation.y+=.29*sin(now*6.3+i)
   dog.jaw.rotation.x-=.075
  }else if(play){
   const {bow,hop,paw,tip,approach,partnerLow}=play,side=i===2?-1:1
   body.rotation.x=-.456*bow+.104*paw+.07*hop
   body.position.y=.632-.15*bow-.061*paw+.078*hop+.007*sin(now*3+i)
   body.position.x=side*.046*paw
   body.position.z=-.076*approach+.051*hop
   head.rotation.x=.52*bow-.11*paw+.057*hop-.26*partnerLow
   head.rotation.y=-side*(.46-.048*approach+.047*sin(now*2.3+i))
   head.rotation.z=side*(.29*tip+.091*paw)
   head.position.y-=.075*bow
   tail.rotation.x=-.104+.095*sin(3*now+i)-.26*bow
   tail.rotation.y=(.38+.41*bow+.31*hop)*sin(now*(i===2?7.5:6.4)+i)
   dog.jaw.rotation.x=-.128-.12*bow-.097*hop+.07*tip
   dog.ears[i%2].rotation.x+=.32*tip
  }
  if(!watch)return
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
   const ease=T.MathUtils.smoothstep
   const offer=ease(t,0,.91)*(1-ease(t,1.19,2.03))
   const reach=ease(t,.41,1.06)*(1-ease(t,1.19,1.78))
   const bite=ease(t,.79,1.03)*(1-ease(t,1.12,1.29))
   const chew=ease(t,1.25,1.42)*(1-ease(t,1.86,2.27))
   body.position.z-=.043*reach
   head.position.z-=.031*reach
   head.rotation.y+=.105*offer
   head.rotation.x+=-.205*reach+.148*chew
   dog.jaw.rotation.x-=.31*bite+.078*chew*(1+sin(t*18))
   dog.tongue.scale.z+=.24*chew*(1+cos(t*18))
   dog.eyes.x+=(1-dog.eyes.x)*.74*chew
   if(t<2.03){
    const hand=yard.biscuit,food=hand.userData.salmon
    hand.visible=true
    const p=head.localToWorld(new T.Vector3(0,-.095,-.388))
    const target=dog.root.worldToLocal(p)
    target.x-=.96*(1-offer)
    target.y-=.78*(1-offer)+.045*(1-reach)
    target.z-=.61*(1-offer)
    hand.position.copy(yard.root.worldToLocal(dog.root.localToWorld(target)))
    hand.rotation.set(.045+.22*(1-offer),dog.root.rotation.y-2.07,-.09,'YXZ')
    const take=ease(t,1.02,1.23)
    food.visible=take<1
    food.position.set(-take*.044,take*.042,-take*.047)
    food.scale.setScalar(1-take*.96)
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
   const dist=narrow?15.6:11.2
   eye.set(-6.4+dist,3.48,0);aim.set(-6.4,.45,0)
   angle=Math.max(39,Math.atan(6.37/(camera.aspect*dist))*360/PI)
  }else if(place==='dog'){
   const {yaw}=yard.beds[selected]
   const dog=dogs[selected],x=dog.root.position.x,z=dog.root.position.z+homeD
   const asleep=sleepers[selected]?.visible
   const r=asleep?(narrow?2.12:1.83):narrow?2.32:2.61
   const offset=asleep?-.23:.33
   eye.set(x-r*sin(yaw+offset),asleep?1.49:.91,z-r*cos(yaw+offset))
   aim.set(x+(asleep?0:.129),asleep?.204:.625,z+.04);angle=narrow?54:40
  }else if(place==='cabin'){
   eye.set(-.4,1.52,2.27)
   aim.set(-.4+5*sin(look),1.18+5*Math.tan(tilt),2.27-5*cos(look))
   angle=narrow?79:Math.max(48,Math.min(67,97/camera.aspect))
  }else if(place==='shop'){
   eye.set(narrow?-.15:1.7,1.98,5.61);aim.set(7.65,1.39,1.83);angle=narrow?68:46
  }else{
   const distance=Math.max(13.8,7.39/(Math.tan(angle*PI/360)*camera.aspect))
   eye.set(-.85+(reduceMotion?0:.36*sin(weatherTime.value*.12)),7.1+(distance-13)*.29,distance)
   aim.set(0,1.45,-1.32)
  }
  const k=!cameraInit||reduceMotion?1:1-Math.exp(-dt*(place==='cabin'?14:5.9))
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
  if(home&&!(place==='dog'&&(selected===2||selected===3)))chaseTime+=dt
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
  const overview=home&&(place==='kennel'||place==='dog'||place==='yard'&&homeEye.x>3.2)
  yard.update(weatherTime.value,indoor,overview)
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
