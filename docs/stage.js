// Lighting stages, built in code: each is a small bright scene that is turned into the reflection map.
import * as THREE from 'three';
const lin = (hex, k = 1) => new THREE.Color(hex).multiplyScalar(k);
const dome = (stops, floor) => new THREE.Mesh(new THREE.SphereGeometry(40, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: stops[0] }, b: { value: stops[1] }, c: { value: stops[2] }, f: { value: floor } },
  vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;uniform vec3 a,b,c,f;void main(){float y=normalize(d).y;vec3 k=y>0.?mix(a,mix(b,c,smoothstep(.15,.9,y)),smoothstep(0.,.22,y)):mix(a,f,smoothstep(0.,-.06,y));gl_FragColor=vec4(k,1.);}' }));
const card = (w, h, pos, look, col) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })); m.position.set(...pos); m.lookAt(...look); return m; };
export const STAGES = {
  studio: { label: 'Studio', back: '#d9d8d4', floor: '#cfcdc8', sun: [2, 7, 3, '#ffffff', .7], shadow: .8, exposure: 1, make: () => [dome([lin('#cfcdc8', .95), lin('#a5a4a2', .75), lin('#77777a', .55)], lin('#c4c1bb', .7)),
    card(3, 10, [0, 6, 0], [0, 0, 0], lin('#ffffff', 8)), card(7, 1.5, [8, 3, 0], [0, .6, 0], lin('#fffaf2', 5)), card(7, 1.5, [-8, 3, 0], [0, .6, 0], lin('#f2f7ff', 5)), card(5, 2, [0, 3.2, 10], [0, .5, 0], lin('#ffffff', 3)), card(5, 1.6, [0, 3, -10], [0, .5, 0], lin('#ffffff', 3)), card(.8, 5, [7, 2.4, 7], [0, .6, 0], lin('#141414', 1))] },
  daylight: { label: 'Daylight', back: '#bcd0df', floor: '#a9a7a1', sun: [5, 8, 4, '#fff1dc', 3.2], shadow: .75, exposure: .92, make: () => [dome([lin('#eef0ee', 1.45), lin('#b4cadb', 1.2), lin('#7ba0c4', .95)], lin('#8b8984', .55)), card(1.1, 1.1, [18, 29, 14.5], [0, 0, 0], lin('#fff3dd', 160)),
    ...[[-22, 9, 8, 14, 3], [16, 12, -20, 16, 3.4], [2, 16, 24, 12, 3]].map(([x, y, z, w, h]) => card(w, h, [x, y, z], [0, 0, 0], lin('#ffffff', 1.7)))] },
  sunset: { label: 'Sunset', back: '#d79a74', floor: '#7c6152', sun: [-7, 4.2, 4.5, '#ffb070', 3.4], shadow: .7, exposure: .95, make: () => [dome([lin('#ffae6a', 1.7), lin('#d8a08c', .85), lin('#66749a', .6)], lin('#6a4a3a', .4)), card(2.2, 2.2, [-30, 8, 19], [0, 0, 0], lin('#ffc98a', 60)), card(26, 1.6, [-24, 5, 14], [0, 1, 0], lin('#ff9a5a', 3))] },
  night: { label: 'Night garage', back: '#15171a', floor: '#1d1f22', sun: [1, 7, 2, '#dfe9ff', .5], shadow: .85, exposure: 1.1, make: () => [dome([lin('#24272c', .35), lin('#15171a', .3), lin('#0b0c0e', .3)], lin('#191b1e', .3)),
    ...[-3.2, -1.1, 1.1, 3.2].map((x) => card(.22, 13, [x, 5, 0], [x, 0, 0], lin('#eef4ff', 22))), card(11, .25, [9, 1.7, 0], [0, 1, 0], lin('#ffd9a8', 9)), card(11, .25, [-9, 1.7, 0], [0, 1, 0], lin('#ffd9a8', 9)), card(4, .3, [0, 3, 11], [0, 1, 0], lin('#eef4ff', 14))] },
};
const cache = {};
export function envMap(renderer, name) { if (!cache[name]) { const p = new THREE.PMREMGenerator(renderer), s = new THREE.Scene(); s.add(...STAGES[name].make()); cache[name] = p.fromScene(s, .004, .1, 100).texture; p.dispose(); } return cache[name]; }
