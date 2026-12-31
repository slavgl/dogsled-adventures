// Long Lake. Places, letter bag, and story all share the same open-world coordinates.
const winterPost=(()=>{
 const towns=settlements,stock=0x54332c,snow=0xf1f3ff
 const pole=new T.CylinderGeometry(.5,.5,1,9)
 const flagGlass=new T.MeshBasicMaterial({color:0xffce67})
 const stationObjects=[]
 function block(X,D,r,low=false){const p={X,D,r,building:true,low};trunks.push(p);cabinPosts.push(p)}
 // Six hewn pine surfaces and four sawn ends share an atlas. Bake the
 // tight contact shadows between courses, leaving the round faces sunlit.
 const pine=texture(1024,(c,n)=>{
  let seed=482
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  for(let j=0;j<6;j++){
   c.save();c.translate(0,128*j)
   const g=c.createLinearGradient(0,0,0,128)
   for(const [y,col] of [[0,'#391710'],[.16,'#a26138'],[.32,'#df9d61'],[.56,'#bb7444'],[.78,'#834325'],[.94,'#401f16'],[1,'#261110']])g.addColorStop(y,col)
   c.fillStyle=g;c.fillRect(0,0,n,128)
   const knots=Array.from({length:4},(_,i)=>[60+i*250+rand()*135,32+rand()*64])
   for(let i=0;i<122;i++){
    let y=rand()*128
    c.beginPath()
    for(let x=0;x<=n;x+=4){
     let v=y+2*sin(x*.026+y*.08)+1.1*sin(x*.061)+rand()
     for(const [a,b] of knots)v+=Math.sign(y-b)*9*Math.exp(-((x-a)**2/2600+(y-b)**2/500))
     c.lineTo(x,v)
    }
    c.lineWidth=.4+rand()*1.5;c.strokeStyle=rand()<.55?'#461b0f40':'#ffd18b30';c.stroke()
   }
   for(const [a,b] of knots)for(let r=1;r<=5;r++){
    c.beginPath();c.ellipse(a,b,r*4,r*1.6,.02,0,2*PI);c.strokeStyle='#582713aa';c.stroke()
   }
   // Silvered grain, deep checks and old water streaks along each log.
   for(let i=0;i<38;i++){
    const x=rand()*n,y=rand()*128
    c.fillStyle=i%3?'#bfc1b21c':'#291a1629'
    c.beginPath();c.ellipse(x,y,25+rand()*153,1+rand()*6,.015*sin(i),0,PI*2);c.fill()
   }
   for(let i=0;i<5;i++){
    const x=rand()*n,y=21+rand()*85
    c.fillStyle='#301a16a1';c.beginPath();c.moveTo(x-81,y+2);c.lineTo(x,y-2)
    c.lineTo(x+118,y+3);c.lineTo(x+12,y+1);c.fill()
   }
   c.fillStyle='rgba(48,19,15,'+(j*.068)+')';c.fillRect(0,0,n,128);c.restore()
  }
  for(let i=0;i<4;i++){
   c.save();c.translate(128+i*256,896)
   c.fillStyle='#673723';c.fillRect(-128,-128,256,256)
   c.fillStyle=['#dfaa6f','#ca925c','#eec087','#c78752'][i]
   c.beginPath();c.arc(0,0,109,0,2*PI);c.fill();c.clip()
   for(let r=4;r<128;r+=3+rand()*6){
    c.beginPath();c.ellipse(9-i*6,-7,r,r*.91,.32,0,2*PI);c.strokeStyle='#6a341780';c.lineWidth=rand()*3;c.stroke()
   }
   for(let j=0;j<4;j++){
    c.rotate(rand()*4);c.beginPath();c.moveTo(118,-4);c.lineTo(40+rand()*59,1);c.lineTo(115,5);c.fillStyle='#492311';c.fill()
   }
   c.restore()
  }
 })
 pine.anisotropy=4
 const timbers=Array.from({length:6},(_,j)=>{
  const geo=new T.CylinderGeometry(.5,.5,1,16).rotateZ(PI/2)
  const {position:p,normal,uv}=geo.attributes
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
   if(Math.abs(normal.getX(i))>.9)uv.setXY(i,((j+(x>0?1:0))%4+.5+.91*z)/4,(.5+.91*y)/4)
   else uv.setXY(i,.5+x*.99,1-(j+.5-y*.96)/8)
  }
  return geo
 })
 const pineFinish=[0xffedda,0xe8c6ae,0xffdeb5,0xcfb9b0].map(color=>new T.MeshLambertMaterial({color,map:pine,emissiveMap:pine,emissive:0xffffff,emissiveIntensity:.075}))
 const panes=new T.MeshBasicMaterial({map:texture(128,(c,n)=>{
  const light=c.createRadialGradient(67,91,2,65,72,83)
  light.addColorStop(0,'#fffddd');light.addColorStop(.52,'#ffce72');light.addColorStop(1,'#b34415')
  c.fillStyle=light;c.fillRect(0,0,n,n)
  for(let j=0;j<3;j++){
   c.fillStyle='#86290845';c.beginPath();c.moveTo(0,0);c.lineTo(36-j*7,0);c.quadraticCurveTo(29,55,10,83);c.lineTo(24,128);c.lineTo(0,128);c.fill();c.translate(n,0);c.scale(-1,1)
  }
 })})
 // Use the local height for snow-line staining and world space to
 // stagger worn patches across houses that share a timber texture.
 function patina(material,boards){
  material.customProgramCacheKey=()=>boards?'paintedWood':'logWood'
  material.onBeforeCompile=shader=>{
   shader.uniforms.patina={value:weatherNoise}
   shader.vertexShader='varying vec4 woodPos; varying float localBoard;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    localBoard=position.x; woodPos=vec4((modelMatrix*vec4(position,1.)).xyz,position.y);
   `)
   shader.fragmentShader='varying vec4 woodPos; varying float localBoard; uniform sampler2D patina;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 p=vec2(woodPos.x+.81*woodPos.z,woodPos.w);
    float damp=1.-smoothstep(.1,1.05,p.y);
    float wash=texture2D(patina,p*vec2(.018,.007)).r;
    float fleck=texture2D(patina,p*vec2(.084,.16)).g;
    float grain=texture2D(patina,p*vec2(.026,.49)).b;
    float worn=smoothstep(.58,.87,.57*wash+.26*fleck+.17*grain);
    float exposed=1.-smoothstep(.52,.78,diffuseColor.b);
    vec3 wood=diffuseColor.rgb;
    ${boards?`
    float scraped=(1.-smoothstep(.18,.78,abs(localBoard)))*(1.-smoothstep(.2,.42,p.y));
    wood=mix(wood,vec3(.33,.17,.086),.72*worn+.42*scraped);
    wood*=.75+.27*grain+.15*fleck;
    `:`
    wood=mix(wood,vec3(dot(wood,vec3(.3,.55,.15))),.17+.48*wash);
    wood*=.94+.14*grain;
    `}
    diffuseColor.rgb=mix(diffuseColor.rgb,wood*(1.-.42*damp-.21*wash),exposed);
   `)
  }
  return material
 }
 const oldPaint=patina(enamelPaint.clone(),true)
 pineFinish.forEach(m=>patina(m,false))
 function izba(town,id,k,dx,dd,yaw){
  const X=town.X+dx,D=town.D+dd
  const h=group(town.root,dx,surfaceHeight(X,D),-dd)
  h.rotation.y=yaw
  const paint=k?[0x306063,0xa84a2d,0x546832,0x47718c,0x975336][(id+k)%5]:town.color
  h.scale.set(k?.83+.125*cos(id+4*k):1.16,k?.89+.18*sin(k*1.45):1.09,k?.91:1.06)
  const b=(...args)=>part(h,...args)
  function log(x,y,z,len,j,across=false,dia=.312){
   const m=b(stock,x,y,z,len,dia,dia,timbers[(k+j*5+id)%6])
   m.material=pineFinish[(id+k)%4]
   if(across)m.rotation.y=PI/2
  }
  b(0x381f1a,0,1.05,0,5.78,3.55,4.74)
  for(let j=0;j<21;j++){
   const y=.02+j*.26
   for(const side of [-1,1]){
    log(0,y,2.4*side,j<11?6.5+.12*sin(31*j+k):Math.max(.38,(5.4-y)*2.5),j)
    if(j<11)log(side*2.91,y+.13,0,5.5+.11*cos(j*7),j+2,true)
   }
   if(j>=11)b(0x341813,0,y,0,Math.max(.3,(5.36-y)*2.5),.27,4.76)
  }
  for(const q of [-1,1]){
   for(let j=0;j<3;j++)log(q*(.74+j*1.04),4.62-j*.82,0,6.19,j,true,.24)
   for(let i=0;i<5;i++)b(snow,q*3.03,-.09,i-2,1.36,.55+.25*sin(i*3.6+k),1.7,ball)
  }
  gable(h,3.98,7.05,6.23)
  for(const side of [-1,1]){
   b(paint,side*1.75,4.01,3.13,4.51,.23,.11).rotation.z=-side*.67
   for(let j=0;j<11;j++)b(0xffeac8,side*(.24+.3*j),5.14-j*.24,3.2,.135,.135,.06).rotation.z=.78
   for(let j=0;j<12;j++)b(snow,side*3.49,2.49,j*.48-2.65,.042,.08+.29*(.5+.5*sin(j*35+id)),.045,cone).rotation.x=PI
   const u=1.78*side
   b(stock,u,1.76,2.565,1.37,1.56,.15)
   b(0xffbc69,u,1.76,2.655,1.06,1.27,.045).material=panes
   for(const q of [-1,1]){
    b(0xffdfac,u+q*.56,1.76,2.707,.067,1.38,.085)
    b(0xffdfac,u,1.76+q*.66,2.707,1.17,.065,.085)
    b(stock,u+q*.18,1.76,2.7,.041,1.27,.066)
    b(paint,u+q*.41,.934,2.69,.136,.25,.28)
   }
   b(stock,u,1.96,2.71,1.08,.065,.065)
   b(paint,u,1.021,2.72,1.84,.116,.38)
   b(0xf8d197,u,2.39,2.72,1.63,.061,.18)
   for(const q of [-1,1]){
    b(paint,u+q*.75,1.76,2.62,.29,1.5,.11)
    b(0xffedbf,u+q*.75,1.76,2.70,.16,.16,.04).rotation.z=.78
   }
   b(paint,u,2.5,2.7,1.96,.16,.17)
   b(snow,u,2.62,2.72,2,.09,.23)
   b(snow,u,1.06,2.73,1.71,.105,.24)
   for(const z of [-1,1]){
    b(paint,side*3.09,1.63,z,.14,1.49,1.37)
    b(0xffbd73,side*3.18,1.63,z,.04,1.2,1.08).material=panes
    b(stock,side*3.22,1.63,z,.054,1.2,.072)
    b(stock,side*3.22,1.63,z,.054,.072,1.1)
   }
  }
  // Individual trades are readable from the yard even without the chart.
  if(k){
   b(paint,0,3.78,2.51,.92,.94,.14).rotation.z=PI/4
   b(0xffefd2,0,3.78,2.61,.61,.61,.08).material=panes
   for(const q of [-1,1])b(stock,0,3.78,2.68,.06,.64,.04).rotation.z=q*PI/2
  }else if(id===1){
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
   for(let j=0;j<6;j++)b(0xffedc2,1.78*q+.29*(j-2.5),.91,2.81,.119,.134,.055).rotation.z=.785
  }
  b(paint,0,1.22,2.63,1.16,2.4,.15)
  for(let j=-2;j<=2;j++)b(j%2?0x803e1e:0x934a29,j*.184,1.3,2.723,.178,1.95,.053)
  for(const q of [-1,1]){
   b(0xffdb98,q*.508,1.34,2.746,.052,2.01,.06)
   b(0x261f1d,-.3,1.31+q*.65,2.76,.354,.056,.035)
  }
  b(stock,0,1.92,2.766,.538,.477,.065)
  b(brass,0,1.92,2.815,.434,.358,.04).material=panes
  b(stock,0,1.92,2.848,.034,.371,.034)
  for(let j=0;j<3;j++)b(stock,0,.28-j*.12,2.83+j*.24,1.64,.17,.47)
  b(brass,.34,1.31,2.805,.095,.095,.07,ball)
  b(0x76574a,1.31,4.8,-1,.56,2.06,.58)
  b(snow,1.31,5.83,-1,.76,.16,.73)
  for(let j=0;j<5;j++)b(snow,(j-2)*1.3,-.09,-2.46,2.3,.72,1.48,ball)
  // A covered stoop, turned posts and the carved linen trim on the eaves.
  if(k%2===0){
   b(stock,0,.12,3.51,2.38,.27,1.97)
   for(const q of [-1,1]){
    b(stock,q*1.02,1.29,4.13,.145,2.52,.145,pole)
    for(const level of [.51,1.98,2.23])b(paint,q*1.02,level,4.13,.208,.16,.21,pole)
    b(paint,q*.65,2.69,3.52,1.47,.16,2.18).rotation.z=-q*.39
    b(snow,q*.65,2.82,3.52,1.53,.14,2.24).rotation.z=-q*.39
    beam(h,stock,[q*1.01,1.82,4.16],[q*.46,2.52,4.16],.08)
   }
   b(stock,0,.067,4.63,1.78,.17,.32)
  }
  for(const q of [-1,1]){
   for(let j=0;j<9;j++){
    b(0xffe8be,q*(.33+.345*j),4.94-.274*j,3.21,.063,.24,.065)
    b(paint,q*1.78+.188*(j-4),2.67,2.69,.125,.127,.091).rotation.z=.785
   }
   if(k%2)for(let j=0;j<6;j++){
    const z=j*.78-2
    b(snow,q*3.32,2.81,z,.55+.24*sin(j*4),.34,.97,ball)
   }
  }
  for(let j=0;j<4;j++)for(let l=0;l<5-j;l++){
   b(j%2?0x945832:stock,-2.48+.26*l+.13*j,.11+.198*j,2.96,.244,.84,.244,pole).rotation.x=PI/2
   b(0xcf985e,-2.48+.26*l+.13*j,.11+.198*j,3.394,.201,.025,.201,pole).rotation.x=PI/2
  }
  b(snow,-1.94,.87,3,1.03,.24,1.01,ball)
  for(const q of [-1,1]){
   b(snow,q*1.77,4.21,0,4.64,.255,6.42).rotation.z=-q*.67
   b(snow,q*1.77,4.22,3.192,4.68,.33,.28,ball).rotation.z=-q*.67
   for(let i=0;i<8;i++)b(snow,q*3.53,2.76,i*.8-2.8,.37,.22+.095*sin(i*5+k),1.2,ball)
  }
  b(snow,0,5.56,0,.69,.39,6.5,ball)
  // Worn tread edges and a patch of snow left at either end.
  const front=k%2?3.556:4.796
  b(0x986b48,0,k%2?.117:.145,front,1.71,.029,.032)
  for(const side of [-1,1]){
   b(snow,.755*side,k%2?.123:.155,front-.145,.35,.087,.3,ball)
   for(let i=0;i<3;i++){
    const y=.64+i*.65
    b(0x251d19,side*.52,y,2.785,.029,.029,.018,ball)
   }
   if(side>0)b(0x422a1d,side*.35,1.31,2.761,.092,.246,.022)
  }
  finishScenery(h)
  for(const part of h.children)if(part.material===enamelPaint)part.material=oldPaint
  if(k%2===0)block(X+3.91*h.scale.z*sin(yaw),D-3.91*h.scale.z*cos(yaw),1.53)
  for(const a of [-2.25,0,2.25])for(const z of [-1.68,0,1.68])
   block(X+a*cos(yaw)+z*sin(yaw),D+a*sin(yaw)-z*cos(yaw),2.17)
  if(k%2===0)for(let n=0;n<5;n++){
   const wisp=new T.Sprite(new T.SpriteMaterial({map:soft,color:0xffecdd,transparent:true,depthWrite:false}))
   h.add(wisp);town.smoke.push(wisp)
  }
 }
 // Garment rings follow shoulders, waist, cuffs and hems. Surface colour
 // and stitching are part of the mesh so they can batch with the boots.
 function tailored(parent,rings,n=20,wrinkle=.003){
  const p=[],cols=[],idx=[],uv=[]
  for(let j=0;j<rings.length;j++){
   const [y,w,d,z,tone]=rings[j]
   for(let i=0;i<=n;i++){
    const a=(i/n-.5)*2*PI
    const fold=wrinkle*(sin(7*a+y*12)+.6*cos(11*a-y*17))
    p.push((w+fold)*sin(a),y+fold*.63,z+(d+fold)*cos(a))
    const color=new T.Color(tone).multiplyScalar(1+fold*15)
    cols.push(color.r,color.g,color.b);uv.push(i/n,(y-rings[0][0])/(rings.at(-1)[0]-rings[0][0]))
    const k=p.length/3-1
    if(j&&i)idx.push(k-n-2,k-n-1,k-1,k-1,k-n-1,k)
   }
  }
  const geo=new T.BufferGeometry()
  for(const [name,data,m] of [['position',p,3],['color',cols,3],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(data,m))
  geo.setIndex(idx);geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,enamelPaint);parent.add(mesh)
  return mesh
 }
 function seam(o,tint,r,...pts){
  const line=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)))
  part(o,tint,0,0,0,1,1,1,new T.TubeGeometry(line,14,r,6))
 }
 const hairTones=[0x988879,0x793c26,0x693925,0x3d2627,0xc5b7a3]
 function faceMap(id){
  const map=texture(512,(c,n)=>{
   const hue=['#efb895','#f3bc99','#da997b','#de9974','#e3ad89'][id]
   c.fillStyle=hue;c.fillRect(0,0,n,n)
   const stroke=(color,size,x,y,X,Y,u,v)=>{
    c.strokeStyle=color;c.lineWidth=size;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(X,Y,u,v);c.stroke()
   }
   const oval=(x,y,a,b,color)=>{
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);c.fill()
   }
   c.lineCap='round'
   for(const side of [-1,1]){
    c.save();c.translate(256,0);c.scale(side,1)
    const g=c.createRadialGradient(53,292,0,53,292,45)
    g.addColorStop(0,'#d55545b5');g.addColorStop(1,'#e77d5500')
    c.fillStyle=g;c.fillRect(4,233,99,100)
    stroke('#8e493444',24,24,230,39,210,59,225)
    stroke(['#6a5345','#7d3826','#532d24','#472629','#786356'][id],10,22,204+id,38,186,59,202)
    oval(36,240,14,12,'#ffe6c7')
    oval(35,240,8.4,12,['#365563','#426248','#315060','#6e4227','#4c6263'][id])
    oval(35,240,5,8,'#251c1e');oval(32,236,2.6,3,'white')
    stroke('#422326',5,21,240,35,216,52,234)
    stroke('#813c305e',2,27,258,41,265,49,254)
    if(id===0||id===4){
     stroke('#89362266',2,51,241,57,240,62,234)
     stroke('#89362255',2,51,245,58,244,61,248)
     stroke('#a15a404d',2,16,300,24,304,26,323)
    }
    if(id===1||id===3)for(let j=0;j<16;j++)oval(14+42*terrainRandom(j,id),269+terrainRandom(id,j)*22,1.3,1.9,'#93493685')
    c.restore()
   }
   stroke('#ab5245',13,235,374,256,395,277,374)
   stroke('#652620',5,234,371,256,392,278,370)
   stroke('#fbb99a',2,249,389,256,391,262,389)
  })
  map.anisotropy=4
  return map
 }
 const homespun=enamelPaint.clone()
 homespun.onBeforeCompile=shader=>{
  shader.uniforms.yarn={value:weatherNoise}
  shader.vertexShader='varying vec3 woolPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwoolPos=position;')
  shader.fragmentShader='varying vec3 woolPos;uniform sampler2D yarn;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 uvKnit=vec2(woolPos.x+.62*woolPos.z,woolPos.y);
   vec3 thread=texture2D(yarn,uvKnit*.86).rgb;
   float fold=texture2D(yarn,uvKnit*vec2(.05,.15)).r;
   diffuseColor.rgb*=.66+.29*fold+.33*thread.b;
   diffuseColor.rgb+=vec3(.052,.045,.038)*smoothstep(.73,.96,thread.r)*max(0.,vNormal.y);
  `)
 }
 function villager(t,id,u,d,extra=false,role=''){
  const child=role==='child',elder=role==='elder',artist=role==='artist'
  const local=towns.indexOf(t)
  const man=id===2||id===4,skin=[0xefb895,0xf3bc99,0xda997b,0xde9974,0xe3ad89][id]
  const wool=[0xe8c698,0xf0b447,0xcc5231,0x216965,0xc8a766][id],coat=child?[0xf5ab32,0xda5151,0x35a5b5,0xdd6952,0x82ad49][local]:artist?0x365471:elder?0x644359:extra?[0x416453,0x935235,0x55435c,0x526079,0x715340][id]:t.color
  const hair=child?[0x774839,0xae7845,0x422b20,0x653229,0xa97a50][local]:elder?0xd1c6bc:hairTones[id],dark=0x322732
  const root=group(t.root,u,surfaceHeight(t.X+u,t.D+d),-d)
  const body=group(root,0,.78,0),head=group(body,0,.73,.033)
  const limbs=[],boots=[]
  const round=(o,c,x,y,z,w,h,d)=>part(o,c,x,y,z,w,h,d,ball)
  const scale=[.95,.99,1.07,.97,1.03][id]*(child?.64:elder?.91:extra?.96:1)
  root.scale.set(scale*[1,.92,1.09,.96,.99][id],scale,scale)
  head.scale.set(1,1+.045*(id-2),1)
  if(child)head.scale.setScalar(1.29)
  if(elder)body.rotation.x=.16
  // Profiled jaw, cheeks, forehead, winter flush and hand-painted eyes.
  const face=tailored(head,[[-.141,.038,.057,.047,skin],[-.122,.078,.098,.024,skin],[-.078,.119,.13,.01,skin],[-.021,.141,.151,0,skin],[.058,.139,.149,-.003,skin],[.126,.113,.119,-.009,skin],[.168,.042,.074,0,skin]],36,0)
  face.material=new T.MeshLambertMaterial({map:faceMap(id)})
  tailored(head,[[-.028,.008,.01,.15,skin],[-.019,.02,.017,.157,skin],[-.007,.018,.021,.16,skin],[.014,.012,.015,.149,skin],[.051,.009,.008,.14,skin]],14,0)
  for(const q of [-1,1]){
   round(head,skin,q*.014,-.016,.157,.019,.016,.022)
   round(head,0x874838,q*.01,-.021,.166,.008,.005,.009)
  }
  round(head,hair,0,.02,-.058,.327,.345,.266)
  for(const q of [-1,1]){
   for(let i=0;i<4;i++){
    const lock=round(head,i===1&&id===0?0xbfb1a0:hair,q*(.112+.009*i),.042+.007*i,.076-.019*i,.044,.14+.025*cos(i+id),.052)
    lock.rotation.x=.34-.14*i;lock.rotation.z=q*.12
   }
   round(head,skin,.132*q,-.022,.011,.058,.087,.052)
   if(id===0||id===3){
    const lens=part(head,0x593521,.063*q,.022,.146,1,1,1,new T.TorusGeometry(.042,.0035,6,28))
    lens.rotation.y=.28*q
    beam(head,0x65422c,[q*.101,.025,.134],[q*.148,.012,.008],.005)
   }
   if(man){
    round(head,hair,.037*q,-.038,.14,.096,.039,.039).rotation.z=-.24*q
    for(let j=0;j<7;j++)round(head,hair,q*(.029+.014*j),-.09+.01*j,.095-.009*j,.059,.133-.009*j,.065)
   }
   if(id===1&&(!child||local%2))for(let j=0;j<11;j++)round(body,hair,.148*q+.012*sin(j*3),.718-j*.034,.087+.014*j,.071-j*.002,.073,.07)
  }
  if(id===0||id===3)beam(head,0x593521,[-.025,.027,.157],[.025,.027,.157],.006)
  if(man)round(head,hair,0,-.109,.066,.204,id===4?.17:.113,.129)
  const hat=artist?0x9b3031:child?[0x207685,0xffbe67,0x8e2e2a,0x452f5c,0x426098][local]:man?dark:id===1?0x903935:coat
  tailored(head,[[.071,.162,.175,-.006,hat],[.083,.182,.191,-.009,hat],[.132,.182,.185,-.016,hat],[.14,.168,.161,-.018,hat],[.19,.15,.146,-.04,hat],[.227,.112,.111,-.059,hat],[.241,.036,.036,-.076,hat],[.245,0,0,-.08,hat]],24)
  const rib=man?0x62493b:id===0?0xecd5b0:hat
  tailored(head,[[.067,.176,.188,-.008,rib],[.075,.186,.194,-.009,rib],[.126,.186,.195,-.011,rib],[.137,.174,.179,-.014,rib]],40,.001)
  for(let i=0;i<44;i++){
   const a=2*PI*i/44
   round(head,rib,.184*sin(a),.102,-.01+.192*cos(a),.017,.066+.004*sin(i*3),.015)
  }
  if(man)for(const q of [-1,1])round(head,0x4d3831,.16*q,.02,-.026,.071,.212,.174)
  else if(artist){
   round(head,hat,.035,.177,-.021,.45,.137,.403).rotation.z=-.18
   round(head,hat,.048,.241,-.022,.047,.044,.049)
  }else round(head,wool,0,.253,-.087,.115,.11,.113)
  if(child)for(const q of [-1,1])round(head,0xffe4bb,q*.152,.008,-.006,.09,.141,.149)
  if(elder)round(head,hair,0,.034,-.143,.23,.224,.218)
  // Fur-lined parka with separate placket, woven bands and brass toggles.
  const bottom=man?-.147:-.29
  tailored(body,[[bottom,.26,.191,0,stock],[bottom+.014,.288,.202,0,wool],[bottom+.038,.289,.204,0,wool],[bottom+.06,.288,.204,0,coat],[.036,.24,.178,0,coat],[.091,.227,.175,0,coat],[.125,.237,.185,0,coat],[.29,.246,.186,0,coat],[.45,.26,.17,0,coat],[.501,.24,.162,0,coat],[.54,.17,.14,0,coat],[.566,.127,.107,0,wool]],24,.0045)
  seam(body,stock,.011,[0,bottom+.04,.206],[0,.077,.184],[0,.32,.192],[0,.48,.17])
  for(let j=0;j<4;j++){
   part(body,brass,0,.17+j*.083,.196,.087,.014,.018)
   round(body,stock,.032,.17+j*.083,.208,.023,.025,.021)
  }
  for(const q of [-1,1]){
   const boot=group(root,.124*q,.77,0)
   const shin=group(boot,0,-.354,0)
   boot.shin=shin;boots.push(boot)
   tailored(boot,[[-.42,.067,.076,0,dark],[-.373,.087,.09,.005,dark],[-.326,.092,.09,0,dark],[-.29,.084,.083,0,dark],[-.11,.105,.11,0,dark],[.055,.099,.11,0,dark]],14)
   round(shin,dark,0,-.018,.008,.168,.158,.183)
   tapered(shin,stock,[0,-.044,0],[0,-.355,0],.099,.081)
   part(shin,0x987459,0,-.09,0,.204,.04,.205,pole)
   round(shin,0x412925,0,-.343,.037,.195,.155,.307)
   round(shin,0x221e22,0,-.392,.039,.201,.056,.322)
   finishScenery(boot);finishScenery(shin)
   const upper=group(body,q*.214,.438,0),lower=group(upper,q*.058,-.281,0)
   limbs.push({upper,lower,q})
   round(upper,coat,q*.031,-.129,0,.185,.406,.218)
   tailored(lower,[[-.273,.075,.076,0,wool],[-.232,.084,.086,0,wool],[-.213,.091,.088,0,coat],[-.026,.092,.098,0,coat],[.042,.076,.082,0,coat],[.077,.012,.017,0,coat]],14)
   round(lower,stock,0,-.33,.009,.127,.197,.147)
   round(lower,stock,-q*.054,-.312,.041,.053,.093,.071)
   finishScenery(upper);finishScenery(lower)
  }
  // Wrapped scarf, folded pockets and a line of contrasting stitching.
  tailored(body,[[.45,.192,.168,.02,wool],[.471,.23,.206,.025,wool],[.51,.224,.199,.019,wool],[.518,.219,.191,.021,0xf6d8a3],[.527,.226,.195,.022,wool],[.566,.216,.192,.02,wool],[.573,.197,.171,.019,wool],[.612,.18,.16,.02,wool],[.62,.127,.105,.02,wool]],30,.002).rotation.z=.055
  for(const q of [-1,1]){
   const flap=part(body,coat,q*.149,.094,.15,.124,.048,.037,pack)
   flap.rotation.y=q*.5;flap.rotation.z=q*.26
   seam(body,stock,.005,[q*.09,.054,.18],[q*.14,.069,.163],[q*.20,.091,.121])
   if(q>0)for(let i=0;i<7;i++)part(body,wool,.039,.135+.043*i,.192,.005,.018,.006)
  }
  part(body,wool,.132,.329,.188,.105,.299,.045).rotation.z=.19
  for(let j=0;j<4;j++)part(body,stock,.16,.192+j*.023,.213,.107,.006,.009).rotation.z=.19
  if(!id||id===2||id===3){
   seam(body,stock,.019,[-.23,.489,.1],[0,.25,.213],[.21,.087,.113])
   part(body,0x83432b,.216,.018,.109,.191,.19,.119,pack)
   part(body,brass,.213,.042,.174,.036,.04,.008)
  }
  if(artist){
   // A small landscape facing the road on a folding wooden easel.
   const stand=group(root,.68,0,.32)
   stand.rotation.y=-.5
   for(const q of [-1,1])beam(stand,0x98603a,[q*.285,.01,0],[q*.075,1.39,0],.026)
   beam(stand,stock,[0,0,-.47],[0,1.24,0],.025)
   part(stand,0xa67446,0,.83,.025,.72,.044,.13)
   const canvas=texture(128,(c,n)=>{
    c.fillStyle=local===0?'#eba785':'#789fbb';c.fillRect(0,0,n,n)
    c.fillStyle='#ffe8a2';c.beginPath();c.arc(83,40,16,0,PI*2);c.fill()
    for(let i=0;i<3;i++){
     c.fillStyle=['#bdb2be','#7a8293','#fbebcd'][i]
     c.beginPath();c.moveTo(0,128)
     for(let x=0;x<=128;x+=4)c.lineTo(x,62+18*i+12*sin(x*.053+3*i)+4*sin(x*.182))
     c.lineTo(128,128);c.fill()
    }
    c.fillStyle='#274450'
    for(const x of [12,32,44,103,114])for(let j=0;j<3;j++){
     const y=44+24*sin(x)+j*14
     c.beginPath();c.moveTo(x,y);c.lineTo(x-10,y+36);c.lineTo(x+9,y+36);c.fill()
    }
   })
   const panel=new T.Mesh(new T.PlaneGeometry(.62,.48),new T.MeshLambertMaterial({map:canvas}))
   panel.position.set(0,1.095,.068);stand.add(panel)
   part(stand,stock,0,1.095,.03,.65,.51,.062)
   finishScenery(stand)
   const hand=limbs[1].lower
   beam(hand,0xbb8540,[0,-.49,0],[0,-.118,.224],.012)
   beam(hand,brass,[0,-.142,.208],[0,-.08,.247],.014)
   round(hand,0xc15729,0,-.069,.254,.033,.058,.032).rotation.x=.53
   const palette=limbs[0].lower
   round(palette,0xc4925c,0,-.328,.056,.296,.046,.218)
   for(let j=0;j<5;j++)round(palette,[0xb3412e,0xffd659,0x438284,0x3859a4,snow][j],.102*cos(j),-.353,.056+.074*sin(j),.043,.017,.033)
   finishScenery(hand);finishScenery(palette)
  }
  if(elder){
   const staff=limbs[1].lower
   beam(staff,0x694531,[0,-.264,.008],[0,-1.212,.007],.021)
   beam(staff,0x9c7542,[0,-.271,-.09],[0,-.271,.077],.024)
   finishScenery(staff)
  }
  finishScenery(body);finishScenery(head)
  root.traverse(o=>{if(o.material===enamelPaint)o.material=homespun})
  shadow(root,.85,.65,.43)
  const breath=new T.Sprite(new T.SpriteMaterial({map:soft,color:0xfff3e9,depthWrite:false,transparent:true}))
  head.add(breath)
  return {root,head,body,boots,limbs,breath,extra,u,d,id,role}
 }
 function greet(actor,t,now,range){
  const {root,head,body,boots,limbs,breath,extra,u,d,id}=actor
  root.visible=range<78
  if(!root.visible)return
  const child=actor.role==='child',elder=actor.role==='elder',artist=actor.role==='artist'
  const w=now+id*2.347+u
  // Pause at each end of the walk. The child catches up a little late.
  const family=child||actor.role==='parent'
  const lead=actor.parent||actor
  const lap=((now+lead.u+lead.id*2.347-(child?.48:0))%15+15)%15
  const direction=lap<7.5?1:-1,progress=lap%7.5
  const stride=family?direction*(2*T.MathUtils.smoothstep(progress,0,5.6)-1):0
  const walking=family?T.MathUtils.smoothstep(progress,0,1.3)*(1-T.MathUtils.smoothstep(progress,4.3,5.6)):0
  root.position.x=u+stride*1.81
  guardPoint(t.X+root.position.x,t.D+d,child?.26:.39)
  if(extra)root.position.y=surfaceHeight(t.X+root.position.x,t.D+d)
  const footPhase=(child?17:11)*stride*direction
  const shift=walking*.031*cos(footPhase)+.012*sin(w*1.25)
  body.position.x=shift
  const yaw=artist?Math.atan2(-u,-d):family?Math.atan2(direction*walking,(child?1:-1)*(1-walking)+.04):Math.atan2(x-t.X-root.position.x,t.D+d-s)
  root.rotation.y+=angleGap(yaw,root.rotation.y)*.1
  const wave=(1-T.MathUtils.smoothstep(range,15,42))*(extra?0:T.MathUtils.smoothstep(sin(w*1.48),-.54,.11))
  body.rotation.z=-shift*.67+wave*.042
  body.rotation.y=.084*walking*sin(footPhase)+.06*wave
  body.position.y=.78+.006*sin(w*2.7)+walking*.018*abs(cos(footPhase))
  head.rotation.set(.047*cos(w*2.1),.19*sin(w*1.22)*(.5+walking),.043*sin(w*.91)-.066*wave)
  for(const [i,{upper,lower,q}] of limbs.entries()){
   const hi=i?0:wave,step=walking*q*sin(footPhase)
   const swing=walking*Math.max(0,-q*cos(footPhase))
   const boot=boots[i],shin=boot.shin
   const flex=.075+.53*swing*swing
   boot.rotation.x=.235*step-.5*flex
   shin.rotation.x=flex
   boot.position.y=.77-.02*step*step+.034*swing
   boot.rotation.z=-q*.022+.028*sin(w*1.25)
   upper.rotation.set(-.14-.29*step-.49*hi,0,q*(.135+.027*cos(w*2)+1.52*hi))
   lower.rotation.set(-.47-.105*sin(w*1.4+i)-.32*hi+.19*step,0,q*(1.22+.33*sin(6*w))*hi)
  }
  if(child){
   head.rotation.x=-.23+.096*sin(w*2)
   head.rotation.y=.38*sin(.82*w)
   body.position.y+=walking*.042*abs(sin(footPhase))
   limbs[0].upper.rotation.x-=(1-walking)*(.57+.25*sin(w*3))
  }
  if(elder){
   const lean=.5+.5*sin(w*.84)
   body.position.z=.046+.029*lean
   body.rotation.x=.044+.094*lean
   head.rotation.x-=.12
   limbs[1].upper.rotation.set(-.46,0,.18)
   limbs[1].lower.rotation.set(.30,0,-.18)
  }
  if(artist){
   const dab=.5+.5*sin(w*1.6)
   head.rotation.x=.14+.19*dab
   limbs[0].upper.rotation.set(-.28,0,-.13)
   limbs[0].lower.rotation.set(-1.22,0,.26)
   limbs[1].upper.rotation.set(-.52-.24*dab,0,.09)
   limbs[1].lower.rotation.set(-1.19+.65*dab,-.31,-.56-.31*dab)
  }
  const puff=(w*.45)%1
  breath.position.set(.061*puff,.04+.18*puff,.24+.46*puff)
  breath.scale.setScalar(.085+.31*puff);breath.material.opacity=.24*sin(PI*puff)
 }
 function district(t,id){
  const ivory=0xffe4b2,roof=0x355666,bronze=0x965731
  const house=(angle,r)=>{
   const u=r*sin(angle*PI/180),d=r*cos(angle*PI/180)
   const p=group(t.root,u,surfaceHeight(t.X+u,t.D+d),-d)
   p.rotation.y=-angle*PI/180
   return p
  }
  const obstacle=(o,r)=>block(t.X+o.position.x,t.D-o.position.z,r)
  function lit(o,x,y,z,w,h,d){
   const light=part(o,ivory,x,y,z,w,h,d)
   light.material=lampGlass
   return light
  }
  function onion(o,y,w){
   const points=[[0,0],[.54,0],[.9,.27],[1,.67],[.91,1.02],[.62,1.28],[.21,1.62],[0,2]]
   const geo=new T.LatheGeometry(points.map(([x,z])=>new T.Vector2(w*x,w*z)),28)
   part(o,0xf0a33a,0,y,0,1,1,1,geo)
   for(let j=0;j<10;j++){
    const a=j*.62832
    seam(o,brass,.027,...points.slice(1).map(([x,z])=>[w*x*cos(a),y+w*z,w*x*sin(a)]))
   }
   part(o,brass,0,y+w*2,0,.081,1.36,.081,pole)
   part(o,brass,0,y+w*2+.3,0,.66,.078,.078)
  }
  if(id===0){
   // Weatherboard sorting tower with a brass-faced clock.
   const o=house(-65,25)
   obstacle(o,2.65)
   part(o,stock,0,4.5,0,3.5,9,3.5)
   for(const y of [3.26,5.93,8.97]){
    part(o,roof,0,y,0,4.32,.23,4.32)
    part(o,snow,0,y+.14,0,4.35,.095,4.35)
    part(o,ivory,0,y-.17,0,3.99,.08,3.99)
   }
   for(const q of [-1,1])for(const sign of [-1,1])
    part(o,ivory,1.83*q,4.6,1.76*sign,.18,9.2,.18)
   for(let j=0;j<4;j++){
    const side=group(o);side.rotation.y=PI*.5*j
    for(let i=0;i<30;i++)part(side,stock,0,.12+i*.3,1.71,3.6,.345,.345,timbers[i%6]).material=pineFinish[1]
    for(const q of [-1,1])windowLight(side,q*.72,4.73,1.88,.84,1.65)
    part(side,brass,0,7.54,1.86,2.42,.15,2.42,pole).rotation.x=PI/2
    const dial=lit(side,0,7.54,1.969,2.13,.045,2.13)
    dial.geometry=new T.CylinderGeometry(.5,.5,1,40);dial.rotation.x=PI/2
    for(let k=0;k<12;k++)part(side,stock,.91*sin(k*PI/6),7.54+.91*cos(k*PI/6),2.008,.08,.18,.039).rotation.z=-k*PI/6
    beam(side,stock,[0,7.54,2.04],[.64,7.97,2.04],.105)
    beam(side,stock,[0,7.54,2.04],[-.47,7.87,2.04],.125)
    finishScenery(side)
   }
   part(o,roof,0,10.17,0,6.86,2.43,6.86,new T.ConeGeometry(.5,1,4)).rotation.y=PI/4
   part(o,snow,0,10.38,0,6.98,2.42,6.98,new T.ConeGeometry(.5,1,4)).rotation.y=PI/4
   part(o,stock,0,11.9,0,.109,2.6,.109,pole)
   part(o,0xba4322,.82,12.78,0,1.63,.78,.06);finishScenery(o)
   const mail=house(-106,9.8)
   obstacle(mail,1)
   part(mail,stock,0,.53,0,.26,1.35,.26)
   part(mail,0xb83824,0,1.32,0,.97,.86,.51,pack)
   part(mail,stock,0,1.46,.256,.61,.09,.049)
   part(mail,ivory,0,1.18,.265,.33,.22,.044)
   part(mail,snow,0,1.75,0,1.1,.21,.69,ball);finishScenery(mail)
  }else if(id===1){
   const o=house(-133,30)
   obstacle(o,3.4)
   for(let j=0;j<5;j++){
    const r=2.15-j*.207
    part(o,j%2?0xb84630:ivory,0,1+j*2,0,1,2.04,1,new T.CylinderGeometry(r-.207,r,1,16))
    if(j%2===0)part(o,stock,0,1+j*2,r-.07,.52,.92,.12)
   }
   part(o,roof,0,10.03,0,4,.23,4,pole)
   part(o,0xffdfac,0,10.91,0,2.39,1.62,2.39,pole).material=lampGlass
   for(let j=0;j<10;j++){
    const a=j*PI/5
    part(o,stock,1.21*cos(a),10.94,1.21*sin(a),.095,1.8,.095,pole)
   }
   part(o,roof,0,12.27,0,3.86,1.35,3.86,cone)
   part(o,snow,0,12.44,0,3.86,1.35,3.86,cone)
   finishScenery(o)
  }else if(id===2){
   // A clinker boat laid up for winter, on wooden cradles.
   const o=house(-103,15)
   obstacle(o,3.6)
   for(let k=-7;k<=7;k++){
    const u=k/7,z=1.21*(1-u*u*.94)
    for(const side of [-1,1])for(let j=0;j<5;j++){
     const b=part(o,[stock,0x984c24,0xa55327,roof,snow][j],k*.5,.53+.18*j+u*u*.63,side*z*(.53+j*.128),.62,.2,.19)
     b.rotation.y=side*u*.52;b.rotation.z=.31*u
    }
    part(o,0xbd8048,k*.5,1.01+.63*u*u,0,.42,.11,1.65*z)
   }
   for(const q of [-1,1]){
    part(o,stock,q*2,.31,0,.21,.32,3)
    for(const j of [-1,1])beam(o,stock,[q*2,0,j*1.38],[q*2,.92,j*.47],.16)
   }
   part(o,stock,.43,4.29,0,.16,7,.16,pole)
   beam(o,stock,[-3.5,1.79,0],[.43,7.52,0],.041)
   beam(o,stock,[3.5,1.79,0],[.43,7.52,0],.041)
   part(o,0xc54924,1.06,7.35,0,1.27,.57,.04);finishScenery(o)
  }else if(id===3){
   const o=house(127,27)
   obstacle(o,3.74)
   for(let j=0;j<22;j++){
    const r=1.08+4.49*Math.exp(-j*.21)
    part(o,j%2?0x964930:0xb0653b,0,j*.4+.21,0,r,.405,r,pole)
   }
   part(o,snow,0,8.85,0,1.47,.2,1.47,pole)
   part(o,stock,0,1.04,2.45,1.87,2.09,.38)
   lit(o,0,.96,2.66,1.52,1.33,.16)
   for(let j=-3;j<=3;j++)part(o,stock,j*.215,.96,2.81,.053,1.51,.074)
   for(let j=-5;j<=5;j++){
    const col=[0xff7c43,0x2dc4bb,0xe6b337][(j+6)%3]
    const h=4.4+.058*j*j
    part(o,stock,j*.61,h,2.56,.038,.83,.039)
    part(o,col,j*.61,h-.56,2.56,.53,.64,.53,ball).material=new T.MeshBasicMaterial({color:col})
   }
   seam(o,stock,.045,[-3.3,6.48,2.56],[0,4.83,2.56],[3.3,6.48,2.56])
   for(const q of [-1,1])part(o,stock,q*3.3,3.25,2.56,.17,6.5,.17)
   finishScenery(o)
  }else{
   const o=house(-13,31)
   obstacle(o,4.66)
   part(o,0xe2c194,0,3.04,0,6.3,6.51,6.2)
   gable(o,7.1,7.61,7.51)
   for(let j=0;j<4;j++){
    const wall=group(o);wall.rotation.y=j*PI/2
    for(const q of [-1,1])windowLight(wall,q*1.91,3.86,3.19,.78,2.33)
    part(wall,stock,0,1.69,3.19,2.39,3.42,.24)
    for(const q of [-1,1])part(wall,0x476476,q*2.97,3.11,3.21,.26,6.36,.22)
    finishScenery(wall)
   }
   part(o,roof,0,8.29,0,3.14,3.7,3.14,pole)
   for(let i=0;i<12;i++){
    const a=PI*i/6
    lit(o,1.52*sin(a),9.26,1.52*cos(a),.32,1.17,.19).rotation.y=a
   }
   onion(o,9.85,2.06);finishScenery(o)
  }
  // Fence runs, split rails and snow caps follow the individual yards.
  const fence=group(t.root)
  for(const [k,site] of t.sites.entries()){
   const {u,d,a}=site
   const side=k%2?1:-1
   const posts=[]
   for(let j=0;j<6;j++){
    const U=u+side*4.7*cos(a)-sin(a)*(j-2)*1.34
    const D=d-side*4.7*sin(a)-cos(a)*(j-2)*1.34
    if(wayDistance(t.X+U,t.D+D)<4.6)break
    const y=surfaceHeight(t.X+U,t.D+D)
    part(fence,stock,U,y+.53,-D,.17,1.13,.17)
    part(fence,snow,U,y+1.13,-D,.28,.17,.28,ball)
    block(t.X+U,t.D+D,.92)
    if(j){
     const [x,h,z]=posts.at(-1)
     for(const level of [.32,.82,.93])beam(fence,level>.9?snow:bronze,[x,h+level,z],[U,y+level,-D],level>.9?.07:.123)
    }
    posts.push([U,y,-D])
   }
  }
  // Winter lanterns, wire and a row of piled parcels mark the public square.
  const glowMat=new T.MeshBasicMaterial({color:0xffab4b})
  const dots=new T.MeshBasicMaterial({color:0xffe9b3})
  const span=t.sites[0]
  const porch=house(span.a*180/PI,Math.hypot(span.u,span.d)-5.6)
  for(const side of [-1,1]){
   const X=t.X+porch.position.x+side*3.65*cos(span.a)
   const D=t.D-porch.position.z-side*3.65*sin(span.a)
   block(X,D,.84)
   part(porch,stock,side*3.65,2.05,0,.125,4.18,.125,pole)
   part(porch,snow,side*3.65,4.19,0,.21,.14,.21,ball)
   const g=group(porch,side*3.65,2.54,0)
   part(g,brass,0,0,.12,.39,.058,.42)
   lit(g,0,.27,.12,.294,.53,.306)
   part(g,stock,0,.59,.12,.68,.34,.68,cone)
   part(g,snow,0,.69,.12,.64,.26,.64,cone)
   finishScenery(g)
   const glow=new T.Sprite(new T.SpriteMaterial({map:soft,depthWrite:false,color:0xff9d3d,blending:T.AdditiveBlending}))
   glow.position.set(0,.27,.28);glow.scale.setScalar(2.62);g.add(glow)
   t.glows.push(glow)
  }
  seam(porch,stock,.02,[-3.65,4.07,0],[0,3.32,0],[3.65,4.07,0])
  for(let i=-8;i<=8;i++){
   const y=3.32+.75*(i/9)**2
   part(porch,stock,i*.4055,y-.055,0,.032,.137,.032,pole)
   part(porch,ivory,i*.4055,y-.166,0,.14,.197,.14,ball).material=i%2?dots:glowMat
  }
  for(let k=0;k<5;k++){
   const x=2.12+k%3*.54,y=k>2?.63:.23
   part(porch,k%2?bronze:t.color,x,y,0,.51,.44,.69)
   for(const j of [-1,1])part(porch,stock,x+j*.16,y,0,.031,.453,.7)
   if(k!==0)part(porch,snow,x,y+.224,0,.58,.103,.75,ball)
  }
  block(t.X+porch.position.x+2.66*cos(span.a),t.D-porch.position.z-2.66*sin(span.a),1.17)
  finishScenery(porch)
  finishScenery(fence)
 }
 function buildTown(t,id){
  t.root=group(scene,t.X,0,-t.D);t.smoke=[];t.glows=[]
  const sites=[
   [[-73,16],[78,19],[124,22],[-113,19],[95,29],[-60,31]],
   [[22,17],[112,21],[-123,17],[-53,20],[37,28],[145,29]],
   [[-14,16],[-84,23],[-133,18],[-43,25],[178,28],[5,31]],
   [[-18,15],[54,19],[103,16],[174,19],[4,30],[75,32]],
   [[-69,15],[6,20],[79,19],[-104,22],[-46,29],[44,31]]
  ][id]
  t.sites=sites.map(([deg,r],k)=>{
   const a=deg*PI/180,u=r*sin(a),d=r*cos(a)
   izba(t,id,k,u,d,-a+.095*sin(k*5+id))
   return {u,d,a}
  })
  district(t,id)
  const a=[-90,-50,-50,54,-49][id]*PI/180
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
  name.anisotropy=4
  const sign=new T.Mesh(new T.PlaneGeometry(2.69,.69),new T.MeshBasicMaterial({map:name}))
  sign.position.set(0,2.03,.14);plinth.add(sign)
  finishScenery(plinth)
  const resident=[-119,22,-13,-22,11][id]*PI/180
  t.actor=villager(t,id,7.7*sin(resident),7.7*cos(resident))
  const spot=t.sites[id===1?3:1]
  const parentId=[1,2,1,2,1][id]
  t.neighbour=villager(t,parentId,spot.u*.63,spot.d*.63,true,'parent')
  t.child=villager(t,1,spot.u*.63,spot.d*.63+.74,true,'child')
  t.child.parent=t.neighbour
  const lane=t.sites[2]
  const studio=id===0||id===3
  t.helper=villager(t,studio?3:id===2?0:4,lane.u*.54,lane.d*.54,true,studio?'artist':'elder')
  block(t.X+t.helper.u,t.D+t.helper.d,.66)
  block(t.X+t.actor.u,t.D+t.actor.d,1.18)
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
    const copy=m.clone();copy.onBeforeCompile=m.onBeforeCompile;copy.customProgramCacheKey=m.customProgramCacheKey;copy.transparent=true;copy.forceSinglePass=true
    t.paints.set(m,copy)
   }
   o.material=t.paints.get(m)
  })
  // Plant young firs in the spaces between yards, clear of doors and trail.
  const spots=[]
  for(let i=0;i<64;i++){
   const a=i*2.399+id,r=18+terrainRandom(i,id,721)*22
   const X=t.X+r*sin(a),D=t.D+r*cos(a)
   if(wayDistance(X,D)<6||cabinPosts.some(p=>Math.hypot(X-p.X,D-p.D)<p.r+3.4))continue
   const height=2.8+terrainRandom(i,id,166)*7.4
   spots.push(new T.Matrix4().makeRotationY(i).scale(new T.Vector3(height*.58,height,height*.58)).setPosition(X,surfaceHeight(X,D)+.48*height,-D))
   block(X,D,1.22)
  }
  for(const [g,m] of [[woodCores[0],corePaint],[forestCrowns[0],branchPaint]]){
   const grove=new T.InstancedMesh(g,m,spots.length)
   spots.forEach((matrix,i)=>grove.setMatrixAt(i,matrix))
   grove.castShadow=true;scene.add(grove)
   grove.visible=false
   ;(t.groves??=[]).push(grove)
  }
  stationObjects.push(t)
 }
 if(renderer.isWebGLRenderer)towns.forEach(buildTown)

 // Lash the actual consignment to the canvas bag below the handlebars.
 const packet=group(cargo,0,.58,-.49)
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
 for(const q of [-1,1]){
  part(tin,hide,q*.143,.111,0,.033,.226,.351,pack)
  part(tin,brass,q*.143,.168,.18,.046,.028,.008)
 }
 packet.visible=false
 let {step,west,rounds,track:checkpoint}=winter
 let lastSave=-10,active=false,dialog=false
 function save(track=null){
  checkpoint=track
  Object.assign(winter,{step,west,rounds,track,cleared:track?cleared:0})
  winterSave()
 }
 function captureTrip(){
  return Array.from({length:105},(_,i)=>{
   const length=(i-30)/10,p=follow((104-i)/10)
   return {x:p.x,d:p.d,a:p.a,length}
  })
 }
 function saveTrip(force=false){
  if(!active||dialog||!trail.length)return
  lastSave=time
  save(captureTrip())
 }
 addEventListener('pagehide',saveTrip)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)saveTrip()})
 function postalWay(){
  const a=origin(),b=job()[0]
  return winterWays.find(w=>w.i===Math.min(a,b)&&w.j===Math.max(a,b))
 }
 function formatDist(n){return n>=1000?(n/1000).toFixed(2)+' km':Math.ceil(n)+' m'}
 // A crossing is a sequence of numbered gates. Interpolate by trail
 // distance so reversed deliveries present the same gates in reverse.
 const radius=9
 let cleared=winter.cleared,lastRing=-10,paintedAt=-1
 function gates(){
  const way=postalWay()
  if(!way.gates){
   const n=Math.max(2,Math.round(way.metres/480))
   way.gates=Array.from({length:n},(_,i)=>{
    const at=(i+1)*way.metres/(n+1),f=way.segments.find(q=>q.start+q.l>=at)
    return {X:f.X+f.u*(at-f.start),D:f.D+f.v*(at-f.start)}
   })
   way.reverseGates=way.gates.slice().reverse()
  }
  return origin()===way.i?way.gates:way.reverseGates
 }
 // Keep a single numbered badge anchored over the actual clearing.
 // The level ground ring is drawn on both terrain meshes, including ice.
 const seals=new Map()
 const beacon=new T.Sprite(new T.SpriteMaterial({transparent:true,depthTest:false,depthWrite:false,fog:false,sizeAttenuation:false}))
 beacon.visible=false;beacon.renderOrder=50;beacon.center.set(.5,0)
 scene.add(beacon)
 function seal(n){
  if(!seals.has(n))seals.set(n,texture(256,c=>{
   c.fillStyle='#13283b';c.strokeStyle='#fff4d8';c.lineWidth=7
   c.shadowColor='#0e1a2cb3';c.shadowBlur=15;c.shadowOffsetY=6
   c.beginPath();c.moveTo(128,238);c.bezierCurveTo(115,214,37,166,37,107)
   c.arc(128,107,91,Math.PI,2*Math.PI);c.bezierCurveTo(219,166,141,214,128,238)
   c.fill();c.stroke();c.shadowColor='transparent'
   const g=c.createLinearGradient(0,41,0,179)
   g.addColorStop(0,'#fff0b6');g.addColorStop(1,'#ffb43f')
   c.fillStyle=g;c.beginPath();c.arc(128,107,76,0,2*PI);c.fill()
   c.fillStyle='#322620';c.font='bold 117px Georgia';c.textAlign='center'
   c.fillText(n,128,148)
  }))
  return seals.get(n)
 }
 const ringSteps=128,columns=new T.PlaneGeometry(1,1,ringSteps,1)
 const veil=new T.Mesh(columns,new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{clock:weatherTime,zone:postCircle},
  vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float clock;uniform vec4 zone;varying vec2 st;
   void main(){
    float glow=pow(1.-st.y,2.);
    float rays=pow(max(0.,cos(st.x*150.79645)),18.);
    float flutter=.5+.5*sin(clock*2.+st.x*87.965);
    gl_FragColor=vec4(1.,.71+.21*glow,.24+.24*glow,zone.w*glow*(.56+.43*rays*flutter));
   }`
 }))
 veil.visible=false;veil.renderOrder=5;veil.frustumCulled=false;scene.add(veil)
 let pinned=null
 function showGate(q){
  beacon.visible=!!q
  const d=q?distance(q):1e6
  const strength=1-T.MathUtils.smoothstep(d,86,146)
  veil.visible=strength>0
  postCircle.value.w=strength
  if(!q)return
  if(pinned!==q){
   pinned=q
   beacon.material.map=seal(cleared+1);beacon.material.needsUpdate=true
   postCircle.value.set(q.X,-q.D,radius,strength)
   const pos=columns.attributes.position
   for(let i=0;i<=ringSteps;i++){
    const angle=i*2*PI/ringSteps
    const X=q.X+radius*cos(angle),D=q.D+radius*sin(angle),y=worldSurface(X,D)
    pos.setXYZ(i,X,y+1.49,-D);pos.setXYZ(i+ringSteps+1,X,y-.18,-D)
   }
   pos.needsUpdate=true
  }
  const scale=Math.min(.112,42/Math.max(320,innerHeight)*2*Math.tan(camera.fov*PI/360))
  beacon.scale.setScalar(scale*(1+.21*strength))
  beacon.position.set(q.X,worldSurface(q.X,q.D)+1.4+.038*d,-q.D)
  beacon.material.opacity=.98-.16*T.MathUtils.smoothstep(d,140,410)
 }
 function ring(c,u,v,r,label,done,next){
  c.beginPath();c.arc(u,v,r,0,2*PI)
  c.fillStyle=done?'#387369':next?'#ffbc53':'#364f60'
  c.fill();c.strokeStyle=next?'#743815':'#fff2c7';c.lineWidth=1.1;c.stroke()
  c.font='bold 10px system-ui';c.textAlign='center';c.fillStyle=next?'#412319':'#fff5d0'
  c.fillText(done?'✓':label,u,v+3.5)
 }
 const tiles=new Map()
 function miniChart(route){
  const c=mini.getContext('2d'),zoom=.193
  c.setTransform(2,0,0,2,0,0)
  c.fillStyle='#e8d9b6';c.fillRect(0,0,96,96)
  // Cache relief by world grid cell. Only newly exposed edges need sampling.
  if(tiles.size>2600)tiles.clear()
  for(let i=Math.floor(x/20)-13;i<=Math.floor(x/20)+13;i++)
   for(let j=Math.floor(s/20)-13;j<=Math.floor(s/20)+13;j++){
    const u=48+(i*20-x)*zoom,w=48+(s-j*20)*zoom
    if((u-48)**2+(w-48)**2>2704)continue
    const key=i+65536*j
    if(!tiles.has(key)){
     const X=i*20,D=j*20,h=landHeight(X,D)
     const m=lakeMargin(X,D),edges=[]
     if(abs(m-1)<.67){
      for(let dx=-8;dx<=8;dx+=4)for(let dd=-8;dd<=8;dd+=4){
       const v=X+dx,w=D+dd,flow=drainage(v,w),bank=lakeMargin(v,w,flow)
       if(bank<.935||bank>1.085||shoreWall(v,w,bank,wayDistance(v,w),flow)<.49)continue
       edges.push([dx*zoom,-dd*zoom])
      }
     }
     tiles.set(key,{f:m<1?0:h>16?1:terrainRandom(i,j,6)>.59&&yardDistance(X,D)>42?2:3,edges})
    }
    const {f,edges}=tiles.get(key)
    if(f<2){c.fillStyle=f?'#c8b797':'#7aafb8';c.fillRect(u-2.1,w-2.1,4.3,4.3)}
    c.fillStyle='#465b65'
    for(const [du,dv] of edges)c.fillRect(u+du-.61,w+dv-.61,1.22,1.22)
    if(f===2&&!edges.length){c.fillStyle='#788d78';c.beginPath();c.moveTo(u,w-1.9);c.lineTo(u-1.5,w+1.5);c.lineTo(u+1.5,w+1.5);c.fill()}
   }
  c.lineWidth=1.7;c.strokeStyle='#984225';c.beginPath()
  for(const [X,D] of valley.journal.slice(-230))c.lineTo(48+(X-x)*zoom,48+(s-D)*zoom)
  c.stroke()
  const q=route[cleared]||target(),dx=(q.X-x)*zoom,dy=(s-q.D)*zoom
  const limit=Math.max(1,Math.hypot(dx,dy)/37),a=48+dx/limit,b=48+dy/limit
  if(limit===1){
   c.beginPath();c.arc(a,b,zoom*(route[cleared]?radius:19.5),0,2*PI)
   c.fillStyle='#f49e2066';c.fill();c.strokeStyle='#9c461d';c.lineWidth=1.4;c.stroke()
   if(Math.hypot(dx,dy)>14)ring(c,a,b,6,route[cleared]?cleared+1:'⌂',false,true)
  }else ring(c,a,b,8,route[cleared]?cleared+1:'⌂',false,true)
  c.save();c.translate(48,48);c.rotate(heading)
  c.beginPath();c.moveTo(0,-8);c.lineTo(5.7,6);c.lineTo(0,3.8);c.lineTo(-5.7,6);c.closePath()
  c.strokeStyle='#fff8dc';c.lineWidth=2.4;c.stroke();c.fillStyle='#a02e18';c.fill();c.restore()
  if(time-lastRing<1.2){
   c.beginPath();c.arc(48,48,9+(time-lastRing)*31,0,2*PI);c.strokeStyle='#367669';c.lineWidth=2;c.stroke()
  }
  if(b>19||abs(a-48)>10){
   c.fillStyle='#173749';c.font='bold 10px Georgia';c.textAlign='center';c.fillText('N',48,12)
  }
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
 function job(){return postbag[winter.mail]|| (step===5?after[rounds%5]:letters()[step])}
 function origin(){return winter.mail>=0?0:step===5?(rounds?after[(rounds-1)%5][0]:0):step?letters()[step-1][0]:0}
 function target(){return towns[job()[0]]}
 function distance(t){return Math.hypot(x-t.X,s-t.D)}
 function atDoor(){return cleared===gates().length&&distance(target())<=19.5&&v<.15&&!retreat&&!reversingHeld&&!reverseSpeed}
 const css=document.createElement('style')
 css.textContent=`
 #postHud{position:fixed;z-index:4;top:75px;left:clamp(12px,4vw,44px);width:clamp(80px,22vw,104px);padding:4px 4px 7px;background:#102335cf;border-radius:55px 55px 14px 14px;display:grid;gap:5px;text-align:center;line-height:1.2}
 #postHud strong{font:700 12px system-ui;display:block}
 #postHud span{display:block;font:600 11px system-ui;color:#ffe1ab}
 #postHud canvas{width:100%;height:auto;border-radius:50%;box-shadow:0 0 0 1px #ffdf9e}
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
 #postCard .cameo{width:83px;height:83px;border-radius:50%;border:3px solid #f6dfaf;outline:1px solid #ad8652}
 #postCard svg{width:66px;height:66px;flex-shrink:0;stroke:none}
 #postCard button{font:650 14px system-ui;border:1px solid #bfaa84;box-shadow:none;background:#fff7e6;color:#253c42;width:100%;border-radius:13px;margin-top:8px;min-height:44px;padding:11px 9px}
 #postCard button.primary{background:#a23d21;border-color:#8f3319;color:#fff7e6}
 #postCard canvas{width:100%;height:auto;border-radius:13px;background:#cedcca}
 #postCard .stamps{display:flex;gap:5px;margin:8px 0}
 #postCard .stamps b{flex:1;height:5px;background:#c9b692;border-radius:6px}
 #postCard .stamps b.done{background:#be512e}
 body.inPost header,body.inPost section,body.inPost footer,body.inPost>button{visibility:hidden}
 @media(max-height:520px){#postHud{top:57px;width:72px;left:3%}}
 `
 document.head.append(css)
 const box=document.createElement('div'),hud=document.createElement('button')
 box.id='postal';box.hidden=hud.hidden=true;hud.id='postHud';hud.setAttribute('aria-label','Open postal chart')
 box.setAttribute('role','dialog');box.setAttribute('aria-modal','true')
 hud.innerHTML='<canvas width="192" height="192" aria-hidden="true"></canvas><div><strong></strong><span></span></div>'
 document.body.append(hud,box)
 const mini=hud.firstChild,goal=hud.querySelector('strong'),line=hud.querySelector('span')
 const roam=$('#roam')
 function flatPortrait(i){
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
 // Use the same rig for the conversation portrait. Render once into a
 // small target, leaving the main camera, pose and framebuffer untouched.
 const photos=[]
 function portrait(i){
  if(!renderer.isWebGLRenderer)return flatPortrait(i)
  if(!photos[i]){
   const studio=new T.Scene(),bust=towns[i].actor.root.clone(true)
   const lens=new T.PerspectiveCamera(31,1,.1,6),size=224
   const out=new T.WebGLRenderTarget(size,size)
   out.texture.colorSpace=T.SRGBColorSpace
   const previous=renderer.getRenderTarget()
   try{
    studio.background=new T.Color([0x456374,0x365d65,0x9e6a42,0x476675,0x455064][i])
    bust.visible=true;bust.position.set(0,0,0);bust.rotation.set(0,.22,0);bust.scale.setScalar(1)
    bust.traverse(o=>{
     if(o.isSprite)o.visible=false
     if(o.isMesh){o.material=o.material.clone();o.material.opacity=1;o.material.transparent=false}
    })
    const keyLight=new T.DirectionalLight(0xffe1bb,2.21),rim=new T.DirectionalLight(0xffdea1,3)
    keyLight.position.set(-2,4,4);rim.position.set(4,2,-3)
    studio.add(bust,new T.HemisphereLight(0xfff5ef,0xa4b4cb,1.84),keyLight,rim)
    lens.position.set(.02,1.51,1.33);lens.lookAt(0,1.426,0)
    renderer.setRenderTarget(out);renderer.render(studio,lens)
    const raw=new Uint8Array(size*size*4),canvas=document.createElement('canvas')
    canvas.width=canvas.height=size
    const ctx=canvas.getContext('2d'),image=ctx.createImageData(size,size)
    renderer.readRenderTargetPixels(out,0,0,size,size,raw)
    for(let j=0;j<size;j++)image.data.set(raw.subarray(j*size*4,(j+1)*size*4),(size-1-j)*size*4)
    ctx.putImageData(image,0,0)
    photos[i]=canvas.toDataURL()
   }finally{
    renderer.setRenderTarget(previous);out.dispose()
    bust.traverse(o=>{if(o.isMesh)o.material.dispose()})
   }
  }
  return '<img class="cameo" alt="" src="'+photos[i]+'">'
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
   valley.openMap(false);dialog=true
   document.body.classList.add('inPost')
  }
  box.hidden=false;box.setAttribute('aria-label',title)
  box.innerHTML='<div id="postCard"><div class="band">Long Lake · Winter Post <span>'+(winter.mail>=0?'Parcel':step<5?'0'+(step+1)+' / 05':'Afterword')+'</span></div><div class="sheet"><h2>'+title+'</h2>'+body+'</div></div>'
  const sheet=box.querySelector('.sheet')
  if(winter.mail<0&&step<5&&title!=='Long Lake'){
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
 function launchPost(resume=false,fromYard=false){
  winter.where='road'
  homestead.leave()
  // A handoff starts with the dogs facing the open part of the next crossing.
  const from=towns[origin()],to=target()
  const a=fromYard?0:Math.atan2(to.X-from.X,to.D-from.D)
  returnMode='ready';close()
  mode='done';startRun()
  x=from.X;s=fromYard?homeD-3:from.D;streamTerrain(x,s)
  for(const f of trail){f.x=x+sin(a)*f.length;f.d=s+cos(a)*f.length;f.a=a}
  heading=viewYaw=a;lean=0;active=true;lastSave=-10
  if(resume===true&&checkpoint)restoreTrip(checkpoint)
  else {cleared=0;save(captureTrip())}
  lastRing=-10;paintedAt=-1
  $('#restart').textContent='Back to post'
  roam.textContent='Free roam'
  messageOnTrail(to.name)
 }
 function intro(){
  if(checkpoint){
   const here=checkpoint[30],to=target()
   return show('On the winter road',person(origin())+'<p>'+job()[1]+' for '+to.person+' in '+to.name+'.</p><div class="note">'+formatDist(Math.hypot(to.X-here.x,to.D-here.d))+' straight to the village. Your dogs are resting where you left them.</div>',
    [['Resume the crossing',()=>launchPost(true)],['Start again from '+towns[origin()].name,launchPost],['Back',close]])
  }
  if(step===5)return show('The winter post',person(0)+'<p>“You can stay for tea. But if you’re heading out, there’s a parcel on the bench.”</p><div class="note">Five lights lit · '+rounds+' extra deliveries</div>',
    [['Continue the errands',()=>dispatch(true)],['Replay The Fifth Light',()=>show('Start a new story?','<p>This will replace your completed route and errand count on this device.</p>',[['Keep progress',intro],['Start again',()=>{freeTrip=null;step=rounds=cleared=0;west=true;save();$('#newStory').hidden=true;go.textContent='New Game';hint.textContent='Carry the winter post across Long Lake.';intro()}]])],['Back',close]])
  if(step)return dispatch(true)
  show('The Fifth Light',person(0)+
   '<p>“My husband used to steer the last ferry home by five lights. One in each village. The ferry’s gone now, and last night I counted just four.”</p>'+
   '<div class="note">Vera packs a tin of medicine for Anya’s island clinic. Visit both numbered checkpoints in order, then brake at the clinic. Choose your own way between them.<br>Gull Isle · '+formatDist(postalWay().metres)+' · about '+Math.round(postalWay().metres/690)+' min</div>',
   [['Take the medicine →',launchPost],['See the five villages',()=>atlas(intro)],...(mode==='ready'?[['Free roam',()=>{close();startFree()}]]:[]),['Back',close]])
 }
 function dispatch(resume=false){
  const id=origin(),to=target(),from=towns[id]
  show(job()[1],person(id)+'<p>“'+job()[2]+'”</p><div class="note">'+from.name+' → '+to.name+' · '+formatDist(postalWay().metres)+' · about '+Math.round(postalWay().metres/690)+' min<br>Clear all '+gates().length+' checkpoints in order. Brake near '+to.name+' and tap the delivery button.</div>',
    [[(resume?'Resume from '+from.name:'Set out for '+to.name)+' →',launchPost],['See route map',()=>atlas(()=>dispatch(resume))],...(resume?[['Back',close]]:[])])
 }
 function handoff(){
  if(!atDoor())return
  winter.waxed=false
  const current=job(),id=current[0]
  if(winter.mail>=0){
   const index=winter.mail
   return show('Delivered · '+towns[id].name,person(id)+'<div class="note">'+current[1]+'</div><p>“'+current[4]+'”</p>',[['Return home',()=>{
    winter.done.push(index);winter.notes.push({index,at:Math.floor(winter.minutes/1440+1)*1440+420})
    winter.mail=-1;cleared=0;active=false;save();returnMode='ready';close();travelHome()
   }]])
  }
  const next=()=>{
   if(step===5)rounds++
   else step++
   cleared=0;save()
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
  show('Long Lake', '<canvas width="600" height="568" aria-label="Postal chart of Long Lake"></canvas><p class="note">Enter each numbered circle in order, then deliver to '+t.name+'. Gold marks your next stop. The red arrow is your team.</p>',[[inRun?'Back to the sled':'Back to the letter',back],...(inRun?[['Return home · '+returnTime()+' min',()=>{returnMode='ready';close();travelHome()}]]:[])])
  const c=box.querySelector('canvas').getContext('2d')
  c.scale(2,2)
  const scale=Math.min(.106,125/Math.max(1,abs(from.X-307.2)),109/Math.max(1,abs(from.D-1020)))
  const pt=(X,D)=>[150+(X-307.2)*scale,142+(1020-D)*scale]
  if(!relief||relief.scale!==scale){
   relief=document.createElement('canvas');relief.width=300;relief.height=284;relief.scale=scale
   const g=relief.getContext('2d')
   // At district scale show the post network and ridgelines, not every
   // tiny tarn. The detailed, north-up chart remains available in free roam.
   g.fillStyle='#ede2c5';g.fillRect(0,0,300,284)
   for(let j=0;j<284;j++)for(let i=0;i<300;i++){
    const paper=terrainRandom(i,j,7)
    g.fillStyle='rgba(106,79,42,'+paper*.077+')'
    g.fillRect(i,j,1,1)
   }
   g.lineWidth=.55;g.strokeStyle='#ac9d7b66'
   const spacing=Math.max(24,scale*300)
   for(let i=-7;i<=7;i++){
    g.beginPath();g.moveTo(150+spacing*i,0);g.lineTo(150+spacing*i,284);g.stroke()
    g.beginPath();g.moveTo(0,142+spacing*i);g.lineTo(300,142+spacing*i);g.stroke()
   }
   for(let i=6;i<296;i+=10)for(let j=8;j<281;j+=10){
    const X=307.2+(i-150)/scale,D=1020+(142-j)/scale
    const h=landHeight(X,D),p=terrainRandom(i,j,67)
    if(wayDistance(X,D)<85||yardDistance(X,D)<100)continue
    const y=j+5*p,x=i+5*terrainRandom(i,j,29)
    if(h>39&&p>.21){
     g.fillStyle='#938c744e';g.strokeStyle='#746f5fac'
     g.beginPath();g.moveTo(x-7,y);g.lineTo(x,y-9);g.lineTo(x+8,y)
     g.stroke();g.lineTo(x,y-5);g.fill()
    }else if(p>.64){
     g.fillStyle='#4e725997'
     for(let n=0;n<3;n++){
      const a=x+4*n,b=y+2*sin(n*3+p*5)
      g.beginPath();g.moveTo(a,b-5);g.lineTo(a-2.2,b);g.lineTo(a+2.2,b);g.fill()
     }
    }
   }
   const center=pt(towns[1].X,towns[1].D)
   g.fillStyle='#8ab2b7';g.beginPath();g.ellipse(...center,10,14,.4,0,2*PI);g.fill()
   g.lineWidth=1;g.strokeStyle='#ac8856';g.strokeRect(4,4,292,276)
  }
  c.drawImage(relief,0,0)
  const [u,w]=pt(from.X,from.D)
  c.lineCap='round'
  if(inRun){
   c.strokeStyle='#f5f2db';c.lineWidth=1.6;c.beginPath()
   for(const [X,D] of valley.journal)c.lineTo(...pt(X,D))
   c.stroke()
  }
  const route=gates()
  route.forEach((q,i)=>ring(c,...pt(q.X,q.D),8,i+1,i<cleared,i===cleared))
  c.fillStyle='#123447';c.fillRect(209,257,84,21);c.fillStyle='#fff1cf'
  c.textAlign='left';c.font='bold 11px system-ui';c.fillText('300 m',215,271);c.fillRect(254,266,scale*300,2)
  c.textAlign='center';c.font='bold 12px system-ui'
  c.fillStyle='#163a48';c.fillText('N ↑',21,21)
  for(const [i,q] of towns.entries()){
   const [px,py]=pt(q.X,q.D),bw=70
   const left=Math.max(3,Math.min(227,px-35)),top=py+(i===0?-29:-30)
   c.fillStyle=q===t?'#a33f20':'#123447'
   c.beginPath();c.roundRect(left,top,bw,20,6);c.fill()
   c.beginPath();c.arc(px,py,7,0,7);c.fill()
   c.fillStyle='#fff2d1';c.fillText(q.name,left+35,top+14)
   c.fillStyle=q===t&&cleared===route.length?'#ffcb57':'#f8ecd6';c.fillRect(px-3,py-3,6,6)
  }
  const [hx,hy]=pt(0,homeD)
  c.fillStyle='#823819';c.fillRect(hx-4,hy-2,8,6)
  c.beginPath();c.moveTo(hx-6,hy-2);c.lineTo(hx,hy-8);c.lineTo(hx+6,hy-2);c.fill()
  c.fillText('Home',hx-28,hy+3)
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
  $('#restart').textContent='Back to cabin'
  roam.textContent=step?'Winter post':'The Fifth Light'
 }
 let freeTrip=null
 function restoreTrip(track){
  trail=track.map(f=>({...f}))
  x=trail[30].x;s=trail[30].d;heading=trail.at(-1).a;viewYaw=trail[30].a
  streamTerrain(x,s)
 }
 function mainMenu(){
  if(mode!=='running'||dialog||ceremony)return
  if(active){saveTrip(true);freeTrip=null}
  else freeTrip=captureTrip()
  active=false
  setMode('ready')
  resetRun()
  streamTerrain(x,s)
  document.body.classList.add('welcome')
  $('#newStory').hidden=false
  go.textContent='Resume'
 }
 function startFree(){
  homestead.leave();saveTrip();active=false;plainTitle()
  if(mode!=='ready')mode='done'
  startRun()
 }
 // Share the same settings controls between the title and pause menus.
 const settings=document.createElement('dialog')
 settings.id='preferences'
 settings.setAttribute('aria-labelledby','settingsTitle')
 settings.innerHTML='<h2 id="settingsTitle">Settings</h2><small>Sky</small><button id="doneSettings">Done</button>'
 document.body.append(settings)
 const done=$('#doneSettings')
 done.before($('#daylight'),muteButton)
 done.onclick=()=>settings.close()
 const choices=$('#choices')
 choices.insertAdjacentHTML('afterbegin','<button id="newStory">New Game</button><button id="settings">Settings</button>')
 $('#settings').onclick=()=>settings.showModal()
 let resumeAfterSettings=false
 $('#runSettings').onclick=()=>{
  if(mode!=='running'||dialog)return
  resumeAfterSettings=true
  setMode('paused')
  settings.showModal()
 }
 settings.addEventListener('close',()=>{
  if(resumeAfterSettings&&!document.hidden&&mode==='paused'&&!dialog)go.onclick()
  resumeAfterSettings=false
 })
 try{
  const prefs=JSON.parse(localStorage.getItem('dogsled.preferences'))
  if(prefs?.sound===true&&muted)muteButton.click()
  if(!routeParams.has('sky')&&['blizzard','aurora','cycle'].includes(prefs?.sky))$('#'+prefs.sky).click()
 }catch{}
 settings.addEventListener('click',()=>{
  try{localStorage.setItem('dogsled.preferences',JSON.stringify({sky:skyMode,sound:!muted}))}catch{}
 })
 function returnTime(){return Math.round(Math.hypot(x,s-homeD)/22)}
 function travelHome(){
  if(active)save(captureTrip())
  winter.minutes+=returnTime()
  home()
 }
 function home(){
  active=false;freeTrip=null;dialog=false;box.hidden=true
  document.body.classList.remove('inPost')
  resetRun();setMode('home');x=0;s=homeD
  for(const f of trail){f.x=0;f.d=s+f.length;f.a=0}
  heading=viewYaw=0;streamTerrain(x,s)
  winter.where='home';save(checkpoint);homestead.enter()
 }
 function title(){
  homestead.leave();active=false
  setMode('ready');resetRun();streamTerrain(x,s)
  document.body.classList.add('welcome')
  $('#newStory').hidden=false;go.textContent='Resume'
 }
 function fresh(){
  Object.assign(winter,freshWinter())
  checkpoint=null;step=rounds=cleared=0;west=true;home()
 }
 function newGame(){
  show('A new winter','<p>Starting over replaces your homestead, mail and deliveries. Free roam keeps your progress.</p>',
   [['Start a new winter',fresh],['Free roam',()=>{close();startFree()}],['Back',close]])
 }
 $('#newStory').onclick=newGame
 $('#newStory').hidden=!winter.started
 document.body.classList.add('welcome')
 go.onclick=()=>{
  if(mode!=='ready')return startRun()
  if(freeTrip){const track=freeTrip;freeTrip=null;startFree();restoreTrip(track);return}
  if(winter.where==='road'&&checkpoint)return launchPost(true)
  home()
 }
 roam.onclick=()=>mode==='ready'||active?startFree():intro()
 $('#restart').onclick=()=>active?launchPost():startFree()
 const keyboard=window.onkeydown
 window.onkeydown=e=>{
  if(settings.open)return
  if(mode==='home'||homestead.reading()){if(e.code==='Escape')homestead.back();return}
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
 go.textContent=winter.started?'Resume':'New Game'
 hint.innerHTML=checkpoint?'Your team is waiting on the road to '+target().name+'.':step===5?'Five lights are burning. The post is open.':step?'Your next parcel is waiting in '+towns[origin()].name+'.':'Five villages. One lamp gone dark.<br>Carry the winter post across Long Lake.'

 function update(dt){
  packet.visible=active&&!ceremony
  tin.visible=winter.mail<0&&step===0
  lamp.visible=winter.mail<0&&step===3
  letterPack.visible=winter.mail<0&&(step===4||step<3&&job()[0]===2)
  parcel.visible=!lamp.visible&&!letterPack.visible&&!tin.visible
  const now=weatherTime.value
  for(const [id,t] of stationObjects.entries()){
   const range=distance(t)
   for(const grove of t.groves)grove.visible=range<204+110*flight.value
   t.root.visible=range<162+158*flight.value
   if(!t.root.visible)continue
   const fade=1-T.MathUtils.smoothstep(range,104+109*flight.value,162+158*flight.value)
   if(t.fade!==fade){
    for(const [source,m] of t.paints)m.opacity=fade*source.opacity
    t.fade=fade
   }
   for(const aura of t.glows)aura.material.opacity=fade*(.29+polar.value*.39+.033*sin(now*3))
   t.lit.visible=id!==4||step>=4
   if(id===4&&!ceremony)t.lit.position.y=4.46
   if(!ceremony||id!==4)t.halo.material.opacity=(.54+.07*sin(now*4+id))*fade
   greet(t.actor,t,now,range)
   greet(t.neighbour,t,now,range)
   greet(t.child,t,now,range)
   greet(t.helper,t,now+1.8,range)
   t.smoke.forEach((m,i)=>{
    const u=(now*.157+i*.213)%1
    m.position.set(1.31+u*u*(2.7+gust.value)+.23*u*sin(now+i),5.9+5.6*u,-1+.25*u*sin(now+u*3))
    m.scale.setScalar(.74+2.85*u);m.material.opacity=.32*fade*sin(PI*u)
   })
  }
  hud.hidden=!active||framing||mode!=='running'||dialog
  if(hud.hidden)showGate(null)
  if(!active)return
  if(mode==='running'&&!dialog&&time-lastSave>9)saveTrip()
  const to=target(),d=distance(to),ready=atDoor()
  if(mode==='running'&&!dialog){
   const route=gates()
   if(route[cleared]&&distance(route[cleared])<=radius){
    cleared++;lastRing=time;saveTrip()
    messageOnTrail('✓ Checkpoint '+cleared+' / '+route.length+(cleared===route.length?' · Head to '+to.name:''),2.2)
    if(!muted)postSound(1)
   }
   if(hud.hidden)return
   const next=route[cleared]
   showGate(next)
   if(time-paintedAt>.087||time<paintedAt||time===lastRing){
    miniChart(route);paintedAt=time
   }
   goal.textContent=next?(cleared+1)+' / '+route.length:ready?'Deliver':to.name
   line.textContent=next?formatDist(distance(next)):ready?'Tap here':d<19.5?'Brake':formatDist(d)
   hud.classList.toggle('arrived',ready)
   hud.setAttribute('aria-label',ready?'Deliver to '+to.person:'Open postal chart for '+to.name)
   if(reversingHeld||retreat>0)return
   if(next&&d<32)$('#cue').textContent='Clear checkpoint '+(cleared+1)+' first'
   else if(d<19.5)$('#cue').textContent=ready?'Tap the delivery above':'Hold Brake to stop'
   else if(d<32&&v>4)$('#cue').textContent='Approaching '+to.name+' · Brake'
   else if(time-treeStop>2&&time<4)$('#cue').textContent='Enter the gold circle · Tap for map'
  }
 }
 function depart(index){
  if(checkpoint&&index===winter.mail)return launchPost(true)
  winter.mail=index
  launchPost(false,index>=0||origin()===0)
 }
 return {update,cameraShot,villager,mainMenu,home,title,depart,startFree,travelHome,
  active:()=>active,story:()=>step===5?after[rounds%5]:letters()[step],origin,
  hasTrip:()=>!!checkpoint,build:()=>buildYard({izba,block,panes,oldPaint,timbers,pineFinish})}
})()
const homestead=makeHome(winterPost)
requestAnimationFrame(frame)
