import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { FINISH, ZONES, LAYOUT, COLORS, SCHEMES, paletteOf, scheme } from './data.js';
import { makeMaterial, setCoat, hoodTexture, numberTexture, LAY } from './materials.js';
import { STAGES, envMap } from './stage.js';
const $ = (s) => document.querySelector(s), el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); for (const [a, v] of Object.entries(p)) if (a.startsWith('aria')) e.setAttribute(a.replace('aria', 'aria-').toLowerCase(), v); e.append(...k); return e; };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// ---------- scene
const view = $('#view'), renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.NeutralToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; view.prepend(renderer.domElement);
renderer.domElement.setAttribute('aria-label', '3D view of the car. Drag to turn, scroll to zoom, click a part to choose it.');
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .05, 120), orbit = new OrbitControls(cam, renderer.domElement);
Object.assign(orbit, { enableDamping: true, dampingFactor: .08, minDistance: .7, maxDistance: 16, maxPolarAngle: Math.PI / 2 - .02, enablePan: false });
const sun = new THREE.DirectionalLight(); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4.6, right: 4.6, top: 4.6, bottom: -4.6, near: 1, far: 26 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; sun.shadow.radius = 5; sun.target.position.set(0, .3, -1.5); scene.add(sun, sun.target);
const floorTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = g.createRadialGradient(128, 128, 10, 128, 128, 128); r.addColorStop(0, '#fff'); r.addColorStop(.35, '#ccc'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })();
const lay = (geo, mat, y) => { const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.set(0, y, -1.5); m.renderOrder = y * 1000; scene.add(m); return m; };
const floor = lay(new THREE.CircleGeometry(13, 64), new THREE.MeshBasicMaterial({ alphaMap: floorTex, transparent: true, toneMapped: false, depthWrite: false }), -.004), cast = lay(new THREE.PlaneGeometry(22, 22), new THREE.ShadowMaterial({ opacity: .3, depthWrite: false }), -.003); cast.receiveShadow = true;
// ---------- car
const shared = { tHood: { value: null }, tNum: { value: numberTexture() } }, mats = {}, zoneOf = {};
for (const [z, d] of Object.entries(ZONES)) for (const p of d.parts) { zoneOf[p] = z; mats[p] = makeMaterial(shared, { tyre: p === 'tyres' }); }
for (const p of ['dark', 'mesh', 'carriers', 'dialblack', 'dialwhite', 'frame', 'seatmetal', 'mirrors']) mats[p] = makeMaterial(shared);
for (const [p, fin, hex, rough] of [['dark', 'matte', '#0c0d0e'], ['mesh', 'satin', '#2a2c2e'], ['carriers', 'satin', '#8d8f90'], ['dialblack', 'gloss', '#08090a'], ['dialwhite', 'matte', '#f0eee4'], ['frame', 'gloss', '#0d0e0f'], ['seatmetal', 'satin', '#6d7175'], ['mirrors', 'chrome', '#f2f4f5', .03]]) setCoat(mats[p], 'A', FINISH[fin], hex, { rough });
mats.glass = new THREE.MeshPhysicalMaterial({ color: '#eaf2f2', roughness: .03, metalness: 0, transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false, specularIntensity: 1 });
let S, zone = 'body', dirty = 3, car; const need = (n = 2) => { dirty = Math.max(dirty, n); };
function paint(s) {
  const put = (p, [fin, hex], w = 'A', tune) => setCoat(mats[p], w, FINISH[fin], hex, tune);
  put('body', s.body, 'A', s.tune?.body); put('body', s.accent, 'B', s.tune?.accent); mats.body.userData.u.uLay.value = LAY[s.accent[2]] ?? 0; mats.body.userData.u.uNum.value.x = s.number.on && s.number.text ? 1 : 0; shared.tNum.value.userData.draw(s.number);
  for (const z of ['wheels', 'bright', 'dash', 'steering', 'seat', 'trim']) for (const p of ZONES[z].parts) put(p, s[z]);
  setCoat(mats.tyres, 'A', FINISH.matte, s.tyres.wall); const u = mats.tyres.userData.u; u.uBand.value = s.tyres.band === 'none' ? 0 : 1; if (s.tyres.band !== 'none') u.cBand.value.set(s.tyres.band); need();
}
// ---------- stage and camera
let stage = 'studio';
function light(name) { stage = name; const t = STAGES[name]; scene.background = new THREE.Color(t.back); scene.environment = envMap(renderer, name); floor.material.color.set(t.floor); cast.material.opacity = name === 'daylight' || name === 'sunset' ? .42 : .12; if (ground) ground.material.opacity = t.shadow;
  const [x, y, z, c, k] = t.sun; sun.position.set(x, y, z - 1.5); sun.color.set(c); sun.intensity = k; renderer.toneMappingExposure = t.exposure; renderer.shadowMap.needsUpdate = true; need(3); bar(); }
let ground; const VIEWS = { 'Three-quarter': [[4.6, 1.75, 5.6], [0, .42, -1.45]], Side: [[9.6, .95, -1.5], [0, .45, -1.5]], Rear: [[-4.3, 2.3, -8.4], [0, .42, -1.65]], Top: [[.01, 10.6, -1.5], [0, .3, -1.5]], Cockpit: [[1.1, 1.75, -3.15], [0, .68, -1.72]], Wheel: [[2.7, .62, 1.15], [.7, .38, -.05]] };
let fly = null, viewName = 'Three-quarter';
const fit = () => Math.max(.82, 1.02 / cam.aspect);
function go(name, now) { viewName = name; const [p, t] = VIEWS[name], T = new THREE.Vector3(...t), wide = name !== 'Cockpit' && name !== 'Wheel', P = new THREE.Vector3(...p).sub(T).multiplyScalar(wide ? fit() : 1).add(T);
  if (now || calm) { cam.position.copy(P); orbit.target.copy(T); fly = null; } else fly = { t: performance.now(), a: cam.position.clone().sub(orbit.target), b: P.clone().sub(T), ta: orbit.target.clone(), tb: T }; need(3); bar(); }
function size() { const w = view.clientWidth, h = view.clientHeight; if (!w || !h) return; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); need(); }
let used = false; orbit.addEventListener('start', () => { fly = null; used = true; }); orbit.addEventListener('change', () => need());
new ResizeObserver(() => { size(); if (car && !used) go(viewName, true); }).observe(view);
const sph = new THREE.Spherical(), spa = new THREE.Spherical(), spb = new THREE.Spherical();
function tick(now) { requestAnimationFrame(tick); if (!car) return;
  if (fly) { const k = Math.min((now - fly.t) / 900, 1), e = k * k * (3 - 2 * k); spa.setFromVector3(fly.a); spb.setFromVector3(fly.b); let d = spb.theta - spa.theta; d -= Math.PI * 2 * Math.round(d / Math.PI / 2); sph.set(spa.radius + (spb.radius - spa.radius) * e, spa.phi + (spb.phi - spa.phi) * e, spa.theta + d * e); orbit.target.lerpVectors(fly.ta, fly.tb, e); cam.position.setFromSpherical(sph).add(orbit.target); need(); if (k === 1) fly = null; }
  orbit.update(); if (dirty > 0) { dirty--; renderer.render(scene, cam); } }
// click a part to choose it
const ray = new THREE.Raycaster(); let down; renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', (e) => { if (!down || !car || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 4) return; const r = renderer.domElement.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); const h = ray.intersectObject(car, true).find((x) => x.object.name !== 'glass'); if (h && zoneOf[h.object.name]) { zone = zoneOf[h.object.name]; panel(); } });
// ---------- state: undo, link, kept schemes
const past = [], next = []; let lastKey = '', lastT = 0; const copy = (o) => structuredClone(o);
const enc = (s) => btoa(unescape(encodeURIComponent(JSON.stringify(s)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const HEX = /^#[0-9a-f]{6}$/i;
function clean(o) { const d = scheme(); if (!o || typeof o !== 'object') return null; for (const z of Object.keys(d)) { const v = o[z]; if (Array.isArray(d[z]) && Array.isArray(v)) { if (ZONES[z].finishes.includes(v[0])) d[z][0] = v[0]; if (HEX.test(v[1])) d[z][1] = v[1]; if (z === 'accent' && v[2] in LAYOUT) d[z][2] = v[2]; } }
  if (o.number) { d.number.on = !!o.number.on; d.number.text = String(o.number.text ?? '').replace(/[^0-9A-Za-z]/g, '').slice(0, 3); for (const k of ['disc', 'ink']) if (HEX.test(o.number[k])) d.number[k] = o.number[k]; } if (o.tyres) { if (HEX.test(o.tyres.wall)) d.tyres.wall = o.tyres.wall; if (HEX.test(o.tyres.band)) d.tyres.band = o.tyres.band; }
  for (const z of ['body', 'accent']) { const t = o.tune?.[z]; if (t) { d.tune ??= {}; d.tune[z] = {}; if (t.rough >= 0 && t.rough <= 1) d.tune[z].rough = +t.rough; if (t.flake >= 0 && t.flake <= 2) d.tune[z].flake = +t.flake; } } return d; }
const dec = (h) => { try { return clean(JSON.parse(decodeURIComponent(escape(atob(h.replace(/-/g, '+').replace(/_/g, '/')))))); } catch { return null; } };
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
function edit(key, fn) { const now = Date.now(); if (key !== lastKey || now - lastT > 900) { past.push(copy(S)); if (past.length > 80) past.shift(); } lastKey = key; lastT = now; next.length = 0; fn(S); after(); }
function after(full = true) { paint(S); store.set('w196.now', S); if (full) panel(); marks(); }
function swap(from, to) { if (!from.length) return; to.push(copy(S)); S = from.pop(); lastKey = ''; after(); }
const wear = (s) => edit('scheme' + Math.random(), () => { S = copy(s); });
// ---------- panel
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function bar() { $('#views').replaceChildren(...Object.keys(VIEWS).map((v) => el('button', { textContent: v, ariaPressed: v === viewName, onclick: () => { used = false; go(v); } }))); $('#stages').replaceChildren(...Object.entries(STAGES).map(([k, v]) => el('button', { textContent: v.label, ariaPressed: k === stage, onclick: () => light(k) }))); }
const thumbs = []; let tab = 0;
function shelf() { const kept = store.get('w196.kept', []).map(clean).filter(Boolean), box = $('#schemes'); box.replaceChildren(); thumbs.length = 0;
  const row = (list, mine) => { const r = el('div', { className: 'row' + (mine ? ' mine' : '') }); list.forEach(([name, s], i) => { const c = el('canvas', { width: 264, height: 148 }), b = el('button', { onclick: () => wear(s) }, c, name); if (mine) b.append(el('s', { textContent: '×', title: 'Remove', onclick: (e) => { e.stopPropagation(); const k = store.get('w196.kept', []); k.splice(i, 1); store.set('w196.kept', k); shelf(); } })); thumbs.push([b, s, c]); r.append(b); }); box.append(r); };
  const sets = [...SCHEMES, ...(kept.length ? [['Yours', kept.map((s, i) => ['Scheme ' + (i + 1), s])]] : [])]; tab = Math.min(tab, sets.length - 1);
  box.append(el('div', { className: 'tabs' }, ...sets.map(([t], i) => el('button', { textContent: t, ariaPressed: i === tab, onclick: () => { tab = i; shelf(); } })))); row(sets[tab][1], tab === SCHEMES.length); snap(); marks(); }
function snap() { // small pictures of every scheme, taken with the real materials
  if (!car) return; const keep = [cam.position.clone(), orbit.target.clone(), cam.aspect, stage]; if (stage !== 'studio') light('studio'); renderer.setPixelRatio(1); renderer.setSize(528, 296, false); cam.aspect = 528 / 296; cam.updateProjectionMatrix(); cam.position.set(3.15, 1.4, 3.9); cam.lookAt(0, .42, -1.42);
  for (const [, s, c] of thumbs) { paint(s); renderer.render(scene, cam); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(renderer.domElement, 0, 0, 264, 148); }
  cam.position.copy(keep[0]); orbit.target.copy(keep[1]); paint(S); size(); if (keep[3] !== 'studio') light(keep[3]); need(3); }
const marks = () => { for (const [b, s] of thumbs) b.setAttribute('aria-pressed', same(s, S)); $('#undo').disabled = !past.length; $('#redo').disabled = !next.length; };
const swatches = (pal, cur, pick) => el('div', { className: 'sw' }, ...COLORS[pal].map(({ name, hex }) => { const b = el('button', { title: name, ariaLabel: name, ariaPressed: hex === cur.toLowerCase(), onclick: () => pick(hex) }); b.style.background = hex; return b; }));
const own = (cur, pick) => { const c = el('input', { type: 'color', id: 'own-pick', value: cur, ariaLabel: 'Own colour' }), t = el('input', { type: 'text', id: 'own-hex', value: cur.toUpperCase(), maxLength: 7, ariaLabel: 'Colour code', spellcheck: false }); c.oninput = () => { t.value = c.value.toUpperCase(); pick(c.value, true); }; c.onchange = () => panel(); t.onchange = () => { let v = t.value.trim(); if (v[0] !== '#') v = '#' + v; HEX.test(v) ? pick(v.toLowerCase()) : (t.value = cur.toUpperCase(), say('Use a code like #B0101A')); }; return el('div', { className: 'own' }, c, t, el('span', { textContent: 'Your own' })); };
const chips = (items, cur, pick) => el('div', { className: 'chips' }, ...items.map(([k, label, title = '']) => el('button', { textContent: label, title, ariaPressed: k === cur, onclick: () => pick(k) })));
const h = (t) => el('h3', { textContent: t });
function panel() {
  $('#zones').replaceChildren(...Object.entries(ZONES).map(([k, z]) => { const i = el('i'); i.style.background = k === 'number' ? S.number.disc : k === 'tyres' ? S.tyres.wall : S[k][1]; return el('button', { ariaPressed: k === zone, onclick: () => { zone = k; panel(); } }, i, z.label); }));
  const Z = ZONES[zone], b = $('#edit'), v = S[zone]; b.replaceChildren(el('h2', { textContent: Z.label })); if (Z.hint) b.append(el('p', { className: 'hint', textContent: Z.hint }));
  const live = (fn, key) => (hex, dragging) => { if (dragging) { editSoft(key, () => fn(hex)); } else edit(key, () => fn(hex)); };
  if (zone === 'number') { const n = v, t = el('input', { type: 'text', id: 'num-text', value: n.text, maxLength: 3, inputMode: 'numeric' }); t.oninput = () => { const x = t.value.replace(/[^0-9A-Za-z]/g, ''); if (x !== t.value) t.value = x; editSoft('numt', () => { n.text = x; n.on = true; }); };
    const col = (k) => { const c = el('input', { type: 'color', id: 'num-' + k, value: n[k] }); c.oninput = () => editSoft('num' + k, () => { S.number[k] = c.value; S.number.on = true; }); return c; };
    b.append(h('Show'), chips([[true, 'On the car'], [false, 'Off']], n.on, (x) => edit('numon', () => { S.number.on = x; })), h('Number'), el('div', { className: 'num' }, el('label', {}, 'Up to 3 characters', t), el('span'), el('label', {}, 'Disc colour', col('disc')), el('label', {}, 'Figure colour', col('ink')))); return; }
  if (zone === 'tyres') { b.append(h('Rubber'), chips([['#1b1c1d', 'Black'], ['#3b3a38', 'Aged grey'], ['#4a3426', 'Brown']], v.wall, (x) => edit('wall', () => { S.tyres.wall = x; })), h('Sidewall band'), chips([['none', 'None'], ['#e8e4d8', 'White'], ['#b0101a', 'Red'], ['#f0c117', 'Yellow'], ['#1c4f9c', 'Blue']], v.band, (x) => edit('band', () => { S.tyres.band = x; }))); return; }
  if (zone === 'accent') b.append(h('Where'), chips(Object.entries(LAYOUT), v[2], (x) => edit('layout', () => { S.accent[2] = x; })));
  const fin = FINISH[v[0]]; b.append(h('Finish'), chips(Z.finishes.map((k) => [k, FINISH[k].label, FINISH[k].note]), v[0], (k) => edit('fin' + zone, () => { S[zone][0] = k; if (S.tune) { delete S.tune[zone]; if (!Object.keys(S.tune).length) delete S.tune; } })), el('p', { className: 'hint', textContent: fin.note }));
  const set = live((hex) => { S[zone][1] = hex; if (zone === 'accent' && S.accent[2] === 'none') S.accent[2] = 'twin'; }, 'col' + zone); b.append(h('Colour'), swatches(paletteOf(zone), v[1], set), own(v[1], set));
  if (zone === 'body' || zone === 'accent') { const sl = (label, k, min, max, val) => { const i = el('input', { type: 'range', id: 'tune-' + k, min, max, step: .01, value: val }); i.oninput = () => editSoft('tune' + zone + k, () => { S.tune ??= {}; (S.tune[zone] ??= {})[k] = +i.value; }); return el('label', { className: 'sl' }, label, i); }; const t = S.tune?.[zone] ?? {};
    b.append(h('Fine tuning'), sl('Roughness', 'rough', .03, 1, t.rough ?? fin.rough)); if (fin.flake) b.append(sl('Sparkle', 'flake', 0, 2, t.flake ?? 1)); }
}
function editSoft(key, fn) { const now = Date.now(); if (key !== lastKey || now - lastT > 900) past.push(copy(S)); lastKey = key; lastT = now; next.length = 0; fn(); after(false); }
let sayT; const say = (t) => { const s = $('#say'); s.textContent = t; s.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => s.classList.remove('on'), 2200); };
$('#undo').onclick = () => swap(past, next); $('#redo').onclick = () => swap(next, past);
addEventListener('keydown', (e) => { if (!(e.ctrlKey || e.metaKey) || e.target.matches('input[type=text]')) return; const k = e.key.toLowerCase(); if (k === 'z' && !e.shiftKey) { e.preventDefault(); swap(past, next); } else if (k === 'y' || k === 'z') { e.preventDefault(); swap(next, past); } });
const any = (a) => a[Math.random() * a.length | 0];
$('#dice').onclick = () => { const p = COLORS.paint, one = any(p), two = any(p.filter((x) => x !== one)), hide = any(COLORS.trim).hex; wear(scheme({ body: [any(['gloss', 'metallic', 'metallic', 'pearl', 'candy', 'satin', 'matte']), one.hex], accent: [any(['gloss', 'metallic', 'satin']), two.hex, any(['none', 'none', 'hood', 'stripe', 'twin', 'nose', 'lower', 'tail'])], wheels: [any(['satin', 'bare', 'chrome']), any(COLORS.metal.slice(0, 8)).hex], seat: [any(['plaid', 'leather', 'suede']), hide], trim: ['leather', any(['#17181a', '#7a3f1c', hide])], steering: [any(['wood', 'leather']), any(COLORS.wood.slice(0, 4)).hex], number: { on: Math.random() > .5, text: String(1 + Math.random() * 40 | 0), disc: '#f4f3ee', ink: any(['#121314', '#b8141c']) } })); };
$('#keep').onclick = () => { const k = store.get('w196.kept', []); k.unshift(copy(S)); if (store.set('w196.kept', k.slice(0, 24))) { tab = SCHEMES.length; shelf(); say('Kept under Yours'); } else say('This browser blocks saving'); };
$('#link').onclick = async () => { const u = location.href.split('#')[0] + '#' + enc(S); history.replaceState(null, '', u); try { await navigator.clipboard.writeText(u); say('Link copied'); } catch { say('The link is in the address bar'); } };
$('#shot').onclick = () => { const w = view.clientWidth, hh = view.clientHeight, k = Math.min(2560 / w, 4); renderer.setPixelRatio(k); renderer.setSize(w, hh, false); renderer.render(scene, cam); renderer.domElement.toBlob((bl) => { const a = el('a', { href: URL.createObjectURL(bl), download: 'w196-scheme.png' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); size(); say('Picture saved'); }, 'image/png'); };
// ---------- start
const fail = (t) => { $('#load').replaceChildren(el('span', { textContent: t })); };
try {
  S = dec(location.hash.slice(1)) ?? clean(store.get('w196.now', null)) ?? copy(SCHEMES[0][1][0][1]); panel(); bar(); size();
  const info = await (await fetch('layout.json')).json(); shared.tHood.value = hoodTexture(info.hood);
  const get = async () => { const r = await fetch('car.glb'); if (!r.ok) throw new Error('car.glb ' + r.status); const total = +r.headers.get('content-length') || 20.6e6, rd = r.body.getReader(), parts = []; let got = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; $('#load b').style.width = Math.min(100, got / total * 100) + '%'; } return parts; };
  let parts; for (let k = 0; !parts; k++) try { parts = await get(); } catch (e) { if (k === 3) throw e; await new Promise((ok) => setTimeout(ok, 400 * (k + 1))); }
  const g = await new GLTFLoader().parseAsync(await new Blob(parts).arrayBuffer(), ''); car = g.scene; car.traverse((m) => { if (m.isMesh) { m.material = mats[m.name] ?? mats.dark; m.castShadow = m.name !== 'glass'; m.receiveShadow = m.name === 'body' || m.name === 'seat'; if (m.name === 'glass') m.renderOrder = 9; } }); scene.add(car);
  const gt = await new THREE.TextureLoader().loadAsync('ground.png'); gt.flipY = false; const [x0, x1, y0, y1] = info.ground; ground = lay(new THREE.PlaneGeometry((x1 - x0) / 1000, (y1 - y0) / 1000), new THREE.MeshBasicMaterial({ color: '#000', alphaMap: gt, transparent: true, depthWrite: false, toneMapped: false }), -.002); ground.position.z = -(y0 + y1) / 2000;
  light('studio'); paint(S); go('Three-quarter', true); shelf(); $('#load').remove(); requestAnimationFrame(tick); window.app = { get S() { return S; }, wear, light, go, cam, orbit, renderer, scene, mats, need };
} catch (e) { console.error(e); fail('The car could not be loaded. Reload the page to try again.'); }
