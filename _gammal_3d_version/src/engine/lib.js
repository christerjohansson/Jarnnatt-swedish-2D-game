// Järnnatt – återanvändbara 3D-byggstenar (rekvisita) för alla kapitel.
import * as THREE from 'three';

// ---------- slump & brus (deterministiskt per scen) ----------
let _seed = 1977;
export function seedRandom(s) { _seed = s | 0; }
export function rnd() {
  _seed |= 0; _seed = _seed + 0x6D2B79F5 | 0;
  let t = Math.imul(_seed ^ _seed >>> 15, 1 | _seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
export const rr = (a, b) => a + (b - a) * rnd();
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const smooth = t => t * t * (3 - 2 * t);
export function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  const u = smooth(xf), v = smooth(yf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export const fbm = (x, y) => { let s = 0, a = .5, f = 1; for (let i = 0; i < 5; i++) { s += a * vnoise(x * f, y * f); f *= 2.03; a *= .5; } return s; };

// ---------- material ----------
export const M = {
  rust: new THREE.MeshStandardMaterial({color: 0x6a3520, roughness: .88, metalness: .35}),
  rustLight: new THREE.MeshStandardMaterial({color: 0x8a4a2a, roughness: .9, metalness: .25}),
  paint: new THREE.MeshStandardMaterial({color: 0x8e5a2a, roughness: .85, metalness: .2}),
  steel: new THREE.MeshStandardMaterial({color: 0x2a2f36, roughness: .55, metalness: .7}),
  rail: new THREE.MeshStandardMaterial({color: 0x5a5d62, roughness: .3, metalness: .9}),
  wood: new THREE.MeshStandardMaterial({color: 0x2d2622, roughness: 1}),
  snow: new THREE.MeshStandardMaterial({color: 0xdbe3ec, roughness: .95}),
  dark: new THREE.MeshStandardMaterial({color: 0x15191e, roughness: .8, metalness: .3}),
  concrete: new THREE.MeshStandardMaterial({color: 0x4e535a, roughness: .95}),
  red: new THREE.MeshStandardMaterial({color: 0xb83a24, roughness: .6}),
};

export function box(w, h, d, mat, x, y, z, parent) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}
export function cyl(r1, r2, h, mat, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), mat);
  m.castShadow = true; m.receiveShadow = true; return m;
}

// ---------- ljus-sprites ----------
export const glowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
})();
export function glow(color, size, opacity = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTex, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending}));
  s.scale.set(size, size, 1); return s;
}

// ---------- textskylt ----------
export function textPlane(lines, w, h, {bg = '#d9d2c3', fg = '#1d1d1d', font = 'bold 64px Helvetica, Arial, sans-serif', emissive = 0, extra} = {}) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  const lh = c.height / (lines.length + 1);
  lines.forEach((l, i) => g.fillText(l, c.width / 2, lh * (i + 1)));
  if (extra) extra(g, c);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const mat = new THREE.MeshStandardMaterial({map: t, roughness: .8});
  if (emissive) { mat.emissive = new THREE.Color(0xffffff); mat.emissiveMap = t; mat.emissiveIntensity = emissive; }
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
}

// ---------- himmel med norrsken ----------
export function sky(scene, {towards = new THREE.Vector3(0, 0, -1), glowStrength = .9} = {}) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {domeDir: {value: towards.clone().setY(0).normalize()}, time: {value: 0}, glowK: {value: glowStrength}},
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `
      varying vec3 vDir; uniform vec3 domeDir; uniform float time; uniform float glowK;
      float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float n1(float x){ float i=floor(x), f=fract(x); return mix(h1(vec2(i,0.)), h1(vec2(i+1.,0.)), f*f*(3.-2.*f)); }
      void main(){
        vec3 d = normalize(vDir); float h = d.y;
        vec3 zen = vec3(.018,.032,.072), mid = vec3(.07,.11,.19), hor = vec3(.23,.29,.38);
        vec3 col = mix(hor, mid, smoothstep(0.0, .18, h)); col = mix(col, zen, smoothstep(.15, .75, h));
        float g = pow(max(dot(normalize(vec3(d.x,0.,d.z)), domeDir), 0.), 18.);
        col += vec3(.55,.27,.11) * g * exp(-max(h,0.)*9.) * glowK;
        float az = atan(d.z, d.x);
        float band = smoothstep(.10,.24,h) * (1.-smoothstep(.34,.62,h));
        float w = az*2.2 + .9*sin(az*3.1 + 1.3) + .35*sin(az*7.7);
        float curtain = pow(n1(w*9. + time*.05), 3.) * .9 + .25*n1(w*31.);
        float shape = smoothstep(.2, .9, sin(az*1.6 + 2.4 + time*.01)*.5+.5);
        vec3 aur = mix(vec3(.12,.85,.55), vec3(.35,.25,.75), smoothstep(.22,.5,h));
        col += aur * band * curtain * shape * .42;
        vec2 sp = floor(vec2(az*420., h*420.));
        float st = step(.9965, h1(sp)) * smoothstep(.08,.4,h) * (1.-.8*band*shape);
        col += vec3(.75,.8,1.) * st * h1(sp+3.) * .9;
        gl_FragColor = vec4(col, 1.);
      }`
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(1500, 64, 32), mat);
  m.frustumCulled = false; scene.add(m);
  return mat;
}

export function ridge(scene, dist, height, color, seedOff, cz = 0) {
  const g = new THREE.BufferGeometry(), pos = [], idx = [], N = 160;
  for (let i = 0; i <= N; i++) {
    const a = -Math.PI + (i / N) * Math.PI;
    const x = Math.cos(a) * dist, z = Math.sin(a) * dist;
    const y = height * (0.35 + fbm(i * .045 + seedOff, seedOff) * 1.1);
    pos.push(x, -20, z, x, y, z);
    if (i < N) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({color, fog: false, side: THREE.DoubleSide}));
  m.position.z = cz; scene.add(m); return m;
}

// ---------- mark ----------
export function ground(scene, heightFn, {size = 1200, seg = 200, darkFn} = {}) {
  const g = new THREE.PlaneGeometry(size, size, seg, seg); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, cols = [];
  const c1 = new THREE.Color(0xc6d0dc), c2 = new THREE.Color(0x9aa8ba), c3 = new THREE.Color(0x4b4740);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    p.setY(i, heightFn(x, z));
    const n = fbm(x * .05 + 40, z * .05);
    const c = c1.clone().lerp(c2, smooth(Math.min(1, Math.max(0, n * 1.6 - .4))));
    if (darkFn) c.lerp(c3, darkFn(x, z));
    cols.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({vertexColors: true, roughness: .93}));
  m.receiveShadow = true; scene.add(m); return m;
}

// ---------- järnväg ----------
export function railway(scene, curve, {y = 0} = {}) {
  const N = 600, pts = curve.getSpacedPoints(N), left = [], right = [];
  for (let i = 0; i <= N; i++) {
    const t = curve.getTangentAt(i / N), nx = -t.z, nz = t.x, l = Math.hypot(nx, nz) || 1;
    left.push(new THREE.Vector3(pts[i].x + nx / l * .72, y + .2, pts[i].z + nz / l * .72));
    right.push(new THREE.Vector3(pts[i].x - nx / l * .72, y + .2, pts[i].z - nz / l * .72));
  }
  for (const side of [left, right]) {
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(side), 700, .07, 5), M.rail);
    m.castShadow = true; scene.add(m);
  }
  const count = Math.floor(curve.getLength() / .75);
  const sl = new THREE.InstancedMesh(new THREE.BoxGeometry(2.6, .16, .26), M.wood, count);
  const d = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const u = i / count, p = curve.getPointAt(u), t = curve.getTangentAt(u);
    d.position.set(p.x, y + .06, p.z); d.rotation.set(0, Math.atan2(t.x, t.z) + rr(-.03, .03), 0);
    d.updateMatrix(); sl.setMatrixAt(i, d.matrix);
  }
  sl.receiveShadow = true; scene.add(sl);
}

// ---------- gatlykta (natrium) ----------
export function lamp(scene, x, y, z, ax, az, {light = true, intensity = 140, dist = 34} = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const pole = cyl(.12, .16, 9, M.steel, 6); pole.position.y = 4.5; g.add(pole);
  const arm = box(1.8, .14, .14, M.steel, ax * .8, 8.95, az * .8, g); arm.rotation.y = -Math.atan2(az, ax);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 8), new THREE.MeshBasicMaterial({color: 0xffc27a}));
  bulb.position.set(ax * 1.6, 8.7, az * 1.6); g.add(bulb);
  const gs = glow(0xff9a45, 7, .55); gs.position.copy(bulb.position); g.add(gs);
  let L = null;
  if (light) { L = new THREE.PointLight(0xff9b4e, intensity, dist, 2); L.position.set(ax * 1.6, 8.4, az * 1.6); g.add(L); }
  return {group: g, light: L, bulb, glow: gs, base: intensity};
}

// ---------- malmvagn (utsida) ----------
export function oreWagon(scene, x, y, z, ry = 0, rz = 0, {number} = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(0, ry, rz); scene.add(g);
  box(11, 3.4, 3.2, M.rust, 0, 2.6, 0, g);
  box(11.2, .3, 3.4, M.snow, 0, 4.4, 0, g);
  for (const s of [-3.8, 3.8]) for (const w of [-1.1, 1.1]) {
    const wh = cyl(.55, .55, .3, M.dark, 14); wh.rotation.x = Math.PI / 2; wh.position.set(s, .6, w * 1.2); g.add(wh);
  }
  for (let i = -4; i <= 4; i += 2) box(.12, 3.2, .08, M.rustLight, i, 2.6, 1.64, g);
  if (number) {
    const t = textPlane([number], 1.6, .5, {bg: '#c9c2b0', fg: '#262626', font: 'bold 300px Helvetica, Arial'});
    t.position.set(-3, 3.4, 1.66); g.add(t);
  }
  return g;
}

// ---------- björk & gran ----------
const birchTex = (() => {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#d9d6cd'; g.fillRect(0, 0, 64, 256);
  let s = 7; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(20,18,16,${.5 + r() * .45})`; g.fillRect(r() * 64, r() * 256, 6 + r() * 20, 1.5 + r() * 2.5); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const birchM = new THREE.MeshStandardMaterial({map: birchTex, roughness: .9});
const twigM = new THREE.MeshStandardMaterial({color: 0x3a2c26, roughness: 1});
const UP = new THREE.Vector3(0, 1, 0);
export function birch(scene, x, y, z, s) {
  const g = new THREE.Group(); g.position.set(x, y - .1, z); scene.add(g);
  let p = new THREE.Vector3(), dir = new THREE.Vector3(rr(-.25, .25), 1, rr(-.25, .25)).normalize();
  const segs = 5, segL = s * 1.25;
  for (let i = 0; i < segs; i++) {
    const r = .2 * s * (1 - i / segs) + .03;
    const m = cyl(r * .8, r, segL, i < 3 ? birchM : twigM, 6);
    const end = p.clone().addScaledVector(dir, segL);
    m.position.copy(p.clone().lerp(end, .5)); m.quaternion.setFromUnitVectors(UP, dir); g.add(m);
    for (let b = 0; b < 4 + i; b++) {
      const bd = new THREE.Vector3(rr(-1, 1), rr(.2, .9), rr(-1, 1)).normalize(), bl = rr(.6, 1.6) * s * (1 - i / 7);
      const bm = cyl(.015, .045 * s, bl, twigM, 4); bm.position.copy(p.clone().lerp(end, rnd()).addScaledVector(bd, bl / 2));
      bm.quaternion.setFromUnitVectors(UP, bd); g.add(bm);
    }
    p = end; dir.add(new THREE.Vector3(rr(-.35, .35), 0, rr(-.35, .35))).normalize();
  }
  return g;
}
const spruceM = new THREE.MeshStandardMaterial({color: 0x15211f, roughness: 1});
export function spruce(scene, x, y, z, h) {
  const g = new THREE.Group(); g.position.set(x, y - .2, z); scene.add(g);
  for (let i = 0; i < 4; i++) {
    const r = h * .3 * (1 - i * .22), hh = h * .38;
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, hh, 8), spruceM); c.position.y = h * .2 + i * h * .2; c.castShadow = true; g.add(c);
    const sn = new THREE.Mesh(new THREE.ConeGeometry(r * .82, hh * .35, 8), M.snow); sn.position.y = c.position.y + hh * .25; g.add(sn);
  }
  return g;
}

// ---------- Kupolen ----------
export function domeCity(scene, pos, {R = 105, yC = -34, gateTowards} = {}) {
  const thetaMax = Math.acos(-yC / R);
  const city = new THREE.Group(); city.position.copy(pos); scene.add(city);
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  for (let row = 0; row < 96; row++) {
    const v = row / 96, density = .05 + .55 * smooth(v);
    for (let col = 0; col < 220; col++) {
      if (rnd() > density) continue;
      const warm = rnd() < .82, b = rr(.35, 1);
      g.fillStyle = warm ? `rgba(255,${150 + 70 * b | 0},${70 + 60 * b | 0},${b})` : `rgba(170,215,255,${b * .8})`;
      g.fillRect(col * 9.3 + 1, row * 10.6 + 2, rr(3, 7), rr(3, 6));
    }
  }
  for (const v of [.55, .72, .86]) { g.fillStyle = 'rgba(255,170,90,.9)'; g.fillRect(0, v * 1024, 2048, 3); }
  const winTex = new THREE.CanvasTexture(c); winTex.colorSpace = THREE.SRGBColorSpace; winTex.anisotropy = 8;
  const shell = new THREE.Mesh(new THREE.SphereGeometry(R, 128, 64, 0, Math.PI * 2, 0, thetaMax),
    new THREE.MeshStandardMaterial({color: 0x1b2129, metalness: .75, roughness: .42, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 2.2}));
  shell.position.y = yC; city.add(shell);
  for (let i = 0; i < 28; i++) {
    const a = i / 28 * Math.PI * 2, pts = [];
    for (let k = 0; k <= 40; k++) { const th = k / 40 * thetaMax; pts.push(new THREE.Vector3(Math.sin(th) * Math.cos(a) * (R + .8), Math.cos(th) * (R + .8) + yC, Math.sin(th) * Math.sin(a) * (R + .8))); }
    city.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .9, 5), M.steel));
  }
  for (const th of [.25, .5, .75, 1.0, 1.18]) {
    if (th > thetaMax) continue;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(Math.sin(th) * (R + .9), .7, 5, 120), M.steel);
    ring.rotation.x = Math.PI / 2; ring.position.y = Math.cos(th) * (R + .9) + yC; city.add(ring);
  }
  const crown = cyl(3, 6, 8, M.steel, 12); crown.position.y = R + yC + 3; city.add(crown);
  const beacon = glow(0xff3020, 18, .8); beacon.position.y = R + yC + 8; city.add(beacon);
  const baseR = Math.sin(thetaMax) * R;
  const bc = document.createElement('canvas'); bc.width = 2048; bc.height = 64; const bg = bc.getContext('2d');
  bg.fillStyle = '#000'; bg.fillRect(0, 0, 2048, 64);
  for (let i = 0; i < 400; i++) if (rnd() < .45) { bg.fillStyle = `rgba(255,${160 + rnd() * 60 | 0},80,${rr(.4, 1)})`; bg.fillRect(i * 5.1, rr(14, 40), 3, 6); }
  const baseTex = new THREE.CanvasTexture(bc); baseTex.colorSpace = THREE.SRGBColorSpace;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(baseR + 3, baseR + 6, 14, 128, 1, true),
    new THREE.MeshStandardMaterial({color: 0x2a2e34, roughness: .9, emissive: 0xffffff, emissiveMap: baseTex, emissiveIntensity: 1.8, side: THREE.DoubleSide}));
  base.position.y = 7; city.add(base);
  for (let i = 0; i < 40; i++) {
    const a = rr(0, Math.PI * 2), r = baseR + rr(8, 30), w = rr(6, 18), h = rr(4, 20);
    const m = box(w, h, rr(6, 14), M.concrete, Math.cos(a) * r, h / 2, Math.sin(a) * r, city); m.rotation.y = -a;
    if (rnd() < .6) { const s = glow(0xffa050, rr(4, 9), .5); s.position.set(Math.cos(a) * r, h + 1, Math.sin(a) * r); city.add(s); }
  }
  if (gateTowards) {
    const gd = gateTowards.clone().sub(pos).setY(0).normalize();
    const gx = gd.x * (baseR + 4), gz = gd.z * (baseR + 4);
    const gate = box(22, 18, 10, M.concrete, gx, 9, gz, city); gate.lookAt(pos.x + gx * 2, pos.y + 9, pos.z + gz * 2);
    const mouth = new THREE.Mesh(new THREE.PlaneGeometry(10, 11), new THREE.MeshBasicMaterial({color: 0xffb26a}));
    mouth.position.set(gx + gd.x * 5.2, 6, gz + gd.z * 5.2); mouth.lookAt(pos.x + mouth.position.x + gd.x, pos.y + 6, pos.z + mouth.position.z + gd.z); city.add(mouth);
    const mg = glow(0xff9040, 60, .55); mg.position.set(gx + gd.x * 8, 7, gz + gd.z * 8); city.add(mg);
    for (let i = 0; i < 9; i++) { const a = Math.atan2(gd.z, gd.x) + rr(-1.2, 1.2); const s = glow(0xff8a3c, rr(70, 120), .22); s.position.set(Math.cos(a) * (baseR + 10), rr(5, 18), Math.sin(a) * (baseR + 10)); city.add(s); }
    const L = new THREE.PointLight(0xff8f45, 2600, 150, 1.8); L.position.set(gd.x * (baseR + 30), 25, gd.z * (baseR + 30)); city.add(L);
  }
  return city;
}

// ---------- lavtorn + skorstenar + rök ----------
const smokeTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  let s = 3; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 40; i++) {
    const x = 64 + (r() - .5) * 52, y = 64 + (r() - .5) * 52, rad = 18 + r() * 22;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(c);
})();
export function headframe(scene, tx, tz) {
  box(14, 88, 14, M.concrete, tx, 44, tz, scene);
  box(22, 14, 20, M.concrete, tx + 3, 92, tz, scene).rotation.z = -.08;
  for (let k = 0; k < 7; k++) { const s = glow(0xffb070, 5, .7); s.position.set(tx - 7.2, 12 + k * 11, tz + rr(-4, 4)); scene.add(s); }
  const red = glow(0xff2a1a, 14, .9); red.position.set(tx + 3, 101, tz); scene.add(red);
  const puffs = [];
  for (let i = 0; i < 3; i++) {
    const h = 70 - i * 12, cx = tx + 22 + i * 9, cz = tz - 16 + i * 5;
    const ch = cyl(2.2, 3.4, h, M.concrete, 12); ch.position.set(cx, h / 2, cz); scene.add(ch);
    const lr = glow(0xff2a1a, 7, .8); lr.position.set(cx, h + 1, cz); scene.add(lr);
    for (let k = 0; k < 9; k++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({map: smokeTex, color: 0x9a8a80, transparent: true, opacity: .55 - k * .045, depthWrite: false}));
      const sz = 16 + k * 9; s.scale.set(sz, sz, 1); s.position.set(cx - k * 7, h + 6 + k * 7, cz); scene.add(s); puffs.push(s);
    }
  }
  return t => puffs.forEach((s, i) => { s.material.rotation = t * .02 * (i % 2 ? 1 : -1); });
}

// ---------- övergiven skovelhjulsgrävare ----------
export function excavator(scene, x, y, z, ry) {
  const ex = new THREE.Group(); ex.position.set(x, y, z); ex.rotation.set(.03, ry, .05); scene.add(ex);
  box(26, 5, 7, M.rust, 0, 2.5, -7, ex); box(26, 5, 7, M.rust, 0, 2.5, 7, ex);
  for (let i = 0; i < 2; i++) box(26.2, .5, 7.2, M.snow, 0, 5.2, i ? 7 : -7, ex);
  box(12, 4, 12, M.steel, 0, 7, 0, ex);
  box(22, 14, 16, M.paint, -1, 16, 0, ex); box(22.4, .8, 16.4, M.snow, -1, 23.3, 0, ex);
  box(6, 5, 6, M.paint, 8, 25.5, 5, ex); box(6.3, .5, 6.3, M.snow, 8, 28.2, 5, ex);
  const boom = new THREE.Group(); boom.position.set(-11, 14, 0); boom.rotation.set(0, .04, .26); ex.add(boom);
  const L = 42;
  for (const [dy, dz] of [[2, 2], [2, -2], [-2, 2], [-2, -2]]) box(L, .6, .6, M.rust, -L / 2, dy, dz, boom);
  for (let i = 0; i < 24; i++) {
    const bx = -i * (L / 24);
    box(.35, 4, .35, M.rust, bx, 0, 2, boom); box(.35, 4, .35, M.rust, bx, 0, -2, boom);
    box(.35, .35, 4, M.rust, bx, 2, 0, boom); box(.35, .35, 4, M.rust, bx, -2, 0, boom);
    box(.3, 5.6, .3, M.rust, bx - L / 48, 0, 2, boom).rotation.z = (i % 2 ? 1 : -1) * .78;
    box(.3, 5.6, .3, M.rust, bx - L / 48, 0, -2, boom).rotation.z = (i % 2 ? -1 : 1) * .78;
  }
  box(L, .5, 4.6, M.snow, -L / 2, 2.5, 0, boom);
  const wheel = new THREE.Group(); wheel.position.set(-L - 2, -1, 0); boom.add(wheel);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(8.5, .7, 8, 40), M.rust); wheel.add(rim);
  const rim2 = rim.clone(); rim2.position.z = 2.4; wheel.add(rim2);
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    box(3.2, 2.6, 3.4, M.rust, Math.cos(a) * 9, Math.sin(a) * 9, 1.2, wheel).rotation.z = a;
    box(8.5, .4, .4, M.steel, Math.cos(a) * 4.2, Math.sin(a) * 4.2, 1.2, wheel).rotation.z = a;
  }
  const cj = new THREE.Group(); cj.position.set(9, 22, 0); cj.rotation.z = .42; ex.add(cj);
  box(30, 1.4, 3, M.rust, 15, 0, 0, cj); box(6, 6, 6, M.concrete, 30, -2, 0, cj);
  box(1.4, 22, 1.4, M.rust, -4, 34, 0, ex).rotation.z = .12;
  const cableM = new THREE.MeshStandardMaterial({color: 0x101214, roughness: .6});
  const cable = (a, b, sag) => { const mid = a.clone().lerp(b, .5); mid.y -= sag; ex.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 30, .12, 4), cableM)); };
  cable(new THREE.Vector3(-6, 45, 0), new THREE.Vector3(-46, 20, 1), 6);
  cable(new THREE.Vector3(-6, 45, .5), new THREE.Vector3(30, 33, 0), 3);
  const d = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), M.snow); d.scale.set(20, 4.5, 14); d.position.set(-6, -1, 10); ex.add(d);
  return ex;
}

// ---------- kraftledning ----------
export function pylons(scene, x0, z0, dx, dz, n, heightFn = () => 0) {
  const tops = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + i * dx, z = z0 + i * dz;
    const g = new THREE.Group(); g.position.set(x, heightFn(x, z), z); g.rotation.y = Math.atan2(dx, dz) + Math.PI / 2; scene.add(g);
    const H = 26;
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const leg = cyl(.18, .22, H + 1, M.steel, 5); leg.position.set(sx * 1.6, H / 2, sz * 1.6); leg.rotation.set(sz * .085, 0, -sx * .085); g.add(leg);
    }
    for (let k = 1; k < 7; k++) { const y = k * 3.6, w = 3.4 - k * .35; box(w * 2, .15, .15, M.steel, 0, y, w, g); box(w * 2, .15, .15, M.steel, 0, y, -w, g); }
    box(14, .5, .5, M.steel, 0, H, 0, g); box(9, .4, .4, M.steel, 0, H - 5, 0, g);
    g.updateMatrixWorld();
    tops.push([[-7, H - .3], [7, H - .3], [4.5, H - 5.3], [-4.5, H - 5.3]].map(([a, b]) => new THREE.Vector3(a, b, 0).applyMatrix4(g.matrixWorld)));
  }
  const wireM = new THREE.MeshBasicMaterial({color: 0x15181c});
  for (let i = 0; i < tops.length - 1; i++) for (let k = 0; k < 4; k++) {
    const a = tops[i][k], b = tops[i + 1][k], mid = a.clone().lerp(b, .5); mid.y -= 7;
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 30, .05, 3), wireM));
  }
}

// ---------- snöfall ----------
export function snowfall(scene, {count = 5000, x = [-30, 30], y = [0, 25], z = [-50, 15], size = .09} = {}) {
  const pos = new Float32Array(count * 3), vel = new Float32Array(count);
  for (let i = 0; i < count; i++) { pos[i * 3] = rr(...x); pos[i * 3 + 1] = rr(...y); pos[i * 3 + 2] = rr(...z); vel[i] = rr(.6, 1.4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(g, new THREE.PointsMaterial({color: 0xe8eef7, size, transparent: true, opacity: .85, depthWrite: false, map: glowTex}));
  pts.frustumCulled = false; scene.add(pts);
  return (dt, t) => {
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 1] -= vel[i] * dt * 1.8; pos[i * 3] += Math.sin(t * .7 + i) * dt * .25 + dt * .35;
      if (pos[i * 3 + 1] < y[0]) { pos[i * 3 + 1] = y[1]; pos[i * 3] = rr(...x); }
    }
    g.attributes.position.needsUpdate = true;
  };
}

// ---------- marktäcke av dimma ----------
export function mist(scene, n, xr, yr, zr, color = 0x8796ad) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 32, 0, 128, 32, 128); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 64);
  const tex = new THREE.CanvasTexture(c);
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({map: tex, color, transparent: true, opacity: rr(.18, .35), depthWrite: false}));
    const sc = rr(...xr.slice(2)); s.scale.set(sc, sc * .18, 1); s.position.set(rr(xr[0], xr[1]), rr(...yr), rr(...zr)); scene.add(s);
  }
}

// ---------- drönare ----------
export function drone(scene) {
  const g = new THREE.Group(); scene.add(g);
  box(.9, .25, .9, M.dark, 0, 0, 0, g);
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    box(.7, .06, .08, M.steel, a * .45, .05, b * .45, g).rotation.y = a * b * Math.PI / 4;
    const r = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, .02, 12), new THREE.MeshBasicMaterial({color: 0x222831, transparent: true, opacity: .5})); r.position.set(a * .7, .1, b * .7); g.add(r);
  }
  const eye = glow(0xff3020, 1.1, .9); eye.position.set(0, -.1, .5); g.add(eye);
  const spot = new THREE.SpotLight(0xcfe3ff, 60, 30, .32, .6, 1.5); spot.position.set(0, -.2, 0); g.add(spot); g.add(spot.target); spot.target.position.set(0, -10, 2);
  return g;
}

// ---------- människa (låg-poly, med gånganimation) ----------
export function person({coat = 0x2a3036, legs = 0x1b1d20, hat = 0xc4552a, scarf = 0x5c2f22, skin = 0xb08f7a, pack = true, cap = false, mustache = false, height = 1} = {}) {
  const g = new THREE.Group();
  const coatM = new THREE.MeshStandardMaterial({color: coat, roughness: .9});
  const legM = new THREE.MeshStandardMaterial({color: legs, roughness: .9});
  const parts = {};
  const mkLeg = sx => { const p = new THREE.Group(); p.position.set(sx * .11, .82, 0); g.add(p); box(.16, .82, .18, legM, 0, -.41, 0, p); box(.18, .1, .28, M.dark, 0, -.8, .05, p); return p; };
  parts.legL = mkLeg(-1); parts.legR = mkLeg(1);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.24, .55, 4, 10), coatM); torso.position.y = 1.17; torso.castShadow = true; g.add(torso);
  const mkArm = sx => { const p = new THREE.Group(); p.position.set(sx * .3, 1.45, 0); g.add(p); box(.12, .62, .14, coatM, 0, -.3, 0, p); return p; };
  parts.armL = mkArm(-1); parts.armR = mkArm(1);
  if (pack) box(.42, .5, .22, new THREE.MeshStandardMaterial({color: 0x4a3b2a, roughness: 1}), 0, 1.25, -.26, g);
  box(.5, .14, .34, new THREE.MeshStandardMaterial({color: scarf, roughness: 1}), 0, 1.6, 0, g);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.13, 12, 10), new THREE.MeshStandardMaterial({color: skin})); head.position.y = 1.76; head.castShadow = true; g.add(head);
  if (cap) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .09, 12), new THREE.MeshStandardMaterial({color: hat, roughness: .8})); c.position.y = 1.86; g.add(c);
    box(.2, .03, .12, new THREE.MeshStandardMaterial({color: hat}), 0, 1.83, .14, g);
  } else {
    const h = new THREE.Mesh(new THREE.SphereGeometry(.14, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({color: hat, roughness: .9})); h.position.y = 1.79; g.add(h);
  }
  if (mustache) box(.14, .035, .04, new THREE.MeshStandardMaterial({color: 0x3a2a20}), 0, 1.72, .125, g);
  g.scale.setScalar(height);
  g.userData.parts = parts; g.userData.phase = 0;
  return g;
}
export function animatePerson(p, dt, moving) {
  const P = p.userData.parts; if (!P) return;
  p.userData.phase += dt * (moving ? 9 : 0);
  const k = moving ? 1 : 0, s = Math.sin(p.userData.phase);
  const lerp = (o, v) => o + (v - o) * Math.min(1, dt * 12);
  P.legL.rotation.x = lerp(P.legL.rotation.x, s * .55 * k);
  P.legR.rotation.x = lerp(P.legR.rotation.x, -s * .55 * k);
  if (!p.userData.holdArm) P.armL.rotation.x = lerp(P.armL.rotation.x, -s * .45 * k);
  if (!p.userData.holdArmR) P.armR.rotation.x = lerp(P.armR.rotation.x, s * .45 * k);
}

// ---------- städa scen ----------
export function disposeScene(scene) {
  scene.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => {
      if (Object.values(M).includes(m)) return;
      for (const k in m) if (m[k] && m[k].isTexture && m[k] !== glowTex) m[k].dispose();
      m.dispose();
    });
  });
}
