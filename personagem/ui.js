const A = window.APP;
const $ = (s, r = document) => r.querySelector(s);
function whenReady(fn) { if (window.APP && window.APP.ready) fn(); else window.addEventListener('appready', fn, { once: true }); }
const S = () => A.state;

const SL = {
  corpo: [
    ['idade', 'Idade', 25, 70, 1, v => v + ' anos'],
    ['altura', 'Altura', 0, 1, .01, v => v < .4 ? 'baixa' : v > .65 ? 'alta' : 'média'],
    ['peso', 'Corpo (peso)', 0, 1, .01, v => v < .35 ? 'magra' : v > .65 ? 'cheinha' : 'média'],
    ['musculo', 'Músculos', 0, 1, .01, v => v < .35 ? 'suave' : v > .65 ? 'definida' : 'média']
  ]
};
const HAIR_NAMES = [['careca', 'Raspado'], ['pixie', 'Curtinho'], ['chanel', 'Chanel'], ['medio', 'Médio'], ['longo', 'Longo'], ['cacheado', 'Volumoso'], ['rabo', 'Rabo de cavalo'], ['coque', 'Coque']];
const TOPS = [['vestido', 'Vestido'], ['regata', 'Regata'], ['camiseta', 'Camiseta'], ['longa', 'Manga longa'], ['sutia', 'Sutiã de renda'], ['camisola', 'Camisola de cetim'], ['corset', 'Corset'], ['body', 'Body de renda']];
const BOTS = [['legging', 'Legging'], ['tres', 'Legging 3/4'], ['short', 'Short'], ['lingerie', 'Calcinha de renda']];
const SIMNAO = [['sim', 'Sim'], ['nao', 'Não']];
const OLHOS_N = [['azulverde', 'Azul-esverdeados'], ['castanho', 'Castanhos'], ['verde', 'Verdes'], ['azul', 'Azuis'], ['mel', 'Mel']];

function slider(k, lab, mn, mx, st, fmt) {
  const d = document.createElement('div'); d.className = 'row';
  d.innerHTML = `<label for="s-${k}">${lab}<b id="v-${k}"></b></label><input type="range" id="s-${k}" min="${mn}" max="${mx}" step="${st}">`;
  const i = $('input', d), b = $('b', d);
  const show = () => { i.value = S()[k]; b.textContent = fmt ? fmt(+S()[k]) : (+S()[k]).toFixed(2); };
  i.addEventListener('input', () => { A.set(k, +i.value); show(); });
  d._sync = show; return d;
}
function swatches(k, list, kind) {
  const d = document.createElement('div'); d.className = 'sw';
  list.forEach((c, n) => { const b = document.createElement('button'); b.style.background = c; b.setAttribute('aria-label', 'cor ' + (n + 1));
    b.addEventListener('click', () => { A.set(k, n, kind); sync(); }); d.appendChild(b); });
  d._sync = () => [...d.children].forEach((b, n) => b.classList.toggle('on', S()[k] === n)); return d;
}
function chips(k, items, kind) {
  const d = document.createElement('div'); d.className = 'chips';
  items.forEach(([v, t]) => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = t;
    b.addEventListener('click', () => { A.set(k, v, kind); sync(); }); b.dataset.v = v; d.appendChild(b); });
  d._sync = () => [...d.children].forEach(b => b.classList.toggle('on', S()[k] === b.dataset.v)); return d;
}
const syncs = [];
function add(pane, el, title) { if (title) { const h = document.createElement('h4'); h.textContent = title; pane.appendChild(h); } pane.appendChild(el); if (el._sync) syncs.push(el._sync); return el; }
function sync() { syncs.forEach(f => f()); }

function build() {
  const pc = $('#p-corpo'), ph = $('#p-cabelo'), pr = $('#p-roupa'), pm = $('#p-mais');
  SL.corpo.forEach(a => add(pc, slider(...a)));
  add(pc, document.createElement('div'), 'Mistura de traços do rosto');
  add(pc, slider('africa', 'África', 0, 1, .01, v => Math.round(v * 100) + '%'));
  add(pc, slider('asia', 'Ásia', 0, 1, .01, v => Math.round(v * 100) + '%'));
  add(pc, slider('europa', 'Europa', 0, 1, .01, v => Math.round(v * 100) + '%'));
  add(pc, swatches('pele', A.SKINS), 'Tom de pele');
  add(pc, document.createElement('div'), 'Edição ponto a ponto');
  const pct = v => (v > 0 ? '+' : '') + Math.round(v * 100) + '%';
  add(pc, slider('cintura', 'Cintura', -1, 1, .01, pct));
  add(pc, slider('quadril', 'Quadril', -1, 1, .01, pct));
  add(pc, slider('busto', 'Busto', -1, 1, .01, pct));
  add(pc, slider('ombros', 'Ombros', -1, 1, .01, pct));
  add(pc, slider('coxas', 'Coxas', -1, 1, .01, pct));
  add(pc, slider('pose', 'Pose sensual', 0, 1, .01, v => v < .25 ? 'neutra' : v > .7 ? 'sensual' : 'leve'));

  add(ph, chips('cabelo', HAIR_NAMES, 'hair'), 'Estilo');
  add(ph, swatches('corCabelo', A.HAIRS, 'color'), 'Cor do cabelo');
  add(ph, chips('corOlhos', OLHOS_N, 'eyes'), 'Cor dos olhos');
  add(ph, swatches('batom', A.BATONS, 'face'), 'Batom');

  const looks = document.createElement('div'); looks.className = 'chips';
  [['vestido', '🌿 Vestido oliva'], ['academia', '🏋️ Academia'], ['cetim', '🖤 Cetim preto'], ['renda', '❤️ Renda vermelha'],
   ['camisola', '🤍 Camisola'], ['corset', '🖤 Corset + meia'], ['robe', '🌙 Robe + lingerie']].forEach(([v, t]) => {
    const b = document.createElement('button'); b.className = 'chip'; b.textContent = t;
    b.addEventListener('click', () => preset(v)); looks.appendChild(b);
  });
  add(pr, looks, 'Looks prontos');
  add(pr, chips('blusa', TOPS, 'cloth'), 'Parte de cima');
  add(pr, swatches('corBlusa', A.CLOTH, 'color'), 'Cor da blusa');
  add(pr, chips('calca', BOTS, 'cloth'), 'Parte de baixo');
  add(pr, swatches('corCalca', A.CLOTH, 'color'), 'Cor da legging / short');
  add(pr, swatches('corTenis', A.CLOTH, 'color'), 'Cor do tênis / salto');
  add(pr, chips('meia', SIMNAO, 'cloth'), 'Meia 7/8');
  add(pr, chips('robe', SIMNAO, 'cloth'), 'Robe de cetim');
  add(pr, swatches('corRobe', A.CLOTH, 'color'), 'Cor do robe');

  const row = document.createElement('div'); row.className = 'btns';
  row.innerHTML = '<button class="btn" id="rnd">🎲 Aleatória</button><button class="btn alt" id="rst">Restaurar</button>';
  add(pm, row, 'Ações');
  const ai = document.createElement('div');
  ai.innerHTML = '<p class="note" style="margin-top:0">1) Copie as instruções e cole em qualquer IA com a sua descrição. 2) Cole a resposta aqui e toque em Aplicar. Também aceito uma descrição em português.</p><div class="btns"><button class="btn alt" id="ia-cp">📋 Copiar instruções para a IA</button></div><textarea id="ia-prompt" readonly hidden rows="6"></textarea><textarea id="ia-in" rows="4" placeholder="Cole aqui a resposta da IA (JSON) ou descreva: ex. mulher de 32 anos, morena, cabelo longo ruivo, legging roxa e regata branca"></textarea><div class="btns"><button class="btn" id="ia-ap">Aplicar</button></div><p class="note" id="ia-msg"></p>';
  add(document.querySelector('#p-ia'), ai, 'Novo prompt: crie ou mude a personagem com qualquer IA');
  const sv = document.createElement('div');
  sv.innerHTML = '<input type="text" id="nome" placeholder="Nome da personagem" maxlength="30"><div class="btns"><button class="btn" id="sav">💾 Salvar neste aparelho</button></div><div id="lista"></div>';
  add(pm, sv, 'Minhas criações');
  const n = document.createElement('p'); n.className = 'note';
  n.textContent = 'Personagens originais e adultas (a partir de 25 anos). As criações ficam salvas só neste navegador. Malha e ajustes de corpo: projeto MakeHuman (licença CC0).';
  pm.appendChild(n);
  $('#rnd').onclick = randomize; $('#rst').onclick = () => { A.load({}); sync(); };
  $('#sav').onclick = saveCur; $('#ia-cp').onclick = copyPrompt; $('#ia-ap').onclick = applyIA; renderList();
  sync();
}
const LOOKS = {
  vestido: { blusa: 'vestido', corBlusa: 8, corTenis: 9, meia: 'nao', robe: 'nao', pose: .42 },
  academia: { blusa: 'regata', calca: 'legging', corBlusa: 5, corCalca: 0, corTenis: 6, meia: 'nao', robe: 'nao', pose: 0 },
  cetim: { blusa: 'sutia', calca: 'lingerie', corBlusa: 0, corCalca: 0, corTenis: 0, meia: 'sim', robe: 'nao', pose: .65 },
  renda: { blusa: 'sutia', calca: 'lingerie', corBlusa: 7, corCalca: 7, corTenis: 0, meia: 'sim', robe: 'nao', pose: .8 },
  camisola: { blusa: 'camisola', calca: 'lingerie', corBlusa: 6, corCalca: 6, corTenis: 2, meia: 'nao', robe: 'nao', pose: .55 },
  corset: { blusa: 'corset', calca: 'lingerie', corBlusa: 0, corCalca: 0, corTenis: 0, meia: 'sim', robe: 'nao', pose: .85 },
  robe: { blusa: 'sutia', calca: 'lingerie', corBlusa: 0, corCalca: 0, corTenis: 0, meia: 'sim', robe: 'sim', corRobe: 7, pose: .7 }
};
function preset(v) { A.load(Object.assign({}, S(), LOOKS[v])); sync(); }
const rnd = (a, b) => a + Math.random() * (b - a), pick = n => Math.floor(Math.random() * n);
function randomize() {
  const o = { idade: Math.round(rnd(25, 55)), altura: rnd(.2, .9), peso: rnd(.25, .7), musculo: rnd(.3, .85),
    africa: Math.random(), asia: Math.random(), europa: Math.random(), pele: pick(8),
    cabelo: HAIR_NAMES[1 + pick(HAIR_NAMES.length - 1)][0], corCabelo: pick(A.HAIRS.length),
    blusa: TOPS[pick(4)][0], calca: BOTS[pick(3)][0], corBlusa: pick(10), corCalca: pick(8), corTenis: pick(10) };
  A.load(o); sync();
}

/* ================= entrada de prompts / IA ================= */
const NUM = { idade: [25, 70, 1], altura: [0, 1], peso: [0, 1], musculo: [0, 1], africa: [0, 1], asia: [0, 1], europa: [0, 1], cintura: [-1, 1], quadril: [-1, 1], busto: [-1, 1], ombros: [-1, 1], coxas: [-1, 1], pose: [0, 1] };
const IDX = { pele: 7, corCabelo: 9, corBlusa: 9, corCalca: 9, corTenis: 9, corRobe: 9, batom: 5 };
const ENUM = { cabelo: HAIR_NAMES.map(x => x[0]), blusa: TOPS.map(x => x[0]), calca: BOTS.map(x => x[0]), meia: ['sim', 'nao'], robe: ['sim', 'nao'], corOlhos: OLHOS_N.map(x => x[0]) };
const IA_PROMPT = `Você vai configurar um criador de personagem 3D (apenas personagens ADULTAS, a partir de 25 anos; roupa de academia ou lingerie elegante).
Responda SOMENTE com um objeto JSON, sem explicações e sem crases, usando estes campos:
{
 "nome": "texto curto",
 "idade": número de 25 a 70,
 "altura": 0 a 1 (0 baixa, 1 alta),
 "peso": 0 a 1 (0 magra, 1 cheinha),
 "musculo": 0 a 1 (0 suave, 1 definida),
 "africa": 0 a 1, "asia": 0 a 1, "europa": 0 a 1 (mistura de traços do rosto),
 "pele": inteiro de 0 a 7 (0 muito clara ... 7 muito escura),
 "cabelo": "careca" | "pixie" | "chanel" | "medio" | "longo" | "cacheado" | "rabo" | "coque",
 "corCabelo": inteiro 0 a 9 (0 preto, 1 castanho escuro, 2 castanho, 3 castanho claro, 4 loiro dourado, 5 loiro claro, 6 ruivo, 7 grisalho, 8 roxo, 9 azul-petróleo),
 "cintura": -1 a 1, "quadril": -1 a 1, "busto": -1 a 1, "ombros": -1 a 1, "coxas": -1 a 1 (edição ponto a ponto; 0 = natural),
 "pose": 0 a 1 (0 neutra, 1 sensual),
 "corOlhos": "azulverde" | "castanho" | "verde" | "azul" | "mel",
 "batom": inteiro 0 a 5 (0 nude, 1 vermelho, 2 vinho, 3 rosa, 4 marrom, 5 rosa claro),
 "blusa": "vestido" | "regata" | "camiseta" | "longa" | "sutia" | "camisola" | "corset" | "body",
 "calca": "legging" | "tres" | "short" | "lingerie",
 "meia": "sim" | "nao" (meia 7/8), "robe": "sim" | "nao" (robe de cetim),
 "corBlusa": inteiro 0 a 9, "corCalca": inteiro 0 a 9, "corTenis": inteiro 0 a 9, "corRobe": inteiro 0 a 9
   (cores de roupa: 0 preto, 1 roxo, 2 rosa, 3 azul, 4 verde, 5 laranja, 6 branco, 7 vermelho, 8 verde-oliva, 9 nude)
}
Pode omitir campos que eu não mencionar. Minha descrição:
`;
const norm = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const COLORS = { pret: 0, rox: 1, ros: 2, azul: 3, verd: 4, laranj: 5, branc: 6, vermelh: 7, oliva: 8, nude: 9 };
function fromText(raw) {
  const t = norm(raw), o = {};
  const has = (...w) => w.some(x => t.includes(x));
  if (has('raspad', 'careca')) o.cabelo = 'careca'; else if (has('pixie', 'curtinho')) o.cabelo = 'pixie';
  else if (has('rabo')) o.cabelo = 'rabo'; else if (has('coque')) o.cabelo = 'coque';
  else if (has('cacheado', 'volumoso', 'crespo')) o.cabelo = 'cacheado'; else if (has('chanel', 'cabelo curto')) o.cabelo = 'chanel';
  else if (has('cabelo medio', 'ombro')) o.cabelo = 'medio'; else if (has('longo', 'comprido')) o.cabelo = 'longo';
  const hc = [['castanho escuro', 1], ['castanho claro', 3], ['castanh', 2], ['loiro claro', 5], ['platinad', 5], ['loiro', 4], ['ruiv', 6], ['grisalh', 7], ['cabelo roxo', 8], ['cabelo azul', 9], ['preto', 0]];
  for (const [k, v] of hc) if (t.includes(k) && (k !== 'preto' || /cabelo[^,.]*preto|preto[^,.]*cabelo|cabelos pretos/.test(t))) { o.corCabelo = v; break; }
  const age = t.match(/(\d{2})\s*anos/); if (age) o.idade = +age[1];
  if (has('magra', 'esbelta')) o.peso = .15; if (has('cheinha', 'gordinha', 'curvilinea')) o.peso = .8;
  if (has('musculosa', 'definida', 'forte', 'atletica')) o.musculo = .85;
  if (has('alta')) o.altura = .85; if (has('baixa', 'baixinha')) o.altura = .15;
  if (has('muito clara')) o.pele = 0; else if (has('pele clara', 'pele branca')) o.pele = 1; else if (has('morena', 'parda')) o.pele = 4;
  else if (has('muito escura')) o.pele = 7; else if (has('negra', 'pele escura')) o.pele = 6;
  if (has('vestido')) o.blusa = 'vestido'; else if (has('corset', 'espartilho')) o.blusa = 'corset'; else if (has('camisola')) o.blusa = 'camisola';
  else if (has('body')) o.blusa = 'body'; else if (has('sutia', 'lingerie')) o.blusa = 'sutia';
  else if (has('manga longa')) o.blusa = 'longa'; else if (has('camiseta')) o.blusa = 'camiseta'; else if (has('regata')) o.blusa = 'regata';
  if (has('calcinha', 'lingerie')) o.calca = 'lingerie';
  else if (has('short')) o.calca = 'short'; else if (has('3/4', 'tres quartos', 'capri')) o.calca = 'tres'; else if (has('legging')) o.calca = 'legging';
  if (has('meia 7/8', 'meia-calca', 'meia calca', 'meias')) o.meia = 'sim';
  if (has('robe', 'penhoar')) o.robe = 'sim';
  if (has('sensual')) o.pose = .8;
  if (has('cintura fina', 'cinturinha')) o.cintura = -.6;
  if (has('quadril largo', 'quadris largos', 'bunduda')) o.quadril = .6;
  if (has('olhos azul-esverdeados', 'olhos azul esverdeados', 'olhos turquesa')) o.corOlhos = 'azulverde';
  else if (has('olhos verdes')) o.corOlhos = 'verde'; else if (has('olhos azuis')) o.corOlhos = 'azul';
  else if (has('olhos mel')) o.corOlhos = 'mel'; else if (has('olhos castanhos')) o.corOlhos = 'castanho';
  const col = (re, key) => { const m = t.match(re); if (m && COLORS[m[1]] !== undefined) o[key] = COLORS[m[1]]; };
  const cn = '(pret|rox|ros|azul|oliva|verd|laranj|branc|vermelh|nude)';
  col(new RegExp('(?:legging|short|calcinha)[^,.;]{0,18}?' + cn), 'corCalca'); col(new RegExp('(?:vestido|blusa|regata|camiseta|top|sutia|camisola|corset|body|lingerie)[^,.;]{0,18}?' + cn), 'corBlusa'); col(new RegExp('robe[^,.;]{0,18}?' + cn), 'corRobe'); col(new RegExp('tenis[^,.;]{0,12}?' + cn), 'corTenis');
  return o;
}
function sanitize(src) {
  const out = {}, ign = [];
  for (const k in src) {
    const v = src[k];
    if (k === 'nome') { if (typeof v === 'string') out.nome = v.slice(0, 30); continue; }
    if (NUM[k]) { const n = Number(v); if (isFinite(n)) out[k] = Math.max(NUM[k][0], Math.min(NUM[k][1], NUM[k][2] ? Math.round(n) : n)); else ign.push(k); }
    else if (IDX[k] !== undefined) { const n = Math.round(Number(v)); if (isFinite(n)) out[k] = Math.max(0, Math.min(IDX[k], n)); else ign.push(k); }
    else if (ENUM[k]) { const w = norm(String(v)); const hit = ENUM[k].find(e => e === w); if (hit) out[k] = hit; else ign.push(k); }
    else ign.push(k);
  }
  return { out, ign };
}
function applyIA() {
  const raw = $('#ia-in').value.trim(), msg = $('#ia-msg');
  if (!raw) { msg.textContent = 'Cole primeiro a resposta da IA ou uma descrição.'; return; }
  let src = null;
  const m = raw.match(/\{[\s\S]*\}/);
  if (m) {
    const fix = m[0].replace(/[\u201c\u201d]/g, '"').replace(/([:\[,]\s*)\.(\d)/g, '$10.$2').replace(/,\s*([}\]])/g, '$1');
    try { src = JSON.parse(fix); } catch (e) { src = null; }
  }
  let via = 'JSON';
  if (!src || typeof src !== 'object') { src = fromText(raw); via = 'texto'; }
  const { out, ign } = sanitize(src), n = Object.keys(out).length;
  if (!n) { msg.textContent = 'Não encontrei nenhum campo válido. Use o botão “Copiar instruções” e peça à IA no formato indicado.'; return; }
  A.load(Object.assign({}, S(), out)); sync();
  if (out.nome) $('#nome').value = out.nome;
  msg.textContent = `Pronto (${via}): ${n} ajuste(s) aplicado(s)` + (ign.length ? `. Ignorados: ${ign.join(', ')}.` : '.');
}
async function copyPrompt() {
  const ta = $('#ia-prompt'), msg = $('#ia-msg');
  ta.value = IA_PROMPT; 
  try { await navigator.clipboard.writeText(IA_PROMPT); msg.textContent = 'Instruções copiadas. Cole na IA e escreva sua descrição no final.'; ta.hidden = true; }
  catch (e) { ta.hidden = false; ta.focus(); ta.select(); msg.textContent = 'Não consegui copiar sozinho: o texto abaixo está selecionado, copie com o menu do aparelho.'; }
}

/* salvar */
const KEY = 'estudio.criacoes';
function readAll() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
function writeAll(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); return true; } catch (e) { return false; } }
function saveCur() {
  const nome = ($('#nome').value || '').trim() || 'Personagem ' + (readAll().length + 1);
  const a = readAll(); a.unshift(Object.assign({}, S(), { nome })); a.length = Math.min(a.length, 30);
  writeAll(a); renderList(); $('#nome').value = '';
}
function renderList() {
  const L = $('#lista'); L.innerHTML = ''; const a = readAll();
  if (!a.length) { L.innerHTML = '<p class="note">Nenhuma criação salva ainda.</p>'; return; }
  a.forEach((c, i) => {
    const d = document.createElement('div'); d.className = 'saved';
    d.innerHTML = '<span></span><button>Abrir</button><button>✕</button>'; $('span', d).textContent = c.nome;
    const [bo, bx] = d.querySelectorAll('button');
    bo.onclick = () => { A.load(c); sync(); };
    bx.onclick = () => { const z = readAll(); z.splice(i, 1); writeAll(z); renderList(); };
    L.appendChild(d);
  });
}
/* abas e painel */
document.querySelectorAll('#tabs button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('#tabs button').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('.pane').forEach(p => p.classList.toggle('on', p.id === 'p-' + b.dataset.tab));
  $('#sheet').classList.remove('min');
}));
$('#grab').addEventListener('click', () => $('#sheet').classList.toggle('min'));
/* câmera */
const VIEWS = { corpo: [.35, .05, 5.2, .86, true], rosto: [0, .03, 1.55, 1.52, false], costas: [Math.PI, .05, 5.2, .86, true] };
document.querySelectorAll('#cam [data-cam]').forEach(b => b.addEventListener('click', () => { const v = VIEWS[b.dataset.cam]; A.setView(...v); $('#spin').classList.remove('on'); }));
$('#spin').addEventListener('click', e => { const on = !e.currentTarget.classList.contains('on'); e.currentTarget.classList.toggle('on', on); A.setAuto(on); });
whenReady(() => { build(); });
