import * as THREE from './three.module.js';

let updateHairColor = null;
/* ================= estado ================= */
const DEFAULT = {
  idade: 30, altura: .58, peso: .40, musculo: .38,
  africa: .05, asia: .05, europa: .9, pele: 1,
  cabelo: 'longo', corCabelo: 4,
  blusa: 'vestido', calca: 'legging', corBlusa: 8, corCalca: 8, corTenis: 9, corListra: 1, listra: true,
  cintura: -.22, quadril: .18, busto: .14, ombros: -.06, coxas: .08, pose: .42,
  meia: 'nao', robe: 'nao', corRobe: 0, corOlhos: 'azulverde', batom: 0,
  nome: ''
};
let S = Object.assign({}, DEFAULT);
const SKINS = ['#f3d9c6','#eec39e','#e0aa7e','#c68e63','#ab744c','#8a5736','#653d24','#452818'];
const HAIRS = ['#1b1512','#3a2518','#6b4226','#9a6b3c','#c39a58','#dfc084','#8e2f1f','#a8a8ad','#3b2a6b','#1f5f7a'];
const CLOTH = ['#1c1c20','#6a2c91','#d6336c','#1f77b4','#2ca02c','#f08c00','#e9ecef','#c92a2a','#59622f','#cfa27e'];
const BATONS = ['#c98a7a','#b03a48','#8e2434','#d6336c','#7a3b2e','#e58aa5'];
const BATON_MUL = [[.95,.68,.66],[.88,.38,.42],[.72,.26,.32],[.95,.42,.58],[.62,.38,.34],[.98,.62,.72]];
const OLHOS = { castanho: ['#1a0f08','#6b4423','#8c5a2b','#2a1a0e'], verde: ['#0d1a10','#2e6b3e','#57a773','#14301d'],
  azul: ['#0a1420','#2b5f8a','#6fa8cf','#16283d'], mel: ['#1a1206','#8a6420','#c9a24b','#3d2c0e'],
  azulverde: ['#06181a','#1d6b6e','#4fb3a9','#0e2e33'] };

/* ================= cena ================= */
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
let PR = Math.min(devicePixelRatio, 2.5); renderer.setPixelRatio(PR);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.10;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a0f);
scene.fog = new THREE.Fog(0x0a0a0f, 9, 20);
const camera = new THREE.PerspectiveCamera(30, 1, .4, 40);

scene.add(new THREE.HemisphereLight(0xffe8d0, 0x1a120c, .30));
const key = new THREE.DirectionalLight(0xffe3c2, 2.35);
key.position.set(2.4, 3.4, 3.0); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 7;
Object.assign(key.shadow.camera, { left: -1.5, right: 1.5, top: 2.2, bottom: -.3, near: .5, far: 9 });
key.shadow.bias = -0.0004; key.shadow.normalBias = .01;
scene.add(key);
const rim = new THREE.DirectionalLight(0xffb45e, 2.7); rim.position.set(-3.2, 2.7, -2.8); scene.add(rim);
const rim2 = new THREE.DirectionalLight(0xffcf8a, 1.1); rim2.position.set(3.4, 1.9, -3.0); scene.add(rim2);
const glow = new THREE.PointLight(0xff9a3c, 1.7, 9); glow.position.set(-.6, 1.7, -2.6); scene.add(glow);
const fill = new THREE.DirectionalLight(0xdfe8ff, .24); fill.position.set(-2.5, 1.2, 2.5); scene.add(fill);


// Ambiente de estúdio (softboxes) só para reflexos suaves na pele
const pm = new THREE.PMREMGenerator(renderer);
const envS = new THREE.Scene();
envS.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: 0x101018, side: THREE.BackSide })));
[[6, 8, 8, 0xffe9cf, 9, 6], [-9, 4, 5, 0xffd9ae, 4, 8], [-6, 6, -9, 0xffb45e, 7, 5], [0, 14, 0, 0xfff4e0, 8, 8]].forEach(([x, y, z, c, w, h]) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.55), side: THREE.DoubleSide }));
  m.position.set(x, y, z); m.lookAt(0, 1, 0); envS.add(m);
});
const envTex = pm.fromScene(envS, .02).texture;

const backdrop = new THREE.Mesh(new THREE.SphereGeometry(18, 32, 20), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false,
  vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec3 vP; void main(){ float h=normalize(vP).y;
    vec3 c=mix(vec3(.030,.030,.042), vec3(.008,.008,.013), smoothstep(-.25,.75,h));
    c+=vec3(.10,.06,.022)*pow(max(0.,1.-abs(h+.02)*3.2),2.2);
    gl_FragColor=vec4(c,1.); }` }));
scene.add(backdrop);
const floor = new THREE.Mesh(new THREE.CircleGeometry(1.1, 64),
  new THREE.MeshStandardMaterial({ color: 0x09090d, roughness: .95, metalness: 0, envMap: envTex, envMapIntensity: .05 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
{ const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d');
  const gr=g.createRadialGradient(128,128,8,128,128,126);
  gr.addColorStop(0,'rgba(0,0,0,.62)'); gr.addColorStop(.55,'rgba(0,0,0,.34)'); gr.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=gr; g.fillRect(0,0,256,256);
  const blob=new THREE.Mesh(new THREE.PlaneGeometry(1.15,1.15),
    new THREE.MeshBasicMaterial({ map:new THREE.CanvasTexture(c), transparent:true, depthWrite:false }));
  blob.rotation.x=-Math.PI/2; blob.position.y=.004; scene.add(blob); }
const ring = new THREE.Mesh(new THREE.RingGeometry(1.07, 1.1, 64),
  new THREE.MeshBasicMaterial({ color: 0x8a6f35 }));
ring.rotation.x = -Math.PI / 2; ring.position.y = .002; scene.add(ring);

const root = new THREE.Group(); scene.add(root);   // gira
const model = new THREE.Group(); root.add(model);  // escala 0.1 (dm -> m)
model.scale.setScalar(.1);

/* ================= carregar corpo ================= */
let bodyH = 1.67, skinU, H, P, P0, NV, NT, DELTAS = {}, tris, geo, skinMat, bodyMesh;
async function load() {
  H = await (await fetch('human.json')).json();
  const buf = await (await fetch('human.bin')).arrayBuffer();
  NV = H.n; NT = H.nt;
  let off = 0;
  P0 = new Float32Array(buf, off, NT * 3); off += NT * 3 * 4;
  P0 = new Float32Array(P0);               // copia alinhada
  tris = new Uint32Array(buf.slice(off, off + H.tris * 12)); off += H.tris * 12;
  H.names.forEach((nm, i) => {
    const q = new Int16Array(buf.slice(off, off + NT * 6)); off += NT * 6;
    const f = new Float32Array(NT * 3), k = H.scales[i] / 32767;
    for (let j = 0; j < f.length; j++) f[j] = q[j] * k;
    DELTAS[nm] = f;
  });
  P = new Float32Array(P0);
  geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P.subarray(0, NV * 3)), 3));
  geo.setIndex(new THREE.BufferAttribute(tris, 1));
  geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(NV * 3), 3));
  skinMat = new THREE.MeshPhysicalMaterial({ color: SKINS[S.pele], roughness: .58, metalness: 0,
    sheen: .5, sheenRoughness: .55, sheenColor: new THREE.Color('#e88a72'), envMap: envTex, envMapIntensity: .38,
    clearcoat: .05, clearcoatRoughness: .6, specularIntensity: .55 });
  paintFace();
  geo.setAttribute('aN', new THREE.BufferAttribute(P0.slice(0, NV * 3), 3));
  skinMat.vertexColors = true;
  skinU = { uKind: { value: 0 }, uSleeve: { value: 0 }, uCut: { value: 0 }, uStyle: { value: 0 }, uMargin: { value: .16 } };
  skinMat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, skinU);
    sh.vertexShader = 'attribute vec3 aN; varying vec3 vN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vN = aN;');
    sh.fragmentShader = SKIN_GLSL + CLOTH_GLSL + '\n' + sh.fragmentShader
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n if(keepCloth(vN,uMargin)) discard;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        { float lo = vnoise(vN*4.)*.55 + vnoise(vN*13.)*.45;
          float warm = vnoise(vN*7.+31.);
          diffuseColor.rgb *= vec3(1.0+.075*(lo-.5)+.03*(warm-.5), 1.0+.05*(lo-.5)-.02*(warm-.5), 1.0+.035*(lo-.5)-.035*(warm-.5));
          float fr = vnoise(vN*64.); diffuseColor.rgb *= 1.0 - .085*smoothstep(.70,.96,fr);
          float pore = vnoise(vN*150.); diffuseColor.rgb *= 1.0 - .05*smoothstep(.62,.95,pore);
          float vein = smoothstep(.035,.0,abs(vnoise(vN*3.1+57.)-.5)) * smoothstep(2.6,4.4,abs(vN.x)) * smoothstep(4.6,3.2,vN.y);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(.82,.88,1.02), vein*.35);
          float flush = exp(-pow((abs(vN.x)-.62)/.34,2.))*exp(-pow((vN.y-6.9)/.3,2.))*step(1.0,vN.z);
          diffuseColor.rgb *= vec3(1.0+.05*flush, 1.0-.035*flush, 1.0-.03*flush); }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        { float lip = exp(-pow(vN.x/.42,2.))*exp(-pow((vN.y-6.60)/.15,2.))*step(1.0,vN.z);
          float tzone = exp(-pow(vN.x/.55,2.))*exp(-pow((vN.y-7.35)/.55,2.))*step(1.0,vN.z);
          roughnessFactor = clamp(roughnessFactor - .34*lip - .13*tzone, .16, 1.); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float fw = length(fwidth(vN))*210.; float fade = 1.0 - smoothstep(.35,1.1,fw);
          float hh = skinH(vN, fade) * 0.00042;
          vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition);
          float dhx = dFdx(hh), dhy = dFdy(hh);
          vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx);
          float det = dot(dpx, r1);
          vec3 gr = sign(det)*(dhx*r1 + dhy*r2);
          normal = normalize(abs(det)*normal - gr); }`);
  };
  bodyMesh = new THREE.Mesh(geo, skinMat);
  bodyMesh.castShadow = true; bodyMesh.receiveShadow = true; bodyMesh.frustumCulled = false;
  model.add(bodyMesh);
  buildEyes();
  buildBrows();
  geo.computeVertexNormals(); smoothNormals();
  buildClothes();
  morph();
  buildHair();
  fitCamera();
}

/* ================= morph ================= */
function cl(x, a = 0, b = 1) { return Math.max(a, Math.min(b, x)); }
function tri3(v) { // 0..1 -> [min, avg, max]
  const mn = cl(1 - 2 * v), mx = cl(2 * v - 1); return [mn, 1 - mn - mx, mx];
}
const MU = ['minmuscle', 'averagemuscle', 'maxmuscle'], WE = ['minweight', 'averageweight', 'maxweight'];
function weights() {
  const w = {};
  const old = cl((S.idade - 25) / 65), ages = { young: 1 - old, old };
  const mu = tri3(S.musculo), we = tri3(S.peso);
  for (const a in ages) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++)
    w[`u-${a}-${MU[i]}-${WE[j]}`] = ages[a] * mu[i] * we[j];
  let rs = (S.africa + S.asia + S.europa) / .65; if (rs < 1e-3) rs = 1;
  const rr = { african: S.africa / rs, asian: S.asia / rs, caucasian: S.europa / rs };
  for (const r in rr) for (const a in ages) w[`r-${r}-${a}`] = rr[r] * ages[a];
  const hh = .15 + .7 * S.altura, hmax = cl(2 * hh - 1), hmin = cl(1 - 2 * hh);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    w[`h-young-${MU[i]}-${WE[j]}-maxheight`] = hmax * mu[i] * we[j];
    w[`h-young-${MU[i]}-${WE[j]}-minheight`] = hmin * mu[i] * we[j];
  }
  return w;
}
function morph() {
  P.set(P0);
  const w = weights();
  for (const nm in w) {
    const k = w[nm]; if (k < 1e-4) continue;
    const d = DELTAS[nm];
    for (let i = 0; i < P.length; i++) P[i] += d[i] * k;
  }
  deform();
  let minY = 1e9;
  for (let i = 1; i < NV * 3; i += 3) if (P[i] < minY) minY = P[i];
  let maxY = -1e9; for (let i = 1; i < NV * 3; i += 3) if (P[i] > maxY) maxY = P[i];
  bodyH = (maxY - minY) * .1; model.position.y = -minY * .1;
  geo.attributes.position.array.set(P.subarray(0, NV * 3));
  geo.attributes.position.needsUpdate = true;
  geo.computeVertexNormals();
  smoothNormals();
  geo.computeBoundingSphere();
  updateEyes(); updateBrows(); updateHair(); updateSkirt();
  skinMat.color.set(SKINS[S.pele]);
}


/* edição ponto a ponto: escala regional + pose sensual (curva em S) */
function deform() {
  const g = (y, c, w) => Math.exp(-(((y - c) / w) ** 2));
  const { cintura, quadril, busto, ombros, coxas, pose } = S;
  if (!cintura && !quadril && !busto && !ombros && !coxas && !pose) return;
  for (let i = 0; i < NT; i++) {
    let x = P[i*3], y = P[i*3+1], z = P[i*3+2];
    if (i < NV) {
      if (Math.abs(x) < 2.25) {
        x *= 1 + cintura * .24 * g(y, 2.0, .8) + quadril * .2 * g(y, .55, .85) + busto * .1 * g(y, 3.65, .6);
        z *= 1 + cintura * .18 * g(y, 2.0, .8) + quadril * .14 * g(y, .55, .85);
      } else x *= 1 + ombros * .16 * g(y, 4.35, .6);
      if (z > 0) z += busto * .38 * g(y, 3.65, .55) * cl(z / 1.2);
      if (z < 0) z -= quadril * .3 * g(y, .55, .75) * cl(-z / 1.2);
      if (y < -.2 && coxas) {
        const c = Math.sign(x || 1) * .82, k = coxas * .26 * g(y, -3.4, 1.7);
        x = c + (x - c) * (1 + k); z *= 1 + k * .55;
      }
    }
    if (pose) {
      x += pose * (.42 / (1 + Math.exp(-(y - 1.2) / 1.4)) - .21);
      z += pose * (.2 * g(y, 3.6, .85) - .14 * g(y, 1.9, .7) - .1 * g(y, .35, .75));
    }
    P[i*3] = x; P[i*3+1] = y; P[i*3+2] = z;
  }
}

/* ================= maquiagem simples (cor por vértice) ================= */
function paintFace() {
  const col = new Float32Array(NV * 3).fill(1);
  const g = (v, c, r) => Math.exp(-(((v - c) / r) ** 2));
  for (let i = 0; i < NV; i++) {
    const x = Math.abs(P0[i*3]), y = P0[i*3+1], z = P0[i*3+2];
    if (z < 1.0 || y < 6.2 || y > 7.9) continue;
    let r = 1, gg = 1, b = 1;
    const lip = g(x, 0, .46) * g(y, 6.56, .16);
    if (lip > .01) { const m = BATON_MUL[S.batom] || BATON_MUL[1], k = Math.min(1, .95 * lip);
      r = r * (1 - k) + m[0] * k; gg = gg * (1 - k) + m[1] * k; b = b * (1 - k) + m[2] * k; }
    const blush = g(x, .64, .3) * g(y, 6.92, .24);
    if (blush > .01) { const k = .20 * blush; r *= 1 + k * .4; gg *= 1 - k * .55; b *= 1 - k * .4; }
    const eye = g(x, .31, .19) * g(y, 7.30, .13);
    if (eye > .01) { const k = .20 * eye; r *= 1 - k * .65; gg *= 1 - k * .92; b *= 1 - k * .8; }
    const lash = g(x, .31, .185) * g(y, 7.405, .034);
    if (lash > .01) { const k = .80 * lash; r *= 1 - k; gg *= 1 - k; b *= 1 - k; }
    const wing = g(x, .52, .10) * g(y, 7.43, .035);
    if (wing > .01) { const k = .45 * wing; r *= 1 - k; gg *= 1 - k; b *= 1 - k; }
    const nose = g(x, .16, .07) * g(y, 6.98, .30);
    if (nose > .01) { const k = .10 * nose; r *= 1 - k; gg *= 1 - k; b *= 1 - k * .9; }
    const cheek = g(x, .78, .22) * g(y, 6.72, .20);
    if (cheek > .01) { const k = .09 * cheek; r *= 1 - k * .8; gg *= 1 - k; b *= 1 - k; }
    const hi = g(x, 0, .30) * g(y, 7.62, .22) + g(x, 0, .12) * g(y, 7.02, .34);
    if (hi > .01) { const k = .05 * Math.min(1, hi); r *= 1 + k; gg *= 1 + k; b *= 1 + k; }
    col[i*3] = r; col[i*3+1] = gg; col[i*3+2] = b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
}

let ADJ = null, NSM = null, PSM = null;
function smoothNormals() {
  if (!ADJ) {
    const sets = Array.from({ length: NV }, () => new Set());
    for (let f = 0; f < tris.length; f += 3) { const a = tris[f], b = tris[f+1], c = tris[f+2]; sets[a].add(b).add(c); sets[b].add(a).add(c); sets[c].add(a).add(b); }
    ADJ = sets.map(x => Int32Array.from(x)); NSM = new THREE.BufferAttribute(new Float32Array(NV * 3), 3); PSM = new THREE.BufferAttribute(new Float32Array(NV * 3), 3);
  }
  let a = new Float32Array(geo.attributes.normal.array), b = new Float32Array(a.length);
  for (let pass = 0; pass < 10; pass++) {
    for (let i = 0; i < NV; i++) {
      let x = a[i*3] * 2, y = a[i*3+1] * 2, z = a[i*3+2] * 2; const n = ADJ[i];
      for (let k = 0; k < n.length; k++) { x += a[n[k]*3]; y += a[n[k]*3+1]; z += a[n[k]*3+2]; }
      const l = Math.hypot(x, y, z) || 1; b[i*3] = x / l; b[i*3+1] = y / l; b[i*3+2] = z / l;
    }
    [a, b] = [b, a];
  }
  NSM.array.set(a); NSM.needsUpdate = true;
  // posições suavizadas (tecido solto) + afastamento
  let q = new Float32Array(geo.attributes.position.array), r = new Float32Array(q.length);
  for (let pass = 0; pass < 14; pass++) {
    for (let i = 0; i < NV; i++) {
      let x = q[i*3] * 2, y = q[i*3+1] * 2, z = q[i*3+2] * 2; const n = ADJ[i];
      for (let k = 0; k < n.length; k++) { x += q[n[k]*3]; y += q[n[k]*3+1]; z += q[n[k]*3+2]; }
      const w = 2 + n.length; r[i*3] = x / w; r[i*3+1] = y / w; r[i*3+2] = z / w;
    }
    [q, r] = [r, q];
  }
  const o = geo.attributes.position.array, P_ = PSM.array;
  for (let i = 0; i < NV * 3; i++) P_[i] = q[i];
  // nunca ficar por dentro da pele: empurra para fora ao longo da normal suavizada
  for (let i = 0; i < NV; i++) {
    const nx = a[i*3], ny = a[i*3+1], nz = a[i*3+2];
    const d = (o[i*3] - P_[i*3]) * nx + (o[i*3+1] - P_[i*3+1]) * ny + (o[i*3+2] - P_[i*3+2]) * nz;
    const push = Math.max(0, d) * .6 + .03;
    P_[i*3] += nx * push; P_[i*3+1] += ny * push; P_[i*3+2] += nz * push;
  }
  PSM.needsUpdate = true;
}
/* ================= classificar faces (roupa) ================= */

/* ================= sobrancelhas (fitas sobre o rosto) ================= */
let browL, browR, browPts = [];
function buildBrows() {
  const cand = [];
  for (let i = 0; i < NV; i++) { const x = P0[i*3], y = P0[i*3+1], z = P0[i*3+2]; if (z > 1.0 && y > 7.2 && y < 7.9 && x > -.1 && x < 1.2) cand.push(i); }
  const K = 11; browPts = [];
  for (let k = 0; k < K; k++) {
    const u = k / (K - 1), x = .13 + u * .64, y = 7.455 + .07 * Math.sin(Math.PI * (u * .85 + .1)) - .05 * u * u;
    const near = cand.map(i => [Math.hypot(P0[i*3] - x, P0[i*3+1] - y), i]).sort((a, b) => a[0] - b[0]).slice(0, 4);
    const ws = near.map(n => 1 / (n[0] + .02)), sw = ws.reduce((a, b) => a + b, 0);
    browPts.push({ x, y, idx: near.map(n => n[1]), w: ws.map(v => v / sw), half: .013 * (1 - .5 * u) + .004 });
  }
  const mk = () => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(K * 2 * 3), 3));
    const ix = []; for (let k = 0; k < K - 1; k++) { const a = k * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setIndex(ix);
    const m = new THREE.Mesh(g, browMat); m.frustumCulled = false; return m;
  };
  browMat = new THREE.MeshStandardMaterial({ color: '#4a3423', roughness: .95, side: THREE.DoubleSide, transparent: true, opacity: .86, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  browL = mk(); browR = mk(); model.add(browL, browR);
}
let browMat;
function updateBrows() {
  if (!browL) return;
  for (const [m, sg] of [[browR, 1], [browL, -1]]) {
    const pos = m.geometry.attributes.position.array;
    browPts.forEach((p, k) => {
      let x = 0, y = 0, z = 0;
      p.idx.forEach((i, j) => { x += P[i*3] * p.w[j]; y += P[i*3+1] * p.w[j]; z += P[i*3+2] * p.w[j]; });
      const X = sg * x;      // espelha
      pos.set([X, y + p.half, z + .045], k * 6); pos.set([X, y - p.half, z + .045], k * 6 + 3);
    });
    m.geometry.attributes.position.needsUpdate = true; m.geometry.computeBoundingSphere();
  }
}

/* ================= olhos ================= */
let eyeL, eyeR;
let eyeMat;
function irisTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const sg = g.createRadialGradient(128,128,20,128,128,150);
  sg.addColorStop(0,'#f7f3ee'); sg.addColorStop(.7,'#e9e2da'); sg.addColorStop(1,'#cbb8ac');
  g.fillStyle = sg; g.fillRect(0, 0, 256, 256);
  g.strokeStyle='rgba(190,120,110,.35)'; g.lineWidth=1;
  for(let i=0;i<26;i++){ const a=Math.random()*6.28, r0=74+Math.random()*30;
    g.beginPath(); g.moveTo(128+Math.cos(a)*r0,128+Math.sin(a)*r0);
    g.lineTo(128+Math.cos(a+.12)*(r0+22+Math.random()*30),128+Math.sin(a+.12)*(r0+22)); g.stroke(); }
  const cx = 128, cy = 128;
  const gr = g.createRadialGradient(cx, cy, 8, cx, cy, 62);
  const oc = OLHOS[S.corOlhos] || OLHOS.castanho;
  gr.addColorStop(0, oc[0]); gr.addColorStop(.28, oc[0]); gr.addColorStop(.3, oc[1]);
  gr.addColorStop(.75, oc[2]); gr.addColorStop(.94, oc[3]); gr.addColorStop(1, '#0c0906');
  g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 62, 0, 7); g.fill();
  for(let i=0;i<340;i++){ const a=Math.random()*6.283, r0=20+Math.random()*10, r1=44+Math.random()*17;
    g.strokeStyle=`rgba(${Math.random()<.5?'255,235,200':'10,6,3'},${.10+Math.random()*.22})`; g.lineWidth=.8;
    g.beginPath(); g.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0); g.lineTo(cx+Math.cos(a+.03)*r1,cy+Math.sin(a+.03)*r1); g.stroke(); }
  g.fillStyle='#070504'; g.beginPath(); g.arc(cx,cy,19,0,7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(cx - 19, cy - 23, 7.5, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(cx + 16, cy + 18, 4, 0, 7); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function buildEyes() {
  const geoE = new THREE.SphereGeometry(.138, 36, 26);
  geoE.rotateY(-Math.PI / 2);
  eyeMat = new THREE.MeshPhysicalMaterial({ map: irisTexture(), roughness: .05, clearcoat: 1, clearcoatRoughness: .03, envMap: envTex, envMapIntensity: 1.1 });
  const m = eyeMat;
  eyeL = new THREE.Mesh(geoE, m); eyeR = new THREE.Mesh(geoE, m);
  model.add(eyeL, eyeR);
}
function updateEyes() {
  for (const [m, a] of [[eyeL, NV], [eyeR, NV + 8]]) {
    let x = 0, y = 0, z = 0;
    for (let i = 0; i < 8; i++) { x += P[(a + i) * 3]; y += P[(a + i) * 3 + 1]; z += P[(a + i) * 3 + 2]; }
    m.position.set(x / 8, y / 8, z / 8 + .025);
  }
}

/* ================= roupas ================= */
let clothMeshes = {};

const SKIN_GLSL = `
float h31(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float vnoise(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float skinH(vec3 p, float fade){ return (vnoise(p*95.)*.55 + vnoise(p*210.)*.3 + vnoise(p*470.)*.15) * fade; }
`;
const CLOTH_GLSL = `
varying vec3 vN;
uniform int uKind; uniform float uSleeve; uniform float uCut; uniform int uStyle; uniform float uMargin;
const float YMIN=-8.1676, HH=16.6589;
float torsoEdge(float t){
  const float TT[10]=float[10](.56,.58,.60,.62,.64,.66,.68,.70,.72,.745);
  const float XX[10]=float[10](1.67,1.64,1.49,1.34,1.23,1.20,1.22,1.28,1.38,1.50);
  if(t<=TT[0]) return 9.0;
  for(int i=1;i<10;i++){ if(t<=TT[i]) return mix(XX[i-1],XX[i],(t-TT[i-1])/(TT[i]-TT[i-1])); }
  return 99.0;
}
bool keepCloth(vec3 n, float m){
  float x=abs(n.x), y=n.y, t=(y-YMIN)/HH;
  if(uKind==5){ /* lingerie: sutia / camisola / corset / body */
    float tw=min(torsoEdge(t)+.05,1.92)+m;
    bool strap=x>.54-m && x<.84+m && t>=.71 && t<.80+m/HH;
    if(uStyle==0) return (x<tw && t>.66-m/HH && t<.73+m/HH) || strap;
    if(uStyle==1) return (x<tw && t>.545-m/HH && t<.728+m/HH) || strap;
    if(uStyle==2) return x<tw && t>.542-m/HH && t<.718+m/HH;
    return (x<tw && t>.50-m/HH && t<.742+m/HH) || strap || (y<1.45+m && y>-1.55-m && x<2.05+m);
  }
  if(uKind==6){ /* calcinha de renda */
    float taper=mix(2.08,1.28,smoothstep(1.45,-.35,y));
    return y<1.45+m && y>-.35-m && x<taper+m;
  }
  if(uKind==7) return y<-3.05+m && y>-7.6 && x<2.7; /* meia 7/8 */
  if(uKind==8){ /* robe aberto na frente */
    float tw=min(torsoEdge(t)+.18,2.05)+m;
    bool torso=x<tw && t>.40-m/HH && t<.805+m/HH && (n.z<.3 || x>.92-m);
    float d=distance(vec2(x,y),vec2(2.0,4.5));
    bool arm=t>.48 && x>1.5 && d<3.75-m;
    return torso || arm;
  }
  if(uKind==9){ /* vestido: corpete justo de alcinha (saia = tubo separado) */
    float tw=min(torsoEdge(t)+.07,1.98)+m;
    bool strap=x>.58-m && x<.79+m && t>=.715 && t<.80+m/HH;
    float neck=.756-.042*exp(-pow(x/.72,2.))*step(0.0,n.z)+m/HH;
    bool bodice=x<tw && t>.495-m/HH && t<neck;
    bool skirtTube=y<=1.7+m && y>-5.5-m && x<2.15+m && abs(n.z)<1.75+m;
    float slitW=mix(.0,1.25,smoothstep(-2.1,-4.6,y));
    bool slit=n.z>.25 && n.x>.05-m && n.x<.05+slitW+m && y<-2.1+m;
    return (bodice || skirtTube || strap) && !slit;
  }
  if(uKind==2) return t<.043;
  if(uKind==1) return y<1.45 && x<2.6 && y>uCut;
  if(y<1.45+m) return false;
  float te=torsoEdge(t);
  bool arm = (t<.745) ? (x>te+.12-m) : (x>1.72-m);
  if(!arm){ float lim=mix(.79,.838,smoothstep(.85,1.1,x))-m/HH; return t<lim; }
  if(uSleeve<.5) return false;
  float d=distance(vec2(x,y),vec2(2.0,4.5));
  float dm = (uSleeve<1.5 ? 1.7 : 3.7) - m;
  return t>.5 && d<dm;
}`;
function clothMat(color, rough, kind, sleeve, cut, opts = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: rough, metalness: 0,
    sheen: opts.sheen ?? .3, sheenRoughness: .5, sheenColor: new THREE.Color('#ffd9e8'),
    clearcoat: opts.cetim ? .38 : .02, clearcoatRoughness: .34, envMap: envTex, envMapIntensity: .34,
    transparent: !!opts.opacity, opacity: opts.opacity ?? 1, depthWrite: !opts.opacity, side: opts.opacity ? THREE.DoubleSide : THREE.FrontSide });
  m.polygonOffset = true; m.polygonOffsetFactor = -4; m.polygonOffsetUnits = -4;
  const OFF = { 0: .09, 1: .13, 2: .2, 5: .06, 6: .09, 7: .07, 8: .3, 9: .1 };
  const U = { uKind: { value: kind }, uSleeve: { value: sleeve }, uCut: { value: cut },
    uStyle: { value: opts.style || 0 }, uMargin: { value: 0 }, uPattern: { value: opts.pattern || 0 },
    uOffC: { value: OFF[kind] ?? .1 } };
  m.userData.U = U;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'attribute vec3 aN; varying vec3 vN; uniform float uOffC;\n' + sh.vertexShader
      .replace('#include <begin_vertex>', 'vec3 transformed = position + normal * uOffC; vN = aN;');
    sh.fragmentShader = CLOTH_GLSL + "uniform int uPattern;\n" + sh.fragmentShader
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n if(!keepCloth(vN,0.0)) discard;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 wv=vec2(atan(vN.x,vN.z)*46.0, vN.y*46.0);
          float weave=.94+.06*sin(wv.x*6.2831)*sin(wv.y*6.2831);
          diffuseColor.rgb*=weave; }
        if(uPattern==1){ vec2 q=vec2(atan(vN.x,vN.z)*21.0, vN.y*10.5);
          float cell=sin(q.x*6.2831)*sin(q.y*6.2831);
          float lace=.74+.26*smoothstep(-.4,.9,cell);
          float dot1=smoothstep(.86,.99,sin(q.x*12.566+1.57)*sin(q.y*12.566));
          diffuseColor.rgb*=lace*(1.0-.18*dot1); }
        else if(uPattern==2){ float bon=.76+.24*smoothstep(.72,.96,sin(atan(vN.x,vN.z)*24.0));
          diffuseColor.rgb*=bon; }
        else if(uPattern==3){ float ang=atan(vN.x,vN.z);
          float drape=.86+.14*sin(ang*17.0+vN.y*2.6)*sin(ang*7.0-vN.y*1.4);
          float wrap=.93+.07*sin(vN.y*7.5+ang*3.0);
          diffuseColor.rgb*=drape*wrap; }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        if(uPattern==1) roughnessFactor=clamp(roughnessFactor+.14*sin(atan(vN.x,vN.z)*132.0)*sin(vN.y*66.0),.25,1.);`);
  };
  return m;
}
function fullMesh(mat, smooth) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', geo.attributes.position);
  g.setAttribute('normal', smooth ? NSM : geo.attributes.normal);
  g.setAttribute('aN', geo.attributes.aN);
  g.setIndex(geo.index);
  const m = new THREE.Mesh(g, mat); m.castShadow = false; m.frustumCulled = false; return m;
}
let skirtMesh = null;
function buildSkirt(mat) {
  const SEG = 72, RINGS = 30;
  const g = new THREE.BufferGeometry();
  const nv = (SEG + 1) * (RINGS + 1);
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
  g.setAttribute('aN', new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
  const ix = [];
  for (let j = 0; j < RINGS; j++) for (let k = 0; k < SEG; k++) {
    const a = j * (SEG + 1) + k, b = (j + 1) * (SEG + 1) + k;
    ix.push(a, b, a + 1, b, b + 1, a + 1);
  }
  g.setIndex(ix);
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.castShadow = false;
  m.userData = { SEG, RINGS };
  return m;
}
function updateSkirt() {
  if (!skirtMesh) return;
  const { SEG, RINGS } = skirtMesh.userData;
  const pos = skirtMesh.geometry.attributes.position.array;
  const aN = skirtMesh.geometry.attributes.aN.array;
  const hipK = 1 + .16 * S.quadril, waistK = 1 + .13 * S.cintura;
  for (let j = 0; j <= RINGS; j++) {
    const v = j / RINGS, y = 1.72 + (-5.38 - 1.72) * v;
    const prof = [[0, 1.30, .98], [.14, 1.86, 1.28], [.34, 1.94, 1.30], [.62, 1.80, 1.18], [1, 1.66, 1.08]];
    let rx = 1.7, rz = 1.1;
    for (let i = 1; i < prof.length; i++) if (v <= prof[i][0]) {
      const f = (v - prof[i-1][0]) / (prof[i][0] - prof[i-1][0]);
      rx = prof[i-1][1] + (prof[i][1] - prof[i-1][1]) * f;
      rz = prof[i-1][2] + (prof[i][2] - prof[i-1][2]) * f; break;
    }
    rx *= (v < .2 ? waistK : hipK); rz *= (v < .2 ? waistK : hipK);
    const cx = S.pose * .16 * Math.sin(v * 2.2), cz = .06 - .1 * v;
    for (let k = 0; k <= SEG; k++) {
      const th = k / SEG * Math.PI * 2;
      const fold = 1 + .028 * Math.sin(th * 9 + v * 5) + .018 * Math.sin(th * 17 - v * 8);
      const q = (j * (SEG + 1) + k) * 3;
      pos[q] = cx + rx * fold * Math.sin(th);
      pos[q + 1] = y + .02 * Math.sin(th * 5) * v * v;
      pos[q + 2] = cz + rz * fold * Math.cos(th);
      aN[q] = pos[q]; aN[q + 1] = pos[q + 1]; aN[q + 2] = pos[q + 2];
    }
  }
  skirtMesh.geometry.attributes.position.needsUpdate = true;
  skirtMesh.geometry.attributes.aN.needsUpdate = true;
  skirtMesh.geometry.computeVertexNormals();
  skirtMesh.geometry.computeBoundingSphere();
}
function buildClothes() {
  skirtMesh = null;
  for (const k in clothMeshes) if (clothMeshes[k]) model.remove(clothMeshes[k]);   // não dar dispose: compartilham buffers com a pele
  clothMeshes = {};
  const sleeve = S.blusa === 'camiseta' ? 1 : S.blusa === 'longa' ? 2 : 0;
  const cut = S.calca === 'short' ? -2.67 : S.calca === 'tres' ? -5.33 : -7.45;
  const LING = { sutia: [0, 1], camisola: [1, 0], corset: [2, 2], body: [3, 1] };
  if (S.blusa === 'vestido') {
    clothMeshes.top = fullMesh(clothMat(CLOTH[S.corBlusa], .52, 9, 0, 0, { pattern: 3, sheen: .55 }), true);
    clothMeshes.top.geometry.setAttribute('position', PSM);
    skirtMesh = buildSkirt(clothMeshes.top.material);
    clothMeshes.skirt = skirtMesh; updateSkirt();
    skinU.uKind.value = 9; skinU.uMargin.value = .03;
  } else if (LING[S.blusa]) {
    const [style, pattern] = LING[S.blusa];
    clothMeshes.top = fullMesh(clothMat(CLOTH[S.corBlusa], .38, 5, 0, 0,
      { style, pattern, cetim: S.blusa === 'camisola', sheen: .8 }), true);
    skinU.uKind.value = 5; skinU.uStyle.value = style; skinU.uMargin.value = .02;
  } else {
    clothMeshes.top = fullMesh(clothMat(CLOTH[S.corBlusa], .92, 0, sleeve, 0, { sheen: .18 }), true);
    skinU.uKind.value = 0; skinU.uMargin.value = .16;
  }
  if (!LING[S.blusa]) clothMeshes.top.geometry.setAttribute('position', PSM);
  skinU.uSleeve.value = sleeve;
  clothMeshes.bot = S.blusa === 'vestido' ? null : S.calca === 'lingerie'
    ? fullMesh(clothMat(CLOTH[S.corCalca], .4, 6, 0, 0, { pattern: 1, sheen: .8 }), false)
    : fullMesh(clothMat(CLOTH[S.corCalca], .82, 1, 0, cut, { sheen: .22 }), false);
  clothMeshes.shoe = fullMesh(clothMat(CLOTH[S.corTenis], .68, 2, 0, 0, { sheen: .15 }), true);
  if (S.meia === 'sim')
    clothMeshes.meia = fullMesh(clothMat('#17171d', .35, 7, 0, 0, { opacity: .66, pattern: 1, sheen: .9 }), false);
  if (S.robe === 'sim') {
    clothMeshes.robe = fullMesh(clothMat(CLOTH[S.corRobe], .34, 8, 0, 0, { cetim: true, sheen: .9 }), true);
    clothMeshes.robe.geometry.setAttribute('position', PSM);
  }
  for (const k in clothMeshes) if (clothMeshes[k]) model.add(clothMeshes[k]);
}
function recolor() {
  if (!clothMeshes.top) return;
  clothMeshes.top.material.color.set(CLOTH[S.corBlusa]);
  if (clothMeshes.bot) clothMeshes.bot.material.color.set(CLOTH[S.corCalca]);
  clothMeshes.shoe.material.color.set(CLOTH[S.corTenis]);
  if (clothMeshes.robe) clothMeshes.robe.material.color.set(CLOTH[S.corRobe]);
}

/* ================= cabelo ================= */
const HSTYLES = {
  careca:   {},
  pixie:    { cap: .05, hl: [.55, .15, .15] },
  chanel:   { cap: .07, hl: [.7, .15, -.5], curt: [70, 290, -1.25, .22] },
  medio:    { cap: .07, hl: [.7, .0, -.7], curt: [80, 280, -2.3, .26] },
  longo:    { cap: .07, hl: [.55, -.25, -.8], curt: [52, 308, -4.55, .30] },
  cacheado: { cap: .16, hl: [.8, .1, -.4], curt: [65, 295, -2.2, .55] },
  rabo:     { cap: .06, hl: [.7, .1, -.3], pony: true },
  coque:    { cap: .06, hl: [.7, .1, -.3], bun: true }
};
let hairGroup = null, hairMat, hairCapMesh, hairCurt, hairPony, hairBun, hairCapIdx = [];
function strandTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d'); g.fillStyle = '#b8b0a4'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 256, w = .4 + Math.random() * .9, l = 90 + Math.random() * 166, y = Math.random() * 256;
    const v = 78 + Math.random() * 177, warm = Math.random() * 22;
    g.fillStyle = `rgba(${Math.min(255,v+warm)},${v},${Math.max(0,v-warm*.7)},${.28 + Math.random() * .42})`;
    g.fillRect(x, y, w, l); g.fillRect(x, y - 256, w, l);
  }
  for (let i = 0; i < 170; i++) { const x = Math.random() * 256;
    g.fillStyle = `rgba(255,240,205,${.10 + Math.random() * .20})`; g.fillRect(x, 0, .6, 256); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
function hairlineH(th, hl) {            // th: 0 = frente, PI = trás
  const c = Math.cos(th), f = hl[0], sd = hl[1], bk = hl[2];
  return c >= 0 ? sd + (f - sd) * Math.pow(c, 1.2) : sd + (bk - sd) * Math.pow(-c, .8);
}
let HF = null;                          // referência da cabeça (malha neutra)
function headFrame(p) {
  const eyeY = (p[(NV) * 3 + 1] + p[(NV + 8) * 3 + 1]) / 2;
  let top = -1e9, zmin = 1e9, zmax = -1e9;
  for (let i = 0; i < NV; i++) {
    const y = p[i*3+1]; if (y > top) top = y;
    if (y > eyeY - .3 && y < eyeY + .5 && Math.abs(p[i*3]) < 1.4) { const z = p[i*3+2]; if (z < zmin) zmin = z; if (z > zmax) zmax = z; }
  }
  return { eyeY, top, zc: (zmin + zmax) / 2 - .05 };
}
function buildHair() {
  if (hairGroup) { model.remove(hairGroup); hairGroup.traverse(o => o.geometry && o.userData.own && o.geometry.dispose()); }
  hairGroup = new THREE.Group(); model.add(hairGroup);
  builtStyle = S.cabelo;
  const st = HSTYLES[S.cabelo] || {};
  if (!hairMat) {
    const tx = strandTexture();
    hairMat = new THREE.MeshPhysicalMaterial({ color: HAIRS[S.corCabelo], roughness: .57, metalness: 0, map: tx, bumpMap: tx, bumpScale: .7, side: THREE.DoubleSide, sheen: .38, sheenRoughness: .42, sheenColor: new THREE.Color('#e8c88a'), envMap: envTex, envMapIntensity: .22 });
  }
  hairMat.color.set(HAIRS[S.corCabelo]); updateHairColor();
  HF = headFrame(P0);
  hairCapMesh = hairCurt = hairPony = hairBun = null;
  if (st.cap !== undefined) {
    const idx = [];
    for (let f = 0; f < tris.length; f += 3) {
      if (P0[tris[f]*3+1] > HF.eyeY - 1.7 || P0[tris[f+1]*3+1] > HF.eyeY - 1.7 || P0[tris[f+2]*3+1] > HF.eyeY - 1.7)
        idx.push(tris[f], tris[f+1], tris[f+2]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', geo.attributes.position); g.setAttribute('normal', geo.attributes.normal);
    g.setAttribute('aN', geo.attributes.aN);
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
    const m = hairMat.clone(); m.map = null; m.bumpMap = null; m.roughness = .6;
    m.userData.U = { uOff: { value: st.cap }, uEye: { value: HF.eyeY }, uZc: { value: HF.zc }, uHl: { value: new THREE.Vector3(...st.hl) } };
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, m.userData.U);
      sh.vertexShader = 'attribute vec3 aN; varying vec3 vN; uniform float uOff;\n' + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * uOff; vN = aN;');
      sh.fragmentShader = `varying vec3 vN; uniform float uEye; uniform float uZc; uniform vec3 uHl;
      float strandN(vec2 q){ return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453); }
      bool keepHair(vec3 n){
        float th = atan(n.x, n.z-uZc); float c = cos(th);
        float h = c>=0.0 ? uHl.y+(uHl.x-uHl.y)*pow(c,1.2) : uHl.y+(uHl.z-uHl.y)*pow(-c,.8);
        return n.y > uEye + h && n.y > uEye-1.6;
      }\n` + sh.fragmentShader
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n if(!keepHair(vN)) discard;')
        .replace('#include <color_fragment>', `#include <color_fragment>
          { float rootK = smoothstep(uEye-.4, uEye+1.15, vN.y);
            float streak = .68+.44*strandN(vec2(floor(atan(vN.x,vN.z-uZc)*90.0),3.0));
            diffuseColor.rgb *= mix(.94,.52,rootK)*streak; }`);
    };
    hairCapMesh = new THREE.Mesh(g, m); hairCapMesh.castShadow = true; hairCapMesh.frustumCulled = false;
    hairGroup.add(hairCapMesh);
  }
  if (st.curt) {
    const NS = st.curt[3] > .4 ? 190 : 200, M = 26;
    const g = new THREE.BufferGeometry();
    const nv = NS * (M + 1) * 2;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(nv * 3), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(nv * 2), 2));
    const ix = [], uv = g.attributes.uv.array, col = g.attributes.color.array;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const strands = [];
    for (let n = 0; n < NS; n++) {
      const t = (n + rnd() * .8) / NS, br = .72 + rnd() * .5;
      strands.push({ t, Lf: .72 + rnd() * .28, off: rnd() * .20, ph: rnd() * 6.28, br, wid: 3.7 + rnd() * 2.2, hi: rnd() });
      for (let j = 0; j <= M; j++) for (let sd = 0; sd < 2; sd++) {
        const k = (n * (M + 1) + j) * 2 + sd;
        uv[k * 2] = sd + n * .37; uv[k * 2 + 1] = j / M * 1.3 + n * .11;
        const v = j / M, grad = .58 + .50 * Math.pow(v, 1.15);
        const shade = Math.min(1.16, br * grad);
        const warm = strands[n].hi > .72 ? 1 : 0;
        col[k * 3] = shade * (warm ? 1.10 : 1.0);
        col[k * 3 + 1] = shade * (warm ? .99 : .97);
        col[k * 3 + 2] = shade * (warm ? .80 : .92);
      }
      for (let j = 0; j < M; j++) { const a0 = (n * (M + 1) + j) * 2; ix.push(a0, a0 + 1, a0 + 2, a0 + 1, a0 + 3, a0 + 2); }
    }
    g.setIndex(ix);
    const sm = hairMat.clone(); sm.vertexColors = true;
    hairCurt = new THREE.Mesh(g, sm); hairCurt.castShadow = true; hairCurt.frustumCulled = false;
    hairCurt.userData = { NS, M, strands, own: true };
    hairGroup.add(hairCurt);
  }
  if (st.pony) {
    const R = 10, L = 26, g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((L + 1) * (R + 1) * 3), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((L + 1) * (R + 1) * 2), 2));
    const ix = [];
    for (let j = 0; j < L; j++) for (let k = 0; k < R; k++) { const a = j * (R + 1) + k, b = (j + 1) * (R + 1) + k; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    g.setIndex(ix);
    const uv = g.attributes.uv.array;
    for (let j = 0; j <= L; j++) for (let k = 0; k <= R; k++) { const q = (j * (R + 1) + k) * 2; uv[q] = k / R * 2; uv[q + 1] = j / L * 1.2; }
    hairPony = new THREE.Mesh(g, hairMat); hairPony.castShadow = true; hairPony.frustumCulled = false; hairPony.userData = { R, L, own: true };
    hairGroup.add(hairPony);
  }
  if (st.bun) {
    hairBun = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), hairMat); hairBun.castShadow = true; hairBun.scale.set(.62, .5, .62); hairBun.userData.own = true;
    hairGroup.add(hairBun);
  }
  updateHair();
}
// raio máximo do corpo (cabeça/tronco, sem braços) por ângulo e altura
function radiusMap(frame, yTop, yBot, th0, th1, NT_, NM) {
  const R = new Float32Array((NT_ + 1) * (NM + 1)).fill(0);
  for (let v = 0; v < NV; v++) {
    const x = P[v*3], y = P[v*3+1], z = P[v*3+2];
    if (y > yTop + .05 || y < yBot - .05) continue;
    const ay = Math.abs(x); if (y < frame.eyeY - 1.6 && ay > 2.15) continue;   // fora braços/ombro lateral
    const th = Math.atan2(x, z - frame.zc), thd = th < 0 ? th + 2 * Math.PI : th;
    if (thd < th0 - .1 || thd > th1 + .1) continue;
    const r = Math.hypot(x, z - frame.zc);
    const i = Math.round((thd - th0) / (th1 - th0) * NT_), j = Math.round((yTop - y) / (yTop - yBot) * NM);
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
      const ii = i + di, jj = j + dj; if (ii < 0 || ii > NT_ || jj < 0 || jj > NM) continue;
      const k = ii * (NM + 1) + jj; if (r > R[k]) R[k] = r;
    }
  }
  // preenche vazios e suaviza
  for (let i = 0; i <= NT_; i++) for (let j = 0; j <= NM; j++) {
    const k = i * (NM + 1) + j;
    if (R[k] === 0) R[k] = j > 0 ? R[k - 1] : 1.0;
  }
  for (let pass = 0; pass < 3; pass++) for (let i = 1; i < NT_; i++) for (let j = 0; j <= NM; j++) {
    const k = i * (NM + 1) + j; R[k] = (R[k - (NM + 1)] + R[k] * 2 + R[k + (NM + 1)]) / 4;
  }
  return R;
}
let builtStyle = null;
function updateHair() {
  const st = HSTYLES[builtStyle]; if (!st || !hairGroup) return;
  const F = headFrame(P);
  if (hairCurt) {
    const [a0, a1, dy, padF] = st.curt, th0 = a0 * Math.PI / 180, th1 = a1 * Math.PI / 180;
    const { NS, M, strands } = hairCurt.userData, NT_ = 56, NM = 40;
    const yTop = F.eyeY + .5, yEndBase = F.eyeY + dy, yLow = yEndBase - .45;
    const R = radiusMap(F, yTop, yLow, th0, th1, NT_, NM);
    const rAt = (th, y) => {
      const i = Math.max(0, Math.min(NT_, Math.round((th - th0) / (th1 - th0) * NT_)));
      const j = Math.max(0, Math.min(NM, Math.round((yTop - y) / (yTop - yLow) * NM)));
      return R[i * (NM + 1) + j];
    };
    const pos = hairCurt.geometry.attributes.position.array, curly = padF > .4;
    for (let n = 0; n < NS; n++) {
      const S_ = strands[n], th = th0 + (th1 - th0) * S_.t, edge = Math.sin(Math.PI * S_.t), w = 1 - Math.pow(edge, .45);
      const yEnd0 = (yEndBase + .1 * Math.sin(th * 7)) * (1 - w) + (F.eyeY - 1.35) * w;
      const yStart = F.eyeY + .35, yEnd = yStart + (yEnd0 - yStart) * S_.Lf;
      const dth = (th1 - th0) / NS * S_.wid;
      for (let j = 0; j <= M; j++) {
        const v = j / M, y = yStart + (yEnd - yStart) * v;
        const wob = curly ? .05 * Math.sin(v * 16 + S_.ph) : (.012 + .045 * v) * Math.sin(v * 6.8 + S_.ph);
        const thc = th + wob * (curly ? 1.4 : 1) / 1.2;
        const rr = Math.min(rAt(thc, y), 1.7 + .35 * padF);
        const pad = .08 + padF * (.3 + .7 * Math.sin(Math.PI * Math.min(1, v * 1.6))) * (.4 + .6 * edge) + S_.off * (.5 + v);
        const r = rr + pad + .08 * v + (curly ? .08 * Math.sin(v * 17 + S_.ph * 2) : 0);
        const tp = 1 - .6 * Math.pow(v, 2.2);
        for (let sd = 0; sd < 2; sd++) {
          const ang = thc + (sd ? .5 : -.5) * dth * tp, k = ((n * (M + 1) + j) * 2 + sd) * 3;
          pos[k] = r * Math.sin(ang); pos[k + 1] = y; pos[k + 2] = F.zc + r * Math.cos(ang);
        }
      }
    }
    hairCurt.geometry.attributes.position.needsUpdate = true;
    hairCurt.geometry.computeVertexNormals();
    hairCurt.geometry.computeBoundingSphere();
  }
  if (hairPony) {
    const { R, L } = hairPony.userData, pos = hairPony.geometry.attributes.position.array;
    const p0 = new THREE.Vector3(0, F.eyeY + .75, F.zc - 1.12);
    const curve = new THREE.CatmullRomCurve3([p0, p0.clone().add(new THREE.Vector3(0, -.25, -.55)), p0.clone().add(new THREE.Vector3(0, -1.6, -.85)),
      p0.clone().add(new THREE.Vector3(0, -3.2, -.65)), p0.clone().add(new THREE.Vector3(0, -4.2, -.7))]);
    for (let j = 0; j <= L; j++) {
      const v = j / L, c = curve.getPoint(v), rad = (.2 + .26 * Math.sin(Math.PI * Math.min(1, v * 1.15 + .12))) * (1 - .55 * v) + .03;
      for (let k = 0; k <= R; k++) {
        const a = k / R * 2 * Math.PI, q = (j * (R + 1) + k) * 3;
        pos[q] = c.x + rad * Math.cos(a) * 1.15; pos[q + 1] = c.y; pos[q + 2] = c.z + rad * Math.sin(a);
      }
    }
    hairPony.geometry.attributes.position.needsUpdate = true; hairPony.geometry.computeVertexNormals(); hairPony.geometry.computeBoundingSphere();
  }
  if (hairBun) hairBun.position.set(0, F.eyeY + 1.15, F.zc - .55);
}
updateHairColor = () => { if (hairMat) hairMat.color.set(HAIRS[S.corCabelo]); if (hairCurt) hairCurt.material.color.set(HAIRS[S.corCabelo]); if (hairCapMesh) hairCapMesh.material.color.set(HAIRS[S.corCabelo]); if (browMat) browMat.color.set(new THREE.Color(HAIRS[S.corCabelo]).lerp(new THREE.Color('#3d2817'), .62)); };

/* ================= câmera e controles ================= */
let camYaw = .35, camPitch = .05, camDist = 5, targetY = .9, auto = true;
let fitMode = true;
function fitCamera() { camDist = 5.2; targetY = .86; fitMode = true; }
function placeCamera() {
  const ty = fitMode ? bodyH * .5 : targetY;
  const D = fitMode ? camDist / 5.2 * (bodyH * 1.32 / 2) / Math.tan(15 * Math.PI / 180) * visFactor : camDist;
  camera.position.set(Math.sin(camYaw) * Math.cos(camPitch) * D, ty + Math.sin(camPitch) * D,
    Math.cos(camYaw) * Math.cos(camPitch) * D);
  camera.lookAt(0, ty, 0);
}
let visFactor = 1;
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const sh = document.getElementById('sheet');
  let ox = 0, oy = 0; visFactor = 1;
  if (sh && sh.offsetWidth) {
    const r = sh.getBoundingClientRect();
    if (r.width > w * .9) { oy = Math.max(0, h - r.top) / 2; visFactor = h / Math.max(200, r.top); }
    else { ox = Math.max(0, w - r.left) / 2; }
  }
  const key = w + 'x' + h + ':' + ox + ':' + oy;
  if (canvas.dataset.k !== key) {
    canvas.dataset.k = key;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.setViewOffset(w, h, ox, oy, w, h); camera.updateProjectionMatrix();
  }
}
const pts = new Map();
canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); auto = false; });
canvas.addEventListener('pointerup', e => pts.delete(e.pointerId));
canvas.addEventListener('pointercancel', e => pts.delete(e.pointerId));
let lastPinch = 0;
canvas.addEventListener('pointermove', e => {
  if (!pts.has(e.pointerId)) return;
  const old = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
  if (pts.size === 1) {
    camYaw -= (e.clientX - old[0]) * .008;
    camPitch = cl(camPitch + (e.clientY - old[1]) * .004, -.5, .6);
  } else if (pts.size === 2) {
    const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (lastPinch) camDist = cl(camDist * lastPinch / d, 1.2, 8); lastPinch = d;
  }
});
canvas.addEventListener('pointerup', () => { lastPinch = 0; });
canvas.addEventListener('wheel', e => { e.preventDefault(); camDist = cl(camDist * (1 + e.deltaY * .001), 1.4, 8); }, { passive: false });

let fpsT = performance.now(), fpsN = 0;
function loop() {
  resize();
  if (++fpsN >= 90) { const now = performance.now(), fps = fpsN * 1000 / (now - fpsT);
    fpsT = now; fpsN = 0;
    if (fps < 34 && PR > 1) { PR = Math.max(1, PR - .5); renderer.setPixelRatio(PR); canvas.dataset.k = ''; }
    else if (fps > 57 && PR < Math.min(devicePixelRatio, 2.5)) { PR = Math.min(Math.min(devicePixelRatio, 2.5), PR + .5); renderer.setPixelRatio(PR); canvas.dataset.k = ''; } }
  if (auto) camYaw += .004;
  placeCamera();
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

/* ================= API p/ UI ================= */
window.APP = {
  S, DEFAULT, SKINS, HAIRS, CLOTH, BATONS,
  set(k, v, rebuild) { S[k] = v;
    if (rebuild === 'cloth') buildClothes();
    else if (rebuild === 'hair') buildHair();
    else if (rebuild === 'color') { recolor(); updateHairColor && updateHairColor(); }
    else if (rebuild === 'face') { paintFace(); }
    else if (rebuild === 'eyes') { if (eyeMat) { eyeMat.map = irisTexture(); eyeMat.needsUpdate = true; } }
    else morph(); },
  get state() { return S; },
  load(o) { Object.assign(S, DEFAULT, o); buildClothes(); buildHair(); paintFace(); if (eyeMat) { eyeMat.map = irisTexture(); eyeMat.needsUpdate = true; } morph(); },
  setView(yaw, pitch, dist, ty, fit) { auto = false; camYaw = yaw; camPitch = pitch; camDist = dist; targetY = ty; fitMode = fit === undefined ? dist > 3 : fit; },
  setAuto(v) { auto = v; },
  ready: false
};
load().then(() => { window.APP.ready = true; document.getElementById('load')?.remove(); loop(); window.dispatchEvent(new Event('appready')); });
