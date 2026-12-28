import * as T from 'three';
import { createStar } from './createCelestialObjects';

// A three-dimensional celestial chart with an asymmetric navigation route.
export function createStarMap(glow) {
 const group=new T.Group();
 const nodes=[
  new T.Vector3(-2.05,-.72,.25),new T.Vector3(-1.32,.46,-.20),
  new T.Vector3(-.20,.10,.42),new T.Vector3(.48,1.20,-.28),
  new T.Vector3(1.60,.58,.15),new T.Vector3(1.98,-.68,-.26),
  new T.Vector3(.42,-1.12,.1)
 ];
 const edges=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,2],[1,6],[2,4]];
 let seed=829;function random(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646}
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d');
 const radial=ctx.createRadialGradient(64,64,0,64,64,64);
 radial.addColorStop(0,'rgba(255,255,255,1)');radial.addColorStop(.06,'rgba(255,255,255,.95)');
 radial.addColorStop(.2,'rgba(255,255,255,.28)');radial.addColorStop(1,'rgba(255,255,255,0)');
 ctx.fillStyle=radial;ctx.fillRect(0,0,128,128);
 ctx.save();ctx.translate(64,64);ctx.rotate(.18);
 for(let j=0;j<4;j++){
  const ray=ctx.createLinearGradient(0,0,0,-60);
  ray.addColorStop(0,'rgba(255,255,255,.9)');ray.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=ray;ctx.beginPath();ctx.moveTo(-1.6,0);ctx.lineTo(0,-60);ctx.lineTo(1.6,0);ctx.fill();
  ctx.rotate(Math.PI/2);
 }
 ctx.restore();
 const flareTexture=new T.CanvasTexture(canvas);
 const colors=[0x84caff,0xb0dfff,0x9aafff,0xc6dfff,0xffcb99,0x87cfff,0x9d9aff];
 function sprite(parent,texture,color,size,opacity){
  const s=new T.Sprite(new T.SpriteMaterial({map:texture,color,transparent:true,opacity,
   blending:T.AdditiveBlending,depthWrite:false}));
  s.scale.set(size,size,1);parent.add(s);return s;
 }
 const stars=[];
 nodes.forEach((p,i)=>{
  const anchor=new T.Group();anchor.position.copy(p);group.add(anchor);
  const star=createStar();
  star.material.uniforms.tint={value:new T.Color(colors[i])};
  // Color the same granular stellar surface with each star's temperature.
  star.material.fragmentShader=star.material.fragmentShader
   .replace('uniform float tm;','uniform float tm;uniform vec3 tint;')
   .replace('gl_FragColor=vec4(col*1.65,1.);','gl_FragColor=vec4(mix(tint,vec3(1.),spot*.62)*1.8,1.);');
  const radius=i===2?.13:i===4?.105:.065+random()*.025;
  star.scale.setScalar(radius/.94);anchor.add(star);
  sprite(anchor,glow,colors[i],radius*9,.72);
  const spikes=sprite(anchor,flareTexture,colors[i],radius*13,.85);
  stars.push({star,spikes});
 });
 const curves=[];
 edges.forEach(([a,b],i)=>{
  const mid=nodes[a].clone().lerp(nodes[b],.5);
  mid.z-=.16;mid.y+=Math.sin(i*2.1)*.11;
  const curve=new T.QuadraticBezierCurve3(nodes[a],mid,nodes[b]);curves.push(curve);
  for(const [radius,opacity] of [[.022,.12],[.006,.65]]){
   const line=new T.Mesh(new T.TubeGeometry(curve,48,radius,6,false),
    new T.MeshBasicMaterial({color:0x7ebdff,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false}));
   group.add(line);
  }
 });
 const pulses=curves.map((_,i)=>sprite(group,glow,i%3?0x9bddff:0xd0b6ff,.24,.8));

 // Soft, domain-warped gas clouds on two depth layers.
 const nebula=[];
 for(let j=0;j<2;j++){
  const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
   uniforms:{tm:{value:0},layer:{value:j}},
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 v;uniform float tm;uniform float layer;
   float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
   float fbm(vec2 p){float s=0.,a=.5;for(int k=0;k<5;k++){s+=a*noise(p);p=mat2(.8,-.6,.6,.8)*p*2.03+7.1;a*=.5;}return s;}
   void main(){
    vec2 p=(v-.5)*2.;float edge=(1.-smoothstep(.56,1.,length(p*vec2(.86,1.1))))*(1.-smoothstep(.72,1.,max(abs(p.x),abs(p.y))));
    float band=exp(-pow(abs(p.y-.28*sin(p.x*3.8)-p.x*.22)*2.7,2.));
    vec2 q=v*5.+vec2(layer*12.,tm*.008);
    float warp=fbm(q+vec2(fbm(q+2.1)*2.,fbm(q+8.3)*2.));
    float density=smoothstep(.25,.8,warp)*band*edge;
    vec3 c=mix(vec3(.10,.23,.64),vec3(.52,.21,.72),smoothstep(.36,.68,warp));
    c=mix(c,vec3(.12,.65,.83),smoothstep(.62,.85,warp)*.6);
    gl_FragColor=vec4(c,density*.43);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
  });
  const mesh=new T.Mesh(new T.PlaneGeometry(7.8,5.1),material);
  mesh.position.set(0,0,-1.15-j*.65);mesh.rotation.z=-.12+j*.2;
  group.add(mesh);nebula.push(mesh);
 }
 const positions=[],colorsAttr=[];
 for(let i=0;i<2200;i++){
  const x=(random()-.5)*6.2;
  const y=.32*Math.sin(x*1.6)+x*.16+(random()+random()+random()-1.5)*1.25;
  positions.push(x,y,-.7-random()*1.4);
  const c=new T.Color().setHSL(.57+random()*.19,.55,.35+random()*.4);
  colorsAttr.push(c.r,c.g,c.b);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colorsAttr,3));
 const dust=new T.Points(geo,new T.PointsMaterial({map:glow,size:.038,vertexColors:true,
  transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false}));
 group.add(dust);
 function update(t){
  stars.forEach(({star,spikes},i)=>{
   star.material.uniforms.tm.value=t*.5;
   spikes.material.opacity=.78+Math.sin(t*1.7+i*2)*.12;
  });
  pulses.forEach((s,i)=>{
   const u=(t*.22+i*.173)%1;
   s.position.copy(curves[i].getPoint(u));
   s.material.opacity=Math.sin(u*Math.PI)*.9;
  });
  nebula.forEach(n=>n.material.uniforms.tm.value=t);
 }
 return {group,nodes,edges,update};
}
