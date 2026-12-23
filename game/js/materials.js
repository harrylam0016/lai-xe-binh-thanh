// Uniform dung chung + ham va shader: anh den duong ban dem, bong do xa, mat duong uot.
import * as THREE from 'three';
export const U = { uTime: { value: 0 }, uNight: { value: 0 }, uWet: { value: 0 }, uLit: { value: 0 }, uLamp: { value: null }, uLampR: { value: new THREE.Vector4(0, 0, 1, 1) }, uBig: { value: null }, uBigR: { value: new THREE.Vector4(0, 0, 1, 1) }, uFarT: { value: null }, uFarM: { value: new THREE.Matrix4() }, uFarOn: { value: 0 }, uFocus: { value: new THREE.Vector3() }, uWind: { value: 1 }, uWarm: { value: new THREE.Vector3(1, 1, 1) } }; // uWarm: chi dung khi khong co hau ky (may yeu)
const VP = `varying vec3 vWP;uniform float uTime,uWind;\n`;
const FP = `varying vec3 vWP;uniform float uTime,uNight,uWet,uLit,uFarOn;uniform vec3 uWarm;uniform sampler2D uLamp,uFarT;uniform vec4 uLampR;uniform mat4 uFarM;uniform vec3 uFocus;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.03+7.)*.25+vn(p*4.1+3.)*.125+vn(p*8.2)*.0625;}
float farShadow(){if(uFarOn<.5)return 1.;vec4 q=uFarM*vec4(vWP,1.);vec3 s=q.xyz*.5+.5;if(s.x<.01||s.y<.01||s.x>.99||s.y>.99)return 1.;float o=0.;const float e=1./2048.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)o+=step(s.z-.0016,texture2D(uFarT,s.xy+vec2(i,j)*e*1.1).r);o/=9.;return mix(1.,o,smoothstep(48.,66.,distance(vWP.xz,uFocus.xz)));}
vec3 lampLight(){vec2 lx=abs(vWP.xz-cameraPosition.xz);if(max(lx.x,lx.y)>1000.)return vec3(0.);vec3 c=texture2D(uLamp,(vWP.xz-uLampR.xy)*uLampR.zw).rgb;return c*(.3+.62*c)*uNight*1.05*(1.-.85*smoothstep(3.,12.,vWP.y))*(1.-smoothstep(12.,22.,vWP.y))*(.8+.2*smoothstep(0.,1.5,vWP.y));}\n`;
export function patch(m, o = {}) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.uniforms || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VP + (o.vPars || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vert || ''))
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (o.vnorm || ''))
      .replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvWP=(modelMatrix*q).xyz;}\n' + (o.vEnd || ''));
    let f = s.fragmentShader; const add = (k, c) => { if (c) f = f.replace(`#include <${k}>`, `#include <${k}>\n${c}\n`); };
    f = f.replace('#include <common>', '#include <common>\n' + FP + (o.fPars || ''));
    add('color_fragment', o.color); add('roughnessmap_fragment', o.rough); add('metalnessmap_fragment', o.metal); add('normal_fragment_maps', o.normal); add('emissivemap_fragment', o.emis);
    if (m.isMeshStandardMaterial || m.isMeshLambertMaterial) { add('lights_fragment_begin', '{float fs=farShadow();reflectedLight.directDiffuse*=fs;reflectedLight.directSpecular*=fs;}'); add('lights_fragment_end', 'reflectedLight.indirectDiffuse+=diffuseColor.rgb*lampLight();'); }
    add('opaque_fragment', 'gl_FragColor.rgb*=uWarm;'); s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => o.key || 'p' + JSON.stringify([o.vert, o.color, o.rough, o.emis, o.normal, o.vEnd]); return m;
}
