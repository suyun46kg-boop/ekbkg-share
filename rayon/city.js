// EKBKG району — procedural city for 1000+ residents (shared by site and reels)
import * as THREE from 'three';
import { buildSpecials, arenaGroup, KINDS } from './specials.js';

export function buildCity(S, NICKS, opt = {}) {
  const V = (a, b, c) => new THREE.Vector3(a, b, c);
  const hash = (x) => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const std = (c, p = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, ...p });
  const tex = (w, h, draw, rx = 1, ry = 1) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'); draw(x, w, h);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t; };
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), SV = new THREE.Vector3(), PV = new THREE.Vector3(), E = new THREE.Euler(), CC = new THREE.Color();
  const shadowy = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };

  /* ---------- ground, roads ---------- */
  const plane = (w, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mat); m.position.set(x, y, z); m.receiveShadow = true; S.add(m); return m; };
  plane(4000, 4000, std('#9cc25f', { roughness: 1 }), 0, 0, 0);
  const asph = std('#5b5f68', { roughness: .95 }), grav = std('#e2cfa6', { roughness: 1 }), side = std('#d7d2c6');
  const STREETS = []; for (let k = 0; k < 12; k++) STREETS.push(-165 + 30 * k);
  const XMAX = 332;
  plane(12, 1320, asph, 0, .05, -250);
  [-6.6, 6.6].forEach(x => plane(1.2, 1320, side, x, .06, -250));
  { const g = new THREE.PlaneGeometry(.3, 3).rotateX(-Math.PI / 2), m = new THREE.InstancedMesh(g, std('#f4ecd0'), 140);
    for (let i = 0; i < 140; i++) { M4.makeTranslation(0, .08, 400 - i * 8.7); m.setMatrixAt(i, M4); } S.add(m); }
  STREETS.forEach(z => { plane(XMAX * 2, 7, grav, 0, .04, z); });
  [-XMAX - 4, XMAX + 4].forEach(x => plane(8, 360, grav, x, .045, -0));

  /* ---------- plots ---------- */
  const RES = (x, z) => (Math.abs(x) < 64 && Math.abs(z) < 42) || (Math.abs(x - 124) < 26 && Math.abs(z - 0) < 14);
  const plots = [];
  STREETS.forEach((zs, si) => [[-9.5, 0], [9.5, Math.PI]].forEach(([dz, face]) => {
    for (let x = 14; x <= XMAX - 6; x += 11) [x, -x].forEach(px => { const pz = zs + dz; if (RES(px, pz)) return; plots.push({ x: px, z: pz, face, street: si }); });
  }));
  plots.sort((a, b) => (Math.hypot(a.x, a.z * 1.3) - Math.hypot(b.x, b.z * 1.3)));
  // assign: towers prefer central plots near the avenue
  const SPL = NICKS.filter(n => KINDS[n[2]]).map(n => ({ nick: n[0], text: n[1], type: n[2], floors: n[3] }));
  const SPR = buildSpecials(S, SPL); SPR.streetZ.forEach(z => plane(SPR.XM * 2 + 10, 8, grav, 0, .04, z));
  SPR.left.forEach(h => { h.type = 'house'; });
  const towers = NICKS.filter(n => n[2] === 'tower'), rest = NICKS.filter(n => n[2] !== 'tower' && !KINDS[n[2]]).concat(SPR.left.map(h => [h.nick, h.text, 'house', 0]));
  const homes = []; const used = new Set();
  const take = (pred) => { for (let i = 0; i < plots.length; i++) if (!used.has(i) && pred(plots[i])) { used.add(i); return plots[i]; } return null; };
  const TP = [];
  const okT = (q, i) => Math.abs(q.x) < 250 && hash(i * 1.7) < .55 && TP.every(t => Math.hypot(t.x - q.x, t.z - q.z) > 20);
  towers.forEach(n => { let p = null; for (let i = 0; i < plots.length; i++) if (!used.has(i) && okT(plots[i], i)) { used.add(i); p = plots[i]; break; } if (!p) p = take(() => true); if (p) { TP.push(p); homes.push({ nick: n[0], text: n[1], type: 'tower', floors: n[3], p }); } });
  rest.forEach(n => { const p = take(() => true); if (p) homes.push({ nick: n[0], text: n[1], type: n[2], floors: n[3], p }); });

  /* ---------- textures ---------- */
  const wallT = tex(256, 128, (x, w, h) => { x.fillStyle = '#fff6e6'; x.fillRect(0, 0, w, h); x.fillStyle = '#2b4a6a'; [[30, 40], [180, 40]].forEach(([a, b]) => { x.fillRect(a, b, 48, 44); x.fillStyle = '#ffffff'; x.fillRect(a - 4, b + 44, 56, 6); x.fillStyle = '#2b4a6a'; }); x.fillStyle = '#6b4a2e'; x.fillRect(110, 52, 36, 76); x.fillStyle = '#c9b89a'; x.fillRect(0, h - 10, w, 10); });
  const villaT = tex(256, 256, (x, w, h) => { x.fillStyle = '#f4efe6'; x.fillRect(0, 0, w, h); x.fillStyle = '#2b4a6a'; [[24, 30], [100, 30], [176, 30], [24, 150], [176, 150]].forEach(([a, b]) => x.fillRect(a, b, 56, 64)); x.fillStyle = '#5a3420'; x.fillRect(104, 150, 48, 106); x.fillStyle = '#d8d0c0'; x.fillRect(0, 118, w, 10); });
  const towerT = tex(128, 64, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) { x.fillStyle = '#3d6f9e'; x.fillRect(10 + i * 40, 14, 28, 34); x.fillStyle = '#9cc6e6'; x.fillRect(10 + i * 40, 14, 12, 34); x.fillStyle = '#e9e4da'; x.fillRect(6 + i * 40, 48, 36, 5); } x.fillStyle = '#e6e0d4'; x.fillRect(0, 0, w, 6); });
  const awnT = (c) => tex(64, 16, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#fff' : c; x.fillRect(i * 8, 0, 8, h); } });

  /* ---------- instanced helpers ---------- */
  const groups = {};
  const addI = (key, geo, mat, list, colorFn) => { if (!list.length) return; const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((mx, i) => { m.setMatrixAt(i, mx); if (colorFn) m.setColorAt(i, colorFn(i)); }); shadowy(m); S.add(m); groups[key] = m; return m; };
  const local = (h, lx, ly, lz, sx = 1, sy = 1, sz = 1, ry = 0) => { const c = Math.cos(h.p.face), s = Math.sin(h.p.face); PV.set(h.p.x + lx * c + lz * s, ly, h.p.z - lx * s + lz * c); E.set(0, h.p.face + ry, 0); Q.setFromEuler(E); SV.set(sx, sy, sz); return new THREE.Matrix4().compose(PV.clone(), Q.clone(), SV.clone()); };
  const ROOFC = ['#22a596', '#e0533d', '#3a78d8', '#f0a62a', '#2f8f86', '#c94f7c', '#7a4a33'];
  const L = { lawn: [], hedge: [], tree: [], crown: [], cotW: [], cotR: [], villa: [], villaR: [], kiosk: [], kioskA: [], carB: [], carC: [], palB: [], palD: [], palT: [], yurtW: [], yurtR: [], yurtD: [], barn: [], barnR: [] };
  const TB = { 5: [], 8: [], 12: [], 16: [], 22: [] }; const TC = { 5: [], 8: [], 12: [], 16: [], 22: [] };
  const roofCol = [], carCol = [], awnIdx = [];
  homes.forEach((h, i) => {
    h.idx = i; const r = hash(i * 3.1);
    L.lawn.push(local(h, 0, .055, 0));
    [[0, -4.9, 10, .05], [-4.9, 0, .05, 10], [4.9, 0, .05, 10], [-3.1, 4.9, 3.6, .05], [3.1, 4.9, 3.6, .05]].forEach(([x, z, sx, sz]) => L.hedge.push(local(h, x, .45, z, sx === .05 ? .5 : sx, 1, sz === .05 ? .5 : sz)));
    if (r > .35 && h.type !== 'tower') { L.tree.push(local(h, -3.6, 0, -3.4, 1, 1, 1)); L.crown.push(local(h, -3.6, 2.4, -3.4, 1, 1, 1)); }
    const t = h.type;
    if (t === 'house' || t === 'shop' || t === 'car' || false) { L.cotW.push(local(h, -0.6, 1.6, -1, 1, 1, 1)); L.cotR.push(local(h, -0.6, 4.25, -1, 1, 1, 1)); roofCol.push(ROOFC[Math.floor(r * 7)]); h.top = 6; }
    if (t === 'shop') { L.kiosk.push(local(h, 3.0, 1.3, 2.4)); L.kioskA.push(local(h, 3.0, 2.45, 3.55)); awnIdx.push(Math.floor(hash(i) * 5)); }
    if (t === 'car') { L.carB.push(local(h, 3.3, .55, 1.2)); L.carC.push(local(h, 3.3, 1.15, 1.0)); carCol.push(['#121419', '#f4f4f1', '#c8302b', '#1f4fa0', '#9aa0aa'][Math.floor(hash(i) * 5)]); }
    if (t === 'stable') { L.barn.push(local(h, 2.9, 1.4, 1.8)); L.barnR.push(local(h, 2.9, 3.1, 1.8)); }
    if (t === 'villa') { L.villa.push(local(h, -0.3, 3.0, -0.8)); L.villaR.push(local(h, -0.3, 6.12, -0.8)); h.top = 7; }
    if (t === 'tower') { const f = h.floors || 12; const b = f <= 5 ? 5 : f <= 9 ? 8 : f <= 14 ? 12 : f <= 25 ? 16 : 22; TB[b].push(local(h, 0, b * 3.2 / 2, 0)); TC[b].push(['#f3e3c8', '#cfe4f2', '#f2d0c4', '#d9ecd2', '#ece6f6', '#fff3d6', '#d6e2f0'][Math.floor(hash(i * 5.3) * 7)]); h.top = b * 3.2 + 1; h.bucket = b; }
    if (t === 'palace') { L.palB.push(local(h, 0, 2.7, -0.6)); L.palD.push(local(h, 0, 5.4, -0.6)); [[-3.4, -3.6], [3.4, -3.6], [-3.4, 2.4], [3.4, 2.4]].forEach(([x, z]) => L.palT.push(local(h, x, 3.4, z))); h.top = 10; }
    if (t === 'yurt') { L.yurtW.push(local(h, 0, 1.3, 0)); L.yurtR.push(local(h, 0, 3.4, 0)); L.yurtD.push(local(h, 0, 4.25, 0)); h.top = 5.5; }
    h.pos = V(h.p.x, 0, h.p.z); h.front = V(Math.sin(h.p.face), 0, Math.cos(h.p.face));
  });
  addI('lawn', new THREE.PlaneGeometry(9.8, 9.8).rotateX(-Math.PI / 2), std('#a9cf6e', { roughness: 1 }), L.lawn);
  addI('hedge', new THREE.BoxGeometry(1, .9, 1), std('#4f9a45', { roughness: 1 }), L.hedge);
  addI('tree', new THREE.CylinderGeometry(.14, .2, 2, 6).translate(0, 1, 0), std('#6b4a2e'), L.tree);
  addI('crown', new THREE.IcosahedronGeometry(1.25, 1), std('#ffffff', { flatShading: true }), L.crown, i => CC.set(['#5fae45', '#6cbb4e', '#4f9e3e', '#7cc35a'][Math.floor(hash(i * 7) * 4)]));
  addI('cotW', new THREE.BoxGeometry(6, 3.2, 6), std('#ffffff', { map: wallT, roughness: .8 }), L.cotW);
  { const rg = new THREE.ConeGeometry(4.6, 2.2, 4); rg.rotateY(Math.PI / 4); addI('cotR', rg, std('#ffffff', { flatShading: true, roughness: .6 }), L.cotR, i => CC.set(roofCol[i])); }
  addI('villa', new THREE.BoxGeometry(7, 6, 7), std('#ffffff', { map: villaT, roughness: .7 }), L.villa);
  addI('villaR', new THREE.BoxGeometry(7.6, .3, 7.6), std('#3a3f4a'), L.villaR);
  Object.entries(TB).forEach(([b, list]) => { b = +b; const t2 = towerT.clone(); t2.needsUpdate = true; t2.repeat.set(2, b); addI('tower' + b, new THREE.BoxGeometry(8, b * 3.2, 8), std('#ffffff', { map: t2, roughness: .6 }), list, i => CC.set(TC[b][i]));
    addI('towerTop' + b, new THREE.BoxGeometry(8.6, .5, 8.6).translate(0, b * 1.6 + .25, 0), std('#9aa6b5'), list); });
  addI('kiosk', new THREE.BoxGeometry(3.4, 2.6, 2.4), std('#fbf6ea'), L.kiosk);
  { const am = [ '#e0533d', '#22a596', '#f0a62a', '#3a78d8', '#c94f7c' ].map(c => std('#fff', { map: awnT(c) }));
    const g = new THREE.BoxGeometry(3.6, .12, 1.1); g.rotateX(.3); const m = new THREE.InstancedMesh(g, am[0], L.kioskA.length); L.kioskA.forEach((mx, i) => m.setMatrixAt(i, mx)); if (L.kioskA.length) { S.add(m); } }
  addI('carB', new THREE.BoxGeometry(1.8, .6, 4.2), std('#ffffff', { metalness: .5, roughness: .3 }), L.carB, i => CC.set(carCol[i]));
  addI('carC', new THREE.BoxGeometry(1.6, .55, 2.2), std('#22303d', { metalness: .6, roughness: .1 }), L.carC);
  addI('barn', new THREE.BoxGeometry(3.2, 2.8, 4.4), std('#b5502f'), L.barn);
  { const s = new THREE.Shape(); s.moveTo(-1.9, 0); s.lineTo(1.9, 0); s.lineTo(0, 1.3); s.lineTo(-1.9, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 4.8, bevelEnabled: false }); g.translate(0, -.1, -2.4); addI('barnR', g, std('#f2efe8'), L.barnR); }
  addI('palB', new THREE.BoxGeometry(7.4, 5.4, 6.6), std('#f6ead2'), L.palB);
  addI('palD', new THREE.SphereGeometry(2.4, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.35, 1), std('#2f8fd0', { roughness: .3 }), L.palD);
  addI('palT', new THREE.CylinderGeometry(.45, .55, 6.8, 12), std('#e6b33a', { metalness: .5, roughness: .3 }), L.palT);
  addI('yurtW', new THREE.CylinderGeometry(3.3, 3.3, 2.6, 32), std('#f4eee2'), L.yurtW);
  addI('yurtR', new THREE.CylinderGeometry(1.0, 3.8, 1.6, 32), std('#c8302b', { roughness: .7 }), L.yurtR);
  addI('yurtD', new THREE.SphereGeometry(1.05, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), std('#86c8ea', { metalness: .3, roughness: .05 }), L.yurtD);

  /* ---------- street lamps ---------- */
  { const poles = [], heads = []; STREETS.forEach(z => { for (let x = -XMAX + 10; x <= XMAX - 10; x += 26) { if (Math.abs(x) < 10) continue; poles.push(new THREE.Matrix4().makeTranslation(x, 2.5, z - 4.2)); heads.push(new THREE.Matrix4().makeTranslation(x, 5, z - 4.2)); } });
    for (let z = -200; z <= 200; z += 20) [-7.5, 7.5].forEach(x => { poles.push(new THREE.Matrix4().makeTranslation(x, 2.5, z)); heads.push(new THREE.Matrix4().makeTranslation(x, 5, z)); });
    addI('pole', new THREE.CylinderGeometry(.08, .12, 5, 6), std('#2f3442'), poles);
    addI('head', new THREE.SphereGeometry(.28, 8, 6), new THREE.MeshStandardMaterial({ color: '#fff1c9', emissive: '#ffc46b', emissiveIntensity: .6 }), heads); }

  /* ---------- landmarks ---------- */
  const LM = {};
  const grp = (x, z, ry = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; S.add(g); return g; };
  const B = (g, w, h, d, m, x, y, z) => { const o = shadowy(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)); o.position.set(x, y, z); g.add(o); return o; };
  const MS = (g, geo, m, x, y, z) => { const o = shadowy(new THREE.Mesh(geo, m)); o.position.set(x, y, z); g.add(o); return o; };
  const white = std('#fbf8f2'), gold = std('#e6b33a', { metalness: .55, roughness: .3 }), tile = std('#2f9fc0', { roughness: .3 });
  // central square
  plane(116, 76, std('#e9dfc8', { roughness: .95 }), 0, .03, 0);
  { const g = grp(34, 0, -Math.PI / 2); LM.mosque = g;
    B(g, 24, 11, 18, white, 0, 5.5, 0); B(g, 25, .6, 19, gold, 0, 11.2, 0);
    MS(g, new THREE.CylinderGeometry(7.2, 7.2, 3, 40), white, 0, 13, 0);
    MS(g, new THREE.SphereGeometry(7.4, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.25, 1), tile, 0, 14.5, 0);
    MS(g, new THREE.ConeGeometry(.35, 2.8, 12), gold, 0, 25.2, 0);
    const cr = MS(g, new THREE.TorusGeometry(.7, .12, 8, 20, Math.PI * 1.4), gold, 0, 27.4, 0); cr.rotation.z = .3;
    [[-12.5, -9.5], [12.5, -9.5], [-12.5, 9.5], [12.5, 9.5]].forEach(([x, z]) => { MS(g, new THREE.CylinderGeometry(1.1, 1.4, 32, 16), white, x, 16, z); [12, 22, 28].forEach(y => MS(g, new THREE.CylinderGeometry(1.7, 1.7, .5, 16), gold, x, y, z));
      MS(g, new THREE.ConeGeometry(1.2, 4, 16), tile, x, 34, z); MS(g, new THREE.SphereGeometry(.35, 10, 8), gold, x, 36.3, z); });
    B(g, 6, 8, 1.2, tile, 0, 4, 9.2); const dr = MS(g, new THREE.CylinderGeometry(2, 2, .2, 24, 1, false, 0, Math.PI), std('#3b2a1e'), 0, 4.6, 9.86); dr.rotation.x = Math.PI / 2; B(g, 4, 4.6, .2, std('#3b2a1e'), 0, 2.3, 9.86); }
  // park + fountain
  { const g = grp(-36, 0); LM.park = g; plane(44, 60, std('#8fcf5e', { roughness: 1 }), -36, .05, 0);
    MS(g, new THREE.CylinderGeometry(6, 6.4, .8, 40), std('#d8d2c4'), 0, .4, 0); MS(g, new THREE.CylinderGeometry(5.5, 5.5, .12, 40), std('#59bde6', { roughness: .05, metalness: .3 }), 0, .8, 0);
    MS(g, new THREE.CylinderGeometry(.5, .8, 2.6, 16), std('#d8d2c4'), 0, 1.6, 0); LM.jet = MS(g, new THREE.ConeGeometry(1.3, 4, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#e8f7ff', transparent: true, opacity: .55 }), 0, 4.6, 0); LM.jet.rotation.x = Math.PI;
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, r = 14 + hash(i) * 8; const t = new THREE.Group(); t.position.set(Math.cos(a) * r, 0, Math.sin(a) * r * 1.3); g.add(t);
      MS(t, new THREE.CylinderGeometry(.2, .3, 2.4, 6), std('#6b4a2e'), 0, 1.2, 0); MS(t, new THREE.IcosahedronGeometry(1.8, 1), std(['#5fae45', '#6cbb4e', '#4f9e3e'][i % 3], { flatShading: true }), 0, 3.4, 0); } }
  // Bishkek Arena (big)
  { const g = arenaGroup(44); g.position.set(0, 0, -232); g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); S.add(g); LM.stadium = g; }
  // arena
  { const g = grp(-170, -236); LM.arena = g;
    MS(g, new THREE.CylinderGeometry(30, 32, 16, 48), std('#3d6ea8', { metalness: .5, roughness: .15 }), 0, 8, 0);
    for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; B(g, 1, 16.4, 1, white, Math.cos(a) * 31.4, 8.2, Math.sin(a) * 31.4).rotation.y = -a; }
    MS(g, new THREE.SphereGeometry(31, 48, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, .26, 1), white, 0, 16, 0);
    MS(g, new THREE.TorusGeometry(31.6, .6, 8, 48), gold, 0, 16, 0).rotation.x = Math.PI / 2;
    plane(90, 80, std('#d7d2c6'), -170, .04, -236); }
  // horse stable (ат сарай)
  { const g = grp(176, -236); LM.stable = g; plane(110, 80, std('#c9b27a', { roughness: 1 }), 176, .05, -236);
    B(g, 60, 6, 14, std('#b5502f'), 0, 3, -18); const s = new THREE.Shape(); s.moveTo(-8, 0); s.lineTo(8, 0); s.lineTo(0, 4.5); s.lineTo(-8, 0); const rg = new THREE.ExtrudeGeometry(s, { depth: 62, bevelEnabled: false }); rg.rotateY(Math.PI / 2); rg.translate(-31, 6, -18); MS(g, rg, std('#f2efe8'), 0, 0, 0);
    for (let i = 0; i < 10; i++) B(g, 3, 3.6, .2, std('#6b3b22'), -27 + i * 6, 1.8, -10.9);
    const fz = 16; const rail = std('#8a5a33'); for (let x = -40; x <= 40; x += 4) { B(g, .25, 1.6, .25, rail, x, .8, fz + 14); B(g, .25, 1.6, .25, rail, x, .8, -4); }
    [[0, -4], [0, fz + 14]].forEach(([x, z]) => { B(g, 80, .18, .15, rail, 0, 1.4, z); B(g, 80, .18, .15, rail, 0, .8, z); });
    for (let z = -4; z <= fz + 14; z += 4) [-40, 40].forEach(x => B(g, .25, 1.6, .25, rail, x, .8, z));
    const horse = (x, z, r, c) => { const h = new THREE.Group(); h.position.set(x, 0, z); h.rotation.y = r; g.add(h); const m = std(c);
      B(h, 2.2, 1.1, .9, m, 0, 1.9, 0); B(h, .5, 1.4, .5, m, 1.1, 2.6, 0).rotation.z = -.5; B(h, 1, .5, .45, m, 1.6, 3.15, 0); [[-.8, -.3], [-.8, .3], [.8, -.3], [.8, .3]].forEach(([a, b]) => B(h, .22, 1.4, .22, m, a, .7, b)); B(h, .15, 1.0, .15, std('#2b1a10'), -1.2, 1.6, 0).rotation.z = .6; };
    for (let i = 0; i < 12; i++) horse(-34 + hash(i) * 68, 0 + hash(i + 9) * 26, hash(i * 3) * 6, ['#7a4a2a', '#4a2c18', '#c8a070', '#2b1d14', '#a0623a'][i % 5]); }
  // school
  { const g = grp(124, 0, Math.PI); LM.school = g; plane(50, 26, std('#d7d2c6'), 124, .045, 0);
    B(g, 30, 10, 10, std('#f2e6cf'), 0, 5, -4); B(g, 10, 10, 20, std('#f2e6cf'), -12, 5, 1);
    const wt = tex(256, 128, (x, w, h) => { x.fillStyle = '#f2e6cf'; x.fillRect(0, 0, w, h); x.fillStyle = '#2b4a6a'; for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) x.fillRect(8 + c * 42, 10 + r * 40, 28, 26); });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(29.6, 9.6), std('#fff', { map: wt })); p.position.set(0, 5, 1.02); g.add(p);
    B(g, 31, .5, 11, std('#c8302b'), 0, 10.2, -4); B(g, 11, .5, 21, std('#c8302b'), -12, 10.2, 1);
    MS(g, new THREE.CylinderGeometry(.12, .12, 14, 8), std('#cfd3da'), 10, 7, 8); B(g, 3.2, 1.8, .05, std('#e8112d'), 11.6, 13, 8); MS(g, new THREE.CircleGeometry(.5, 20), std('#ffd700'), 11.6, 13, 8.04); }

  /* ---------- traffic ---------- */
  const CARS = [];
  const mkCar = (c) => { const g = new THREE.Group(); B(g, 1.9, .65, 4.3, std(c, { metalness: .5, roughness: .25 }), 0, .6, 0); B(g, 1.7, .6, 2.2, std('#22303d', { metalness: .6, roughness: .1 }), 0, 1.2, -.2);
    [[-.85, 1.3], [.85, 1.3], [-.85, -1.3], [.85, -1.3]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.36, .36, .26, 14), std('#151515')); w.rotation.z = Math.PI / 2; w.position.set(x, .36, z); g.add(w); }); S.add(g); return g; };
  const CC_ = ['#c8302b', '#f4f4f1', '#1f4fa0', '#2e8f86', '#f0a62a', '#121419', '#9aa0aa', '#c94f7c'];
  for (let i = 0; i < 12; i++) { const dir = i % 2 ? 1 : -1; CARS.push({ car: mkCar(CC_[i % 8]), axis: 'z', x: dir > 0 ? 2.6 : -2.6, z0: -400 + i * 70, dir, v: 12 + (i % 3) * 2 }); CARS[CARS.length - 1].car.rotation.y = dir > 0 ? 0 : Math.PI; }
  STREETS.forEach((z, k) => { if (k % 2) return; const dir = k % 4 ? 1 : -1; const c = mkCar(CC_[(k + 3) % 8]); c.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2; CARS.push({ car: c, axis: 'x', z: z + dir * 1.6, x0: hash(k) * 600 - 300, dir, v: 9 }); });
  const traffic = (t) => CARS.forEach(o => { if (o.axis === 'z') { let z = o.z0 + o.dir * o.v * t; z = ((z + 450) % 900 + 900) % 900 - 450; o.car.position.set(o.x, 0, z); } else { let x = o.x0 + o.dir * o.v * t; x = ((x + XMAX) % (2 * XMAX) + 2 * XMAX) % (2 * XMAX) - XMAX; o.car.position.set(x, 0, o.z); } });

  /* ---------- entrance sign ---------- */
  { const g = grp(10, 0); g.position.z = 190; const t = tex(1024, 220, (x, w, h) => { x.fillStyle = '#1f5fa8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#fff'; x.lineWidth = 12; x.strokeRect(14, 14, w - 28, h - 28); x.fillStyle = '#fff'; x.font = '800 120px Int,Inter,Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('EKBKG району', w / 2, h / 2 + 6, w - 60); });
    [-4.5, 4.5].forEach(x => MS(g, new THREE.CylinderGeometry(.15, .15, 7, 8), std('#8a8f96', { metalness: .6 }), x, 3.5, 0));
    const b = new THREE.Mesh(new THREE.BoxGeometry(10, 2.2, .2), [std('#1f5fa8'), std('#1f5fa8'), std('#1f5fa8'), std('#1f5fa8'), new THREE.MeshBasicMaterial({ map: t }), std('#1f5fa8')]); b.position.y = 6; b.castShadow = true; g.add(b); g.rotation.y = -.25; }

  homes.push(...SPR.list);
  return { homes, SPL: SPR.list, LM, traffic, STREETS, XMAX, byNick: new Map(homes.map(h => [h.nick.toLowerCase(), h])) };
}

/* sky + light shared look */
export function setupLook(THREE, R, S) {
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .92; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  const SUN = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - 42), THREE.MathUtils.degToRad(140));
  const sky = new THREE.Mesh(new THREE.SphereGeometry(6000, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: { sun: { value: SUN } },
    vertexShader: 'varying vec3 vd;void main(){vd=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 sun;varying vec3 vd;void main(){float h=clamp(vd.y,0.,1.);vec3 c=mix(vec3(.88,.95,1.),vec3(.62,.82,.97),smoothstep(0.,.12,h));c=mix(c,vec3(.36,.62,.92),smoothstep(.1,.45,h));c=mix(c,vec3(.22,.48,.86),smoothstep(.45,.9,h));float s=max(dot(vd,normalize(sun)),0.);c+=vec3(1.,.95,.8)*pow(s,12.)*.35+vec3(1.,1.,.9)*pow(s,500.)*1.5;if(vd.y<0.)c=vec3(.88,.95,1.);gl_FragColor=vec4(c,1.);}` }));
  S.add(sky); S.fog = new THREE.Fog('#d4e6f3', 600, 3800);
  S.add(new THREE.HemisphereLight('#d3e8ff', '#bfa77c', 1.7));
  const D = new THREE.DirectionalLight('#fff3df', 3.1); D.castShadow = true; Object.assign(D.shadow.camera, { left: -140, right: 140, top: 140, bottom: -140, near: 1, far: 1200 }); D.shadow.camera.updateProjectionMatrix(); D.shadow.mapSize.set(2048, 2048); D.shadow.bias = -.0005; D.shadow.normalBias = .04; S.add(D); S.add(D.target);
  // mountains
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  const fbm = (x, y) => { let s = 0, a = .5, f = 1; for (let i = 0; i < 5; i++) { s += a * vn(x * f, y * f); f *= 2; a *= .5; } return s; };
  const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const g = new THREE.PlaneGeometry(9000, 9000, 180, 180); g.rotateX(-Math.PI / 2); const p = g.attributes.position, col = [], cc = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x * .9, z < 0 ? z * .7 : z), n = fbm(x / 600 + 3, z / 600), rid = 1 - Math.abs(2 * fbm(x / 380 + 9, z / 380) - 1);
    let h = sm(1000, 1700, r) * (30 + 70 * n) + sm(1400, 2600, r) * (380 * rid + 360 * n); if (r < 1000) h = -1; p.setY(i, h);
    if (h > 400 + 90 * n) cc.set('#ffffff'); else if (h > 200) cc.set(n > .5 ? '#8f9fc2' : '#a2afcd'); else if (h > 40) cc.set(n > .5 ? '#c8b07a' : '#bda56e'); else cc.set(n > .5 ? '#a8c06a' : '#98b45e'); col.push(cc.r, cc.g, cc.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); S.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 })));
  // clouds
  const cm = new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: .25, fog: false, flatShading: true }), sg = new THREE.IcosahedronGeometry(1, 1);
  for (let i = 0; i < 18; i++) { const c = new THREE.Group(), a = i / 18 * Math.PI * 2, r = 1600 + hash(i, 1) * 900; c.position.set(Math.cos(a) * r, 260 + hash(i, 2) * 300, Math.sin(a) * r); for (let j = 0; j < 6; j++) { const m = new THREE.Mesh(sg, cm); const s = 50 + hash(i, j) * 60; m.scale.set(s * 1.5, s * .8, s); m.position.set((j - 3) * s * 1.1, hash(j, i) * s * .5, hash(i + j, 3) * s * .6); c.add(m); } c.lookAt(0, c.position.y, 0); S.add(c); }
  return { D, SUN, follow: (target) => { D.position.copy(target).add(SUN.clone().multiplyScalar(500)); D.target.position.copy(target); D.target.updateMatrixWorld(); } };
}
