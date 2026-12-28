import * as T from 'three';

const noise = `
float hash(vec3 p){return fract(sin(dot(p,vec3(17.1,71.7,113.5)))*43758.5);}
float noise(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+1.),f.x),f.y),f.z);
}
`;

export function createStar() {
 const material=new T.ShaderMaterial({
  uniforms:{tm:{value:0}},
  vertexShader:`varying vec3 p;varying vec3 n;varying vec3 eye;
  void main(){p=position;n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);eye=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`varying vec3 p;varying vec3 n;varying vec3 eye;uniform float tm;
  ${noise}
  void main(){
   vec3 q=normalize(p)*5.;q+=vec3(tm*.055,0.,tm*.025);
   float cells=noise(q*2.)*.46+noise(q*5.)*.30+noise(q*12.)*.16+noise(q*27.)*.08;
   float spot=smoothstep(.28,.74,cells);
   float limb=pow(1.-max(0.,dot(normalize(n),eye)),2.);
   vec3 col=mix(vec3(1.,.18,.015),vec3(1.,.82,.34),spot);
   col=mix(col,vec3(1.,.35,.04),limb*.65);
   gl_FragColor=vec4(col*1.65,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 });
 return new T.Mesh(new T.SphereGeometry(.94,96,64),material);
}

export function createPlanetTexture(kind) {
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=128;
 const ctx=canvas.getContext('2d'),image=ctx.createImageData(256,128);
 const palettes=[[[8,37,91],[49,161,203]],[[43,22,92],[177,130,223]],[[89,36,12],[242,161,70]]];
 for(let y=0;y<128;y++)for(let x=0;x<256;x++){
  const a=x/256*Math.PI*2,b=y/128*Math.PI;
  const u=Math.cos(a)*Math.sin(b),v=Math.cos(b),w=Math.sin(a)*Math.sin(b);
  const f=(Math.sin(u*13+Math.sin(w*9)*2+v*7)+Math.sin(v*23+w*15)+Math.sin(u*47-w*31+v*29)*.35)/2.35;
  const t=Math.max(0,Math.min(1,.5+f*.48)),i=(y*256+x)*4;
  for(let c=0;c<3;c++)image.data[i+c]=palettes[kind][0][c]*(1-t)+palettes[kind][1][c]*t;
  image.data[i+3]=255;
 }
 ctx.putImageData(image,0,0);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 return texture;
}

export function createPortal() {
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{tm:{value:0}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform float tm;
  ${noise}
  void main(){
   vec2 p=(v-.5)*2.;float r=length(p);if(r>1.)discard;
   float a=atan(p.y,p.x);
   float spiral=a+3.8*log(r+.09)-tm*.65;
   vec3 q=vec3(cos(spiral)*r*5.,sin(spiral)*r*5.,r*9.-tm*.3);
   float f=noise(q)*.6+noise(q*2.8)*.3+noise(q*7.)*.1;
   float threads=pow(max(0.,cos(spiral*12.+f*8.)),9.);
   float rimDistance=(r-.88)*24.;float rim=exp(-rimDistance*rimDistance);
   float center=exp(-r*r*28.);
   float alpha=(1.-smoothstep(.90,1.,r))*smoothstep(0.,.10,r);
   vec3 c=mix(vec3(.12,.18,.85),vec3(.22,.85,1.),f);
   c=c*(f*.55+threads*1.3+rim*2.)+vec3(.7,.8,1.)*center*1.4;
   gl_FragColor=vec4(c,alpha*.88);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 });
 return new T.Mesh(new T.PlaneGeometry(3.7,3.7),material);
}
