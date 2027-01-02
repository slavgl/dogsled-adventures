const routeParams=new URLSearchParams(location.hash.includes('route=')?location.hash.slice(1):location.search)
// Both the postal route and free exploration use the open valley.
const routeID='roam',freeRoam=true,ridgeRun=false,lakeRun=false
const routeTitle='Paws & Embers'
const skyClock={value:0}
const T=THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.06,3500)
let renderer
try{
 const canvas=document.createElement('canvas')
 const context=canvas.getContext('webgl2',{antialias:true})||canvas.getContext('webgl2')||canvas.getContext('webgl')
 if(context)renderer=new T.WebGLRenderer({canvas,context})
}catch(error){console.warn(error)}
if(!renderer)renderer=softwareView()
document.body.append(renderer.domElement)
const $=s=>document.querySelector(s),{sin,cos,abs,PI}=Math
let seed=341
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
// Grade the resolved image in display space. The HUD stays outside the pass.
// One framebuffer copy keeps MSAA on the main view and needs no HDR extensions.
if(renderer.isWebGLRenderer){
 const render=renderer.render.bind(renderer),origin=new T.Vector2()
 const frame={value:null},pixel={value:new T.Vector2()}
 const lens=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const finish=new T.ShaderMaterial({
  depthTest:false,depthWrite:false,uniforms:{image:frame,pixel},
  vertexShader:`varying vec2 st;
   void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
   varying vec2 st;uniform sampler2D image;uniform vec2 pixel;
   vec3 glow(vec2 offset){
    vec3 v=texture2D(image,st+offset).rgb;
    float y=dot(v,vec3(.23,.66,.11));
    return v*smoothstep(.78,.99,y+.15*max(0.,v.r-v.b));
   }
   void main(){
    vec3 rgb=texture2D(image,st).rgb;
    float y=dot(rgb,vec3(.23,.66,.11));
    // Cool the toe, preserve warm highlights, roll off bright snow.
    vec3 c=rgb+(rgb-.5)*(.092-abs(y-.5)*.082);
    c+=vec3(.011,.023,.041)*(1.-smoothstep(.02,.58,y));
    c-=.074*smoothstep(vec3(.74),vec3(1.1),c);
    c+=vec3(.013,.006,-.009)*smoothstep(.56,.92,y);
    vec2 d=pixel*clamp(.0036/pixel.y,1.45,4.5);
    vec3 veil=glow(d)+glow(-d)+glow(vec2(d.x,-d.y))+glow(vec2(-d.x,d.y));
    c+=veil*.035*(1.-.85*y);
    vec2 r=st-.5;
    c*=1.-.067*smoothstep(.11,.53,dot(r,r));
    gl_FragColor=vec4(c,1.);
   }`
 })
 lens.add(new T.Mesh(new T.PlaneGeometry(2,2),finish))
 renderer.render=(world,eye)=>{
  if(world===scene&&eye===camera){impressions.flush();trimForest()}
  render(world,eye)
  if(world!==scene||renderer.getRenderTarget())return
  const {width:w,height:h}=renderer.domElement
  if(!w||!h)return
  if(frame.value?.image.width!==w||frame.value.image.height!==h){
   frame.value?.dispose()
   frame.value=new T.FramebufferTexture(w,h)
   frame.value.magFilter=frame.value.minFilter=T.LinearFilter
   pixel.value.set(1/w,1/h)
  }
  renderer.copyFramebufferToTexture(origin,frame.value)
  render(lens,ortho)
 }
}
const mobileGPU=matchMedia('(pointer: coarse)').matches
function pixelCeiling(){
 return Math.min(devicePixelRatio,mobileGPU?1.4:1.6,Math.sqrt((mobileGPU?1000000:1600000)/(innerWidth*innerHeight)))
}
function resize(){
 renderer.setPixelRatio(pixelCeiling())
 renderer.setSize(innerWidth,innerHeight)
 camera.aspect=innerWidth/innerHeight
 camera.fov=camera.aspect<.85?74:56
 camera.updateProjectionMatrix()
 if(scene.background){
 const ratio=Math.min(1,camera.aspect/(sky.width/sky.height))
 scene.background.repeat.y=ratio*sky.width/sky.height/camera.aspect
 scene.background.offset.y=(1-scene.background.repeat.y)*.80
 scene.background.repeat.x=ratio;scene.background.offset.x=(1-ratio)*.5
 }
}
onresize=resize;resize()
scene.fog=new T.Fog(0xbac4d6,29,157)
const skyFill=new T.HemisphereLight(0xdee6ff,0x8da3d8,1.94);scene.add(skyFill)
const sun=new T.DirectionalLight(0xffbd80,2.68);sun.position.set(.082,.194,-1);scene.add(sun,sun.target)
// Anchor the light frustum to texels in sun space. This keeps branch
// silhouettes from swimming on the ground as the camera yaws.
const lightAxis=sun.position.clone().normalize()
const across=new T.Vector3().crossVectors(T.Object3D.DEFAULT_UP,lightAxis).normalize()
const vertical=new T.Vector3().crossVectors(lightAxis,across)
const shadowCenter=new T.Vector3()
if(renderer.isWebGLRenderer){
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 sun.shadow.radius=2.65
 sun.castShadow=true
 const cam=sun.shadow.camera
 Object.assign(cam,{left:-24,right:24,top:16,bottom:-16,near:.5,far:188})
 cam.updateProjectionMatrix()
 sun.shadow.mapSize.set(mobileGPU?1536:2048,mobileGPU?1024:1366)
 sun.shadow.bias=-.00012
 sun.shadow.normalBias=.0075
}
function trackSun(x,d){
 // Keep the shadow projection aligned to the visible disc in both skies.
 lightAxis.copy(daylight).lerp(lunarAxis,polar.value)
 // A higher, oblique patch of sky supplies the diffuse key in a storm.
 lightAxis.x+=.47*storm.value
 lightAxis.y+=.54*storm.value
 lightAxis.normalize()
 across.crossVectors(T.Object3D.DEFAULT_UP,lightAxis).normalize()
 vertical.crossVectors(lightAxis,across)
 if(freeRoam)shadowCenter.set(x+4*sin(viewYaw),surfaceHeight(x,d),-d-4*cos(viewYaw))
 else shadowCenter.set(x,driveY(d+9),-d-12)
 for(const axis of [across,vertical]){
  const scale=axis===across?sun.shadow.mapSize.x/48:sun.shadow.mapSize.y/32
  const units=shadowCenter.dot(axis)*scale
  shadowCenter.addScaledVector(axis,(Math.round(units)-units)/scale)
 }
 sun.target.position.copy(shadowCenter)
 sun.position.copy(shadowCenter).addScaledVector(lightAxis,120)
}
const sky=document.createElement('canvas');sky.width=2048;sky.height=1024
const c=sky.getContext('2d'),g=c.createLinearGradient(0,0,0,410)
;['#365887','#868fc0','#ffafa1','#ffdda7'].forEach((color,i)=>g.addColorStop([0,.47,.77,1][i],color))
c.fillStyle=g;c.fillRect(0,0,2048,1024)
const glow=c.createRadialGradient(951,228,8,951,228,205)
glow.addColorStop(0,'#fff4c5');glow.addColorStop(.34,'#ffb97c85');glow.addColorStop(1,'#ffc68a00')
c.fillStyle=glow;c.fillRect(0,0,2048,1024)
c.shadowColor='#fff4bd';c.shadowBlur=90;c.fillStyle='#fffad9';c.beginPath();c.arc(951,228,24,0,7);c.fill();c.shadowBlur=0
for(let j=0;j<3;j++){
 let y=350
 for(let x=0;x<2048;x+=5){
 let n=286+j*60+60*sin(x*.018+j)+27*sin(x*.049)+rand()*9
 c.fillStyle=['#bb94ac','#9188aa','#747da0'][j];c.beginPath();c.moveTo(x,y);c.lineTo(x+6,n);c.lineTo(x+6,1024);c.lineTo(x,1024);c.fill()
 c.fillStyle=n<y?'#f8c8bf':'#ffffff33';c.beginPath();c.moveTo(x,y);c.lineTo(x+5,n);c.lineTo(x+rand()*25,Math.max(n,y)+rand()*50);c.fill();y=n
 }}
scene.background=new T.CanvasTexture(sky);scene.background.colorSpace=T.SRGBColorSpace;resize()

// Winter version of Island Passage's sunset. The sky is oriented by the
// view matrix, independent of camera position. All clouds share one noise map.
const skyPixels=new Uint8Array(256*256*4)
let weatherSeed=283
for(let i=0;i<skyPixels.length;i++){
 weatherSeed=weatherSeed*16807%2147483647
 skyPixels[i]=weatherSeed%256
}
const weatherNoise=new T.DataTexture(skyPixels,256,256)
weatherNoise.wrapS=weatherNoise.wrapT=T.RepeatWrapping
weatherNoise.magFilter=T.LinearFilter;weatherNoise.minFilter=T.LinearMipmapLinearFilter
weatherNoise.generateMipmaps=weatherNoise.needsUpdate=true
let eyeAdapt=0
const daylight=new T.Vector3(.082,.194,-1).normalize()
const weatherTime={value:0},polar={value:0},torchPos={value:new T.Vector3()},torchAim={value:new T.Vector2(0,-1)}
let skyMode=['cycle','aurora'].includes(routeParams.get('sky'))?routeParams.get('sky'):'blizzard'
const storm={value:0},flight={value:0},sledXZ={value:new T.Vector2()}
const cloudMist=new T.Color(0xbdcbd5),stormSky=new T.Color(0xb7cede)
const outbreak={value:0},runVisibility={value:0}
polar.value=1
const lunarAxis=new T.Vector3(.096,.227,-1).normalize()
// The lamp, basket and rails move as one rigid assembly. Clip rays
// in sled space so both snow and airborne powder respect the cargo.
const sledSpace={value:new T.Matrix4()},lampLocal={value:new T.Vector3()}
const lanternShadeGLSL=`
 uniform mat4 sledSpace;
 uniform vec3 lampLocal;
 float shadowBox(vec3 invRay,vec3 low,vec3 high){
  vec3 a=(low-lampLocal)*invRay,b=(high-lampLocal)*invRay;
  vec3 lo=min(a,b),hi=max(a,b);
  float enter=max(0.,max(lo.x,max(lo.y,lo.z)));
  float leave=min(1.,min(hi.x,min(hi.y,hi.z)));
  return smoothstep(0.,.024,leave-enter);
 }
 float lampReach(vec3 local){
  vec3 ray=local-lampLocal;
  vec3 invRay=1./(ray+mix(vec3(-.00001),vec3(.00001),step(vec3(0.),ray)));
  float blocked=shadowBox(invRay,vec3(-.373,.182,-1.18),vec3(.373,.255,.755));
  blocked=max(blocked,shadowBox(invRay,vec3(-.34,.218,-1.045),vec3(.34,.567,.065)));
  // The burner has a finite width. Its penumbra widens as the rail
  // shadow extends across the snow.
  float below=max(.001,lampLocal.y-local.y);
  vec2 onRail=lampLocal.xz+ray.xz*((lampLocal.y-.46)/below);
  float rail=(1.-smoothstep(.013,.058,abs(abs(onRail.x)-.395)))*(1.-smoothstep(.96,1.07,abs(onRail.y+.26)));
  blocked=max(blocked,rail*smoothstep(.13,.2,below));
  blocked=max(blocked,shadowBox(invRay,vec3(-.449,.006,-1.12),vec3(-.341,.091,1.68)));
  blocked=max(blocked,shadowBox(invRay,vec3(.341,.006,-1.12),vec3(.449,.091,1.68)));
  float footwell=(1.-smoothstep(.359,.456,abs(local.x)))*(1.-smoothstep(.97,1.12,abs(local.z+.205)));
  return (1.-blocked)*(1.-footwell*(1.-smoothstep(.16,.25,local.y)));
 }
`
const lanternWorld={value:new T.Vector3()},lanternPower={value:0}
const bounceDay=new T.Color(0xa5bce1),bounceNight=new T.Color(0x697db8)
const dayMist=new T.Color(0xbac4d6),nightMist=new T.Color(0x253d5d)
const daySky=new T.Color(0xdee6ff),nightSky=new T.Color(0x95b9ff)
const amberLight=new T.Color(0xffbd80),moonlight=new T.Color(0xbadfff)
const noon={value:0},highSun=new T.Color(0xfff3dc),blueSky=new T.Color(0xc5e5ff)
const fixedSun=daylight.clone(),sunPath=new T.Vector3()
const auroral={value:1}
let solarTime=0
function updateLight(dt,x,s,yaw){
 // Eight minutes from first light back to dawn. Freeze on pause and in photos.
 const live=homestead.live()
 const preview=mode==='ready'&&!document.getElementById('preferences')?.open
 const conditions=homestead.conditions
 const overcast=live?conditions.cloud:Number(!preview&&skyMode==='blizzard')
 const squall=storm.value+=(overcast-storm.value)*(1-Math.exp(-dt*3.8))
 const cycling=live||(!preview&&skyMode==='cycle')
 if(!live&&cycling&&mode==='running')solarTime=(solarTime+dt)%480
 const phase=live?(winter.minutes%1440-525)*PI/495:solarTime*PI/240+.12
 const altitude=live?sin(clamp(phase,-PI/2,1.5*PI)):sin(phase)
 const blend=1-Math.exp(-dt*2.6)
 const night=cycling?1-T.MathUtils.smoothstep(altitude,-.34,.09):Number(preview||skyMode==='aurora')
 noon.value+=((cycling?T.MathUtils.smoothstep(altitude,.16,.84):0)-noon.value)*blend
 if(cycling)sunPath.set(-(live?1.44:.62)*cos(phase),Math.max(.028,.55*altitude),-1).normalize()
 daylight.lerp(cycling?sunPath:fixedSun,blend).normalize()
 const orbit=(winter.minutes%1440+210)*PI/720
 lunarAxis.set(live?1.21*cos(orbit):.096,live?Math.max(.09,.61*sin(orbit)):.227,-1).normalize()
 auroral.value+=((live?conditions.lights:1)-auroral.value)*blend
 const u=polar.value+=(night-polar.value)*(1-Math.exp(-dt*4.8))
 skyFill.color.copy(daySky).lerp(blueSky,noon.value).lerp(nightSky,u).lerp(stormSky,squall)
 skyFill.groundColor.copy(bounceDay).lerp(bounceNight,u)
 const cover=landNoise(x,s,51,12)
 eyeAdapt+=(cover-eyeAdapt)*(1-Math.exp(-dt*1.65))
 skyFill.intensity=1.56-.74*u+.16*eyeAdapt+.34*squall*(1-u)-.14*outbreak.value
 scene.fog.color.copy(dayMist).lerp(nightMist,u).lerp(cloudMist,squall*(1-.96*u))
 const lakeView=Math.max(T.MathUtils.smoothstep(surfaceHeight(x,s),15,42),1-T.MathUtils.smoothstep(lakeMargin(x,s),.28,1.3))
 // Gradual changes in visibility keep crossing a shoreline from pulling
 // the fog back and forth on every small change of surface.
 const settle=1-Math.exp(-dt*(1.24+1.65*squall+4*Math.max(flight.value,Number(scene.fog.far>175))))
 const drift=typeof winterLife==="undefined"?0:winterLife.drift
 // Wind pulses pass over the team. Open ice and ridges have little shelter.
 const t=weatherTime.value
 const front=.49+.28*sin(.51*t+.74*sin(t*.32))+.18*sin(.97*t-.5)+.11*sin(t*1.73)
 const pulse=T.MathUtils.smoothstep(front,.26,.89)
 const strength=outbreak.value=squall*Math.min(1,.08+.21*lakeView+.83*pulse)
 // Preserve steering time through gusts, without snapping when braking.
 runVisibility.value+=(T.MathUtils.smoothstep(v,3,14)-runVisibility.value)*(1-Math.exp(-dt*1.65))
 const whiteout=(live?conditions.fog*.51+conditions.snow*(.49+.22*pulse):squall*.54+.23*strength)*(1-.24*runVisibility.value)
 const veil=Math.max(whiteout,drift*(1-.45*squall))
 const near=T.MathUtils.lerp((29+11*lakeView)*(1-.95*veil),68,flight.value)
 const far=T.MathUtils.lerp((157+8*lakeView)*(1-.84*veil)-strength*5,361-41*veil,flight.value)
 scene.fog.near+=(near+flight.value*Math.max(0,camera.position.y-surfaceHeight(x,s))*.58-scene.fog.near)*settle
 scene.fog.far+=(far-scene.fog.far)*settle
 sun.color.copy(amberLight).lerp(highSun,noon.value).lerp(moonlight,u).lerp(stormSky,squall)
 sun.intensity=(3.12-1.8*u-.55*noon.value-2.1*u*(1-u))*(1-.73*squall)
 torchPos.value.set(x,1.5+surfaceHeight(x,s),-s)
 torchAim.value.set(sin(yaw),-cos(yaw))
}

function cloudVolume(){
 const {min,max}=Math
 const width=128,height=32,data=new Uint8Array(width*width*height)
 let seed=7521
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 function puff(x,z,y,r,d,h){
  for(let j=max(1,Math.floor(y-h));j<=min(height-2,y+h);j++){
   const v=((j-y)/h)**2
   for(let k=Math.floor(z-d);k<=z+d;k++){
    const q=v+((k-z)/d)**2
    if(q>1)continue
    const row=(j*width+(k&127))*width
    for(let i=Math.floor(x-r);i<=x+r;i++){
     const f=1-q-((i-x)/r)**2
     if(f<=0)continue
     const index=row+(i&127)
     data[index]=min(255,max(data[index],f*305))
    }
   }
  }
 }
 for(let i=0;i<21;i++){
  const x=128*random(),z=128*random(),r=7+random()*11
  puff(x,z,5,r*1.3,r*.83,4)
  for(let j=0;j<15;j++){
   const a=random()*6.283,b=random(),w=r*(.18+random()*.36)
   const rise=3+w*(1.1-.56*b)
   const u=x+Math.cos(a)*b*r,v=z+Math.sin(a)*b*r*.72
   puff(u,v,rise,w,w*.84,rise*.86)
   for(let k=0;k<4;k++)puff(u+w*(random()-.5)*1.7,v+w*(random()-.5)*1.6,
    rise*(1.1+.59*random()),w*.47,w*.44,rise*.44)
  }
 }
 // Lift pockets within the common condensation level. Bake the relief
 // into density so shadow rays follow the same folds as the visible base.
 const layer=width*width
 function relief(n){
  const grid=Float32Array.from({length:n*n},()=>random()-.5)
  const ease=t=>t*t*(3-2*t)
  return (x,z)=>{
   const u=x*n/width,v=z*n/width,i=Math.floor(u),j=Math.floor(v)
   const a=ease(u-i),b=ease(v-j),k=(i+1)%n
   const row=r=>grid[r*n+i]*(1-a)+grid[r*n+k]*a
   return row(j)*(1-b)+row((j+1)%n)*b
  }
 }
 const rolling=relief(11),fold=relief(23),wisp=relief(41)
 for(let z=0;z<width;z++)for(let x=0;x<width;x++){
  const lift=2.5+3.1*rolling(x,z)+1.88*fold(x,z)+.84*wisp(x,z)
  // Read downwards in place, leaving the upper billows untouched.
  for(let j=15;j>0;j--){
   const y=max(0,j-lift*(1-j/16)**2),lo=Math.floor(y),p=z*width+x
   data[p+j*layer]=Math.round(data[p+lo*layer]*(1-y+lo)+data[p+(lo+1)*layer]*(y-lo))
  }
 }
 return {data,width,height}
}

const cloudBank={value:null}
if(renderer.isWebGLRenderer&&renderer.capabilities.isWebGL2&&T.Data3DTexture){
 const bank=cloudVolume()
 const field=new T.Data3DTexture(bank.data,bank.width,bank.width,bank.height)
 field.format=T.RedFormat
 field.wrapS=field.wrapT=T.RepeatWrapping
 field.generateMipmaps=true
 field.minFilter=T.LinearMipmapLinearFilter
 field.magFilter=T.LinearFilter
 field.needsUpdate=true
 cloudBank.value=field
}
// NASA/GSFC/Arizona State University, CGI Moon Kit, as in Island Passage.
const lunarMap=renderer.isWebGLRenderer?new T.TextureLoader().load('lunar.jpg'):null
const horizon=new T.Mesh(new T.SphereGeometry(1,40,24),new T.ShaderMaterial({
 defines:cloudBank.value?{VOLUME_SKY:1}:{},
 uniforms:{auroral,outbreak,storm,noon,cloudBank,cloudOffset:{value:new T.Vector2(.37,.12)},lunarMap:{value:lunarMap},moonAxis:{value:lunarAxis},grain:{value:weatherNoise},polar,weatherTime:skyClock,lightDir:{value:daylight},sunsetStyle:{value:new T.Vector4(-.039,.01,.53,.95)}},
 side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 skyDir;
 void main(){
  skyDir=position;
  vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
  gl_Position=p.xyww;
 }`,
 fragmentShader:`
 uniform float auroral;
varying vec3 skyDir;
 uniform float noon,storm,outbreak;uniform sampler2D grain;uniform vec4 sunsetStyle;uniform vec3 lightDir;uniform float weatherTime,polar;
 float hashSky(vec2 cell){
  vec3 p=fract(cell.xyx*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
 }
 float stars(vec2 p,float scale){
  vec2 st=p*scale;
  vec2 cell=floor(st);
  float chance=hashSky(cell);
  vec2 ctr=.2+.6*vec2(hashSky(cell+27.),hashSky(cell+14.));
  float rad=length(fract(st)-ctr);
  float aa=clamp(fwidth(st.y),.035,.21);
  float sparkle=.74+.26*sin(weatherTime*(.8+chance)+cell.x*12.+cell.y);
  return (1.-smoothstep(.019,.06+aa,rad))*smoothstep(.906,.99,chance)*sparkle;
 }
 uniform sampler2D lunarMap;uniform vec3 moonAxis;
 #ifdef VOLUME_SKY
 uniform vec2 cloudOffset;
 uniform highp sampler3D cloudBank;
 // Integrate along the eye ray, with short probes toward the actual sun.
 // Texture Z is height. Horizontal travel is limited near the horizon.
 vec3 throughCloud(vec3 skyColor,vec3 ray,float alt,float facing,float marine){
  const float night=0.,rainfall=0.,clouds=.46;float dusk=1.-noon;
  float fade=smoothstep(.064,.22,alt)*(1.-.75*marine)*(1.-night);
  vec2 anchor=cameraPosition.xz-vec2(13.,-5.)*weatherTime;
  float slope=inversesqrt(alt*alt+.014);
  vec2 start=(anchor+ray.xz*slope*max(230.,1150.-abs(cameraPosition.y)))/8500.+cloudOffset;
  vec2 span=ray.xz*(slope*.098);
  // Estimate the pixel footprint before any neighbouring ray exits.
  // Near the horizon a single pixel can cover several noise texels.
  vec2 flow=start+span*.42;
  vec2 dx=dFdx(flow),dy=dFdy(flow);
  if(fade<.001)return skyColor;
  // Sample toward the sun in cloud-space units. At dusk light travels
  // farther through the sides of the bank than through its roof.
  vec3 skyLight=normalize(mix(lightDir,moonAxis,polar));
  vec3 sunStep=skyLight.xzy*vec3(.025,.025,.25)*(1.+.55*dusk);
  float solarSide=pow(facing,4.);
  float skyFill=.5+.5*ray.y;
  vec3 base=mix(vec3(.29,.36,.48),vec3(.103,.077,.149),dusk);
  vec3 light=mix(vec3(.98,.96,.9),vec3(1.,.46,.22),dusk);
  base=mix(base,vec3(.042,.062,.094),rainfall);
  light=mix(light,vec3(.39,.47,.54),rainfall);
  base=mix(base,vec3(.018,.033,.082),polar);
  light=mix(light,vec3(1.,.98,.98),noon);
  light=mix(light,vec3(.28,.45,.68),polar);
  vec3 sum=vec3(0.);
  float trans=1.;
  // Interleave samples spatially. Never change the pattern with frame time:
  // stills, slow pans and the reflected sky must not sparkle.
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float forwardGlow=pow(facing,9.);
  // A grazing ray can cross 90 horizontal voxels. Keep the projected
  // distance per sample smooth as the lens tilts across the horizon.
  float travel=length(span)*128.;
  float steps=clamp(14.+.36*travel,17.,32.);
  // Distort the bank as one continuous field. Keep wisps anchored to
  // the moving deck instead of stamping them on each sampled slice.
  vec3 billow=textureGrad(grain,flow*.39,dx*.54,dy*.54).rgb-.5;
  vec3 fray=textureGrad(grain,flow*1.09+billow.xy*.003,dx*1.65,dy*1.65).rgb-.5;
  vec3 thread=textureGrad(grain,flow*2.63+fray.xy*.001,dx*4.,dy*4.).rgb-.5;
  vec3 warp=billow+.35*fray+.095*thread;
  vec2 shear=vec2(.009,-.004)*(.35+.65*rainfall)*(.6+warp.z);
  start+=warp.xy*.009;
  float stride=1./steps;
  float lod=clamp(log2(max(1.,travel*stride*1.12)),0.,1.4);
  float extinction=(.29+.18*rainfall)*slope*20.*stride;
  for(int i=0;i<32;i++){
   float h=(float(i)+.5+.085*(jitter-.5))*stride;
   if(h>=1.)break;
   vec3 p=vec3(start+(span+shear*h)*h,h+warp.z*.055);
   float core=textureLod(cloudBank,p,lod).r;
   if(core<.016)continue;
   float shade=textureLod(cloudBank,p+sunStep*.54,max(.75,lod)).r;
   float farShade=textureLod(cloudBank,p+sunStep*1.76,1.65).r;
   // Filter detail along the ray. Unfiltered texels repeat in stripes
   // where successive depth slices project to the same curl.
   float erosion=textureLod(grain,p.xy*.44+vec2(h*.016,-h*.023)+weatherTime*.00013,lod*.68).g;
   float curl=warp.x+.45*warp.z;
   float edge=smoothstep(.016,.21,core)*(1.-core);
   float density=smoothstep(.035,.72,core+(.20*(erosion-.5)+.12*curl)*edge);
   float optical=2.86*shade+1.64*farShade+.52*density;
   float direct=exp(-optical);
   // One wider scattering lobe lets skylight leak into thick shoulders.
   float bounce=.32*exp(-.38*optical);
   float scatter=.035+.38*h+.59*direct+bounce;
   vec3 lit=mix(base,light,min(1.,scatter*scatter));
   // Let light wrap around low lobes and deepen the recesses between them.
   float underside=1.-smoothstep(.14,.46,h);
   float shelter=smoothstep(.09,.8,.65*shade+.35*farShade);
   float folds=clamp(.58*(core-shade)+.39*(shade-farShade)+.25*curl+.27*(erosion-.5),-.48,.48);
   lit*=1.+underside*(.09-.47*shelter)+folds*(.39+.31*underside);
   // Blue skylight in recesses, soft copper beneath the lower lobes.
   lit+=vec3(.018,.033,.063)*shelter*skyFill*(1.-rainfall*.58);
   lit+=(1.-polar)*dusk*vec3(.29,.074,.014)*underside*(.28+.72*solarSide)*(1.-shelter*.74);
   lit+=light*edge*direct*(.13+.44*forwardGlow)*(1.-rainfall*.68);
   lit+=light*underside*max(0.,core-shade)*.32;
   lit+=base*(.12+.26*h)*density;
   lit+=light*(.1+.59*forwardGlow)*direct*(1.-density*.64)*(1.-rainfall);
   float opacity=1.-exp(-density*extinction);
   sum+=trans*opacity*lit;
   trans*=1.-opacity;
   if(trans<.018)break;
  }
  // Thin haze separates high banks from nearby fragments.
  sum=mix(sum,skyColor*(1.-trans),(.07+.21*marine)*(1.-smoothstep(.09,.47,alt)));
  float weight=fade*mix(.48,.97,smoothstep(.19,.44,clouds));
  return mix(skyColor,skyColor*trans+sum,weight*(1.-.52*polar)*smoothstep(.034,.142,length(ray-skyLight)));
 }
 #endif
 vec3 borealis(vec3 ray){
  // Curtains at different heights, with drifting pleats and a luminous lower edge.
  float a=asin(clamp(ray.y,-1.,1.));
  float b=atan(ray.x,-ray.z);
  vec2 sphere=vec2(b*cos(a*.35),a);
  vec3 col=mix(vec3(.051,.091,.165),vec3(.003,.007,.031),smoothstep(.018,.4,a));
  col+=vec3(.47,.65,1.)*(stars(sphere,53.)+.32*stars(sphere,101.))*smoothstep(.026,.235,a);
  // Let the sheet drift more slowly than its local changes in brightness.
  float t=weatherTime*.068;

  float distanceMoon=length(ray-moonAxis);
  for(int j=0;j<3;j++){
   float k=float(j);
   float phase=t*(.73+.19*k)+2.14*k;
   float pleat=sin(7.4*b-phase+.65*sin(4.*b+t));
   float arc=.207+.075*k+.069*sin(3.7*b+phase)+.043*pleat+.011*sin(17.*b-1.4*t+k);
   float x=b+.25*a+.069*sin(t+b*5.8+a*3.+k)+.018*pleat;
   float waves=texture2D(grain,vec2(x*.043+t*.004,.34+.14*k+t*.002)).r;
   float beam=texture2D(grain,vec2(x*.34+t*.006,.17*k+t*.002)).g;
   float y=a-arc-.024*(waves-.5);
   float pulse=.5+.5*sin(6.*b-3.15*t+k*3.+1.3*pleat);
   float base=smoothstep(-.013,.018,y)*exp(-max(0.,y)*(9.+k*1.7));
   float glow=exp(-abs(y)*16.);
   float fold=.24+.57*waves+.41*beam;
   vec3 edge=mix(vec3(.015,.91,.42),vec3(.024,.34,.93),k*.41);
   vec3 rayTint=mix(edge,vec3(.59,.084,.87),smoothstep(.035,.19,y));
   col+=auroral*rayTint*(.71*base+.12*glow+.125*exp(-abs(y-.013)*92.))*fold*(.36+.64*pulse);
  }
  // Island Passage's asymmetric scattering, with the curtains behind the disc.
  const float phase=.42,radius=.0215;
  // Perspective magnifies the radial axis more than the tangential one.
  // Compensate in the moon's tangent plane, keeping north fixed on orbit.
  float r=distanceMoon;
  vec3 faceRay=ray;
  if(distanceMoon<.06){
   vec3 forward=-vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z);
   float alignment=dot(forward,moonAxis);
   vec3 radial=forward-alignment*moonAxis;
   faceRay+=radial*dot(ray,radial)/max(.58,alignment*(1.+alignment));
   r=length(faceRay-moonAxis);
  }
  vec3 east=normalize(cross(moonAxis,vec3(0.,1.,0.)));
  float phaseGlow=.61+.39*cos(phase);
  float haloDistance=max(radius,r);
  float litSide=dot(ray,east)*sin(phase)/haloDistance;
  col*=.52+.48*smoothstep(.02,.13,r);
  col+=phaseGlow*vec3(.62,.8,1.)*(.10*exp(-12.*haloDistance)+.23*exp(-66.*haloDistance))*(1.+.65*litSide);
  col+=vec3(.008,.015,.032)*phaseGlow*exp(-7.*r)*smoothstep(.028,.13,a);
   #ifdef VOLUME_SKY
   float aa=max(.00001,.62*fwidth(r));
   #else
   float aa=.001;
   #endif
   if(r<radius+aa){
    vec3 north=cross(east,moonAxis);
    vec2 face=vec2(dot(faceRay,east),dot(faceRay,north))/radius;
    face=mat2(.966,.259,-.259,.966)*face;
    float z=sqrt(max(0.,1.-dot(face,face)));
    vec2 mapUV=.5+vec2(atan(face.x,z)*.159155,asin(clamp(face.y,-1.,1.))*.31831);

    vec2 stepUV=vec2(.0028,0.)*sign(sin(phase));
    #ifdef VOLUME_SKY
    float lod=max(.5,log2(max(1.,aa*205./radius))+.16);
    vec3 rock=textureLod(lunarMap,mapUV,lod).rgb;
    float ridge=rock.g-textureLod(lunarMap,mapUV+stepUV,lod).g;
    #else
    vec3 rock=texture2D(lunarMap,mapUV).rgb;
    float ridge=0.;
    #endif
    float relief=clamp(.76+(dot(rock,vec3(.25,.65,.10))-.49)*1.18,.48,.94);
    float limb=.81+.19*z;
    // Side light picks out relief along the terminator. Filter it out
    // when the lunar disc is only a few pixels across.
    float lit=face.x*sin(phase)+z*cos(phase);
    float grazing=(1.-smoothstep(.0,.48,abs(lit)))*abs(sin(phase));
    relief=clamp(relief+ridge*grazing*1.7,.34,1.);
    limb*=.69+.31*smoothstep(.0,.51,lit);
    vec3 moon=mix(vec3(.69,.78,.93),vec3(1.,.975,.895),relief)*relief*limb;
    float terminator=max(.026,aa/radius);
    lit+=.048*ridge*grazing;
    vec3 earthshine=col*.82+vec3(.009,.016,.026)*relief*(.77+.23*z);
    moon=mix(earthshine,moon,smoothstep(-terminator,terminator,lit));
    col=mix(col,moon,1.-smoothstep(radius-aa,radius+aa,r));
   }
  return mix(vec3(.024,.052,.115),col,smoothstep(-.03,.13,a));
 }
 void main(){
  vec3 dir=normalize(skyDir);
  float alt=max(0.,dir.y);
  float facing=max(0.,dot(dir,lightDir));
  const float night=0.,rainfall=0.,lens=0.;
  const vec4 skyPlan=vec4(.12,.5,.37,.1);
  vec2 sky=dir.xz/(alt+.195);
  vec2 drift=vec2(.00048,.00018)*weatherTime+vec2(.083,.071)*skyPlan.z;
  vec2 uv=sky*.009+cameraPosition.xz*.000003-drift;
  mat2 spin=mat2(.8,.6,-.6,.8);
  vec2 warp=texture2D(grain,spin*uv*.64+weatherTime*vec2(.000061,-.000085)).gb-.5;
  uv+=warp*.0024;
  vec2 mid=spin*uv*2.13;
  float bank=texture2D(grain,uv).r*.58+texture2D(grain,mid).g*.42;
  float curls=texture2D(grain,spin*mid*2.12).b*.67+texture2D(grain,mid*4.72).r*.23+texture2D(grain,spin*mid*10.1).g*.10;
  // Taller, slower towers behind a wind-sheared lower deck. Sample
  // along the sun vector to shadow hollows without marching a volume.
  vec2 sunUV=normalize(lightDir.xz);
  vec2 highUV=spin*uv*.73+drift*.39+.0016*warp;
  vec2 curlUV=spin*mid*2.12;
  float tower=texture2D(grain,highUV).r;
  float billows=texture2D(grain,curlUV*2.8+.003*warp+weatherTime*vec2(-.00041,.00032)).g;
  // Resolve wispy edges gradually with focal length, including reflections.
  float lace=0.;
  if(lens>.001){
   vec2 detail=spin*curlUV*13.+warp*.023;
   lace=lens*(.68*texture2D(grain,detail).b+.32*texture2D(grain,spin*detail*3.17).r-.5);
   billows+=.55*lace;
  }
  // Project the moving shadow field back onto a low cloud deck.
  vec2 deck=cameraPosition.xz+sky*max(130.,780.-cameraPosition.y);
  float front=.5;
  float mass=bank*.58+curls*.19+tower*.16+billows*.07;
  float upSun=texture2D(grain,uv+.0016*sunUV).r*.58+
     texture2D(grain,mid+spin*sunUV*.0034).g*.42;
  float relief=clamp(.48+2.4*(bank-upSun)+.62*(billows-.5),0.,1.);
  float shadow=smoothstep(.42,.76,texture2D(grain,highUV+spin*sunUV*.003).r);
  float cotton=smoothstep(.525,.70,tower*.65+bank*.20+billows*.15);
  mass+=.075*cotton*smoothstep(.07,.32,alt);
  // Sample three heights along the sightline. Wind shear separates
  // the top of a billow from its darker, flatter base.
  float towerDepth=0.,sunDepth=0.;
  if(alt>.015&&night<.999){
   for(int j=0;j<3;j++){
    float h=float(j)*.5;
    vec2 level=uv+sky*(.00091*h)+h*vec2(.00052,-.00026)+.0017*warp;
    float lump=texture2D(grain,level).r;
    float edgeDetail=texture2D(grain,spin*level*4.34+.002*warp).g;
    float field=.54*lump+.18*edgeDetail+.28*tower-.13*(h-.34)*(h-.34)+.026*lace;
    float filled=smoothstep(.51,.66,field+.058*rainfall);
    towerDepth+=filled*(1.-towerDepth)*.68;
    sunDepth+=filled*smoothstep(.38,.73,texture2D(grain,level+sunUV*.0024).r)*.33;
   }
  }
  towerDepth*=smoothstep(.015,.17,alt);
  mass+=towerDepth*.108+(.083+.052*rainfall)*(front-.5)+.035*lace;
  // Thin, wind-combed ice cloud with broken ends and crosswind shear.
  vec2 high=spin*sky*vec2(.006,.018+.004*skyPlan.y)-drift*vec2(.24,-.46);
  high+=.0032*warp.yx+.0021*(texture2D(grain,high*.61).gr-.5);
  float veil=.61*texture2D(grain,high).g+.39*texture2D(grain,spin*high*2.07+.004*warp).r;
  float cirrus=smoothstep(.4,.85,veil*.64+.36*curls+.12*lace);
  vec2 edge=vec2(.0006,-.0011);
  float lit=texture2D(grain,uv+edge).r*.58+texture2D(grain,mid+spin*edge*2.13).g*.42;
  float contour=clamp(.53+1.85*(bank-lit)+.46*(curls-.5),0.,1.);
   float distanceSun=length(dir-lightDir);
   // Wind-sheared scattering breaks up the colour above a backlit ridge.
   float amber=exp(-6.6*length((dir-lightDir)*vec3(.84,1.28,.84)));
   // Distort the scatter with the same moving cloud field as the sky.
   float scatter=clamp(.55*bank+.31*curls+.14*billows,0.,1.);
   float aureole=exp(-(22.+18.*scatter)*distanceSun);
   float low=smoothstep(.0,.16,alt);
   vec3 horizon=mix(vec3(.53,.324,.313),vec3(.99,.468,.189),facing*facing);
   vec3 twilight=mix(horizon,vec3(.22,.213,.326),smoothstep(.04,.37,alt));
   twilight=mix(twilight,vec3(.042,.092,.214),smoothstep(.18,.69,alt));
   twilight+=vec3(1.,.40,.085)*(amber*.52+aureole*.49);
   // The antisolar side keeps a cool band below the pink afterglow.
   float eastGlow=smoothstep(.03,.15,alt)*(1.-smoothstep(.16,.35,alt))*(1.-facing);
   twilight+=vec3(.086,.019,.034)*eastGlow;
   twilight=mix(twilight,vec3(.137,.142,.242),.25*(1.-facing)*(1.-smoothstep(.036,.15,alt)));
   vec3 grade=vec3(.075,-.008,-.103)*sunsetStyle.y+vec3(.026,-.049,.086)*sunsetStyle.z;
   twilight+=grade*(.36+.64*exp(-4.2*alt));
   vec2 band=mat2(.96,.28,-.28,.96)*sky*vec2(.006,.012)+vec2(alt*.007,.017*alt)-drift*.29;
   band+=vec2(.006,.007)*warp+.0032*(texture2D(grain,spin*uv*1.79).gr-.5);
   vec2 stratus=texture2D(grain,band).rg;
   vec2 ribbons=spin*band*vec2(2.7,3.8)+.004*warp;
   float silk=mix(texture2D(grain,ribbons).b,texture2D(grain,ribbons*2.16+curlUV*.24).r,.32);
   float streak=smoothstep(.46,.74,.55*stratus.x+.21*silk+.24*curls);
   float flame=smoothstep(.39,.77,.64*veil+.36*silk+.11*lace);
   float back=exp(-4.2*alt);
   twilight=mix(twilight,mix(vec3(.88,.237,.188),vec3(1.,.563,.23),amber)+grade,(.17*flame+.14*streak)*(.36+.64*back)*sunsetStyle.w);
   float billow=.47*mass+.25*stratus.y+.19*bank+.09*silk;
   vec2 scud=texture2D(grain,band*vec2(5.6,8.9)+.004*warp).rb-.5;
   billow+=.067*scud.x+.028*scud.y+.041*(curls-.5);
   float massed=smoothstep(.494,.611,billow+.065*towerDepth-.13*aureole+sunsetStyle.x+.024*lace);
   #ifdef VOLUME_SKY
   massed*=.16;
   #endif
   float edgeLight=4.*massed*(1.-massed);
   vec3 bankShade=mix(vec3(.172,.118,.16),vec3(.071,.082,.148),low);
   vec3 underside=mix(vec3(.56,.273,.207),vec3(1.,.46,.142),facing*facing);
   float warmth=clamp(.46*contour*contour+.42*back+.23*amber+.14*scud.y,0.,1.);
   bankShade+=vec3(.024,.007,.069)*sunsetStyle.z;
   underside+=grade*.85;
   float hollow=towerDepth*sunDepth;
   vec3 bankLight=mix(bankShade,underside,clamp(warmth+.13*towerDepth-.38*hollow+.12*lace,0.,1.));
   bankLight+=vec3(.91,.37,.132)*edgeLight*(.105+.29*amber+.15*contour);
   bankLight*=.79+.47*relief-.14*shadow;
   bankLight+=towerDepth*(underside*.19*(1.-sunDepth)-bankLight*.27*sunDepth);
   bankLight+=underside*(.16+.21*amber)*edgeLight*relief;
   bankLight+=vec3(1.,.61,.24)*edgeLight*pow(facing,8.)*(.12+.26*relief)*(1.-sunDepth);
   twilight=mix(twilight,mix(bankShade,underside,.24+.39*relief),cotton*.32*sunsetStyle.w);
   twilight=mix(twilight,bankLight,massed*.66);
   float wisps=smoothstep(.29,.69,silk*.39+stratus.x*.37+veil*.24);
   twilight+=vec3(.96,.57,.21)*aureole*(.68+.32*wisps)*(1.-.77*massed);
   twilight+=vec3(.22,.093,.038)*(wisps-.46)*exp(-3.8*distanceSun)*(1.-massed);
   float radius=length((dir-lightDir)*vec3(1.,1.08,1.));
   if(facing>.86){
    vec3 east=normalize(cross(lightDir,vec3(0.,1.,0.)));
    vec2 offset=vec2(dot(dir,east),dot(dir,cross(east,lightDir)));
    vec2 rayPath=offset*(.015/max(.001,radius))+vec2(.0018,.00064)*weatherTime;
    vec2 gaps=texture2D(grain,rayPath).rg;
    float ray=.64*gaps.x+.36*texture2D(grain,rayPath*2.3).g;
    float shaft=smoothstep(.35,.82,ray)*smoothstep(.046,.13,radius)*(1.-smoothstep(.17,.45,radius));
    twilight+=vec3(1.,.63,.26)*shaft*.093*(1.-.76*massed)*smoothstep(.02,.10,alt);
   }
   float sunFace=1.-smoothstep(.0205,.0235,radius);
   twilight+=vec3(.16,.092,.033)*exp(-62.*abs(radius-.021))*(1.-massed);
   twilight=mix(twilight,vec3(1.,.96,.68),sunFace*(1.-.76*massed));
   // Enrich the sky and its reflection before the horizon haze blends in.
   float luminance=dot(twilight,vec3(.2126,.7152,.0722));
   twilight=max(vec3(0.),mix(vec3(luminance),twilight,1.10));

  vec3 winter=mix(vec3(.69,.56,.59),twilight,smoothstep(0.,.116,alt));
  winter*=mix(vec3(1.),vec3(.66,.78,1.12),smoothstep(.16,.58,alt));
  vec3 daylightSky=mix(vec3(.73,.84,.96),vec3(.055,.24,.53),smoothstep(.01,.68,alt));
  daylightSky+=vec3(1.,.94,.76)*(.61*exp(-8.*radius)+sunFace);
  winter=mix(winter,daylightSky,noon);
  if(polar>.001)winter=mix(winter,borealis(dir),polar);
  #ifdef VOLUME_SKY
  winter=throughCloud(winter,dir,alt,mix(facing,max(0.,dot(dir,moonAxis)),polar),0.);
  #endif
  // Looking down from the divide exposes rays below the foothill mesh.
  // Continue the same valley mist into that part of the sky dome.
  vec3 valleyMist=mix(vec3(.491,.552,.673),vec3(.018,.047,.109),polar);
  winter=mix(valleyMist,winter,smoothstep(-.018,.036,dir.y));
  if(storm>.001){
   vec2 windUV=dir.xz/(.32+max(0.,alt))*.029-vec2(.0022,.0005)*weatherTime;
   float roll=texture2D(grain,windUV).r*.67+texture2D(grain,windUV*2.7).g*.33;
   float ragged=texture2D(grain,windUV*5.1+roll*.015).b;
   vec3 ceiling=mix(vec3(.103,.145,.195),vec3(.42,.51,.57),roll*.78+ragged*.22);
   ceiling+=vec3(.17,.16,.136)*smoothstep(.53,.99,facing)*(.8-roll*.46);
   winter=mix(winter,mix(vec3(.509,.597,.665),ceiling,smoothstep(.01,.38+.31*outbreak,alt)),storm*(1.-.92*polar));
  }
  gl_FragColor=vec4(winter,1.);
  #include <colorspace_fragment>
 }`
}))
horizon.frustumCulled=false;horizon.renderOrder=4;scene.add(horizon)

// Three fixed mountain chains. Their silhouettes are sampled in world space,
// so a bend reveals a different flank and the foothills pass the peaks.

const mountains=new T.Group();scene.add(mountains)
function mountainRange(layer){
 const vertices=[],shades=[],indices=[],N=1280,M=22
 const radius=1100+layer*510
 // A continuous two-dimensional relief field. Varying the sample spacing and
 // the fall line across the face prevents the summit from extruding into ribs.
 const hash=(x,y)=>{
  let h=Math.imul(x,1597334677)^Math.imul(y,3812015801)
  h=Math.imul(h^(h>>>16),2246822507)
  return ((h^(h>>>13))>>>0)/2147483648-1
 }
 function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y)
  let u=x-i,v=y-j
  u=u*u*(3-2*u);v=v*v*(3-2*v)
  return (1-v)*((1-u)*hash(i,j)+u*hash(i+1,j))+v*((1-u)*hash(i,j+1)+u*hash(i+1,j+1))
 }
 function ridges(x,y){
  let value=0,weight=.55
  for(let octave=0;octave<6;octave++){
   value+=weight*(.37-Math.abs(noise(x,y)))
   const prev=x
   x=1.66*x-1.23*y+4.73;y=1.23*prev+1.66*y+11.61
   weight*=.51
  }
  return value
 }
 for(let i=0;i<=N;i++){
  const angle=-3.55+7.1*(i+.22*hash(i,layer))/N
  for(let j=0;j<=M;j++){
   let f=j/M
   const depth=1-f
   const q=angle+layer*1.53
   const a=angle+.032*depth*noise(6*q,2*depth+3)
   const t=q+.075*depth*noise(5*q,depth+11)
   const h=depth*3.6
   // Broad hanging valleys, with a different crest line for each watershed.
   const fold=ridges(11*t+noise(6*t,1.3+h*.42)*.58,h*.72+layer*4.51)
   const basin=.5+.5*noise(4.4*t,layer+2.1)
   const valley=Math.exp(-((a-.083)**2)/.025)
   let peak=0
   const cell=Math.floor(t*3.64)
   for(let k=cell-1;k<=cell+1;k++){
    const delta=t+.025*noise(17*t,5+h*.3)+.007*noise(63*t,h)-(k+.47+.26*hash(k,22))/3.64
    const span=.31+.07*hash(k,44)+.055*Math.sign(delta)*hash(k,51)
    peak=Math.max(peak,(1+.31*hash(k,73))*Math.max(0,1-(Math.sqrt(delta*delta+.00038)-.019)/span)**1.36)
   }
   const relief=layer===0?.028*peak+.024*fold:peak*(.058+.021*layer)+(.052+.032*peak)*fold
   const height=(.022+.023*layer+.052*basin+relief)*(1-.72*valley)
   const radiusHere=radius*(.64+.36*f+.018*noise(t*13,h))
   const y=radius*(height*f**1.56-.045*depth)
   vertices.push(radiusHere*sin(a),y,-300-radiusHere*cos(a))
   const snowLine=.119+.018*noise(31*t,h*2)+.011*noise(84*t,h*7)
   const snow=layer===0?0:T.MathUtils.smoothstep(y/radius,snowLine-.037,snowLine+.03)
   const rock=new T.Color(layer===0?0x626584:0x8383a4)
   rock.lerp(new T.Color(0xe9dae0),snow)
   rock.lerp(new T.Color(0xebb9ad),.065+.38*depth**1.6+.12*layer)
   shades.push(rock.r,rock.g,rock.b)
   const u=i*(M+1)+j
   if(i&&j){
    if(hash(i,j)>0)indices.push(u-M-2,u-1,u,u-M-2,u,u-M-1)
    else indices.push(u-M-2,u-1,u-M-1,u-M-1,u-1,u)
   }
  }
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geom.setAttribute('color',new T.Float32BufferAttribute(shades,3))
 geom.setIndex(indices);geom.computeVertexNormals()
 const terrainMat=new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide})
 terrainMat.onBeforeCompile=program=>{
  program.uniforms.storm=storm;program.uniforms.mineral={value:weatherNoise};program.uniforms.polar=polar;program.uniforms.noon=noon;program.uniforms.ridgeSun={value:daylight}
  const vary='varying vec3 crest; varying vec3 slope;\n'
  program.vertexShader=vary+program.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncrest=position;slope=normal;')
  program.fragmentShader=vary+'uniform float storm,polar,noon;uniform vec3 ridgeSun;uniform sampler2D mineral;\n'+program.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 n=normalize(slope);
   if(n.y<0.)n=-n;
   // Strata run diagonally through the face. Deep flutes follow the fall line.
   vec2 radial=normalize(crest.xz+vec2(0.,300.));
   vec2 tangent=vec2(-radial.y,radial.x);
   float along=atan(radial.x,-radial.y)*1800.;
   vec2 rock=vec2(along,crest.y);
   vec3 warp=texture2D(mineral,rock*vec2(.000048,.000035)).rgb-.5;
   float flute=along+crest.y*(warp.r*.55+.08)+warp.g*34.;
   vec3 ridge=texture2D(mineral,vec2(flute,crest.y)*vec2(.000144,.000043)).rgb;
   vec3 fracture=texture2D(mineral,vec2(flute*.00037,(crest.y+along*.31)*.00055)+ridge.rg*.004).rgb;
   vec2 detail=texture2D(mineral,rock*.00144).rg;
   float peak=smoothstep(55.,206.,crest.y);
   float aspect=dot(n.xz,tangent);
   float planes=-aspect*.67+.73*(ridge.g-.5)+.62*warp.b+.19*(fracture.r-.5);
   float face=smoothstep(-.26,.26,planes+.58*dot(n,ridgeSun)*noon);
   float deposit=n.y*.49+.4*ridge.r+.14*fracture.g+.12*detail.g+.17*warp.r;
   float ice=smoothstep(.51,.64,deposit+.07*face);
   vec3 granite=mix(vec3(.128,.138,.221),vec3(.477,.286,.239),face);
   vec3 snowCap=mix(vec3(.364,.423,.657),mix(vec3(1.16,.799,.618),vec3(1.,.98,.94),noon),face);
   vec3 alpine=mix(granite,snowCap,ice);
   alpine*=.86+.16*fracture.b+.12*detail.r;
   diffuseColor.rgb=mix(diffuseColor.rgb,alpine,peak*.76);
   // Low valley air is blue in shade. Keep the warm light on the summits.
   float haze=1.-smoothstep(0.,149.,crest.y+warp.r*26.);
   vec3 valley=mix(vec3(.40,.47,.61),vec3(.56,.55,.62),smoothstep(.18,.91,face));
   diffuseColor.rgb=mix(diffuseColor.rgb,valley,.72*haze);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.054,.135,.29)+vec3(.003,.012,.025)*haze,polar);
   diffuseColor.rgb=mix(mix(vec3(.491,.552,.673),vec3(.018,.047,.109),polar),diffuseColor.rgb,smoothstep(-3.,58.,crest.y));
   diffuseColor.rgb+=vec3(.055,.034,.018)*smoothstep(.70,.97,ice)*peak*(1.-polar);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.509,.597,.665),storm*.97);
  `)
 }
 // A translucent rim of spindrift spans both sides of the actual
 // silhouette. Depth testing keeps the plume behind nearer ridges.
 const fringe=new T.BufferGeometry(),edge=[],tri=[]
 for(let i=0;i<=N;i++){
  const k=3*(i*(M+1)+M)
  edge.push(vertices[k],vertices[k+1],vertices[k+2],vertices[k],vertices[k+1],vertices[k+2])
  const j=i*2
  if(i)tri.push(j-2,j-1,j,j,j-1,j+1)
 }
 fringe.setAttribute('position',new T.Float32BufferAttribute(edge,3))
 const sides=new Float32Array((N+1)*2)
 for(let i=0;i<sides.length;i++)sides[i]=i%2?1:-1
 fringe.setAttribute('sideOfPeak',new T.BufferAttribute(sides,1))
 fringe.setIndex(tri)
 const plume=new T.Mesh(fringe,new T.ShaderMaterial({
  uniforms:{polar,storm,noon,clock:skyClock,grain:{value:weatherNoise}},
  transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
  vertexShader:`
   attribute float sideOfPeak;
   varying float edgeHeight;
   varying vec3 ridgePoint;
   void main(){
    vec4 v=modelViewMatrix*vec4(position,1.);
    ridgePoint=position;
    edgeHeight=sideOfPeak;
    v.y+=sideOfPeak*.026*length(v.xyz);
    gl_Position=projectionMatrix*vec4(.905*v.xyz,1.);
   }`,
  fragmentShader:`
   varying float edgeHeight;
   varying vec3 ridgePoint;
   uniform sampler2D grain;uniform float clock,polar,storm,noon;
   void main(){
    vec2 p=ridgePoint.xz*.000094-vec2(.00063,.00008)*clock;
    float w=texture2D(grain,p).g;
    float dust=texture2D(grain,p*3.6+edgeHeight*.009).b;
    float rise=edgeHeight-.23*(w-.4)-.095*(dust-.5);
    float haze=exp(-rise*rise*(5.+5.*dust));
    vec3 tint=mix(mix(vec3(.98,.823,.785),vec3(.78,.857,.947),noon),vec3(.262,.354,.515),polar);
    gl_FragColor=vec4(tint,haze*(.44+.28*w+.12*dust)*(1.-storm));
   }`
 }))
 plume.renderOrder=-4-layer;plume.frustumCulled=false;mountains.add(plume)
 // Cull angular sectors on the phone instead of submitting the entire valley.
 for(let first=0;first<N;first+=80){
  const part=new T.BufferGeometry()
  for(let [name,attr] of Object.entries(geom.attributes))part.setAttribute(name,attr)
  const subset=indices.slice(first*M*6,(first+80)*M*6)
  part.setIndex(subset)
  const box=new T.Box3(),point=new T.Vector3()
  for(let i=first*(M+1);i<(first+81)*(M+1);i++)box.expandByPoint(point.fromArray(vertices,i*3))
  part.boundingSphere=box.getBoundingSphere(new T.Sphere())
  mountains.add(new T.Mesh(part,terrainMat))
 }
}
for(let i=0;i<3;i++)mountainRange(i)
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,12,8),cone=new T.ConeGeometry(.5,1,8),mats={}
// A shallow, wind-softened overhang for snow resting on solid props.
// Flat contact underside, rolled rim, broken crest. Reuse indexed variants.
const powderCaps=Array.from({length:8},(_,variant)=>{
 const g=new T.SphereGeometry(.5,16,10),p=g.attributes.position
 const round=n=>Math.sign(n)*Math.pow(abs(n)*2,.62)*.5
 for(let i=0;i<p.count;i++){
  const x=round(p.getX(i)),z=round(p.getZ(i)),y=p.getY(i)
  const wave=.062*sin(10*z+variant*4)+.034*cos(13*x+7*z+variant)
  p.setXYZ(i,x*(1+wave)+.067*y,y<0?.51*y:y*(.96+wave*2-.29*x)+wave*.32,z*(1+wave*.68))
 }
 g.computeVertexNormals()
 // The sphere's UV seam duplicates the first meridian and both poles.
 const n=g.attributes.normal
 for(let row=0;row<=10;row++){
  const a=row*17,v=new T.Vector3().fromBufferAttribute(n,a)
  v.add(new T.Vector3().fromBufferAttribute(n,a+16)).normalize()
  for(let j=0;j<=16;j++){
   if(row===0||row===10)n.setXYZ(a+j,0,row?-1:1,0)
   else if(j===0||j===16)n.setXYZ(a+j,v.x,v.y,v.z)
  }
 }
 return g
})
function snowLip(seed){return powderCaps[Math.floor(abs(seed)*13)%8]}
function group(parent,x=0,y=0,z=0){let o=new T.Group();parent.add(o);o.position.set(x,y,z);return o}
function part(p,color,x,y,z,w,h,d,geo=cube){
 let o=new T.Mesh(geo,mats[color]??=new T.MeshLambertMaterial({color,flatShading:false}))
 o.scale.set(w,h,d);o.position.set(x,y,z);p.add(o);return o
}
const bend=s=>9*sin(s*.037)-4*sin(s*.079)+10*sin(s*.017)
// The original trail stays on the pass and in the gorge. Each fork
// exposes two lanes in the same terrain mesh, joined at both ends.
const junctions=routeID!=='mail'?[]:[
 {start:198,end:289,width:-16,left:'Lake Ice',right:'North Pass',chosen:0},
 {start:403,end:481,width:14,left:'Icefall Gorge',right:'High Ridge',chosen:0}
]
function junction(d){if(!junctions.length)return null;return d>=198&&d<=289?junctions[0]:d>=403&&d<=481?junctions[1]:null}
function splitAt(d){
 const f=junction(d)
 return f?f.width*Math.pow(Math.max(0,sin(PI*(d-f.start)/(f.end-f.start))),1.26):0
}
function path(d){
 if(freeRoam)return 0
 const q=Math.min(600,d)
 if(ridgeRun)return 8.9*sin(q*.053)-3.22*sin(q*.098)+6*sin(q*.023)
 if(lakeRun)return 11*sin(q*.031)-3.1*sin(q*.068)+2.6*sin(q*.047)
 return bend(q)-.25*splitAt(d)
}
function lakeCover(d){
 if(!lakeRun)return 0
 const ramp=T.MathUtils.smoothstep
 return (1-ramp(d,246,260)*(1-ramp(d,278,294)))*ramp(d,-14,14)*(1-ramp(d,546,584))*(1-.95*ramp(d,344,368)*(1-ramp(d,395,416)))
}
function altRise(d){
 if(d<198||d>481)return 0
 const smooth=T.MathUtils.smoothstep
 if(d<=289)return (5.75*smooth(d,242,278)-elevation(d))*smooth(d,213,224)*(1-smooth(d,269,281))
 return d>=403?4.15*smooth(d,417,443)*(1-smooth(d,443,470)):0
}
function laneAt(X,d){
 const f=junction(d)
 if(!f)return 0
 const gap=splitAt(d)
 return abs(gap)>6.9&&f.chosen?Number(Math.sign(gap)===f.chosen):Number(abs(X-path(d)-gap)<abs(X-path(d)))
}
function courseX(d,lane){return path(d)+(lane?splitAt(d):0)}
function driveX(d){const f=junction(d);return courseX(d,f&&f.chosen===Math.sign(f.width))}
function driveY(d){const f=junction(d);return elevation(d)+(f&&f.chosen===Math.sign(f.width)?altRise(d):0)}
function iceAt(d,lane){
 if(freeRoam)return 0
 if(lakeRun)return lakeCover(d)
 const smooth=T.MathUtils.smoothstep
 return lane&&d<290?smooth(d,214,222)*(1-smooth(d,247,254)):1-smooth(abs(d-316),2.9,5.1)
}
const floor=part(scene,0xd5e3ff,0,-22,-300,400,.2,1000)
floor.visible=false;floor.material=new T.MeshBasicMaterial({color:0xd4dfef})

function texture(size,paint){
 const el=document.createElement('canvas');el.width=el.height=size
 paint(el.getContext('2d'),size)
 const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;return map
}
const soft=texture(128,(c,n)=>{
 let g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#fff');g.addColorStop(.48,'#ffffffaa');g.addColorStop(1,'#ffffff00')
 c.fillStyle=g;c.fillRect(0,0,n,n)
})
const shadowPlane=new T.PlaneGeometry().rotateX(-PI/2)
function shadow(parent,w,d,opacity){
 let o=new T.Mesh(shadowPlane,new T.MeshBasicMaterial({color:0x344b78,map:soft,transparent:true,opacity,depthWrite:false}))
 o.position.set(.12,.026,.15);o.scale.set(w,1,d);parent.add(o);return o
}
const snowpack=texture(1024,(ctx,n)=>{
 const ice=ctx.createLinearGradient(0,0,n,0)
 for(let [u,col] of [[0,'#e3ecff'],[.16,'#f5f2fb'],[.24,'#cfdbef'],[.4,'#e0e6f1'],[.6,'#e5e9f0'],[.74,'#d0dbee'],[.85,'#f9f0f1'],[1,'#dfe9ff']])ice.addColorStop(u,col)
 ctx.fillStyle=ice;ctx.fillRect(0,0,n,n)
 // Fine wind crust and flecks of reflected light.
 for(let j=0;j<900;j++){
 const X=rand()*n,Y=rand()*n
 ctx.fillStyle=rand()<.5?'#728db114':'#fffbeb31'
 ctx.beginPath();ctx.ellipse(X,Y,rand()*24+1,rand()*4+1,rand()*.6,0,7);ctx.fill()
 }
 for(let i=0;i<65000;i++){
 let x=rand()*n,y=rand()*n
 ctx.fillStyle=rand()<.5?'#7995c019':'#ffffff48'
 ctx.fillRect(x,y,rand()*4,rand()*8)
 }
 for(let i=0;i<800;i++){
 let x=n*rand(),y=n*rand()
 ctx.fillStyle='#849fbb18';ctx.fillRect(x,y,rand()*1.5,rand()*100)
 }
 for(let a of [-1,1]){
 for(let j=0;j<4;j++){
 let x=n/2+a*(49+j*2.3)
 ctx.fillStyle=['#7188ab55','#ffffff88','#7992b650','#ffffff88'][j]
 ctx.fillRect(x,0,2.5,n)
 }
 for(let j=0;j<80;j++){
 const y=j*n/80,x=n/2+a*(245+22*sin(y*.024)+rand()*61)
 ctx.fillStyle='#b4c1e644'
 ctx.beginPath();ctx.ellipse(x,y,2+rand()*9,2+rand()*16,0,0,7);ctx.fill()
 ctx.fillStyle='#fff7ed99';ctx.fillRect(x+2,y-3,rand()*6,rand()*4)
 }
 for(let j=0;j<17;j++){
 const y=j*n/17,x=n/2+a*(104+sin(j*.85)*8+(j%2)*17)
 for(let [dx,dy,r] of [[0,0,4],[-4,-4,1.6],[-1,-6,1.8],[2,-6,1.8],[5,-4,1.7]]){
 ctx.fillStyle='#7082ab39';ctx.beginPath();ctx.arc(x+dx,y+dy,r,0,7);ctx.fill()
 ctx.fillStyle='#ffffff77';ctx.fillRect(x+dx-r,y+dy+r,r*2,1.4)
 }
 }
 for(let i=0;i<75;i++){
 let x=n/2+a*(325+rand()*95)
 ctx.fillStyle='#8da0c81c';ctx.beginPath();ctx.ellipse(x,rand()*n,rand()*42,rand()*65,0,0,7);ctx.fill()
 }
 }
})
snowpack.wrapT=T.RepeatWrapping;snowpack.anisotropy=4

// Tileable material atlas: wind crust, compressed snow and fractured slate.
// Bake fine relief once. The mip chain filters out subpixel marks on the run.
const terrainDetail=(()=>{
 const n=512,bytes=new Uint8Array(n*n*4)
 function noise(x,y,w,h){
  x*=w;y*=h
  const a=Math.floor(x),b=Math.floor(y)
  let u=x-a,v=y-b
  u*=u*(3-2*u);v*=v*(3-2*v)
  const sample=(i,j)=>skyPixels[4*((i&(w-1))+256*(j&(h-1)))+2]/255-.5
  return (1-v)*((1-u)*sample(a,b)+u*sample(a+1,b))+v*((1-u)*sample(a,b+1)+u*sample(a+1,b+1))
 }
 for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k+=4){
  const x=i/n,y=j/n,broad=noise(x,y,4,4),chips=noise(x,y,32,32),fine=noise(x,y,128,128)
  const warp=y+.091*broad+.018*noise(x,y,16,8)+.004*chips
  const flutes=noise(x,warp,8,32)+.51*noise(x,warp,16,64)
  const crust=sin(7*flutes)*Math.max(0,.63+broad)+.35*fine
  const wear=noise(x,y,128,8)+.53*chips+.47*fine
  const split=abs(noise(x+.017*chips,y,8,4))
  const seam=abs(noise(x,warp,4,16)+.045*fine)
  const slab=noise(x,warp,8,16)+.43*chips+.39*fine
  const crack=Math.max(0,1-Math.min(split*24,seam*15))
  bytes[k]=T.MathUtils.clamp(127+103*crust,0,255)
  bytes[k+1]=T.MathUtils.clamp(127+151*wear,0,255)
  bytes[k+2]=T.MathUtils.clamp(146+133*slab-110*crack,0,255)
  bytes[k+3]=255
 }
 const tex=new T.DataTexture(bytes,n,n)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
 tex.generateMipmaps=tex.needsUpdate=true
 tex.anisotropy=2
 return tex
})()

// One surface spans the compacted centre, disturbed shoulders and deep drifts.
// Concentrate vertices at the old runner grooves and the powder transition.
const pondX=path(187)-14
const pondDistance=(x,d)=>Math.hypot((x-pondX)/10,(d-187)/15)
function clearTrees(x,d){
 if(freeRoam)return true
 const delta=x-path(d)
 if(lakeRun&&lakeCover(d)>.03&&abs(delta)<46+6*sin(d*.13))return true
 if(ridgeRun&&abs(delta)<39&&alpineFace(d,Math.sign(delta))<-.21)return true
 if(ridgeRun&&abs(delta)<19&&alpineFace(d,Math.sign(delta))>.48)return true
 if(routeID==='mail'&&creek(d,delta)>.05)return true
 if(junction(d)&&abs(delta-splitAt(d))<5.9)return true
 if(abs(d-316-.18*delta)<7&&abs(delta)<32 || abs(d-350)<5&&delta>0&&delta<11)return true
 // Keep the downhill sightlines open and the steepest ledges bare.
 if(delta<0&&d>78&&d<136&&delta>-29 ||
    delta<0&&d>205&&d<282&&delta>-37 ||
    delta>0&&d>513&&d<572&&delta<42 ||
    d>420&&d<470&&abs(delta)<12+2*sin(d*.34))return true
 return pondDistance(x,d)<1.16||Math.abs(d-390)<8&&Math.abs(x-path(390)-12)<10||Math.abs(d-493)<3||abs(d-68)<6&&x>path(d)&&x<path(d)+12
}
// Distance, crest and vertical rise in metres. Leave the ice, stops,
// airstrip and bridge level. Each transition has zero slope at both ends.
const hills=lakeRun?[[250,269,289,1.85],[347,374,402,1.61],[548,572,597,1.33]]:
 ridgeRun?[[1,47,93,8.31],[93,126,162,4.86],[204,255,313,11.35],[313,334,359,2.9],
 [407,449,484,6.28],[503,546,596,9.48]]:
 [[5,63,133,6.45],[133,146,161,.79],
 [204,220,237,1.29],[237,276,316,5.78],[316,333,358,1.99],
 [404,428,451,2.71],[451,466,485,1.13],[503,552,596,6.53]]
function elevation(d){
 if(freeRoam)return 0
 for(const [start,peak,end,rise] of hills){
  if(d<start)break
  if(d<end){
   const t=d<peak?(d-start)/(peak-start):(end-d)/(end-peak)
   return rise*.5*(1-Math.cos(Math.PI*t))
  }
 }
 return 0
}
function gradeAt(d,span=1){
 return (driveY(d+span)-driveY(d-span))/(2*span)
}
function surfaceHeight(X,d){return elevation(d)+snowHeight(X,d)}
function alignToSlope(obj,d,yaw){
 if(freeRoam){
  const X=obj.position.x,dx=sin(yaw)*.6,dz=cos(yaw)*.6
  const pitch=surfaceHeight(X+dx,d+dz)-surfaceHeight(X-dx,d-dz)
  const bank=surfaceHeight(X+dz,d-dx)-surfaceHeight(X-dz,d+dx)
  obj.rotation.set(Math.atan(pitch/1.2),-yaw,Math.atan(bank/1.2),'YXZ')
  return
 }
 const slope=gradeAt(d)
 obj.rotation.set(Math.atan(slope*cos(yaw)),-yaw,-Math.atan(slope*sin(yaw)),'YXZ')
}
// Relief is baked once, outside the dogs' corridor. Let distant ground
// follow world coordinates so it doesn't echo every turn of the track.
// Signed profiles: the two faces separate at the saddle, then swap
// at the switchback. Tree placement follows the same exposures.
function reach(d,a,b,c,e){
 const ramp=T.MathUtils.smoothstep
 return ramp(d,a,b)*(1-ramp(d,c,e))
}
function alpineFace(d,side){
 return side*(reach(d,-9,15,68,90)-reach(d,92,108,141,166)
  +reach(d,196,215,257,282)-reach(d,291,309,330,356)
  -reach(d,399,417,465,487)+reach(d,502,523,562,591))
  -reach(d,257,282,291,309)
}
// Low braided creek in the spruce valley, away from both forks.
function creek(d,x){
 const u=x+10.7+2.4*sin(d*.115)+.7*sin(.27*d)
 return reach(d,18,35,124,148)*(1-T.MathUtils.smoothstep(abs(u),1.35+.55*cos(.29*d),3.16))
}
function glacierBank(d,side){
 return side>0?reach(d,61,86,119,143)+reach(d,221,237,246,264)*.46+reach(d,408,435,457,488):
  reach(d,101,121,146,167)*.55+reach(d,188,209,233,250)+reach(d,427,445,473,492)*.72
}
function relief(d,r,side){
 if(r<=4.78)return 0
 const edge=T.MathUtils.smoothstep
 const X0=path(d)+side*r
 const rib=sin(.46*d+.23*X0)+.48*cos(.94*d-.62*X0)+.19*sin(1.96*d+.93*r)
 if(lakeRun){
  const shelf=glacierBank(d,side)
  const u=r-9.8-1.6*cos(d*.19+side)-.84*rib
  const lip=edge(u,-1.4,.4)+.47*edge(u,1.6,3.1)+.36*edge(u,4,8)
  const serac=shelf*lip*(2.62+.82*rib+.86*sin(.23*d+side))*(1-edge(r,18,30))
  const shore=edge(r,30+6*cos(.094*d+side),55)*(1-edge(r,72,138))
  return serac+shore*(6+3.5*sin(.083*d+.11*X0)+rib)
 }
 if(ridgeRun){
  const face=alpineFace(d,side)
  const u=r-7.5-.64*rib-1.16*sin(.23*d)
  const crags=(edge(u,-1,1.52)*5.3+edge(u,2.4,4.1)*4.6+edge(u,5.4,9)*3.7)
  const cliff=crags*(.88+.14*rib+.17*cos(.19*d))*(1-edge(r,16,31))
  const ravine=edge(r,4.8,14+rib)*(15+1.67*rib)*(1-edge(r,34,76))
  const peaks=edge(r,24,54)*(1-edge(r,60,132))*(10+6*sin(.085*d+.12*X0)+2*rib)
  return peaks+Math.max(0,face)*cliff+Math.min(0,face)*ravine
 }
 const ease=T.MathUtils.smoothstep
 const band=(a,b,c,e)=>ease(d,a,b)*(1-ease(d,c,e))
 const X=path(d)+side*r
 const folds=sin(.21*d+.16*X)+.53*sin(.37*d-.29*X)+.22*cos(.73*d+.56*X)
 const foothills=ease(r,16,56)*(1-ease(r,80,155))
 let y=foothills*(6+3.6*sin(d*.053+X*.11)+2.8*cos(.087*d-X*.074)+folds-elevation(d))
 const left=side<0
 const shelf=band(69,91,113,149)+band(198,228,258,286)
 const ridge=band(502,527,554,588)
 const valley=left?shelf:ridge
 const high=left?ridge:shelf
 y-=valley*(ease(r,5.2,18+folds*2)*(9+folds)+ease(r,15,31)*3)*(1-ease(r,29,58))
 y+=high*ease(r,5.4,14+folds)*(7+folds*1.55)*(1-ease(r,19,38))
 // Opening moraine, then two staggered walls with a notch for light.
 const cut=left?band(8,24,40,62)*.58+band(398,418,438,460)+band(451,464,470,483)*.66:
  band(34,48,52,62)*.52+band(410,433,456,480)
 if(cut>0){
  const u=r-6.35-.72*folds-.62*sin(.33*d+side)
  const ledge=ease(u,-.9,1.7)*3.9+ease(u,2.1,5.1)*4.4+ease(u,5,11)*2.1
  y+=cut*ease(r,4.78,6.2)*ledge*(.88+.17*folds+.091*cos(d*.79+side*r))*(1-ease(r,18,35))
 }
 return y*(1-creek(d,side*r))-.7*creek(d,side*r)
}
// World samples depend only on integer coordinates. Chunks duplicate their
// edge vertices and sample one cell beyond the border for identical normals.
const spanMetres=56,landTiles=new Map()
function terrainRandom(i,j,salt=0){
 let h=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(salt,982451653)
 h=Math.imul(h^(h>>>13),1274126177)
 return ((h^(h>>>16))>>>0)/4294967296
}
function landNoise(X,D,period,salt){
 const x=X/period,d=D/period,i=Math.floor(x),j=Math.floor(d)
 const a=x-i,b=d-j,u=a*a*(3-2*a),w=b*b*(3-2*b)
 return (1-w)*((1-u)*terrainRandom(i,j,salt)+u*terrainRandom(i+1,j,salt))+
  w*((1-u)*terrainRandom(i,j+1,salt)+u*terrainRandom(i+1,j+1,salt))
}
// Basin coordinates are stable across streamed tiles. The shore transition
// is measured in metres so even the broadest lakes have crisp ice edges.
function basinMargin(X,D){
 const i=Math.floor((X+234)/512),j=Math.floor((D+58)/512)
 const home=!i&&!j
 const tarn=!home&&terrainRandom(i,j,52)<.23
 const cx=22+512*i+(home?0:(terrainRandom(i,j,33)-.5)*44)
 const cd=198+512*j+(home?48:(terrainRandom(i,j,35)-.5)*44)
 const w=home?115:tarn?54:62+terrainRandom(i,j,28)*77,h=home?120:tarn?102:80+terrainRandom(i,j,29)*75
 const px=X-cx,pd=D-cd
 if(abs(px)>224||abs(pd)>224)return 3
 const flip=home||terrainRandom(i,j,41)>.5?1:-1
 const u=px*flip/w,v=pd/h
 const oval=(x,z,a,b)=>(Math.sqrt(x*x/(a*a)+z*z/(b*b))-1)*Math.min(w*a,h*b)
 // A broad central sheet with two asymmetric arms and sheltered bays.
 let edge=Math.min(oval(u,v,1,1),oval(u-.87,v-.34,.38,.33),oval(u+.91,v+.28,.36,.26))
 const shore=8*(landNoise(X,D,26,13)-.5)+3*(landNoise(X,D,10,15)-.5)
 edge+=shore
 if(w>87&&h>99){
  const island=home?
   Math.min(oval(u-.145,v+.346,.132,.128),oval(u+.683,v-.39,.129,.159)):
   Math.min(oval(u-.51,v+.18,.16,.131),oval(u+.52,v-.47,.129,.159))
  edge=Math.max(edge,-island+.61*shore)
 }
 return Math.min(3,1+edge/36)
}
// Each lake valley shares a drainage with its northern neighbour.
// Keep the channel width, canyon profile and ice physics in one place.
function drainage(X,D){
 const i=Math.floor((X+234)/512),j=Math.floor((D-198)/512)
 const t=D-198-512*j
 if(t<10||t>502||abs(X-i*512)>167||(!i&&j===-1))return null
 const home=!i&&!j
 const phase=home?0:terrainRandom(i,j,217)*6.283
 const bend=t-160,axis=i*512+sin(bend*.044+phase)*12+sin(bend*.082+phase*.61)*3.9
 const width=14.5+3.1*cos(bend*.051+phase)+1.6*sin(.116*t)+5*(1-T.MathUtils.smoothstep(t,132,210))
 const offset=X-axis
 const edge=abs(offset)-width
 const ramp=T.MathUtils.smoothstep
 const gorge=ramp(t,161,211)*(1-ramp(t,304,367))
 const delta=Math.max(edge,36-t,t-476)
 const water=3+(delta/36-2)*ramp(t,10,39)*(1-ramp(t,473,502))
 return {axis,width,offset,edge,gorge,t,water}
}
// The post yards are world coordinates shared by the landscape, collision
// geometry, route chart and the people who live here. Positive D is north.
const homeD=-96
const settlements=[
 {name:'Pinewood',X:0,D:0,person:'Vera',trade:'Postmistress',color:0x933c28},
 {name:'Gull Isle',X:307.2,D:980.4,person:'Anya',trade:'Island nurse',color:0x28716c},
 {name:'Birch Bay',X:-768,D:998.4,person:'Lev',trade:'Boatbuilder',color:0x416783},
 {name:'Springs',X:1382.4,D:1290,person:'Galina',trade:'Glassworker',color:0xb26724},
 {name:'Bell Hill',X:0,D:2040,person:'Misha',trade:'Bell keeper',color:0x68466b}
]
// Local building coordinates also shape the wind-packed aprons in the
// height field. Keep the doorway and the sled's line of travel clear.
function cabinSite(u,d,yaw,k,a,id){
 return {u,d,yaw,a,c:cos(yaw),s:sin(yaw),w:k ? .83+.125*cos(id+4*k) : 1.16,l:k ? .91 : 1.06}
}
const villageSites=[
   [[-73,16],[78,19],[124,22],[-113,19],[95,29],[-60,31]],
   [[22,17],[112,21],[-123,17],[-53,20],[37,28],[145,29]],
   [[-14,16],[-84,23],[-133,18],[-43,25],[178,28],[5,31]],
   [[-18,15],[54,19],[103,16],[174,19],[4,30],[75,32]],
   [[-69,15],[6,20],[79,19],[-104,22],[-46,29],[44,31]]
  ].map((row,id)=>row.map(([deg,r],k)=>{
 const a=deg*PI/180
 return cabinSite(r*sin(a),r*cos(a),-a+.095*sin(k*5+id),k,a,id)
}))
const fireweedSite=cabinSite(5.58,8.28,-.31,0,0,0)
const homeSites=[fireweedSite]
function settledSnow(X,D){
 const smooth=T.MathUtils.smoothstep
 let depth=0,sites,dx=X,dd=D-homeD
 if(abs(dx)<20&&abs(dd)<24){
  sites=homeSites
  // Scalloped ribbons of windblown powder taper away from the gate.
  const z=-dd,r=abs(X),bend=sin(.79*X+.46*z)+.43*sin(1.52*z-.43*X)
  const bank=z-8.62+.31*(r-2.48)+.36*bend
  const side=r-6.36-.85*bend-.2*(z-9)
  const ridge=(1-smooth(abs(bank),0,bank>0?3.6:1.64))*smooth(r,2.15,5.1)
  const curl=(1-smooth(abs(side),0,3.15))*smooth(z,6,11)*(1-smooth(z,13,19))
  depth=(.32+.094*sin(X*1.36)+.067*bend)*Math.hypot(ridge*.78,curl*.92)*(1-smooth(r,10,15))
 }else{
  for(let i=0;i<settlements.length;i++){
   dx=X-settlements[i].X;dd=D-settlements[i].D
   if(abs(dx)<40&&abs(dd)<40){sites=villageSites[i];break}
  }
 }
 if(sites)for(const h of sites){
  const x=dx-h.u,d=dd-h.d
  if(abs(x)>8||abs(d)>8)continue
  const u=abs(x*h.c+d*h.s)-2.91*h.w,z=x*h.s-d*h.c
  const v=abs(z)-2.4*h.l
  const edge=Math.max(u,v)+.18*sin(1.71*x+.74*d)+.1*cos(2.4*d)
  const shoulder=smooth(edge,-1.33,.18)*(1-smooth(edge,.18,2.14+.38*cos(x+d)))
  const entry=1-smooth(z,.76,2.2)*(1-smooth(u,-1.44,-.2))
  depth=Math.max(depth,shoulder*entry*(.32+.08*sin(x+.9*d)+.064*cos(1.6*d-.43*x)))
 }
 return depth
}
// Curves are sampled once, in metres. The same segments drive the clearings,
// route markers, postal chart and steering hints. No steering is applied here.
const winterWays=[],wayGrid=new Map()
const wayKey=(x,d)=>Math.floor(x/96)+65536*Math.floor(d/96)
for(const [i,A] of settlements.entries())for(let j=i+1;j<settlements.length;j++){
 const B=settlements[j],dx=B.X-A.X,dd=B.D-A.D,length=Math.hypot(dx,dd)
 const count=Math.ceil(length/24),points=[],segments=[]
 let metres=0
 for(let k=0;k<=count;k++){
  const t=k/count,r=length*t,phase=4*i+j
  const bend=T.MathUtils.smoothstep(Math.min(r,length-r),65,320)*
    (39*sin(.007*r+phase)+14*sin(.015*r+phase*2)+6*sin(.023*r-phase))
  const X=A.X+t*dx+bend*dd/length,D=A.D+t*dd-bend*dx/length
  if(k){
   const a=points[k-1],u=X-a.X,v=D-a.D,l=Math.hypot(u,v)
   const seg={X:a.X,D:a.D,u:u/l,v:v/l,l,start:metres}
   segments.push(seg);metres+=l
   for(let m=Math.floor((Math.min(X,a.X)-56)/96);m<=Math.floor((Math.max(X,a.X)+56)/96);m++)
    for(let n=Math.floor((Math.min(D,a.D)-56)/96);n<=Math.floor((Math.max(D,a.D)+56)/96);n++){
     const index=m+n*65536
     if(!wayGrid.has(index))wayGrid.set(index,[])
     wayGrid.get(index).push(seg)
    }
  }
  points.push({X,D,metres})
 }
 winterWays.push({i,j,points,segments,metres})
}
function wayDistance(X,D,trace,k){
 const nearby=wayGrid.get(wayKey(X,D))
 if(trace)trace.setXY(k,100,0)
 const spur=Math.hypot(X,D-T.MathUtils.clamp(D,homeD,0))
 if(spur<100&&trace)trace.setXY(k,X,D-homeD)
 if(!nearby)return Math.min(100,spur)
 let closest=Math.min(10000,spur*spur)
 for(const f of nearby){
  const u=X-f.X,v=D-f.D
  const r=Math.max(0,Math.min(f.l,u*f.u+v*f.v))
  const x=u-r*f.u,d=v-r*f.v
  const sq=x*x+d*d
  if(sq<closest){
   closest=sq
   if(trace)trace.setXY(k,Math.sign(u*f.v-v*f.u)*Math.sqrt(sq),f.start+r)
  }
 }
 return Math.sqrt(closest)
}
function yardDistance(X,D){
 let d=Math.min(1e4,X*X+(D-homeD)**2)
 for(const town of settlements){
  const dx=town.X-X,dd=town.D-D
  if(abs(dx)<100&&abs(dd)<100)d=Math.min(d,dx*dx+dd*dd)
 }
 return Math.sqrt(d)
}
function postRoad(X,D){return yardDistance(X,D)<42||wayDistance(X,D)<11}
function lakeMargin(X,D,flow=drainage(X,D)){
 const basin=basinMargin(X,D)
 return Math.max(flow?Math.min(basin,flow.water):basin,1+(39-yardDistance(X,D))/36)
}
// The high divide runs between the basins. Lower saddles offset by
// longitude let the team traverse it without climbing the summit faces.
function divideHeight(X,D){
 const smooth=T.MathUtils.smoothstep
 const dx=X-22+13*sin(D*.024)+9*cos(.047*D)
 const offset=abs(dx-512*Math.round(dx/512))
 if(offset<118)return 0
 const crest=1-abs(2*landNoise(X,D,67,305)-1)
 const saddle=smooth(landNoise(X,D,134,219),.23,.73)
 return smooth(offset,118,253)*(25+42*saddle+crest*crest*(4+12*saddle))
}
function glacierMask(flow){
 if(!flow||!flow.gorge)return 0
 return flow.gorge*T.MathUtils.smoothstep(flow.edge,1,4)*(1-T.MathUtils.smoothstep(flow.edge,11,23))
}
function uplandHeight(X,D,flow){
 const ramp=T.MathUtils.smoothstep
 let altitude=divideHeight(X,D)
 if(!flow||flow.t<158||flow.t>438)return altitude
 const {edge,gorge}=flow
 const d=abs(flow.offset)
 const apron=1-ramp(d,76,142)
 const ribs=landNoise(X,D,9,156)+.29*landNoise(X,D,3,64)
 const ledge=ramp(edge,2,6+5*ribs)
 const shelves=ledge*(9+10*ribs)+ramp(edge,9,30)*(7+8*landNoise(X,D,37,19))
 return altitude+apron*gorge*shelves*(1-ramp(edge,40,107))
}
// Raised shoulders around a winding low pass. Broad shelves alternate
// with steep exposed rock on the outside of the bends.
function passHeight(X,D){
 const cross=X*.826+D*.564,along=D*.826-X*.564
 const channel=abs(cross+39*landNoise(along,0,92,63)+118)
 const side=abs(channel-242*Math.round(channel/242))
 const wall=T.MathUtils.smoothstep(side,9,33)*(1-T.MathUtils.smoothstep(side,35,78))
 return wall*(2.6+8.4*landNoise(along,cross,86,81))
}
// Broad, wind-scoured traverse above the east shore. Keep it snow
// rather than painting a race track; the open tree line shows the way.
function eastSaddle(X){
 const u=X-131
 return 144+16*sin(u*.054)+6*sin(u*.091)
}
function traverseWeight(X,D){
 if(X<120||X>340||D<93||D>195)return 0
 const ramp=T.MathUtils.smoothstep
 return ramp(X,120,153)*(1-ramp(X,280,340))*(1-ramp(abs(D-eastSaddle(X)),6,27))
}
// A wind-cut lip above the lake. Trail crossings, the river mouths and
// two coves on backcountry lakes are the only breaks in the banks.
function shoreWall(X,D,margin,lane,flow){
 if(margin<.94||margin>1.58||lane<5.5)return 0
 const smooth=T.MathUtils.smoothstep
 let wall=smooth(lane,5.5,12.5)*smooth(yardDistance(X,D),42,65)
 if(flow&&flow.water<1.65)wall*=smooth(flow.water,1.05,1.65)
 const i=Math.floor((X+234)/512),j=Math.floor((D+58)/512)
 if(i||j){
  const x=X-22-512*i-(terrainRandom(i,j,33)-.5)*44
  const d=D-198-512*j-(terrainRandom(i,j,35)-.5)*44
  const a=terrainRandom(i,j,270)*PI
  wall*=smooth(abs(x*cos(a)+d*sin(a)),7,15)
 }
 return wall
}
function blockedBank(X,D,flow=drainage(X,D)){
 const m=lakeMargin(X,D,flow)
 return m>1.058&&m<1.147&&shoreWall(X,D,m,wayDistance(X,D),flow)>.49
}
// A frozen reach and the lakes it joins share a datum. Only dry
// terrain can rise into a saddle, including where a postal trail crosses.
const iceLevel=-.58
function landHeight(X,D,margin,flow=drainage(X,D)){
 if(margin===undefined)margin=lakeMargin(X,D,flow)
 if(margin<=1)return iceLevel
 const smooth=T.MathUtils.smoothstep
 const hills=landNoise(X,D,157,8)
 const broad=landNoise(X,D,73,1)-.5
 const folds=landNoise(X,D,31,2)-.5
 const warp=8*folds+3*landNoise(X,D,14,6)
 const drift=landNoise(X+.24*D,D*.57+warp,7.5,9)
 const ridge=T.MathUtils.smoothstep(landNoise(X,D,95,72),.39,.8)
 const spine=1-abs(2*landNoise(X+warp,D*.69,39,39)-1)
 const height=(ridge*(spine*spine*2.55+1.45)+broad*(7+11*hills)+folds*(2.1+2.4*hills)+.78*(landNoise(X,D,14,10)-.5)
    +.46*drift*drift+.068*landNoise(X,D,3,18))*smooth(margin,1,1.83)
 const bluff=passHeight(X,D)*smooth(margin,1.09,2.26)
 const bank=-.58+.58*smooth(margin,.91,1.24)
 // Lift snow-covered headlands above the sheet of ice, even where
 // the broad valley noise would otherwise dip below lake level.
 const shoreline=1-smooth(margin,1.33,2.17)
 const relief=height+bluff
 const land=relief+shoreline*Math.max(0,1.45*smooth(margin,1.09,1.53)-relief)
 const radius=Math.hypot(X,D+9)
 // Wind packs long banks across the slope, with shorter, steeper lips
 // on the sheltered side. Keep these independent of the cabin hill mask.
 const along=.91*X+.414*D,across=.91*D-.414*X
 const bend=2.1*drift+.37*warp
 const shelf=landNoise(.56*along,across+bend,5.3,104)
 const lip=landNoise(.45*along,across+1.4*bend,2.85,110)
 const banked=.48*smooth(shelf,.21,.86)+.164*smooth(lip,.31,.91)-.29
 const powder=banked*(.65+.62*drift)*smooth(margin,1,1.33)*smooth(radius,6,16)
 const base=uplandHeight(X,D,flow)+(land*(.085+.915*smooth(radius,32,151))+bank)*smooth(radius,7,25)
 const trail=traverseWeight(X,D)*smooth(margin,1.02,1.39)
 const saddle=43*smooth(X,131,278)+.019*abs(D-eastSaddle(X))
 const natural=base+(saddle-base)*trail+powder
 const yard=yardDistance(X,D),lane=wayDistance(X,D)
 let ground=natural
 if(lane<52){
  // Broad saddles follow the watershed. Keep the channel bed continuous
  // across the ice and cross the divide below the rock faces.
  const ridgeX=X-22+13*sin(D*.024)+9*cos(.047*D)
  const side=abs(ridgeX-512*Math.round(ridgeX/512))
  const crest=smooth(side,108,256)*(12+22*landNoise(X,D,195,217))
  const bed=crest+bank+
    smooth(margin,.98,1.65)*(1.9+3*broad+folds*1.4+.14*drift)+powder*.29
  ground+=(bed-ground)*(1-smooth(lane,10,52))
 }
 // A compressed lane flanked by windrows, then rougher untouched snow.
 if(lane<11)ground+=smooth(yard,36,57)*smooth(margin,1,1.24)*
  smooth(lane,2.51,4.86)*(1-smooth(lane,5.32,10.83))*(.21+.53*drift)
 const wall=shoreWall(X,D,margin,lane,flow)
 if(wall>0){
  const m=(margin-1)*36
  ground+=wall*smooth(m,2.3,5.58)*(1-smooth(m,6.92,20.88))*
   (2.85+1.83*landNoise(X,D,18,419)+.91*folds+.57*drift)
 }
 // A gently rolling apron of snow-covered shingle between rock and ice.
 if(margin>.864&&margin<1.25){
  const shelf=smooth(margin,.864,.985)*(1-smooth(margin,1.105,1.25))
  // The shelf is part of the collision surface, including the crests.
  const lipDrift=.21*smooth(landNoise(X,D,3.6,1228),.28,.88)
  ground+=shelf*(.078+smooth(lane,4,9)*(.38+.47*drift+.22*folds+lipDrift))*smooth(yard,37,52)
 }
 // Snow accumulates in broken, wind-aligned ridges. Keep the same
 // elevation field for paws, runners, tree bases and the camera.
 let windRelief=0
 if(margin>1&&yard>9){
  const phase=.84*across+1.7*bend+.73*sin(.32*along+.19*across)
  const swell=sin(phase)+.19*sin(2*phase-.73)
  const curl=sin(1.39*across+.16*along+3.4*lip+1.12*sin(phase*.6))
  const loose=.15+.85*smooth(lane,1.8,5.8)
  windRelief=loose*smooth(margin,1,1.21)*(.32*smooth(yard,9,35)+.68*smooth(yard,35,74))
   *(.135*swell*(.32+shelf)+.053*curl*(.32+drift))
 }
 const dry=ground+windRelief+(yard<40?settledSnow(X,D):0)+(.22+.08*drift+(D>6700?7:0)-ground)*(1-smooth(yard,37,83))
 const transition=.108+Math.min(1.35,Math.max(0,dry-iceLevel)*.045)*(1-smooth(lane,5,16))
 return iceLevel+(dry-iceLevel)*smooth(margin,1,1+transition)
}
function worldSurface(X,D){
 const i=Math.floor(X),j=Math.floor(D),u=X-i,v=D-j
 const tx=Math.floor(i/spanMetres),td=Math.floor(j/spanMetres)
 const tile=landTiles.get(tx+','+td)
 const k=i-tx*spanMetres+1+(j-td*spanMetres+1)*(spanMetres+3)
 const H=tile?.heights
 const b=H?H[k+1]:landHeight(i+1,j)
 const c=H?H[k+spanMetres+3]:landHeight(i,j+1)
 if(u+v<1)return (1-u-v)*(H?H[k]:landHeight(i,j))+u*b+v*c
 return (u+v-1)*(H?H[k+spanMetres+4]:landHeight(i+1,j+1))+(1-v)*b+(1-u)*c
}

const lampCenters={value:[new T.Vector2(),new T.Vector2(),new T.Vector2(path(600),-615)]}
const gust={value:0},windShift={value:0}
// Sample on both sides of a shadow edge. A short blocker search gives
// close paw contacts a narrower penumbra than branches several metres up.
const softKeyGLSL=`
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
float winterVisibility(){
 #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
 vec3 sc=vDirectionalShadowCoord[0].xyz/vDirectionalShadowCoord[0].w;
 if(!receiveShadow || max(abs(sc.x-.5),abs(sc.y-.5))>.492 || sc.z>1.)return 1.;
 vec2 texel=1./directionalLightShadows[0].shadowMapSize;
 float z=sc.z+directionalLightShadows[0].shadowBias;
 float separation=0.;
 vec2 ray=vec2(.94868,.31623);
 for(int i=0;i<4;i++){
  float obstacle=unpackRGBAToDepth(texture2D(directionalShadowMap[0],sc.xy+ray*texel*4.));
  separation=max(separation,(z-obstacle)*187.5);
  ray=vec2(-ray.y,ray.x);
 }
 float width=1.12+4.35*smoothstep(3.,14.,separation);
 float amount=0.;
 vec2 tap=vec2(.281,.032);
 for(int i=0;i<13;i++){
  float radius=(.29+.063*float(i))*width;
  vec2 uv=sc.xy+texel*radius*tap;
  amount+=texture2DCompare(directionalShadowMap[0],uv,z-.000135*radius);
  tap=mat2(-.73737,.67549,-.67549,-.73737)*tap;
  if(i==0)tap=vec2(-.719,.695);
 }
 return mix(.025+.14*smoothstep(3.,14.,separation),1.,amount/13.);
 #else
 return 1.;
 #endif
}
`
// The depth available to a loaded paw depends on wind deposition,
// grooming and previous traffic. The inlet has a hard ice surface.
function looseDepth(X,D){
 const smooth=T.MathUtils.smoothstep
 const drift=.5+.25*sin(.16*X+.21*D)+.17*cos(.43*X-.09*D)+.08*cos(.8*D+.49*X)
 const depth=.062+.148*drift
 if(freeRoam){
  const shore=lakeMargin(X,D)
  return depth*smooth(shore,.89,1.12)*smooth(yardDistance(X,D),10,32)*(.33+.67*smooth(wayDistance(X,D),3,9))
 }
 const lane=laneAt(X,D)
 return depth*smooth(abs(X-courseX(D,lane)),2.16,3.74)*(1-iceAt(D,lane))
}
const impressions=(()=>{
 // Keep compressed snow in world space. A 32 m sliding texture holds
 // the immediate area. Only visited 2 m tiles need backing storage.
 const data=new Uint8Array(1024*1024),tiles=new Map(),center=new T.Vector2()
 const map=new T.DataTexture(data,1024,1024,renderer.capabilities?.isWebGL2?T.RedFormat:T.LuminanceFormat)
 map.minFilter=map.magFilter=T.LinearFilter
 map.wrapS=map.wrapT=T.RepeatWrapping
 // Keep the circular imprint texture resident. Collect each frame's paw and
 // runner writes into a single world-space rectangle, splitting only at wraps.
 const patch=new T.DataTexture(null,1,1,map.format),offset=new T.Vector2()
 const scratch=new Uint8Array(data.length)
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
 function upload(i,j,w,h){
  if(!renderer.isWebGLRenderer||w<=0||h<=0)return
  if(w>=1024&&h>=1024){map.needsUpdate=true;return}
  i&=1023;j&=1023
  if(i+w>1024){upload(0,j,i+w-1024,h);w=1024-i}
  if(j+h>1024){upload(i,0,w,j+h-1024);h=1024-j}
  for(let row=0,k=j*1024+i;row<h;row++,k+=1024)
   scratch.set(data.subarray(k,k+w),row*w)
  patch.image.width=w;patch.image.height=h;patch.image.data=scratch
  renderer.copyTextureToTexture(offset.set(i,j),patch,map)
 }
 function flush(){
  if(right<left)return
  if(right-left>=1024||bottom-top>=1024)map.needsUpdate=true
  else upload(left,top,right-left+1,bottom-top+1)
  left=top=Infinity;right=bottom=-Infinity
 }
 let prev=null,bx,bd
 // A coarse copy keeps old trails visible past the nearby detail window.
 const historyOrigin=new T.Vector2(),history=new Uint8Array(512*1024)
 const distant=new T.DataTexture(history,512,1024,map.format)
 distant.magFilter=distant.minFilter=T.LinearFilter
 const swaths=new Array(6)
 let changed=false,lastUpload=0,lastSnow=0,dustRow=0,aging=null
 const packed=new Map()
 const snowCell=(X,D)=>Math.round(D*4)*16777216+Math.round(X*4)
 function depthAt(X,D){
  const base=looseDepth(X,D)
  if(!base)return 0
  const k=snowCell(X,D)
  const compression=((packed.get(k)||0)*4+(packed.get(k+1)||0)+(packed.get(k-1)||0)+(packed.get(k+16777216)||0)+(packed.get(k-16777216)||0))/8
  return base*(1-.72*compression)
 }
 const tileKey=(i,j)=>j*16777216+i
 function reset(){left=top=Infinity;right=bottom=-Infinity;lastSnow=weatherTime.value;dustRow=0;aging=null;history.fill(0);distant.needsUpdate=true;swaths.fill(null);packed.clear();tiles.clear();data.fill(64);map.needsUpdate=true;prev=null;bx=bd=NaN}
 reset()
 function prepare(X,D){
  const a=Math.floor(X/2),b=Math.floor(D/2)
  if(abs(X-historyOrigin.x)>48||abs(D-historyOrigin.y)>160){
   const mx=Math.round(X-historyOrigin.x),md=Math.round(D-historyOrigin.y)
   const old=history.slice();history.fill(0)
   for(let j=0;j<1024;j++){
    const row=j+2*md
    if(row<0||row>=1024||abs(mx)>=256)continue
    const start=Math.max(0,2*mx),end=Math.min(512,512+2*mx)
    history.set(old.subarray(row*512+start,row*512+end),j*512+start-2*mx)
   }
   historyOrigin.x+=mx;historyOrigin.y+=md;distant.needsUpdate=true
  }
  // Fresh snowfall fills old trenches. Refresh the backing tiles over
  // time, including unloaded ones when they return to the detail window.
  // Spread the six-second refill over 32 slices instead of visiting
  // half a million history pixels plus every packed cell in one frame.
  const tick=weatherTime.value-lastSnow>=.1875
  if(tick){
   lastSnow=weatherTime.value
   if(!dustRow)aging=packed.keys()
   const end=(dustRow+1)*16384
   for(let k=dustRow*16384;k<end;k++)history[k]=Math.round(history[k]*.937)
   dustRow=(dustRow+1)%32
   if(!dustRow)changed=true
  }
  if(aging)for(let n=0;n<640;n++){
   const entry=aging.next()
   if(entry.done){aging=null;break}
   const cell=entry.value,value=packed.get(cell)
   if(value<.025)packed.delete(cell)
   else packed.set(cell,value*.935)
  }
  center.set(X,D)
  if(changed&&performance.now()-lastUpload>220){
   changed=false;lastUpload=performance.now();distant.needsUpdate=true
  }
  if(!tick&&a===bx&&b===bd)return
  for(let j=b-8;j<b+8;j++)for(let i=a-8;i<a+8;i++){
   const resident=i>=bx-8&&i<bx+8&&j>=bd-8&&j<bd+8
   if(resident&&(!tick||(j&15)!==(dustRow&15)))continue
   const tile=tiles.get(tileKey(i,j))
   if(resident&&(!tile||weatherTime.value-tile.dusted<5.9))continue
   if(tile){
    const age=weatherTime.value-(tile.dusted??weatherTime.value)
    if(age>=5.9){
     const remaining=Math.exp(-age/86)
     for(let k=0;k<4096;k++)tile[k]=64+Math.trunc((tile[k]-64)*remaining)
     tile.dusted=weatherTime.value
    }
   }
   let start=(j&15)*65536+(i&15)*64
   for(let y=0;y<64;y++,start+=1024){
    if(tile)data.set(tile.subarray(y*64,y*64+64),start)
    else data.fill(64,start,start+64)
   }
  }
  // Keep recent tracks while bounding memory on long expeditions.
  while(tiles.size>3072)tiles.delete(tiles.keys().next().value)
  while(packed.size>90000)packed.delete(packed.keys().next().value)
  if(!Number.isFinite(bx)||abs(a-bx)>=16||abs(b-bd)>=16)map.needsUpdate=true
  else{
   // Reload only the columns or rows newly exposed by the moving window.
   if(a!==bx)upload(((a>bx?bx+8:a-8)&15)*64,0,64*abs(a-bx),1024)
   if(b!==bd)upload(0,((b>bd?bd+8:b-8)&15)*64,1024,64*abs(b-bd))
   if(tick)upload(0,(dustRow&15)*64,1024,64)
  }
  bx=a;bd=b
 }
 function press(x,d,w,h,angle,strength,churn=0){
  const ca=cos(angle),sa=sin(angle),extent=Math.ceil(1.54*Math.max(w,h)*32)
  const row=Math.round(d*32),col=Math.round(x*32)
  left=Math.min(left,col-extent);right=Math.max(right,col+extent)
  top=Math.min(top,row-extent);bottom=Math.max(bottom,row+extent)
  for(let j=row-extent;j<=row+extent;j++){
   const dz=j/32-d
   for(let i=col-extent;i<=col+extent;i++){
    const dx=i/32-x,u=(dx*ca-dz*sa)/w,v=(dx*sa+dz*ca)/h
    // Mix the high bits as well. Low coordinate bits alone produce a
    // regular crosshatch that reads as tire tread from the sled.
    let seed=Math.imul(i,374761393)+Math.imul(j,668265263)
    seed=Math.imul(seed^(seed>>>13),1274126177)
    const fleck=churn?(seed>>>16)/65535:0
    const r=(u*u+v*v)*(churn?.8+.38*fleck:1)
    if(r>1.95)continue
    const key=tileKey(i>>6,j>>6)
    let tile=tiles.get(key)
    if(!tile){tile=new Uint8Array(4096).fill(64);tile.dusted=weatherTime.value;tiles.set(key,tile)}
    const k=(j&63)*64+(i&63)
    if(churn<0){
     if(r<1&&tile[k]<85)tile[k]=Math.max(7,tile[k]+104*churn*(1-r))
    }else if(churn){
     // Soft overlaps crush the last print's rim, then gradually fill
     // its deepest holes. Loose grains bank up along either side.
     const old=tile[k],weight=1-Math.min(1,r)
     if(weight>0){
      const floor=166+fleck*31
      tile[k]=Math.min(249,old+(floor-old)*weight*churn*(.64+.49*fleck))
     }else if(abs(u)>.84&&old<=64){
      tile[k]=Math.max(6,old-churn*(1.95-r)*fleck*64)
     }
    }else if(r<1)tile[k]=Math.max(tile[k],64+strength*(1-r*r))
    else if(tile[k]<=64)tile[k]=Math.min(tile[k],16+abs(1.4-r)*82)
    data[(j&1023)*1024+(i&1023)]=tile[k]
   }
  }
 }
 // Sweep between steps by distance so a low frame rate does not leave
 // gaps. Each dog travels its own line. Turning widens the channels.
 function passage(index,X,D,a){
  const last=swaths[index]
  if(!last){swaths[index]={X,D};return}
  const length=Math.hypot(X-last.X,D-last.D)
  if(length<.115)return
  if(length<2){
   const count=Math.ceil(length/.135)
   for(let n=1;n<=count;n++){
    const px=last.X+(X-last.X)*n/count,pd=last.D+(D-last.D)*n/count
    const snow=looseDepth(px,pd)
    if(snow<.01)continue
    const k=snowCell(px,pd)
    const prior=packed.get(k)||0
    const soft=Math.min(1,snow*6)
    const bend=.047*sin(8.3*px+4.5*pd+index)+.018*cos(12*pd-9*px)
    const width=.081+snow*.62+.069*prior+.023*sin(14*px+10*pd+index)
    const push=.151*soft*(length/count)/.115
    press(px+bend*cos(a),pd-bend*sin(a),width,.193,a,0,push)
    for(const delta of [0,1,-1,16777216,-16777216]){
     const cell=k+delta
     packed.set(cell,Math.min(1,(packed.get(cell)||0)+(delta?.022:.085)/count*length/.115))
    }
    const h=Math.round((pd-historyOrigin.y)*2+512)*512+Math.round((px-historyOrigin.x)*2+256)
    history[h]=Math.min(228,history[h]+22*soft);changed=true
   }
  }
  last.X=X;last.D=D
 }
 function paw(point,a){
  if(!renderer.isWebGLRenderer)return
  const x=point.x,d=-point.z,soft=looseDepth(x,d)
  const traffic=packed.get(snowCell(x,d))||0
  const churn=traffic*Math.min(1,soft*7)
  if(soft>.005){
   const k=snowCell(x,d)
   for(const delta of [0,1,-1,16777216,-16777216]){
    const cell=k+delta
    packed.set(cell,Math.min(1,(packed.get(cell)||0)+(delta?.053:.235)))
   }
   press(x,d,.112+soft*.37,.14+soft*.49,a,0,.54)
   // The trailing paw shears a short wedge of loose snow on push-off.
   const ejection=sin(144*x+63*d)
   const bank=(.17+.086*churn)*(ejection<0?-1:1)
   const size=.027+.041*abs(ejection)
   // Break the ridge with irregular clods thrown past the paw.
   press(x+bank*cos(a),d-bank*sin(a),size,size*1.5,a,0,-.47)
   const drag=.063+soft*.58
   press(x-drag*sin(a),d-drag*cos(a),.081+soft*.27,drag,a,0,.37)
  }
  press(x,d,.066+.031*churn,.081+.041*churn,a,174-61*churn)
  if(churn<.68)for(const t of [-1.5,-.5,.5,1.5]){
   const l=t*.034,f=.079-.011*t*t
   press(x+l*cos(a)+f*sin(a),d-l*sin(a)+f*cos(a),.024,.031,a,163-75*churn)
  }
 }
 // Mark each actual trailing blade tip. During a drift its direction
 // of travel can differ substantially from the bearing of the sled.
 function runners(sled,reverse,ice){
  if(!renderer.isWebGLRenderer)return
  const end=reverse?-.98:1.62
  const left=sled.localToWorld(new T.Vector3(-.395,0,end))
  const right=sled.localToWorld(new T.Vector3(.395,0,end))
  const now=[left,right]
  if(!prev||prev.reverse!==reverse)prev={tips:now,reverse}
  for(let j=0;j<2;j++){
   const q=now[j],p=prev.tips[j],dx=q.x-p.x,dd=p.z-q.z
   const step=Math.hypot(dx,dd)
   if(step<.018)continue
   prev.tips[j]=q
   if(step>3)continue
   const course=Math.atan2(dx,dd)
   const scrub=Math.min(1,abs(dx*(right.x-left.x)-dd*(right.z-left.z))/(.79*step))
   const width=.047-.012*ice+scrub*(.058+.026*ice)
   const count=Math.ceil(step/.047)
   for(let k=1;k<=count;k++){
    const u=k/count,X=p.x+dx*u,D=-p.z+dd*u
    const bite=(1-.38*scrub)*(1-.27*ice)
    press(X,D,width,.069+.022*scrub,course,(173-30*ice)*bite)
    // Blade throws a broken berm on the outside. Ice only takes a scratch.
    if(ice<.9&&k%2===1){
     const side=j?1:-1,drift=sin(17*X+9*D)+.5*cos(37*D-11*X)
     const bank=side*(width+.044+.009*drift)
     press(X+bank*cos(course),D-bank*sin(course),.047+.018*scrub,.089,course,0,
      -(.21+.093*drift+.19*scrub)*(1-ice))
    }
   }
  }
 }
 return {map,distant,historyOrigin,center,prepare,flush,paw,passage,runners,liftRunners(){prev=null},reset,depthAt}
})()
const selectedLane={value:0}
// One filtered texture for snow at boot scale. RG stores surface slopes,
// B the footprint of sparse crystal clusters and A their inclination.
// Generate it once so orbiting the camera never moves a highlight source.
const grainMap=(()=>{
 const n=512,bytes=new Uint8Array(n*n*4),height=new Float32Array(n*n)
 const index=(i,j)=>(i&511)+((j&511)<<9)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const k=index(i,j)
  const fine=terrainRandom(i,j,433)-.5
  const clumps=landNoise(i+.27*j,j,4,481)-.5
  height[k]=.55*fine+.93*clumps+.54*(landNoise(i,j,8,63)-.5)
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const k=index(i,j)*4
  bytes[k]=T.MathUtils.clamp(128+117*(height[index(i-1,j)]-height[index(i+1,j)]),0,255)
  bytes[k+1]=T.MathUtils.clamp(128+117*(height[index(i,j-1)]-height[index(i,j+1)]),0,255)
 }
 for(let i=0;i<3900;i++){
  const x=Math.floor(n*terrainRandom(i,5,712)),z=Math.floor(n*terrainRandom(i,6,713))
  const tilt=terrainRandom(i,7,714)*255,r=.55+terrainRandom(i,8,715)*.56
  for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){
   const k=index(x+u,z+v)*4,b=255*Math.exp(-(u*u+v*v)/(r*r))
   if(b>bytes[k+2]){bytes[k+2]=b;bytes[k+3]=tilt*b/255}
  }
 }
 const tex=new T.DataTexture(bytes,n,n)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
 tex.generateMipmaps=tex.needsUpdate=true
 return tex
})()
// At altitude fade both terrain meshes toward the same distant palette.
// The scene fog still retires individual tree and rock instances as usual.
const overlook={value:.68}
// Keep the detail boundary centred inside the streamed square, even
// when the lens pulls back over a neighbouring hill.
function terrainFocus(shader){
 shader.uniforms.flight=flight
 shader.uniforms.sledXZ=sledXZ
 const defs='uniform float flight;uniform vec2 sledXZ;\n'
 shader.vertexShader=defs+shader.vertexShader
 shader.fragmentShader=defs+shader.fragmentShader
}
const valleyFogGLSL=`
 #ifdef USE_FOG
  // A radial fade looks identical when a distant shore moves across
  // the frame. The detailed and coarse meshes share their final colours.
  float rangeMetres=length(ground.xz-mix(cameraPosition.xz,sledXZ,flight));
  float mist=smoothstep(min(fogNear,45.),min(148.,fogFar),rangeMetres);
  float vista=overlook*smoothstep(66.,149.,rangeMetres)*(1.-smoothstep(168.,327.,rangeMetres));
  float detail=.48+.52*(1.-smoothstep(108.,149.,rangeMetres)+smoothstep(156.,202.,rangeMetres));
  float rock=(1.-smoothstep(.64,.94,bankNormal.y))*detail;
  vec3 lowland=mix(vec3(.61,.69,.77),vec3(.89,.86,.92),smoothstep(2.,52.,ground.y));
  lowland=mix(lowland,vec3(.39,.45,.58),rock*.78);
  vec3 water=vec3(.47,.636,.747);
  vec3 afar=mix(lowland,water,openLake)+detail*(-.16*bankNormal.z+.075*bankNormal.x);
  if(rangeMetres>66.){
   vec2 uvAir=ground.xz*vec2(.0021,.0016)+ground.y*vec2(.0013,.0027);
   vec2 folds=texture2D(crust,uvAir).rg-.5;
   float ridgeLight=.26*folds.r+.113*folds.g;
   afar+=vec3(.87,.94,1.)*ridgeLight*(1.-openLake)*smoothstep(.8,17.,ground.y);
   afar=mix(afar,vec3(.25,.53,.70),.27*rock);
  }
  if(flight>.001 && openLake>.01){
   vec2 floes=texture2D(crust,ground.xz*.00053).rg;
   vec2 frost=texture2D(crust,ground.xz*vec2(.003,.009)+floes*.02).gb;
   float streak=smoothstep(.52,.93,floes.x+.34*(frost.r-.5));
   vec3 lakeIce=mix(vec3(.115,.295,.454),vec3(.48,.618,.75),.48*streak+.21*frost.g);
   afar=mix(afar,lakeIce,openLake*flight);
  }
  afar=mix(afar,afar*vec3(.20,.34,.49),polar);
  vec3 haze=mix(fogColor,afar,vista*.78*smoothstep(85.,148.,fogFar));
  float aerialHaze=smoothstep(97.,max(160.,fogFar),rangeMetres);
  vec3 highland=mix(afar*.85,fogColor,aerialHaze);
  haze=mix(haze,highland,flight);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,haze,mist);
 #endif
`
const panorama=(()=>{
 const N=224,g=new T.PlaneGeometry(1,1,N,N),p=g.attributes.position
 const lake=new T.BufferAttribute(new Float32Array(p.count),1)
 g.setAttribute('lake',lake)
 const material=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false})
 material.onBeforeCompile=s=>{
  terrainFocus(s)
  Object.assign(s.uniforms,{polar,overlook,crust:{value:weatherNoise}})
  s.vertexShader='attribute float lake;varying float openLake;varying vec3 ground,bankNormal;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nground=position;bankNormal=normal;openLake=lake;')
  s.fragmentShader='uniform sampler2D crust;uniform float polar,overlook;varying float openLake;varying vec3 ground,bankNormal;\n'+s.fragmentShader.replace('#include <fog_fragment>','if(distance(ground.xz,mix(cameraPosition.xz,sledXZ,flight))<150.)discard;\n'+valleyFogGLSL+'\n gl_FragColor.a=1.-smoothstep(246.,392.,distance(ground.xz,mix(cameraPosition.xz,sledXZ,flight)));')
 }
 // Keep elevations fixed. Resolve the nearest ridge before blending
 // with the sky so overlapping slopes don't accumulate opacity.
 const depth=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,colorWrite:false,fog:false})
 depth.onBeforeCompile=s=>{
  terrainFocus(s)
  s.fragmentShader='varying vec2 terrainXZ;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','if(distance(terrainXZ,mix(cameraPosition.xz,sledXZ,flight))<150.)discard;')
  s.vertexShader='varying vec2 terrainXZ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nterrainXZ=position.xz;')
 }
 depth.forceSinglePass=material.forceSinglePass=true
 const surface=new T.Mesh(g,depth),mesh=new T.Mesh(g,material)
 surface.frustumCulled=false;surface.renderOrder=-2;mesh.renderOrder=-1
 mesh.add(surface)
 mesh.visible=false;mesh.frustumCulled=false;scene.add(mesh)
 // Build the newly exposed edge in a staging grid. Keep the last complete
 // horizon on screen while sampling the next one, including its normals.
 let cx=NaN,cd=NaN,job=null
 const next=new Float32Array(p.array.length),wet=new Float32Array(lake.count)
 const normals=new Float32Array(next.length),stride=N+1
 function* scroll(x,d){
  const dx=(x-cx)/4,dz=(d-cd)/4
  let budget=0
  for(let j=0,k=0;j<=N;j++)for(let i=0;i<=N;i++,k++){
   const px=x+4*(i-N/2),pd=d+4*(j-N/2),a=i+dx,b=j+dz
   next[3*k]=px;next[3*k+2]=-pd
   if(a>=0&&b>=0&&a<=N&&b<=N){
    const q=b*stride+a
    next[3*k+1]=p.array[3*q+1];wet[k]=lake.array[q]
   }else{
    const flow=drainage(px,pd),m=lakeMargin(px,pd,flow)
    next[3*k+1]=landHeight(px,pd,m,flow)
    wet[k]=1-T.MathUtils.smoothstep(m,.86,1.09)
    if(++budget===96){budget=0;yield}
   }
  }
  for(let j=0,k=0;j<=N;j++){
   for(let i=0;i<=N;i++,k++){
    const h=k*3+1
    const a=next[i?h-3:h]-next[i<N?h+3:h]
    const b=next[j<N?h+3*stride:h]-next[j?h-3*stride:h]
    const r=1/Math.sqrt(a*a+b*b+64)
    normals[h-1]=a*r;normals[h]=8*r;normals[h+1]=b*r
   }
   if(j%48===47)yield
  }
  p.array.set(next);lake.array.set(wet);g.attributes.normal.array.set(normals)
  p.needsUpdate=lake.needsUpdate=g.attributes.normal.needsUpdate=true
  cx=x;cd=d
 }
 return (X,D)=>{
  overlook.value=.68+.32*T.MathUtils.smoothstep(surfaceHeight(X,D),6,39)
  mesh.visible=true
  const x=Math.round(X/56)*56,d=Math.round(D/56)*56
  if(x===cx&&d===cd){job=null;return}
  if(!job||job.x!==x||job.d!==d)job={x,d,grid:scroll(x,d)}
  const urgent=!(abs(x-cx)<=56&&abs(d-cd)<=56)
  const until=performance.now()+1.6
  do{
   if(job.grid.next().done){job=null;break}
  }while(urgent||performance.now()<until)
 }
})()
// Red holds pressure fractures, green holds the trapped air below them.
// Bake one repeatable atlas without consuming the wildlife random stream.
const frozenInclusions=texture(1024,(c,n)=>{
 let seed=85643
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 c.fillStyle='#000';c.fillRect(0,0,n,n);c.globalCompositeOperation='lighter'
 function fissure(x,y,a,len,w){
  for(let j=0;j<9;j++){
   const heading=a+.62*(random()-.5)
   const X=x+len*cos(heading),Y=y+len*sin(heading)
   c.beginPath();c.moveTo(x,y);c.lineTo(X,Y)
   c.strokeStyle='#820000';c.lineWidth=w*(1-j/10);c.stroke()
   if(w>1&&random()<.38)fissure(x,y,heading+random()*2-1,len*.37,w*.36)
   a+=.53*(random()-.5);x=X;y=Y
  }
 }
 for(let i=0;i<12;i++)fissure(n*random(),n*random(),random()*6.28,18+random()*26,1.2+random()*2)
 for(let i=0;i<45;i++){
  const x=32+random()*960,y=32+random()*960
  for(let j=0;j<19;j++){
   const r=1+random()**3*8,a=random()*6.28,d=32*random()
   c.beginPath();c.arc(x+cos(a)*d,y+sin(a)*d,r,0,PI*2)
   c.fillStyle='#003800';c.fill();c.lineWidth=1.4;c.strokeStyle='#008500';c.stroke()
  }
 }
})
frozenInclusions.colorSpace=T.NoColorSpace
frozenInclusions.wrapS=frozenInclusions.wrapT=T.RepeatWrapping
// A small stack of depth-tested slices integrates sunlight in the air
// between the lens and the forest. Sample shadows per vertex for mobile.
const winterShadow={value:null}
const shaftStrength={value:0}
const shaftGLSL=`
 uniform sampler2D winterShadow;
 uniform mat4 shadowSpace;
 float sunThrough(vec3 point){
  vec3 sc=(shadowSpace*vec4(point,1.)).xyz;
  float cover=1.-smoothstep(.32,.48,max(abs(sc.x-.5),abs(sc.y-.5)));
  vec4 depths=texture2D(winterShadow,sc.xy);
  float blocker=dot(depths,vec4(1./16777216.,1./65536.,1./256.,1.))*(255./256.);
  return cover*smoothstep(-.001,.001,blocker-sc.z+.00035);
 }
`
let updateShafts=()=>{}
if(renderer.capabilities?.vertexTextures){
 const grid=new T.PlaneGeometry(2,2,48,48)
 const slices=new T.InstancedBufferGeometry()
 slices.setIndex(grid.index);slices.setAttribute('position',grid.attributes.position)
 slices.setAttribute('planeDepth',new T.InstancedBufferAttribute(new Float32Array([2.7,4.8,7.3,10.3,14.1,18.8,24.6]),1))
 slices.instanceCount=7
 const haze=new T.Mesh(slices,new T.ShaderMaterial({
  uniforms:{winterShadow,shadowSpace:{value:sun.shadow.matrix},shaftStrength,polar,storm,lightAxis:{value:lightAxis},weatherTime,windShift},
  depthWrite:false,transparent:true,blending:T.AdditiveBlending,
  vertexShader:shaftGLSL+`
   attribute float planeDepth;
   uniform float weatherTime,windShift,shaftStrength;
   uniform vec3 lightAxis;
   varying float veil;
   void main(){
    vec3 eye=vec3(position.xy/vec2(projectionMatrix[0][0],projectionMatrix[1][1]),-1.)*planeDepth;
    vec3 ray=eye*mat3(viewMatrix);
    vec3 world=cameraPosition+ray;
    float scatter=pow(max(0.,dot(normalize(ray),lightAxis)),3.6);
    float swirl=sin(.48*world.x+.36*world.z-.32*weatherTime-.6*windShift);
    float trapped=.5+.5*sin(.67*world.y+.24*world.z+.26*weatherTime+swirl);
    veil=sunThrough(world)*scatter*(.004+.016*trapped)*smoothstep(1.5,7.,planeDepth)*shaftStrength;
    gl_Position=projectionMatrix*vec4(eye,1.);
   }`,
  fragmentShader:`
   uniform float polar,storm;
   varying float veil;
   void main(){gl_FragColor=vec4(mix(mix(vec3(1.,.76,.47),vec3(.19,.35,.61),polar),vec3(.64,.78,.96),storm),veil);}
  `
 }))
 haze.renderOrder=6;haze.frustumCulled=false
 scene.add(haze)
 const axis=new T.Vector3()
 haze.onBeforeRender=()=>{winterShadow.value=sun.shadow.map?.texture||null}
 updateShafts=()=>{
  winterShadow.value=sun.shadow.map?.texture||null
  const facing=camera.getWorldDirection(axis).dot(lightAxis)
  haze.visible=facing>.32
  shaftStrength.value=(1-.64*storm.value)*T.MathUtils.smoothstep(facing,.32,.88)*(.81+.29*Math.min(2,gust.value))
 }
}
// The contact mesh replaces only the metre triangles under the team.
// Keep all interpolants on the same diagonal as the streamed tiles.
const contactOrigin={value:new T.Vector2(1e7,1e7)}
// XY is the current checkpoint centre in world XZ. Z is the capture
// radius in metres and W fades the glow with distance.
const postCircle={value:new T.Vector4()}
// World-space paw contacts shade only fragments of the snow and ice.
const pawCenters=Array.from({length:6},()=>new T.Vector4())
const pawPads=Array.from({length:24},()=>new T.Vector4())
const packedMaterial=new T.MeshLambertMaterial({map:snowpack,vertexColors:true,side:T.DoubleSide})
packedMaterial.onBeforeCompile=shader=>{
 shader.uniforms.pawCenters={value:pawCenters}
 shader.uniforms.pawPads={value:pawPads}
 terrainFocus(shader)
 shader.uniforms.overlook=overlook
 shader.fragmentShader='uniform vec4 postCircle;uniform float overlook;\n'+shader.fragmentShader.replace('#include <fog_fragment>','if(distance(ground.xz,mix(cameraPosition.xz,sledXZ,flight))>=150.)discard;\n'+valleyFogGLSL)
 shader.uniforms.frozen={value:frozenInclusions}
 shader.uniforms.contactOrigin=contactOrigin
 shader.uniforms.postCircle=postCircle
 shader.vertexShader=`
  uniform sampler2D imprint;
  uniform vec2 printCenter;
  attribute vec4 powderDepth;
  varying vec2 oldWay;varying float glacierSide,openLake;
  varying vec2 snowZone;
  varying vec3 ground,bankNormal;
 `+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  float lodMix=smoothstep(109.,146.,distance(position.xz,mix(cameraPosition.xz,sledXZ,flight)));
  transformed.y=mix(position.y,powderDepth.x,lodMix);
  bankNormal=normal;
  oldWay=uv;
  glacierSide=powderDepth.z;
  openLake=mix(powderDepth.w,powderDepth.y,lodMix);
  snowZone=vec2(1.,position.x);
  if(powderDepth.y<0.){
   snowZone.x=2.;
   vec2 metres=vec2(position.x,-position.z);
   float cut=texture2D(imprint,(metres*32.+.5)/1024.).r-64./255.;
   vec2 span=abs(metres-printCenter);
   // Centimetre-scale ripples on the dense contact mesh. Taper to
   // zero before the boundary with the coarser terrain.
   vec2 w=vec2(.91*metres.x+.414*metres.y,.91*metres.y-.414*metres.x);
   float crestPhase=w.y*3.62+.61*sin(w.x*1.59+w.y*.8)+1.73*sin(w.x*.41+w.y*.63);
   float ripple=.012*sin(crestPhase)+.0035*sin(crestPhase*2.+.7);
   transformed.y+=ripple*(1.-openLake)*(1.-smoothstep(.03,.26,cut))*(1.-smoothstep(4.,7.6,max(span.x,span.y)));
   transformed.y-=cut*(cut<0.?.131:.098)*(1.-openLake)*(1.-smoothstep(4.6,6.9,max(span.x,span.y)));
  }
  ground=transformed;
 `)
 Object.assign(shader.uniforms,{storm,gust,windShift,weatherTime,lanternWorld,lanternPower,lampLocal,sledSpace})
 shader.uniforms.crust={value:weatherNoise}
 shader.uniforms.noon=noon
 shader.uniforms.snowLight={value:lightAxis}
 shader.uniforms.selectedLane=selectedLane
 shader.uniforms.winterProjection={value:sun.shadow.matrix}
 shader.uniforms.printCenter={value:impressions.center}
 shader.uniforms.historyOrigin={value:impressions.historyOrigin}
 shader.uniforms.oldTracks={value:impressions.distant}
 shader.uniforms.imprint={value:impressions.map}
 shader.uniforms.terrainDetail={value:terrainDetail}
 shader.uniforms.grainMap={value:grainMap}
 shader.uniforms.anchor={value:shadowCenter}
 shader.uniforms.polar=polar
 shader.uniforms.lampCenters=lampCenters
 shader.uniforms.torchPos=torchPos
 shader.uniforms.torchAim=torchAim
 shader.fragmentShader=lanternShadeGLSL+'uniform vec4 pawCenters[6],pawPads[24];uniform float noon,storm;uniform vec3 snowLight;uniform float selectedLane;uniform mat4 winterProjection;uniform vec2 lampCenters[3];uniform vec3 anchor,torchPos,lanternWorld;uniform float lanternPower;uniform vec2 torchAim;uniform float polar;\n'+shader.fragmentShader.replace('#include <shadowmap_pars_fragment>',softKeyGLSL).replace('#include <opaque_fragment>',`
  vec2 local=ground.xz-anchor.xz;
  float fade=1.-smoothstep(15.,23.5,abs(local.x+.082*local.y));
  fade*=1.-smoothstep(19.,48.,abs(local.y));
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
   // Feather in projected space too: hills cross the top and bottom
   // of the light frustum long before the distance fade on steep slopes.
   vec2 coverage=abs(vDirectionalShadowCoord[0].xy-.5);
   fade*=1.-smoothstep(.31,.485,max(coverage.x,coverage.y));
  #endif
  float shadeAmount=fade>.002?(1.-winterVisibility())*fade:0.;
  // Separate diffuse skylight from the low, warm key on the packed trail.
  float slopeLight=smoothstep(-.075,.44,dot(ridge,sunVector));
  float skylight=.87+.13*clamp(ridge.y,0.,1.);
  vec3 skylit=vec3(.364,.478,.68)*skylight;
  vec3 key=mix(vec3(.81,.607,.392),vec3(.54,.53,.48),noon)*mix(.06,1.18,slopeLight);
  outgoingLight=diffuseColor.rgb*(skylit+key*(1.-shadeAmount));
  outgoingLight+=vec3(.058,.032,.017)*fresh*windward*(1.-shadeAmount);
  outgoingLight+=vec3(.054,.066,.102)*shadeAmount*max(0.,ridge.y)*(1.-ice);
  vec2 offset=ground.xz-torchPos.xz;
  vec3 localSnow=(sledSpace*vec4(ground,1.)).xyz;
  float lightDist=length(lanternWorld-ground);
  float lightPath=0.;
  if(lightDist<3.75)lightPath=lampReach(localSnow)*(1.-smoothstep(2.35,3.75,lightDist));
  float headlamp=smoothstep(.72,.98,dot(normalize(offset+.0001),torchAim))*exp(-length(offset)*.32)*lightPath;
  vec3 blue=diffuseColor.rgb*(vec3(.034,.068,.152)*skylight+
   vec3(.105,.189,.322)*slopeLight*(1.-shadeAmount))+vec3(.003,.009,.022);
  blue+=vec3(.29,.219,.142)*headlamp*diffuseColor.rgb;
  outgoingLight=mix(outgoingLight,blue,polar);
  vec3 toFlame=lanternWorld-ground;
  float falloff=1./(.44+dot(toFlame,toFlame));
  float warmth=lightPath*lanternPower*falloff*max(.0,dot(normalize(toFlame),ridge));
  outgoingLight+=vec3(.74,.303,.079)*warmth*diffuseColor.rgb;
  float lit=(1.-shadeAmount)*smoothstep(-.08,.19,dot(snowNormal,sunVector));
  vec3 beam=mix(mix(vec3(1.,.59,.28),vec3(1.),noon),vec3(.19,.36,.65),polar);
  // Soft reflections from the winter sky, sharper on compressed tracks.
  vec3 skyTint=mix(vec3(.33,.52,.86),vec3(.024,.105,.164),polar);
  vec3 warmSky=mix(mix(vec3(1.,.56,.26),vec3(.85,.95,1.),noon),vec3(.15,.32,.57),polar);
  outgoingLight+=mix(skyTint,warmSky,horizonGlow*lit)*(.023+.13*frost+.06*compact)*(1.-ice);
  outgoingLight+=beam*lit*(sheen*(.125+.385*ice+.13*frost+.32*compact)
    +broad*(.074+.096*windward)*(1.-ice));
  vec3 flash=mix(vec3(1.,.93,.81),vec3(.32,.59,.93),polar);
  outgoingLight+=flash*lit*glint*2.18;
  vec3 lanternHalf=normalize(eye+normalize(toFlame));
  float lanternShine=pow(max(0.,dot(ridge,lanternHalf)),56.);
  outgoingLight+=vec3(1.,.52,.19)*warmth*(.62*lanternShine+.17*grain.b);
  outgoingLight+=vec3(.066,.085,.119)*frost*(1.-.66*polar);
  if(polar>.01){
   // A diffused version of the moving northern light reflected in the lake.
   float glow=.5+.5*sin(8.*reflectedSky.x+.43*weatherTime+1.7*sin(5.*reflectedSky.z-.26*weatherTime));
   outgoingLight+=vec3(.002,.048,.036)*polar*glow*(.12+frost+.27*compact)*(1.-ice);
  }

  outgoingLight+=headlamp*polar*grain.b*powderWeight*vec3(.10,.08,.06);
  float pool=0.;
  for(int i=0;i<3;i++){
   vec2 delta=ground.xz-lampCenters[i];
   if(i==2)delta*=vec2(.43,.62);
   pool+=exp(-dot(delta,delta)*.39);
  }
  outgoingLight+=vec3(.83,.394,.113)*(.24+polar*.71)*pool*diffuseColor.rgb;
  // Snow around Fireweed's hearth catches the light from the porch
  // and the two gate lamps. Narrow compressed paths join the buildings.
  vec2 yard=ground.xz-vec2(0.,96.);
  if(dot(yard,yard)<245.){
   vec2 hearth=yard-vec2(-2.17,1.8);
   vec2 porch=yard-vec2(4.1,-2.95);
   vec2 gate=vec2(abs(yard.x)-2.48,yard.y-8.05);
   float fire=exp(-dot(hearth,hearth)*.54)*(.94+.119*sin(weatherTime*5.9+.67*sin(weatherTime*9.))+.056*sin(weatherTime*13.7)+.08*cos(weatherTime*2.26));
   float glow=fire+exp(-dot(porch,porch)*.22)*.64+.57*exp(-dot(gate,gate)*.72);
   float path=min(abs(yard.x+.26*sin(yard.y*1.16)),abs(yard.y+.52*yard.x+.36*sin(yard.x*2.)));
   float walking=(1.-smoothstep(.27,.68,path+.24*(grain.g-.5)))*(1.-smoothstep(5.,10.,length(yard)));
   outgoingLight*=1.-.32*walking*(.65+.78*grain.g);
   outgoingLight+=vec3(.72,.281,.061)*glow*(.31+.57*polar);
  }
  // Broken slate under cornices. Sample the vertical face in metres.
  if(snowNormal.y<.91 && roadDist>5.){
   vec2 wall=vec2(ground.z+.39*ground.x,ground.y+.13*ground.z);
   vec3 seam=texture2D(crust,wall*vec2(.026,.092)).rgb;
   float grain=texture2D(crust,wall*vec2(.13,.42)).g;
   vec2 uvRock=wall*vec2(.114,.17)+.018*seam.rg;
   float bed=texture2D(terrainDetail,uvRock).b;
   float chips=texture2D(terrainDetail,uvRock*3.61).b;
   float stone=1.-smoothstep(.58,.89,snowNormal.y+.27*(bed-.5)+.13*(grain-.5));
   float strata=.038+.63*bed*bed+.12*chips+.085*grain;
   vec3 faceColor=outgoingLight*vec3(.82,.89,.99)*strata;
   if(glacierSide>.01){
    float bands=sin(wall.y*2.8+seam.b*4.+.31*wall.x);
    float vein=smoothstep(.62,1.1,seam.g+.09*chips+.17*bands);
    vec3 blueIce=mix(vec3(.052,.39,.61),vec3(.63,.92,.98),vein+.26*grain);
    vec2 fissure=texture2D(terrainDetail,wall*vec2(.064,.016)+.008*seam.rg).gb;
    float cleft=1.-smoothstep(.14,.39,fissure.y);
    float strataIce=sin(1.2*wall.y+.21*wall.x+2.7*seam.r);
    vec3 glacial=mix(vec3(.026,.134,.303),blueIce,.23+.43*seam.r+.046*bands+.083*strataIce);
    glacial*=.87+.28*fissure.x-.45*cleft;
    glacial+=vec3(.23,.38,.41)*smoothstep(.76,.98,vein+.29*grain);
    faceColor=mix(faceColor,glacial*(.58+.42*lit)*mix(vec3(1.),vec3(.12,.24,.4),polar),glacierSide);
   }
   outgoingLight=mix(outgoingLight,faceColor,stone);
  }
  // Integrate the incoming light through drifting powder between the
  // eye and the snow, using the same branch shadows as the ground.
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
  float backlit=smoothstep(.68,.995,dot(-eye,sunVector));
  if(backlit>.01 && fade>.05){
   vec3 base=vDirectionalShadowCoord[0].xyz;
   vec3 eyeCoord=(winterProjection*vec4(cameraPosition,1.)).xyz;
   float volume=0.;
   for(int i=0;i<5;i++){
    vec3 ray=mix(base,eyeCoord,(float(i)+.5)*.2);
    volume+=texture2DCompare(directionalShadowMap[0],ray.xy,ray.z-.0006);
   }
   outgoingLight+=mix(vec3(.014,.007,.003),vec3(.001,.003,.006),polar)*volume*backlit*fade
    *smoothstep(4.,19.,length(ground-cameraPosition))*(.65+gust);
  }
  #endif
  outgoingLight*=1.-shadeAmount*vec3(.23,.19,.13);
  vec3 overcast=diffuseColor.rgb*vec3(.515,.655,.762)*skylight*(.84+.16*slopeLight)*(1.-vec3(.46,.38,.275)*shadeAmount);
  float windLight=clamp(dot(bankFace.xz,vec2(.52,.85)),-.38,.38);
  overcast*=1.+(1.-openLake)*windLight*vec3(.96,.78,.52);
  overcast+=vec3(.02,.023,.027)*sheen*(1.-shadeAmount);
  outgoingLight=mix(outgoingLight,overcast+vec3(1.02,.43,.124)*warmth,storm*.95);
  // Approximate diffuse transport with the local lip profile. Keep
  // blue skylight in shadow and let only fixed ice facets sparkle.
  float snowCover=(1.-openLake)*(1.-glacierSide);
  float exposure=(1.-shadeAmount)*snowCover;
  float transmission=thinRim*(.44+.56*max(0.,dot(-eye,sunVector)));
  vec3 scatterColor=mix(vec3(1.,.79,.56),vec3(.67,.86,1.),max(polar,storm));
  outgoingLight*=1.-trackShade*vec3(.31,.23,.13)*snowCover;
  outgoingLight+=vec3(.009,.024,.054)*snowCover*shadeAmount*(1.-.77*polar);
  outgoingLight+=scatterColor*transmission*exposure*(.23-.17*polar);
  outgoingLight+=storm*exposure*vec3(.81,.92,1.)*glint*1.34;
  // Low winter light wraps around wind lips. The sky contributes
  // mostly at grazing angles and is occluded below the canopy.
  float grazing=pow(1.-clamp(dot(eye,ridge),0.,1.),3.);
  float skyAccess=clamp(diffuseColor.b*1.18-.2,0.,1.)*(1.-.82*shadeAmount);
  vec3 reflection=mix(skyTint,warmSky,.14+.66*horizonGlow);
  reflection=mix(reflection,vec3(.61,.75,.91),storm);
  float valleyLight=smoothstep(.22,.79,dot(ridge,sunVector));
  outgoingLight+=reflection*skyAccess*(.018+.115*grazing+.043*compact)*(snowCover+.65*openLake);
  outgoingLight+=storm*exposure*valleyLight*vec3(.089,.062,.041)*(.51+.49*crest);
  outgoingLight+=skyTint*(.077+.046*windward)*shadeAmount*snowCover;
  // Partly buried runner furrows and staggered footfalls from earlier
  // crossings. Fade out at route junctions where coordinates diverge.
  float along=oldWay.y;
  float across=oldWay.x+.41*sin(along*.21)+.13*sin(along*.46);
  float footprint=max(fwidth(across),fwidth(along));
  float remnant=smoothstep(.31,.78,crest+.15*sin(.48*along))*
    (1.-smoothstep(.11,.38,footprint))*smoothstep(18.,43.,along)*snowCover;
  if(remnant>.001 && abs(across)<1.32){
   float rail=abs(across)-.327+.025*(pattern.r-.5);
   float width=.047+.55*footprint;
   float groove=1.-smoothstep(.0,width,abs(rail));
   float lip=1.-smoothstep(.0,width,abs(rail-.073));
   float side=sign(across);
   vec2 printUV=vec2(abs(across)-.61-.083*sin(along*3.8),fract(along*.82+.25*side)-.5);
   float pad=1.-smoothstep(.024,width+.043,length(printUV*vec2(1.,.68)));
   outgoingLight*=1.+remnant*(.097*lip-.255*groove-.165*pad);
  }
  if(abs(localSnow.x)<8.5 && localSnow.z<7. && localSnow.z> -9.){
   float contactShade=0.;
   for(int d=0;d<6;d++){
    vec4 baseDog=pawCenters[d];
    vec2 gap=ground.xz-baseDog.xy;
    if(dot(gap,gap)>1.6)continue;
    if(dot(baseDog.zw,baseDog.zw)<.01){
     contactShade=max(contactShade,.62*(1.-smoothstep(.055,.321,dot(gap,gap))));
     continue;
    }
    if(dot(yard,yard)<170.){
     vec2 body=vec2(dot(gap,baseDog.zw),dot(gap,vec2(-baseDog.w,baseDog.z)))*vec2(2.05,1.24);
     contactShade=max(contactShade,.29*exp(-dot(body,body)));
    }
    for(int k=0;k<4;k++){
     vec4 paw=pawPads[4*d+k];
     vec2 delta=ground.xz-paw.xy;
     vec2 axis=vec2(dot(delta,baseDog.zw),dot(delta,vec2(-baseDog.w,baseDog.z)));
     vec2 rel=axis*vec2(11.8,8.4)*paw.z;
     float rr=dot(rel,rel);
     float shadow=.44*(1.-smoothstep(.08,1.,rr))+.15*(1.-smoothstep(.25,3.6,rr));
     contactShade=max(contactShade,paw.w*shadow);
    }
   }
   outgoingLight*=1.-vec3(.93,.85,.68)*contactShade;
  }
  // Diffuse contact darkens beneath the deck and at the two steel soles.
  if(abs(localSnow.z)<2.2 && abs(localSnow.x)<1.4){
   float bed=(1.-smoothstep(.24,.74,abs(localSnow.x)))*(1.-smoothstep(.8,1.36,abs(localSnow.z+.22)));
   float sole=(1.-smoothstep(.026,.127,abs(abs(localSnow.x)-.395)))*(1.-smoothstep(1.29,1.49,abs(localSnow.z-.29)));
   float contact=1.-smoothstep(.01,.27,-localSnow.y);
   outgoingLight*=1.-vec3(.95,.88,.78)*contact*(.29*bed+.43*sole);
  }
  if(postCircle.w>0.){
   vec2 relative=ground.xz-postCircle.xy;
   float edgeDist=length(relative)-postCircle.z;
   if(abs(edgeDist)<4.){
    float band=abs(edgeDist);
    float line=1.-smoothstep(.12,.32,band);
    float bloom=exp(-2.8*band*band);
    vec3 gold=mix(vec3(1.15,.38,.025),vec3(1.43,.99,.38),line);
    outgoingLight=mix(outgoingLight,gold,(.68*bloom+.29*line)*postCircle.w);
   }
  }
  // Roll off bright snow without clipping the warm channel first.
  float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
  float excess=max(peak-.79,0.);
  outgoingLight*=1.-(excess-excess/(1.+4.*excess))/max(peak,.001);
  #include <opaque_fragment>
 `)

 shader.fragmentShader='uniform sampler2D frozen;uniform vec2 contactOrigin;varying vec2 oldWay;varying float glacierSide,openLake;varying vec2 snowZone;varying vec3 ground,bankNormal;uniform vec2 printCenter,historyOrigin;uniform sampler2D crust,terrainDetail,imprint,oldTracks,grainMap;uniform float gust,windShift,weatherTime;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec2 p=ground.xz;
  vec2 localPatch=abs(vec2(p.x,-p.y)-contactOrigin);
  if(snowZone.x<1.5 && max(localPatch.x,localPatch.y)<7.975)discard;

  float roadDist=12.; // Free roam has no pre-cut lane down the meridian.
  vec3 pattern=texture2D(crust,p*.071).rgb;
  float fresh=smoothstep(.04,.96,min(1.,snowZone.x)+.24*(pattern.g-.5));
  float crest=texture2D(crust,p*vec2(.0038,.014)).r;
  vec3 snowNormal=normalize(bankNormal);
  snowNormal*=sign(snowNormal.y);
  vec3 sunVector=snowLight;
  float sunlight=clamp(dot(snowNormal,sunVector)+.38,0.,1.);
  float track=roadDist-.5+(pattern.g-.5)*.008;
  float groove=exp(-pow(abs(track)*20.,2.));
  float lip=exp(-pow(abs(track-.077)*34.,2.));
  vec2 windAxis=vec2(p.x*.91-p.y*.414,p.y*.91+p.x*.414);
  vec2 driftUV=windAxis*vec2(.026,.038)+.044*texture2D(crust,p*.0025).rg;
  vec2 ripples=texture2D(crust,windAxis*vec2(.006,.022)+.002*pattern.gr).rg;
  // Derive the light-facing edges and the cool sheltered troughs
  // from one continuous height field, at two different scales.
  float rippleHeight=texture2D(terrainDetail,driftUV).r;
  vec2 rippleSlope=vec2(texture2D(terrainDetail,driftUV+vec2(.006,0.)).r,
                         texture2D(terrainDetail,driftUV+vec2(0.,.006)).r)-rippleHeight;
  float deposits=(1.-openLake)*smoothstep(.14,.83,crest+.28*ripples.r);
  // Map the wind-carved lips back into world coordinates, correcting
  // for the longer wavelength along the ridge.
  vec2 slopeWorld=mat2(.91,.414,-.414,.91)*(rippleSlope*vec2(.57,1.));
  float microRelief=1.-smoothstep(7.,26.,distance(ground,cameraPosition));
  snowNormal=normalize(snowNormal-vec3(slopeWorld.x,0.,slopeWorld.y)*deposits*(.18+.27*microRelief));
  sunlight=clamp(dot(snowNormal,sunVector)+.38,0.,1.);
  float windward=smoothstep(.32,.78,crest*.48+ripples.r*.52);
  vec3 packed=diffuseColor.rgb*(vec3(.96,.98,1.)-groove*vec3(.26,.18,.108)+lip*vec3(.096,.077,.057));
  vec3 freshSnow=mix(vec3(.28,.397,.616),vec3(1.155,.988,.864),smoothstep(.23,.81,sunlight));
  freshSnow*=.79+.17*crest+.06*pattern.b+.17*windward;
  freshSnow+=vec3(.013,.022,.05)*(1.-windward);
  float edgeShade=smoothstep(1.46,3.48,roadDist+crest*.49);
  packed*=mix(vec3(1.),vec3(.78,.85,.95),edgeShade);
  packed+=.047*(ripples.g-.5)+.029*(pattern.r-.5);
  diffuseColor.rgb=mix(packed,freshSnow*vColor.rgb,fresh);
  diffuseColor.rgb+=vec3(.065,.077,.084)*fresh*pow(clamp(1.-snowNormal.y,0.,1.),.68);

  float shade=texture2D(crust,p*.003+pattern.xy*.0013).g;
  vec3 eye=normalize(cameraPosition-ground);
  diffuseColor.rgb*=mix(vec3(.81,.87,1.),vec3(1.10,1.03,1.),shade);
  diffuseColor.rgb+=.045*(pattern.b-.5);
  // Runner scuffs run parallel to the bend. Wind ripples cross undisturbed banks.
  vec2 windUV=vec2(p.x*.112,p.y*.158+.042*p.x)+.092*vec2(crest,shade);
  float sastrugi=texture2D(terrainDetail,windUV).r-.5;
  float scuff=texture2D(terrainDetail,vec2(roadDist*.34+.009*crest,p.y*.225)).g-.5;
  float polished=1.-smoothstep(.045,.31,abs(track));
  float trough=deposits*(1.-smoothstep(.12,.55,rippleHeight))*(.42+.58*microRelief);
  diffuseColor.rgb*=1.-vec3(.125,.081,.025)*trough;
  diffuseColor.rgb*=1.+mix(scuff*(.14+.29*polished),sastrugi*(.058+.078*windward),fresh);
  diffuseColor.rgb*=1.-polished*(.043+.066*shade);
  vec3 halfway=normalize(eye+sunVector);
  vec4 grain=texture2D(grainMap,p*.112+vec2(.003,-.002)*crest);
  vec2 grit=texture2D(grainMap,mat2(.8,.6,-.6,.8)*p*.293).rg-.5;
  vec2 flecks=grain.rg-.5+grit*.64;
  float grainWeight=(1.-openLake)*microRelief;
  diffuseColor.rgb*=1.+.22*grainWeight*flecks.y;
  vec3 ridge=normalize(snowNormal+vec3(ripples.x-.5,0.,ripples.y-.5)*(.057+.069*fresh));
  // A diagonal crossing. Powder collects on the margins and in streaks
  // over blue ice, while pressure fissures catch grazing sunlight.
  float ice=0.;

  if(openLake>.01){
   ice=openLake*smoothstep(.79,.98,snowNormal.y);
   ice*=.94+.06*shade;
   // Broad bands of wind-scoured ice and narrower fingers of frost.
   // Warp the fine cracks so they do not tile across long crossings.
   // Warp the broad frost field off the world axes and interpolate
   // smoothly across texels to avoid a square grid on the open ice.
   vec2 cell=mat2(.84,.543,-.543,.84)*p*.131+.49*texture2D(crust,p*.0013).rg;
   vec2 f=fract(cell);
   vec2 floe=texture2D(crust,(floor(cell)+f*f*(3.-2.*f)+.5)/256.).rg;
   vec2 iceUV=p*vec2(.108,.063)+floe*.37;
   float crack=.18*(1.-smoothstep(.095,.294,texture2D(terrainDetail,iceUV).b));
   float powderBand=smoothstep(.58,.84,floe.x+.19*(rippleHeight-.5)+.16*(crest-.5));
   ice*=1.-.47*powderBand;
   float skyReflection=pow(1.-abs(dot(eye,snowNormal)),3.);
   vec3 glacier=vec3(.206,.443,.59)*(.78+.37*shade)+vec3(.43,.53,.62)*(skyReflection+.68*crack);
   diffuseColor.rgb=mix(diffuseColor.rgb,glacier,ice);
   ridge=normalize(mix(ridge,snowNormal,.76*ice));
   if(openLake>.01){
    vec3 reflected=reflect(-eye,ridge);
    // Fractures and trapped bubbles are fixed in the ice. Only the
    // reflection above this layer follows the viewing direction.
    vec2 slab=(p+.73*floe+.055*ripples)/18.;
    vec2 frontIce=texture2D(frozen,slab).rg;
    vec2 deepIce=texture2D(frozen,mat2(.77,.64,-.64,.77)*slab*.59+.31).rg;
    float bubbles=(frontIce.g+.36*deepIce.g)*microRelief;
    float seams=(frontIce.r+.38*deepIce.r)*(.24+.27*microRelief);
    vec3 below=mix(vec3(.014,.083,.145),vec3(.066,.31,.39),floe.g);
    below+=vec3(.32,.55,.62)*(seams+.46*bubbles)*(1.-powderBand*.81);
    below+=vec3(.25,.31,.36)*crack+vec3(.046,.067,.08)*shade;
    // The reflected sky is broken up by changing facet normals at the surface.
    float align=max(0.,dot(normalize(reflected.xz+.0001),normalize(sunVector.xz)));
    float streak=pow(align,116.)*exp(-3.7*abs(reflected.y-sunVector.y));
    float ribbon=.5+.5*sin(8.*reflected.x+.43*weatherTime+1.7*sin(5.*reflected.z-.26*weatherTime));
    vec3 sky=mix(vec3(.48,.57,.76),vec3(.13,.23,.46),smoothstep(.03,.66,reflected.y));
    sky+=mix(vec3(1.,.5,.22),vec3(1.),noon)*streak;
    sky=mix(sky,vec3(.05,.16,.36)+vec3(.04,.63,.54)*ribbon*ribbon+vec3(.44,.69,1.)*streak,polar);
    vec3 sheet=mix(below,sky,.16+.61*skyReflection);
    // Pale pressure ice along the waterline, with a darker seam where
    // drifting snow gives way to open blue ice.
    float littoral=openLake+.119*(pattern.g-.5)+.091*(grain.r-.5);
    float shallows=1.-smoothstep(.58,.97,littoral);
    sheet=mix(sheet,vec3(.127,.376,.423)+.18*deepIce.g+.12*floe.g,shallows*.74);
    float frostEdge=1.-smoothstep(.49,.82,littoral+.114*(ripples.r-.5));
    sheet=mix(sheet,vec3(.72,.859,.925)+.15*crack,frostEdge*.89);
    sheet*=1.-.17*exp(-92.*(littoral-.842)*(littoral-.842));
    diffuseColor.rgb=mix(diffuseColor.rgb,sheet,ice*.92);
    diffuseColor.rgb*=mix(vec3(.69,.83,.92),vec3(1.04,1.04,1.08),smoothstep(.25,.73,floe.y)*ice+1.-ice);
   }
  }
  float pressed=0.,thinRim=0.,trackShade=0.;
  vec2 worldMetres=vec2(ground.x,-ground.z);
  vec2 fromTeam=abs(worldMetres-printCenter);
  float edge=max(fromTeam.x,fromTeam.y);
  float oldSnow=texture2D(oldTracks,((worldMetres-historyOrigin)*2.+vec2(256.5,512.5))/vec2(512.,1024.)).r;
  diffuseColor.rgb*=1.-oldSnow*(1.-.91*openLake)*smoothstep(10.,14.,edge)*(1.-smoothstep(35.,77.,edge))*vec3(.34,.26,.17);
  if(edge<13.8){
   vec2 at=(worldMetres*32.+.5)/1024.;
   // Offset the floor of shallow prints away from the viewer. The
   // upper snow lip stays fixed, with a deeper recess in loose powder.
   float cutDepth=max(0.,texture2D(imprint,at).r-.251);
   at-=eye.xz*(.044*cutDepth*(1.-ice)/max(.35,eye.y))/32.;
   float depth=texture2D(imprint,at).r;
   vec2 texel=vec2(1./1024.,0.);
   vec2 slope=vec2(texture2D(imprint,at+texel).r-texture2D(imprint,at-texel).r,
                   texture2D(imprint,at+texel.yx).r-texture2D(imprint,at-texel.yx).r);
   float weight=(1.-smoothstep(10.,13.8,edge))*(1.-.94*ice);
   diffuseColor.rgb+=vec3(.19,.235,.26)*ice*(.37+.63*pattern.g)*max(0.,depth-.251)*(1.-smoothstep(10.,13.8,edge));
   pressed=(depth-.251)*weight;
   // Compare the lip with the depth on either side toward the key.
   // Thin, backlit rims transmit light, while the far wall cuts sky
   // exposure on the floor of the runner groove.
   vec2 lightStep=normalize(vec2(sunVector.x,-sunVector.z)+.0001)*texel.x*2.5;
   float facingCut=texture2D(imprint,at+lightStep).r-depth;
   float leeCut=texture2D(imprint,at-lightStep).r-depth;
   thinRim=smoothstep(.028,.24,facingCut)*smoothstep(-.08,.16,leeCut)*weight;
   trackShade=smoothstep(.05,.42,-facingCut)*smoothstep(.015,.31,pressed)*weight;
   ridge=normalize(ridge+vec3(slope.x,0.,-slope.y)*weight*1.16);
   diffuseColor.rgb*=1.-pressed*vec3(.68,.52,.32);
   diffuseColor.rgb+=max(0.,-pressed)*vec3(.39,.41,.5);
  }
  float compact=smoothstep(.042,.41,pressed);
  float powderWeight=grainWeight*(1.-.66*compact);
  // Soft asymmetric light on wind lips. Static world coordinates
  // keep the snow and its highlights anchored as the sled moves.
  float a=windAxis.x,b=-windAxis.y;
  float ph=b*3.62+.61*sin(a*1.59+b*.8)+1.73*sin(a*.41+b*.63);
  float strength=(1.-openLake)*(1.-compact)*(1.-smoothstep(6.,25.,distance(ground,cameraPosition)));
  float tilt=(.052*cos(ph)+.024*cos(2.*ph+.7))*strength;
  ridge=normalize(ridge+vec3(.414,0.,.91)*tilt);
  vec3 bankFace=ridge;
  ridge=normalize(ridge+vec3(flecks.x,0.,flecks.y)*powderWeight*.32);
  float shine=max(0.,dot(ridge,halfway));
  float frost=pow(1.-clamp(dot(eye,ridge),0.,1.),3.);
  float sheen=pow(shine,mix(40.,136.,compact));
  // Fixed tilts, a moving half vector and a filtered footprint keep
  // glints attached to the sunlit side of a drift as the camera turns.
  // Unweight the orientation after filtering to avoid bright rings at the edges.
  float angle=6.28318*grain.a/max(grain.b,.01);
  vec3 facet=normalize(bankFace+vec3(cos(angle),0.,sin(angle))*(.09+.83*pattern.g));
  float sparkle=smoothstep(.948,.999,dot(facet,halfway));
  float glint=sparkle*sparkle*smoothstep(.053,.51,grain.b)*powderWeight;
  // Broad sky sparkle between the sharper sun flashes, attenuated
  // by the pixel footprint so distant crystals cannot strobe.
  float pin=smoothstep(.51,.89,grain.b)*smoothstep(.81,.985,dot(facet,eye));
  glint+=pin*powderWeight*.57;
  vec3 reflectedSky=reflect(-eye,bankFace);
  float horizonGlow=pow(max(0.,dot(reflectedSky,sunVector)),9.);
  float broad=pow(max(0.,dot(bankFace,halfway)),16.);
`)
}
// Sample the same cross sections that are drawn. This includes the changing
// shoulder width, with a flat baseline across the narrow runner grooves.
function snowHeight(X,d){return worldSurface(X,d)}
// Build individual spruce silhouettes from drooping limbs, sprays of needles and snow.
function spruce(kind){
 return texture(768,(c,n)=>{
 c.lineCap='round'
 function twig(x,y,X,Y,width,color){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
 }
 twig(384,760,384,30,14,'#493e46')
 let density=[110,76,146,92,52,128][kind]
 for(let j=0;j<density;j++){
 let t=1-j/density,y=18+t*[605,466,642,551,535,612][kind],a=j%2?1:-1
 let length=(32+300*t**[.76,.41,1.1,.68,.5,.92][kind])*(.46+rand()*.54),drop=(.1+kind*.054+rand()*.27)*length
 let X=384+a*length,Y=y+drop
 twig(384,y,X,Y,6,'#233846')
 for(let k=0;k<28;k++){
 let u=k/28,x=384+a*length*u,b=y+drop*u,sz=(8+rand()*46)*(.45+t*.55)*(1-u*.42)
 twig(x,b,x+a*sz*.68,b+sz,sz*.46,'#193645')
 twig(x,b,x+a*sz,b+sz*.64,sz*.34,'#294653')
 for(let q=0;q<5;q++)twig(x,b,x+a*sz*rand(),b+sz*rand()*1.3,2,'#203b49')
 }
 if(rand()<[.85,.36,.98,.59,.24,.79][kind]){
 let snowy=rand()*.7+.3
 for(let k=0;k<22;k++){
 let u=k/22,x=384+a*length*u,b=y+drop*u,sz=(7+rand()*17)*(.4+t*.6)*snowy
 twig(x,b,x+a*sz*1.5,b+sz*.57,sz*1.6,'#9aafc9')
 twig(x,b-sz*.42,x+a*sz*1.5,b,sz*.96,a<0?'#fff1e3':'#dbe6fa')
 }}
 }
 })
}

function birch(kind){
 return texture(768,(c,n)=>{
 c.translate(n*.5,n);c.scale(.85,.85);c.translate(-n*.5,-n)
 c.lineCap='round'
 function branch(x,y,len,ang,w,level){
  let X=x+len*sin(ang),Y=y-len*cos(ang)
  function stroke(dx,color,size){
   c.beginPath();c.moveTo(x+dx,y);c.lineTo(X+dx,Y);c.strokeStyle=color;c.lineWidth=size;c.stroke()
  }
  stroke(0,w<3?'#776b75':'#453b41',w+1)
  if(abs(ang)>.42&&w>1){
   c.beginPath();c.moveTo(x,y-w*.4);c.lineTo(X,Y-w*.4)
   c.strokeStyle=ang<0?'#e2e8ee':'#fff2e3';c.lineWidth=w*.74+1;c.stroke()
  }
  if(w>2)stroke(-w*.12,kind===2?'#987960':'#eadfce',w*.73)
  if(level>0){
   branch(X,Y,len*.76,ang*.77+(rand()-.5)*.46,w*.79,level-1)
   branch(X,Y,len*(.52+.43*rand()),ang+(rand()<.5?-1:1)*(.31+rand()*.64),w*.56,level-1)
  }
 }
 for(let j=0;j<=kind;j++){
 let x=384+(j===0?0:j===1?104:-118),y=768,k=j?.75:1
 for(let i=0;i<15;i++){
 let a=(rand()-.5)*.21+(j===0?0:j===1?.19:-.19)
 branch(x,y,41*k,a,17-i,0)
 c.fillStyle='#39353e';c.fillRect(x-6,y-18,rand()*12,4)
 y-=41*k*cos(a);x+=41*k*sin(a)
 if(i>2)branch(x,y,(58+rand()*61)*(1-i*.034),i%2?.85:-.85,7-i*.3,6)
 }
 branch(x,y,48,0,4,5)
 }
 })
}
// Fade whole foreground instances together, including trunk and branches.
// The camera never has to climb to the top of a tree to see the team.
const sightLine={value:new T.Vector4()}
function fadeForeground(shader){
 shader.uniforms.sightLine=sightLine
 shader.vertexShader='uniform vec4 sightLine; varying float lensVisibility;\n'+shader.vertexShader.replace('#include <project_vertex>',`
  #include <project_vertex>
  vec3 armToLens=cameraPosition-sightLine.xyz;
  vec3 centreToTarget=instanceMatrix[3].xyz-sightLine.xyz;
  float alongLens=clamp(dot(centreToTarget.xz,armToLens.xz)/max(.001,dot(armToLens.xz,armToLens.xz)),0.,1.);
  vec3 separation=centreToTarget-armToLens*alongLens;
  float padding=length(instanceMatrix[0].xyz)*.43;
  float horizontal=smoothstep(padding+.26,padding+1.62,length(separation.xz));
  float above=smoothstep(.45,.63,-separation.y/max(.2,length(instanceMatrix[1].xyz)));
  lensVisibility=mix(1.,max(horizontal,above),sightLine.w);
 `)
 shader.fragmentShader='varying float lensVisibility;\n'+shader.fragmentShader.replace('#include <dithering_fragment>',`
  if(lensVisibility<.01)discard;
  gl_FragColor.a*=lensVisibility;
  #include <dithering_fragment>
 `)
}
const firs=Array.from({length:9},(_,i)=>new T.MeshBasicMaterial({map:i<6?spruce(i):birch(i-6),alphaTest:i<6?.32:.105,transparent:true,side:T.DoubleSide}))
// Distant conifers recede into blue valley haze before disappearing.
for(let mat of firs){
 mat.forceSinglePass=true
 mat.onBeforeCompile=shader=>{
 terrainFocus(shader)
 shader.uniforms.windTime=weatherTime;shader.uniforms.polar=polar;shader.uniforms.treeLight={value:lightAxis}
 shader.vertexShader='uniform float windTime;uniform vec3 treeLight;varying vec3 branchLight; varying float treeAcross; varying float treeRange,treeHeight;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
  vec3 transformed=position;
  vec2 offset=cameraPosition.xz-instanceMatrix[3].xz;
  treeRange=length(mix(cameraPosition.xz,sledXZ,flight)-instanceMatrix[3].xz);
  treeHeight=instanceMatrix[3].y+position.y*instanceMatrix[1].y;
  // Fixed radial sprays. Transform their normals with the tree's planted
  // azimuth, never the view vector. The depth pass uses the same geometry.
  vec2 face=normalize((mat3(instanceMatrix)*normal).xz);
  vec2 side=normalize((mat3(instanceMatrix)*vec3(position.x,0.,position.z)).xz+.00001);
  treeAcross=2.*(uv.x-.5);
  float faceOn=abs(dot(normalize(offset+.0001),face));
  branchLight=vec3(dot(treeLight.xz,side)*abs(treeAcross),faceOn,position.y+.5);
  float wind=sin(instanceMatrix[3].x*.4+windTime*1.4)+.54*sin(windTime*.85+instanceMatrix[3].z*.51);
  transformed.x+=wind*.006*pow(position.y+.5,2.);
 `)
 shader.fragmentShader='uniform float polar;varying vec3 branchLight; varying float treeAcross;varying float treeRange,treeHeight;\n'+shader.fragmentShader.replace('#include <fog_fragment>',`
  float veil=smoothstep(103.,150.,treeRange);

  if(veil>=.999||treeRange<.62)discard;gl_FragColor.a=smoothstep(.07,.66,gl_FragColor.a)*(1.-veil)*smoothstep(.62,1.92,treeRange);

  float lateral=treeAcross;
  float height=branchLight.z;
  float bank=clamp(abs(lateral)*(1.+height),0.,1.);
  // Thin edge-on sprays fade before they can form a dark centre seam.
  gl_FragColor.a*=.78+.22*smoothstep(.015,.29,branchLight.y);
  float incidence=branchLight.x+.07;
  float direct=smoothstep(-.46,.77,incidence+height*.37);
  float rim=smoothstep(.51,.97,bank)*max(0.,-branchLight.x);
  float tip=smoothstep(.26,.95,height);
  vec3 sideTone=mix(vec3(.655,.747,.948),vec3(1.21,1.04,.888),direct);
  sideTone+=vec3(.34,.184,.072)*rim*tip;
  vec3 nightTone=mix(vec3(.19,.303,.51),vec3(.448,.593,.817),direct+.2*rim);
  gl_FragColor.rgb*=mix(sideTone,nightTone,polar)*(.85+.18*tip);
  vec3 canopy=vec3(.43,.55,.68)*(.61+.54*tip+.2*direct)*(1.-polar*.51);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,canopy,.48*flight);
 
  float depth=treeRange-8.*smoothstep(.4,12.,treeHeight);
  float air=smoothstep(min(fogNear,60.),fogFar,depth);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,air);
 `)
 fadeForeground(shader)
 }
}
const atlas=new T.TextureLoader().load('spruce.png',map=>{
 map.colorSpace=T.SRGBColorSpace
 for(let [index,tile] of [[0,0],[1,3],[2,2],[3,1],[4,1],[5,0]]){
  let tex=map.clone()
  tex.repeat.set(.247,1);tex.offset.set(.25*tile+.001,0)
  firs[index].map.dispose()
  firs[index].map=tex;firs[index].needsUpdate=true
 }
})
const cards=new T.PlaneGeometry()
// Needle detail grows out from a shared axis instead of turning as a
// single image. The six halves are splayed at slightly unequal angles.
const sprays3D=(()=>{
 const g=new T.BufferGeometry(),p=[],uv=[],index=[]
 for(let i=0;i<6;i++){
  const a=i*PI/3+.09*sin(i*4.7),edge=i%2
  for(let j=0;j<=8;j++){
   const y=j/8-.5,r=.51*(1+.067*cos(j*3+i)+.085*sin(i*2.45))
   const bow=.008*sin(j*.61)
   const dy=(.052*sin(i*4.6)+.033*sin(j*2+i))*sin(j*PI/8)
   p.push(bow-.049*cos(a),y,-.049*sin(a),r*cos(a),y+dy,r*sin(a))
   uv.push(.5+(edge?-.046:.046),y+.5,edge,y+.5)
   const b=p.length/3-2
   if(j<8)index.push(b,b+1,b+2,b+1,b+3,b+2)
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals();return g
})()
// Low-poly load-bearing limbs and snow shelves share one instanced mesh.
function spruceSkeleton(variant){
 const g=new T.BufferGeometry(),p=[],colors=[]
 function tri(a,b,c,tint){
  const rgb=new T.Color(tint)
  p.push(...a,...b,...c)
  for(let i=0;i<3;i++)colors.push(rgb.r,rgb.g,rgb.b)
 }
 // Buttressed base with fluted bark and short, snapped lower limbs.
 function trunk(i,t){
  const a=i*PI/7,r=(.006+.025*(1-t)+.022*(1-t)**14)*(1+.093*sin(5*a+variant))
  return [r*cos(a),t*1.055-.55,r*sin(a)]
 }
 for(let i=0;i<14;i++)for(const [u,v] of [[0,.09],[.09,.25],[.25,1]]){
  const a=trunk(i,u),b=trunk(i+1,u),c=trunk(i,v),d=trunk(i+1,v)
  const bark=[0x594034,0x493329,0x49322a,0x604336,0x533a2d][(i+variant)%5]
  tri(a,c,b,bark);tri(b,c,d,bark)
 }
 for(let j=0;j<(variant===2?21:11);j++){
  const t=(j+1)/22,a=j*2.4+.37*sin(8*j+variant),y=-.39+.43*t
  const len=.043+.04*(.5+.5*cos(7*j+variant))
  const v=(i,f)=>{
   const r=.006*(1-.77*f),w=r*cos(i*PI/2),d=f*len
   return [d*cos(a)-w*sin(a),y+r*sin(i*PI/2)+d*(.31*sin(j)-.18),d*sin(a)+w*cos(a)]
  }
  for(let i=0;i<4;i++){
   const color=i<2&&j%3===1?0xa2aaba:0x49372e
   tri(v(i,0),v(i,1),v(i+1,0),color)
   tri(v(i+1,0),v(i,1),v(i+1,1),color)
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.computeVertexNormals()
 return g
}
// Tapered, branching stems share a single vertex-coloured mesh per
// species. Winter willow grows in stools, birch forks higher up.
function winterStems(shrub,fallen=false,form=0){
 const pos=[],rgb=[],idx=[]
 let seed=shrub?1729:5137+form*3181
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const V=T.Vector3
 function limb(p,q,r,t,color,sides=3){
  const d=q.clone().sub(p).normalize()
  const u=new V(0,0,1).cross(d).normalize(),v=d.clone().cross(u)
  const start=pos.length/3,c=new T.Color(color)
  for(let i=0;i<sides;i++){
   const angle=i*2*PI/sides
   const n=u.clone().multiplyScalar(cos(angle)).addScaledVector(v,sin(angle))
   for(const [point,width] of [[p,r],[q,t]]){
    pos.push(...point.clone().addScaledVector(n,width).toArray())
    const shade=.77+.31*rand()
    rgb.push(c.r*shade,c.g*shade,c.b*shade)
   }
   const a=start+i*2,b=start+(i+1)%sides*2
   idx.push(a,b,a+1,a+1,b,b+1)
  }
 }
 // A snapped spruce limb half buried in powder with a drift along
 // the upper edge, surrounded by dry seed heads.
 if(fallen){
  const start=new V(-.61,-.07,0),end=new V(.52,.15,.21)
  limb(start,end,.073,.023,0x48332c,6)
  limb(start.clone().setY(.006),end.clone().setY(.18),.089,.021,0xcddbec,6)
  for(let i=0;i<8;i++){
   const a=start.clone().lerp(end,.26+.09*i)
   const tip=a.clone().add(new V(.16,.04+.22*rand(),(i%2?1:-1)*(.15+.19*rand())))
   limb(a,tip,.021,.004,0x493934)
   limb(a.clone().lerp(tip,.58),tip.clone().add(new V(-.076,.09,.033)),.008,.002,0x725445)
  }
  for(let i=0;i<14;i++){
   const a=new V(rand()*.36-.4,-.09,.27+rand()*.21)
   const b=a.clone().add(new V(.33*rand(),.21+.41*rand(),.12*rand()))
   limb(a,b,.009,.004,0x916243)
   limb(b,b.clone().add(new V(.04,.072,.02)),.018,.004,0xbe955e)
  }
 }
 // Small windfalls, shed needles and a split stump within the tree's
 // collision footprint. Root ends taper down through the snow.
 if(shrub&&form===3){
  const at=(a,d,y)=>new V(d*cos(a),y,d*sin(a))
  for(let i=0;i<6;i++){
   const angle=i*2.4+rand()*.5
   const foot=at(angle,.17,.09),knee=at(angle+.24,.34,.054)
   limb(foot,knee,.085,.051,0x574037,6)
   limb(knee,at(angle-.15,.56+rand()*.33,-.094),.054,.012,0x493325,5)
  }
  for(let i=0;i<27;i++){
   const angle=i*2.4,r=.35+rand()*.49
   const p=at(angle,r,.014+.008*rand())
   const q=p.clone().add(at(rand()*6.28,.038+.054*rand(),-.008))
   limb(p,q,.006,.001,i%3?0x655332:0x364236)
  }
  const top=at(2,.52,.32)
  limb(at(2,.55,-.16),top,.134,.089,0x563c2c,9)
  for(let i=0;i<8;i++){
   const angle=i*PI/4
   limb(top.clone().add(at(angle,.068,-.061)),top.clone().add(at(angle,.079,.023+.098*rand())),.028,.006,0xae8053)
  }
  limb(top,top.clone().add(new V(.003,.06,0)),.089,.004,0xe4edf5,8)
 }
 if(!shrub){
  // Grow the scaffold from continuous tapered leaders. Each primary
  // branch splits into ascending shoots and trailing copper twigs.
  const fork=form===1?.22:form===2?.43:.58
  // A tapered strip for each fine twig. Changing the branch plane
  // keeps an airy silhouette without cylinders around hair-thin tips.
  function sprayTip(p,q,a,r,t){
   const id=pos.length/3,x=cos(a),z=sin(a)
   pos.push(p.x-r*x,p.y,p.z-r*z,p.x+r*x,p.y,p.z+r*z,q.x-t*x,q.y,q.z-t*z)
   rgb.push(.108,.062,.043,.118,.068,.045,.159,.08,.048)
   idx.push(id,id+1,id+2)
   if(t){
    pos.push(q.x+t*x,q.y,q.z+t*z)
    rgb.push(.149,.075,.046)
    idx.push(id+1,id+3,id+2)
   }
  }
  function twig(p,a,len,fall){
   let point=p
   const bend=.29+.46*rand(),axis=a+1.3+rand()
   for(let i=0;i<4;i++){
    const t=i/4,r=.00165*(1-t)
    const tip=point.clone().add(new V(len*cos(a)*(.31-.18*t),len*(fall*.79-bend*t),len*sin(a)*(.31-.18*t)))
    if(i<2)limb(point,tip,r,r-.0004,0x614636)
    else sprayTip(point,tip,axis,r,i===3?0:r-.0004)
    if(i===2&&rand()<.21){
     const end=tip.clone().add(new V(.002,-.012*rand()-.005,.001))
     limb(tip,end,.0018,.0011,0x885231)
    }
    if(i&&rand()>.31){
     const b=a+(i%2?1:-1)*(.45+rand())
     sprayTip(point,point.clone().add(new V(.49*len*cos(b),(.21+fall-.41*t)*len,.49*len*sin(b))),b+1.38,.001,0)
    }
    point=tip;a+=.44*(rand()-.5)
   }
  }
  function bough(p,a,len,t){
   const rise=.13+t*.67+rand()*.33,arc=.45+rand()*.48
   let q=p,dir=a
   for(let j=0;j<7;j++){
    const u=j/7
    dir+=.29*(rand()-.5)+.096*sin(j*.87+a)
    const b=q.clone().add(new V(cos(dir),rise+arc*(u-.25)+.19*(rand()-.5),sin(dir)).multiplyScalar(len/7))
    const size=.0056-.0044*u
    limb(q,b,size,size-.00063,j<2?0x978982:0x59463b,j<3?6:4)
    if(j<5&&rand()>.26){
     const up=new V(0,size*.78,0)
     limb(q.clone().add(up),b.clone().add(up),size*.86,size*.6,0xe6edf3)
    }
    if(j>0&&(j%2===0||rand()<.41)){
     const angle=dir+(j%2?1:-1)*(.57+rand()*.79)
     const reach=len*(.28+.27*rand())*(1-.4*u)
     const mid=b.clone().add(new V(.53*cos(angle),rand()*.28,.53*sin(angle)).multiplyScalar(reach))
     const end=mid.clone().add(new V(.47*cos(angle+.23),.13+rand()*.46,.47*sin(angle+.23)).multiplyScalar(reach))
     limb(b,mid,.0026,.0018,0x60483b)
     limb(mid,end,.0018,.0012,0x563e34)
     twig(mid,angle-.8,reach*.83,.14-rand()*.33)
     twig(end,angle+.42,reach*1.14,rand()*.48-.18)
     twig(end,angle-.39,reach*(.95+.6*rand()),rand()*.46-.33)
    }
    q=b
   }
   a=dir
   twig(q,a,len*.45,.23)
   twig(q,a+.8,len*(.37+.38*rand()),-.08-.24*rand())
  }
  const spine=[new V(0,-.56,0)]
  for(let k=0;k<2;k++){
   const at=k?Math.floor(fork*15):0
   const count=k?13-at:15
   const lean=(k?-.021:.002)+.015*(rand()-.5)
   let p=spine[at],a=rand()*PI*2
   for(let i=1;i<=count;i++){
    const t=i/count,y=(at+i)/15
    const q=p.clone().add(new V(lean+.010*sin(i*.7+form),.066+.008*rand(),.011*sin(i+form)+.009*(rand()-.5)))
    const radius=f=>(k?.010:.0158)*(1.09-f)**.86
    limb(p,q,radius(t-1/count),radius(t),y<.13?0x665849:y>.82?0x817064:0xece4d6,8)
    if(!k)spine.push(q)
    if(y>.26&&y<.99&&(!k||i%4!==0)){
     a+=2.4+.85*(rand()-.5)
     const len=(.09+.12*sin(PI*y))*(.65+.51*rand())*(k?.68:1)
     bough(q,a,len,y)
    }
    if(i===count)twig(q,a,.077,.46)
    p=q
   }
  }
 }
 const count=fallen||!shrub||form===3?0:9
 for(let k=0;k<count;k++){
  const a=k*2.4,spread=.18+.35*rand(),h=.45+.52*rand()
  let p=new V(0,-.56,0)
  for(let i=1;i<=3;i++){
   const f=i/3
   const q=new V(spread*f*cos(a)+.025*rand(),-.53+h*f,spread*f*sin(a)+.021*rand())
   limb(p,q,.014*(1.14-f+1/3),.014*(1.14-f),0x773b2b)
   const angle=2.4*i+a+rand(),len=.19*(1.34-f)*(.69+.54*rand())
   const branch=q.clone().add(new V(len*cos(angle),len*.55,len*sin(angle)))
   limb(q,branch,.008,.0028,0x91492e)
   if(rand()>.29){
    const lift=new V(0,.006,0)
    limb(q.clone().add(lift),branch.clone().add(lift),.008,.004,0xe3ebf5)
   }
   for(let j=-1;j<=1;j++){
    const az=angle+j*.68
    const end=branch.clone().add(new V(.52*len*cos(az),.047+.086*rand(),.52*len*sin(az)))
    limb(branch,end,.0045,.0007,0xab5832)
    if(rand()<.23)limb(end,end.clone().add(new V(.008,.024,.012)),.014,.006,0x9e3220,4)
   }
   p=q
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
const rootBed=winterStems(true,false,3),fallenSpray=winterStems(true,true),willow=winterStems(true),silverBirch=[0,1,2].map(i=>winterStems(false,false,i))
const woodCores=[spruceSkeleton(0),spruceSkeleton(1)]
const corePaint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
// Slender bark fissures stay fixed to the stem as the camera moves.
corePaint.onBeforeCompile=shader=>{
 shader.uniforms.barkNoise={value:weatherNoise}
 shader.uniforms.barkGrain={value:terrainDetail}
 shader.vertexShader='varying vec3 barkPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  barkPos=(instanceMatrix*vec4(position,1.)).xyz;
 `)
 shader.fragmentShader='varying vec3 barkPos;uniform sampler2D barkGrain,barkNoise;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec2 uvWood=vec2(dot(barkPos.xz,vec2(.71,.59)),barkPos.y);
  vec2 grain=texture2D(barkGrain,uvWood*vec2(.37,.071)).rg;
  // Broken transverse lenticels on pale bark, not bands around the trunk.
  if(vColor.r>.46 && vColor.r>vColor.b){
   vec2 uv=vec2(barkPos.x+.72*barkPos.z,barkPos.y+.014*grain.x);
   vec2 flake=texture2D(barkNoise,uv*vec2(.038,.24)).rg;
   float scars=smoothstep(.63,.87,flake.r+.21*(grain.y-.5));
   float peel=smoothstep(.68,.92,texture2D(barkNoise,uv*vec2(.023,.046)).r);
   diffuseColor.rgb*=1.-.84*max(scars,.92*peel);
  }
  diffuseColor.rgb*=.54+.57*grain.x+.46*grain.y;
 `)
}
// Each spruce carries drooping, curved fans of needles. Snow builds up
// down the central stem while individual tips remain dark and ragged.
const needlesMap=texture(384,(c,n)=>{
 let state=512
 const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
 c.lineCap='round'
 function stroke(x,y,X,Y,w,color){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=color;c.stroke()
 }
 for(let i=0;i<39;i++){
  const sign=i%2?1:-1,t=i/39,x=n*.5+7*sin(t*11),y=n*(1-t*.94)
  const X=x+sign*(32+132*sin(PI*(.25+.74*t)))*(.72+.29*random()),Y=y-13-57*random()*(1-t)
  stroke(x,y,X,Y,5,'#333f39')
  for(let k=0;k<90;k++){
   const u=random(),a=x+(X-x)*u,b=y+(Y-y)*u
   stroke(a,b,a+sign*(4+random()*21),b-18+31*random(),1.2+random()*2.5,k%2?'#203e38':'#4c6965')
  }
  for(let k=0;k<16;k++){
   const u=k/18,a=x+(X-x)*u,b=y+(Y-y)*u,r=(3+(1-u)*13)*(.57+.62*random())
   const gradient=c.createLinearGradient(a,b-r,a,b+r)
   gradient.addColorStop(0,'#fffdf4');gradient.addColorStop(.54,'#d4e2f2');gradient.addColorStop(1,'#839cb4')
   c.fillStyle=gradient;c.beginPath();c.ellipse(a,b,r*(.7+.6*random()),r*.79,0,0,PI*2);c.fill()
  }
 }
})
const branchPaint=new T.MeshLambertMaterial({map:needlesMap,vertexColors:true,side:T.DoubleSide,alphaTest:.42})
branchPaint.onBeforeCompile=shader=>{
 Object.assign(shader.uniforms,{gust,weatherTime})
 shader.vertexShader='uniform float gust,weatherTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
  vec3 transformed=position;
  vec3 centre=instanceMatrix[3].xyz;
  twigWorld=(instanceMatrix*vec4(position,1.)).xyz;
  vColor.rgb*=mix(vec3(.79,.88,.96),vec3(1.06,1.03,1.),.5+.5*sin(centre.x*3.7+centre.z));
 `)
 shader.uniforms.branchSnow={value:weatherNoise}
 shader.vertexShader='varying vec3 twigWorld;\n'+shader.vertexShader
 shader.fragmentShader='uniform sampler2D branchSnow;varying vec3 twigWorld;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec2 bough=twigWorld.xz+twigWorld.y*vec2(.37,.71);
  vec2 flakes=texture2D(branchSnow,bough*.019).rg;
  float cover=smoothstep(.26,.71,flakes.r*.73+.27*flakes.g);
  float tip=smoothstep(.06,.46,diffuseColor.b);
  diffuseColor.rgb*=mix(vec3(.45,.61,.66),vec3(1.14,1.11,1.08),cover*(.64+.36*tip));
  diffuseColor.rgb+=vec3(.014,.027,.028)*(1.-tip)*cover;
 `)
}
const rimePaint=new T.MeshLambertMaterial({vertexColors:true})
function crown(variant,windward=false){
 const snow=[],tints=[],faces=[]
 // Scalloped snow follows the same sag and lateral bend as the needle spray.
 function mantle(a,base,radius,fall,j,load){
  const ca=cos(a),sa=sin(a),start=snow.length/3
  const span=.56+.18*cos(j*13.5),offset=.15+.08*sin(j*3.)
  for(let i=0;i<=8;i++){
   const f=i/8,u=offset+span*f,r=radius*u
   const shape=Math.sqrt(Math.max(0,sin(PI*f)))*(.86+.14*sin(j+i*2.4))
   const y=base-radius*(u*fall+.125*sin(PI*u)+.078*u*u)
   for(let k=0;k<7;k++){
    const theta=PI*(k/5-.1)
    const w=radius*(.073*u*u*sin(a*3)+.119*shape*cos(theta)*(.92+.17*cos(i*2+k)))
    const rise=radius*shape*(.048*load*sin(theta)-.023*abs(cos(theta)))
    snow.push(r*ca-w*sa,y+rise,r*sa+w*ca)
    const light=(.36+.38*u+.067*cos(j*2.7))*(.76+.24*sin(theta))
    tints.push(.85*light,.92*light,light)
    const b=start+i*7+k
    if(i&&k)faces.push(b-8,b-1,b,b-8,b,b-7)
   }
  }
 }
 const points=[],colors=[],tex=[],indices=[],distantIndices=[]
 // Each limb has a curved spine and independently drooping sprays.
 // Darker inner needles and lighter tips give the canopy depth in fog.
 const layers=windward?40:51
 function spray(ox,oy,oz,a,radius,fall,width,load,side){
  const ca=cos(a),sa=sin(a),steps=side?3:5
  // Keep each original limb and its UVs, but span the curve with
  // two sections when its smaller folds are subpixel.
  const start=points.length/3,mid=start+(side?3:6),end=start+steps*3
  distantIndices.push(start,mid,mid+2,start,mid+2,start+2,mid,end,end+2,mid,end+2,mid+2)
  for(let k=0;k<=steps;k++)for(let l=-1;l<=1;l++){
   const u=k/steps,r=u*radius
   const w=l*width*(.14+.78*sin(PI*u)+.11*u)+radius*.073*u*u*sin(a*3.)
   const y=oy-radius*(u*fall+.125*sin(PI*u)+.078*u*u+
    abs(l)*(.04+.098*u+.045*sin(a*8+k))+.034*l*cos(a))
   points.push(ox+r*ca-w*sa,y,oz+r*sa+w*ca)
   tex.push(.5+.5*l,u)
   const tint=load*(.46+.62*u)*(1-.21*abs(l))
   colors.push(tint*(.83+.17*u),tint*(.92+.08*u),tint)
   const b=points.length/3-1
   if(k&&l>-1)indices.push(b-4,b-3,b,b-4,b,b-1)
  }
 }
 for(let j=0;j<layers;j++){
  const t=j/layers,a=j*2.399+.37*sin(j*3.7+variant)
  const wind=(windward?.82+.16*sin(6*a)+.17*cos(a):1)*(.94+.14*cos(2*a+variant)+.085*sin(j*.67))
  const profile=variant===2?.075+.32*sin(PI*(.27+.73*t))**.74:
    variant===1?.05+.36*(1-t)**.74:.043+.424*(1-t)**1.32
  const radius=profile*wind*(.94+.17*sin(3.28*j+variant))
  const base=-.27+.772*t+(variant===2?.246:.054*variant)*(1-t)+.018*cos(j*1.63)
  const fall=(windward?.34:.18)+.089*sin(3.18*j)+(variant===2?-.138:.055*variant)-.24*t*t
  const load=[1.09,.79,.69][variant]*(.89+.28*t)*(.92+.17*sin(j*2))
  spray(0,base,0,a,radius,fall,radius*.37,load,false)
  if(t<.87&&sin(j*17+variant)>.08-.5*(load-.7))mantle(a,base,radius,fall,j,load)
  if(t<.72&&j%2===0){
   const u=.67+.1*sin(j*6.6),r=u*radius
   const y=base-radius*(u*fall+.125*sin(PI*u)+.078*u*u)
   const len=radius*(.34+.09*cos(j))
   spray(r*cos(a),y,r*sin(a),a+.64*sin(j*3.77),len,fall+.46+.24*sin(j),len*.47,load*.86,true)
  }
  if(t<.84&&j%3!==1)for(const side of [-1,1]){
   const u=.32+.14*sin(j*13+side),r=radius*u
   const y=base-radius*(u*fall+.125*sin(PI*u)+.078*u*u)
   const len=radius*(.62+.14*sin(j*7+side))
   spray(r*cos(a),y,r*sin(a),a+side*(.61+.24*cos(j)),len,fall+.19+.13*sin(j),len*.36,load*.96,true)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(indices);g.computeVertexNormals()
 const n=g.attributes.normal
 for(let i=0;i<n.count;i++){
  const v=new T.Vector3().fromBufferAttribute(n,i)
  if(v.y<0)v.negate()
  v.lerp(new T.Vector3(points[i*3]*2,.72,points[i*3+2]*2).normalize(),.48).normalize()
  n.setXYZ(i,v.x,v.y,v.z)
 }
 const cap=new T.BufferGeometry()
 cap.setAttribute('position',new T.Float32BufferAttribute(snow,3))
 cap.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 cap.setIndex(faces);cap.computeVertexNormals()
 const distant=new T.BufferGeometry()
 for(const [name,attr] of Object.entries(g.attributes))distant.setAttribute(name,attr)
 distant.setIndex(distantIndices)
 g.userData.distant=distant
 g.userData.cap=cap
 return g
}
const forestCrowns=[crown(0),crown(1),crown(2),crown(0,true),crown(1,true),crown(2,true)]
// Uneven fracture planes with snow collected on upward-facing ledges.
const crags=[0,1,2].map(seed=>{
 const g=new T.IcosahedronGeometry(1,4),p=g.attributes.position
 const color=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const chip=.93+.099*sin(6*x+4*z+seed*21)+.077*cos(5*y-7*z+seed)
  const ledge=Math.sign(y)*Math.pow(abs(y),.61)
  p.setXYZ(i,x*chip+.21*y,ledge*chip+.17*x-.14*z,.69*z*chip)
 }
 g.computeVertexNormals()
 const normals=g.attributes.normal,shared=new Map()
 const vertex=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(q=>Math.round(q*1e4)).join(',')
 for(let i=0;i<p.count;i++){
  const key=vertex(i)
  if(!shared.has(key))shared.set(key,new T.Vector3())
  shared.get(key).add(new T.Vector3().fromBufferAttribute(normals,i))
 }
 const shelves=[]
 for(let i=0;i<p.count;i++){
  const n=shared.get(vertex(i)).normalize()
  const face=new T.Vector3().fromBufferAttribute(normals,i).lerp(n,.74).normalize()
  normals.setXYZ(i,face.x,face.y,face.z)
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  shelves.push(n.y+.32*y)
  const seam=sin(y*28+x*12+4*sin(z*3+seed))

  const c=new T.Color(0x414254).lerp(new T.Color(0x958379),.37+.23*seam+.13*y)

  color.push(c.r,c.g,c.b)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setAttribute("shelf",new T.Float32BufferAttribute(shelves,1))
 return g
})
const pineTrunk=spruceSkeleton(2)
const granitePaint=new T.MeshLambertMaterial({vertexColors:true})
granitePaint.onBeforeCompile=s=>{
 s.uniforms.grain={value:weatherNoise}
 s.vertexShader='attribute float shelf;varying float frost;varying vec3 rock;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrock=position;frost=shelf;')
 s.fragmentShader='uniform sampler2D grain;varying float frost;varying vec3 rock;\n'+s.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec2 uvRock=vec2(rock.x+.71*rock.z,rock.y+.26*rock.x);
  float speck=texture2D(grain,uvRock*.23).r;
  float band=texture2D(grain,uvRock*vec2(.032,.19)+speck*.006).b;
  float cover=smoothstep(.56,.68,frost+.25*(band-.5)+.14*(speck-.5));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.81,.89,1.),cover);
  diffuseColor.rgb*=1.+(speck+.7*band-.85)*mix(.72,.11,smoothstep(.27,.69,diffuseColor.b));
 `)
}
// Glacial seracs. Use separate faces for the fractured columns, sharing
// ring positions at each break so the snowy lids meet the sides.
const iceColumns=Array.from({length:5},(_,seed)=>{
 const pos=[],rgb=[],indices=[],rings=[]
 const pick=k=>terrainRandom(seed,k,757)
 for(const [j,y] of [-.13,.11,.56,.9,.977,1.014].entries()){
  const ring=[]
  for(let k=0;k<7;k++){
   const a=k*2*PI/7+.24*pick(k)
   const r=(.77+.37*pick(9+k))*(1+.15*pick(k+j*53)) * [1.28,1,.84,.76,.78,.49][j]
   ring.push([r*cos(a)+y*(pick(77)-.5)*.56,y+(.036*cos(a)+.043*pick(k+22))*y,
    r*sin(a)+y*.29*sin(seed*41)])
  }
  rings.push(ring)
 }
 const colors=[0x19506a,0x27728d,0x57aec9,0x94d6e7,0xe2f4ff,0xfbfcff]
 for(let k=0;k<7;k++){
  const shade=.7+.35*pick(33+k),b=pos.length/3
  for(let j=0;j<rings.length;j++){
   for(let n=k;n<=k+1;n++){
    pos.push(...rings[j][n%7])
    const c=new T.Color(colors[j]).multiplyScalar(j>=4?1:shade)
    rgb.push(c.r,c.g,c.b)
   }
   const q=b+j*2
   if(j)indices.push(q-2,q,q-1,q,q+1,q-1)
  }
  const top=pos.length/3
  pos.push(0,1.087,0);rgb.push(.94,.98,1)
  indices.push(top-2,top,top-1)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(indices);g.computeVertexNormals()
 return g
})
const glacierPaint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
glacierPaint.onBeforeCompile=shader=>{
 shader.uniforms.iceMineral={value:terrainDetail}
 shader.vertexShader='varying vec3 pillar;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npillar=position;')
 shader.fragmentShader='uniform sampler2D iceMineral;varying vec3 pillar;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec2 wallUV=vec2(pillar.x+.68*pillar.z,pillar.y);
  vec3 mineral=texture2D(iceMineral,wallUV*vec2(.22,.32)).rgb;
  float fracture=texture2D(iceMineral,wallUV*vec2(.47,.34)+.021*mineral.rg).b;
  float white=1.-smoothstep(.05,.19,fracture);
  float dust=smoothstep(.886,.966,pillar.y+.085*(mineral.g-.5)+.034*mineral.r);
  diffuseColor.rgb*=.66+.53*mineral.g+.23*mineral.r;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.81,.93,1.),max(dust,white*.48));
 `)
}
const trunks=[],cabinPosts=[]
// Clusters of bent reeds emerge from the snow at sheltered water edges.
const reedBed=(()=>{
 const pos=[],rgb=[]
 for(let i=0;i<29;i++){
  const a=2.4*i,r=.31*terrainRandom(i,12,43),h=.32+.87*terrainRandom(i,23,52)
  const x=r*cos(a),z=r*sin(a),bow=.17*sin(5*i)+.09
  const color=new T.Color(i%2?0xb78c55:0x886443)
  const p=[x-.013,-.08,z],q=[x+.012,-.08,z],m=[x+bow*.34,h*.62,z+.056],n=[m[0]+.013,m[1],m[2]+.012],t=[x+bow,h,z+.13]
  pos.push(...p,...q,...m,...q,...n,...m,...m,...n,...t)
  for(let j=0;j<9;j++)rgb.push(color.r,color.g,color.b)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals()
 return g
})()
const shoreStone=new T.IcosahedronGeometry(1,1)
const pebbleColors=[]
for(let i=0;i<shoreStone.attributes.position.count;i++){
 const y=shoreStone.attributes.position.getY(i)
 const v=new T.Color(0x665a56).lerp(new T.Color(0xd3e2f2),T.MathUtils.smoothstep(y,.21,.79))
 pebbleColors.push(v.r,v.g,v.b)
}
shoreStone.setAttribute('color',new T.Float32BufferAttribute(pebbleColors,3))
function treeSite(tx,td,i,trees){
  const N=spanMetres,x0=tx*N,d0=td*N,smoothEdge=T.MathUtils.smoothstep
  const pick=k=>terrainRandom(tx,td,i*11+91+k)
  const X=x0+N/11*(i%11+.16+.68*pick(0)),D=d0+N/11*(Math.floor(i/11)+.16+.68*pick(1))
  const yard=yardDistance(X,D),lane=wayDistance(X,D)
  if(yard<41||lane<4.74+1.64*pick(8))return null
  const flow=drainage(X,D),shore=lakeMargin(X,D,flow)
  if(shore<1.114||glacierMask(flow)>.1)return null
  const altitude=trees?worldSurface(X,D):landHeight(X,D,shore,flow)
  const timber=landNoise(X,D,48,12)*.7+landNoise(X,D,17,44)*.3
  const fringe=(1-smoothEdge(lane,12,24))*(.89+.1*sin(.028*D+.014*X))
  const shoreline=(1-smoothEdge(shore,1.21,1.66))*.84
  const forest=Math.max(fringe,shoreline,smoothEdge(timber,.31,.72)*.91)
  const thin=1-(.68-.49*fringe)*smoothEdge(altitude,27,54)
  if(pick(2)>forest*thin||altitude>58+9*pick(8)+16*fringe)return null
  if(trees&&trees.some(t=>t.rock&&Math.hypot(X-t.X,D-t.D)<t.r-.66))return null
  const canopy=landNoise(X,D,51,81)
  const kind=pick(3)<.09+.68*smoothEdge(canopy,.49,.75)?2:pick(10)<.52?0:1
  const birch=landNoise(X,D,61,17)>.604&&pick(4)<.77
  const h=(3.45+pick(5)*9.2+2.2*fringe)*(.73+.61*canopy+(kind===2?.21:0))
  const w=Math.min(h*(birch?.66+.22*pick(9):[.57,.37,.61][kind]+.24*pick(6)),(lane-2.3)*2.5),a=pick(7)*PI*2
  return {X,D,altitude,w,a,h,kind,birch,lane,pick}
}
// One low-poly crown per site beyond the detailed forest. Share the
// same jitter, species distribution, shore cutouts and trail clearings.
const farWoods=(()=>{
 const cells=new Map(),pending=[]
 const shape=new T.LatheGeometry([[0,.04],[.42,.08],[.18,.35],[.33,.28],[.135,.56],[.244,.47],[.085,.79],[.149,.71],[.006,1]].map(([r,y])=>new T.Vector2(r,y)),6)
 const material=new T.MeshBasicMaterial({transparent:true,depthWrite:true})
 material.onBeforeCompile=shader=>{
  terrainFocus(shader)
  shader.uniforms.polar=polar
  shader.vertexShader='varying float fadeTree,shadeTree;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   fadeTree=length(instanceMatrix[3].xz-sledXZ);
   float az=atan(position.z,position.x+.0001);
   float seed=dot(instanceMatrix[3].xz,vec2(.17,.38));
   float tuft=sin(az*2.+position.y*28.+seed);
   transformed.xz*=.96+.23*tuft;
   transformed.y+=.055*tuft*(1.-position.y);
   shadeTree=.14+.37*position.y+.18*normal.x+.16*normal.y+.12*tuft+.06*sin(seed);
  `)
  shader.fragmentShader='varying float fadeTree,shadeTree;uniform float polar;\n'+shader.fragmentShader.replace('#include <fog_fragment>',`
   float haze=smoothstep(60.,max(165.,fogFar),fadeTree);
   vec3 pine=mix(vec3(.083,.151,.215),vec3(.67,.784,.87),shadeTree);
   gl_FragColor.rgb=mix(pine*(1.-.68*polar),fogColor,haze);
   gl_FragColor.a=flight*smoothstep(102.,146.,fadeTree)*(1.-smoothstep(265.,328.,fadeTree));
   if(gl_FragColor.a<.025)discard;
  `)
 }
 const group=new T.Group();scene.add(group)
 let last=''
 return (X,D)=>{
  group.visible=flight.value>.01
  if(!group.visible)return
  const a=Math.floor(X/56),b=Math.floor(D/56),key=a+','+b
  if(last!==key){
   last=key;pending.length=0
   for(const [id,t] of cells)if(abs(t.i-a)>6||abs(t.j-b)>6){
    if(t.mesh){group.remove(t.mesh);t.mesh.dispose()}
    cells.delete(id)
   }
   for(let j=b-6;j<=b+6;j++)for(let i=a-6;i<=a+6;i++){
    const id=i+','+j
    if(!cells.has(id))pending.push({i,j,id,range:Math.hypot(i-a,j-b)})
   }
   pending.sort((u,v)=>v.range-u.range)
  }
  for(const t of cells.values())if(t.mesh){
   const r=Math.hypot((t.i+.5)*56-X,(t.j+.5)*56-D)
   t.mesh.visible=r>60&&r<368
  }
  for(let budget=10;pending.length&&budget--;){
   const t=pending.pop(),items=[]
   cells.set(t.id,t)
   for(let i=0;i<121;i++){
    const tree=treeSite(t.i,t.j,i,null)
    if(!tree)continue
    const {X,D,w,h,a,altitude}=tree
    items.push(new T.Matrix4().makeRotationY(a).scale(new T.Vector3(w,h,w)).setPosition(X,altitude-.34,-D))
   }
   if(!items.length)continue
   const mesh=t.mesh=new T.InstancedMesh(shape,material,items.length)
   items.forEach((m,j)=>mesh.setMatrixAt(j,m))
   mesh.renderOrder=1;group.add(mesh)
  }
 }
})()
function terrainTile(tx,td){
 const job=buildTerrain(tx,td)
 while(!job.next().done){}
}
function* buildTerrain(tx,td){
 const N=spanMetres,L=N+3,x0=tx*N,d0=td*N
 const heights=new Float32Array(L*L),ice=new Float32Array(L*L),glacier=new Float32Array(L*L)
 const node=new T.Group(),trees=[]
 const tile={node,heights,trees,tx,td,forest:[]}
 for(let j=-1;j<=N+1;j++)for(let i=-1;i<=N+1;i++){
  if(i===-1&&j>0&&j%3===0)yield
  const k=(j+1)*L+i+1,flow=drainage(x0+i,d0+j),m=lakeMargin(x0+i,d0+j,flow)
  heights[k]=landHeight(x0+i,d0+j,m,flow)
  glacier[k]=glacierMask(flow)
  ice[k]=1-T.MathUtils.smoothstep(m,.86,1.09)
 }
 const g=new T.PlaneGeometry(N,N,N,N),p=g.attributes.position,n=g.attributes.normal
 const depth=new Float32Array(p.count*4),colors=new Float32Array(p.count*3)
 for(let j=0,k=0;j<=N;j++)for(let i=0;i<=N;i++,k++){
  if(i===0&&j%6===0)yield
  const h=(j+1)*L+i+1
  p.setXYZ(k,x0+i,heights[h]+.002,-d0-j)
  const dx=heights[h-1]-heights[h+1],dz=heights[h+L]-heights[h-L],len=Math.hypot(dx,2,dz)
  n.setXYZ(k,dx/len,2/len,dz/len)
  // Match the exact two triangles of the four-metre panorama grid.
  // The common diagonal and world origin keep tile edges watertight.
  const ix=Math.min(52,i-i%4),iz=Math.min(52,j-j%4)
  const q=(iz+1)*L+ix+1,u=(i-ix)/4,v=(j-iz)/4
  const a=u+v<=1?q:q+4+4*L,b=q+4,c=q+4*L
  const wa=abs(1-u-v),wb=Math.min(u,1-v),wc=Math.min(v,1-u)
  depth[k*4]=wa*heights[a]+wb*heights[b]+wc*heights[c]
  depth[k*4+1]=wa*ice[a]+wb*ice[b]+wc*ice[c]
  depth[k*4+2]=glacier[h];depth[k*4+3]=ice[h]
  // Cool the hollows where the surrounding banks occlude sky light.
  const hollow=T.MathUtils.smoothstep(heights[h-1]+heights[h+1]+heights[h+L]+heights[h-L]-4*heights[h],.008,.216)
  const trail=(1-T.MathUtils.smoothstep(wayDistance(x0+i,d0+j,g.attributes.uv,k),2.25,4.5))*(1-ice[h])
  colors[k*3]=.985-.19*hollow-.087*trail;colors[k*3+1]=.98-.126*hollow-.052*trail;colors[k*3+2]=1.04-.04*hollow-.008*trail
 }
 g.setAttribute('powderDepth',new T.BufferAttribute(depth,4))
 g.setAttribute('color',new T.BufferAttribute(colors,3))
 // Publish only after both grids are complete. Placement below samples this tile.
 landTiles.set(tx+','+td,tile)
 const snow=new T.Mesh(g,packedMaterial)
 snow.receiveShadow=true;node.add(snow);tile.ground=g
 const groups=new Map()
 function plant(geometry,material,X,Y,D,w,h,a){
  const batchKey=geometry.id*65536+material.id
  let batch=groups.get(batchKey)
  if(!batch){batch={geometry,material,items:[]};groups.set(batchKey,batch)}
  batch.items.push(new T.Matrix4().makeRotationY(a).scale(new T.Vector3(w,h,w)).setPosition(X,Y,-D))
 }
 const smoothEdge=T.MathUtils.smoothstep
 // Stacks of wind-scoured granite on the exposed side of the pass.
 for(const [X,side] of [[153,-1],[183,1],[214,-1],[247,1],[274,-1]]){
  const D=eastSaddle(X)+side*6.8
  if(X<x0||X>=x0+N||D<d0||D>=d0+N||postRoad(X,D))continue
  let base=worldSurface(X,D)-.14
  const size=X===274?1.63:1
  for(let i=0;i<6;i++){
   const r=(.94-i*.138)*size,h=(.295-i*.024)*size
   plant(crags[i%3],granitePaint,X+.08*sin(i*13),base+h*.69,D,r,h,X+2.4*i)
   base+=h*1.46
  }
  trees.push({X,D,r:size+.94,rock:true})
 }
 // Generate by world row so formations cross chunk boundaries cleanly.
 for(let j=0;j<N;j+=2)for(const side of [-1,1]){
  const pick=k=>terrainRandom(d0+j,side,885+k)
  const D=d0+j+pick(0)*1.62,flow=drainage(x0+N*.5,D)
  if(!flow||flow.gorge<.16)continue
  const cluster=landNoise(side*35,D,14,42)
  if(pick(1)>.32+.89*cluster)continue
  const X=flow.axis+side*(flow.width+4.4+pick(2)*1.78)
  if(X<x0||X>=x0+N||wayDistance(X,D)<32||yardDistance(X,D)<60)continue
  const h=flow.gorge*(8+cluster*10+pick(3)*7),w=1.38+pick(4)*1.42
  const yaw=pick(5)*6.28
  plant(iceColumns[Math.floor(5*pick(6))],glacierPaint,X,iceLevel-.12,D,w,h,yaw)
  if(pick(7)>.28){
   plant(iceColumns[Math.floor(5*pick(8))],glacierPaint,X-side*1.89,iceLevel-.06,D+.43,w*.55,h*(.22+.47*pick(9)),yaw+.72)
  }
 }
 // A continuous snow shelf with clusters of shingle and reeds, backed
 // by rock. Use the same waterline as physics and leave the ramps clear.
 for(let j=0;j<N;j+=2)for(let i=0;i<N;i+=2){
  const k=i+j*N
  const X=x0+i+.33+1.34*terrainRandom(tx,td,k+2958)
  const D=d0+j+.33+1.34*terrainRandom(tx,td,k+4157)
  const flow=drainage(X,D),m=lakeMargin(X,D,flow)
  if(m<.924||m>1.182)continue
  const lane=wayDistance(X,D)
  if(lane<6.6||yardDistance(X,D)<47)continue
  const y=worldSurface(X,D),az=terrainRandom(tx,td,k+2071)*PI*2
  if(m<1.073){
   const size=.47+.77*terrainRandom(tx,td,k+1228)
   // Root the tall clumps on the bank, away from entry ramps.
   // One clearance circle protects the reeds and their shingle.
   if(m>1.016&&shoreWall(X,D,m,lane,flow)>.46){
    const reeds=landNoise(X,D,8,71)>.54
    const stones=terrainRandom(tx,td,k+1845)>.56
    if(reeds)plant(reedBed,corePaint,X,y-.066,D,.92,.94*size,az)
    if(stones){
     plant(shoreStone,corePaint,X,y-.13,D,.43*size,.37*size,az)
     const px=X+.34*cos(az),pd=D+.34*sin(az)
     plant(shoreStone,corePaint,px,worldSurface(px,pd)-.077,pd,.245*size,.19*size,az+.74)
    }
    if(reeds||stones)trees.push({X,D,r:1.55,rock:true})
   }
  }else if(shoreWall(X,D,m,lane,flow)>.74&&terrainRandom(tx,td,k+887)<.21){
   const r=1.38+1.14*terrainRandom(tx,td,k+3801)
   plant(crags[k%3],granitePaint,X,y-r*.58,D,r*1.29,r*(.92+.21*sin(az)),az)
   trees.push({X,D,r:r*.81+.69,rock:true})
  }
 }
 for(let i=0;i<13;i++){
  const pick=k=>terrainRandom(tx,td,1720+i*19+k)
  const X=x0+pick(0)*N,D=d0+pick(1)*N
  if(postRoad(X,D))continue
  if(glacierMask(drainage(X,D))>.12||traverseWeight(X,D)>.46)continue
  const outcrop=landNoise(X,D,48,72)+.21*smoothEdge(passHeight(X,D),3,8)+.12*smoothEdge(divideHeight(X,D),24,59)
  if(outcrop<.43+.31*pick(2)||lakeMargin(X,D)<1.19||Math.hypot(X,D+5)<21||abs(X)<6&&abs(D)<66)continue
  const radius=.68+pick(3)*1.85,az=pick(4)*6.28
  for(let k=0;k<4;k++){
   const r=radius*(k?(.16+.41*pick(5+k)):1)
   const a=az+k*2.28,px=X+(k?radius*cos(a):0),pd=D+(k?radius*sin(a):0)
   const h=r*(.54+.77*pick(10+k))
   plant(crags[(i+k)%3],granitePaint,px,worldSurface(px,pd)-h*.23,pd,r,h,az+.23*k)
   trees.push({X:px,D:pd,r:r+1.05,rock:true})
  }
 }
 // Jittered cells fill the spaces between the trunk lines without
 // overlapping clumps or leaving regular gaps at chunk boundaries.
 for(let i=0;i<121;i++){
  if(i%16===0)yield
  const tree=treeSite(tx,td,i,trees)
  if(!tree)continue
  const {X,D,altitude,w,a,h,kind,birch,lane,pick}=tree
  const Y=altitude
  trees.push({X,D,Y,w,a,h,birch,r:1.16+h*.023})
  // Bake the skylight blocked by neighbouring crowns into the same
  // vertices used by the close contact mesh. Direct shadows stay dynamic.
  const reach=Math.min(6.8,w*.39+1.24),ux=X-x0,ud=D-d0
  for(let row=Math.max(1,Math.floor(ud-reach));row<=Math.min(N-1,ud+reach);row++){
   for(let col=Math.max(1,Math.floor(ux-reach));col<=Math.min(N-1,ux+reach);col++){
    const dx=col-ux,dz=row-ud,r2=dx*dx+dz*dz
    if(r2>=reach*reach)continue
    const occlusion=(birch?.17:.37)*(1-r2/(reach*reach))**2+.29/(1+2*r2)
    const k=(row*(N+1)+col)*3
    colors[k]*=1-occlusion;colors[k+1]*=1-.86*occlusion;colors[k+2]*=1-.58*occlusion
   }
  }
  // Interior trees keep a fixed radial crown, with full branches along
  // the sled lane. Never rotate a trunk or replace its mesh in view.
  const sparse=pick(4)<.88*smoothEdge(lane,11,25)
  if(birch&&lane<19)plant(silverBirch[Math.floor(pick(6)*3)],corePaint,X,Y+h*.49,D,w,h,a)
  else if(birch||sparse)plant(sprays3D,firs[birch?6+Math.floor(pick(10)*3):Math.floor(pick(9)*6)],X,Y+h*.482,D,w,h,a)
  else{
   plant(kind===2?pineTrunk:woodCores[kind],corePaint,X,Y+h*.48,D,w,h,a)
   const canopy=forestCrowns[kind+(pick(9)<.34?3:0)]
   plant(canopy,branchPaint,X,Y+h*.48,D,w,h,a)
   plant(canopy.userData.cap,rimePaint,X,Y+h*.48,D,w,h,a)
  }
  if(!birch&&lane<18&&pick(11)<.44){
   const scale=.83+.34*pick(12)
   plant(rootBed,corePaint,X,Y,D,scale,scale,a)
  }
  // Irregular pockets of willow and young conifers in the openings.
  if(lane<21&&pick(10)<.38+.2*sin(D*.19+X*.26)){
   const count=1+Math.floor(3*pick(6))
   for(let j=0;j<count;j++){
    const az=a+1.42*j,px=X+cos(az)*(1.38+.42*j),pd=D+sin(az)*(1.38+.42*j)
    if(wayDistance(px,pd)<3.45||lakeMargin(px,pd)<1.06)continue
    const height=.46+.84*terrainRandom(i,j,tx+51*td),base=worldSurface(px,pd)
    plant(willow,corePaint,px,base+.45*height,pd,height*.91,height,az)
   }
  }
  if(lane<20&&pick(8)<.53){
   const px=X+1.83*sin(a),pd=D+1.83*cos(a),size=.65+.84*pick(7)
   if(wayDistance(px,pd)>3.38&&lakeMargin(px,pd)>1.09)
    plant(fallenSpray,corePaint,px,worldSurface(px,pd),pd,size,size,a+.62)
  }
  if(lane<15&&i%3===0){
   const px=X+.89*cos(a),pd=D+.89*sin(a),size=1.45+1.73*pick(3)
   const y=worldSurface(px,pd)+size*.46
   plant(woodCores[0],corePaint,px,y,pd,size*.84,size,a)
   plant(forestCrowns[0],branchPaint,px,y,pd,size*.84,size,a)
  }
 }
 for(const {geometry,material,items} of groups.values()){
  const mesh=new T.InstancedMesh(geometry,material,items.length)
  items.forEach((m,i)=>mesh.setMatrixAt(i,m))
  mesh.receiveShadow=material===granitePaint||material===glacierPaint||material===branchPaint||material===corePaint||material===rimePaint
  mesh.castShadow=material!==rimePaint
  node.add(mesh)
  if(material===branchPaint||material===rimePaint||material===corePaint||geometry===sprays3D){
   const batch=forestBatch(mesh)
   tile.forest.push(batch)
   if(batch.low)node.add(batch.low)
  }
 }
 scene.add(node)
}
// The nearest unload boundary is 168 m from the sled, less the orbit
// camera offset. Retire whole instances before the boundary in every
// direction, including the corners and the upper edge of tall cliffs.
// Shared local displacement keeps the snow load attached to the bough.
function windInCrown(shader){
 Object.assign(shader.uniforms,{boughTime:weatherTime,boughGust:gust})
 shader.vertexShader='uniform float boughTime,boughGust;\n'+shader.vertexShader.replace('#include <project_vertex>',`
  vec3 rootPos=instanceMatrix[3].xyz;
  float beat=boughTime*1.45+dot(rootPos.xz,vec2(.31,.17));
  float radius=length(position.xz);
  float flex=(.21+min(2.6,boughGust))*smoothstep(.015,.34,radius)
    *(1.-smoothstep(26.,64.,length(rootPos-cameraPosition)));
  float pulse=sin(beat+position.y*7.+position.z*3.)+.29*sin(beat*2.64+position.x*12.);
  transformed.y+=.0036*flex*pulse;
  vec2 breeze=normalize(vec2(instanceMatrix[0].x,instanceMatrix[2].x));
  transformed.xz+=breeze*.005*flex*(.54+.73*sin(beat*.68+position.y*3.));
  #include <project_vertex>
 `)
}
for(const mat of [branchPaint,corePaint,granitePaint,glacierPaint,rimePaint]){
 const compile=mat.onBeforeCompile,cacheKey=mat.customProgramCacheKey()
 mat.customProgramCacheKey=()=>cacheKey+(mat===rimePaint?'-rime':'-radial')
 mat.transparent=true;mat.forceSinglePass=true
 mat.onBeforeCompile=function(shader,renderer){
  compile.call(this,shader,renderer)
  if(mat===branchPaint||mat===rimePaint)windInCrown(shader)
  terrainFocus(shader)
  shader.vertexShader='varying float sceneryRange;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   sceneryRange=length(instanceMatrix[3].xz-mix(cameraPosition.xz,sledXZ,flight));
  `)
  shader.fragmentShader='varying float sceneryRange;\n'+shader.fragmentShader.replace('#include <fog_fragment>',`
   #ifdef USE_FOG
    float air=smoothstep(min(fogNear,60.),fogFar,sceneryRange);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,air*.91);
    float visibility=1.-smoothstep(${mat===rimePaint?'27.,55.':'98.,147.'},sceneryRange);
    if(visibility<.004)discard;
    gl_FragColor.a*=visibility;
   #endif
  `)
  fadeForeground(shader)
 }
}
let lastChunk='',pendingTiles=[]
// The shader fades needles and snow in the distance. Cull those same
// instances before submission, keeping offscreen casters in the light volume.
const homeForest=[],treeClip=new T.Frustum(),treeVP=new T.Matrix4(),treeBounds=new T.Sphere()
function forestBatch(mesh){
 const g=mesh.geometry
 const fine=g.userData.distant
 const list=mesh.instanceMatrix.array.slice()
 const range=mesh.material===rimePaint?56:
  g===rootBed||g===fallenSpray?44:g===willow?68:149
 const low=fine?new T.InstancedMesh(fine,mesh.material,mesh.count):null
 const caster=mesh.castShadow
 for(const m of [mesh,low])if(m){
  m.receiveShadow=mesh.receiveShadow
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.frustumCulled=true
  m.userData.members=new Int32Array(mesh.count).fill(-1)
 }
 // Retain a matrix buffer until membership changes, even while turning.
 function include(m,j,count){
  const ids=m.userData.members
  if(ids[count]!==j){
   ids[count]=j
   const a=m.instanceMatrix.array
   for(let i=0;i<16;i++)a[count*16+i]=list[j*16+i]
   m.userData.dirty=true
  }
 }
 function finish(m,count,shade){
  m.visible=count>0;m.castShadow=shade;m.count=count
  if(m.userData.dirty||m.userData.lastCount!==count){
   if(m.userData.dirty)m.instanceMatrix.needsUpdate=true
   if(count)m.computeBoundingSphere()
   m.userData.lastCount=count;m.userData.dirty=false
  }
 }
 const sphere=treeBounds
 return {low,refresh(cx,cz){
  let n=0,k=0,shade=false,lowShade=false
  for(let j=0;j<list.length/16;j++){
   const i=j*16,X=list[i+12],Y=list[i+13],Z=list[i+14]
   const dx=X-cx,dz=Z-cz,r2=dx*dx+dz*dz
   if(r2>range*range)continue
   const h=abs(list[i+5]),w=Math.hypot(list[i],list[i+2])
   const radius=.63*Math.max(w,h)+1.5
   sphere.center.set(X,Y,Z);sphere.radius=radius
   const lx=X-shadowCenter.x,ly=Y-shadowCenter.y,lz=Z-shadowCenter.z
   const shadow=caster&&abs(lx*across.x+lz*across.z)<24+radius
    &&abs(lx*vertical.x+ly*vertical.y+lz*vertical.z)<16+radius
    &&lx*lightAxis.x+ly*lightAxis.y+lz*lightAxis.z<120+radius
   if(!shadow&&!treeClip.intersectsSphere(sphere))continue
   if(low&&r2>48*48){
    include(low,j,k++);lowShade||=shadow
   }else{
    include(mesh,j,n++);shade||=shadow
   }
  }
  finish(mesh,n,shade)
  if(low)finish(low,k,lowShade)
 }}
}
function trimForest(){
 camera.updateMatrixWorld()
 treeClip.setFromProjectionMatrix(treeVP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 const cx=camera.position.x*(1-flight.value)+sledXZ.value.x*flight.value
 const cz=camera.position.z*(1-flight.value)+sledXZ.value.y*flight.value
 for(const batch of homeForest)batch.refresh(cx,cz)
 for(const tile of landTiles.values()){
  const dx=Math.max(0,abs(cx-(tile.tx+.5)*spanMetres)-spanMetres*.5)
  const dz=Math.max(0,abs(cz+(tile.td+.5)*spanMetres)-spanMetres*.5)
  tile.node.visible=dx*dx+dz*dz<181*181
  if(tile.node.visible)for(const batch of tile.forest)batch.refresh(cx,cz)
 }
}
function streamTerrain(X,D){
 const a=Math.floor(X/spanMetres),b=Math.floor(D/spanMetres),key=a+','+b
 // Build the outer ring over several frames. A restart or a large jump
 // must populate the full visible area before drawing any snow.
 if(key===lastChunk){
  if(pendingTiles.length){
   const task=pendingTiles.at(-1),[i,j]=task
   const job=task.job??=buildTerrain(i,j)
   const until=performance.now()+1.15
   do{
    if(job.next().done){
     pendingTiles.pop()
     trunks.push(...landTiles.get(i+','+j).trees)
     break
    }
   }while(performance.now()<until)
  }
  return
 }
 pendingTiles=[]
 const nearby=landTiles.has(key)
 lastChunk=key
 for(const [id,t] of landTiles){
  if(abs(t.tx-a)<=3&&abs(t.td-b)<=3)continue
  scene.remove(t.node)
  for(const o of t.node.children)if(o.isInstancedMesh)o.dispose()
  t.ground.dispose();landTiles.delete(id)
 }
 trunks.length=0;trunks.push(...cabinPosts)
 for(let j=b-3;j<=b+3;j++)for(let i=a-3;i<=a+3;i++){
  const id=i+','+j
  if(!landTiles.has(id)){
   if(nearby&&(abs(i-a)===3||abs(j-b)===3)){
    pendingTiles.push([i,j]);continue
   }
   terrainTile(i,j)
  }
  trunks.push(...landTiles.get(id).trees)
 }
}
const updateContactMesh=(()=>{
 if(!renderer.capabilities?.vertexTextures)return ()=>{}
 const n=128,g=new T.PlaneGeometry(1,1,n,n),origin=contactOrigin.value
 for(const [name,size] of [['powderDepth',4],['color',3]])g.setAttribute(name,new T.BufferAttribute(new Float32Array((n+1)**2*size),size))
 const mesh=new T.Mesh(g,packedMaterial)
 mesh.frustumCulled=false;mesh.receiveShadow=true;scene.add(mesh)
 const dst=g.attributes,names=Object.keys(dst)
 return (X,D)=>{
  const cx=Math.round(X/2)*2,cd=Math.round(D/2)*2
  if(origin.x===cx&&origin.y===cd)return
  // Shift the existing contact grid by whole cells. Only interpolate
  // newly exposed strips as the 16 metre patch follows the runners.
  const dx=(cx-origin.x)*8,dz=(cd-origin.y)*8
  const reuse=abs(dx)<n&&abs(dz)<n&&origin.x!==Infinity
  if(reuse)for(const name of names){
   const attr=dst[name],stride=attr.itemSize,shift=(dz*(n+1)+dx)*stride
   attr.array.copyWithin(Math.max(0,-shift),Math.max(0,shift))
  }
  origin.set(cx,cd)
  for(let j=0;j<=16;j++)for(let i=0;i<=16;i++){
   if(reuse&&8*i+dx>=0&&8*i+dx+7<n&&8*j+dz>=0&&8*j+dz+7<n&&i<16&&j<16)continue
   const x=cx+i-8,d=cd+j-8,tx=Math.floor(x/56),td=Math.floor(d/56)
   const src=landTiles.get(tx+','+td).ground.attributes
   const k=x-56*tx+(d-56*td)*57
   for(let v=0;v<(j===16?1:8);v++)for(let u=0;u<(i===16?1:8);u++){
    const index=(8*j+v)*(n+1)+8*i+u
    const a=u+v<=8?k:k+58,b=k+1,c=k+57
    const wa=abs(8-u-v)/8,wb=Math.min(u,8-v)/8,wc=Math.min(v,8-u)/8
    for(const name of names){
     const from=src[name].array,to=dst[name].array,m=src[name].itemSize
     for(let l=0;l<m;l++)to[index*m+l]=from[a*m+l]*wa+from[b*m+l]*wb+from[c*m+l]*wc
    }
    dst.powderDepth.setY(index,-1)
   }
  }
  for(const attr of Object.values(dst))attr.needsUpdate=true
 }
})()
// Ground fog occupies fixed hollows. Only the wisps drift, so turning
// the sled doesn't tow the fog along with the camera.
const moveFog=(()=>{
 const geo=new T.PlaneGeometry(1,1)
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{polar,weatherTime,windShift,crust:{value:weatherNoise},noon},
  vertexShader:`
   varying vec2 st;varying float opacity,offset;
   void main(){
    vec4 base=instanceMatrix[3];
    vec4 mv=viewMatrix*base;
    float range=length(base.xyz-cameraPosition);
    st=uv;offset=base.x*.077+base.z*.13;
    opacity=smoothstep(22.,48.,range)*(1.-smoothstep(82.,114.,range))*(1.-smoothstep(3.,21.,base.y));
    opacity*=1.-smoothstep(.32,.68,abs(base.y-cameraPosition.y)/max(1.,range));
    mv.xy+=position.xy*vec2(40.,5.7);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`
   varying vec2 st;varying float opacity,offset;
   uniform sampler2D crust;
   uniform float weatherTime,windShift,polar,noon;
   void main(){
    vec2 p=st-.5;
    vec2 uv=st*vec2(.071,.012)+vec2(offset-.00064*weatherTime-.0007*windShift,offset);
    float fold=texture2D(crust,uv).r-.5;
    p.y+=fold*.25+.037*sin(st.x*12.+offset+.21*weatherTime);
    p.y*=1.12+.27*sin(offset+st.x*8.+.17*weatherTime);
    float veil=1.-smoothstep(.02,.5,length(p));
    float lace=texture2D(crust,uv*2.8+.0006*weatherTime).g;
    vec3 tint=mix(mix(vec3(1.,.84,.78),vec3(.83,.94,1.),noon),vec3(.31,.53,.69),polar);
    gl_FragColor=vec4(tint,opacity*veil*(.034+.22*lace+.09*fold)*(.82+.32*sin(offset*2.+.19*weatherTime)));
   }`
 })
 const fog=new T.InstancedMesh(geo,mat,121)
 fog.frustumCulled=false;fog.renderOrder=5;scene.add(fog)
 const m=new T.Matrix4()
 let lastX,lastD
 return (X,D)=>{
  const x=Math.round(X/26),d=Math.round(D/26)
  if(lastX===x&&lastD===d)return
  lastX=x;lastD=d
  let count=0
  for(let i=x-5;i<=x+5;i++)for(let j=d-5;j<=d+5;j++){
   if(terrainRandom(i,j,701)<.51)continue
   const px=i*26+12*terrainRandom(i,j,702),pd=j*26+12*terrainRandom(i,j,703)
   const h=surfaceHeight(px,pd)
   if(h>21)continue
   fog.setMatrixAt(count++,m.makeTranslation(px,h+.82,-pd))
  }
  fog.count=count;fog.instanceMatrix.needsUpdate=true
 }
})()
streamTerrain(0,0)

const hut=group(scene,path(600),0,-622)
const cedar=0x77432f,trim=0x422627,cap=0xf6f7ff
const logGeo=new T.CylinderGeometry(.5,.5,1,10).rotateZ(PI/2)
part(hut,trim,0,2,0,10,4,6.85)
for(let j=0;j<24;j++){
 const y=.14+j*.249,w=y<3.66?10.42:Math.max(.15,(6-y)*4.52)
 part(hut,j%3===1?0x995735:cedar,0,y,3.45,w,.265,.265,logGeo)
}
part(hut,trim,0,1.55,3.62,1.94,3.1,.16)
for(let j=0;j<8;j++)part(hut,cedar,-.686+j*.196,1.54,3.728,.182,2.73,.06)
part(hut,0xf89b47,0,2.19,3.77,1.09,.85,.04).material.emissive.setHex(0xff813c)
part(hut,trim,0,2.19,3.81,.07,.88,.04)
part(hut,trim,0,2.19,3.81,1.12,.07,.04)
part(hut,0xffc259,.57,1.19,3.86,.133,.13,.121,ball)
for(let side of [-1,1]){
 part(hut,trim,side*2.79,4.70,.35,6.3,.21,10.5).rotation.z=-side*.4
 part(hut,cap,side*2.79,4.99,.35,6.33,.44,10.67).rotation.z=-side*.4
 for(let j=0;j<19;j++){
 const X=side*(.18+j*.303),Y=5.88-Math.abs(X)*.424
 part(hut,0xe5ecff,X,Y,5.63,.06,.12+rand()*.42,.06,cone).rotation.z=PI
 }
 part(hut,trim,side*3,2.02,3.62,2.5,1.92,.16)
 part(hut,0xffbb66,side*3,2.02,3.72,2.18,1.58,.07).material.emissive.setHex(0xe47e2d)
 for(let j of [-1,1])part(hut,trim,side*3+.39*j,2,3.8,.075,1.67,.09)
 part(hut,trim,side*3,2.13,3.8,2.23,.083,.085)
 part(hut,cap,side*3,1.09,3.81,2.62,.128,.41)
 part(hut,cedar,side*4.6,1.94,5.03,.24,3.84,.24)
 part(hut,trim,side*3,1.15,5.04,3.34,.15,.22)
 part(hut,cap,side*3,1.26,5.04,3.43,.108,.24)
 for(let j=0;j<10;j++)part(hut,cedar,side*(1.46+.326*j),.72,5.04,.08,.79,.08)
 part(hut,trim,side*1.28,2.1,3.91,.33,.57,.33)
 part(hut,0xffad46,side*1.28,2.1,3.99,.236,.394,.31).material.emissive.setHex(0xffaa26)
 const halo=new T.Sprite(new T.SpriteMaterial({map:soft,color:0xffb33c,blending:T.AdditiveBlending,opacity:.52,depthWrite:false}))
 halo.position.set(side*1.28,2.1,4.22);halo.scale.setScalar(2.2);hut.add(halo)
}
part(hut,trim,0,.16,4.35,10,.32,2.5)
part(hut,cap,0,.336,4.35,10,.06,2.5)
part(hut,trim,0,.112,5.91,3.04,.224,.87)
part(hut,cap,0,.245,5.94,3.08,.058,.92)
part(hut,trim,0,.052,6.62,3.16,.116,.66)
part(hut,cap,0,.126,6.62,3.21,.047,.67)
for(const side of [-1,1])part(hut,cap,side*3.26,-.038,5.77,4.13,.46,1.46,snowLip(side))
part(hut,0x634749,3.71,5.21,0,.9,3.3,1.12)
part(hut,cap,3.71,6.91,0,1.12,.17,1.39)
const sign=texture(512,(c,n)=>{
 c.fillStyle='#29212a';c.fillRect(0,0,n,n)
 c.strokeStyle='#edbd76';c.lineWidth=8;c.strokeRect(9,22,494,466)
 c.scale(1,4);c.textAlign='center';c.fillStyle='#ffdda3';c.font='bold 54px Georgia';c.fillText('BIRCH LODGE',256,83)
})
sign.anisotropy=8;sign.minFilter=T.LinearMipmapLinearFilter
const plaque=new T.Mesh(new T.PlaneGeometry(4.6,1.04),new T.MeshBasicMaterial({map:sign}))
plaque.position.set(0,3.845,4.02);hut.add(plaque)
const smoke=Array.from({length:9},()=>{
 const o=new T.Sprite(new T.SpriteMaterial({map:soft,transparent:true,depthWrite:false,color:0xffede7}))
 hut.add(o);return o
})




// Island Passage aperture response, sampled from the finished winter scene.
const solarOptics=`
 uniform float solarTime;
 vec3 goldenFlare(vec2 p,vec2 sun,float clear){
  vec2 d=p-sun;
  float spread=smoothstep(.018,.21,length(sun));
  // Broad lens scatter grows slightly when the sun peeks through cover.
  // Directional light shafts belong to the cloud layer alone.
  float partial=4.*clear*max(0.,1.-clear);
  float radius2=dot(d,d);
  float veil=.055*exp(-32.*radius2)+(.12+.036*partial)*exp(-220.*radius2);
  if(radius2<.035){
   // Each pair responds independently to cloud drift and camera parallax.
   // Keep a stable aperture orientation, with only a slight angular sway.
   float r=sqrt(radius2);
   float wind=solarTime*.92+sun.x*8.+sun.y*4.;
   float rays=0.;
   for(int i=0;i<4;i++){
    float k=float(i);
    float phase=wind*(.78+.19*k)+k*4.23;
    float angle=.17+.7854*k+.038*sin(phase*.71);
    vec2 axis=vec2(cos(angle),sin(angle));
    float along=dot(d,axis);
    float strength=smoothstep(-.64,.92,sin(phase)+.42*cos(phase*1.57+sign(along)*1.9));
    float reach=.021+.031*strength+.019*partial;
    float edge=dot(d,vec2(-axis.y,axis.x))/(.0022+.034*r);
    rays+=strength*exp(-edge*edge-abs(along)/reach);
   }
   veil+=(.13+.16*partial)*rays*smoothstep(.012,.032,r)*(1.-smoothstep(.084,.18,r));
  }
  vec2 honey=p+sun*(.46+.32*spread);
  vec2 aqua=p+sun*(1.16-.19*spread);
  vec2 fleck=p-sun*.29;
  vec3 amber=vec3(1.,.56,.19);
  return amber*veil+spread*(
   amber*.104*exp(-dot(honey,honey)*930.)+
   vec3(.028,.067,.061)*exp(-dot(aqua,aqua)*235.)+
   vec3(.12,.083,.037)*exp(-dot(fleck,fleck)*5500.));
 }`
function winterFlare(){
 if(!renderer.isWebGLRenderer||!renderer.capabilities.vertexTextures)return ()=>{}
 const disc=new T.FramebufferTexture(32,32),size=new T.Vector2(),corner=new T.Vector2()
 const source=new T.Vector3(),axis=new T.Vector3()
 const mat=new T.ShaderMaterial({
  transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{solarTime:weatherTime,source:{value:source},aspect:{value:1},disc:{value:disc},radius:{value:0}},
  vertexShader:`
   uniform sampler2D disc;
   uniform float aspect,radius;
   varying vec2 point;
   varying float clearSun;
   void main(){
    gl_Position=vec4(position.xy,0.,1.);
    point=position.xy*.5*vec2(aspect,1.);
    clearSun=0.;
    for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){
     if(i*i+j*j>5)continue;
     vec3 c=texture2D(disc,.5+vec2(float(i),float(j))*radius).rgb;
     // Warm bright disc, excluding white snow, moonlight and blue glacier ice.
     clearSun+=smoothstep(.885,.978,min(c.r,c.g))*smoothstep(.04,.102,c.g-c.b)/21.;
    }
   }`,
  fragmentShader:solarOptics+`
   varying vec2 point;
   varying float clearSun;
   uniform vec3 source;
   void main(){
    if(clearSun<.01)discard;
    gl_FragColor=vec4(goldenFlare(point,source.xy,clearSun)*source.z*pow(clearSun,.74),1.);
   }`
 })
 const overlay=new T.Mesh(new T.PlaneGeometry(2,2),mat)
 overlay.frustumCulled=false;overlay.renderOrder=100
 scene.add(overlay)
 overlay.onBeforeRender=()=>renderer.copyFramebufferToTexture(corner,disc)
 return ()=>{
  overlay.visible=false
  if(polar.value>.97||camera.getWorldDirection(axis).dot(daylight)<.32)return
  source.copy(daylight).multiplyScalar(950).add(camera.position).project(camera)
  const gain=(1-storm.value)*(1-polar.value)*(1-T.MathUtils.smoothstep(Math.max(abs(source.x),abs(source.y)),.8,.985))
  if(gain<.01)return
  renderer.getDrawingBufferSize(size)
  if(Math.min(size.x,size.y)<32)return
  corner.set(clamp(Math.round((1+source.x)*size.x*.5)-16,0,size.x-32),clamp(Math.round((1+source.y)*size.y*.5)-16,0,size.y-32))
  mat.uniforms.aspect.value=camera.aspect
  mat.uniforms.radius.value=clamp(size.y*camera.projectionMatrix.elements[5]*.0045,.5,7)/32
  source.set(source.x*camera.aspect*.5,source.y*.5,.71*gain)
  overlay.visible=true
 }
}
const updateFlare=winterFlare()
