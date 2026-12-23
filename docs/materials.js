// One physically based material with two coats (main and second colour), procedural patterns and baked shading.
// Patterns work in model space, so the CAD parts need no UV maps.
import * as THREE from 'three';
export const LAY = { none: 0, hood: 1, stripe: 2, twin: 3, nose: 4, lower: 5, tail: 6 };
const VERT_HEAD = `attribute float _ao; varying vec3 vP, vM; varying float vAo;`;
const HEAD = `
varying vec3 vP, vM; varying float vAo; uniform mat3 normalMatrix;
uniform vec3 cA, cB; uniform vec4 fA, fB, gA, gB;   // f = metal, rough, coat, coatRough; g = flake, pearl, pattern, -
uniform int uLay; uniform sampler2D tHood, tNum; uniform vec4 uNum; uniform float uTyre; uniform vec3 cBand; uniform float uBand;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float r=0.;for(int k=0;k<8;k++){vec3 o=vec3(k&1,(k>>1)&1,(k>>2)&1);vec3 w=mix(1.-f,f,o);r+=w.x*w.y*w.z*h33(i+o).x;}return r;}
float edge(float d){float w=max(fwidth(d),1e-5);return smoothstep(-w*.6,w*.6,d);}
float band(float x,float a,float b){return edge(x-a)*edge(b-x);}
// q: CAD millimetres, x to the car's left, y backwards, z up
float layMask(vec3 q,vec3 n){
  if(uLay==0)return 0.; float up=smoothstep(-.02,.06,n.y);
  if(uLay==1)return edge(texture2D(tHood,vec2((q.x+600.)/1200.,(q.y+700.)/1900.)).r-.5)*up*step(380.,q.z);
  if(uLay==2)return edge(150.-abs(q.x));
  if(uLay==3)return band(abs(q.x),38.,150.);
  if(uLay==4)return edge(-505.+.00035*q.x*q.x-q.y);
  if(uLay==5)return edge(366.-q.z);
  return edge(q.y-2760.-.0004*q.x*q.x);}
vec4 disc(vec2 u){if(max(abs(u.x),abs(u.y))>1.)return vec4(0.);return texture2D(tNum,u*.5+.5);}
vec4 number(vec3 q,vec3 n){ if(uNum.x<.5)return vec4(0.); vec4 a=vec4(0.);
  if(n.y>.3&&q.z>400.&&q.y<200.)a=disc(vec2(q.x-18.,(q.y+215.)*1.07)/222.);
  if(abs(n.x)>.35&&q.z>200.){float s=sign(q.x);a=max(a,disc(vec2(s*(q.y-1690.),q.z-462.)/196.));} return a;}
struct Coat{vec3 c;vec4 f;vec4 g;};
vec2 dom(vec3 p,vec3 n){vec3 a=abs(n);return a.x>a.y&&a.x>a.z?p.zy:(a.y>a.z?p.xz:p.xy);}
void surf(inout Coat k,vec3 p,vec3 n,inout vec3 tilt){
  int pat=int(k.g.z+.5);float fw=length(fwidth(p));
  if(pat==1){float s=vn(vec3(p.x*900.,p.y*900.,p.z*22.)),t=vn(p*vec3(26.,26.,11.));float m=1.-smoothstep(.0008,.004,fw);tilt+=vec3(s-.5,(s-.5)*.6,0.)*.22*m+(t-.5)*.005;k.f.y+=(s-.5)*.12*m+(t-.5)*.05;k.c*=.93+.12*t;}
  else if(pat==2){vec2 u=dom(p,n)*95.;vec2 i=floor(u),f=fract(u)-.5;float w=step(2.,mod(i.x+i.y,4.));float m=1.-smoothstep(.003,.011,fw);float a=w>.5?f.x:f.y;vec3 d=abs(n.y)>.7?vec3(w,0.,1.-w):(abs(n.x)>.6?vec3(0.,1.-w,w):vec3(w,1.-w,0.));tilt+=d*a*.75*m;k.c*=mix(.62,mix(.34,.95,w)*(1.-.5*a*a*4.*.4),m);}
  else if(pat==3){vec2 u=vec2(p.x,p.y-p.z*1.02)*1000./92.;vec2 f=fract(u);vec2 wide=smoothstep(.0,.015,f)*(1.-smoothstep(.36,.375,f));vec2 th=smoothstep(.655,.665,f)*(1.-smoothstep(.69,.7,f)),li=smoothstep(.17,.178,f)*(1.-smoothstep(.2,.208,f));
    vec3 pale=mix(k.c,vec3(.62,.62,.58),.72),deep=k.c*.32;vec3 c=mix(mix(pale,k.c*.8,wide.x*.62),deep,wide.y*.62);c=mix(c,deep*.8,wide.x*wide.y*.7);c=mix(c,vec3(.42,.035,.03),max(th.x,th.y)*.75);c=mix(c,vec3(.75,.7,.5),max(li.x,li.y)*.6);
    float wv=sin(p.x*2600.+(p.y-p.z)*2600.);float m=1.-smoothstep(.0004,.0016,fw);k.c=c*(1.+.14*wv*m);tilt+=vec3(wv,0.,wv)*.12*m;}
  else if(pat==4){vec3 e=vec3(.0004,0.,0.);float m=1.-smoothstep(.0006,.003,fw);
    #define GR(x) (vn((x)*520.)+.5*vn((x)*1100.))
    float g=GR(p);tilt+=vec3(GR(p+e.xyy)-g,GR(p+e.yxy)-g,GR(p+e.yyx)-g)*-.9*m;k.f.y+=(g-.75)*.18;k.c*=.86+.2*vn(p*30.);}
  else if(pat==5){float a=atan(p.x,p.y-.722);float g=vn(vec3(a*7.,length(p.xy)*620.,p.z*620.)),b=vn(vec3(a*3.,p.z*300.,length(p.xy)*160.));k.c*=.62+.55*g*.6+.45*b*.7;k.c=mix(k.c,k.c*vec3(.55,.42,.34),smoothstep(.62,.8,b));}
  else if(pat==6){float g=vn(p*900.),b=vn(p*24.);k.c*=.8+.22*g+.25*(b-.5);}
}
vec3 flakeN(vec3 p){ // sparkle that keeps its size on screen: cell size follows the pixel size
  float fw=max(length(fwidth(p))*.9,.00045),l=log2(fw/.00045),i=floor(l);float s=.00045*exp2(i);
  vec3 a=h33(floor(p/s)+7.)-.5,b=h33(floor(p/(s*2.))+7.)-.5;return mix(a,b,fract(l));}
`;
const COLOR = `
  vec3 q=vec3(vP.x,-vP.z,vP.y)*1000.; vec3 gN=normalize(vM); vec3 tilt=vec3(0.); Coat kA=Coat(cA,fA,gA);
  float mB=layMask(q,gN); if(mB>.001){Coat kB=Coat(cB,fB,gB); vec3 tB=vec3(0.); surf(kB,vP,gN,tB); vec3 tA=vec3(0.); if(mB<.999)surf(kA,vP,gN,tA); tilt=mix(tA,tB,mB); kA.c=mix(kA.c,kB.c,mB); kA.f=mix(kA.f,kB.f,mB); kA.g.xy=mix(kA.g.xy,kB.g.xy,mB);} else surf(kA,vP,gN,tilt);
  vec4 nm=number(q,gN); if(nm.a>.001){kA.c=mix(kA.c,nm.rgb,nm.a);kA.f=mix(kA.f,vec4(0.,.5,max(kA.f.z,.6),kA.f.w),nm.a);kA.g.xy*=1.-nm.a;tilt*=1.-nm.a;}
  if(uTyre>.5){vec2 w=vec2(vP.z-(q.y>1200.?-2.35:0.),vP.y-(q.y>1200.?.347:.340));float r=length(w)*1000.,sw=step(.55,abs(gN.x));float bd=band(r,236.,262.)*sw*uBand;kA.c=mix(kA.c,cBand,bd);kA.f.y=mix(.88,.6,bd);kA.c*=.9+.2*vn(vP*60.);}
  float NV=saturate(dot(normalize(vNormal),normalize(vViewPosition)));
  if(kA.g.y>.001){float e=1.-NV;vec3 sh=vec3(kA.c.b,kA.c.r,kA.c.g)*1.25+vec3(.05,.03,.09);kA.c=mix(kA.c,kA.g.y>.7?sh:kA.c*kA.c*.7,smoothstep(.18,.95,e)*min(kA.g.y,1.)*.75);}
  if(kA.g.x>.001)kA.c*=1.+(h33(floor(vP/max(length(fwidth(vP))*1.1,.0006))).x-.5)*.16*kA.g.x;
  diffuseColor.rgb=kA.c;`;
export function makeMaterial(shared, opt = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, clearcoat: 1, roughness: .5, metalness: 0, side: opt.side ?? THREE.FrontSide });
  const u = m.userData.u = { cA: { value: new THREE.Color() }, cB: { value: new THREE.Color() }, fA: { value: new THREE.Vector4(0, .5, 0, 0) }, fB: { value: new THREE.Vector4(0, .5, 0, 0) }, gA: { value: new THREE.Vector4() }, gB: { value: new THREE.Vector4() },
    uLay: { value: 0 }, tHood: shared.tHood, tNum: shared.tNum, uNum: { value: new THREE.Vector4() }, uTyre: { value: opt.tyre ? 1 : 0 }, cBand: { value: new THREE.Color() }, uBand: { value: 0 } };
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT_HEAD).replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;vM=normal;vAo=_ao;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <color_fragment>', COLOR)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(kA.f.y,.03,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=kA.f.x;')
      .replace('#include <normal_fragment_maps>', 'if(kA.g.x>.001)tilt+=flakeN(vP)*kA.g.x*.17; normal=normalize(normal+normalMatrix*tilt);')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat=kA.f.z;material.clearcoatRoughness=clamp(kA.f.w,.02,1.);')
      .replace('#include <aomap_fragment>', `float ao=vAo; float so=saturate(pow(NV+ao,exp2(-12.*roughnessFactor-1.))-1.+ao); so=mix(so,1.,smoothstep(.55,.95,ao)*.6);
        reflectedLight.indirectDiffuse*=.66*ao*mix(vec3(1.),1.+kA.c*.5,1.-ao); reflectedLight.indirectSpecular*=so; clearcoatSpecularIndirect*=so; reflectedLight.directDiffuse*=smoothstep(0.,.35,ao); reflectedLight.directSpecular*=smoothstep(0.,.35,ao); clearcoatSpecularDirect*=smoothstep(0.,.35,ao);`)
      .replace('void main() {', 'void main() {'); };
  m.customProgramCacheKey = () => 'coat2'; return m;
}
export function setCoat(m, which, fin, hex, tune = {}) { const u = m.userData.u; u['c' + which].value.set(hex); u['f' + which].value.set(fin.metal, tune.rough ?? fin.rough, fin.coat, fin.coatRough); u['g' + which].value.set(fin.flake * (tune.flake ?? 1), fin.pearl, fin.pat, 0); }
export function hoodTexture(poly) { // outline drawn from above: x -600..600, y -700..1200 mm
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1621; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#fff'; g.beginPath();
  for (const [x, y] of poly) g.lineTo((x + 600) / 1200 * c.width, c.height - (y + 700) / 1900 * c.height); g.closePath(); g.fill(); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; }
export function numberTexture() { const c = document.createElement('canvas'); c.width = c.height = 1024; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.premultiplyAlpha = false;
  t.userData.draw = ({ text, disc, ink }) => { const g = c.getContext('2d'); g.clearRect(0, 0, 1024, 1024); g.fillStyle = disc; g.beginPath(); g.arc(512, 512, 505, 0, 7); g.fill(); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; let s = 760; const font = () => g.font = `700 ${s}px Bahnschrift, "DIN Alternate", "Arial Narrow", Arial, sans-serif`; font(); while (g.measureText(text).width > 800 && s > 200) { s -= 10; font(); }
    const b = g.measureText(text); g.fillText(text, 512, 512 + (b.actualBoundingBoxAscent - b.actualBoundingBoxDescent) / 2); t.needsUpdate = true; }; return t; }
