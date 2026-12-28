import * as T from 'three';
import { createGravityInteraction } from './createGravityInteraction';
import { createStar, createPortal, createPlanetTexture } from './createCelestialObjects';
import { createStarMap } from './createStarMap';
export function mountSpace(host,initialPaused){
const interaction=createGravityInteraction();
let renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2.5));renderer.setClearColor(0x030612,0);host.appendChild(renderer.domElement);
function resize(){
  const width=host.clientWidth,height=host.clientHeight;
  if(!width||!height)return;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width,height,false);
  interaction.resize(width,height);
  camera.aspect=width/height;
  camera.updateProjectionMatrix();
}
let observer=new ResizeObserver(resize);
observer.observe(host);
window.addEventListener('resize',resize);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.1,100);
resize();
let seed=9341;function rand(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646}
let canvas=document.createElement('canvas');canvas.width=canvas.height=64;let ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'white');g.addColorStop(.18,'rgba(255,255,255,.9)');g.addColorStop(.5,'rgba(255,255,255,.2)');g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);const glow=new T.CanvasTexture(canvas);
function cloud(n,size,fn,opacity=1){let p=[],c=[];for(let i=0;i<n;i++){let [x,y,z,r,b,d]=fn(i);p.push(x,y,z);c.push(r,b,d)}let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));return new T.Points(geo,new T.PointsMaterial({size,map:glow,vertexColors:true,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}))}
let stars=cloud(12000,.055,()=>{let v=.35+rand()*.65;return [(rand()-.5)*65,(rand()-.5)*40,15-rand()*90,v*.7,v*.83,v]});scene.add(stars);
let neb=cloud(5500,.25,()=>{let x=(rand()-.5)*30,y=2*Math.sin(x*.25)+(rand()-.5)*5;return [x,y,15-rand()*80,.25+rand()*.25,.17,.8]},.23);scene.add(neb);
function group(){let o=new T.Group();scene.add(o);return o}
function ring(parent,r,t,color,opacity=1){let m=new T.Mesh(new T.TorusGeometry(r,t,10,220),new T.MeshBasicMaterial({color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false}));parent.add(m);return m}
function halo(parent,color,scale,opacity){let s=new T.Sprite(new T.SpriteMaterial({map:glow,color,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));s.scale.set(scale,scale,1);parent.add(s);return s}

// A per-pixel gravitational lens approximation. The disk is sampled where bent
// rays cross its plane, including rays that pass behind the shadow.
let hole=group();
let blackHoleMaterial=new T.ShaderMaterial({
 transparent:true, depthWrite:false, uniforms:{tm:{value:0},fade:{value:1},viewShift:{value:new T.Vector2()}},
 vertexShader:`varying vec2 uvp;void main(){uvp=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`precision highp float;
 varying vec2 uvp;uniform float tm;uniform float fade;uniform vec2 viewShift;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 vec3 diskColor(vec3 p,vec3 ray){
  float r=length(p.xz),a=atan(p.z,p.x);
  float swirl=a+2.8/(r+.3)-tm*1.25/(r+.3);
  float hot=pow(max(0.,cos(a*3.-tm*1.7+r*7.)),12.);
  float stream=pow(max(0.,cos(a*7.+r*18.-tm*2.4)),18.);
  float fil=noise(vec2(r*44.,sin(swirl)*3.+cos(swirl)*2.))*.55
    +noise(vec2(r*110.,sin(swirl*3.)*6.))*.30
    +noise(vec2(r*240.,sin(swirl*7.)*10.))*.15;
  float edge=smoothstep(1.28,1.48,r)*(1.-smoothstep(2.5,4.15,r));
  float heat=pow(1.3/max(r,1.3),1.8);
  float doppler=clamp(1.+.65*dot(normalize(vec3(-p.z,0.,p.x)),normalize(ray)),.48,1.65);
  vec3 color=mix(vec3(1.,.24,.065),vec3(1.,.79,.48),clamp(heat*doppler,0.,1.));
  return color*edge*heat*doppler*(.25+fil*1.8+hot*.85+stream*.35)*2.0;
 }
 void main(){
  vec2 q=(uvp-.5)*9.0;
  vec3 origin=vec3(viewShift.x,2.35+viewShift.y,7.2);
  vec3 forward=normalize(-origin),right=vec3(1.,0.,0.),up=normalize(cross(right,forward));
  vec3 dir=normalize(forward+right*q.x/7.2+up*q.y/7.2);
  vec3 p=origin,light=vec3(0.);float opacity=0.;bool captured=false;
  for(int i=0;i<100;i++){
   float r=length(p);
   if(r<.92){captured=true;break;}
   float stepSize=clamp(r*.038,.025,.24);
   vec3 old=p;vec3 oldDir=dir;
   dir=normalize(dir-p*(1.18/(r*r*r))*stepSize);
   p+=dir*stepSize;
   if(old.y*p.y<0.){
    float f=old.y/(old.y-p.y);vec3 hit=mix(old,p,f);
    vec3 c=diskColor(hit,oldDir);
    light+=c*(1.-opacity);
    opacity=max(opacity,clamp(max(c.r,max(c.g,c.b))*.8,0.,.95));
   }
   if(r>12. && dot(p,dir)>0.)break;
  }
  vec3 mapped=1.-exp(-light*1.35);
  mapped=pow(mapped,vec3(.85));
  float alpha=captured?1.:clamp(max(opacity,max(mapped.r,max(mapped.g,mapped.b)))*1.2,0.,1.);
  alpha*=(1.-smoothstep(3.8,4.48,max(abs(q.x),abs(q.y))))*fade;
  if(alpha<.008)discard;
  gl_FragColor=vec4(mapped*fade/max(alpha,.01),alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`
});
let lens=new T.Mesh(new T.PlaneGeometry(9,9),blackHoleMaterial);hole.add(lens);
// Celestial navigation chart
const starMap=createStarMap(glow);
let constellation=starMap.group,nodes=starMap.nodes,edges=starMap.edges;
scene.add(constellation);
// A luminous star anchors three distinct orbital bodies.
let system=group(),sun=createStar();system.add(sun);
let corona=halo(system,0xff9e42,5.4,.65);
let outerCorona=halo(system,0xff6622,8,.18);
let satellites=[];
const planetColors=[0x49b9ff,0xb991ff,0xffaa58];
for(let j=0;j<3;j++){
 let orbit=new T.Group();system.add(orbit);orbit.rotation.set(.90+j*.10,0,-.23);
 let r=1.65+j*.72;ring(orbit,r,.006,0x79b9ff,.40);
 let body=new T.Group();orbit.add(body);
 let moon=new T.Mesh(new T.SphereGeometry(.18+j*.035,40,28),new T.MeshStandardMaterial({map:createPlanetTexture(j),roughness:.82,emissive:planetColors[j],emissiveIntensity:.035}));
 body.add(moon);halo(body,planetColors[j],.85+j*.12,.28);
 satellites.push({moon,r,orbit,body});
}
let sunlight=new T.PointLight(0xffce83,35,12);system.add(sunlight);
let ambient=new T.AmbientLight(0x739bff,.55);scene.add(ambient);
// Jump gate
let gate=group();
let portal=createPortal();gate.add(portal);
for(let j=0;j<4;j++)ring(gate,1.67+j*.09,.009,j%2?0x7b76ff:0x55caff,.6-j*.08);
for(let j=0;j<3;j++){
 let band=new T.Group();gate.add(band);band.position.z=-j*.28;
 for(let k=0;k<8;k++){
  let arc=new T.Mesh(new T.TorusGeometry(1.82+j*.07,.025,8,32,Math.PI/4*.76),
   new T.MeshBasicMaterial({color:k%2?0x8295ff:0x6ae2ff,transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false}));
  arc.rotation.z=k*Math.PI/4+j*.17;band.add(arc);
 }
}
let tunnel=cloud(8500,.045,()=>{let a=rand()*6.283,r=.9+rand()*1.25,z=-rand()*8;return [r*Math.cos(a+z*.35),r*Math.sin(a+z*.35),z,.28,.5,1]},.85);gate.add(tunnel);
halo(gate,0x606bff,4,.12);
let streaks=cloud(1100,.07,()=>{let a=rand()*6.283,r=1.1+rand()*8;return [r*Math.cos(a),r*Math.sin(a),-rand()*30,.45,.65,1]},.55);scene.add(streaks);

let target=0,state=0,paused=initialPaused,t=0,prev=0,mx=0,my=0;
// All destinations occupy permanent coordinates in one shared world.
let groups=[hole,constellation,system,gate];
let centers=[new T.Vector3(2.3,0,0),new T.Vector3(5.8,1,-15),new T.Vector3(5.8,-.6,-30),new T.Vector3(5,1,-45)];
groups.forEach((o,i)=>o.position.copy(centers[i]));
// Camera rail runs beside each destination, leaving space for the chapter text.
let rail=new T.CatmullRomCurve3([
 new T.Vector3(0,0,10.4),new T.Vector3(1.8,.4,3.5),
 new T.Vector3(3.5,1,-4.6),new T.Vector3(2.1,.3,-11.5),
 new T.Vector3(3.5,-.6,-19.6),new T.Vector3(4.7,.1,-26.5),
 new T.Vector3(2.7,1,-34.6),new T.Vector3(1.1,.8,-41.5),
 new T.Vector3(2.7,1,-49.6)
],false,'catmullrom',.5);
// The same luminous route runs from the accretion disk through the constellation
// and along the outside of the stellar system into the portal.
let route=new T.CatmullRomCurve3([
 new T.Vector3(3.7,-.85,-.3),new T.Vector3(4.6,-.3,-5),
 nodes[0].clone().add(centers[1]),nodes[3].clone().add(centers[1]),
 new T.Vector3(6.7,-2.1,-24),new T.Vector3(8.4,-2.2,-30),
 new T.Vector3(7.2,-.5,-37),centers[3].clone()
]);
let trail=cloud(11000,.035,()=>{let u=rand(),p=route.getPoint(u),spread=.08+rand()*.38;return [p.x+(rand()-.5)*spread,p.y+(rand()-.5)*spread,p.z+(rand()-.5)*spread,.28,.53,1]},.65);scene.add(trail);
let guide=new T.Mesh(new T.TubeGeometry(route,420,.012,6,false),
 new T.MeshBasicMaterial({color:0x639fff,transparent:true,opacity:.25,blending:T.AdditiveBlending,depthWrite:false}));
scene.add(guide);
let routeSparks=[];
for(let i=0;i<18;i++)routeSparks.push(halo(scene,i%3?0x83cfff:0xb6a1ff,.27,.85));
// Distant stars remain visible throughout the flight.
let deep=cloud(17000,.065,()=>{let v=.3+rand()*.7;return [(rand()-.5)*90,(rand()-.5)*55,15-rand()*90,v*.65,v*.8,v]},.8);scene.add(deep);
// Nearby starlight bends around the pointer in projected space.
const gravityField={pointer:{value:new T.Vector2()},strength:{value:0},aspect:{value:1}};
[stars,neb,trail,deep,streaks,tunnel].forEach(points=>{
  points.material.onBeforeCompile=shader=>{
    shader.uniforms.gravityPointer=gravityField.pointer;
    shader.uniforms.gravityStrength=gravityField.strength;
    shader.uniforms.gravityAspect=gravityField.aspect;
    shader.vertexShader=shader.vertexShader.replace('void main() {',
      'uniform vec2 gravityPointer; uniform float gravityStrength; uniform float gravityAspect;\nvoid main() {')
      .replace('#include <project_vertex>',`#include <project_vertex>
      vec2 ndc=gl_Position.xy/gl_Position.w;
      vec2 delta=(ndc-gravityPointer)*vec2(gravityAspect,1.);
      float radius=length(delta);
      float field=exp(-radius*radius/0.055)*gravityStrength;
      vec2 tangent=vec2(-delta.y,delta.x);
      vec2 bend=(tangent*0.9+delta*0.48)*field;
      gl_Position.xy+=bend/vec2(gravityAspect,1.)*gl_Position.w;
      `);
  };
});
function move(e){
  mx=(e.clientX/Math.max(1,innerWidth)-.5)*2;
  my=(e.clientY/Math.max(1,innerHeight)-.5)*2;
  if(!paused) interaction.point(e.clientX,e.clientY,performance.now());
  gravityField.pointer.value.set(mx,-my);
  lastGravityInput=performance.now();
}
function press(e){
  if(!paused && e.pointerType==='mouse' && !e.target.closest('a,button,input,textarea,nav,header,.cards,.project-card'))
    interaction.press(e.clientX,e.clientY,performance.now());
}
function leave(){
  mx=0;my=0;interaction.leave();
}
window.addEventListener('pointermove',move,{passive:true});
window.addEventListener('pointerdown',press,{passive:true});
document.addEventListener('pointerleave',leave);
let velocity=0,lastState=0,viewX=0,viewY=0,lastGravityInput=-Infinity;
function railU(v){let knots=[0,.25,.5,.75,1],seg=Math.min(3,Math.floor(v)),f=v-seg;return T.MathUtils.lerp(knots[seg],knots[seg+1],f)}
let labels=Array.from(document.querySelectorAll('[data-orbit-label]'));
let projected=new T.Vector3();
let frameId=0;
function frame(now){let elapsed=Math.min(.25,(now-prev)/1000||0),dt=Math.min(.05,elapsed);prev=now;if(!paused)t+=dt;
let damping=1-Math.exp(-dt*6);
viewX+=(mx-viewX)*damping;viewY+=(my-viewY)*damping;
gravityField.aspect.value=innerWidth/Math.max(1,innerHeight);
let gravityTarget=paused?0:Math.max(0,1-(now-lastGravityInput)/1100);
gravityField.strength.value+=(gravityTarget-gravityField.strength.value)*damping;
let sections=['home','about','work','contact'].map(id=>document.getElementById(id));
let tops=sections.map(el=>el?el.getBoundingClientRect().top+scrollY:0);
target=0;for(let i=0;i<3;i++){if(scrollY>=tops[i])target=i+Math.max(0,Math.min(1,(scrollY-tops[i])/Math.max(1,tops[i+1]-tops[i])))}
state=paused?target:state+(target-state)*(1-Math.exp(-elapsed*4.5));
velocity=velocity*.9+Math.abs(state-lastState)*.1;lastState=state;
let u=railU(state),pos=rail.getPoint(u);
let mobile=innerWidth<760;
// On narrow screens move the rail to keep the destination above the text.
camera.position.copy(pos);if(mobile){camera.position.x+=2.3;camera.position.y-=1.3}
if(!paused){
  camera.position.x+=viewX*1.05+Math.sin(t*.55)*.18;
  camera.position.y-=viewY*.68+Math.cos(t*.43)*.12;
  camera.position.z+=Math.sin(t*.38)*.24;
}
camera.rotation.set(paused?0:-viewY*.025,paused?0:-viewX*.035,paused?0:-viewX*.012);
camera.fov=45+Math.min(1,velocity*40)*4;camera.updateProjectionMatrix();
lens.rotation.z=-.10+Math.sin(t*.45)*.035+viewX*.075;
lens.rotation.y=viewX*.12;lens.rotation.x=-viewY*.10;
blackHoleMaterial.uniforms.tm.value=t;
blackHoleMaterial.uniforms.fade.value=1-T.MathUtils.smoothstep(state,.25,.65);
lens.visible=state<.65;
// Destinations come into view in sequence as the camera follows the route.
const reveal=(a,b)=>T.MathUtils.smoothstep(state,a,b);
const constellationSize=reveal(.02,.36)*(1-reveal(1.45,1.82));
const systemSize=reveal(1.18,1.65)*(1-reveal(2.48,2.85));
const gateSize=reveal(2.10,2.58);
constellation.visible=constellationSize>.01;constellation.scale.setScalar(Math.max(.001,constellationSize));
system.visible=systemSize>.01;system.scale.setScalar(Math.max(.001,systemSize));
gate.visible=gateSize>.01;gate.scale.setScalar(Math.max(.001,gateSize));
blackHoleMaterial.uniforms.viewShift.value.set(paused?0:viewX*.65,paused?0:-viewY*.4);
constellation.rotation.z=Math.sin(t*.3)*.045;constellation.rotation.y=Math.sin(t*.22)*.09;sun.rotation.y=t*.12;sun.material.uniforms.tm.value=t;
portal.material.uniforms.tm.value=t;
corona.material.opacity=.60+Math.sin(t*1.8)*.045;
starMap.update(t);
satellites.forEach(({moon,r,body},i)=>{let a=t*(.25-i*.045)+i*2;body.position.set(r*Math.cos(a),r*Math.sin(a),0);moon.rotation.y=t*.3});
gate.rotation.z=Math.sin(t*.25)*.04;tunnel.rotation.z=t*.45;
routeSparks.forEach((s,i)=>{
 let u=(i/18+t*.024+state*.12)%1;
 s.position.copy(route.getPoint(u));
 s.material.opacity=.5+.3*Math.sin(i*2+t*2);
});
neb.rotation.z=Math.sin(t*.12)*.04;
stars.rotation.z=Math.sin(t*.12)*.012;
trail.rotation.z=Math.sin(t*.08)*.008;
renderer.render(scene,camera);
labels.forEach((el,i)=>{
 if(!satellites[i])return;
 let visible=Math.abs(state-2)<.13 && innerWidth>760;
 el.style.visibility=visible?'visible':'hidden';
 if(visible){
  satellites[i].body.getWorldPosition(projected);projected.project(camera);
  el.style.left=((projected.x*.5+.5)*innerWidth)+'px';
  el.style.top=((-projected.y*.5+.5)*innerHeight-20)+'px';
 }
});
interaction.update(now,paused);
renderer.autoClear=false;renderer.clearDepth();renderer.render(interaction.scene,interaction.camera);renderer.autoClear=true;
host.classList.add('ready');frameId=requestAnimationFrame(frame)}frameId=requestAnimationFrame(frame);

return {setPaused(v){paused=v;if(v)leave()},dispose(){cancelAnimationFrame(frameId);observer.disconnect();window.removeEventListener('resize',resize);window.removeEventListener('pointermove',move);window.removeEventListener('pointerdown',press);document.removeEventListener('pointerleave',leave);interaction.dispose();scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){let ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{m.map?.dispose();m.dispose()})}});glow.dispose();renderer.dispose();renderer.domElement.remove();host.classList.remove('ready')}};
}
