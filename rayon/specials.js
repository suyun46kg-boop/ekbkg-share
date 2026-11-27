// Personal landmarks: each requester gets their own Bishkek Arena / field / mosque / ...
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const std = (c, p = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...p });
const tex = (w, h, draw, rx = 1, ry = 1) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t; };

/* Kyrgyz "kochkor muiuz" ornament band */
function ornament(x, w, h, fg, bg) {
  x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.strokeStyle = fg; x.lineWidth = h * .09; x.lineCap = 'round';
  const n = Math.round(w / h); for (let i = 0; i < n; i++) { const cx = (i + .5) * h, cy = h / 2, r = h * .26;
    x.beginPath(); x.moveTo(cx, h * .92); x.lineTo(cx, cy); x.stroke();
    [-1, 1].forEach(s => { x.beginPath(); x.moveTo(cx, cy); x.bezierCurveTo(cx + s * r * 1.4, cy - r * .2, cx + s * r * 1.5, cy - r * 1.6, cx + s * r * .6, cy - r * 1.3); x.stroke();
      x.beginPath(); x.arc(cx + s * r * .62, cy - r * .95, r * .32, 0, Math.PI * 2); x.stroke(); }); }
}

/* bake a Group into one merged geometry per material */
function bake(g) {
  g.updateMatrixWorld(true); const by = new Map();
  g.traverse(o => { if (!o.isMesh) return; let geo = o.geometry.clone().applyMatrix4(o.matrixWorld); if (geo.index) geo = geo.toNonIndexed();
    ['position', 'normal', 'uv'].forEach(a => { if (!geo.attributes[a] && a === 'uv') geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2)); });
    Object.keys(geo.attributes).forEach(a => { if (!['position', 'normal', 'uv'].includes(a)) geo.deleteAttribute(a); });
    if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(geo); });
  return [...by].map(([m, gs]) => [mergeGeometries(gs), m]);
}
function instance(S, parts, mats) { if (!mats.length) return; parts.forEach(([geo, m]) => { const im = new THREE.InstancedMesh(geo, m, mats.length); mats.forEach((mx, i) => im.setMatrixAt(i, mx)); im.castShadow = im.receiveShadow = true; S.add(im); }); }
const B = (g, w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
const MS = (g, geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };

const white = std('#fbf8f2'), red = std('#c8302b', { roughness: .6 }), gold = std('#e6b33a', { metalness: .5, roughness: .3 }), grass = std('#4caf50', { roughness: 1 }), seat = std('#b9333b', { roughness: .9, side: THREE.DoubleSide });
const ornT = tex(1024, 64, (x, w, h) => ornament(x, w, h, '#c8302b', '#fbf8f2'), 6, 1);
const facT = tex(256, 256, (x, w, h) => { x.fillStyle = '#fbf8f2'; x.fillRect(0, 0, w, h); x.fillStyle = '#e9e1d2'; for (let i = 0; i < 8; i++) x.fillRect(i * 32 + 26, 0, 6, h);
  x.fillStyle = '#9cc6e6'; x.fillRect(0, h * .42, w, h * .16); x.fillStyle = '#e9e1d2'; for (let i = 0; i < 8; i++) x.fillRect(i * 32 + 26, h * .42, 6, h * .16); }, 12, 1);
const pitchT = tex(512, 340, (x, w, h) => { for (let i = 0; i < 10; i++) { x.fillStyle = i % 2 ? '#4caf50' : '#58ba5c'; x.fillRect(i * w / 10, 0, w / 10, h); }
  x.strokeStyle = '#fff'; x.lineWidth = 5; x.strokeRect(14, 14, w - 28, h - 28); x.beginPath(); x.moveTo(w / 2, 14); x.lineTo(w / 2, h - 14); x.stroke();
  x.beginPath(); x.arc(w / 2, h / 2, 44, 0, Math.PI * 2); x.stroke(); x.strokeRect(14, h / 2 - 80, 70, 160); x.strokeRect(w - 84, h / 2 - 80, 70, 160); });

/* ---------- Bishkek Arena (yurt-like round stadium) ---------- */
export function arenaGroup(R = 17) {
  const g = new THREE.Group(), H = R * .5;
  MS(g, new THREE.CylinderGeometry(R * 1.35, R * 1.35, .2, 48), std('#d7d2c6'), 0, .1, 0);
  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(R * 1.05, R * .7).rotateX(-Math.PI / 2), std('#ffffff', { map: pitchT, roughness: 1 })); pitch.position.y = .3; g.add(pitch);
  MS(g, new THREE.CylinderGeometry(R * .66, R * .66, .25, 48), grass, 0, .15, 0);
  MS(g, new THREE.CylinderGeometry(R * .96, R * .64, H * .9, 48, 1, true), seat, 0, H * .45 + .2, 0);
  const fac = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 1.04, H, 64, 1, true), std('#ffffff', { map: facT, side: THREE.DoubleSide }));
  fac.position.y = H / 2; g.add(fac);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.005, R * 1.005, H * .2, 64, 1, true), std('#ffffff', { map: ornT, side: THREE.DoubleSide })); band.position.y = H * .82; g.add(band);
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(R * .76, R * 1.08, R * .16, 64, 1, true), std('#f4f1ea', { side: THREE.DoubleSide, roughness: .5 })); roof.position.y = H + R * .08; g.add(roof);
  for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, rib = new THREE.Group(); rib.rotation.y = a; g.add(rib);
    const b = B(rib, Math.hypot(R * .32, R * .16), R * .02, R * .035, red, R * .92, H + R * .08 + R * .012, 0); b.rotation.z = -Math.atan2(R * .16, R * .32); }
  const tr = MS(g, new THREE.TorusGeometry(R * .76, R * .03, 8, 64), gold, 0, H + R * .16, 0); tr.rotation.x = Math.PI / 2;
  const tb = MS(g, new THREE.TorusGeometry(R * 1.08, R * .03, 8, 64), red, 0, H, 0); tb.rotation.x = Math.PI / 2;
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => { MS(g, new THREE.CylinderGeometry(R * .02, R * .03, R * .9, 8), std('#9aa0aa'), a * R * .82, R * .45, b * R * .55);
    B(g, R * .16, R * .08, R * .03, new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff8e0', emissiveIntensity: .7 }), a * R * .82, R * .92, b * R * .55); });
  return g;
}
function fieldGroup() { const g = new THREE.Group();
  MS(g, new THREE.PlaneGeometry(40, 26).rotateX(-Math.PI / 2), std('#ffffff', { map: pitchT, roughness: 1 }), 0, .08, 0);
  [-1, 1].forEach(s => { const gm = std('#ffffff'); B(g, .25, 2.4, .25, gm, s * 18.6, 1.2, -3.6); B(g, .25, 2.4, .25, gm, s * 18.6, 1.2, 3.6); B(g, .25, .25, 7.4, gm, s * 18.6, 2.4, 0);
    const n = B(g, 1.4, 2.3, 7.2, new THREE.MeshStandardMaterial({ color: '#fff', transparent: true, opacity: .35 }), s * 19.4, 1.15, 0); });
  for (let k = 0; k < 4; k++) B(g, 30, .6, 1.2, k % 2 ? std('#1f4fa0') : std('#f0a62a'), 0, .3 + k * .6, -14.5 - k * 1.1);
  const fence = std('#2f3442'); for (let x = -21; x <= 21; x += 3) { B(g, .12, 3, .12, fence, x, 1.5, 14); } B(g, 42, .08, .08, fence, 0, 2.9, 14);
  return g; }
function mosqueGroup() { const g = new THREE.Group(), tile = std('#2f9fc0', { roughness: .3 });
  MS(g, new THREE.PlaneGeometry(26, 24).rotateX(-Math.PI / 2), std('#e9dfc8'), 0, .06, 0);
  B(g, 14, 7, 11, white, 0, 3.5, -1); B(g, 14.6, .4, 11.6, gold, 0, 7.2, -1);
  MS(g, new THREE.CylinderGeometry(4.2, 4.2, 1.8, 32), white, 0, 8.3, -1);
  MS(g, new THREE.SphereGeometry(4.3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.25, 1), tile, 0, 9.2, -1);
  MS(g, new THREE.ConeGeometry(.25, 1.8, 10), gold, 0, 15.4, -1); MS(g, new THREE.SphereGeometry(.35, 10, 8), gold, 0, 14.5, -1);
  [-1, 1].forEach(s => { MS(g, new THREE.CylinderGeometry(.7, .9, 18, 14), white, s * 8.6, 9, -5); [8, 13].forEach(y => MS(g, new THREE.CylinderGeometry(1.1, 1.1, .4, 14), gold, s * 8.6, y, -5));
    MS(g, new THREE.ConeGeometry(.8, 2.6, 14), tile, s * 8.6, 19.3, -5); MS(g, new THREE.SphereGeometry(.25, 8, 6), gold, s * 8.6, 20.8, -5); });
  B(g, 4, 5, .8, tile, 0, 2.5, 4.7); B(g, 2.4, 3.4, .2, std('#3b2a1e'), 0, 1.7, 5.15);
  return g; }
function schoolGroup() { const g = new THREE.Group(); const wt = tex(256, 128, (x, w, h) => { x.fillStyle = '#f2e6cf'; x.fillRect(0, 0, w, h); x.fillStyle = '#2b4a6a'; for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) x.fillRect(8 + c * 42, 10 + r * 40, 28, 26); }, 1, 1);
  const wm = std('#ffffff', { map: wt }); B(g, 22, 9, 9, wm, 0, 4.5, -4);
  B(g, 23, .5, 10, std('#c8302b'), 0, 9.2, -4); B(g, 4, 3.6, 2, std('#f2e6cf'), 0, 1.8, 1.4); B(g, 4.6, .4, 2.6, std('#c8302b'), 0, 3.8, 1.4);
  MS(g, new THREE.PlaneGeometry(20, 10).rotateX(-Math.PI / 2), std('#d7d2c6'), 0, .06, 6);
  MS(g, new THREE.CylinderGeometry(.1, .1, 11, 8), std('#cfd3da'), 9, 5.5, 6); B(g, 2.8, 1.6, .05, std('#e8112d'), 10.4, 10.2, 6); MS(g, new THREE.SphereGeometry(.42, 12, 8), std('#ffd700'), 10.4, 10.2, 6.02);
  return g; }
function stableGroup() { const g = new THREE.Group(); MS(g, new THREE.PlaneGeometry(36, 30).rotateX(-Math.PI / 2), std('#c9b27a', { roughness: 1 }), 0, .06, 0);
  B(g, 22, 5, 8, std('#b5502f'), 0, 2.5, -9); const s = new THREE.Shape(); s.moveTo(-4.6, 0); s.lineTo(4.6, 0); s.lineTo(0, 3); s.lineTo(-4.6, 0);
  const rg = new THREE.ExtrudeGeometry(s, { depth: 23, bevelEnabled: false }); rg.rotateY(Math.PI / 2); rg.translate(-11.5, 5, -9); MS(g, rg, std('#f2efe8'), 0, 0, 0);
  for (let i = 0; i < 5; i++) B(g, 2.6, 3.2, .2, std('#6b3b22'), -8 + i * 4, 1.6, -4.9);
  const rail = std('#8a5a33'); for (let x = -16; x <= 16; x += 4) [-3, 13].forEach(z => B(g, .22, 1.5, .22, rail, x, .75, z)); [-3, 13].forEach(z => { B(g, 32, .15, .12, rail, 0, 1.3, z); B(g, 32, .15, .12, rail, 0, .75, z); });
  const horse = (x, z, r, c) => { const h = new THREE.Group(); h.position.set(x, 0, z); h.rotation.y = r; g.add(h); const m = std(c);
    B(h, 2.2, 1.1, .9, m, 0, 1.9, 0); B(h, .5, 1.4, .5, m, 1.1, 2.6, 0).rotation.z = -.5; B(h, 1, .5, .45, m, 1.6, 3.15, 0); [[-.8, -.3], [-.8, .3], [.8, -.3], [.8, .3]].forEach(([a, b]) => B(h, .22, 1.4, .22, m, a, .7, b)); B(h, .15, 1.0, .15, std('#2b1a10'), -1.2, 1.6, 0).rotation.z = .6; };
  horse(-8, 4, .4, '#7a4a2a'); horse(2, 8, 2.6, '#2b1d14'); horse(9, 2, 4.2, '#c8a070'); horse(-2, 1, 5.5, '#a0623a');
  return g; }
function bazarGroup() { const g = new THREE.Group(); MS(g, new THREE.PlaneGeometry(34, 26).rotateX(-Math.PI / 2), std('#d7d2c6'), 0, .06, 0);
  const cols = ['#e0533d', '#22a596', '#f0a62a', '#3a78d8', '#c94f7c', '#7cc35a'];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const x = -12 + c * 8, z = -6 + r * 10; B(g, 6, .8, 3, std('#8a5a33'), x, .9, z);
    [[-2.8, -1.4], [2.8, -1.4], [-2.8, 1.4], [2.8, 1.4]].forEach(([a, b]) => MS(g, new THREE.CylinderGeometry(.08, .08, 3.2, 6), std('#cfd3da'), x + a, 1.6, z + b));
    const rf = MS(g, new THREE.ConeGeometry(4.5, 1.4, 4), std(cols[(r * 4 + c) % 6]), x, 3.9, z); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, .55);
    for (let k = 0; k < 5; k++) MS(g, new THREE.SphereGeometry(.32, 8, 6), std(['#f0a62a', '#e0533d', '#7cc35a'][k % 3]), x - 2 + k, 1.55, z); }
  return g; }
function gymGroup() { const g = new THREE.Group(); MS(g, new THREE.PlaneGeometry(32, 26).rotateX(-Math.PI / 2), std('#d7d2c6'), 0, .06, 0);
  B(g, 18, 8, 12, std('#3a78d8', { metalness: .3, roughness: .3 }), -4, 4, -5); B(g, 18.6, .5, 12.6, std('#f4f4f4'), -4, 8.2, -5);
  B(g, 10, .4, 12.6, std('#ffffff'), -4, 3, 1.4);
  MS(g, new THREE.PlaneGeometry(10, 6).rotateX(-Math.PI / 2), std('#38b6e8', { roughness: .05, metalness: .2 }), 8, .12, 5); B(g, 11, .3, .5, std('#fff'), 8, .15, 1.8); B(g, 11, .3, .5, std('#fff'), 8, .15, 8.2);
  return g; }
function cafeGroup() { const g = new THREE.Group(); MS(g, new THREE.PlaneGeometry(26, 22).rotateX(-Math.PI / 2), std('#e9dfc8'), 0, .06, 0);
  B(g, 12, 4.4, 8, std('#fbf6ea'), 0, 2.2, -4); B(g, 12.6, .4, 8.6, std('#7a4a33'), 0, 4.6, -4);
  const aw = B(g, 12, .15, 3, std('#e0533d'), 0, 3.6, 1.2); aw.rotation.x = .25;
  for (let i = 0; i < 4; i++) { const x = -6 + i * 4; MS(g, new THREE.CylinderGeometry(.8, .8, .1, 16), std('#ffffff'), x, 1, 5); MS(g, new THREE.CylinderGeometry(.08, .08, 1, 6), std('#2f3442'), x, .5, 5);
    MS(g, new THREE.CylinderGeometry(.05, .05, 2.6, 6), std('#cfd3da'), x, 1.3, 5); MS(g, new THREE.ConeGeometry(1.4, .6, 12), std(i % 2 ? '#f0a62a' : '#22a596'), x, 2.7, 5); }
  return g; }

function gasGroup() { const g = new THREE.Group(); MS(g, new THREE.PlaneGeometry(44, 34).rotateX(-Math.PI / 2), std('#5b5f68', { roughness: .95 }), 0, .06, 0);
  // canopy
  B(g, 18, 1.2, 11, std('#ffffff'), -6, 6, 4); B(g, 18.2, .5, 11.2, std('#E70002'), -6, 5.3, 4); B(g, 18.2, .25, 11.2, std('#f0a62a'), -6, 6.7, 4);
  [[-13.5, 0], [1.5, 0], [-13.5, 8], [1.5, 8]].forEach(([x, z]) => B(g, .5, 5.4, .5, std('#e9eef5'), x, 2.7, z));
  [-10, -2].forEach(x => { B(g, 1.6, .3, 5, std('#cfd3da'), x, .15, 4); [2.4, 5.6].forEach(z => { B(g, .9, 2.2, .6, std('#f4f4f4'), x, 1.4, z); B(g, .92, .5, .62, std('#E70002'), x, 2.3, z); B(g, .5, .4, .05, std('#1f2733'), x, 1.7, z + .32); }); });
  // shop
  B(g, 12, 4.4, 8, std('#f4f4f4'), 12, 2.2, -6); B(g, 12.4, .5, 8.4, std('#E70002'), 12, 4.6, -6); B(g, 10, 2.4, .1, std('#7fb6dc', { roughness: .1, metalness: .3 }), 12, 1.7, -1.95);
  // price pylon
  B(g, 2.6, 9, .6, std('#E70002'), 19, 4.5, 13); B(g, 2.2, 5, .62, std('#14161c'), 19, 4.8, 13); B(g, 2.6, 1.2, .64, std('#f0a62a'), 19, 8.4, 13);
  // ordinary house next to it
  const wt = tex(256, 128, (x, w, h) => { x.fillStyle = '#fff6e6'; x.fillRect(0, 0, w, h); x.fillStyle = '#2b4a6a'; [[30, 40], [180, 40]].forEach(([a, b]) => x.fillRect(a, b, 48, 44)); x.fillStyle = '#6b4a2e'; x.fillRect(110, 52, 36, 76); });
  B(g, 7, 3.4, 7, std('#ffffff', { map: wt }), 13, 1.7, 8); const rf = MS(g, new THREE.ConeGeometry(5.3, 2.4, 4), std('#22a596', { flatShading: true }), 13, 4.6, 8); rf.rotation.y = Math.PI / 4;
  MS(g, new THREE.PlaneGeometry(10, 10).rotateX(-Math.PI / 2), std('#a9cf6e'), 13, .08, 8);
  // car at the pump
  const car = new THREE.Group(); car.position.set(-6, 0, 4); g.add(car); B(car, 4.3, .65, 1.9, std('#1f4fa0', { metalness: .5, roughness: .25 }), 0, .6, 0); B(car, 2.2, .6, 1.7, std('#22303d', { metalness: .6, roughness: .1 }), -.2, 1.2, 0);
  [[-1.3, .85], [1.3, .85], [-1.3, -.85], [1.3, -.85]].forEach(([x, z]) => { const w = MS(car, new THREE.CylinderGeometry(.36, .36, .26, 14), std('#151515'), x, .36, z); w.rotation.x = Math.PI / 2; });
  return g; }
function villa2Group() { const g = new THREE.Group(); MS(g, new THREE.PlaneGeometry(26, 26).rotateX(-Math.PI / 2), std('#a9cf6e', { roughness: 1 }), 0, .06, 0);
  const wt = tex(256, 256, (x, w, h) => { x.fillStyle = '#f4efe6'; x.fillRect(0, 0, w, h); x.fillStyle = '#2b4a6a'; [[20, 30], [100, 30], [180, 30], [20, 150], [180, 150]].forEach(([a, b]) => x.fillRect(a, b, 56, 66)); x.fillStyle = '#5a3420'; x.fillRect(102, 150, 52, 106); x.fillStyle = '#d8d0c0'; x.fillRect(0, 120, w, 10); });
  const wm = std('#ffffff', { map: wt }); B(g, 12, 7, 9, wm, 0, 3.5, -3); B(g, 13, .4, 10, std('#3a3f4a'), 0, 7.2, -3);
  B(g, 5, 3.4, 6, std('#e9e4da'), 8.5, 1.7, -2); B(g, 5.4, .3, 6.4, std('#3a3f4a'), 8.5, 3.5, -2); B(g, 4, 2.6, .1, std('#9aa0aa'), 8.5, 1.4, 1.05);
  B(g, 6, .25, 2, std('#d8d0c0'), 0, 3.6, 2.4); for (let i = 0; i < 7; i++) B(g, .08, 1, .08, std('#2f3442'), -2.8 + i * .93, 4.2, 3.35); B(g, 6, .08, .08, std('#2f3442'), 0, 4.7, 3.35);
  const fence = std('#ffffff'); for (let x = -12; x <= 12; x += 2) if (Math.abs(x) > 2) B(g, .2, 1.2, .2, fence, x, .6, 12.5); B(g, 24, .15, .1, fence, 0, 1.1, 12.5);
  [-9, -6].forEach(x => { B(g, .3, 2, .3, std('#6b4a2e'), x, 1, 7); MS(g, new THREE.IcosahedronGeometry(1.5, 1), std('#5fae45', { flatShading: true }), x, 3, 7); });
  return g; }
export const KINDS = {
  villa2: { fn: villa2Group, w: 26, d: 26, lbl: '🏡 эки кабат үйүң', near: 'gas' },
  stable2: { fn: stableGroup, w: 40, d: 34, lbl: '🐎 ат сарайың', near: 'gas' },
  gas: { fn: gasGroup, w: 44, d: 34, lbl: '⛽ заправкаң жана үйүң' }, arena: { fn: () => arenaGroup(17), w: 46, d: 48, lbl: '🏟 Бишкек Аренаң' }, field: { fn: fieldGroup, w: 48, d: 36, lbl: '⚽ футбол талааң' }, mosque: { fn: mosqueGroup, w: 30, d: 30, lbl: '🕌 мечитиң' },
  school: { fn: schoolGroup, w: 30, d: 30, lbl: '🏫 мектебиң' }, stable: { fn: stableGroup, w: 40, d: 34, lbl: '🐎 ат сарайың' }, bazar: { fn: bazarGroup, w: 38, d: 30, lbl: '🛒 базарың' },
  gym: { fn: gymGroup, w: 36, d: 30, lbl: '🏊 спорт залың' }, cafe: { fn: cafeGroup, w: 30, d: 26, lbl: '☕ кафең' } };
export const ROWS = [['arena', -330], ['field', -420], ['mosque', -490], ['mosque', -560], ['stable', -630], ['school', -630], ['gym', -700], ['bazar', -770], ['cafe', -770], ['gas', -840]];

/* nick board texture */
const fontOK = '800 64px Int,Inter,Arial';
function board(nick, kind) { const t = tex(512, 160, (x, w, h) => { x.fillStyle = '#14161c'; x.beginPath(); x.roundRect(0, 0, w, h, 26); x.fill();
  x.fillStyle = '#e8b84a'; x.fillRect(0, h - 18, w, 18); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = fontOK; let s = 64;
  while (x.measureText('@' + nick).width > w - 40 && s > 26) { s -= 4; x.font = '800 ' + s + 'px Int,Inter,Arial'; } x.fillText('@' + nick, w / 2, h / 2 - 6); });
  return new THREE.MeshBasicMaterial({ map: t }); }

export function buildSpecials(S, list) {
  // list: [{nick,text,type}] → place along ROWS; returns homes-like entries
  const out = [], left = []; const XM = 380;
  const rowsBy = {}; ROWS.forEach(([k, z], i) => { (rowsBy[k] = rowsBy[k] || []).push(z); });
  const byKind = {}; list.forEach(h => (byKind[h.type] = byKind[h.type] || []).push(h));
  const streetZ = new Set();
  const place = (h, k, x, zs_, side, mats) => { const K = KINDS[k]; const face = side < 0 ? 0 : Math.PI, z = zs_ + side * (6 + K.d / 2);
    h.p = { x, z, face }; h.pos = new THREE.Vector3(x, 0, z); h.front = new THREE.Vector3(Math.sin(face), 0, Math.cos(face)); h.top = k === 'arena' ? 14 : k === 'mosque' ? 18 : 8; h.view = k === 'arena' ? 62 : k === 'field' || k === 'stable' || k === 'bazar' ? 46 : 40; h.special = k;
    mats.push(new THREE.Matrix4().compose(h.pos.clone().add(h.front.clone().multiplyScalar(-2)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, face, 0)), new THREE.Vector3(1, 1, 1)));
    const bg = new THREE.Group(); bg.position.copy(h.pos).add(h.front.clone().multiplyScalar(K.d / 2 + 1.2)); bg.position.x += K.w * .3 * (side < 0 ? 1 : -1); bg.rotation.y = face; S.add(bg);
    const bm = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.25), board(h.nick, k)); bm.position.y = 3.6; bg.add(bm);
    const bk = new THREE.Mesh(new THREE.BoxGeometry(7.4, 2.4, .12), std('#14161c')); bk.position.set(0, 3.6, -.08); bg.add(bk);
    [-3, 3].forEach(px => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 2.5, 6), std('#2f3442')); p.position.set(px, 1.25, -.1); bg.add(p); });
    out.push(h); };
  const LAST = {};
  Object.entries(byKind).forEach(([k, arr]) => { if (KINDS[k].near) return; const K = KINDS[k]; const zs = rowsBy[k];
    let i = 0; const mats = [];
    for (const zs_ of zs) { streetZ.add(zs_); const share = ROWS.filter(r => r[1] === zs_).map(r => r[0]); const half = share.length > 1 ? (share[0] === k ? -1 : 1) : 0;
      for (const side of [-1, 1]) { let x = half < 0 ? -XM + K.w / 2 : half > 0 ? 12 + K.w / 2 : -XM + K.w / 2; const xEnd = half < 0 ? -12 : XM;
        for (; x + K.w / 2 <= xEnd && i < arr.length; x += K.w + 4) { if (Math.abs(x) < 8 + K.w / 2) { x = 8 + K.w / 2 - (K.w + 4); continue; }
          place(arr[i++], k, x, zs_, side, mats); LAST[k] = { x, zs: zs_, side }; } } }
    left.push(...arr.slice(i));
    instance(S, bake(K.fn()), mats); });
  // neighbours placed right after their anchor building on the same side
  const CUR = {};
  Object.entries(byKind).forEach(([k, arr]) => { const K = KINDS[k]; if (!K.near) return; const A = LAST[K.near]; if (!A) { left.push(...arr); return; }
    const key = K.near; if (CUR[key] == null) CUR[key] = A.x + KINDS[K.near].w / 2 + 4; const mats = [];
    arr.forEach(h => { const x = CUR[key] + K.w / 2; CUR[key] += K.w + 4; place(h, k, x, A.zs, A.side, mats); });
    instance(S, bake(K.fn()), mats); });
  return { list: out, left, streetZ: [...streetZ], XM };
}
