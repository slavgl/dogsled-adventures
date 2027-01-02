const white=0xfff8eb,red=0xf34521,wood=0x95472b
const sled=group(scene),cargo=group(sled),runners=[]
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches

// Laminated runners and bow, rawhide bindings, slatted cargo bed.
const ash=0xcf8343,hide=0x542c20,brass=0xe6af51,canvasGreen=0x265158
function tube(color,radius,...coords){
 const curve=new T.CatmullRomCurve3(coords.map(v=>new T.Vector3(...v)))
 return part(sled,color,0,0,0,1,1,1,new T.TubeGeometry(curve,20,radius,7,false))
}
// Sweep a bevelled ash laminate over a flat steel gliding edge.
function runnerBlade(x){
 const curve=new T.CatmullRomCurve3([[x,.036,1.68],[x,.036,.92],[x,.036,-.72],[x,.071,-1.13],[x*.95,.219,-1.41],[x*.9,.472,-1.55]].map(p=>new T.Vector3(...p)))
 const section=[[-.041,-.037],[.041,-.037],[.049,-.026],[.049,.017],[.038,.034],[-.038,.034],[-.049,.017],[-.049,-.026]]
 const positions=[],colors=[],indices=[]
 for(let j=0;j<=44;j++){
  const p=curve.getPoint(j/44),d=curve.getTangent(j/44)
  for(let k=0;k<8;k++){
   const [w,h]=section[k],c=new T.Color([0x354150,0x354150,0x8e4625,0xe49050,0xf4c68c,0xf4c68c,0xda8548,0x8e4625][k])
   positions.push(p.x+w,p.y-d.z*h,p.z+d.y*h);colors.push(c.r,c.g,c.b)
   const b=j*8+k,r=j*8+(k+1)%8
   if(j)indices.push(b-8,b,r,r,r-8,b-8)
  }
 }
 for(let k=1;k<7;k++)indices.push(0,k,k+1,352,353+k,352+k)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(indices);geo.computeVertexNormals()
 const ski=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 sled.add(ski);return ski
}
for(let a of [-1,1]){
 let X=a*.395
 const ski=runnerBlade(X)
 ski.userData.moving=true
 runners.push({ski,rest:ski.geometry.attributes.position.array.slice(),side:a})
 tube(wood,.026,[X,.51,.75],[X,.47,-.55],[X,.45,-1.25],[X*.78,.48,-1.52],[0,.49,-1.59])
 tube(ash,.023,[X,.08,.78],[X,.52,.72],[X,.87,.54],[X*.9,.94,.52])
 for(let z of [-.92,-.1,.66]){
  part(sled,wood,X,.28,z,.047,.435,.045)
  for(let j=0;j<4;j++)part(sled,j===0?brass:hide,X,.079+j*.013,z,.104,.012,.072)
  for(let y of [.21,.46])part(sled,0xf7cd94,X,y,z,.066,.068,.073)
 }
 for(let z of [-.91,-.09]){
  tube(hide,.01,[X,.24,z],[X,.45,z+.39],[X,.24,z+.75])
 }
}
for(const q of [-1,1]){
 const X=.395*q
 tube(ash,.017,[X,.09,.66],[X,.175,.46],[X,.455,-.1])
 tube(ash,.015,[X,.08,-.1],[X,.215,-.43],[X,.441,-.92])
 tube(wood,.018,[X,.201,-1.16],[X*.94,.222,-1.39],[X*.88,.366,-1.49])
 tube(hide,.012,[X,.464,-1.21],[X,.345,-1.02],[X,.465,-.84])
 for(let j=0;j<4;j++)part(sled,0xcaa372,X*.91,.387+.018*j,-1.51-j*.009,.104,.013,.073)
}
for(let i=-3;i<=3;i++)part(sled,ash,i*.098,.222,-.21,.085,.037,1.92)
for(let z of [-.92,-.1,.66])part(sled,hide,0,.19,z,.91,.066,.07)
tube(wood,.038,[-.37,.94,.52],[0,.966,.525],[.37,.94,.52])
tube(hide,.046,[-.27,.95,.52],[0,.968,.525],[.27,.95,.52])
for(let a of [-1,1]){
 tube(brass,.046,[a*.27,.95,.52],[a*.285,.95,.52],[a*.30,.95,.52])
 tube(hide,.013,[a*.34,.48,-1.47],[0,.43,-1.8])
}
// Shaped canvas mail pack and rolled wool blanket.
const pack=new T.SphereGeometry(.5,32,20),verts=pack.attributes.position
for(let i=0;i<verts.count;i++){
 let shape=n=>.5*Math.sign(n)*Math.abs(2*n)**.42
 verts.setXYZ(i,shape(verts.getX(i)),shape(verts.getY(i)),shape(verts.getZ(i)))
}
pack.computeVertexNormals()
part(cargo,canvasGreen,0,.408,-.49,.68,.345,1.12,pack)
for(let z of [-.82,-.18]){
 part(cargo,hide,0,.41,z,.694,.368,.064,pack)
 part(cargo,brass,.14,.60,z,.079,.012,.08)
 part(cargo,hide,.14,.609,z,.052,.01,.05)
}
const roll=new T.CylinderGeometry(.143,.143,.67,24).rotateZ(PI/2)
part(cargo,0x9e3828,0,.398,.291,1,1,1,roll)
for(let a of [-1,1]){
 for(let [tint,d,w] of [[hide,.205,.049],[0xffcb8a,.278,.02],[0xffcb8a,.311,.009]]){
 part(cargo,tint,a*d,.398,.291,w/.67,1.035,1.035,roll)
 }}
const grain=texture(256,(ctx,n)=>{
 ctx.fillStyle='#fff1dd';ctx.fillRect(0,0,n,n)
 for(let i=0;i<360;i++){
 ctx.fillStyle=rand()<.5?'#49180a55':'#ffc07960'
 const x=rand()*n,y=rand()*n,len=rand()*110,w=rand()*2
 ctx.beginPath();ctx.moveTo(x,y)
 ctx.bezierCurveTo(x+len*.42,y+4,x+len*.69,y-3,x+len,y)
 ctx.lineWidth=w+.2;ctx.strokeStyle=ctx.fillStyle;ctx.stroke()
 }
})
mats[wood].map=grain
const leather=texture(256,(ctx,n)=>{
 ctx.fillStyle='#ffe7bd';ctx.fillRect(0,0,n,n)
 for(let i=0;i<21000;i++){
 ctx.fillStyle=rand()<.5?'#35140144':'#fff9df42'
 ctx.fillRect(rand()*n,rand()*n,1.4,1.4)
 }
})
mats[canvasGreen].map=leather


// The dispatch bag carries the same mountain mark as the post office.
const badge=texture(384,(ctx,n)=>{
 ctx.fillStyle='#edd5a4';ctx.fillRect(0,0,n,n)
 ctx.strokeStyle='#382f2b';ctx.lineWidth=7;ctx.strokeRect(17,17,350,350)
 ctx.lineWidth=3;ctx.setLineDash([10,6]);ctx.strokeRect(30,30,324,324)
 ctx.setLineDash([]);ctx.lineWidth=10
 ctx.beginPath();ctx.moveTo(64,169);ctx.lineTo(144,81);ctx.lineTo(182,131);ctx.lineTo(226,57);ctx.lineTo(319,169);ctx.closePath();ctx.stroke()
 ctx.fillStyle='#322d27';ctx.textAlign='center';ctx.font='bold 66px Georgia';ctx.fillText('YUKON',192,248)
 ctx.font='bold 40px Georgia';ctx.fillStyle='#913a2d';ctx.fillText('P O S T',192,308)
})
badge.anisotropy=8
const patch=new T.Mesh(new T.PlaneGeometry(.245,.245),new T.MeshLambertMaterial({map:badge}))
patch.rotation.x=-PI/2;patch.position.set(0,.588,-.5);cargo.add(patch)
const wool=texture(512,(c,n)=>{
 c.fillStyle='#c04431';c.fillRect(0,0,n,n)
 for(let i=0;i<2;i++){
  for(let j=0;j<=512;j+=128){
   c.fillStyle='#310e27a6';c.fillRect(j-17,0,34,n)
   c.fillStyle='#132637bb';c.fillRect(j-27,0,5,n);c.fillRect(j+23,0,5,n)
   c.fillStyle='#efb369bb';c.fillRect(j+59,0,4,n)
   c.fillStyle='#ffe6b366';c.fillRect(j-1,0,3,n)
  }
  c.translate(n,0);c.rotate(PI/2)
 }
 for(let j=-n;j<n;j+=4){
  c.strokeStyle='#f9dcc632';c.beginPath();c.moveTo(j,0);c.lineTo(j+n,n);c.stroke()
 }
})
mats[0x9e3828].map=wool;mats[0x9e3828].color.setHex(0xffffff)
mats[ash].map=grain
mats[hide].map=leather
mats[brass].emissive.setHex(0x301905)
// Grain catches raking light. Hardware gets fine scoring and a tighter highlight.
for(const [color,relief] of [[ash,.00074],[wood,.00092],[hide,.00039],[canvasGreen,.0003]]){
 const material=mats[color]
 material.bumpMap=material.map;material.bumpScale=relief
}
mats[brass].onBeforeCompile=shader=>{
 shader.uniforms.metalGrain={value:terrainDetail}
 shader.uniforms.reflectKey={value:lightAxis}
 shader.vertexShader='varying vec3 toolPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntoolPos=position;')
 shader.fragmentShader='uniform vec3 reflectKey;uniform sampler2D metalGrain;varying vec3 toolPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  float wear=texture2D(metalGrain,(toolPos.xy+toolPos.z*vec2(.22,.73))*vec2(.51,3.4)).r;
  vec3 halfKey=normalize(normalize(vViewPosition)+mat3(viewMatrix)*reflectKey);
  float shine=pow(max(0.,dot(normal,halfKey)),37.);
  outgoingLight*=.74+.42*wear;
  outgoingLight+=vec3(1.,.73,.36)*shine*(.31+wear);
  #include <opaque_fragment>
 `)
}
for(let a of [-1,1]){
 for(let i=0;i<9;i++){
  const x=a*(.036+i*.026)
  part(sled,0x2a1615,x,.968-.016*(x/.27)**2,.524,1,1,1,new T.TorusGeometry(.046,.0025,5,12)).rotation.y=PI/2+.12
 }
 for(let j=0;j<3;j++){
  const X=a*.397,Z=-.92+.79*j
  for(let k=0;k<3;k++)part(sled,0xeacb9e,X,.457+k*.014,Z,1,1,1,new T.TorusGeometry(.047,.008,4,9)).rotation.x=PI/2
 }
 tube(0xb9925d,.009,[a*.28,.54,-.84],[a*.284,.563,-.5],[a*.27,.562,-.15])
}
// Batch rigid pieces once, leaving the shoulders, hocks and rope ends independent.
const enamelPaint=new T.MeshLambertMaterial({vertexColors:true})
function batchParts(root){
 const buckets=new Map()
 for(const piece of root.children){
  if(piece.isSkinnedMesh||!piece.isMesh||piece.material.transparent||piece.children.length||!piece.geometry.index||piece.userData.moving)continue
  const m=piece.material
  if(m.vertexColors&&m!==enamelPaint)continue
  const flat=m.isMeshLambertMaterial&&!m.map&&!m.emissive.getHex()&&m.side===T.FrontSide
  const key=flat?enamelPaint:m
  const set=buckets.get(key)||[]
  set.push(piece);buckets.set(key,set)
 }
 for(let [mat,parts] of buckets){
  if(parts.length<2)continue
  const geo=new T.BufferGeometry(),data={position:[],normal:[],uv:[]},indices=[]
  if(mat===enamelPaint)data.color=[]
  for(let piece of parts){
   piece.updateMatrix()
   const temp=piece.geometry.clone().applyMatrix4(piece.matrix),offset=data.position.length/3
   for(let name in data){
    const attr=temp.attributes[name]
    if(attr){for(const v of attr.array)data[name].push(v)}
    else if(name==='color'){
     const c=piece.material.color
     for(let i=0;i<temp.attributes.position.count;i++)data.color.push(c.r,c.g,c.b)
    }
   }
   for(let n of temp.index.array)indices.push(offset+n)
   root.remove(piece);temp.dispose()
  }
  for(let name in data)geo.setAttribute(name,new T.Float32BufferAttribute(data[name],name==='uv'?2:3))
  geo.setIndex(indices);root.add(new T.Mesh(geo,mat))
 }
}
// Wind-packed snow along the forward bow, rivets and saddle stitching.
for(const side of [-1,1]){
 for(let j=0;j<34;j++){
  const z=-1.18+j*.049
  if(sin(17*j+side)<-.34)continue
  part(sled,0xdce4ea,.396*side,.48+.024*(z+.55),z,.054,.023+.014*sin(j)**2,.078,ball)
 }
 for(const z of [-.82,-.18])for(let k=0;k<13;k++)
  part(cargo,0xc7a781,-.268+k*.042,.596,z-.021,.021,.003,.003)
 for(const z of [-.92,-.1,.66])part(sled,brass,side*.433,.466,z,.012,.026,.026,ball)
}
// Leather retainers and a raised lip at the rear of the load bed.
part(sled,wood,0,.292,.69,.755,.129,.033,pack)
for(const q of [-1,1]){
 tube(hide,.013,[q*.39,.48,.143],[q*.26,.522,.227],[q*.221,.503,.387],[q*.255,.28,.69])
 part(sled,brass,q*.25,.336,.71,.064,.026,.018,pack)
}
batchParts(cargo)
batchParts(sled)
batchParts(hut)

const dogs=[],ropes=[]
// Mass, preferred cadence and lead are independent of the dog's slot.
// Different up/down thresholds avoid switching gait on every small hill.
// Wheel dogs brace under load, the middle pair investigate scents,
// and the leaders watch farther into bends. Independent breathing,
// ear and cadence responses keep the pairs from moving in unison.
const temperaments=[
 {focus:.38,scent:.35,spring:.78,drive:1.17},
 {focus:.57,scent:.62,spring:1.05,drive:1.09},
 {focus:.42,scent:1,spring:1.12,drive:.92},
 {focus:.48,scent:.83,spring:.89,drive:.97},
 {focus:1,scent:.25,spring:1.06,drive:1.01},
 {focus:.87,scent:.52,spring:.96,drive:1.05}
]
const runningStyles=[
 // response, lope speed, lead, hind lag, separation, suspension, tail
 [.19,5.52, 1,.47,.108,.84,-.12],
 [.11,4.38,-1,.51,.179,1.11,.17],
 [.14,5.85,-1,.46,.137,.93,-.08],
 [.22,4.93, 1,.52,.166,1.04,.05],
 [.06,4.15, 1,.49,.122,1.14,.21],
 [.09,5.16, 1,.455,.19,.91,-.16]
]
// Anchor a flexible line to both ends. A damped midpoint carries inertia
// in sled-relative space, so global forward motion cannot stretch the lines.
function line(i,a,b,dt){
 let cord=ropes[i]
 if(!cord){
  const geo=new T.BufferGeometry(),positions=new Float32Array(13*4*3),indices=[]
  for(let j=0;j<12;j++)for(let k=0;k<4;k++){
   const u=4*j+k,w=4*j+(k+1)%4
   indices.push(u,w,w+4,u,w+4,u+4)
  }
  geo.setIndex(indices);geo.setAttribute('position',new T.BufferAttribute(positions,3))
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:i<6?0x262831:0x191b21,side:T.DoubleSide}))
  mesh.frustumCulled=false;scene.add(mesh)
  cord=ropes[i]={mesh,positions,y:0,vy:0,x:0,vx:0}
 }
 const pair=i<6?i&~1:(i-6)*2
 const draft=i<6?dogs[i].load:(dogs[pair].load+dogs[pair+1].load)*.5
 const stretch=T.MathUtils.smoothstep(a.distanceTo(b),i<6?.83:1.52,i<6?1.06:2.09)
 const tension=clamp01(draft*(.67+.33*stretch))
 const slack=1-tension,brake=keys.ArrowDown?.057:0
 const sag=-.019-slack*(i<6?.141:.19)-brake+(i<6?.018*cos(dogs[i].steps+.3)*tension:.007*sin(phase*2+i))
 const sway=clamp(angleGap(heading,follow(7.4).a)*.075,-.085,.085)*(.36+.64*slack)+.011*sin(phase+i)*Math.min(1,v/4)+.018*slack*sin(weatherTime.value*2.6+i)
 for(let t=dt;t>0;t-=.012){
  const h=Math.min(t,.012)
  cord.vy+=((sag-cord.y)*125-13*cord.vy)*h;cord.y+=cord.vy*h
  cord.vx+=((sway-cord.x)*88-10*cord.vx)*h;cord.x+=cord.vx*h
 }
 let radius=i<6?.009:.014,dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)||1
 for(let j=0;j<=12;j++){
  let u=j/12,f=4*u*(1-u),X=a.x+u*dx+f*cord.x*dz/len,Y=a.y+u*(b.y-a.y)+f*cord.y,Z=a.z+u*dz-f*cord.x*dx/len
  for(let k=0;k<4;k++){
   let n=(j*4+k)*3,side=radius*cos(k*PI/2)
   cord.positions[n]=X+dz/len*side;cord.positions[n+1]=Y+radius*sin(k*PI/2);cord.positions[n+2]=Z-dx/len*side
  }
 }
 cord.mesh.geometry.attributes.position.needsUpdate=true
}
// Fur follows the contours of the rib cage, loin, haunches and brush.
const iceTips=new T.Color(0xe3efff)
function pelt(parent,profile,fur,brush=false,ruffed=false){
 const points=[],colors=[],idx=[],hairs=[],shades=[],norms=[],rows=30,cols=26
 const dogIndex=dogs.length
 const bibHeight=[-.27,.24,.025,-.39,-.08,.44][dogIndex]
 const brushTip=[.74,.35,.61,.83,.55,.24][dogIndex]
 const dark=new T.Color(fur),light=new T.Color(0xf6f6f2)
 function surface(t,a){
  let u=Math.min(profile.length-1.00001,t*(profile.length-1)),i=Math.floor(u),f=u-i
  let [z,y,w,h]=profile[i].map((b,k)=>{
   const a=profile[Math.max(0,i-1)][k],c=profile[i+1][k],d=profile[Math.min(profile.length-1,i+2)][k]
   return b+.5*f*((c-a)+f*((2*a-5*b+4*c-d)+f*(3*(b-c)+d-a)))
  })
  if(!brush)w*=1-.14*Math.max(0,-sin(a))**2
  const mantle=dogs.length*.81
  const mask=sin(a)+.071*sin(12*t+mantle)+.092*cos(a*5+t*9)+.053*sin(29*t+mantle)
  const shoulder=.16*Math.exp(-((t-.17)**2)*160),breeches=-.23*Math.exp(-((t-.81)**2)*89)
  let m=brush?clamp01((t-brushTip)*7-.17*sin(a*4)-.22*sin(a)):T.MathUtils.smoothstep(bibHeight-mask+shoulder+breeches,-.31,.53)
  if(!brush&&!ruffed){
   const collar=Math.exp(-(((t-.26-.053*cos(a))/.071)**2))
   const saddle=Math.exp(-((t-.54)**2)*23)*Math.max(0,sin(a))
   m=Math.max(m,collar*[.12,.78,.38,.03,.23,.93][dogIndex])
   m=Math.max(m,saddle*[.03,.1,.18,.01,.04,.28][dogIndex])
  }
  const grad=dark.clone()
  const silver=.14*(1-Math.max(0,sin(a)))+.016*(1+sin(a*9+17*t))
  grad.lerp(new T.Color(0x97a2b6),silver).lerp(light,m)
  // Snow lodges in patches between upward-facing guard hairs.
  const frost=T.MathUtils.smoothstep(sin(a),.45,1)*(.55+.23*sin(23*t+mantle)+.22*cos(11*a+34*t))
  grad.lerp(iceTips,.105*frost)
  return [cos(a)*w,y+sin(a)*h,z,grad]
 }
 for(let j=0;j<=rows;j++)for(let k=0;k<cols;k++){
  let [x,y,z,col]=surface(j/rows,2*PI*k/cols)
  points.push(x,y,z);colors.push(col.r,col.g,col.b)
  let a=j*cols+k,b=j*cols+(k+1)%cols
  if(j<rows)idx.push(a,b,a+cols,b,b+cols,a+cols)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 parent.add(new T.Mesh(geo,hairMaterial))
 for(let j=0;j<(brush?1100:3200);j++){
  let a=rand()*PI*2,t=rand(),[x,y,z,col]=surface(t,a)
  const ruff=Math.exp(-((t-.23)**2)*65)
  let l=(brush?.048:.025+ruff*.031+.021*t)*(.67+rand()*.78)
  let w=.0017+rand()*.0029,U=cos(a),V=sin(a)
  const guard=j%5===0
  if(guard){w*=.42;l*=1.33+.29*sin(j)}
  // Longer, staggered locks under the chin break up the edge of the ruff.
  const bib=ruffed?T.MathUtils.smoothstep(-V,.01,.8):0
  l*=(ruffed?.77:1)*(1+bib*(.07+.37*sin(j*63.78)))
  if(ruffed)w*=.4
  const lay=(brush?.48:.18+.16*ruff+.23*bib)+(guard?.13:0)
  const twist=.13*sin(a*13+t*25)+.15*(rand()-.5)
  hairs.push(x-w*V,y+w*U,z,x+w*V,y-w*U,z,x+(U*lay+twist*V)*l,y+(V*lay-.23-twist*U-.19*bib)*l,z+l*(1-.57*bib))
  col.multiplyScalar(.81+.36*rand())
  const dust=T.MathUtils.smoothstep(V,.28,.98)*(.17+.12*cos(a*9+t*35+dogs.length)+.09*sin(t*22+a*3))
  const snowy=(j*.61803399)%1<dust
  for(let k=0;k<3;k++){
   if(snowy)col.lerp(iceTips,k===2?.78:.13)
   const tip=k===2?1.08:.95
   shades.push(col.r*tip,col.g*tip,col.b*tip);norms.push(U,V,.11)}
 }
 const tufts=new T.BufferGeometry()
 for(let [name,data] of Object.entries({position:hairs,color:shades,normal:norms}))tufts.setAttribute(name,new T.Float32BufferAttribute(data,3))
 parent.add(new T.Mesh(tufts,hairMaterial))
}

// Black nylon with a rolled graphite binding and two rows of lockstitch.
const braid=texture(256,(ctx,n)=>{
 ctx.fillStyle='#181b21';ctx.fillRect(0,0,n,n)
 for(let i=-8;i<n+8;i+=4){
  ctx.strokeStyle='#30333a';ctx.lineWidth=1.5;ctx.beginPath()
  for(let x=0;x<=n;x+=8)ctx.lineTo(x,i+(x%16?3:0))
  ctx.stroke()
 }
 for(let x of [0,n]){
  ctx.fillStyle='#101218';ctx.fillRect(x-22,0,44,n)
  ctx.fillStyle='#636972';ctx.fillRect(x-10,0,20,n)
  ctx.fillStyle='#a2a294'
  for(let y=0;y<n;y+=32)ctx.fillRect(x?x-33:28,y,5,19)
 }
})
braid.wrapT=T.RepeatWrapping;braid.anisotropy=4
const webbing=new T.MeshStandardMaterial({map:braid,roughness:.69,bumpMap:braid,bumpScale:.00052,side:T.DoubleSide})
function ribbon(parent,points,rib,halfWidth,over=false){
 const curve=new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q)))
 const pos=[],uv=[],indices=[],length=curve.getLength(),rows=Math.max(18,Math.ceil(length*40))
 const profile=[[-1,-.004],[-.96,0],[-.76,.002],[0,.003],[.76,.002],[.96,0],[1,-.004]]
 // Project the flexible web onto each dog's own elliptical rib sections.
 function fit(v){
  const z=v.z
  let k=1
  while(k<rib.length-1&&rib[k][0]<z)k++
  const a=rib[k-1],b=rib[k],t=clamp01((z-a[0])/(b[0]-a[0]))
  const y=a[1]+(b[1]-a[1])*t,w=a[2]+(b[2]-a[2])*t,h=a[3]+(b[3]-a[3])*t
  const scale=Math.hypot(v.x/w,(v.y-y)/h)
  const normal=new T.Vector3(v.x/(w*w),(v.y-y)/(h*h),0).normalize()
  if(z<-.40){
   normal.lerp(new T.Vector3(v.x,0,z+.35).normalize(),1-T.MathUtils.smoothstep(z,-.535,-.40)).normalize()
  }
  if(z>-.52&&z<.455&&scale>0){
   const blend=T.MathUtils.smoothstep(z,-.52,-.46)*(1-T.MathUtils.smoothstep(z,.405,.455))
   v.x+=(v.x/scale-v.x)*blend;v.y+=((v.y-y)/scale+y-v.y)*blend
  }else if(z>=.455)normal.set(v.x,v.y-.04,z-.32).normalize()
  return normal
 }
 for(let j=0;j<=rows;j++){
  const u=j/rows,center=curve.getPointAt(u),axis=curve.getTangentAt(u)
  const normal=fit(center),width=new T.Vector3().crossVectors(axis,normal).normalize()
  if(j===rows&&center.z<-.54)width.set(0,Math.sign(width.y),0)
  const lift=over?.005*Math.exp(-(((center.z+.025)/.058)**2)):0
  for(let k=0;k<profile.length;k++){
   const [side,pad]=profile[k]
   const v=center.clone().addScaledVector(width,side*halfWidth)
   const out=fit(v)
   v.addScaledVector(out,.012+pad+lift-.005*Math.exp(-((v.z+.025)**2)*70))
   pos.push(v.x,v.y,v.z);uv.push((side+1)/2,u*length/(2*halfWidth))
   const a=j*profile.length+k,b=a+profile.length
   if(j<rows&&k<profile.length-1)indices.push(a,a+1,b,a+1,b+1,b)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setIndex(indices);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.computeVertexNormals()
 parent.add(new T.Mesh(geo,webbing))
}
// Layer short tapered guard hairs over the saddle, ruff, haunches and brush.
const hairMaterial=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
// Tufts use the outward normal of the underlying coat on either side.
hairMaterial.onBeforeCompile=shader=>{
 shader.uniforms.fibres={value:weatherNoise}
 shader.uniforms.coatStorm=storm
 shader.uniforms.coatNight=polar
 shader.uniforms.keyDir={value:lightAxis}
 shader.fragmentShader='uniform float coatStorm,coatNight;uniform vec3 keyDir;\n'+shader.fragmentShader.replace('#include <shadowmap_pars_fragment>',softKeyGLSL)
 shader.vertexShader='varying vec3 strandDir; varying vec3 hidePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhidePoint=position;strandDir=normalMatrix*vec3(.02,-.28,1.);')
 shader.fragmentShader='varying vec3 strandDir; varying vec3 hidePoint;uniform sampler2D fibres;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 comb=vec2(hidePoint.x+hidePoint.y*.7,hidePoint.z-.26*hidePoint.y);
   vec3 fibre=texture2D(fibres,comb*vec2(.91,.19)).rgb;
   float sheen=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
   float strand=texture2D(fibres,vec2(hidePoint.x-.6*hidePoint.y,hidePoint.z+.22*hidePoint.y)*vec2(.55,.13)).g;
   outgoingLight*=.76+.31*fibre.r+.17*strand;
   // The diffuse undercoat is cool in shade. Backlit guard hairs transmit
   // the key light, with a broader silver response along the grain.
   vec3 nWorld=normal*mat3(viewMatrix);
   vec3 eyeWorld=normalize(vViewPosition)*mat3(viewMatrix);
   float exposure=winterVisibility();
   float sunSide=dot(nWorld,keyDir);
   float wrap=smoothstep(-.43,.78,sunSide)*exposure;
   float up=smoothstep(-.65,.78,nWorld.y);
   vec3 tint=mix(vec3(1.,.568,.295),vec3(.28,.53,.96),coatNight);
   vec3 sky=mix(vec3(.084,.125,.217),vec3(.04,.085,.19),coatNight);
   vec3 halfDir=normalize(keyDir+eyeWorld);
   // Broad anisotropic sheen across the guard hairs, broken up by
   // darker locks. Frost sticks primarily to the upward-facing coat.
   vec3 hairAxis=normalize(strandDir+vec3(.14*(strand-.5),0.,0.));
   float alongHair=dot(hairAxis,mat3(viewMatrix)*halfDir);
   float silvery=pow(max(0.,dot(nWorld,halfDir)),8.)*(.44+.56*fibre.b);
   float satin=pow(max(0.,1.-alongHair*alongHair),9.)*smoothstep(.06,.64,sunSide)*up;
   float frost=smoothstep(.65,.88,fibre.g*.57+strand*.43)*smoothstep(.32,.96,nWorld.y);
   outgoingLight+=mix(vec3(.14,.17,.22),vec3(.039,.075,.14),coatNight)
      *(satin*exposure*(.36+.64*sheen)+frost*(.45+1.65*coatStorm));
   float scatter=smoothstep(.08,.98,-dot(eyeWorld,keyDir));
   float lightThrough=sheen*(.37+.63*up)*(.43+.65*fibre.g);
   outgoingLight*=mix(vec3(.68,.756,.91),vec3(1.04,1.015,1.),.32*up+.68*wrap);
   // Broad bounce from snow below the muzzle, blue skylight overhead.
   float horizonFill=1.-abs(nWorld.y);
   vec3 snowBounce=mix(vec3(.206,.176,.163),vec3(.062,.091,.154),coatNight);
   outgoingLight+=diffuseColor.rgb*snowBounce*(.26+.58*horizonFill)*(1.-.71*wrap);
   outgoingLight+=sky*(.135*up+.48*lightThrough);
   // Translucent tips catch the low key along the sunward silhouette.
   float tips=smoothstep(-.18,.48,sunSide)*scatter*exposure;
   outgoingLight+=tint*(.046+.056*scatter+.47*tips)*lightThrough;
   outgoingLight+=tint*sheen*tips*(.086+.17*strand);
   outgoingLight*=.96+.08*smoothstep(.21,.8,fibre.g);
   outgoingLight+=vec3(.028,.121,.107)*coatNight*max(0.,nWorld.y-.21*nWorld.x)*(.26+.74*sheen);
   outgoingLight+=tint*exposure*(lightThrough*(.15+.64*scatter+.17*wrap)+.059*silvery*wrap);

   #include <opaque_fragment>
 `)

 shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace(/normal \*= faceDirection;/g,''))
}
// Comb short facial hair away from the nose. Turn down over the jowls.
const faceCoat=hairMaterial.clone()
faceCoat.customProgramCacheKey=()=>'huskyFace'
faceCoat.onBeforeCompile=shader=>{
 hairMaterial.onBeforeCompile(shader)
 shader.fragmentShader=shader.fragmentShader.replace(/vec2 comb=[\s\S]*?outgoingLight\*=/,`
   vec3 q=hidePoint;
   float cheek=smoothstep(.045,.16,abs(q.x))*(1.-smoothstep(.056,.167,q.y));
   float stream=abs(q.x)+.064*q.z+.28*q.y*q.y;
   float bend=sin(q.y*51.+q.z*31.)*.0013;
   vec2 faceUV=vec2(stream+bend,q.y-.39*q.z);
   vec2 sideUV=vec2(q.y+.42*abs(q.x)+.19*q.z+bend,q.z);
   vec3 fine=texture2D(fibres,faceUV*vec2(2.36,.36)).rgb;
   vec3 fringe=texture2D(fibres,sideUV*vec2(2.1,.39)).rgb;
   vec3 fibre=mix(fine,fringe,cheek);
   float strand=texture2D(fibres,vec2(stream+.08*q.y,q.z-.44*q.y)*vec2(1.16,.57)).g;
   float sheen=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
   outgoingLight*=mix(vec3(.63,.69,.78),vec3(1.),smoothstep(-.114,.01,q.y));
   outgoingLight*=`).replace('.76+.31*fibre.r+.17*strand','.73+.38*fibre.r+.16*strand')
}
function coat(parent,color,cx,cy,cz,w,h,d,count,flow){
 const positions=[],colors=[],normals=[]
 let dark=new T.Color(color),cream=new T.Color(0xfff4e6)
 for(let i=0;i<count;i++){
 let a=rand()*PI*2,b=rand()*2-1,t=Math.sqrt(1-b*b),u=cos(a)*t,q=sin(a)*t
 let x=cx+w*u*.49,y=cy+h*b*.49,z=cz+d*q*.49
 let size=.01+rand()*.032,shade=dark.clone().lerp(cream,clamp01((-b-.12+rand()*.12)*2.6)).multiplyScalar(.65+rand()*.7)
 positions.push(x-.006*q,y-.003,z+.006*u,x+.006*q,y+.003,z-.006*u,x+u*size*.44,y+size*(b*.46+flow),z+size*(q*.36+.61))
 for(let j=0;j<3;j++){colors.push(shade.r,shade.g,shade.b);normals.push(u,b,q)}
 }
 let geo=new T.BufferGeometry()
 for(let [key,arr] of Object.entries({position:positions,color:colors,normal:normals}))geo.setAttribute(key,new T.Float32BufferAttribute(arr,3))
 parent.add(new T.Mesh(geo,hairMaterial))
}

// A single skinned sleeve per leg, including the pastern and toes. Each ring
// blends the rotations on both sides of the joint rather than opening a seam.
const legMaterial=hairMaterial.clone()
legMaterial.customProgramCacheKey=()=>'huskyLeg'
legMaterial.onBeforeCompile=shader=>{
 hairMaterial.onBeforeCompile(shader)
 // Use the bind pose for the grain so the short coat follows the
 // skin while the wrist folds. Follow bone rotation for the sheen.
 shader.vertexShader=shader.vertexShader.replace('#include <skinning_vertex>',`
  #include <skinning_vertex>
  vec4 grainAxis=vec4(0.,-1.,.16,0.);
  strandDir=normalMatrix*(skinMatrix*grainAxis).xyz;
 `)
 shader.fragmentShader=shader.fragmentShader.replace(/vec2 comb=[\s\S]*?outgoingLight\*=/,`
   vec3 q=hidePoint;
   float stocking=1.-smoothstep(-.28,.04,q.y);
   vec2 comb=vec2(q.z+.45*q.x+.11*q.y, q.y-.19*q.z);
   vec3 fibre=texture2D(fibres,comb*vec2(.88,.14+.09*stocking)).rgb;
   float strand=texture2D(fibres,vec2(q.x-.48*q.z,q.y+.12*q.z)*vec2(1.04,.17)).g;
   float sheen=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.)*.72;
   outgoingLight*=`)
}
// Distances from the moving shoulder or hip to the paw centre.
// Keep the mesh rest pose and the foot placement solver in agreement.
const foreBones=[.235,.278,.095],hindBones=[.253,.232,.161]
function canineLeg(body,a,z,fur){
 const rear=z>0
 const [upperLength,lowerLength,pastern]=rear?hindBones:foreBones
 const wrist=upperLength+lowerLength,sole=wrist+pastern
 // Ring heights follow the bones. The rear thigh narrows towards
 // the stifle, with an Achilles ridge behind the lower leg.
 const profile=[
  [-.186,.009,.028,0],[-.155,.046,.096,.003],
  [-.112,rear?.075:.063,rear?.142:.121,.008],
  [-.057,rear?.096:.075,rear?.166:.131,.01],
  [.014,rear?.102:.079,rear?.165:.128,.009],
  [.076,rear?.096:.071,rear?.149:.108,rear?.012:.022],
  [.127,rear?.085:.061,rear?.129:.092,rear?.009:.025],
  [upperLength-.082,rear?.072:.054,rear?.106:.082,rear?.003:.023],
  [upperLength-.04,rear?.059:.049,rear?.084:.068,rear?-.007:.016],
  [upperLength,rear?.051:.045,rear?.067:.059,rear?-.009:.01],
  [upperLength+.032,.043,.054,.005],
  [upperLength+.069,rear?.046:.04,rear?.061:.05,.011],
  [upperLength+.112,.041,rear?.054:.043,.01],
  [wrist-.083,.034,rear?.045:.037,.004],
  [wrist-.039,rear?.031:.034,rear?.039:.037,.002],
  [wrist-.014,.035,rear?.046:.037,rear?.014:.001],
  [wrist+.005,.035,rear?.047:.037,rear?.016:0],
  [wrist+.021,.033,.035,rear?.008:0],
  [sole-.057,.032,.035,.001],[sole-.038,.035,.04,-.003],
  [sole-.022,.043,.052,-.012],[sole-.009,.051,.066,-.023],
  [sole+.005,.057,.078,-.034],[sole+.021,.056,.079,-.036],
  [sole+.032,.047,.068,-.037],[sole+.038,.033,.045,-.03],
  [sole+.039,.003,.003,-.026]]
 const pos=[],idx=[],color=[],joints=[],weights=[],sides=24
 const base=new T.Color(fur),ivory=new T.Color(0xf3eee6)
 for(let j=0;j<profile.length;j++){
  const [h,w,d,offset]=profile[j]
  const b1=T.MathUtils.smoothstep(h,upperLength-.084,upperLength+.075)
  const b2=T.MathUtils.smoothstep(h,wrist-.055,wrist+.038)
  const b3=T.MathUtils.smoothstep(h,sole-.043,sole+.008)
  for(let k=0;k<sides;k++){
   const t=k*PI*2/sides
   let dist=w*cos(t),depth=d*sin(t)
   // Fan the toes out from the wrist and furrow the front of the paw.
   const pad=T.MathUtils.smoothstep(h,sole-.035,sole+.006)
   const front=clamp01((-sin(t)-.08)*2)
   const split=pad*front*Math.pow(.5+.5*cos(8*t),5)
   const calf=Math.exp(-(((h-upperLength-.062)/.071)**2))
   const tendon=rear?Math.exp(-(((h-wrist+.049)/.061)**2))*Math.max(0,sin(t))**5:0
   depth+=.012*tendon+.011*calf*Math.max(0,sin(t))**2
   dist*=1+.087*calf*a*cos(t)+.075*pad*front
   const upper=1-T.MathUtils.smoothstep(h,-.082,.24)
   const inset=upper*(rear?.043:.038)+.04*(1-T.MathUtils.smoothstep(h,-.18,-.075))
   pos.push(a*(.148-inset)+dist,-.018-h+.004*split,z+depth+offset-.007*pad+.011*split)
   // The upper rings share the rib cage frame. Rotation transfers down
   // the muscle into the moving humerus or femur before the elbow or knee.
   const fixed=1-T.MathUtils.smoothstep(h,-.084,.163)
   if(fixed>0){joints.push(4,0,1,2);weights.push(fixed,1-fixed,0,0)}
   else{joints.push(0,1,2,3);weights.push(1-b1,b1-b2,b2-b3,b3)}
   const whiteEdge=(rear?.167:.086)+.066*sin(t+.6)+.017*cos(4*t)+.008*a
   const col=base.clone().lerp(new T.Color(0x97a2b6),.156).lerp(ivory,T.MathUtils.smoothstep(h,whiteEdge-.136,whiteEdge+.154))
   const inner=clamp01(-a*cos(t))
   const shade=.98-.24*inner-.09*calf*inner-.13*tendon-.33*split
   col.multiplyScalar(shade*(1-.52*T.MathUtils.smoothstep(h,sole+.017,sole+.039)))
   color.push(col.r,col.g,col.b)
   const u=j*sides+k,v=j*sides+(k+1)%sides
   if(j)idx.push(u-sides,v-sides,u,u,v-sides,v)
  }
 }
 // Short feathering grows from the moving skin. Each triangle inherits
 // its root's bone weights so the fur follows the forearm and hock.
 const coatStart=pos.length/3
 for(let i=0;i<410;i++){
  const j=2+(i*13%12),k=(17*i+Math.floor(i/12))%sides
  const t=2*PI*k/sides,u=j*sides+k,v=j*sides+(k+1)%sides
  const amount=(i*.61803399)%1
  const len=(.012+.023*((i*.379)%1))*(j>9?.46:1)*(rear&&sin(t)>.4?1.47:.86)
  const x=pos[3*u]+(pos[3*v]-pos[3*u])*amount
  const y=pos[3*u+1],depth=pos[3*u+2]+(pos[3*v+2]-pos[3*u+2])*amount
  const id=pos.length/3
  pos.push(x-.003*sin(t),y,depth+.003*cos(t),x+.003*sin(t),y,depth-.003*cos(t),
   x+len*.29*cos(t),y-len,depth+len*(.35+.4*sin(t)))
  idx.push(id,id+1,id+2)
  for(let l=0;l<3;l++){
   for(let b=0;b<4;b++){joints.push(joints[4*u+b]);weights.push(weights[4*u+b])}
   for(let c=0;c<3;c++)color.push(color[3*u+c]*(l===2?1.08:.95))
  }
 }
 // Pigmented metatarsal and toe pads, visible during hind-foot recovery.
 {
  for(const [cx,cz,rx,rz] of [[0,-.012,.035,.029],[-.034,-.056,.013,.017],[.034,-.056,.013,.017],[-.014,-.081,.014,.019],[.014,-.081,.014,.019]]){
   const start=pos.length/3
   for(let k=0;k<=10;k++){
    const t=k*PI*.2
    pos.push(a*.148+cx+(k?rx*cos(t):0),-.018-sole-(k?.035:.044),z+cz+(k?rz*sin(t):0))
    joints.push(3,0,0,0);weights.push(1,0,0,0)
    color.push(.074,.062,.078)
    if(k)idx.push(start,start+k,start+k%10+1)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setIndex(idx)
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
 geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
 geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 geo.computeVertexNormals()
 const normals=geo.attributes.normal
 for(let i=0;i<410;i++){
  const u=(2+i*13%12)*sides+(17*i+Math.floor(i/12))%sides
  for(let l=0;l<3;l++)normals.copyAt(coatStart+i*3+l,normals,u)
 }
 const skin=new T.SkinnedMesh(geo,legMaterial)
 skin.frustumCulled=false
 const bones=[0,1,2,3,4].map(()=>new T.Bone())
 const [leg,shin,paw,foot]=bones
 leg.position.set(a*.148,-.018,z)
 shin.position.y=-upperLength;paw.position.y=-lowerLength;foot.position.y=-pastern
 skin.add(leg,bones[4]);leg.add(shin);shin.add(paw);paw.add(foot)
 body.add(skin);skin.updateWorldMatrix(true,true)
 skin.bind(new T.Skeleton(bones))

 return {leg,shin,paw,foot}
}

// Build the muzzle, cheek ruffs and cap as one continuous profile.
// Sculpt the eye into the face so lids always meet the surrounding fur.
// Coordinates are in head space. Only the iris follows the gaze.
// Seamless, mip-filtered guard hairs. The red channel contains short
// tapered locks, with finer fibres brushed through each lock.
const whiskerField=texture(512,(ctx,n)=>{
 let seed=4135
 const next=()=> (seed=seed*16807%2147483647)/2147483647
 ctx.fillStyle='#858585';ctx.fillRect(0,0,n,n)
 for(let i=0;i<12700;i++){
  const x=next()*n,y=next()*n,len=3+next()*14
  const dx=(next()-.5)*4,bend=next()*3-1.5,w=.45+next()*.88
  const c=next()>.5?'255,255,255':'0,0,0'
  ctx.fillStyle='rgba('+c+','+(.2+.45*next())+')'
  for(const X of [x,x<n/2?x+n:x-n])for(const Y of [y,y-n]){
   if(X< -7||X>n+7||Y< -36)continue
   ctx.beginPath();ctx.moveTo(X-w,Y)
   ctx.quadraticCurveTo(X+bend,Y+len*.4,X+dx,Y+len)
   ctx.quadraticCurveTo(X+bend+w,Y+len*.4,X+w,Y);ctx.fill()
  }
 }
})
whiskerField.colorSpace=T.NoColorSpace
whiskerField.wrapS=whiskerField.wrapT=T.RepeatWrapping
function huskyFace(look){
 const coat=faceCoat.clone()
 coat.customProgramCacheKey=()=>'huskyPortrait'
 coat.onBeforeCompile=shader=>{
  faceCoat.onBeforeCompile(shader)
  shader.uniforms.look={value:look}
  shader.uniforms.hairs={value:whiskerField}
  shader.fragmentShader='uniform sampler2D hairs;uniform vec4 look;\n'+shader.fragmentShader.replace('#include <opaque_fragment>', `
   // Soft occlusion at the stop, under each brow and beneath the muzzle.
   vec2 socketOffset=vec2(abs(q.x)-.071,q.y-.059);
   float browShade=exp(-dot(socketOffset*vec2(560.,1080.),socketOffset));
   float bridge=exp(-abs(abs(q.x)-.069)*77.)*smoothstep(.145,.225,-q.z);
   float chin=1.-smoothstep(-.108,-.008,q.y);
   float form=clamp(.54*up+.46*wrap,0.,1.);
   outgoingLight*=mix(vec3(.75,.805,.912),vec3(1.025,1.033,1.076),form);
   outgoingLight*=1.-.12*browShade-.08*bridge-.105*chin;
   // Comb the mask up the brow and out along the cheeks.
   float ax=abs(q.x);
   float faceFront=1.-smoothstep(-.116,.012,q.z);
   float ruff=smoothstep(.04,.144,ax)*(1.-smoothstep(.036,.125,q.y));
   float drift=atan(q.y,-q.z)*.199;
   float strands=texture2D(hairs,vec2(q.x*(1.4-2.1*drift)+.003*sin(64.*q.x+q.z*27.),drift+.46*ax)*3.04).r;
   float locks=texture2D(hairs,vec2(q.y+.37*ax+.34*q.z+.003*sin(49.*q.y),ax+.55*q.z)*1.93).r;
   float bristle=texture2D(hairs,vec2(ax-.57*drift,drift+.62*ax)*vec2(2.92,4.26)).r;
   float fur=mix(mix(strands,bristle,.48*smoothstep(.012,.063,ax)),locks,ruff)-.5;
   float browLine=.085+.034*exp(-920.*(ax-.057)*(ax-.057))-.47*max(0.,ax-.072);
   float shadeEdge=q.y-browLine+fur*.055;
   float peak=smoothstep(-.012,.014,shadeEdge)*faceFront;
   float fork=.015-.108*q.y+.002*sin(q.y*82.);
   float stripe=1.-smoothstep(.0007,.009,abs(ax-fork)+.027*fur);
   stripe*=.52+.36*smoothstep(.039,.1,q.y);
   stripe*=smoothstep(.026,.059,q.y)*(1.-smoothstep(.112,.186,q.y))*faceFront;
   float silver=smoothstep(.064,.143,q.y)*(1.-smoothstep(.091,.163,ax));
   float widow=smoothstep(.008,.049,ax+.018*fur);
   float streak=smoothstep(.042,.073,q.y+ax*.31)*smoothstep(.017,.074,ax);
   float arcLight=exp(-650.*pow(abs(q.y-.201+.74*ax+.017*fur),2.));
   vec3 under=mix(vec3(.017,.018,.026),vec3(.006,.01,.021),coatNight);
   outgoingLight=mix(outgoingLight,under,clamp(.81*stripe+.84*peak,0.,.965));
   outgoingLight+=mix(vec3(.142,.139,.152),vec3(.026,.049,.081),coatNight)*(silver*peak*widow*.8+arcLight*streak*.62)*(.68+1.64*fur)*(1.-stripe);
   outgoingLight*=max(.36,1.+fur*(.31+.59*peak+.23*ruff));
   float bounce=(1.-smoothstep(-.006,.061,q.y))*smoothstep(-.153,-.052,q.y);
   outgoingLight+=vec3(.144,.137,.128)*bounce*(1.-.74*coatNight)*(.91+.38*fur);
   // The lip follows the pads up to the corner of the mouth.
   float snout=smoothstep(.196,.349,-q.z);
   float lipY=-.076-.037*snout-.003*sin(24.*q.z)+.008*exp(-1080.*ax*ax)*snout;
   // Sparse crystals gather above the muzzle and on the outer cheeks.
   vec2 dustUV=vec2(q.x+.37*q.y,q.z+.61*q.y);
   float crystal=texture2D(fibres,dustUV*1.92).g;
   float dustMask=smoothstep(.17,.27,-q.z)+smoothstep(.118,.16,ax);
   float powder=smoothstep(.74,.91,crystal)*dustMask*smoothstep(.16,.72,nWorld.y);
   outgoingLight+=mix(vec3(.49,.61,.73),vec3(.13,.22,.36),coatNight)*powder*(.38+.62*coatStorm);
   float seam=smoothstep(.178,.24,-q.z)*(1.-smoothstep(.0006,.0048,abs(q.y-lipY+.002*fur)));
   outgoingLight=mix(outgoingLight,under,seam*.94);
   if(q.z<-.09 && abs(q.y-.055)<.054){
    vec2 lid=vec2((abs(q.x)-.071)/.026,(q.y-.054)/.031);
    lid.y-=lid.x*.217;
    // Short hairs fan out from the lid toward the temple. Feather the
    // pigments along the growth direction instead of a round eye patch.
    vec2 combAxis=vec2(lid.x,lid.y*1.44);
    float arc=atan(combAxis.y,combAxis.x);
    float orbitR=length(combAxis);
    float thread=texture2D(fibres,vec2(arc*.159155+.018*orbitR,orbitR*.032)).g-.5;
    float orbitMask=(1.-smoothstep(.72,1.73,orbitR))*(1.-smoothstep(-.123,-.09,q.z));
    float tearX=lid.x+.896+.38*lid.y+.09*fur;
    float tear=(1.-smoothstep(.032,.205,abs(tearX)))*smoothstep(-.69,-.135,lid.y)*(1.-smoothstep(-.004,.121,lid.y));
    outgoingLight=mix(outgoingLight,under,tear*.97);
    float sweep=lid.y-.23*lid.x+.23;
    float templeMark=exp(-10.*sweep*sweep-4.*(lid.x-1.)*(lid.x-1.));
    float inner=exp(-6.*(lid.x+.93)*(lid.x+.93)-12.*(lid.y+.18)*(lid.y+.18));
    outgoingLight*=1.+orbitMask*(.29*thread-.43*templeMark-.31*inner);
    float brow=exp(-6.*(lid.y-.93)*(lid.y-.93)-1.36*lid.x*lid.x);
    outgoingLight+=vec3(.077,.064,.05)*brow*(1.-.65*coatNight)*(.75+thread);

    float edge=max(0.,1.-lid.x*lid.x);
    // The upper lid drapes across the iris and travels farther in a blink.
    float arch=pow(edge,.97);
    float closed=-.087*arch;
    float top=mix((.423-.064*lid.x)*arch,closed,look.x);
    float bottom=mix(-(.344+.09*lid.x)*pow(edge,.94),closed,look.x);
    float fold=lid.y-top;
    // A narrow lit lower rim, shaded lid crease and fine outer canthus.
    float roll=bottom-lid.y;
    float crease=fold-.233+.041*lid.x;
    outgoingLight*=1.-edge*(.4*exp(-55.*crease*crease)+.25*exp(-36.*roll*roll));
    outgoingLight+=vec3(.079,.062,.058)*edge*exp(-89.*(roll-.19)*(roll-.19))*(1.-.71*coatNight);
    float tail=lid.y-.183*(lid.x-.96);
    float corner=smoothstep(.73,.96,lid.x)*(1.-smoothstep(1.02,1.41,lid.x+.18*thread));
    outgoingLight*=1.-.95*corner*exp(-58.*tail*tail);
    
    float d=max(max(lid.y-top,bottom-lid.y),abs(lid.x)-1.);
    float aa=.05;
    #ifdef GL_ES
    #if __VERSION__ >= 300
     aa=clamp(.54*fwidth(d),.028,.22);
    #endif
    #endif
    float line=(.106+.056*smoothstep(-.23,.17,lid.y))*(1.-smoothstep(.89,1.09,abs(lid.x)));
    vec3 border=mix(vec3(.013,.009,.012),vec3(.065,.028,.021),inner)*(.64+.5*up);
    border+=vec3(.04,.044,.056)*edge*exp(-470.*(roll-.025)*(roll-.025));
    outgoingLight*=1.-.25*exp(-5.*max(0.,d))*edge;
    outgoingLight=mix(outgoingLight,border,1.-smoothstep(line-aa,line+aa,d));
   }
   #include <opaque_fragment>
  `)
 }
 return coat
}
// The cross-section folds back over the lip into the deep ear bowl.
// Share a single draw call between the shell and the fine inner fringe.
const earCoat=hairMaterial.clone()
earCoat.customProgramCacheKey=()=>'earTransmission'
earCoat.onBeforeCompile=shader=>{
 hairMaterial.onBeforeCompile(shader)
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
  float membrane=smoothstep(.014,.154,hidePoint.y)*(.32+.68*sheen);
  outgoingLight+=mix(vec3(.84,.24,.12),vec3(.11,.13,.21),coatNight)
    *membrane*scatter*exposure*(.29+.62*fibre.g)*(1.-.54*coatStorm);
  #include <opaque_fragment>
 `)
}
function huskyEar(ear,side,cap,vary){
 const pos=[],tone=[],tri=[],cols=48,rows=21
 const lining=new T.Color(0xffecd7),rose=new T.Color(0x946460),shadow=new T.Color(0x442f39)
 const sample=(t,a)=>{
  const u=cos(a),front=-sin(a),radius=Math.sqrt(Math.max(0,1-t*t))
  const w=(.083+.009*sin(t*5)-.022*t)*radius
  const x=w*u+side*(.019*t-.007*sin(PI*t))
  const y=t*.186-.022
  const z=.032*t*t-.029*radius*front+.043*radius*Math.max(0,front)**5-.012*sin(PI*t)+side*x*.16
  const inside=T.MathUtils.smoothstep(front,.82,.987)*T.MathUtils.smoothstep(t,.18,.51)*(1-T.MathUtils.smoothstep(t,.8,.96))
  const inner=shadow.clone().lerp(rose,clamp01(.05+.86*t+.22*abs(u)))
  const c=cap.clone().multiplyScalar(.23).lerp(lining,T.MathUtils.smoothstep(front,.53,.76)*(.92+.08*t)*(1-T.MathUtils.smoothstep(t,.85,.98))).lerp(inner,inside)
  c.multiplyScalar(.92+.1*cos(18*a+14*t))
  return [x,y,z,c]
 }
 for(let j=0;j<=rows;j++)for(let k=0;k<cols;k++){
  const [x,y,z,c]=sample(j/rows,k*2*PI/cols)
  pos.push(x,y,z);tone.push(c.r,c.g,c.b)
  const a=j*cols+k,b=j*cols+(k+1)%cols
  if(j<rows)tri.push(a,a+cols,b,b,a+cols,b+cols)
 }
 for(let k=0;k<780;k++){
  const t=.08+.9*vary(),a=PI*(.92+1.16*vary())
  const [x,y,z,c]=sample(t,a),u=cos(a)
  if((abs(u)<.45&&t>.42&&t<.85)||sin(a)>-.33)continue
  const len=(.006+.024*vary())*(1.15-.76*t)*(1-T.MathUtils.smoothstep(t,.84,1)),w=.0005+.0009*vary()
  const dx=(sin(a)<-.44?-1.09:.47)*u+.31*(vary()-.5)
  if(sin(a)<-.69&&t<.87)c.lerp(lining,.31+.54*vary())
  c.multiplyScalar(.67+.39*vary())
  const n=pos.length/3
  pos.push(x-w,y,z,x+w,y,z,x+len*dx,y+len,z-len*(.27+.54*vary()))
  tone.push(c.r,c.g,c.b,c.r,c.g,c.b,c.r*1.13,c.g*1.13,c.b*1.13)
  tri.push(n,n+2,n+1)
 }
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 mesh.setAttribute('color',new T.Float32BufferAttribute(tone,3))
 mesh.setIndex(tri);mesh.computeVertexNormals()
 ear.add(new T.Mesh(mesh,earCoat))
}
// Fit the wet lid margins to the actual face triangles. The blink moves
// the rims across the corneal dome, keeping the tear line on its surface.
function fitEyes(head,look,points,indices){
 const facets=[]
 for(let k=0;k<indices.length;k+=3){
  const a=3*indices[k],b=3*indices[k+1],c=3*indices[k+2]
  if(points[a+2]>-.1||abs(points[a+1]-.054)>.046||abs(points[a]-.071)>.05)continue
  const dx=points[b]-points[a],dy=points[b+1]-points[a+1]
  const ex=points[c]-points[a],ey=points[c+1]-points[a+1],det=dx*ey-dy*ex
  if(abs(det)>1e-10)facets.push({a,b,c,dx,dy,ex,ey,det})
 }
 function surface(x,y){
  let z=0
  for(const {a,b,c,dx,dy,ex,ey,det} of facets){
   const u=x-points[a],v=y-points[a+1]
   const r=(u*ey-v*ex)/det,t=(v*dx-u*dy)/det
   if(r>=-.00001&&t>=-.00001&&r+t<=1.00001)z=Math.min(z,points[a+2]*(1-r-t)+points[b+2]*r+points[c+2]*t)
  }
  return z||-.16
 }
 const pos=[],closed=[],uv=[],idx=[],segments=32
 const rows=[-.15,-.065,0,.125,.25,.375,.5,.625,.75,.875,1,1.09,1.2]
 for(const side of [-1,1])for(let i=0;i<=segments;i++){
  const u=2*i/segments-1,x=.071+.026*u,edge=Math.max(0,1-u*u)
  const bottom=-(.344+.09*u)*edge**.94,top=(.423-.064*u)*edge**.97
  for(let j=0;j<rows.length;j++){
   const t=rows[j],k=pos.length/3
   const lid=clamp01(t),rim=t-lid
   const margin=abs(rim)>.11?-.002:rim?.0018:.0014
   for(const target of [pos,closed]){
    const ordinate=target===pos?bottom+(top-bottom)*lid:-.087*edge
    const y=.054+.031*(.217*u+ordinate+rim*edge)
    const z=surface(x,y)-edge*(.0085-.021*ordinate**2+margin)
    target.push(x*side,y,z)
   }
   uv.push(side*u,t,side)
   if(i&&j)idx.push(k-rows.length-1,k-1,k,k-rows.length-1,k,k-rows.length)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('shut',new T.Float32BufferAttribute(closed,3))
 geo.setAttribute('lidUV',new T.Float32BufferAttribute(uv,3))
 geo.setIndex(idx)
 const mat=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{look:{value:look},night:polar,key:{value:lightAxis}},
  vertexShader:`
   uniform vec4 look;uniform vec3 key;
   attribute vec3 shut,lidUV;
   varying vec3 lid,eyeDir,light;
   void main(){
    vec3 p=mix(position,shut,look.x);
    vec4 mv=modelViewMatrix*vec4(p,1.);
    eyeDir=normalize(-mv.xyz*mat3(modelViewMatrix));
    light=normalize(key*mat3(modelMatrix));
    lid=vec3(lidUV.x,(p.y-.054)/.031-.076*lidUV.x*lidUV.z,lidUV.y);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`
   varying vec3 lid,eyeDir,light;
   uniform vec4 look; uniform float night;
   void main(){
    vec3 eye=normalize(eyeDir);
    vec3 n=normalize(vec3(lid.xy*vec2(.87,1.24),-1.));
    float upper=1.-smoothstep(.48,1.,lid.z);
    vec2 iris=(lid.xy-look.yz-.115*eye.xy)*vec2(.94,1.16);
    float r=length(iris),a=atan(iris.y,iris.x);
    float aa=clamp(fwidth(r)*.54,.012,.125);
    float grain=.5*sin(41.*a+11.*r)+.3*sin(67.*a-16.*r)+.2*cos(21.*a);
    vec3 ice=mix(vec3(.18,.43,.72),vec3(.46,.74,.97),look.w);
    vec3 color=ice*(.88+.2*grain*(1.-smoothstep(.02,.08,aa))-.91*iris.y);
    color=mix(vec3(.005,.009,.017),color,smoothstep(.245+.05*night-aa,.27+.05*night+aa,r));
    color=mix(color,vec3(.016,.023,.037),smoothstep(.427-aa,.505+aa,r));
    color*=.29+.71*upper;
    vec3 reflected=reflect(-eye,n);
    float sky=smoothstep(.03,.55,reflected.y);
    color+=vec3(.076,.117,.165)*sky*(.36+.64*upper);
    float shine=pow(max(0.,dot(reflected,normalize(vec3(.32,.45,-1.)))),96.);
    color+=vec3(.94,.98,1.)*shine+.42*pow(max(0.,dot(reflected,light)),85.);
    float rim=min(lid.z,1.-lid.z);
    vec3 liner=vec3(.012,.009,.014)+vec3(.062,.054,.055)*exp(-490.*(lid.z+.04)*(lid.z+.04));
    color=mix(liner,color,smoothstep(-.025,.04,rim)*(1.-smoothstep(.83,.99,look.x)));
    color+=vec3(.048,.062,.078)*exp(-1500.*(lid.z-.024)*(lid.z-.024))*upper;
    gl_FragColor=vec4(color*(1.-.52*night),1.);
    #include <colorspace_fragment>
   }`
 })
 const eyes=new T.Mesh(geo,mat)
 eyes.userData.moving=true
 head.add(eyes)
}
function huskyHead(body,index,fur){
 const head=group(body,0,.24,-.525)
 const ears=[],eyes=new T.Vector4(0,0,0,[.16,.78,.4,.97,.03,.55][index])
 // The brow break divides the distance from nose to occiput in half.
 const profile=[
 [-.396,-.066,.0001,.0001],[-.388,-.064,.031,.027],[-.366,-.066,.062,.061],[-.331,-.062,.073,.065],
 [-.279,-.055,.079,.071],[-.232,-.041,.084,.077],[-.186,-.026,.103,.087],
 [-.16,-.009,.133,.11],[-.141,.004,.155,.131],[-.114,.012,.177,.153],
 [-.065,.018,.187,.171],[-.011,.02,.196,.174],[.047,.022,.189,.173],
 [.103,.027,.168,.145],[.149,.021,.123,.114],[.18,.016,.064,.073],[.198,.011,.001,.001]]
 const cap=new T.Color(fur),cream=new T.Color(0xfff6e4)
 const positions=[],colors=[],indices=[],n=96
 const rings=profile.length*5-4
 for(let j=0;j<rings;j++){
  const section=Math.min(profile.length-2,Math.floor(j/5)),fraction=j/5-section
  const [z,y,w,h]=profile[section].map((v,k)=>v+(profile[section+1][k]-v)*fraction)
  for(let k=0;k<n;k++){
   const u=k*2*PI/n,X=cos(u)*w,Y=y+sin(u)*h
   const lateral=abs(X)
   const stripe=[.019,.035,.01,.007,.014,.027][index]
   // A dark tapered cap between two white brow arches. The side of
   // the cap runs down toward the cheek, above the outer eye corner.
   const front=1-T.MathUtils.smoothstep(z,-.11,.03)
   const grain=.004*sin(53*u+1.7*j)+.003*sin(26*u-.8*j)
   const high=.078+stripe+.036*Math.exp(-((lateral-.058)**2)*470)
   const line=high-.59*Math.max(0,lateral-.072)+grain
   const hood=T.MathUtils.smoothstep(Y,line-.016,line+.014)
   const spearWidth=[.23,.14,.24,.34,.161,.12][index]
   const point=[.026,.071,.058,.016,.076,.091][index]
   const blaze=(1-T.MathUtils.smoothstep(lateral,.001,.009+Math.max(0,Y-point)*spearWidth))*T.MathUtils.smoothstep(Y,point-.015,point+.045)
   const eyeRing=Math.exp(-((lateral-.071)**2*692+(Y-.054-.24*(lateral-.071))**2*1430+(z+.159)**2*307))
   const browPatch=Math.exp(-((lateral-.063)**2*720+(Y-.108)**2*2090+(z+.133)**2*209))
   const temple=T.MathUtils.smoothstep(Y,-.017,.065)*(1-front)
   const mask=Math.max(hood,blaze,temple,eyeRing*[.87,.26,.72,.98,.6,.36][index])
   const tint=new T.Color(0xf4f5f5).lerp(cap,mask)
   const graphite=new T.Color(0x151c28)
   tint.lerp(graphite,Math.max(eyeRing*.77,blaze*.74,mask*(index===5?.37:.63)))
   tint.lerp(cream,browPatch*.37)
   tint.multiplyScalar(1-.19*eyeRing)
   const cleft=Math.exp(-(X*X*41000+(z+.39)**2*2600))
   if(Y<-.049)tint.lerp(new T.Color(0x37232a),cleft*.86)
   const padLift=Math.exp(-((z+.35)**2)*410)
   const lip=clamp01((-Y-.092-.023*padLift)*135)*clamp01((-z-.181)*24)
   tint.lerp(new T.Color(0x281f25),lip*.95)
   if(Y>.13&&z>-.15)tint.lerp(iceTips,T.MathUtils.smoothstep(Y,.13,.2)*(.04+.28*Number((j*131+k*37+index)%17===1)))
   const cheekBone=Math.exp(-((Y+.04)**2*118+(z+.085)**2*102))
   const socket=Math.exp(-((lateral-.071)**2*715+(Y-.055)**2*1530+(z+.154)**2*205))
   const ridge=Math.exp(-((lateral-.071)**2*460+(Y-.089)**2*1720+(z+.142)**2*170))
   const pad=Math.exp(-((Y+.061)**2*1250+(z+.321)**2*260))
   const ex=(lateral-.071)/.026,ey=(Y-.054-.217*(lateral-.071))/.031
   const rim=ey-.4*(1-ex*ex)
   const eyelid=z<-.09&&abs(ex)<1?.004*(1-ex*ex)*Math.exp(-18*rim*rim):0
   const jowl=T.MathUtils.smoothstep(-Y,.004,.094)
   const beard=T.MathUtils.smoothstep(z,-.223,-.112)*(1-T.MathUtils.smoothstep(z,.018,.158))
   const breadth=1+.045*pad+.047*cheekBone+jowl*(.119*beard-.146)
   const faceY=Y+.004*cleft-.003*browPatch-.009*jowl*beard
   const faceZ=z+.014*socket-.017*ridge-.011*socket**5-eyelid-.022*cheekBone+.005*cleft-.006*pad
   positions.push(X*breadth,faceY,faceZ);colors.push(tint.r,tint.g,tint.b)
   const a=n*j+k,b=n*j+(k+1)%n
   if(j)indices.push(a-n,b-n,a,b-n,b,a)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setIndex(indices)
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 head.add(new T.Mesh(geo,huskyFace(eyes)))
 fitEyes(head,eyes,positions,indices)
 // A soft rim of guard hairs follows the actual jaw, temple and crown.
 const fuzz=[],fibres=[],surfaceNormals=[]
 let tuftSeed=1061+index
 function vary(){tuftSeed=tuftSeed*16807%2147483647;return tuftSeed/2147483647}
 const normals=geo.attributes.normal
 for(let j=0;j<4800;j++){
  const id=Math.floor((.39+.59*vary())*rings)*n+Math.floor(vary()*n)
  const X=positions[id*3],Y=positions[id*3+1],Z=positions[id*3+2]
  if(Z<-.09&&Y<.092&&!(Z>-.184&&(Y<-.034||abs(X)>.122)))continue
  const fringe=T.MathUtils.smoothstep(-Y,.021,.117)*T.MathUtils.smoothstep(Z,-.20,-.09)
  if(j>=2850&&fringe<.1)continue
  const nx=normals.getX(id),ny=normals.getY(id),nz=normals.getZ(id)
  const cheek=T.MathUtils.smoothstep(abs(X),.092,.165)*(1-T.MathUtils.smoothstep(Y,.047,.13))
  const len=(.008+.019*vary())*(1+.81*cheek+.18*fringe)*(Y<-.046&&Z<-.09?.83:1),w=.00058+.001*vary()
  fuzz.push(X-ny*w,Y+nx*w,Z,X+ny*w,Y-nx*w,Z,X+nx*len*.51,Y+(ny*.33-.09-.56*cheek-.21*fringe)*len,Z+len*.85)
  const shade=.79+.33*vary()
  for(let k=0;k<3;k++){
   surfaceNormals.push(nx,ny,nz)
   const frost=ny>.52&&Y>.065&&j%5===0?(k===2?.88:.21):0
   for(let c=0;c<3;c++)fibres.push(colors[id*3+c]*shade*(1-frost)+frost)
  }
 }
 // Scatter fine tapered guard hairs on the mesh itself, keeping the
 // opening clear throughout the blink. Comb outward along the orbital rim.
 const facePos=geo.attributes.position,faceColor=geo.attributes.color
 const root=new T.Vector3(),normalAt=new T.Vector3(),tangent=new T.Vector3()
 const acrossHair=new T.Vector3(),sample=new T.Vector3(),tip=new T.Vector3()
 for(let j=0;j<indices.length;j+=3){
  const id=indices[j]
  if(facePos.getZ(id)>-.095||facePos.getZ(id)<-.21||facePos.getY(id)<-.008||facePos.getY(id)>.14)continue
  normalAt.fromBufferAttribute(normals,id)
  for(let k=0;k<3;k++){
   let a=vary(),b=vary()
   if(a+b>1){a=1-a;b=1-b}
   root.fromBufferAttribute(facePos,id).multiplyScalar(1-a-b)
   root.addScaledVector(sample.fromBufferAttribute(facePos,indices[j+1]),a)
   root.addScaledVector(sample.fromBufferAttribute(facePos,indices[j+2]),b)
   const dx=(abs(root.x)-.071)/.027,dy=(root.y-.054)/.031-.141*dx
   const r=Math.hypot(dx,1.73*dy)
   if(r<1.015||r>2.25-.39*vary())continue
   const side=Math.sign(root.x),dust=vary()
   tangent.set(side*(.46+.54*dx/r),dy*1.41/r+.23*(vary()-.5),.26)
   tangent.addScaledVector(normalAt,-tangent.dot(normalAt)).normalize()
   acrossHair.crossVectors(normalAt,tangent).normalize().multiplyScalar(.00034+.00042*vary())
   tip.copy(root).addScaledVector(tangent,.002+.0055*vary()).addScaledVector(normalAt,.0008+.0011*vary())
   root.addScaledVector(normalAt,.00035)
   const tint=new T.Color().fromBufferAttribute(faceColor,id)
   tint.multiplyScalar(.69+.44*dust).lerp(cap,.28*T.MathUtils.smoothstep(1.75-r,0,.62))
   for(const dir of [-1,1,0]){
    if(!dir){sample.copy(tip);tint.lerp(cream,.089)}
    else sample.copy(root).addScaledVector(acrossHair,dir)
    fuzz.push(sample.x,sample.y,sample.z)
    fibres.push(tint.r,tint.g,tint.b)
    surfaceNormals.push(normalAt.x,normalAt.y,normalAt.z)
   }
  }
 }
 // Fine tapered whiskers in two uneven rows, swept back along the cheek.
 for(const s of [-1,1])for(let f=0;f<8;f++){
  const x=s*(.071+.002*(f%4)),y=-.055-.013*(f%2)+.002*f,z=-.331+.009*f
  const l=.035+.036*vary()
  for(let j=0;j<4;j++){
   for(const k of [0,1,2,2,1,3]){
    const t=(j+(k>=2?1:0))/4
    const width=.00042*(1-t)
    fuzz.push(x+s*l*t,y+(.018-.006*f)*t-.016*t*t+(k%2?width:-width),z+l*(.37*t+.53*t*t))
    surfaceNormals.push(s,.12,-.24)
    fibres.push(.28+.31*t,.255+.31*t,.23+.31*t)
   }
  }
 }
 const temples=new T.BufferGeometry()
 for(const [k,array] of Object.entries({position:fuzz,normal:surfaceNormals,color:fibres}))temples.setAttribute(k,new T.Float32BufferAttribute(array,3))
 head.add(new T.Mesh(temples,faceCoat))
 const oval=new T.SphereGeometry(.5,16,10)
 const leather=new T.SphereGeometry(.5,36,24),skin=leather.attributes.position
 for(let j=0;j<skin.count;j++){
  const x=skin.getX(j),y=skin.getY(j)
  const groove=Math.exp(-x*x*620)
  const pit=Math.exp(-(((abs(x)-.252)**2)*65+(y+.10)**2*95))
  const z=skin.getZ(j)
  skin.setXYZ(j,x*(1+.25*y),y-.019*Math.exp(-x*x*62),z+(z<0?.135*pit+.034*groove:0))
 }
 leather.computeVertexNormals()
 const pigment=[]
 for(let j=0;j<skin.count;j++){
  const x=skin.getX(j),y=skin.getY(j)
  const patch=(index===5?.121:index===1?.28:.055)*Math.exp(-x*x*26)*T.MathUtils.smoothstep(-y,-.31,.34)
  const c=new T.Color(0x171923).lerp(new T.Color(0xb36b5a),patch)
  pigment.push(c.r,c.g,c.b)
 }
 leather.setAttribute('color',new T.Float32BufferAttribute(pigment,3))
 const nose=part(head,0x22202a,0,-.053,-.382,.078,.068,.057,leather)
 nose.material=new T.MeshPhongMaterial({vertexColors:true,specular:0x464456,shininess:29})
 nose.material.onBeforeCompile=shader=>{
  shader.uniforms.grain={value:weatherNoise}
  shader.vertexShader='varying vec3 snout;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsnout=position;')
  shader.fragmentShader='varying vec3 snout;uniform sampler2D grain;\n'+shader.fragmentShader.replace('#include <opaque_fragment>', `
   vec2 p=vec2(abs(snout.x),snout.y);
   float grainy=texture2D(grain,snout.xy*.32).r;
   outgoingLight*=.72+.56*grainy;
   vec2 nostril=p-vec2(.246,-.085);
   float slit=length(vec2(nostril.x,1.42*(nostril.y+.38*nostril.x)));
   float crease=abs(p.y+.096+.41*(p.x-.246)+.95*pow(max(0.,p.x-.35),2.));
   float wing=smoothstep(.319,.38,p.x)*(1.-smoothstep(.004,.037,crease));
   outgoingLight+=vec3(.045,.046,.053)*exp(-1100.*(slit-.173)*(slit-.173))*smoothstep(-.08,.04,nostril.y);
   outgoingLight*=1.-.69*exp(-3800.*p.x*p.x)*(1.-smoothstep(-.16,.17,p.y));
   outgoingLight=mix(outgoingLight,vec3(.004,.003,.005),max(wing,1.-smoothstep(.106,.153,slit)));
   #include <opaque_fragment>
  `)
 }
 const jaw=group(head,0,-.061,-.135)
 // Bury the hinge under the cheek and continue the jaw back into
 // the throat. Taper the lower lip inside the overhanging whisker pads.
 const chin=[],tone=[],tri=[],openChin=[]
 const mandible=[
  [.116,.016,.022,.044],[.079,.072,.052,.023],[.037,.075,.057,.011],
  [0,.076,.055,-.001],[-.038,.056,.039,-.009],[-.084,.054,.033,-.019],
  [-.125,.054,.029,-.028],[-.164,.052,.027,-.031],[-.196,.047,.027,-.032],
  [-.218,.029,.019,-.031],[-.227,.001,.001,-.025]]
 for(const [j,ring] of mandible.entries()){
  for(let k=0;k<32;k++){
   const a=k*PI/16,x=cos(a)*ring[1],y=sin(a)*ring[2]
   // Blend to zero rotation at the cheek. The front follows the tongue.
   const hinge=-.39*T.MathUtils.smoothstep(-ring[0],-.04,.092)
   const h=y+ring[3],z=ring[0]
   chin.push(x,h-.061,z-.135)
   openChin.push(x,h*cos(hinge)-z*sin(hinge)-.061,h*sin(hinge)+z*cos(hinge)-.135)
   const lip=T.MathUtils.smoothstep(sin(a),-.08,.32)*T.MathUtils.smoothstep(-ring[0],.014,.067)
   const c=cream.clone().lerp(new T.Color(0x251920),lip)
   tone.push(c.r,c.g,c.b)
   const i=j*32+k,q=j*32+(k+1)%32
   if(j)tri.push(i-32,i,q-32,q-32,i,q)
  }
 }
 const jawGeo=new T.BufferGeometry()
 jawGeo.setAttribute('position',new T.Float32BufferAttribute(chin,3))
 jawGeo.setAttribute('color',new T.Float32BufferAttribute(tone,3))
 jawGeo.setIndex(tri);jawGeo.computeVertexNormals()
 jawGeo.morphAttributes.position=[new T.Float32BufferAttribute(openChin,3)]
 const lower=new T.Mesh(jawGeo,faceCoat)
 head.add(lower)
 jaw.userData.lower=lower
 part(head,0x321f23,0,-.089,-.248,.087,.036,.155,oval)
 const tongue=group(jaw,0,.007,-.133)
 part(tongue,0xc86575,0,-.01,-.05,.078,.026,.192,oval)
 part(tongue,0xd77982,0,-.018,-.129,.071,.023,.068,oval).rotation.x=-.31
 part(tongue,0xb24d5d,0,.006,-.09,.004,.004,.091,oval)
 batchParts(tongue)
 for(let side of [-1,1]){


  for(let k=0;k<8;k++){
   const a=k%4,row=Math.floor(k/4)
   part(head,0x76675f,side*(.078+.002*a-.003*row),-.057-.014*row+.003*a,-.331+.018*a+.009*row,.0026,.0026,.0026,oval)
  }
  const ear=group(head,side*.119,.125,.018)
  ear.scale.y=[1.135,1.24,1.17,1.26,1.13,1.235][index]+.025*side
  huskyEar(ear,side,cap,vary)
  ears.push(ear)
  part(head,cream.getHex(),side*.134,-.009,.014,.092,.137,.204,oval).rotation.z=side*.45
  coat(head,0xf6f2ec,side*.143,-.01,.025,.113,.172,.211,450,-.47)
 }
 batchParts(jaw);batchParts(head)
 return {head,eyes,ears,jaw,tongue}
}
function clamp01(n){return Math.min(1,Math.max(0,n))}
// One phase starts at first forefoot contact. Each eighth samples the
// catch, weight transfer, gathered stride, hind drive and extension.
const runPose={
 height:[.012,-.027,-.037,-.002,.016,-.013,.005,.047],
 pitch:[-.035,-.134,-.161,-.05,.058,.15,.186,.101],
 gather:[-.47,-.24,.29,.89,1,.55,-.16,-.62],
 nod:[-.028,-.045,-.042,-.015,.021,.044,.025,-.003]
}
function periodic(track,phase){
 // Reverse strides wrap through frame zero in the opposite direction.
 const f=(phase-Math.floor(phase))*8,i=Math.floor(f),t=f-i
 const a=track[(i+7)%8],b=track[i],c=track[(i+1)%8],d=track[(i+2)%8]
 return b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a)))
}
// Deform coat, guard hairs and straps in the same coordinates. The two
// shapes flex the lumbar spine and twist the ribcage against the pelvis.
function rigBack(body,brush=false){
 const pieces=[]
 for(const mesh of body.children){
  if(!mesh.isMesh||mesh.isSkinnedMesh)continue
  const geo=mesh.geometry,pos=geo.attributes.position
  const scapula=[new Float32Array(pos.count*3),new Float32Array(pos.count*3)]
  const bend=new Float32Array(pos.count*3),twist=new Float32Array(bend.length),pelvis=new Float32Array(bend.length)
  for(let j=0;j<pos.count;j++){
   const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j),k=3*j
   if(brush){
    const u=clamp01(z/.56)
    bend[k+1]=.115*u*u
    twist[k]=.146*u*u
    continue
   }
   // A sliding shoulder blade raises the coat just behind the withers.
   const load=scapula[x<0?0:1]
   const blade=Math.exp(-((z+.278-.32*y)**2)*81-((y-.113)**2)*39)*clamp01(abs(x)*7)
   const triceps=Math.exp(-((z+.21)**2)*102-((y+.053)**2)*84)*clamp01(abs(x)*8)
   load[k]=Math.sign(x)*(.024*blade-.012*triceps)
   load[k+1]=.023*blade
   load[k+2]=-.042*blade
   const hips=T.MathUtils.smoothstep(z,-.24,.34)
   const arch=Math.exp(-((z-.058)**2)*25)
   bend[k+1]=.041*arch-.014*hips
   bend[k+2]=.012-.083*hips+.042*y*arch
   twist[k]=(.084-y)*(.9-1.9*hips)
   twist[k+1]=x*(1-2*hips)
   twist[k+2]=x*(1-2*hips)*1.29
   // Rotate around the sacrum, with the load easing into the loin.
   const weight=T.MathUtils.smoothstep(z,-.16,.32)
   pelvis[k]=weight*(.029-.115*y+.107*(z-.3))
   pelvis[k+1]=weight*.115*x
   pelvis[k+2]=-weight*.107*x
  }
  geo.morphTargetsRelative=true
  geo.morphAttributes.position=[new T.BufferAttribute(bend,3),new T.BufferAttribute(twist,3)]
  if(!brush)geo.morphAttributes.position.push(new T.BufferAttribute(pelvis,3),...scapula.map(data=>new T.BufferAttribute(data,3)))
  mesh.updateMorphTargets()
  pieces.push(mesh)
 }
 return pieces
}
for(let i=0;i<6;i++){
 let root=group(scene),body=group(root,0,.61,0),legs=[],fur=[0x111722,0xa6acb7,0x895744,0x151519,0x435569,0xd3c7ae][i]

 // Cross sections from breastbone to tail. Keep the topline almost
 // level behind the withers and draw the flank up behind the last rib.
 const stock=[1.076,.985,.95,1.05,.933,.993][i]
 const rib=[
  [-.566,.036,.001,.002],[-.529,.048,.109,.134],
  [-.46,.067,.166,.212],[-.37,.059,.193,.249],
  [-.29,.023,.199,.252],[-.202,.004,.194,.247],
  [-.105,.001,.183,.23],[.001,.021,.165,.201],
  [.10,.047,.143,.173],[.172,.059,.142,.162],
  [.245,.05,.165,.171],[.306,.038,.18,.175],
  [.373,.021,.176,.164],[.438,.006,.145,.136],
  [.485,-.006,.089,.093],[.507,-.012,.009,.019]
 ].map(([z,y,w,h])=>[z,y,w*stock,h*(.5+.5*stock)])
 pelt(body,rib,fur)
 const {head,eyes,ears,jaw,tongue}=huskyHead(body,i,fur)
 head.scale.set([.845,.853,.865,.84,.842,.863][i],.926,[.701,.717,.731,.715,.684,.694][i])
 const shape=[
  [1.065,1.042,1.055,.948,.28],[.964,.949,.959,1.069,.56],
  [.971,1.065,1.044,.977,.4],[1.033,.971,.994,1.028,.35],
  [.984,1.026,1.04,.966,.52],[.93,.94,.947,1.052,.23]
 ][i]
 root.scale.set(shape[0],shape[1],shape[2]*1.045)
 for(let a of [-1,1]){
 // Padded X-back webs converge at the tug loop above the base of the tail.

 const junction=[a*.194,.064,-.348]
 ribbon(body,[junction,[a*.175,.055,-.435],[a*.127,.014,-.505],[a*.074,-.001,-.543],[0,-.008,-.557]],rib,.029)
 const web=[junction,[a*.196,.103,-.278],[a*.153,.163,-.192],[a*.087,.209,-.105],[0,.224,-.025],[-a*.083,.193,.077],[-a*.145,.119,.193],[-a*.16,.115,.30],[-a*.117,.122,.403],[0,.104,.47]]
 ribbon(body,web,rib,.023,a>0)
 ribbon(body,[junction,[a*.174,.19,-.321],[a*.105,.274,-.34],[0,.309,-.365]],rib,.027)
 // Rounded, reinforced junction where the breast band takes the load.
 const tab=part(body,0x1a1c22,a*(.191*stock+.014),.065,-.348,.023,.084,.093,ball)
 tab.rotation.y=-a*.12;tab.userData.moving=true;tab.userData.strap=true
 const pin=part(body,0x92836d,a*(.191*stock+.025),.065,-.348,.007,.014,.014,ball)
 pin.userData.moving=pin.userData.strap=true
 for(let z of [-.31,.31]){
 const {leg,shin,paw,foot}=canineLeg(body,a,z,fur)
 const contact=pawPads[i*4+legs.length]
 legs.push({leg,shin,paw,foot,contact,a,z})
 }}

 const throat=group(body,0,.117,-.34)
 pelt(throat,[[-.37,0,.043,.06],[-.28,.008,.135,.133],[-.193,.015,.15,.149],[-.113,.013,.164,.161],[-.054,.003,.174,.162],[.034,-.022,.14,.153]],fur,false,true)
 const tug=group(body,0,.104,.47)
 part(tug,brass,0,0,0,1,1,1,new T.TorusGeometry(.023,.005,6,12)).rotation.x=PI/2
 let tail=group(body,0,.063,.409)
 const plume=[1.06,.9,1.15,.98,1.08,.91][i]
 tail.scale.set(plume,plume,[.96,1.04,1.03,.92,1.07,.94][i])
 pelt(tail,[[0,0,.048,.047],[.066,.054,.074,.079],[.15,.116,.081,.09],[.236,.15,.098,.097],[.34,.157,.086,.089],[.446,.133,.062,.066],[.523,.096,.026,.035],[.564,.071,.002,.002]],fur,true)
 batchParts(body);batchParts(head)
 
 dogs.push({sink:0,brushMeshes:rigBack(tail,true),backMeshes:rigBack(body),root,body,head,legs,tail,tug,eyes,ears,jaw,tongue,throat,shape,steps:[.48,4.07,2.02,5.36,3.82,1.15][i],breathing:i*.83,speed:0,effort:0,lope:0,bracing:0,reach:0,load:0,cantering:false})
}
// A broken-edged vapor texture, shared across the whole team.
const vapor=texture(96,c=>{
 for(let j=0;j<22;j++){
  const x=48+sin(j*2.4)*(6+j),y=48+cos(j*2.4)*(5+j*.71),r=32-j*.72
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'#ffffff57');g.addColorStop(1,'#ffffff00')
  c.fillStyle=g;c.fillRect(0,0,96,96)
 }
})
const jet=new T.Vector3()
for(const dog of dogs){
 dog.nextMist=0
 dog.mist=Array.from({length:7},()=>{
  const cloud=new T.Sprite(new T.SpriteMaterial({map:vapor,transparent:true,depthWrite:false}))
  cloud.visible=false
  scene.add(cloud)
  return {cloud,velocity:new T.Vector3()}
 })
}
function exhale(dog,dt,i){
 if(!dt)return
 const effort=Math.min(1,dog.speed/9),t=weatherTime.value
 dog.nextMist-=dt
 if(dog.breathing%(2*PI)<1.54&&dog.nextMist<=0){
  const w=dog.mist.find(w=>!w.cloud.visible)
  if(w){
   const {cloud,velocity}=w
   w.age=0;w.life=(.94-.57*effort)*(.93+.13*sin(t*7+i))
   cloud.visible=true
   dog.head.localToWorld(cloud.position.set(.019*sin(t*38),-.068,-.408))
   jet.set(.17*sin(t*29+i),-.24,-1).transformDirection(dog.head.matrixWorld)
   velocity.copy(jet).multiplyScalar(1.05+effort*.74)
   velocity.x-=sin(dog.root.rotation.y)*dog.speed
   velocity.z-=cos(dog.root.rotation.y)*dog.speed
   cloud.material.rotation=i+t*3
   dog.nextMist=.116-.068*effort
  }
 }
 for(const w of dog.mist){
  const {cloud,velocity}=w
  if(!cloud.visible)continue
  const u=(w.age+=dt)/w.life
  if(u>=1){cloud.visible=false;continue}
  const drag=3.8+effort*2.3,decay=Math.exp(-dt*drag)
  cloud.position.addScaledVector(velocity,(1-decay)/drag)
  velocity.multiplyScalar(decay)
  cloud.position.x+=dt*(.09+gust.value*.87+.085*sin(t*9+i))
  cloud.position.y+=dt*(.1+.43*u)
  cloud.material.rotation+=dt*.65
  const size=.079+.59*u
  cloud.scale.set(size*1.24,size,1)
  cloud.material.opacity=(.27-.083*polar.value)*sin(PI*u)*(1-u)
 }
}
// Throw powder at toe-off. Particles have independent trajectories in
// world space and land behind the team instead of following the dogs.
const particleCount=1800
const spray=new Float32Array(3*particleCount).fill(-30),velocities=new Float32Array(spray.length)
let nextParticle=0
function scatterPowder(X,Y,Z,radius,count,speed){
 for(let k=0;k<count;k++){
  const n=nextParticle*3
  nextParticle=(nextParticle+1)%particleCount
  const angle=rand()*PI*2,r=radius*rand()
  spray[n]=X+r*sin(angle);spray[n+1]=Y+r*.61; spray[n+2]=Z+r*cos(angle)
  velocities[n]=speed*(1.6*sin(angle)+gust.value)
  velocities[n+1]=speed*(rand()*1.8-.4)
  velocities[n+2]=speed*1.4*cos(angle)
 }
}
function kick(origin,angle,amount,force,side=0,runner=false){
 const ice=freeRoam?1-T.MathUtils.smoothstep(lakeMargin(origin.x,-origin.z),.89,1.12):iceAt(-origin.z,ridingLane(-origin.z))
 const depth=clamp01(looseDepth(origin.x,-origin.z)/.14)
 const height=surfaceHeight(origin.x,-origin.z)
 amount=Math.round(amount*(1-.94*ice)*(.84+.46*depth)+rand()-.5)
 force*=Math.min(1,.21+v*.42)*(1-.62*ice)*(.95+.19*depth)
 for(let k=0;k<amount;k++){
  let n=nextParticle*3
  nextParticle=(nextParticle+1)%particleCount
  spray[n]=origin.x+(rand()-.5)*.126
  spray[n+1]=height+.032+rand()*.065
  spray[n+2]=origin.z+(rand()-.5)*.14
  const speed=force*(.61+rand()*1.58)-Math.min(v,14)*(.06+.21*rand())
  const throwSide=((rand()-.5)*1.61+side*(.86+1.24*rand()))*force
  velocities[n]=-sin(angle)*speed+cos(angle)*throwSide
  velocities[n+1]=(.84+rand()**1.55*(runner?1.53:2.09))*force
  velocities[n+2]=cos(angle)*speed+sin(angle)*throwSide
 }
}
const sprayGeo=new T.BufferGeometry()
sprayGeo.setAttribute('position',new T.BufferAttribute(spray,3))
const powder=new T.Points(sprayGeo,new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{polar,px:{value:1}},
 vertexShader:`
 uniform float px;
 varying float mist;
 void main(){
  vec4 view=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*view;
  mist=step(.64,uv.x);
  gl_PointSize=clamp(px*mix(27.,192.,mist)*(.72+.69*uv.y)/max(.5,-view.z),1.,px*45.);
  if(position.y < -25.)gl_Position=vec4(2.,2.,2.,1.);
 }`,
 fragmentShader:`
 uniform float polar;
 varying float mist;
 void main(){
  float r=length(gl_PointCoord-.5);
  float alpha=(1.-smoothstep(.045,.5,r))*mix(.94,.215,mist)*(1.-.27*polar);
  alpha*=1.-.23*mist*smoothstep(.3,1.,abs(sin(gl_PointCoord.x*19.+sin(gl_PointCoord.y*22.))));
  float light=smoothstep(-.28,.29,.5-gl_PointCoord.y);
  vec3 snow=mix(vec3(.61,.735,.89),vec3(1.,1.,1.),light);
  gl_FragColor=vec4(snow*mix(vec3(1.),vec3(.42,.57,.78),polar),alpha);
 }`
}))
const sizes=new Float32Array(particleCount*2)
for(let i=0;i<sizes.length;i++)sizes[i]=(i*.618034)%1
sprayGeo.setAttribute('uv',new T.BufferAttribute(sizes,2))
powder.frustumCulled=false;scene.add(powder)

// Stable world-space particles. Each layer wraps behind the camera with
// a boundary fade. Near flakes soften as they pass the lens.
const flakes=new Float32Array(3600)
for(let i=0;i<flakes.length;i++)flakes[i]=rand()*44-22
const snowMotion={value:new T.Vector3()},lastSnowCamera=new T.Vector3()
function snowLayer(count,radius,size,opacity,random=rand){
 const data=new Float32Array(count*3),detail=new Float32Array(count*3)
 for(let i=0;i<data.length;i++){
  data[i]=(random()-.5)*radius*2
  detail[i]=random()
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(data,3))
 geo.setAttribute('variation',new T.BufferAttribute(detail,3))
 const mat=new T.ShaderMaterial({
  uniforms:{storm,flight,winterShadow,shadowSpace:{value:sun.shadow.matrix},clock:weatherTime,gust,windShift,polar,snowMotion,lightDir:{value:lightAxis},R:{value:radius},width:{value:size},density:{value:opacity},pixelScale:{value:1}},
  transparent:true,depthWrite:false,
  vertexShader:(renderer.capabilities?.vertexTextures?shaftGLSL:"float sunThrough(vec3 point){return 1.;}\n")+`
   uniform float storm,flight,clock,R,width,pixelScale,density,windShift,gust,polar;
   uniform vec3 snowMotion,lightDir;
   attribute vec3 variation;
   varying vec4 flake; varying float resolved;
   varying vec2 axis;
   varying vec3 tint;
   void main(){
    // Light clusters sail together in eddies, denser grains fall faster.
    float seed=variation.y*47.;
    float mass=variation.z;
    float t=clock*(.87+1.23*mass)+seed;
    float roll=sin(1.67*t+variation.x*17.);
    float sail=1.-mass*.62;
    float drift=.31*clock+windShift*(.7+.49*sail);
    float sink=.46+.91*mass;
    vec3 p=position+vec3(drift,-clock*sink,.12*drift);
    p=mod(p-cameraPosition+R,2.*R)-R;
    float extent=max(max(abs(p.x),abs(p.y)),abs(p.z));
    vec3 world=p+cameraPosition;
    float wave=dot(world,vec3(.43,.32,.26))-clock*.74-.43*drift;
    float swirl=sin(wave);
    p+=sail*vec3(.34*sin(t)+.08*roll+.48*swirl,.08*roll+.17*gust*swirl,.27*cos(t)+.21*cos(wave));
    vec4 mv=viewMatrix*vec4(p+cameraPosition,1.);
    float z=max(.01,-mv.z);
    float soft=1.-smoothstep(.45,3.25,z);
    float diameter=width*(.44+.96*variation.x*variation.x)*(.86+.14*roll)/z;
    // Project the fall and camera velocities into the same screen plane.
    vec3 velocity=vec3(.31+2.37*gust*(.7+.49*sail)+sail*(.46*cos(t)-.39*cos(wave)),-sink,.12-.31*sin(t));
    vec3 relative=mat3(viewMatrix)*(velocity-snowMotion);
    vec2 motion=(relative.xy+relative.z*mv.xy/z)*vec2(1.,-1.);
    axis=motion/max(.001,length(motion));
    // Optical streak length follows projected speed and distance.
    float shutter=clamp(4.6*length(motion)/max(z,1.),0.,15.);
    float stretch=(.09+.57*smoothstep(.7,7.,length(motion)))*(1.-soft);
    stretch=mix(stretch,clamp(shutter/(diameter*.79+.83),.13,4.8),storm);
    stretch*=1.-.78*smoothstep(.01,.58,flight);
    float glow=pow(max(0.,dot(normalize(p),lightDir)),14.);
    float glint=pow(max(0.,cos(2.16*t+seed)),24.)*(.28+.72*glow);
    float alpha=density*(.69+.26*variation.y+.14*roll+.15*swirl+.13*gust+.48*glint);
    alpha*=smoothstep(.32,1.52,z)*(1.-smoothstep(.71*R,R,extent))*smoothstep(.27,1.22,diameter);
    float band=sin(world.x*.36+world.z*.19-drift*.43+sin(world.y*.85+clock*.42));
    alpha*=mix(1.,.91+.28*band+.13*swirl,storm)*(1.-.57*flight);
    alpha*=mix(1.,.69/(1.+.12*stretch),storm);
    flake=vec4(min(alpha,.96)*(1.-.71*soft),soft,stretch,t*.91);
    tint=mix(mix(vec3(.89,.944,1.),vec3(1.,.947,.817),.18+.82*glow),vec3(.71,.855,1.),polar);
    float direct=sunThrough(p+cameraPosition);
    tint*=mix(vec3(.76,.84,.96),vec3(1.),direct);
    tint+=(.13*glint+.07*roll)*direct;
    tint+=vec3(.15,.057,.015)*direct*glow*(1.-polar);
    tint=mix(tint,vec3(.89,.943,1.)*(.87+.16*mass),storm*.88);
    gl_PointSize=clamp(mix(diameter*(1.28+soft+stretch),diameter*(1.16+soft)+shutter,storm),1.3,29.)*pixelScale;resolved=gl_PointSize;
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`
   varying vec4 flake; varying float resolved;
   varying vec2 axis;
   varying vec3 tint;
   void main(){
    vec2 q=gl_PointCoord-.5;
    float soft=flake.y;
    vec2 uv=vec2(dot(q,axis),dot(q,vec2(axis.y,-axis.x))*(1.+flake.z));
    float r=length(uv);
    // Resolve a tumbling, scalloped cluster only on larger in-focus flakes.
    if(resolved>4. && soft<.95 && flake.z<.78){
     float angle=atan(uv.y,uv.x+.00001)+flake.w;
     r*=1.+(.14*cos(6.*angle)+.09*sin(3.*angle+flake.w))*(1.-soft);
    }
    float core=1.-smoothstep(.135-.12*soft,.355+.13*soft,r);
    float halo=1.-smoothstep(.09,.5,length(mix(q,uv,min(1.,flake.z*.69))));
    gl_FragColor=vec4(tint,flake.x*(.8*core+.2*halo));
   }`
 })
 const cloud=new T.Points(geo,mat)
 cloud.frustumCulled=false;cloud.renderOrder=9;scene.add(cloud)
 mat.userData.layer=cloud
 return mat
}
// Separate snow curtain so regular skies keep their original particle budget.
let stormSeed=491
const stormRandom=()=> (stormSeed=stormSeed*16807%2147483647)/2147483647
const squalls=[snowLayer(29100,16,20,.94,stormRandom),snowLayer(2900,7.4,32,.76,stormRandom)]
const snowfall=[snowLayer(7680,20,42,.91),snowLayer(1340,8.2,29,.98),snowLayer(154,4.2,23,.87)]

// Landmarks live in separate groups so only the nearby stretch is drawn.
const landmarks=[]
function landmark(d,x,y=0){
 const obj=group(scene,x,y+elevation(d),-d)
 landmarks.push({d,obj})
 return obj
}
function beam(parent,color,from,to,width,depth=width){
 const start=new T.Vector3(...from),end=new T.Vector3(...to),dir=end.clone().sub(start)
 const obj=part(parent,color,0,0,0,width,dir.length(),depth)
 obj.position.copy(start).lerp(end,.5)
 obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
 return obj
}
const bark=0x503330,antler=0xb59871,snowWhite=0xf2f5ff,lakeRed=0xb72d1b
const bull=landmark(68,6),neck=group(bull,-.64,1.76,0)
const mooseLegs=[],mooseEars=[]
function tapered(parent,color,from,to,wide,narrow){
 const a=new T.Vector3(...from),b=new T.Vector3(...to),length=a.distanceTo(b)
 const mesh=part(parent,color,0,0,0,1,length,1,new T.CylinderGeometry(narrow,wide,1,10))
 mesh.position.copy(a).lerp(b,.5)
 mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize())
 return mesh
}
for(const a of [-1,1])for(const side of [-1,1]){
 const thigh=group(bull,a*.639,1.27,side*.217),shin=group(thigh,a*.093,-.65,0)
 const hoof=group(shin,-a*.093,-.55,0)
 part(thigh,0x4b322d,0,.029,0,.515,.932,.348,ball)
 tapered(thigh,0x513732,[0,-.14,0],[a*.093,-.65,0],.151,.07)
 part(shin,0x6c5041,0,0,0,.163,.21,.169,ball)
 tapered(shin,0x907866,[0,0,0],[-a*.093,-.555,0],.068,.046)
 for(const toe of [-1,1])part(hoof,0x282327,-.032,0,.031*toe,.177,.139,.079,ball).rotation.z=.24
 batchParts(thigh);batchParts(shin);batchParts(hoof)
 mooseLegs.push({a,side,thigh,shin,hoof})
}
part(bull,bark,.988,1.52,0,.23,.42,.18,ball).rotation.z=.35
part(neck,0x332324,-.758,-.075,0,.151,.52,.137,ball)
for(let i=0;i<26;i++){
 const a=i*2.399,r=.071*Math.sqrt(i/26)
 tapered(neck,i%2?0x49312a:0x372422,[-.756+r*sin(a),-.102,r*cos(a)],
   [-.688+r*sin(a),-.387+.055*sin(3.72*i),r*.68*cos(a)],.033,.003)
}
for(const side of [-1,1]){
 const ear=group(neck,-.49,.58,.159*side)
 part(ear,0x51362d,.032,.107,0,.165,.394,.129,ball)
 part(ear,0xa17867,-.012,.131,0,.112,.291,.113,ball)
 batchParts(ear);mooseEars.push({ear,side})
 part(neck,0x271d1a,-.829,.406,side*.191,.151,.112,.061,ball)
 part(neck,0x120f0e,-.836,.402,side*.213,.086,.071,.043,ball)
 part(neck,0xffe6c9,-.851,.418,side*.234,.019,.014,.01,ball)
 part(neck,0x251917,-1.245,.13,side*.157,.113,.061,.053,ball).rotation.z=.51
 part(neck,0x312124,-1.119,-.011,side*.156,.299,.022,.049,ball).rotation.z=.24
 tapered(neck,0x96704e,[-.684,.515,side*.14],[-.53,.728,side*.71],.069,.087)
 const hand=group(neck,-.455,.798,side*.77)
 hand.rotation.x=-side*.71
 part(hand,0xb6926b,0,0,0,.807,.117,.483,ball)
 for(let j=0;j<8;j++){
  const u=j/7,q=u-.5,X=.743*q,Y=.137+.18*sin(PI*u)+.069*cos(23*j)
  const start=[X*.87,0,.066*side],elbow=[X,.056,side*(.173+.043*cos(u*7))]
  const bend=[X*1.18,Y*.58,(.208+.031*sin(j*3.6))*side]
  tapered(hand,0xb6926b,start,elbow,.081,.059)
  tapered(hand,0xc6a478,elbow,bend,.059,.036)
  tapered(hand,0xdbbf97,bend,[X*1.37+.033*sin(j),Y,.19*side],.036,.004)
 }
 batchParts(hand)
}
batchParts(neck);batchParts(bull)
const pond=landmark(187,pondX,.087)
const iceMap=texture(512,(c,n)=>{
 c.fillStyle='#8eb6cc';c.fillRect(0,0,n,n)
 for(let k=0;k<1500;k++){
  c.fillStyle=rand()<.5?'#4881a926':'#ecf5ff3d';c.fillRect(rand()*n,rand()*n,rand()*66,rand()*2.5)
 }
 for(let i=0;i<15;i++){
  c.beginPath();let x=rand()*n,y=rand()*n
  c.moveTo(x,y)
  for(let j=0;j<12;j++){x+=rand()*15-5;y+=rand()*9;c.lineTo(x,y)}
  c.strokeStyle='#f8ffff66';c.stroke()
 }
})
const lake=new T.Mesh(new T.CircleGeometry(1,72).rotateX(-PI/2),new T.MeshBasicMaterial({map:iceMap}))
lake.scale.set(10,1,15);pond.add(lake)
const hut2=group(pond,5.9,0,-1.5)
hut2.rotation.y=.65
part(hut2,lakeRed,0,1.04,0,2.85,2.08,2.6)
part(hut2,trim,0,1.05,1.329,.95,2,.1)
part(hut2,0xffb641,0,1.49,1.39,.62,.59,.08).material.emissive.setHex(0xff9236)
for(let a of [-1,1]){
 part(hut2,snowWhite,a*.84,2.35,0,1.92,.2,3.2).rotation.z=-a*.39
 part(hut2,white,a*1.375,1.05,1.33,.13,2.14,.13)
 part(hut2,0xfee690,a*1.435,1.23,0,.057,.75,1.12)
 part(hut2,lakeRed,0,2.16,0,1.74,.64,2.58)
}
part(hut2,trim,.85,2.63,-.47,.18,1.18,.18)
beam(hut2,trim,[-1.23,0,1.65],[-1.33,4.48,1.65],.052)
const pennant=part(hut2,0xff692a,-.81,4.1,1.65,.98,.53,1,new T.PlaneGeometry(1,1,12,4))
pennant.material.side=T.DoubleSide
for(let j=0;j<3;j++){
 let X=4+j*1.35,Z=3+j*.44
 part(pond,0x324e5d,X,.012,Z,.48,.012,.53,ball)
 beam(pond,wood,[X+.3,0,Z],[X+.12,.71,Z],.045)
 part(pond,0xff4022,X+.21,.68,Z,.25,.154,.034)
}
pennant.userData.moving=true;batchParts(hut2);batchParts(pond)
const iceShade=new T.Mesh(shadowPlane,new T.MeshBasicMaterial({color:0x304765,map:soft,transparent:true,opacity:.52,depthWrite:false}))
iceShade.scale.set(6,1,5);iceShade.position.set(6,.034,-.87);pond.add(iceShade)
const plane=landmark(390,path(390)+10.4,.298)
plane.rotation.y=.53
const enamel=0xca2818,glass=0x273b4c
part(plane,enamel,0,1.4,0,6.78,1.31,1.38,ball)
part(plane,enamel,2.68,1.49,0,3.8,.58,.68,ball)
part(plane,glass,-.83,2.01,0,2.25,.78,1.35,pack)
part(plane,enamel,-.62,2.456,0,1.68,.211,10.9,pack)
part(plane,snowWhite,-.62,2.541,0,1.52,.118,10.21,pack)
part(plane,enamel,3.87,1.94,0,1.31,1.52,.17,ball).rotation.z=.28
part(plane,white,3.87,2.15,0,1,.18,.19)
part(plane,enamel,3.67,1.48,0,1.24,.11,3.59,pack)
part(plane,trim,-3.21,1.5,0,.56,1.04,1.08,ball)
part(plane,0xe8b43c,-3.59,1.5,0,.32,.32,.32,ball)
const propeller=part(plane,0x26232a,-3.48,1.51,0,.12,2.64,.23,ball)
for(let side of [-1,1]){
 part(plane,white,-.24,1.44,side*.666,3.49,.12,.045)
 part(plane,enamel,-.66,2.01,side*.68,.109,.79,.08)
 beam(plane,glass,[-1.01,1,side*.52],[-.35,2.44,side*3.72],.065)
 for(let k of [-1,1])beam(plane,glass,[k-.69,1,side*.46],[-.61,.08,side*.98],.098)
 part(plane,glass,-.74,.063,side*.98,2.69,.155,.31,pack)
 part(plane,glass,-1.99,.161,side*.98,.46,.12,.31).rotation.z=-.46
}
propeller.userData.moving=true;batchParts(plane)
// A short passenger train crosses the trail as the team approaches.
const bridge=landmark(493,path(493)),locomotive=group(bridge,0,6.93,0)
const timber=0x643e2e,steel=0x303440
for(let side of [-1,1]){
 part(bridge,timber,0,6.21,side*1.38,175,.69,.34)
 part(bridge,white,0,6.63,side*1.38,175,.16,.46)
 part(bridge,steel,0,6.72,side*.88,175,.16,.12)
 for(let k=0;k<10;k++){
  const X=side*(6.05+k*8)
  for(let z of [-1.2,1.2]){
   beam(bridge,timber,[X+side*.6,-.35,z],[X,6.13,z],.39)
   if(k<9){
    beam(bridge,timber,[X,.57,z],[X+side*8,5.98,z],.215)
    beam(bridge,timber,[X,5.98,z],[X+side*8,.57,z],.215)
   }
  }
  part(bridge,steel,X,5.92,0,.69,.28,3.51)
 }
}
part(bridge,timber,0,6.35,0,175,.32,3.16)
for(let j=0;j<5;j++){
 const X=-j*10.2
 const paint=j===0?0xb8301b:0x234d4a
 part(locomotive,steel,X,.55,0,10,.49,2.44)
 part(locomotive,paint,X,1.95,0,9.78,2.52,2.65)
 part(locomotive,white,X,3.27,0,9.92,.23,2.72)
 part(locomotive,0xe4a552,X,1.4,0,9.82,.14,2.69)
 for(let face of [-1,1]){
  for(let k=0;k<7;k++){
   let X2=X-3.89+1.29*k
   part(locomotive,j===0&&k<5?steel:0xffdf89,X2,2.32,face*1.33,.94,.96,.08)
  }
  for(let k of [-4,-2.8,2.8,4])part(locomotive,steel,X+k,.29,face*1.08,.95,.94,.29,ball)
 }
}
mats[0xffdf89].emissive.setHex(0xff9b33)
batchParts(locomotive);batchParts(bridge)
let trainX=-91,trainDeparted=false
function animateTrain(dt){
 if(routeID!=='mail')return
 if(s<379){trainX=-91;trainDeparted=false}
 if(s>=379&&!trainDeparted&&s>=450-Math.max(4,v)*6.86)trainDeparted=true
 if(trainDeparted&&mode==='running'){
  trainX+=dt*13.6
 }
 locomotive.position.x=trainX
 locomotive.visible=trainX<117
}
// Leave hair cards and facial details out of the depth pass.
function casts(group){
 group.traverse(o=>{
  if(o.isMesh&&!o.material.transparent&&!o.isSprite){
   const size=o.geometry.attributes.position.count
   o.castShadow=o.material===enamelPaint||size<3000||o.isSkinnedMesh||o.parent===sled||o.parent===hut
   if(o.material===hairMaterial&&!o.geometry.index)o.castShadow=false
   if(o.material.isMeshLambertMaterial)o.receiveShadow=true
  }
 })
}
// The rider stays in sled coordinates. Both boots rest on the runners
// and each mitten grips the actual crossbar as the torso shifts.
function makeMusher(){
 const rider=group(sled),coat=group(rider),hood=group(coat,0,.603,0)
 const red=0xc94424,rust=0x9b321e,pants=0x263447,boot=0x372925,trim=0x203745
 const limbs=[]
 const puff=(parent,tint,x,y,z,w,h,d)=>part(parent,tint,x,y,z,w,h,d,ball)
 // Elliptical sections follow the cut of the garment, including a
 // dropped back hem and slightly uneven folds at the waist.
 function cloth(parent,sections,detail=0){
  const p=[],c=[],indices=[],n=36
  sections.forEach(([y,w,d,z,tint],j)=>{
   for(let i=0;i<n;i++){
    const a=i*2*PI/n,wrinkle=detail*(.004*sin(7*a+19*y)+.002*sin(15*a-6*y))
    const cut=detail*Math.max(0,.16-y)*.22
    p.push((w+wrinkle)*sin(a),y-cut*cos(a)+wrinkle,z+(d+wrinkle)*cos(a))
    const color=new T.Color(tint).multiplyScalar(1+wrinkle*18)
    c.push(color.r,color.g,color.b)
    const b=n*j+i,e=n*j+(i+1)%n
    if(j)indices.push(b-n,e-n,b,b,e-n,e)
   }
  })
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.setIndex(indices);geo.computeVertexNormals()
  parent.add(new T.Mesh(geo,enamelPaint))
 }
 const seam=(parent,color,r,...points)=>{
  const geo=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a))),14,r,5,false)
  part(parent,color,0,0,0,1,1,1,geo)
 }
 cloth(coat,[
  [-.112,.204,.161,.013,trim],[-.106,.243,.185,.014,trim],[-.079,.25,.191,.012,trim],
  [-.071,.254,.192,.011,rust],[.018,.248,.189,.012,red],[.094,.226,.164,.005,red],
  [.112,.22,.161,.005,rust],[.128,.232,.17,.006,red],[.17,.225,.166,.012,red],
  [.252,.239,.186,.004,red],[.346,.252,.19,.005,red],[.396,.257,.178,.005,red],
  [.408,.259,.179,.005,trim],[.456,.268,.174,0,trim],[.494,.237,.151,0,trim],
  [.536,.136,.121,0,trim],[.55,.012,.012,0,trim]
 ],1)
 seam(coat,0x6b2b20,.009,[0,-.096,-.175],[0,.12,-.169],[0,.33,-.189],[0,.514,-.147])
 for(const sign of [-1,1]){
  seam(coat,0x9f321a,.004,[sign*.178,-.105,.153],[sign*.153,.118,.134],[sign*.164,.287,.153],[sign*.203,.396,.119])
  seam(coat,0xf8bb65,.009,[0,.387,.19],[sign*.135,.397,.163],[sign*.206,.409,.116],[sign*.24,.427,.063])
 }
 // An insulated hood follows the head. Its storm opening frames a
 // continuous goggle lens and balaclava, with a double-stitched crown.
 cloth(hood,[
  [-.166,.14,.139,.014,trim],[-.117,.188,.18,.019,trim],
  [-.057,.198,.195,.025,trim],[.018,.186,.19,.026,rust],
  [.083,.173,.18,.023,red],[.152,.168,.168,.021,red],
  [.201,.146,.145,.017,red],[.241,.091,.105,.01,red],[.257,.005,.008,0,rust]
 ])
 for(const a of [-1,1]){
  seam(hood,0x972f1c,.005,[a*.094,-.015,.193],[a*.088,.078,.18],[a*.069,.205,.146],[a*.053,.244,.063],[a*.058,.231,-.091])
 }
 puff(hood,0x212c38,0,.051,-.118,.309,.343,.233)
 puff(hood,trim,0,-.036,-.14,.321,.194,.228)
 // A shallow wraparound snow lens follows the temples and dips at the nose.
 for(let layer=0;layer<2;layer++){
  const lens=new T.PlaneGeometry(1,1,28,10)
  const pos=lens.attributes.position
  for(let j=0;j<pos.count;j++){
   const u=2*pos.getX(j),v=2*pos.getY(j)
   const a=u*(1.48-.082*layer)*(.99-.083*v*v)
   const bridge=.026*Math.exp(-u*u*26)*(1-v)*.5
   const y=.09+v*(.067-.012*layer)*(1-.18*u*u)+bridge
   pos.setXYZ(j,.17*sin(a),y,-.093-(.147+.005*layer)*cos(a)-.008*(1-v*v))
  }
  lens.computeVertexNormals()
  const glass=new T.Mesh(lens,new T.MeshPhongMaterial({color:layer?0x97401b:0x18212c,side:T.DoubleSide,shininess:57,specular:layer?0xffe4a4:0x2b3644}))
  if(layer)glass.material.onBeforeCompile=shader=>{
   shader.uniforms.nightLens=polar
   shader.fragmentShader='uniform float nightLens;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 ray=reflect(-normalize(vViewPosition),normal)*mat3(viewMatrix);
    float sky=smoothstep(.02,.21,ray.y+.045*sin(ray.x*37.)+.018*cos(ray.x*51.));
    vec3 mirror=mix(vec3(.17,.086,.052),vec3(.95,.49,.16),sky);
    outgoingLight=outgoingLight*.52+mirror*mix(vec3(.65),vec3(.15,.22,.39),nightLens);
    #include <opaque_fragment>
   `)
  }
  hood.add(glass)
 }
 seam(hood,0xffce73,.003,[-.122,.119,-.203],[-.062,.125,-.242],[0,.126,-.254],[.062,.126,-.242],[.122,.118,-.203])
 // The fur ruff wraps back around the temples. Taper the individual
 // guard hairs away from the padded rim so the edge stays soft in profile.
 const tuftPos=[],tuftRGB=[],tuftIndices=[]
 const tawny=new T.Color(0x95705b),pale=new T.Color(0xffe7bd)
 const rim=(a,r)=>[.171*sin(a)*r,.061+.179*cos(a)*r,-.157+.031*sin(a)**2]
 for(let j=0;j<56;j++){
  const a=2*PI*j/56
  const collar=puff(hood,j%3?0xa17c60:0x997658,...rim(a,1),.058,.061,.086)
  collar.rotation.z=-a
 }
 for(let j=0;j<1900;j++){
  const a=j*2.39996,b=a+.39*sin(j*11),length=.021+.013*cos(47*j)+.006*sin(17*a)
  const [X,Y,Z]=rim(a,.91+.21*(.5+.5*sin(47.6*j)))
  const start=tuftPos.length/3,w=.0019+.00083*cos(7*j)
  const z=Z+.031*sin(j*14)
  tuftPos.push(X-w*cos(a),Y+w*sin(a),z,X+w*cos(a),Y-w*sin(a),z,
    X+length*sin(b),Y+length*cos(b)-.009,z-.019-.014*cos(j*.76))
  const tint=tawny.clone().lerp(pale,.38+.26*sin(129*j)+.13*cos(a))
  for(const shade of [.53,.71,1.18])tuftRGB.push(tint.r*shade,tint.g*shade,tint.b*shade)
  tuftIndices.push(start,start+1,start+2)
 }
 const fringeGeo=new T.BufferGeometry()
 fringeGeo.setAttribute('position',new T.Float32BufferAttribute(tuftPos,3))
 fringeGeo.setAttribute('color',new T.Float32BufferAttribute(tuftRGB,3))
 fringeGeo.setIndex(tuftIndices);fringeGeo.computeVertexNormals()
 hood.add(new T.Mesh(fringeGeo,hairMaterial))
 // Folded hood yoke and storm belt with a small leather utility pouch.
 for(const sign of [-1,1]){
  seam(hood,0x732c21,.006,[0,-.008,.218],[sign*.096,.007,.185],[sign*.171,.035,.102],[sign*.18,.075,.021])
  seam(coat,0x7c271d,.004,[sign*.038,.143,.18],[sign*.125,.148,.157],[sign*.216,.185,.076])
  for(let j=0;j<11;j++){
   const a=sign*(.15+j*.093)
   part(coat,0xe1a269,.247*sin(a),.113,.007+.182*cos(a),.011,.003,.005).rotation.y=a
  }
 }
 cloth(coat,[[.071,.246,.182,.006,0x36272a],[.079,.248,.184,.006,0x754738],
  [.121,.245,.181,.006,0x543327],[.129,.245,.183,.006,0x8c5c41]])
 part(coat,0x604135,0,.103,-.18,.106,.059,.018,pack)
 for(const sign of [-1,1]){
  part(coat,brass,sign*.05,.103,-.192,.008,.059,.009,pack)
  part(coat,brass,0,.103+sign*.026,-.192,.106,.008,.009,pack)
 }
 const pouch=group(coat,.154,.084,.16)
 pouch.rotation.y=.57
 part(pouch,hide,0,0,0,.131,.125,.062,pack)
 part(pouch,0x985937,0,.031,.033,.133,.059,.018,pack)
 puff(pouch,brass,0,.014,.044,.019,.019,.008)
 batchParts(pouch)
 // A short woven scarf tail trails from the collar on the windward side.
 const scarfGeo=new T.PlaneGeometry(1,1,4,13)
 const scarf=new T.Mesh(scarfGeo,new T.MeshLambertMaterial({map:wool,side:T.DoubleSide,color:0xffdcaa}))
 coat.add(scarf)
 function drape(t,speed,turn){
  const pos=scarfGeo.attributes.position
  const flow=T.MathUtils.smoothstep(speed,0,13)
  for(let j=0;j<14;j++)for(let k=0;k<5;k++){
   const u=j/13,w=(k-2)*.019
   const wave=sin(7*t-u*6)+.38*cos(11*t-9*u)
   pos.setXYZ(j*5+k,-.123+w+u*u*(.025*gust.value+.09*turn+.022*wave),
    .476-u*(.271-.091*flow)+u*w*.39*wave,.156+.071*sin(u*PI*.78)+u*u*(.021+.26*flow)+.012*u*wave+.007*cos(k*2))
  }
  pos.needsUpdate=true;scarfGeo.computeVertexNormals()
 }
 for(const side of [-1,1]){
  const joint=(color,width)=>{
   const shape=new T.LatheGeometry([[.11,-.5],[.4,-.46],[.48,-.37],[.491,-.24],[.47,-.12],[.493,-.07],[.481,.03],[.464,.23],[.441,.37],[.41,.45],[.16,.5]].map(([x,y])=>new T.Vector2(x,y)),18)
   const mesh=part(rider,color,0,0,0,width,1,width,shape)
   return (start,end)=>{
    mesh.position.lerpVectors(start,end,.5)
    mesh.scale.y=start.distanceTo(end)+width*.68
    mesh.quaternion.setFromUnitVectors(T.Object3D.DEFAULT_UP,end.clone().sub(start).normalize())
   }
  }
  // Inboard footholds let the boots sit under the hips.
  part(rider,0x502e23,side*.332,.103,1.275,.203,.052,.596,pack)
  part(rider,0x2c2825,side*.325,.134,1.275,.18,.022,.558,pack)
  for(let i=0;i<9;i++)part(rider,0x524438,side*.325,.146,1.045+.054*i,.164,.006,.014)
  const bootRoot=group(rider,side*.305,.141,side>0?1.389:1.137)
  part(bootRoot,0x1c2027,0,.028,-.044,.159,.067,.336,pack)
  puff(bootRoot,boot,0,.091,-.053,.167,.157,.324)
  puff(bootRoot,boot,0,.147,.015,.162,.238,.187)
  part(bootRoot,0x684730,0,.137,.009,.179,.037,.211,pack)
  puff(bootRoot,0x28292d,0,.182,.009,.207,.138,.237)
  for(let j=0;j<5;j++)part(bootRoot,0x10161d,0,.009,j*.061-.17,.163,.022,.028,pack)
  seam(bootRoot,0xa98860,.006,[-.057,.151,.089],[0,.158,.109],[.057,.151,.089])
  part(bootRoot,0x78422a,0,.173,.114,.036,.075,.014,pack)
  const grip=new T.Vector3(.257*side,.953,.529)
  puff(rider,0x382820,grip.x,grip.y,grip.z,.159,.162,.176)
  puff(rider,0x946840,grip.x-.05*side,.992,.491,.088,.079,.119)
  seam(rider,0xb68353,.004,[grip.x-.057,.998,.562],[grip.x,1.017,.586],[grip.x+.057,.998,.562])
  const upper=joint(red,.196),lower=joint(red,.173),thigh=joint(pants,.221),shin=joint(0x233143,.183)
  const elbow=puff(rider,rust,0,0,0,.154,.15,.15)
  const knee=puff(rider,pants,0,0,0,.174,.18,.188)
  const cuff=joint(trim,.192)
  limbs.push((weight,braking,step)=>{
   if(side>0){
    const {out,air,drive,heel,reach}=step
    // Lift clear of the footboard, plant outside the right runner,
    // roll through the toe, then bring the boot back over the deck.
    const pedal=braking*(1-out)
    const X=.305+.241*out-.183*pedal
    const Z=1.389-.32*reach+drive
    const floor=sled.localToWorld(new T.Vector3(X,0,Z))
    const ground=surfaceHeight(floor.x,-floor.z)-floor.y
    const tilt=.51*heel
    bootRoot.position.set(X,.141*(1-out)+(ground-.034)*out+air+.196*sin(tilt)
       +.078*sin(PI*pedal)-.021*pedal,Z)
    bootRoot.rotation.set(-tilt,.092*out,-.064*out)
   }
   const ankle=rider.worldToLocal(bootRoot.localToWorld(new T.Vector3(0,.111,0)))
   const hip=rider.worldToLocal(coat.localToWorld(new T.Vector3(.118*side,-.019,.008)))
   const shoulder=rider.worldToLocal(coat.localToWorld(new T.Vector3(.223*side,.441,0)))
   const k=knee.position.lerpVectors(hip,ankle,.505)
   const bend=Math.sqrt(Math.max(.003,.428**2-hip.distanceToSquared(ankle)*.25))
   k.z-=bend;k.y+=(ankle.z-hip.z)*bend/.8
   k.x+=side*.009+.062*weight+(side>0?.052*step.out:0)
   const e=elbow.position.lerpVectors(shoulder,grip,.52)
   const fold=Math.sqrt(Math.max(.009,.343**2-shoulder.distanceToSquared(grip)*.25))
   e.z+=fold*.71;e.x+=side*(.034+.32*fold)+.028*weight;e.y-=fold*.56
   thigh(hip,k);shin(k,ankle);upper(shoulder,e);lower(e,grip)
   cuff(grip.clone().lerp(e,.134),grip.clone().lerp(e,.26))
  })
  batchParts(bootRoot)
 }
 const postalPatch=texture(192,(ctx,n)=>{
  ctx.fillStyle='#192f3b';ctx.beginPath();ctx.arc(96,96,92,0,2*PI);ctx.fill()
  ctx.strokeStyle='#edbc72';ctx.lineWidth=7;ctx.stroke()
  ctx.lineWidth=3;ctx.setLineDash([5,4]);ctx.beginPath();ctx.arc(96,96,79,0,2*PI);ctx.stroke()
  ctx.fillStyle='#ffefd4'
  for(const [x,y,rot] of [[47,82,-.45],[77,58,-.23],[114,58,.23],[145,82,.45]]){
   ctx.beginPath();ctx.ellipse(x,y,11,16,rot,0,2*PI);ctx.fill()
  }
  ctx.beginPath();ctx.moveTo(57,126);ctx.bezierCurveTo(57,112,80,86,96,86)
  ctx.bezierCurveTo(114,86,136,113,136,126);ctx.bezierCurveTo(136,153,112,133,96,133)
  ctx.bezierCurveTo(78,133,57,153,57,126);ctx.fill()
 })
 const badgeMesh=new T.Mesh(new T.PlaneGeometry(.119,.119),new T.MeshLambertMaterial({map:postalPatch,alphaTest:.42}))
 badgeMesh.position.set(0,.305,.204);coat.add(badgeMesh)

 part(rider,0x242831,0,.096,1.375,.57,.052,.227,pack)
 batchParts(coat);batchParts(hood)
 // Snow on the hood and shoulders catches the sky light. Cloth uses
 // local coordinates so folds and windblown flecks stay on the garment.
 const frostLoad={value:0}
 const weave=enamelPaint.clone()
 weave.customProgramCacheKey=()=>'winterWear'
 weave.onBeforeCompile=shader=>{
  shader.uniforms.weft={value:weatherNoise}
  shader.uniforms.frostLoad=frostLoad
  shader.vertexShader='varying vec3 clothPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n clothPos=position;')
  shader.fragmentShader='uniform float frostLoad;uniform sampler2D weft;varying vec3 clothPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 fabric=clothPos.xy+clothPos.z*vec2(.47,.63);
   vec3 fleck=texture2D(weft,fabric*.76).rgb;
   float wrinkle=texture2D(weft,fabric*vec2(.042,.126)).r;
   float crown=smoothstep(.16,.99,(normal*mat3(viewMatrix)).y);
   outgoingLight*=.795+.22*wrinkle+.21*fleck.g;
   outgoingLight+=vec3(.03,.036,.052)*(.3+.7*crown);
   float seam=abs(fract(clothPos.y*10.+.29*wrinkle)-.5);
   float weaveLine=smoothstep(.445,.496,seam)*(1.-smoothstep(.002,.013,fwidth(clothPos.y)));
   outgoingLight*=1.-.16*weaveLine;
   float snow=smoothstep(.78-.37*frostLoad,.96-.19*frostLoad,fleck.r*.67+wrinkle*.33)*crown;
   outgoingLight=mix(outgoingLight,vec3(.59,.74,.9)*(.26+dot(outgoingLight,vec3(.5))),snow*.86);
   #include <opaque_fragment>
  `)
 }
 rider.traverse(o=>{if(o.material===enamelPaint)o.material=weave})
 casts(rider)
 let weight=0,hips=0,braking=0,ankle=0,look=0,load=0,previous=0
 let across=0,grade=0,cushion=0
 let launchStep=null
 function begin(){
  if(time===0)weight=hips=braking=ankle=look=load=previous=across=grade=cushion=0
  launchStep={index:0,age:0,contact:0,returning:false,stroke:0,finish:false}
 }
 function kick(dt,brake){
  const step=launchStep
  if(!step)return {out:0,air:0,drive:0,heel:0,reach:0}
  const smooth=t=>T.MathUtils.smoothstep(t,0,1)
  // The first push starts on the deck. Keep the boot outboard through
  // the following recoveries and shorten each sweep as speed builds.
  let out=0,air=0,drive=0,heel=0,reach=0
  for(let left=dt;left>0;left-=.01){
   const h=Math.min(.01,left)
   step.age+=h
   if(brake||ride?.air||v>8.1||time-treeStop<.25)step.finish=true
   const size=1-.095*step.index
   if(!step.returning){
    const t=step.index?1:smooth(step.age/.24)
    out=t;reach=t*size;air=.185*sin(PI*t)
    if(t===1){
     step.contact+=h
     step.stroke=Math.min(.63*size,step.stroke+v*h)
     drive=step.stroke
     heel=smooth((drive/size-.255)/.375)
     if(step.finish||step.stroke>=.63*size||step.contact>.44){
      step.finish||=step.index>=2||v>6.1
      step.returning=true;step.age=0
      step.duration=step.finish?.43:.355-.025*step.index
      step.final=step.finish
     }
    }
   }else{
    const u=Math.min(1,step.age/step.duration),t=smooth(u)
    const next=step.final?0:size-.095
    out=step.final?1-smooth((u-.21)/.79):1
    drive=step.stroke*(1-t)
    reach=size+(next-size)*t
    heel=smooth((step.stroke/size-.255)/.375)*(1-smooth(u/.76))
    air=(step.final?.204:.15)*sin(PI*t)
    if(u===1){
     if(step.final){launchStep=null;break}
     step.index++;step.age=step.contact=step.stroke=0;step.returning=false
    }
   }
  }
  if(dt===0)return step.pose||{out:0,air:0,drive:0,heel:0,reach:0}
  return step.pose={out,air,drive,heel,reach}
 }
 function pose(dt,driver,jolt){
  rider.visible=!driver
  if(mode!=='running')dt=0
  frostLoad.value+=(storm.value*(1-T.MathUtils.smoothstep(v,.5,8))-frostLoad.value)*(1-Math.exp(-dt*(v>2?.47:.055)))
  const followRate=k=>1-Math.exp(-dt*k)
  const smooth=T.MathUtils.smoothstep
  const brake=keys.ArrowDown||brakeTap>0
  const moving=smooth(v,0,3)
  const kickPose=kick(dt,brake)
  const {out,heel,reach,drive,air}=kickPose
  const loadLeg=out*(1-.38*heel-.33*clamp01(air/.16))
  const steer=clamp(lean,-1,1)*moving
  const arc=clamp(angleGap(follow(5.6).a,follow(8).a)*v/2.65,-1,1)
  const accel=dt?clamp((v-previous)/dt,-6,5):0
  previous=v
  load+=(accel*.16-load)*followRate(6)
  const turn=clamp(.35*steer+.6*arc,-1,1)
  const glance=dogs.reduce((a,d)=>a+(d.turnTo||0)*(d.attention||0),0)/6
  look+=(steer-look)*followRate(6)
  drape(reduceMotion?0:time,v,weight)
  weight+=(turn*smooth(abs(turn),.025,.13)-weight)*followRate(4.9)
  hips+=(weight-hips)*followRate(5.2)
  // Balance about the boots. Fast runner movement passes under the
  // torso while sustained side slopes shift the hips uphill.
  const roll=sled.rotation.z
  const pitch=sled.rotation.x
  across+=(roll-across)*followRate(6)
  grade+=(pitch-grade)*followRate(5)
  cushion+=((ride?.landing||0)-cushion)*followRate(14)
  ankle+=(Number(brake&&!out&&v>.03)-ankle)*followRate(brake?12:5)
  braking+=(ankle-braking)*followRate(brake?8:4)
  const brace=clamp01(v/10)
  const balance=.004*sin(time*1.47)*(1-.82*moving)
  const compress=.095*cushion+.056*abs(hips)+.136*braking+.137*loadLeg+.027*Math.max(0,load)
    +.12*abs(grade)+.09*abs(across)+.24*abs(roll-across)
  // Balance the torso in world space about the midpoint of the boots.
  // The existing limb solver keeps boots on runners and hands on grips.
  const upright=new T.Quaternion().setFromEuler(new T.Euler(pitch,0,roll,'YXZ')).invert()
  coat.position.set(.12*hips+balance-.049*loadLeg-.045*ankle,
    .843-compress-.045*brace+.003*jolt+.005*sin(time*2.33),
    -.15+.124*braking-.042*brace-.053*load+.033*heel)
  coat.position.applyQuaternion(upright).add(new T.Vector3(0,.211,1.32))
  coat.rotation.set(-.14-.19*brace+.084*braking-.106*load-.11*loadLeg+.005*jolt,
    -.18*weight-.033+.094*reach-.13*drive,-.22*weight-balance+.055*loadLeg,'YXZ')
  coat.quaternion.premultiply(upright)
  hood.rotation.set(.12+.16*brace+.12*load,-.34*look+.44*glance+.046*sin(time*.91),.14*weight)
  for(const update of limbs)update(hips,ankle,kickPose)
 }
 pose.cancel=()=>{launchStep=null}
 pose.begin=begin
 return pose
}
const poseMusher=makeMusher()

for(const obj of [sled,hut,...landmarks.map(item=>item.obj)])casts(obj)
for(const dog of dogs){
 dog.body.traverse(m=>{
  if(m.isMesh&&m.material.isMeshLambertMaterial){
   m.castShadow=m.isSkinnedMesh||(m.material===hairMaterial&&!!m.geometry.index)||(m.parent===dog.head&&!!m.geometry.index)
   m.receiveShadow=true
  }
 })
}
let nudge=0,nudgeLeft=0,brakeTap=0
let pushTime=0,stopped=true, mode='ready',s=0,x=0,v=0,dx=0,time=0,phase=0,keys={},audio
const hint=$('#hint'),go=$('#go'),pause=$('#pause'),instructions=hint.textContent

// Procedural foley. Short grains follow actual contacts; the continuous
// scrape and wind have separate filters and respond to the snow and speed.
let master,wind,rail,rumble,engine,wheels,impact,muted=true,lastImpact=-1
const muteButton=$('#mute')
muteButton.onclick=()=>{
 muted=!muted
 muteButton.setAttribute('aria-pressed',String(muted))
 muteButton.textContent=muted?'Sound off':'Sound on'
 if(master)master.gain.setTargetAtTime(muted||mode!=='running'?0:1,audio.currentTime,.04)
}
function sound(){
 if(!window.AudioContext)return
 if(audio){
  audio.resume().catch(()=>{})
  master.gain.setTargetAtTime(muted?0:1,audio.currentTime,.06);return
 }
 audio=new AudioContext()
 master=audio.createGain();master.connect(audio.destination);master.gain.value=muted?0:1
 const buffer=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate),data=buffer.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 function stream(hz,type){
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),level=audio.createGain()
  level.gain.value=0;filter.type=type;filter.frequency.value=hz;filter.Q.value=.65
  src.buffer=buffer;src.loop=true;src.connect(filter).connect(level).connect(master);src.start(0,hz%3)
  return {filter,level:level.gain}
 }
 engine=stream(128,'lowpass');wheels=stream(580,'bandpass')
 wind=stream(310,'lowpass');rail=stream(175,'lowpass');rumble=stream(1180,'bandpass')
 const bank=audio.createBuffer(1,Math.floor(.15*audio.sampleRate),audio.sampleRate)
 const wave=bank.getChannelData(0)
 let low=0
 for(let i=0;i<wave.length;i++){
  const t=i/audio.sampleRate
  low=.946*low+.054*data[i]
  wave[i]=(low*2.8+.31*data[i]*(.5+.5*cos(i*.006)))*Math.exp(-29*t)*Math.min(1,t*540)
 }
 impact=bank
}
function crunch(side){
 if(!master||muted||mode!=='running'||audio.currentTime-lastImpact<.036)return
 lastImpact=audio.currentTime
 const node=audio.createBufferSource(),volume=audio.createGain()
 node.buffer=impact;node.playbackRate.value=.86+Math.random()*.36
 volume.gain.value=.056+.032*Math.random()
 node.connect(volume)
 if(audio.createStereoPanner){
  const pan=audio.createStereoPanner();pan.pan.value=side*.39;volume.connect(pan).connect(master)
 }else volume.connect(master)
 node.start()
}
function soundFrame(){
 if(!master||muted)return
 const t=audio.currentTime,deep=!freeRoam&&abs(leadOffset())>2.5,braking=!!keys.ArrowDown
 const passing=trainDeparted&&trainX<103?Math.exp(-((trainX-17)**2/1200+(493-s)**2/1990)):0
 engine.level.setTargetAtTime(.32*passing,t,.23)
 engine.filter.frequency.setTargetAtTime(140+14*sin(time*22),t,.12)
 const joint=.12+.88*Math.pow(.5+.5*cos(trainX*3.08),6)
 wheels.level.setTargetAtTime(passing*joint*.111,t,.042)
 wind.level.setTargetAtTime(.036+.003*v+.013*sin(time*.69)+.055*gust.value,t,.18)
 wind.filter.frequency.setTargetAtTime(225+gust.value*155+v*16+40*sin(time*.38),t,.17)
 rail.level.setTargetAtTime(ride?.air?0:v*.0045*(deep?.74:1),t,.06)
 rumble.level.setTargetAtTime(ride?.air?0:v*(braking?.007:.0025)*(1+.2*sin(phase)),t,.075)
 rumble.filter.frequency.setTargetAtTime((deep?445:920)+v*47,t,.08)
}
const brakeControl=$('[data-k="ArrowDown"]')
let reversingHeld=false
function updateBrake(){
 const ready=freeRoam&&v===0
 if(brakeControl.classList.contains('reverse')===ready)return
 brakeControl.classList.toggle('reverse',ready)
 brakeControl.querySelector('span').textContent=ready?'Retreat':'Brake'
 brakeControl.querySelector('path').setAttribute('d',ready?'M7 5l7 7 7-7M7 15l7 7 7-7':'M14 3v15m-7-7 7 7 7-7M5 24h18')
 brakeControl.setAttribute('aria-label',ready?'Hold to retreat':'Brake to stop')
}
function setMode(m){
 showViews(false)
 if(document.body.classList.contains('welcome')){centerView();Object.assign(smooth,orbit)}
 document.body.classList.remove('welcome','exploring')
 document.body.classList.toggle('running',m==='running')
 document.body.classList.toggle('paused',m==='paused')
 for(let b of document.querySelectorAll('[data-k]'))b.classList.remove('on')
 frameDebt=0;reversingHeld=false;updateBrake()
 nudge=nudgeLeft=brakeTap=0
 $('#postmarks').hidden=freeRoam||m!=='done'
 $('#daylight').hidden=m==='done'||!renderer.isWebGLRenderer
 mode=m;keys={};pause.hidden=$('footer').hidden=m!=='running'
 $('section').hidden=m==='running'
 hint.innerHTML='Hold Haw or Gee to steer · Brake to stop<br>Tap the distance to open the map'
 go.textContent='Resume'
 if(master)master.gain.setTargetAtTime(0,audio.currentTime,.05)
 muteButton.hidden=m==='running'
 $('#restart').hidden=m!=='paused'

}
function command(key){
 if(mode!=='running')return
 if(key==='ArrowDown'){
  reversingHeld=freeRoam&&v===0
  if(reversingHeld)retreat=0
  brakeTap=reversingHeld?0:.18;pushTime=0
 }
 if(key==='ArrowUp'){brakeTap=0;callTeam()}
 if(key==='ArrowLeft'||key==='ArrowRight'){
  nudge=key==='ArrowLeft'?-1:1
  nudgeLeft=.125
 }
}
function callTeam(){
 if(mode==='running'){if(stopped&&v===0&&time-treeStop>2)poseMusher.begin();pushTime=v<.3?1.14:.54;stopped=false}
}
function resetRun(){
 resetJourney();waitTime=readyWeight=pushTime=v=dx=0;keys={};stopped=true;poseMusher.cancel()
 centerView();Object.assign(smooth,orbit)
 s=x=time=phase=0;resetTrail()
 for(const dog of dogs){
  dog.lastAngle=undefined
  dog.bank=dog.sink=dog.speed=dog.effort=dog.bracing=dog.lope=dog.load=dog.reach=0
  dog.cantering=false
  for(const {foot} of dog.legs)foot.userData={}
 }
 spray.fill(-30);velocities.fill(0)
}
go.onclick=()=>{
 if(mode!=='paused')resetRun()
 setMode('running')
 try{if(!muted)sound()}catch(e){master=null;audio=null;console.warn('Sound unavailable',e)}
}
$('h1').textContent=routeTitle
let skyPicked=routeParams.has("explicit")
$('#restart').onclick=()=>{mode='done';go.onclick()}
pause.onclick=()=>winterPost.mainMenu()
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='running')setMode('paused')})
onblur=()=>{pointers.clear();if(mode==='running')setMode('paused')}
const map={KeyW:'ArrowUp',KeyA:'ArrowLeft',KeyS:'ArrowDown',KeyD:'ArrowRight'}
onkeydown=e=>{
 if(framing){if(e.code==='Escape')closePhoto();return}
 if(e.code==='KeyE'&&!e.repeat)deliver()
 if(e.code==='Space'||e.code==='Escape'){
 e.preventDefault();if(!e.repeat)mode==='running'?pause.onclick():go.onclick()
 }else{
  const key=map[e.code]||e.code
  if(!e.repeat)command(key)
  keys[key]=true
 }
}
onkeyup=e=>keys[map[e.code]||e.code]=false
for(let b of document.querySelectorAll('[data-k]')){
 b.onpointerdown=e=>{command(b.dataset.k);b.setPointerCapture(e.pointerId);keys[b.dataset.k]=true;b.classList.add('on')}
 b.onpointercancel=b.onpointerup=b.onlostpointercapture=()=>{keys[b.dataset.k]=false;b.classList.remove('on')}
}
const clamp=(a,l,h)=>Math.min(h,Math.max(l,a))

// The leaders lay a trail sampled by distance, so the sled follows even at changing speeds.
let teamView=false,driverView=false,autoPan=false,arrivalTime=0,fovLift=0
const viewPicker=$('#views'),panBtn=$('#pan')
function panShot(on){
 autoPan=on;panBtn.setAttribute('aria-pressed',String(on));panBtn.textContent=on?'Stop orbit':'Orbit shot'
}
panBtn.onclick=()=>panShot(!autoPan)
const cameraButton=$('#camera')
cameraButton.hidden=!renderer.isWebGLRenderer
const viewport=renderer.domElement,pointers=new Map()
const orbit={yaw:0,pitch:0,zoom:1},smooth={...orbit}
function updateCameraButtons(){
 const selected=teamView?'dog':driverView?'musher':'regular'
 for(const button of viewPicker.children)button.setAttribute('aria-pressed',String(button.dataset.view===selected))
 cameraButton.setAttribute('aria-label','Choose view, currently '+selected)
}
function showViews(open){
 viewPicker.hidden=!open
 cameraButton.setAttribute('aria-expanded',String(open))
}
function centerView(){
 showViews(false)
 pointers.clear();teamView=false;driverView=false;panShot(false)
 Object.assign(orbit,{yaw:0,pitch:0,zoom:1})
 smooth.yaw=Math.atan2(sin(smooth.yaw),cos(smooth.yaw))
 updateCameraButtons()
}

function zoomBy(factor){
 if(mode==='ready')return
 orbit.zoom=clamp(orbit.zoom*factor,.046,2.65)
 updateCameraButtons()
}
function gap(){
 const [a,b]=pointers.values()
 return Math.max(4,Math.hypot(a.x-b.x,a.y-b.y))
}
if(renderer.isWebGLRenderer){
 viewport.onpointerdown=e=>{
  if(mode==='ready'||mode==='home'||e.button!==0||pointers.size>=2)return
  panShot(false)
  viewport.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 }
 viewport.onpointermove=e=>{
  const p=pointers.get(e.pointerId)
  if(!p)return
  const dx=e.clientX-p.x,dy=e.clientY-p.y
  const span=pointers.size===2?gap():0
  p.x=e.clientX;p.y=e.clientY
  if(span)zoomBy(gap()/span)
  else{
   orbit.yaw-=dx*PI*1.4/Math.min(innerWidth,innerHeight*1.35)/Math.sqrt(Math.max(.85,orbit.zoom))
   orbit.pitch=clamp(orbit.pitch+dy*2.35/innerHeight,-1.43,1.45)
   updateCameraButtons()
  }
 }
 viewport.onpointerup=viewport.onpointercancel=viewport.onlostpointercapture=e=>pointers.delete(e.pointerId)
 viewport.onwheel=e=>{e.preventDefault();zoomBy(Math.exp(-clamp(e.deltaY,-240,240)*.0014))}
 viewport.ondblclick=()=>{if(mode!=='ready')centerView()}
 addEventListener('keydown',e=>{
  if(mode==='ready')return
  if(e.code==='Equal'||e.code==='NumpadAdd')zoomBy(1.13)
  if(e.code==='Minus'||e.code==='NumpadSubtract')zoomBy(1/1.13)
  if(e.code==='KeyR'||e.code==='Digit0')centerView()
 })
}
cameraButton.onclick=()=>showViews(viewPicker.hidden)
for(const option of viewPicker.children)option.onclick=()=>{
 centerView()
 driverView=option.dataset.view==='musher'
 teamView=option.dataset.view==='dog'
 Object.assign(smooth,orbit)
 updateCameraButtons()
 cameraButton.focus({preventScroll:true})
}
document.addEventListener('pointerdown',event=>{
 if(!viewPicker.hidden&&!viewPicker.contains(event.target)&&!cameraButton.contains(event.target))showViews(false)
},true)
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!viewPicker.hidden){
  event.stopPropagation()
  showViews(false)
  cameraButton.focus({preventScroll:true})
 }
},true)
updateCameraButtons()
let trail,heading,skid=0,skidSpeed=0,driftYaw=0,runnerRoll=0,lean=0,turnRate=0,viewYaw=0,viewRoll=0
// The player's heading is never corrected to a centreline. A fork locks
// once the two drivable envelopes separate, and unlocks at the merge.
const corners=ridgeRun?[39,79,122,166,216,270,315,366,427,478,533,575]:lakeRun?[61,125,208,248,321,416,470,538]:[61,111,224,261,322,429,463,535,566]
let roughAt=-20,tipTimer=0,slip=0,rollRisk=0,impactKick=0,cleanTurns=0,turnIndex=0,dirty=false,feedback='',expires=0
function pulse(ms){
 if(!reduceMotion&&navigator.vibrate&&navigator.userActivation?.hasBeenActive)navigator.vibrate(ms)
}
function messageOnTrail(label,seconds=1.65){feedback=label;expires=time+seconds}
function ridingLane(d){
 const f=junction(d)
 return Number(!!f&&f.chosen===Math.sign(f.width))
}
function roadOffset(X,d){return X-courseX(d,laneAt(X,d))}
function terrainEvents(front,dt){
 const f=junction(front.d),gap=splitAt(front.d)
 if(f&&!f.chosen&&abs(gap)>=6.9){
  f.chosen=front.x<path(front.d)+gap*.5?-1:1
  messageOnTrail(f.chosen<0?f.left:f.right,1.9)
  pulse(16)
 }
 selectedLane.value=ridingLane(s+4)
 const off=leadOffset()
 // A committed hard turn can lift a runner. Brake or unwind the turn
 // to settle it before the sled drops into the powder.
 tipTimer=rollRisk>.77?tipTimer+dt:Math.max(0,tipTimer-dt*2)
 if(tipTimer>.32){
  v*=.41;tipTimer=rollRisk=0;impactKick=1;dirty=true
  messageOnTrail('Runner caught  ·  Slow into bends');pulse(52)
 }
 if(abs(off)>2.46&&v>4&&s-roughAt>6){roughAt=s;pulse(12)}
 const corner=corners[turnIndex]
 if(corner!==undefined&&front.d>=corner-12){
  if(abs(off)>1.55||rollRisk>.56||v<3.6)dirty=true
  if(front.d>=corner+6){
   if(!dirty){cleanTurns++;messageOnTrail('Clean turn  ·  '+cleanTurns,1.05)}
   turnIndex++;dirty=false
  }
 }
 impactKick*=Math.exp(-dt*5)
}
function trailCue(front,returning){
 const off=leadOffset(),d=front.d
 if(abs(off)>3.48&&!returning)return off>0?'← Haw to return':'Gee to return →'
 if(stopped)return 'Tap Hike to set off'
 if(junctions.some(f=>!f.chosen&&d>=f.start-24&&d<f.end))return '' 
 if(routeID==='mail'&&d>273&&d<294&&crossing<1.65)return 'Fox crossing'
 if(rollRisk>.62)return 'Brake  ·  Sled tipping'
 if(abs(off)>2.55)return 'Deep snow'
 if(time<expires)return feedback
 if(routeID==='mail'&&d>420&&d<464&&!ridingLane(d))return 'Narrow gorge  ·  Hold your line'
 if(iceAt(d,ridingLane(d))>.5&&(!lakeRun||d<34||abs(slip)>.126))return 'Ice  ·  Brake early'
 return ''
}
let treeStop=-10,retreat=0,reverseSpeed=0,walkingTurn=false,clearanceWalk=0
// The runners bridge short ripples. Track the launch slope separately
// from the slower attitude of the loaded sled and rider.
let ride=null
function runnerMotion(dt,speed,front,mid,rear,crossSlope,braking){
 const slope=(front-rear)/1.96
 const support=.64*(front-.85*slope)+.36*mid
 if(!ride){
  ride={y:support,ground:support,pitch:Math.atan(slope),bank:crossSlope,
   rise:0,air:false,vy:0,landing:0,cooldown:0}
 }
 const r=ride
 if(!dt)return r
 const ease=k=>1-Math.exp(-dt*k)
 const groundSpeed=(support-r.ground)/dt
 r.cooldown=Math.max(0,r.cooldown-dt)
 r.landing*=Math.exp(-dt*10)
 // Compare incoming rise with the snow under the bow. A uniform
 // incline, a tiny seam or a depression alone cannot throw the sled.
 const rolloff=(mid-rear)/1.11-(front-mid)/.85
 if(!r.air&&!r.cooldown&&!braking&&speed>7&&r.rise>.21&&rolloff>.034){
  const impulse=Math.min(1.24,(rolloff-.014)*speed*1.65)*T.MathUtils.smoothstep(speed,7,12)
  if(impulse>.31){
   r.air=true
   r.y=r.ground
   r.vy=Math.min(3.9,groundSpeed+.58+.63*impulse+.32*clamp(r.rise-groundSpeed,0,1))
  }
 }
 if(r.air){
  // A taut gangline pulls the bow down on steep drop-offs.
  const gravity=9.81+38*Math.max(0,r.y-r.ground-.22)
  r.y+=dt*(r.vy-.5*gravity*dt)
  r.vy-=gravity*dt
  if(r.y<=support){
   r.landing=clamp01((groundSpeed-r.vy)*.35)
   r.air=false;r.cooldown=.43;r.y=support
  }
 }else{
  // Follow sustained climbs immediately but absorb centimetre-scale chatter.
  r.y=clamp(r.y+(support-r.y)*ease(16),support-.023,support+.025)
 }
 r.pitch+=((r.air?Math.atan2(r.vy,Math.max(speed,4))*.58:Math.atan(slope))-r.pitch)*ease(r.air?6:12)
 r.bank+=(crossSlope-r.bank)*ease(r.air?2:8)
 r.rise+=(clamp(slope*speed,-4,4)-r.rise)*ease(16)
 r.ground=support
 return r
}
let bypass=null,avoidTurn=0,chaseRig=null
function resetTrail(){
 bypass=null;avoidTurn=0;chaseRig=null;treeStop=-10
 ride=null
 for(const f of junctions)f.chosen=0
 roughAt=-20;tipTimer=0;retreat=reverseSpeed=clearanceWalk=0;walkingTurn=false
 selectedLane.value=slip=rollRisk=impactKick=cleanTurns=turnIndex=expires=0
 dirty=false;feedback=''
 trail=[]
 for(let i=-30;i<=74;i++){
  let d=i/10
  trail.push({d,x:path(d),a:Math.atan(path(d+.5)-path(d-.5)),length:d})
 }
 heading=trail.at(-1).a
 skid=skidSpeed=driftYaw=runnerRoll=lean=turnRate=viewRoll=0;viewYaw=trail[30].a
}
resetTrail()
function follow(back){
 let length=trail.at(-1).length-back
 for(let j=trail.length-1;j>0;j--){
  let a=trail[j-1],b=trail[j]
  if(a.length>length)continue
  let u=(length-a.length)/(b.length-a.length)
  return {x:a.x+(b.x-a.x)*u,d:a.d+(b.d-a.d)*u,a:a.a+(b.a-a.a)*u}
 }
 return trail[0]
}
// Trail samples are shared by both files of dogs and the runners. Test
// the full team width at the front before recording a new sample.

// Test the surface ahead of the leaders, including the full team width.
function cliffAt(X,D){
 const flow=drainage(X,D)
 if(blockedBank(X,D,flow))return true
 if(flow&&flow.gorge>.26&&flow.edge>.65&&flow.edge<10&&wayDistance(X,D)>12&&yardDistance(X,D)>42)return true
 const dx=surfaceHeight(X+.86,D)-surfaceHeight(X-.86,D)
 const dz=surfaceHeight(X,D+.86)-surfaceHeight(X,D-.86)
 // Reserve hard stops for faces above roughly 49 degrees.
 return dx*dx+dz*dz>4
}
// Rebuilt from live poses after animation. Radii include the outside
// dog, shoulder clearance and room for a final simulation step.
const encounterBounds=[]
function guardPoint(X,D,r){
 if(abs(X-x)<44&&abs(D-s)<44)encounterBounds.push({X,D,r:r+1.16})
}
function guardObject(obj,r,u=0,z=0){
 const point=obj.localToWorld(new T.Vector3(u,0,z))
 guardPoint(point.x,-point.z,r)
}
function approachingActor(a,b,padding=0){
 for(const o of encounterBounds){
  const dx=o.X-b.x,dd=o.D-b.d,r=o.r+padding
  if(abs(dx)>=r||abs(dd)>=r)continue
  const before=(o.X-a.x)**2+(o.D-a.d)**2,after=dx*dx+dd*dd
  if(after<r*r&&after<before-1e-9)return true
 }
 return false
}
function teamBlocked(front,X,D){
 if(!encounterBounds.length)return false
 const step=Math.hypot(X-front.x,D-front.d)
 if(approachingActor(front,{x:X,d:D},.35))return true
 for(const back of [2.1,4.2,6.35,7.4,8.55]){
  if(approachingActor(follow(back),follow(back-step),back>6?-.33:0))return true
 }
 return false
}
function trunkAt(X,D){
 if(cliffAt(X,D))return true
 for(const t of trunks){
  const dx=t.X-X
  if(abs(dx)<t.r&&dx*dx+(t.D-D)**2<t.r*t.r)return true
 }
 return false
}
// Saved trips only contain the team and a short tail. Extend that
// tail in the runner direction only where the snow behind is clear.
function reverseRoom(wanted){
 const end=trail.at(-1).length
 while(end-trail[0].length<8.7+wanted){
  const last=trail[0]
  const next={x:last.x-.2*sin(last.a),d:last.d-.2*cos(last.a),a:last.a,length:last.length-.2}
  if(trunkAt(next.x,next.d)||approachingActor(last,next,-.33))break
  trail.unshift(next)
 }
 return Math.max(0,end-trail[0].length-8.7)
}
// Preview a walking turn without changing the player's steering.
// A hedge or a second tree beyond the first needs a wider run-up.
function recoveryDistance(direction){
 const limit=Math.min(6.6,reverseRoom(6.6))
 for(let back=3.15;back<limit;back+=.55){
  const from=follow(back)
  for(const sign of direction?[direction]:[-1,1]){
   let p=from,clear=true
   for(let j=1;j<=12;j++){
    const a=from.a+sign*.165*(j-.5)
    const next={x:p.x+.36*sin(a),d:p.d+.36*cos(a)}
    if(trunkAt(next.x,next.d)||approachingActor(p,next,.35)){clear=false;break}
    p=next
   }
   if(clear)return back
  }
 }
 return limit
}
// Retrace the packed line so every pair takes its own steps backwards.
function backTeam(dt){
 const end=trail.at(-1).length
 const distance=Math.min(reversingHeld?reverseRoom(.4):retreat,dt*1.62,Math.max(0,end-trail[0].length-8.7))
 if(distance<1e-7){retreat=0;return}
 for(const back of [0,2.1,4.2,6.35,7.4,8.55]){
  if(approachingActor(follow(back),follow(back+distance),back>6?-.33:back===0?.35:0)){retreat=0;return}
 }
 const pose=follow(distance)
 while(trail.at(-2).length>=end-distance)trail.pop()
 Object.assign(trail.at(-1),pose,{length:end-distance})
 if(!reversingHeld)retreat-=distance
 reverseSpeed+=distance
 heading=pose.a
 const base=follow(7.4)
 dx=(base.x-x)/dt;x=base.x;s=base.d
}
function angleGap(a,b){return Math.atan2(sin(a-b),cos(a-b))}
function steeringLimit(speed){
 const curvature=.204+.302*(1-T.MathUtils.smoothstep(speed,1.8,4.8))
 return Math.min(1.21,speed*curvature)
}
// Preview the actual curving path under a held command, including the
// time needed to unwind an existing turn. Keep as much input as fits.
function guardedTurn(front,input){
 const speed=Math.max(v,1.5),limit=steeringLimit(speed)
 const distance=Math.min(14,Math.max(3.15,speed*.97),1.5*speed/limit)
 const obstacles=[]
 for(const group of [trunks,encounterBounds])for(const obj of group){
  const dx=obj.X-front.x,dd=obj.D-front.d
  const r=obj.r+(group===encounterBounds?.54:.22)
  if(abs(dx)>distance+r||abs(dd)>distance+r)continue
  obstacles.push({dx,dd,r})
 }
 const count=Math.ceil(distance/.36),step=distance/count,h=step/speed
 const ease=1-Math.exp(-11*h)
 let best=0,choice=input
 for(const share of [1,.8,.6,.4,.2,0,-.25,-.5,-.75,-1]){
  let a=heading,omega=turnRate,X=0,D=0
  const demand=input*share*limit
  for(let i=1;i<=count;i++){
   const before=omega
   omega+=(demand-omega)*ease
   a+=(before+omega)*.5*h
   const px=X,pd=D
   X+=step*sin(a);D+=step*cos(a)
   let blocked=false
   for(const o of obstacles){
    const gap=(X-o.dx)**2+(D-o.dd)**2
    if(gap<o.r*o.r&&gap<(px-o.dx)**2+(pd-o.dd)**2){blocked=true;break}
   }
   if(blocked||((i%3===1||i===count)&&cliffAt(front.x+X,front.d+D)))break
   if(i===count)return input*share
   if(i>best){best=i;choice=input*share}
  }
 }
 return choice
}
// With no command, find a temporary detour and resume the original bearing.
function scoutGap(front,input){
 avoidTurn=0
 if(reversingHeld||retreat>0||v<.08){
  bypass=null
  return
 }
 if(input){
  bypass=null
  avoidTurn=guardedTurn(front,input)-input
  return
 }
 const bearing=bypass?.bearing??heading
 const sx=sin(bearing),sz=cos(bearing)
 const range=clamp(7+v*.94,8,22),nearby=[]
 let threat=false
 for(const group of [trunks,encounterBounds])for(const obj of group){
  const dx=obj.X-front.x,dd=obj.D-front.d
  if(abs(dx)>range+6||abs(dd)>range+6)continue
  const z=dx*sx+dd*sz,x=dx*sz-dd*sx
  const r=obj.r+(group===encounterBounds?.67:.38)
  if(z<-.3||z>range+r||abs(x)>range*.72+r)continue
  nearby.push({x,z,r})
  if(z>0&&abs(x)<r+.22)threat=true
 }
 const offset=angleGap(heading,bearing)
 if(!threat&&!bypass)return
 if(!threat&&abs(offset)<.016){bypass=null;return}
 const bend=Math.min(.28,1.15/Math.max(1,v))
 let best=Infinity,choice=0,clear=false
 for(const goal of [0,.1,-.1,.19,-.19,.3,-.3,.44,-.44,.62,-.62,.83,-.83,1.02,-1.02]){
  let a=offset,px=0,pz=0,penalty=0
  let cost=abs(goal)+.26*abs(goal-offset)
  if(bypass&&goal*bypass.side<0)cost+=.32
  if(cost>=best)continue
  for(let d=.66;d<=range;d+=.66){
   a+=clamp(goal-a,-bend*.66,bend*.66)
   px+=.66*sin(a);pz+=.66*cos(a)
   for(const o of nearby){
    const dx=o.x-px,dz=o.z-pz
    if(abs(dz)>o.r+1.2||abs(dx)>o.r+1.2)continue
    const gap=Math.sqrt(dx*dx+dz*dz)-o.r
    if(gap<0){cost=Infinity;break}
    penalty=Math.max(penalty,.35*Math.max(0,1-gap)**2)
   }
   if(cost+penalty>=best)break
   if(d<10&&Math.floor(d*1.51)%3===1&&cliffAt(front.x+px*sz+pz*sx,front.d-px*sx+pz*sz)){
    cost=Infinity;break
   }
  }
  if(cost+penalty<best){best=cost+penalty;choice=goal;clear=true}
 }
 if(!clear)return
 if(!bypass)bypass={bearing,side:Math.sign(choice)}
 avoidTurn=clamp((choice-offset)*4.4,-1,1)
}
function advance(dt,steer){
 if(freeRoam){
  const front=trail.at(-1)
  if(reversingHeld||retreat>0){
   v=turnRate=0
   backTeam(dt)
   return
  }
  if(v<.015){dx=turnRate=0;return}
  // At a walk, the lead pair can round a tight bend. Each following
  // pair and the sled arrive at that same bend in turn.
  const limit=steeringLimit(v)
  const demand=clamp(steer+avoidTurn,-1,1)*limit
  turnRate+=(demand-turnRate)*(1-Math.exp(-dt*(steer?11:16)))
  const yaw=clamp(turnRate,-limit,limit)*dt
  heading+=yaw
  lean+=(yaw/dt-lean)*Math.min(1,dt*7)
  const step=dt*v,X=front.x+sin(heading)*step,D=front.d+cos(heading)*step
  if(trunkAt(X,D)||teamBlocked(front,X,D)){
   if(time-treeStop>.8)pulse(32)
   heading=front.a;treeStop=time;v=dx=pushTime=turnRate=0;walkingTurn=false;return
  }
  if(time-treeStop<2&&v>1.5)treeStop=-10
  clearanceWalk=Math.max(0,clearanceWalk-step)
  trail.push({x:X,d:D,a:heading,length:front.length+step})
  while(trail[1].length<front.length-25)trail.shift()
  const base=follow(7.4)
  dx=(base.x-x)/dt;x=base.x;s=base.d
  return
 }
 let front=trail.at(-1),offset=roadOffset(front.x,front.d)
 let old=heading
 const ice=iceAt(front.d,ridingLane(front.d))
 // The leaders keep their heading on release. Momentum continues sideways
 // briefly on ice, and countersteering or braking settles the runners.
 const speed=clamp01(v/11)
 const brake=keys.ArrowDown||brakeTap>0
 const yawGrip=1-.21*ice*speed-.11*speed*speed+.12*Number(!!brake)
 if(!steer)turnRate=0
 else turnRate+=(steer*yawGrip*(.96+.14*clamp((v-6)/6,0,1))-turnRate)*(1-Math.exp(-dt*15))
 heading=clamp(heading+turnRate*dt,-1.13,1.13)
 let change=heading-old
 lean+=(change/dt-lean)*Math.min(1,dt*6)
 slip+=(-turnRate*speed*speed*(.061+.245*ice)-slip)*(1-Math.exp(-dt*(brake?10:6-3.7*ice)))
 const travelAngle=clamp(heading+slip,-1.16,1.16)
 const load=v*abs(lean)*(1+.32*ice)
 rollRisk+=(clamp01((load-4.3)/4.8)-rollRisk)*(1-Math.exp(-dt*5))
 const step=v*dt/Math.hypot(1,gradeAt(front.d)*cos(travelAngle))
 const nextX=front.x+step*sin(travelAngle),nextD=front.d+step*cos(travelAngle)
 let nextOffset=roadOffset(nextX,nextD)
 if(step<.00001 || (abs(nextOffset)>3.65 && abs(nextOffset)>=abs(offset))){
  // Preserve the last moving tangent while the leaders pivot in deep snow.
  if(step>.00001)v=0
  dx=0
  return
 }
 trail.push({x:nextX,d:nextD,a:travelAngle,length:front.length+step})
 while(trail[1].length<front.length-10)trail.shift()
 let base=follow(7.4)
 dx=(base.x-x)/dt;x=base.x;s=Math.min(600,base.d)
}
function bankDepth(X,d){return surfaceHeight(X,d)-driveY(d)}
function leadOffset(){
 let lead=trail.at(-1)
 return roadOffset(lead.x,lead.d)
}
// Adjust only render resolution if sustained frame times miss the budget.
let last=performance.now(),sampleSeconds=0,sampleFrames=0,frameDebt=0,smoothWindows=0
function managePixels(dt){
 if(!renderer.isWebGLRenderer||mode!=='running'||dt<=0)return
 sampleFrames++;sampleSeconds+=dt
 if(sampleSeconds<1.5)return
 const fps=sampleFrames/sampleSeconds,current=renderer.getPixelRatio()
 const ceiling=pixelCeiling(),floor=mobileGPU&&fps<24?.82:.95
 // Reallocating the full-screen buffers can itself hitch. Require six
 // smooth seconds before trying a higher resolution again.
 smoothWindows=fps>55?smoothWindows+1:0
 if(fps<29&&current>floor){
  renderer.setPixelRatio(Math.max(current*(fps<19?.76:.87),floor))
 }else if(smoothWindows>=4&&current<ceiling-.04){
  renderer.setPixelRatio(Math.min(ceiling,current+.08))
  smoothWindows=0
 }
 sampleSeconds=sampleFrames=0
}
// Keep the requested pitch. Slide forward along the camera arm for
// solid walls and steep banks, and damp the return to full distance.
let armFraction=1
function clearCamera(target,dt){
 const eye=camera.position,arm=eye.clone().sub(target)
 const span=Math.hypot(arm.x,arm.z)
 sightLine.value.set(target.x,target.y,target.z,1)
 if(span<.01)return
 const ux=arm.x/span,uz=arm.z/span
 let reach=span
 for(const o of cabinPosts){
  if(o.r<1.25||o.low)continue
  const dx=o.X-target.x,dz=-o.D-target.z
  const along=dx*ux+dz*uz
  const width=o.r+.68
  if(along<=0||along>reach+width)continue
  const lateral=abs(dx*uz-dz*ux)
  if(lateral>=width)continue
  const near=along-Math.sqrt(width*width-lateral*lateral)
  if(near>=reach)continue
  const roof=surfaceHeight(o.X,o.D)+(o.r>1.95?7.5:5.8)
  if(target.y+arm.y*near/span<roof)reach=Math.min(reach,Math.max(1.35,near))
 }
 // Allow only a small correction for rolling snow. Retract for a ridge
 // instead of using its steepest point as a new camera angle.
 const slope=arm.y/span
 const n=Math.ceil(reach/Math.min(1.35,.45+reach*.008))
 let lift=0
 for(let j=1;j<=n;j++){
  const d=reach*j/n
  const gap=surfaceHeight(target.x+ux*d,-target.z-uz*d)+.16-target.y-slope*d
  if(gap>.08*d+.24&&d>1.35){reach=Math.max(1.35,reach*(j-1)/n);break}
  lift=Math.max(lift,Math.min(.08,gap/d))
 }
 const limit=reach/span
 armFraction=Math.min(limit,1-(1-armFraction)*Math.exp(-dt*3.4))
 eye.copy(target).addScaledVector(arm,armFraction)
 const minY=surfaceHeight(eye.x,-eye.z)+.82
 const y=Math.max(minY,eye.y+lift*span*armFraction)
 if(y>eye.y+.001){eye.y=y;camera.lookAt(target)}
}
const maxRunSpeed=17.8
// Each dog has a different rhythm for testing the line, checking
// the driver and lifting a forepaw. Times are seconds after stopping.
const readyBeats=[
 // period, first pull, strength, look back, paw lift, tail rate
 [10.4,3.1,.82,.28,2.61,10.7],
 [11.8,.12,1,4.05,1.84,12.1],
 [13.2,1.7,.61,6.74,.51,9.4],
 [12.4,4.76,.77,1.66,3.72,11.6],
 [8.7,.24,1,-1,4.16,8.3],
 [10.2,1.23,.95,7.45,.15,9.8]
]
let waitTime=0,readyWeight=0
function frame(now){
 // Account for slow mobile frames without jumping after a suspension.
 // A brief stall is repaid gradually. advance() still probes every 16 ms.
 const elapsed=Math.max(0,(now-last)/1000);last=now
 const live=mode==='running'&&elapsed<.5
 const cameraDt=live?Math.min(.18,elapsed+Math.min(frameDebt,elapsed*.31)):Math.min(elapsed,.08)
 frameDebt=live?clamp(frameDebt+elapsed-cameraDt,0,.29):0
 const dt=mode==='paused'?0:cameraDt
 homestead.tick(dt)
 if(mode==='running'){
 time+=dt
 if(!keys.ArrowDown)reversingHeld=false
 let off=leadOffset(), steer=Number(!!keys.ArrowRight)-Number(!!keys.ArrowLeft)

 pushTime=Math.max(0,pushTime-dt)
 if(keys.ArrowDown||brakeTap>0)pushTime=0
 const driving=keys.ArrowUp||pushTime>0
 const brake=!!keys.ArrowDown||brakeTap>0
 brakeTap=Math.max(0,brakeTap-dt)
 const edge=freeRoam?0:abs(off)
 const leader=trail.at(-1)
 const lane=laneAt(leader.x,leader.d)
 const lateral=sin(heading+slip)-cos(heading+slip)*(courseX(leader.d+.4,lane)-courseX(leader.d,lane))/.4
 const towardBank=Math.sign(off)*lateral
 // Average the pull across the wheel dogs, leaders and runner contact.
 const grade=freeRoam?(surfaceHeight(leader.x,leader.d)-surfaceHeight(x,s))/7.4:(driveY(leader.d)-driveY(s))/7.4
 const gravity=9.81*grade/Math.hypot(1,grade)
 const ice=1-T.MathUtils.smoothstep(lakeMargin(x,s),.86,1.09)
 const resistance=clamp01((impressions.depthAt(leader.x-.61*cos(heading),leader.d+.61*sin(heading))+impressions.depthAt(leader.x+.61*cos(heading),leader.d-.61*sin(heading)))/.39)
 const cruise=clamp(13.1-4.25*resistance+1.1*ice-(gravity>0?1.93:1.34)*gravity,2.65,17.8)
 const drag=rollRisk*rollRisk*7+impactKick*2+ice*abs(driftYaw)*1.63
 let target=brake?0:keys.ArrowUp?cruise:driving?8.1-1.32*gravity:0
 // A command changes pace, never direction. Runners drag more in loose snow.
 const tight=Number(routeID==="mail")*(1-ridingLane(leader.d))*T.MathUtils.smoothstep(leader.d,416,429)*(1-T.MathUtils.smoothstep(leader.d,454,469))
 const loose=T.MathUtils.smoothstep(edge,2.14-.94*tight,3.44-.58*tight)
 if(driving&&!brake)target=Math.max(2,target)
 target=Math.min(target,Math.max(2,cruise)+(2.35-cruise)*loose)
 if(towardBank>.015&&edge>1.55){
  const room=Math.max(0,3.64-edge)/towardBank
  target=Math.min(target,Math.sqrt(room*10))
  if(room<.035)target=0
 }
 const nudging=!keys.ArrowLeft&&!keys.ArrowRight&&nudgeLeft>0
 let planned=steer||(nudging?nudge:0)
 if(freeRoam)scoutGap(leader,planned)
 if(freeRoam&&v>1&&(!steer||v>3)){
  // Slow before a wall but leave steering to the player.
  const flow=drainage(leader.x,leader.d)
  if((flow&&flow.gorge>.05&&abs(flow.edge)<25)||abs(lakeMargin(leader.x,leader.d,flow)-1)<.72){
   for(let m=1;m<23;m+=1.5){
    if(cliffAt(leader.x+m*sin(heading),leader.d+m*cos(heading))){
     target=Math.min(target,Math.sqrt(11*m));break
    }
   }
  }
  // Check the line of travel far enough ahead to slow the sled.
  for(const group of [trunks,encounterBounds])for(const t of group){
   const X=t.X-leader.x,D=t.D-leader.d
   if(abs(X)>23||abs(D)>23)continue
   const forward=X*sin(heading)+D*cos(heading),across=X*cos(heading)-D*sin(heading)
   if(forward>0&&abs(across)<t.r){
    const room=forward-Math.sqrt(t.r*t.r-across*across)
    target=Math.min(target,Math.sqrt(11*Math.max(0,room)))
   }
  }
 }
 const iceGrip=1-.64*ice
 const coasting=!driving&&!brake&&edge<2.55&&v>.25
 if(coasting){
  const glide=winterPost.active()&&winter.waxed?.78:1
  v=Math.max(0,v-dt*((1.02+.14*v)*iceGrip*glide+gravity+loose*2.35+drag+.94*resistance))
 }else{
  const decel=brake?Math.max(2.2,5.8*iceGrip+gravity):target===0?1.02+.14*v+loose*2.35:5.5
  const eager=winterPost.active()?.42*T.MathUtils.smoothstep(winter.energy,30,80):0
  const accel=Math.max(.92,3.9+eager+1.15*Number(!!keys.ArrowUp)-gravity-1.31*resistance)
  // Carry speed over short rises. Hard banking scrubs speed.
  const rolling=driving&&!brake&&edge<1.5&&target>=cruise-.01
  v=Math.max(0,v+clamp(target-v,-dt*(rolling?1.1+Math.max(0,gravity):decel),dt*accel)-dt*drag)
 }
 v=Math.min(v,maxRunSpeed)
 if(target===0&&v<.04)v=0
 reverseSpeed=0
 if(freeRoam){
  const turning=steer||nudgeLeft>0
  const probeX=leader.x+.12*sin(heading),probeD=leader.d+.12*cos(heading)
  const blocked=v<.45&&(trunkAt(probeX,probeD)||teamBlocked(leader,probeX,probeD))
  if(blocked)treeStop=time
  if(blocked&&!retreat&&turning&&!brake){
   retreat=recoveryDistance(steer||(turning?nudge:0))
   clearanceWalk=retreat+1.65
   pushTime=0
  }
  const walkingWasActive=walkingTurn
  if(turning&&!brake&&v<.45&&!driving)walkingTurn=true
  if(!turning||brake||driving)walkingTurn=false
  if(!turning&&walkingWasActive)v=Math.max(0,v-dt*3.1)
  if(walkingTurn)v=Math.min(1.86,v+dt*5.6)
  // Recovery steering is a walk only while leaving the obstacle.
  // Hike or resuming normal travel releases it, even if we turn again.
  if(driving||v>2)clearanceWalk=0
  if(clearanceWalk>0&&turning&&!driving)v=Math.min(v,1.86)
  if(!v&&!retreat)lean*=Math.exp(-dt*8)
  if(reversingHeld||retreat||blocked)v=0
 }
 for(let t=dt;t>0;t-=.016){
  const step=Math.min(.016,t)
  const direction=steer||(nudging&&nudgeLeft>0?nudge:0)
  if(freeRoam&&direction!==planned){
   scoutGap(trail.at(-1),direction)
   planned=direction
  }
  advance(step,direction)
  nudgeLeft=Math.max(0,nudgeLeft-step)
 }
 reverseSpeed/=Math.max(.001,dt)
 if(!freeRoam)terrainEvents(trail.at(-1),dt)
 stopped=v===0&&!reverseSpeed
 phase+=dt*2*PI*Math.min(v/1.64,1.36+v*.092)
 soundFrame()

 }


 updateBrake()
 $('#pace').textContent=Math.round((v-reverseSpeed)*30/maxRunSpeed)
 $('#needle').setAttribute('stroke-dasharray',170*clamp01(v/maxRunSpeed)+' 227')
 const nose=trail.at(-1)
 const returning=abs(roadOffset(nose.x+sin(heading),nose.d+cos(heading)))<abs(leadOffset())
 const pending=junctions.find(f=>!f.chosen&&nose.d>=f.start-26&&nose.d<f.end)
 const guide=$('#forkGuide')
 guide.hidden=!pending||mode!=='running'||framing
 if(!guide.hidden){
  const dist=Math.ceil(pending.start-nose.d)
  if(guide.dataset.meters!==pending.start+'/'+dist){
   guide.dataset.meters=pending.start+'/'+dist
   guide.innerHTML='<small>'+(dist>0?'FORK IN '+dist+' M':'STEER ONTO A TRAIL')+'</small>← '+pending.left+' &nbsp; · &nbsp; '+pending.right+' →'
  }
 }
 if(!freeRoam)$('#cue').textContent=trailCue(nose,returning)
 let base=follow(7.4),stride=Math.min(1,v/1.65)
 const stern=follow(8.16),bow=follow(6.64)
 base.a+=angleGap(Math.atan2(bow.x-stern.x,bow.d-stern.d),base.a)
 // The runners take the bend after the leaders. A damped lateral
 // response lets the tail slip farther on glazed ice than in powder.
 const curve=angleGap(bow.a,stern.a)/1.52
 const grip=T.MathUtils.smoothstep(looseDepth(x,s),.002,.12)
 const force=clamp(curve*v*v,-14,14)
 // On ice the runners keep lateral momentum after the leaders straighten.
 // Sample both ends so a bank catches the bow before the tail settles.
 const lineAngle=base.a
 const onIce=point=>1-T.MathUtils.smoothstep(lakeMargin(point.x,point.d),.83,1.075)
 const glaze=.47*onIce(stern)+.53*onIce(bow)
 // Reduce sideways travel before the actual runners reach a steep bank.
 const shoreGrip=T.MathUtils.smoothstep(Math.max(lakeMargin(stern.x,stern.d),lakeMargin(bow.x,bow.d)),.83,1.015)
 const sliding=glaze*(1-shoreGrip)*T.MathUtils.smoothstep(v,1.2,6.2)
 const brakeLoad=Number(!!keys.ArrowDown||brakeTap>0)
 const desired=-force*((.026-.016*grip)*(1-sliding)+.104*sliding)*(1-.36*brakeLoad)
 const spring=58-47*sliding
 const damping=10+grip*4-5.4*sliding+brakeLoad*3.7
 for(let t=dt;t>0;t-=.012){
  const h=Math.min(t,.012)
  skidSpeed+=((desired-skid)*spring-skidSpeed*damping)*h
  const nextSkid=(skid+skidSpeed*h)*Math.exp(-h*shoreGrip*glaze*12)
  if(approachingActor({x:x+skid*cos(lineAngle),d:s-skid*sin(lineAngle)},
   {x:x+nextSkid*cos(lineAngle),d:s-nextSkid*sin(lineAngle)},-.18))skidSpeed=0
  else skid=nextSkid
  if(abs(skid)>1.56){skid=Math.sign(skid)*1.56;skidSpeed*=.32}
  const yawTarget=clamp(.33*curve-(.18+.15*glaze)*skid-.061*sliding*skidSpeed,-.56,.56)
  driftYaw+=(yawTarget-driftYaw)*(1-Math.exp(-h*(14-5*sliding)))
  runnerRoll+=(-force*(.004+.002*sliding)-runnerRoll)*(1-Math.exp(-h*8))
 }
 base.a+=driftYaw
 const cx=x+skid*cos(lineAngle),cd=s-skid*sin(lineAngle)
 impressions.prepare(x,s)
 const sampleRunner=(side,along)=>{
  const X=cx+side*cos(base.a)+along*sin(base.a)
  const D=cd-side*sin(base.a)+along*cos(base.a)
  return surfaceHeight(X,D)-.32*impressions.depthAt(X,D)
 }
 const fl=sampleRunner(-.395,.85),fr=sampleRunner(.395,.85)
 const rl=sampleRunner(-.395,-1.11),rr=sampleRunner(.395,-1.11)
 const midHeight=sampleRunner(0,0),mean=(fl+fr+rl+rr)*.25
 const suspension=runnerMotion(dt,v,(fl+fr)*.5,midHeight,(rl+rr)*.5,Math.atan((fr+rr-fl-rl)/1.58),brakeLoad)
 const {y:height,pitch,bank,air,landing}=suspension
 sled.position.set(cx,height,-cd)
 sled.rotation.set(pitch,-base.a,bank+runnerRoll,'YXZ')
 const vibration=reduceMotion||air?0:stride*(.16*sin(phase*1.82)+.09*sin(phase*3.24)+clamp((midHeight-mean)*3,-.24,.24))
 poseMusher(cameraDt,mode==='home'||driverView&&flight.value<.1,vibration)
 const load=air?0:clamp((midHeight-mean)*6-landing,-1,1)
 cargo.position.y=.007*vibration+.004*abs(load)
 cargo.rotation.z=runnerRoll*.47+.009*vibration
 cargo.rotation.x=.012*vibration-.018*load
 for(const {ski,rest,side} of runners){
  const attr=ski.geometry.attributes.position
  for(let n=1;n<rest.length;n+=3){
   const z=rest[n+1]
   attr.array[n]=rest[n]+(.004*load+.003*vibration+.002*side*lean)*z*z
  }
  attr.needsUpdate=true
 }
 if(mode==='running'){
  if(stopped){
   waitTime+=dt
   readyWeight+=(1-readyWeight)*(1-Math.exp(-dt*5))
  }else{
   readyWeight=Math.max(0,readyWeight-dt*3.6)
   if(readyWeight<.002)waitTime=readyWeight=0
  }
 }
 let prev=sled.localToWorld(new T.Vector3(0,.43,-1.8))
 for(let i=0;i<6;i++){
 let {root,body,legs,tail,head}=dogs[i],back=(2-Math.floor(i/2))*2.2,side=i%2?1:-1
 let pos=follow(back),ahead=follow(Math.max(0,back-.8)),angle=back===0?heading:Math.atan2(ahead.x-follow(back+.65).x,ahead.d-follow(back+.65).d)
 if(freeRoam){
  const aim=ahead.a+angleGap(angle,ahead.a)
  const tangent=follow(back+.27).a
  angle=tangent+.74*angleGap(aim,tangent)
 }
 const dog=dogs[i],clock=weatherTime.value,character=temperaments[i]
 const [response,upshift,preferred,hindLag,split,suspension,tailSet]=runningStyles[i]
 if(mode==='home')angle=homestead.placeDog(root,i)
 const yardPace=mode==='home'&&(i===2||i===3)
 const turnDelta=dog.lastAngle===undefined?0:angleGap(angle,dog.lastAngle)
 dog.lastAngle=angle
 const stepDt=mode==='running'||yardPace?dt:0
 const closing=stepDt>0?side*.61*turnDelta/stepDt:0
 const reversing=reverseSpeed>0
 const motion=yardPace?(dog.playPose?.speed||0):reversing?-reverseSpeed:v
 const speed=yardPace?motion:clamp(abs(motion-closing),.59*abs(motion),1.41*abs(motion))
 const filter=t=>1-Math.exp(-stepDt/t)
 const lateralX=pos.x+side*.607*cos(angle),lateralD=pos.d-side*.607*sin(angle)
 const softSnow=impressions.depthAt(lateralX,lateralD)
 // Let a dog settle into its own prints while standing. A paw's
 // next step can break fresh powder even when its partner is on ice.
 const depth=softSnow*(.89+.075*dog.shape[0])
 dog.sink+=(depth-dog.sink)*(mode==='ready'?1:filter(.11))
 const buried=clamp01(dog.sink/.19)
 const slope=(surfaceHeight(pos.x+.5*sin(angle),pos.d+.5*cos(angle))-surfaceHeight(pos.x-.5*sin(angle),pos.d-.5*cos(angle)))
 const pull=clamp((speed-dog.speed)/(response*5)+slope*2+.29*buried*clamp01(speed*.5),-1,1)
 dog.speed+=(speed-dog.speed)*filter(response)
 dog.effort+=(Math.max(0,pull)-dog.effort)*filter(response*.64)
 dog.bracing+=(Math.max(-pull,keys.ArrowDown&&v>.1?.68:0)-dog.bracing)*filter(.14+response*.42)
 const walking=1-T.MathUtils.smoothstep(dog.speed,1.04,2.42)
 if(yardPace)dog.cantering=dog.speed>3.3
 else if(dog.speed>upshift-.59*dog.effort)dog.cantering=true
 else if(dog.speed<upshift-1.15)dog.cantering=false
 dog.lope+=(Number(dog.cantering)-dog.lope)*filter(.105+response*.31)
 const gallop=dog.lope
 const stride=T.MathUtils.smoothstep(.68*speed+.32*dog.speed,0,.86)
 const [period,tugAt,enthusiasm,checkAt,pawAt,wagRate]=readyBeats[i]
 const waiting=T.MathUtils.smoothstep(readyWeight,0,1)*(1-T.MathUtils.smoothstep(waitTime,9,26)*.68)
   *(1-.88*(dog.attention||0))*(1-clamp01(((dog.greeting||0)-clock)*4))
 const beatTime=waitTime%period
 const ease=T.MathUtils.smoothstep
 const pulse=(start,inTime,hold,outTime)=>ease(beatTime,start,start+inTime)*
   (1-ease(beatTime,start+inTime+hold,start+inTime+hold+outTime))
 const eager=waiting*enthusiasm*(pulse(tugAt,.38,.44,.62)+.64*pulse(tugAt+1.25,.29,.16,.53))
 const check=checkAt<0?0:waiting*pulse(checkAt,.62,.82,.69)
 const dance=waiting*pulse(pawAt,.23,.12,.26)
 const pawSide=(i%3===1?-side:side)
 const wag=waiting*(.24+.32*check+.23*eager+.13*sin(waitTime*2+i))*sin(waitTime*wagRate+i+.5*sin(waitTime*2.8))
 const push=.5+.5*cos(dog.steps-.57)
 const release=clamp01((speed*.26+.5*dog.effort)*character.drive)*(1-.69*dog.bracing)*(.81+.19*push)
 dog.load+=(Math.max(release,eager)-dog.load)*filter(.06+response*.4)
 const surge=.122*character.drive*dog.effort-.087*dog.bracing+.054*dog.load*sin(clock*(.96+.09*i)+i*2.67)
 const shift=(surge-dog.reach)*filter(response)
 dog.reach+=shift
 const pace=Math.max(0,speed+(stepDt>0?shift/stepDt:0))
 const sweeping=stepDt>0?clamp(turnDelta/stepDt,-1,1):0
 // Open the stride as the team gets up to speed. Cadence increases
 // more slowly than ground speed, with a short gait for walking turns.
 const extension=T.MathUtils.smoothstep(pace,2.1,8.6)
 // Inside dogs shorten their stride. Keep cadence close to team pace
 // instead of feeding instantaneous angular and harness motion into it.
 const rhythm=pace+(abs(motion)-pace)*(.78*T.MathUtils.smoothstep(abs(motion),1.1,4))
 const beat=Math.min(rhythm/(1.38-.41*walking+.16*extension),1.72+rhythm*(.089-.014*extension))
 const rate=beat*dog.shape[3]*(1+.065*buried+.063*dog.effort+.042*dog.bracing+.015*sin(clock*(1.27+.087*i)+i*.93))
 dog.steps+=stepDt*2*PI*rate*(reversing?-1:1)
 const p=dog.steps
 const relaxed=1-stride,rest=sin(clock*(1.55+.083*i)+i)
 const restTime=(clock+i*1.68)%(8.6+.34*i)
 const sniff=relaxed*(1-waiting)*T.MathUtils.smoothstep(restTime,1.15,1.83)*(1-T.MathUtils.smoothstep(restTime,2.21,2.78))
 const glance=relaxed*(1-waiting)*T.MathUtils.smoothstep(restTime,4.6,5.05)*(1-T.MathUtils.smoothstep(restTime,5.86,6.44))
 const alert=clamp01(1-abs((clock*(.57+i*.017)+i*2.4)%6-2.2)*2.6)

 const hitch=follow(back+1.135)
 let mid=new T.Vector3(hitch.x,(freeRoam?surfaceHeight(hitch.x,hitch.d):driveY(hitch.d))+.55-dog.sink*.62+.017*sin(phase+i-i%2),-hitch.d)
 const lane=side*(.606+stride*(.027*sin(clock*.98+i)+.014*sin(p)+.043*side*sweeping))
 const lead=dog.reach+(.046*sin(clock*(.86+i*.059)+i*2.4)+.031*sin(p-.45)*suspension)*stride
 if(mode!=='home')root.position.set(pos.x+lane*cos(angle)+lead*sin(angle),0,-pos.d+lane*sin(angle)-lead*cos(angle))
 if(mode==='running'&&(speed>.22))impressions.passage(i,root.position.x,-root.position.z,angle)
 const onBank=freeRoam||abs(root.position.x-driveX(-root.position.z))>2
 if(onBank){
  const level=bankDepth(root.position.x,-root.position.z)
  const fore=bankDepth(root.position.x+.35*sin(angle),-root.position.z+.35*cos(angle))
  const aft=bankDepth(root.position.x-.35*sin(angle),-root.position.z-.35*cos(angle))
  root.position.y=(level*.5+.25*(fore+aft))*.9
 }
 root.position.y=freeRoam?surfaceHeight(root.position.x,-root.position.z):root.position.y+driveY(-root.position.z)
 root.position.y-=dog.sink
 alignToSlope(root,-root.position.z,angle)
 // Keep the spine over the paws on a traverse. Legs absorb the
 // different snow heights instead of banking the whole dog downhill.
 root.rotation.z=0
 root.rotation.x=clamp(root.rotation.x*.76,-.43,.43)
 const cornerBank=-clamp(.024*sweeping*dog.speed,-.22,.22)
 dog.bank=((dog.bank||0)+(cornerBank-(dog.bank||0))*filter(.112))
 body.rotation.z=dog.bank*stride


 const lap=p/(2*PI),run=stride*gallop,trot=stride-run
 const drive=run*suspension*(1+.075*extension+.13*dog.effort-.19*dog.bracing)
 const flex=periodic(runPose.gather,lap)*drive
 // Hind contacts begin one half-cycle after their corresponding forepaw.
 // Blend the support of each side rather than rocking the entire dog.
 const delay=.5-(.5-split)*gallop
 const rearDelay=.5+(hindLag-.5)*gallop+.21*walking
 const rearPhase=p-2*PI*rearDelay
 const loading=t=>Math.exp(1.78*(cos(t-.76+.23*gallop)-1))
 const transfer=preferred*(loading(rearPhase-delay*2*PI)-loading(rearPhase))
 const hip=stride*(transfer*(.88+.19*gallop)+.26*gallop*preferred*sin(rearPhase-1.92))
 const twist=preferred*(.044*trot*sin(p-.62)+.029*run*sin(p+.52))
 for(const mesh of dog.backMeshes){
  mesh.morphTargetInfluences[0]=flex;mesh.morphTargetInfluences[1]=twist;mesh.morphTargetInfluences[2]=hip
  for(let k=0;k<2;k++){
   const beat=p-(k*2-1===preferred?delay*2*PI:0)
   mesh.morphTargetInfluences[3+k]=stride*(.73*cos(beat+.61)+.25*sin(2*beat+.3))+.11*rest*relaxed
  }
 }
 body.position.y=.648-.032*dog.effort-.022*dog.bracing+.011*rest*relaxed*character.spring-.054*stride-.025*trot*cos(2*p-1.28)+drive*character.spring*periodic(runPose.height,lap)
 // Shift the chest forward over fixed feet. The tug attachment and
 // skinned shoulders move with the torso, leaving the sled at rest.
 body.position.z=.013*flex-.091*eager+.021*check
 body.position.y-=.039*eager+.016*dance
 body.rotation.x=-.097*eager-.067*dog.effort+.084*dog.bracing+.029*trot*sin(p-.7)+drive*periodic(runPose.pitch,lap)
 body.position.x=-pawSide*.038*dance+.033*side*check+side*(.011*trot*sin(p-.67)+.007*run*sin(p+.4))
 body.rotation.y=-side*.21*check+.036*sin(p-.36)*stride*side
 body.rotation.z+=.028*sin(p+.46)*stride*side
 tail.position.set(.033*hip-.02*twist,.063-.012*flex,.409-.071*flex)
 dog.tug.position.set(.035*hip+.043*twist,.104-.014*flex,.47-.071*flex)
 tail.rotation.y=wag+(.105+relaxed*.325+glance*.28)*sin(clock*(2.1+.24*i)+i)+.13*sin(p-1.34)*stride*side+side*(.21-.13*stride)-.19*hip
 tail.rotation.x=tailSet-.26*waiting-.15*check+.12*dog.bracing-.08*dog.effort+[.04,-.31,.13,-.17,-.15,.22][i]+dog.shape[4]*.39+.21*stride+.18*sin(p-1.47)*stride+.115*cos(clock*2.5+i)-.31*body.rotation.x
 // The plume trails pelvic roll and follows through as the dog turns.
 for(const mesh of dog.brushMeshes){
  mesh.morphTargetInfluences[0]=stride*.62*cos(p-1.49)+.24*rest
  mesh.morphTargetInfluences[1]=stride*.41*side*sin(p-2.4)+.26*sin(clock*2+i)-clamp(lean*.52,-.5,.5)*stride
 }
 const listen=clamp(lean*side,-1,1)
 const glanceBack=(1-T.MathUtils.smoothstep(v,1,4.8))*T.MathUtils.smoothstep(v,.1,.88)*alert
 const neckReach=.226+.041*eager+.093*stride+.068*sniff-.037*flex
 const rise=.163+.038*check+.022*dance-.036*eager-.137*stride-.034*dog.effort+.052*dog.bracing-.143*sniff+.009*rest*relaxed+.014*sin(2*p-.86)*trot+run*periodic(runPose.nod,lap)-body.rotation.x*.28
 dog.throat.position.z=-.34+.012*flex
 // Sweep the neck on an arc so the muzzle clears the shoulder.
 const swivel=-side*1.16*check
 const neckX=.022*stride*sin(p-.93)*side-neckReach*sin(swivel)
 const neckZ=neckReach*cos(swivel)
 head.position.set(neckX,.117+rise,dog.throat.position.z-neckZ)
 dog.throat.rotation.set(Math.atan2(rise,neckReach),Math.atan2(-neckX,neckZ),0,'YXZ')
 dog.throat.scale.z=Math.hypot(neckReach,rise)/.31
 head.rotation.x=-sniff*.45+.065*glance-body.rotation.x*.84+.026*sin(p+.7)*stride+relaxed*.039*rest+.044*stride
 head.rotation.z=.045*sin(p)*stride+(.14*alert+.14*glance)*side
  dog.breathing+=dt*((2.79+.13*i)*(1-stride)+stride*(3.4+rate*4.47+.31*sin(p))+.26*sin(clock*1.29+i))
  const pant=cos(dog.breathing-.74)
 dog.jaw.rotation.x=-.009-.265*stride-(.008+.056*stride)*pant-.041*relaxed*(.5+.5*rest)
 dog.tongue.scale.z=.32+.55*stride+.048*pant
 dog.tongue.rotation.x=-stride*(.07+.089*sin(p*2+.42))
 // Short closure and gradual reopening. Each dog has its own intervals.
 const cycleTime=clock*(.91+.04*i)+i*2.73
 const blinkPhase=(cycleTime+.36*sin(.83*cycleTime)+.13*sin(1.76*cycleTime))%4.35
 const blink=T.MathUtils.smoothstep(blinkPhase,1.07,1.149)*(1-T.MathUtils.smoothstep(blinkPhase,1.17,1.33))
 const windLid=clamp01(dog.speed/12)*(.106+.081*gust.value)
 const soften=.139+.028*cos(i*4.2)+.042*sin(clock*1.57+i)+.028*rest
 const tension=clamp(soften+windLid+.13*sniff-.086*glance-.093*alert,.038,.39)
 const watch=relaxed*(.08*Math.tanh(4*sin(clock*1.39+i))+.026*sin(clock*3.1+i))
 dog.eyes.x=tension+(1-tension)*blink
 dog.eyes.y=watch+clamp((angle-ahead.a)*1.8,-.18,.18)*stride
 dog.eyes.z=.019*rest*relaxed-.021*stride+.014
 for(let j=0;j<2;j++){
  const twitch=Math.exp(-(((clock+i*1.31+j*.37)%(4.6+.27*i)-.34)**2)*61)
  dog.ears[j].rotation.y=(j?1:-1)*(-.17-.38*twitch-.11*alert+.074*sin(clock*2.4+i+j))-.23*head.rotation.y
  dog.ears[j].rotation.z=(j?1:-1)*(-.112-.17*twitch-.033*rest-.25*alert*(i%2===j?1:.24))
  dog.ears[j].rotation.x= .086+.34*stride+.22*twitch+.067*sin(2*p-.85+.3*j)*stride+.18*alert+.13*stride*gust.value+.21*stride*Math.max(0,(j?1:-1)*lean)
 }
 head.rotation.y=-side*.73*glance+clamp(angle-ahead.a-(back===0?lean*.25:0),-.55,.55)+.26*sin(clock+i*4)*(1-stride)+side*alert*(.35-.24*stride)-.048*sin(p)*stride
 if(back===0)head.rotation.y-=.41*(Number(!!keys.ArrowRight)-Number(!!keys.ArrowLeft))*(1-T.MathUtils.smoothstep(v,1,4))
 head.rotation.y+=stride*(.09*listen*side+.036*sin(clock*1.39+i))-.73*side*glanceBack
 const attend=character.focus*stride
 const curious=(1-waiting)*character.scent*(1-.82*stride)*Math.pow(Math.max(0,sin(clock*(.51+.017*i)+i*2.31)),6)
 head.rotation.y-=attend*clamp(.36*angleGap(heading,angle)+.23*avoidTurn,-.38,.38)
 head.rotation.y-=side*.49*curious
 head.rotation.x-=.23*curious
 tail.rotation.y+=.16*curious*sin(clock*7+i)
 for(let k=0;k<2;k++)dog.ears[k].rotation.x-=.19*attend+.22*curious*(k===i%2?1:.33)
 head.rotation.y+=(-side*(2.24+.054*sin(waitTime*4+i))-head.rotation.y)*check
 head.rotation.x+=.135*check+.067*eager
 head.rotation.z+=side*.14*check
 dog.jaw.rotation.x-=waiting*(.115+.061*pant)+.056*check
 dog.tongue.scale.z+=.31*waiting
 dog.ears[i%2].rotation.x+=.38*check-.16*eager
 const greet=(1-stride)*Math.max(0,(dog.greeting||0)-clock)/2.3
 if(greet>0){
  const weight=sin(PI*greet)
  dog.eyes.x+=(1-dog.eyes.x)*.49*weight
  head.rotation.y=head.rotation.y*(1-weight)-side*1.32*weight
  head.rotation.z+=side*.28*weight
  head.rotation.x+=.19*weight
  tail.rotation.y+=.85*weight*sin(clock*12.5)
  dog.jaw.rotation.x-=.21*weight
 }
 // At rest the shake travels down the spine. Front paws stay planted
 // during the bow, and neighbouring dogs turn in sequence.
 const still=(1-waiting)*relaxed*relaxed*(1-clamp01(greet*4))
 const shakeAt=(clock+i*7.43+21.8)%(25+i*.41)
 const shake=still*Math.max(0,sin(PI*Math.min(1,shakeAt/1.16)))**2
 const bowAt=(clock+14.2*i+9.4)%(29+i)
 const bow=still*Math.max(0,sin(PI*Math.min(1,bowAt/3.2)))**2*(1-shake)
 const lookAt=(clock+i*.49+6*Math.floor(i/2))%18
 const pair=still*Math.max(0,sin(PI*Math.min(1,lookAt/2.9)))**2
 head.rotation.y+=shake*.41*sin(33*shakeAt)+side*pair*.72
 head.rotation.z+=shake*.54*sin(33*shakeAt+.65)
 body.rotation.z+=shake*.16*sin(33*shakeAt-1.4)
 tail.rotation.y+=shake*.46*sin(33*shakeAt-2.7)+pair*.28*sin(clock*7)
 dog.eyes.x+=(1-dog.eyes.x)*shake
 for(const ear of dog.ears)ear.rotation.z+=shake*.42*sin(33*shakeAt-.65)
 body.position.y-=bow*.052
 body.rotation.x-=bow*.15
 head.rotation.x-=bow*.14
 tail.rotation.x-=bow*.32
 if(mode==='home')homestead.greet(dog,i)
 else winterLife.react(dog,i,angle,lateralX,lateralD,stepDt)
 if(dt&&shake>.36)scatterPowder(root.position.x,root.position.y+.64,root.position.z,.21,2,.84)
 // Diagonal trot becomes a staggered lope. Stance travels at ground speed.
 pawCenters[i].set(root.position.x,root.position.z,dog.napping?0:cos(angle),dog.napping?0:sin(angle))
 for(let {leg,shin,paw,foot,contact,a,z} of legs){
  if(mode==='home'&&dog.napping){contact.w=0;continue}
  const rear=z>0
  const [upperLength,lowerLength,pastern]=rear?hindBones:foreBones
  const lead=a*preferred<0
  const duty=pace<.01?.43:Math.min(.44+.16*walking,(.55+(.126+.049*extension)*gallop+.05*walking+.041*(rear?dog.effort:dog.bracing))*rate/Math.max(.01,pace))
  const offset=(rear?rearDelay:0)+(lead?0:delay)+.019*dog.bracing*(rear?-1:1)
  const cycle=lap-offset-Math.floor(lap-offset)
  const swing=clamp((cycle-duty)/(1-duty),0,1)
  const lift=Math.max(0,sin(PI*(swing+.054*sin(PI*swing))))**1.4*(1-.41*walking)
  const travel=pace/Math.max(rate,.01)/root.scale.z
  const span=duty*travel
  const planted=span*.5-travel*cycle
  // Continue rearward into toe-off, fold the wrist under the chest, then
  // reach past the landing point so the foot is sweeping back on contact.
  const recovery=-span*.5*cos(PI*swing)-(.079+(.077+.024*extension)*gallop)*sin(2*PI*swing)
    +gallop*lift*(rear?-.054:.055)
  let reach=(cycle<=duty?planted:recovery)*stride+relaxed*((rear?-.048:.015)+.035*sin(i*2+a+z*5))
  const invite=mode==='home'?dog.playPose:null
  const prance=invite?invite.hop*.43+(!rear&&a===(i===2?1:-1)?invite.paw:0):!rear&&a===pawSide?dance:0
  if(invite&&!rear)reach+=invite.bow*.213+invite.paw*.048
  reach+=.069*prance
  const track=foot.userData
  // Hind paws pass outside the forelegs as the spine gathers.
  const width=a*(.138-stride*(rear?.055:.063)+run*(rear?.023:-.014)*Math.max(0,flex)
    +(rear?.023:.009)*stride*lift)
  const ca=cos(angle),sa=sin(angle)
  const furrow=width*root.scale.x
  if(speed<.35||mode==='done')track.planted=false
  if(cycle<=duty&&speed>=.35){
   if(!track.planted){
    const longitudinal=(z-reach)*root.scale.z
    track.x=root.position.x+furrow*ca-longitudinal*sa
    track.z=root.position.z+furrow*sa+longitudinal*ca
    track.planted=true
   }
   const rx=track.x-root.position.x,rz=track.z-root.position.z
   track.adjust=clamp(z-(rz*ca-rx*sa)/root.scale.z-reach,-.071,.071)
   track.side=clamp((rx*ca+rz*sa)/root.scale.x-width,-.041,.041)
  }else track.planted=false
  const lock=(1-T.MathUtils.smoothstep(swing,0,.285))*stride
  reach+=lock*(track.adjust||0)
  const lateral=width+lock*(track.side||0)
  // Place the femur at the moving hip socket, independent of paw width.
  const socketRoll=rear?hip*a*.014:0
  const socketSweep=rear?-hip*a*.013:0
  leg.position.x=rear?a*.137+.027*hip:a*.125
  const fold=lift*(1+.43*cos(PI*swing))
  // In extension the pastern lines up with the reaching leg. During
  // recovery the carpus folds first and the toes trail the wrist.
  const stretch=clamp(reach*2.25,-.92,.92)
  const sweep=(rear?-.071*flex:.012*flex)-reach*(rear?.122:.167)+socketSweep
  const anchor=leg.parent.skeleton.bones[4]
  anchor.position.set(-.014*twist+(rear?.024*hip:0),rear?-.01*flex+socketRoll:0,(rear?-.068*flex:.012*flex)+socketSweep)
  leg.position.z=z+sweep
  const height=body.position.y-.018+socketRoll+body.rotation.z*leg.position.x-body.rotation.x*leg.position.z
  const lx=lateral*root.scale.x,lz=(z-reach-.03)*root.scale.z
  const footSurface=onBank&&!freeRoam?bankDepth(root.position.x+lx*cos(angle)-lz*sin(angle),-root.position.z-lx*sin(angle)-lz*cos(angle)):0
  const groundDelta=freeRoam
   ?(surfaceHeight(root.position.x+lx*cos(angle)-lz*sin(angle),-root.position.z-lx*sin(angle)-lz*cos(angle))-root.position.y-dog.sink+lz*sin(root.rotation.x))/root.scale.y
   :(footSurface-(root.position.y+dog.sink-driveY(-root.position.z)))/root.scale.y
  const drop=height-.105*prance-clamp(groundDelta-(freeRoam?.018*(1-stride*lift):Math.min(.032,footSurface*.14)),-.13,.19)-.037-stride*lift*(.132+dog.sink*.93+.023*suspension+(rear?.071:.108)*gallop+.021*dog.effort)
  const across=lateral-leg.position.x-body.position.x-body.rotation.y*(z-reach)-body.rotation.z*drop
  const bank=clamp(Math.atan2(across,drop),-.32,.32)
  // The forefoot supports weight along the forearm. Solve its angle
  // relative to that bone so the wrist folds only after lift-off.
  // The hock instead drives the rear paw through push-off.
  const wristFlex=.035-.98*prance-1.43*stride*fold
  const hock=.21*(1-.74*stride)+stretch*.86+stride*fold*.58
  const along=rear?lowerLength:lowerLength+pastern*cos(wristFlex)
  const elbowOffset=rear?0:pastern*sin(wristFlex)
  const distal=rear?lowerLength:Math.hypot(along,elbowOffset)
  const down=Math.hypot(drop,across)-(rear?pastern*cos(hock):0)
  const forward=reach+sweep+body.position.z-body.rotation.y*a*.148-(rear?pastern*sin(hock):0)
  const reachLimit=upperLength+distal-.0015
  const solvedDown=Math.min(down,Math.sqrt(Math.max(.01,reachLimit**2-forward**2)))
  const bend=(rear?-1:1)*Math.acos(clamp((solvedDown**2+forward**2-upperLength**2-distal**2)/(2*upperLength*distal),-1,1))
  const thigh=Math.atan2(forward,solvedDown)-Math.atan2(distal*sin(bend),upperLength+distal*cos(bend))
  const knee=rear?bend:bend-Math.atan2(elbowOffset,along)
  const ankle=rear?hock:thigh+knee+wristFlex
  leg.rotation.set(thigh-body.rotation.x,0,bank,"ZXY")
  shin.rotation.x=knee
  paw.rotation.x=ankle-thigh-knee
  const toeOff=sin(PI*Math.min(1,swing/.46))**2*(rear?1:.58)
  foot.rotation.x=-ankle-.32*prance+stride*(.48*stretch*lift-fold*(rear?.43:1.12)+lift*.34*swing-.54*toeOff)
  foot.rotation.z=-bank-body.rotation.z
  leg.position.y=-.018+socketRoll-(down-solvedDown)
  const pad=foot.localToWorld(new T.Vector3(0,-.04,-.037))
  const floorY=surfaceHeight(pad.x,-pad.z)
  const air=Math.max(0,pad.y-floorY)
  contact.set(pad.x,pad.z,1/(root.scale.x+air*1.9),(1-.53*buried)/(1+air*29))
  // Detect crossings, including an entire short stance between mobile frames.
  const wrapped=track.cycle!==undefined&&(reversing?cycle<=duty&&track.cycle>duty:cycle<track.cycle)
  const skipped=!reversing&&wrapped&&cycle>=duty
  if(!yardPace&&wrapped&&(speed>.35)){
   const hit=pad.clone()
   if(skipped){
    const behind=(cycle-duty*.5)*travel*root.scale.z
    hit.x=root.position.x+furrow*ca-(z+behind)*sa
    hit.z=root.position.z+furrow*sa+(z+behind)*ca
   }
   if(v>1.2)kick(hit,angle,4+Math.round(6*buried),.38+.35*buried+.019*v,a*.79)
   impressions.paw(hit,angle)
   if(i<2)crunch(side)
  }
  track.cycle=cycle
  if(cycle>=duty&&(!foot.userData.swing||skipped)&&v>1&&z>0){
   kick(pad,angle,17+Math.round(13*buried),Math.min(1.33,.55+v*.061+.15*dog.effort+.21*buried),a*.47)
  }
  foot.userData.swing=cycle>=duty
 }
 if(i%2===0){line(6+i/2,prev,mid,dt);prev=mid}
 line(i,mid,dogs[i].tug.getWorldPosition(new T.Vector3()),dt)
 }
 for(let i=0;i<dogs.length;i++)exhale(dogs[i],dt,i)
 const focus=follow(2.5)
 const aim=Math.atan2(focus.x-x,focus.d-s)
 // Follow the line of travel. A bounded look ahead reveals the exit
 // of a bend without rolling the horizon when yaw crosses ±pi.
 const turnAhead=clamp(angleGap(heading,aim),-.77,.77)
 const movingView=reduceMotion?0:T.MathUtils.smoothstep(v,.4,10)
 const anticipation=turnAhead*movingView
 viewYaw+=angleGap(aim+.13*anticipation,viewYaw)*(1-Math.exp(-dt*7.3))
 viewRoll+=(-.021*angleGap(focus.a,base.a)*movingView-viewRoll)*(1-Math.exp(-dt*4))
 const camA=viewYaw
 const groundAt=(d,X)=>freeRoam?surfaceHeight(X,d):driveY(d)
 const chase=(camera.aspect<.85?5.37:7.51)+abs(driftYaw)*.52+.58*movingView
 const pan=.83*skid,eyeX=x-chase*sin(camA)+pan*cos(camA),eyeD=s-chase*cos(camA)-pan*sin(camA)
 // Average a short stretch of ground for the chase rig. Individual
 // drifts still move the runners without pitching the view at every crest.
 const cameraGround=(D,X)=>{
  const dx=1.47*sin(camA),dd=1.47*cos(camA)
  return (groundAt(D-2*dd,X-2*dx)+groundAt(D+2*dd,X+2*dx)
   +4*(groundAt(D-dd,X-dx)+groundAt(D+dd,X+dx))+6*groundAt(D,X))/16
 }
 const leadDistance=4.9+.65*movingView
 const aimYaw=viewYaw+.21*anticipation
 const aimX=x+leadDistance*sin(aimYaw)+.27*pan*cos(camA),aimD=s+leadDistance*cos(aimYaw)-.27*pan*sin(camA)
 // Maintain the line of sight over the hood to the centre of the bow lamp
 // as the landscape camera sits farther back and speed pulls the rig out.
 const eyeLevel=cameraGround(eyeD,eyeX)+4.48+.53*(chase-5.37)-.09*movingView
 const horizon=cameraGround(aimD,aimX)+(camera.aspect<.85?.62:.34)
 if(!chaseRig||reduceMotion||abs(chaseRig.eye-eyeLevel)>2.8)chaseRig={eye:eyeLevel,look:horizon,pan:0,speed:v,surge:0,roll:0,heave:0}
 // Filter vertical vibration relative to the sled. Do not lag its
 // forward position (which would change distance under acceleration).
 const rise=clamp(suspension.rise,-3,3)
 // Follow acceleration and the broad runner load with a damped camera mount.
 const rig=chaseRig
 const acceleration=dt?clamp((v-rig.speed)/dt,-6,6):0
 rig.speed=v
 rig.surge+=(acceleration*.021*movingView-rig.surge)*(1-Math.exp(-dt*3.6))
 rig.roll+=(-clamp(.032*lean+.013*driftYaw,-.05,.05)*movingView-rig.roll)*(1-Math.exp(-dt*4.2))
 rig.heave+=((.035*vibration-.039*landing)*movingView-rig.heave)*(1-Math.exp(-dt*8))
 chaseRig.eye+=(eyeLevel+.086*rise-chaseRig.eye)*(1-Math.exp(-dt*11))
 chaseRig.look+=(horizon+.07*rise-chaseRig.look)*(1-Math.exp(-dt*13))
 chaseRig.pan+=(anticipation*.39-chaseRig.pan)*(1-Math.exp(-dt*4.6))
 camera.position.set(eyeX-rig.pan*cos(camA)-rig.surge*sin(camA),rig.eye+rig.heave,-eyeD-rig.pan*sin(camA)+rig.surge*cos(camA))
 camera.lookAt(aimX,rig.look+.34*rig.surge,-aimD)
 camera.rotateZ(viewRoll)
 if(teamView){
  const front=trail.at(-1),yaw=heading+.37*angleGap(follow(1.1).a,heading)
  const distance=Math.max(2.34,1.02+1.19/camera.aspect)
  camera.position.set(front.x+distance*sin(yaw)+.32*cos(yaw),groundAt(front.d+distance*cos(yaw),front.x+distance*sin(yaw))+1.08,-front.d-distance*cos(yaw)+.32*sin(yaw))
  camera.lookAt(front.x,groundAt(front.d,front.x)+.65,-front.d)
 }
 if(driverView){
  camera.position.copy(sled.localToWorld(new T.Vector3(.035*lean,1.51+rig.heave-.21*rig.surge,1.13+rig.surge*.38)))
  camera.lookAt(x+6*sin(viewYaw),cameraGround(s+6*cos(viewYaw),x+6*sin(viewYaw))+.58,-6*cos(viewYaw)-s)
  camera.rotateZ(viewRoll+.66*rig.roll)
 }else if(!teamView&&!reduceMotion){
  camera.rotateZ(rig.roll-.045*rollRisk*Math.sign(lean)+impactKick*.023*sin(time*34))
 }
 if(autoPan&&framing){orbit.yaw+=cameraDt*.24;updateCameraButtons()}
 let sightTarget
 const freeLook=teamView||driverView||abs(smooth.zoom-1)>.0001||abs(smooth.yaw)>.002||abs(smooth.pitch)>.002
 const welcomeView=mode==='ready'&&!teamView&&!driverView&&!framing
 if(renderer.isWebGLRenderer){
  const ease=1-Math.exp(-cameraDt*17)
  for(const k of ['yaw','pitch'])smooth[k]+=(orbit[k]-smooth[k])*ease
  smooth.zoom*=Math.pow(orbit.zoom/smooth.zoom,reduceMotion?1:1-Math.exp(-cameraDt*10))
  fovLift+=((reduceMotion||teamView?0:3.5*T.MathUtils.smoothstep(v,4,14))-fovLift)*(1-Math.exp(-dt*3.7))
  const fov=welcomeView?Math.max(52,2*Math.atan(.38/camera.aspect)*180/PI):(camera.aspect<.85?74:56)+fovLift
  // Pinch continuously from a portrait lens to a physical dolly back.
  // Ease in the long-range landscape before it fills the frame.
  const travel=9.7*Math.max(0,.88/smooth.zoom-1)
  flight.value=welcomeView?0:T.MathUtils.smoothstep(travel,1,52)
  const normalFov=2*Math.atan(Math.tan(fov*PI/360)/Math.max(.88,smooth.zoom))*180/PI
  const targetFov=normalFov+(Math.min(61,2*Math.atan(1.06/camera.aspect)*180/PI)-normalFov)*flight.value
  if(abs(camera.fov-targetFov)>.001){camera.fov=targetFov;camera.updateProjectionMatrix()}
  if(!freeRoam&&mode==='done'&&!framing&&!freeLook&&!reduceMotion){
   const u=T.MathUtils.smoothstep(weatherTime.value-arrivalTime,0,4.3)
   camera.position.x+=u*1.14;camera.position.y+=u*1.25
   camera.position.z-=u*.43
   camera.lookAt((x+4.9*sin(viewYaw))*(1-u)+path(600)*u,.62+.16*u,-600-4.9*cos(viewYaw)*(1-u)-8.9*u)
  }
  if(!welcomeView&&freeLook&&(!driverView||travel>0||abs(smooth.yaw)+abs(smooth.pitch)>.0001)){
   const at=teamView?trail.at(-1):follow(4.48)
   const pivot=new T.Vector3(at.x,groundAt(at.d,at.x)+(teamView?.65:camera.aspect<.85?.62:.34),-at.d)
   const offset=camera.position.clone().sub(pivot)
   const spherical=new T.Spherical().setFromVector3(offset)
   spherical.theta+=smooth.yaw
   if(!teamView)spherical.radius*=1+abs(sin(smooth.yaw))*clamp(.84/camera.aspect-.4,.15,1.42)
   spherical.radius+=travel
   // Bias the default pullback upward without imposing a high altitude floor.
   const rise=T.MathUtils.smoothstep(travel,0,155)*.77
   spherical.phi=clamp(spherical.phi-smooth.pitch-rise,.045,PI*.5-.012)
   camera.position.copy(pivot).add(offset.setFromSpherical(spherical))
   camera.lookAt(pivot)
   sightTarget=pivot
  }
  if(freeRoam&&!welcomeView&&(!driverView||sightTarget)){
   if(!sightTarget){
    const at=follow(4.9)
    sightTarget=new T.Vector3(at.x,groundAt(at.d,at.x)+.56,-at.d)
   }
   clearCamera(sightTarget,cameraDt)
  }else{armFraction=1;sightLine.value.w=0}
 }
 if(welcomeView){
  camera.position.set(-2.55,2.34,6.06)
  camera.lookAt(0,1.11,-3.31)
 }
 winterPost.cameraShot(cameraDt)
 homestead.camera(cameraDt)
 const sideAngle=abs(Math.atan2(sin(smooth.yaw),cos(smooth.yaw)))
 for(const dog of dogs){
  const faceVisible=mode==='home'||welcomeView||teamView||sideAngle>.38||abs(dog.head.rotation.y)>.41||abs(dog.root.rotation.y+camA)>.43
  dog.jaw.visible=faceVisible
  dog.jaw.userData.lower.morphTargetInfluences[0]=clamp01(-dog.jaw.rotation.x/.39)
 }
 const skyRoom=1-scene.background.repeat.x
 scene.background.offset.x=skyRoom*clamp(.46+.39*(camA-.2),0,1)
 if(mode!=='paused')weatherTime.value+=dt
 skyClock.value+=framing?0:cameraDt*(reduceMotion?.28:1)
 powder.visible=mode!=='ready'

 if(air)impressions.liftRunners()
 else if(mode==='running'&&v+reverseSpeed>.1){
  impressions.runners(sled,reverseSpeed>0,glaze)
  for(let side of [-1,1]){
   const point=sled.localToWorld(new T.Vector3(side*.401,0,reverseSpeed>0?-.98:1.57))
   const carve=landing+Math.max(0,side*lean)+Number(!!keys.ArrowDown)+glaze*abs(driftYaw)*4
   kick(point,base.a,dt*(35+17*v+126*carve),Math.min(1.16,.39+.026*v+.38*carve),side,true)
  }
 }
 if(dt>0){
  if(mode==='running'){
   // A gust or a passing sled dislodges a clump from a loaded bough.
   for(const tree of trunks){
    if(!tree.h||tree.birch||abs(tree.X-x)>16||abs(tree.D-s)>16)continue
    const near=Math.hypot(tree.X-x,tree.D-s)<4.7
    const now=weatherTime.value
    if(tree.shed&&now>=tree.shed.at){
     const {X,Y,Z,at}=tree.shed
     if(now-at<.35)scatterPowder(X,Y,Z,.25,23,.43)
     tree.shed=null
    }
    if(now<(tree.release||0)||rand()>dt*(near?.71:.021+.065*gust.value))continue
    tree.release=now+9+rand()*11
    const offset=.16*tree.w,angle=tree.a+rand()*6.28
    const X=tree.X+offset*cos(angle),Y=tree.Y+tree.h*(.44+.17*rand()),Z=-tree.D+offset*sin(angle)
    scatterPowder(X,Y,Z,.18,41,.36)
    tree.shed={X:X+.15*gust.value,Y:Y-.74,Z,at:now+.39}
   }
  }
  for(let n=0;n<spray.length;n+=3){
   if(spray[n+1]<-20)continue
   velocities[n+1]-=dt*7.7
   spray[n]+=velocities[n]*dt
   spray[n+1]+=velocities[n+1]*dt
   spray[n+2]+=velocities[n+2]*dt
   if(spray[n+1]<surfaceHeight(spray[n],-spray[n+2]))spray[n+1]=-30
  }
 }
 sprayGeo.attributes.position.needsUpdate=true
 snowMotion.value.subVectors(camera.position,lastSnowCamera).multiplyScalar(1/Math.max(.001,cameraDt)).clampLength(0,19)
 lastSnowCamera.copy(camera.position)
 powder.material.uniforms.px.value=renderer.isWebGLRenderer?renderer.getPixelRatio():1

 const snowScale=renderer.isWebGLRenderer?renderer.getPixelRatio():1
 for(const layer of snowfall)layer.uniforms.pixelScale.value=snowScale
 for(const [i,layer] of squalls.entries()){
  layer.userData.layer.visible=storm.value>.02
  layer.uniforms.pixelScale.value=snowScale
  layer.uniforms.density.value=storm.value*(i?.55:.76)*(1-.21*runVisibility.value)*(.78+.17*gust.value)*(1-.84*flight.value)
 }
 if(!renderer.isWebGLRenderer&&mode!=='paused')for(let i=0;i<flakes.length;i+=3){
 flakes[i+1]-=dt*(.74+.33*sin(i*2)+.16*cos(i+time))
 flakes[i+2]+=dt*v*cos(base.a)
 flakes[i]+=dt*(.39+.33*cos(.55*time+flakes[i+1])+.2*sin(i+time*1.3)-dx)
 if(flakes[i+1]<-3)flakes[i+1]+=25
 if(flakes[i+2]>4)flakes[i+2]-=26
 if(abs(flakes[i])>22)flakes[i]*=-.985
 }

 for(let {obj,d} of landmarks)obj.visible=!obj.userData.offRoute&&d>s-(freeRoam||freeLook?140:24)&&d<s+139
 animateTrain(dt)
 neck.rotation.z=.28+.37*sin(weatherTime.value*.79)+.22*cos(weatherTime.value*.56)
 neck.rotation.y=.24+.37*sin(weatherTime.value*.63)
 hut.visible=false
 if(hut.visible)smoke.forEach((o,j)=>{
  const u=(weatherTime.value*.18+j/9)%1
  o.position.set(3.71+u*u*(3.4+gust.value)+.46*u*sin(8*u+weatherTime.value),6.91+u*5,u*cos(j*2))
  o.scale.setScalar(.62+u*2.7)
  o.material.opacity=.49*(1-u)
 })
 mountains.position.set(x,.45*suspension.ground,-s)
 streamTerrain(x,s)
 moveFog(x,s)
 updateContactMesh(x,s)
 sledXZ.value.set(x,-s)
 panorama(x,s)
 farWoods(x,s)
 managePixels(Math.min(elapsed,.25))
 updateLight(cameraDt,x,s,viewYaw)
 encounterBounds.length=0
 updateJourney(dt)
 trackSun(x,s)
 homestead.render(cameraDt)
 updateShafts()
 updateFlare()
 renderer.render(scene,camera)
 if(document.body.classList.contains('starting')){
  document.body.classList.remove('starting')
  go.disabled=false
  window.onerror=null
 }
 requestAnimationFrame(frame)
}
