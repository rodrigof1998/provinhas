'use strict';

/* =========================================================
   Provinhas — registo partilhado da introdução alimentar
   Os dados ficam no telemóvel (localStorage). A partilha é
   feita por ficheiro ou código, e as importações juntam os
   registos (fica sempre a versão mais recente de cada um).
   ========================================================= */

const APP_ID = 'provinhas';
const DATA_KEY = 'provinhas-dados-v1';
const LOCAL_KEY = 'provinhas-local-v1';
const VERSION = '1.0';

const CATEGORIES = [
  { id: 'legumes', name: 'Legumes', emoji: '🥕' },
  { id: 'fruta', name: 'Fruta', emoji: '🍎' },
  { id: 'cereais', name: 'Cereais', emoji: '🌾' },
  { id: 'proteinas', name: 'Carne, peixe e ovo', emoji: '🍗' },
  { id: 'leguminosas', name: 'Leguminosas', emoji: '🫘' },
  { id: 'lacticinios', name: 'Lacticínios', emoji: '🧀' },
  { id: 'outros', name: 'Outros', emoji: '🫒' },
];

const ALLERGENS = [
  { id: 'ovo', name: 'Ovo', emoji: '🥚' },
  { id: 'leite', name: 'Leite', emoji: '🥛' },
  { id: 'gluten', name: 'Glúten', emoji: '🌾' },
  { id: 'peixe', name: 'Peixe', emoji: '🐟' },
  { id: 'marisco', name: 'Marisco', emoji: '🦐' },
  { id: 'amendoim', name: 'Amendoim', emoji: '🥜' },
  { id: 'frutos', name: 'Frutos casca rija', emoji: '🌰' },
  { id: 'soja', name: 'Soja', emoji: '🫘' },
  { id: 'sesamo', name: 'Sésamo', emoji: '🌱' },
];
const ALLERGEN_TARGET = 3; // exposições sem reação para considerar "introduzido"

const BASE_FOODS = [
  // Legumes
  ['cenoura', 'Cenoura', 'legumes', '🥕'],
  ['abobora', 'Abóbora', 'legumes', '🎃'],
  ['batata-doce', 'Batata-doce', 'legumes', '🍠'],
  ['batata', 'Batata', 'legumes', '🥔'],
  ['courgette', 'Courgette', 'legumes', '🥒'],
  ['brocolos', 'Brócolos', 'legumes', '🥦'],
  ['couve-flor', 'Couve-flor', 'legumes', '🥬'],
  ['couve-lombarda', 'Couve lombarda', 'legumes', '🥬'],
  ['feijao-verde', 'Feijão-verde', 'legumes', '🫛'],
  ['espinafres', 'Espinafres', 'legumes', '🥬'],
  ['alho-frances', 'Alho-francês', 'legumes', '🧅'],
  ['cebola', 'Cebola', 'legumes', '🧅'],
  ['nabo', 'Nabo', 'legumes', '🥔'],
  ['tomate', 'Tomate', 'legumes', '🍅'],
  ['pepino', 'Pepino', 'legumes', '🥒'],
  ['beterraba', 'Beterraba', 'legumes', '🟣'],
  ['pimento', 'Pimento', 'legumes', '🫑'],
  // Fruta
  ['maca', 'Maçã', 'fruta', '🍎'],
  ['pera', 'Pera', 'fruta', '🍐'],
  ['banana', 'Banana', 'fruta', '🍌'],
  ['abacate', 'Abacate', 'fruta', '🥑'],
  ['manga', 'Manga', 'fruta', '🥭'],
  ['papaia', 'Papaia', 'fruta', '🧡'],
  ['pessego', 'Pêssego', 'fruta', '🍑'],
  ['alperce', 'Alperce', 'fruta', '🍑'],
  ['ameixa', 'Ameixa', 'fruta', '🟣'],
  ['laranja', 'Laranja', 'fruta', '🍊'],
  ['tangerina', 'Tangerina', 'fruta', '🍊'],
  ['morango', 'Morango', 'fruta', '🍓'],
  ['framboesas', 'Framboesas', 'fruta', '🍓'],
  ['mirtilos', 'Mirtilos (esmagados)', 'fruta', '🫐'],
  ['uvas', 'Uvas (em quartos)', 'fruta', '🍇'],
  ['melao', 'Melão', 'fruta', '🍈'],
  ['melancia', 'Melancia', 'fruta', '🍉'],
  ['kiwi', 'Kiwi', 'fruta', '🥝'],
  ['figo', 'Figo', 'fruta', '🟤'],
  // Cereais
  ['arroz', 'Arroz', 'cereais', '🍚'],
  ['aveia', 'Aveia', 'cereais', '🥣'],
  ['milho', 'Milho', 'cereais', '🌽'],
  ['quinoa', 'Quinoa', 'cereais', '🌾'],
  ['pao', 'Pão de trigo', 'cereais', '🍞', 'gluten'],
  ['massa', 'Massa', 'cereais', '🍝', 'gluten'],
  ['cuscuz', 'Cuscuz', 'cereais', '🍚', 'gluten'],
  ['cevada', 'Cevada', 'cereais', '🌾', 'gluten'],
  // Carne, peixe e ovo
  ['frango', 'Frango', 'proteinas', '🍗'],
  ['peru', 'Peru', 'proteinas', '🦃'],
  ['vaca', 'Carne de vaca', 'proteinas', '🥩'],
  ['porco', 'Carne de porco', 'proteinas', '🥩'],
  ['borrego', 'Borrego', 'proteinas', '🍖'],
  ['coelho', 'Coelho', 'proteinas', '🐇'],
  ['ovo', 'Ovo', 'proteinas', '🥚', 'ovo'],
  ['pescada', 'Pescada', 'proteinas', '🐟', 'peixe'],
  ['salmao', 'Salmão', 'proteinas', '🐟', 'peixe'],
  ['dourada', 'Dourada', 'proteinas', '🐠', 'peixe'],
  ['sardinha', 'Sardinha', 'proteinas', '🐟', 'peixe'],
  ['camarao', 'Camarão', 'proteinas', '🦐', 'marisco'],
  // Leguminosas
  ['lentilhas', 'Lentilhas', 'leguminosas', '🫘'],
  ['grao', 'Grão-de-bico', 'leguminosas', '🫘'],
  ['feijao', 'Feijão', 'leguminosas', '🫘'],
  ['ervilhas', 'Ervilhas', 'leguminosas', '🫛'],
  ['favas', 'Favas', 'leguminosas', '🫛'],
  ['tofu', 'Tofu', 'leguminosas', '🫘', 'soja'],
  // Lacticínios
  ['iogurte', 'Iogurte natural', 'lacticinios', '🥛', 'leite'],
  ['queijo-fresco', 'Queijo fresco', 'lacticinios', '🧀', 'leite'],
  ['requeijao', 'Requeijão', 'lacticinios', '🧀', 'leite'],
  ['manteiga', 'Manteiga', 'lacticinios', '🧈', 'leite'],
  // Outros
  ['azeite', 'Azeite', 'outros', '🫒'],
  ['ervas', 'Ervas aromáticas', 'outros', '🌿'],
  ['amendoim', 'Manteiga de amendoim', 'outros', '🥜', 'amendoim'],
  ['amendoa', 'Amêndoa (em pó)', 'outros', '🌰', 'frutos'],
  ['noz', 'Noz (moída)', 'outros', '🌰', 'frutos'],
  ['caju', 'Caju (creme)', 'outros', '🌰', 'frutos'],
  ['tahini', 'Tahini (sésamo)', 'outros', '🌱', 'sesamo'],
].map(([id, name, cat, emoji, allergen]) => ({ id: 'b:' + id, name, cat, emoji, allergen: allergen || '', base: true }));
const BASE_MAP = new Map(BASE_FOODS.map(f => [f.id, f]));

const MEALS = [
  { id: 'pa', name: 'Pequeno-almoço' },
  { id: 'almoco', name: 'Almoço' },
  { id: 'lanche', name: 'Lanche' },
  { id: 'jantar', name: 'Jantar' },
];
const REACTIONS = [
  { id: 'adorou', emoji: '😍', name: 'Adorou', good: true },
  { id: 'gostou', emoji: '🙂', name: 'Gostou', good: true },
  { id: 'neutro', emoji: '😐', name: 'Indiferente' },
  { id: 'recusou', emoji: '😖', name: 'Recusou' },
];
const AMOUNTS = [
  { id: 'provou', name: 'Só provou' },
  { id: 'pouco', name: 'Pouco' },
  { id: 'metade', name: 'Metade' },
  { id: 'tudo', name: 'Comeu bem' },
];
const TEXTURES = [
  { id: 'pure', name: 'Puré liso' },
  { id: 'esmagado', name: 'Esmagado' },
  { id: 'pedacos', name: 'Pedaços' },
  { id: 'blw', name: 'BLW / tiras' },
];
const SYMPTOMS = [
  { id: 'pele', name: 'Vermelhidão' },
  { id: 'urticaria', name: 'Urticária' },
  { id: 'inchaco', name: 'Inchaço' },
  { id: 'vomitos', name: 'Vómitos' },
  { id: 'diarreia', name: 'Diarreia' },
  { id: 'tosse', name: 'Tosse / pieira' },
  { id: 'outro', name: 'Outro' },
];

/* ---------- Utilitários ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const byId = (list, id) => list.find(x => x.id === id);

function toISO(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function parseISO(s) {
  const [y, m, d] = String(s).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}
const today = () => toISO(new Date());
function addDays(s, n) { const d = parseISO(s); d.setDate(d.getDate() + n); return toISO(d); }
function diffDays(a, b) { return Math.round((parseISO(b) - parseISO(a)) / 86400000); }
const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const MONTHS_SHORT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
function fmtDate(s, opts) {
  const d = parseISO(s);
  if (!opts) return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
  return d.toLocaleDateString('pt-PT', opts);
}
function fmtDay(s) {
  const t = today();
  if (s === t) return 'Hoje';
  if (s === addDays(t, -1)) return 'Ontem';
  if (s === addDays(t, 1)) return 'Amanhã';
  return fmtDate(s, { weekday: 'short', day: 'numeric', month: 'short' });
}
function mondayOf(s) { const d = parseISO(s); return addDays(s, -((d.getDay() + 6) % 7)); }
function relTime(ts) {
  if (!ts) return 'nunca';
  const min = Math.round((Date.now() - ts) / 60000);
  if (min < 1) return 'agora mesmo';
  if (min < 60) return `há ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? 'ontem' : `há ${d} dias`;
}
function ageText(birth) {
  if (!birth) return '';
  const b = parseISO(birth), n = new Date();
  if (b > n) return '';
  let months = (n.getFullYear() - b.getFullYear()) * 12 + (n.getMonth() - b.getMonth());
  if (n.getDate() < b.getDate()) months--;
  const ref = new Date(b.getFullYear(), b.getMonth() + months, b.getDate());
  const days = Math.max(0, Math.floor((n - ref) / 86400000));
  if (months < 1) return `${days} ${days === 1 ? 'dia' : 'dias'}`;
  return `${months} ${months === 1 ? 'mês' : 'meses'}` + (days ? ` e ${days} ${days === 1 ? 'dia' : 'dias'}` : '');
}
function guessMeal() {
  const h = new Date().getHours();
  return h < 10 ? 'pa' : h < 15 ? 'almoco' : h < 18 ? 'lanche' : 'jantar';
}
function safeParse(s) { try { return JSON.parse(s); } catch (e) { return null; } }

/* ---------- Dados ---------- */
const COLLECTIONS = ['logs', 'plan', 'foods', 'meta'];
function emptyData() { return { logs: {}, plan: {}, foods: {}, meta: {} }; }
function loadData() {
  const d = safeParse(localStorage.getItem(DATA_KEY));
  const e = emptyData();
  if (d && typeof d === 'object') for (const k of COLLECTIONS) if (d[k] && typeof d[k] === 'object') e[k] = d[k];
  return e;
}
let data = loadData();
let local = Object.assign({ me: '', lastShare: 0, lastImport: 0, lastImportFrom: '' }, safeParse(localStorage.getItem(LOCAL_KEY)) || {});

function saveData(opts) {
  try { localStorage.setItem(DATA_KEY, JSON.stringify(data)); }
  catch (e) { alert('Não foi possível guardar os dados neste telemóvel. Verifica o espaço disponível.'); }
  if (!(opts && opts.fromSync)) scheduleSync();
}
function saveLocal() { localStorage.setItem(LOCAL_KEY, JSON.stringify(local)); }
function putRecord(col, rec) {
  rec.updatedAt = Date.now();
  data[col][rec.id] = rec;
  saveData();
}
function removeRecord(col, id) {
  if (!data[col][id]) return;
  data[col][id] = { id, deleted: true, updatedAt: Date.now() }; // "lápide" para a remoção chegar à outra pessoa
  saveData();
}
function getMeta(id, defaults) {
  const r = data.meta[id];
  return Object.assign({}, defaults, r && !r.deleted ? r : {});
}
const baby = () => getMeta('baby', { name: '', birth: '' });
const settings = () => getMeta('settings', { allergenDays: 3 });
function setMeta(id, values) { putRecord('meta', Object.assign({}, data.meta[id] || {}, values, { id })); }

/* ---------- Alimentos e registos ---------- */
function allFoods() {
  const custom = Object.values(data.foods).filter(f => f && !f.deleted && f.name).map(f => ({ ...f, custom: true }));
  return BASE_FOODS.concat(custom);
}
function foodById(id) {
  if (BASE_MAP.has(id)) return BASE_MAP.get(id);
  const f = data.foods[id];
  return f && !f.deleted && f.name ? { ...f, custom: true } : null;
}
function foodEmoji(f) {
  if (!f) return '🍽️';
  return f.emoji || (byId(CATEGORIES, f.cat) || {}).emoji || '🍽️';
}
const foodName = f => f ? f.name : 'Alimento removido';

function activeLogs(excludeId) {
  return Object.values(data.logs).filter(l => l && !l.deleted && l.foodId && l.date && l.id !== excludeId);
}
function sortLogs(a, b) {
  return a.date < b.date ? -1 : a.date > b.date ? 1 : (a.createdAt || 0) - (b.createdAt || 0);
}
function logsByFood(excludeId) {
  const m = new Map();
  for (const l of activeLogs(excludeId)) {
    if (!m.has(l.foodId)) m.set(l.foodId, []);
    m.get(l.foodId).push(l);
  }
  for (const arr of m.values()) arr.sort(sortLogs);
  return m;
}
const hasSymptoms = l => Array.isArray(l.symptoms) && l.symptoms.length > 0;

function statusOf(logs) {
  if (!logs || !logs.length) return { key: 'untried', label: 'Por provar' };
  if (logs.some(hasSymptoms)) return { key: 'reaction', label: 'Reação' };
  const r = byId(REACTIONS, logs[logs.length - 1].reaction);
  if (r && r.good) return { key: 'liked', label: 'Aceite' };
  return { key: 'retry', label: 'A insistir' };
}

function allergenInfo(byFood) {
  byFood = byFood || logsByFood();
  const res = {};
  for (const a of ALLERGENS) res[a.id] = { ...a, logs: [] };
  for (const [fid, logs] of byFood) {
    const f = foodById(fid);
    if (f && f.allergen && res[f.allergen]) res[f.allergen].logs.push(...logs);
  }
  for (const a of Object.values(res)) {
    a.logs.sort(sortLogs);
    a.first = a.logs.length ? a.logs[0].date : null;
    a.count = a.logs.length;
    a.reaction = a.logs.some(hasSymptoms);
    a.status = a.reaction ? 'reaction' : a.count === 0 ? 'none' : a.count >= ALLERGEN_TARGET ? 'done' : 'progress';
  }
  return res;
}
function nextAllergenDate(info) {
  const firsts = Object.values(info).map(a => a.first).filter(Boolean).sort();
  if (!firsts.length) return null;
  return addDays(firsts[firsts.length - 1], settings().allergenDays);
}
/* Devolve um conflito se este alimento introduzir um alergénio novo
   demasiado perto da introdução de outro alergénio. */
function allergenConflict(foodId, date, excludeLogId) {
  const f = foodById(foodId);
  if (!f || !f.allergen) return null;
  const info = allergenInfo(logsByFood(excludeLogId));
  const own = info[f.allergen];
  if (own && own.first && own.first <= date) return null; // já tinha sido introduzido
  const days = settings().allergenDays;
  for (const a of Object.values(info)) {
    if (a.id === f.allergen || !a.first) continue;
    if (Math.abs(diffDays(a.first, date)) < days) return { allergen: own, other: a, days };
  }
  return null;
}

function foodSub(f, byFood) {
  const logs = byFood.get(f.id) || [];
  const st = statusOf(logs);
  const parts = [];
  if (f.allergen) parts.push('⚠️ ' + (byId(ALLERGENS, f.allergen) || {}).name);
  if (logs.length) parts.push(`${logs.length}× · último ${fmtDate(logs[logs.length - 1].date)}`);
  else parts.push(st.label);
  return esc(parts.join(' · '));
}

/* ---------- Estado da interface ---------- */
const state = {
  tab: 'inicio',
  filter: 'todos',
  search: '',
  weekStart: mondayOf(today()),
};

function render() {
  document.querySelectorAll('.tabbar button').forEach(b => b.classList.toggle('active', b.dataset.tab === state.tab));
  const b = baby();
  renderPending = false;
  const titles = { inicio: 'Provinhas', alimentos: 'Alimentos', plano: 'Plano', sync: 'Sincronizar' };
  $('#title').textContent = titles[state.tab];
  const age = ageText(b.birth);
  $('#subtitle').textContent = state.tab === 'inicio'
    ? (age ? `${b.name || 'O bebé'} tem ${age}` : 'Introdução alimentar')
    : (b.name ? `${b.name}${age ? ' · ' + age : ''}` : '');
  $('#fab').hidden = state.tab === 'sync';
  const views = { inicio: viewInicio, alimentos: viewAlimentos, plano: viewPlano, sync: viewSync };
  $('#view').innerHTML = views[state.tab]();
  if (state.tab === 'alimentos') mountAlimentos();
  if (state.tab === 'sync') mountSync();
  updateSyncBadge();
}

/* ---------- Início ---------- */
function viewInicio() {
  const byFood = logsByFood();
  const foods = allFoods();
  const tried = foods.filter(f => byFood.has(f.id)).length;
  const pct = foods.length ? Math.round(tried / foods.length * 100) : 0;
  const t = today();
  const weekAgo = addDays(t, -6);
  const newThisWeek = [...byFood.values()].filter(l => l[0].date >= weekAgo && l[0].date <= t).length;
  const liked = foods.filter(f => statusOf(byFood.get(f.id)).key === 'liked').length;

  const info = allergenInfo(byFood);
  const next = nextAllergenDate(info);
  const reactions = Object.values(info).filter(a => a.reaction);
  let allergenMsg;
  if (Object.values(info).every(a => a.status === 'done')) {
    allergenMsg = '<div class="note ok">🎉 Todos os alergénios principais já foram introduzidos.</div>';
  } else if (next && next > t) {
    allergenMsg = `<div class="note warn">⏳ Próximo alergénio novo a partir de <b>${esc(fmtDate(next, { weekday: 'long', day: 'numeric', month: 'long' }))}</b>.</div>`;
  } else {
    allergenMsg = '<div class="note ok">✅ Já podes introduzir um novo alergénio (de preferência de manhã ou ao almoço, em dia de semana).</div>';
  }
  if (reactions.length) {
    allergenMsg += `<div class="note danger">Há reações registadas (${reactions.map(a => esc(a.name)).join(', ')}). Fala com o pediatra antes de voltar a oferecer.</div>`;
  }

  const planToday = Object.values(data.plan).filter(p => p && !p.deleted && p.date === t)
    .sort((a, b) => MEALS.findIndex(m => m.id === a.meal) - MEALS.findIndex(m => m.id === b.meal));

  const retry = foods.filter(f => statusOf(byFood.get(f.id)).key === 'retry')
    .map(f => ({ f, last: byFood.get(f.id).slice(-1)[0].date, n: byFood.get(f.id).length }))
    .sort((a, b) => a.last < b.last ? -1 : 1).slice(0, 8);

  const recent = activeLogs().sort((a, b) => sortLogs(b, a)).slice(0, 6);

  return `
  <section class="card">
    <div class="progress-wrap">
      <div class="ring" style="--p:${pct}"><div>${pct}%</div></div>
      <div>
        <div class="stat-big">${tried} de ${foods.length}</div>
        <div class="muted">alimentos já provados</div>
      </div>
    </div>
    <div class="stats">
      <div class="stat"><b>${newThisWeek}</b><span>novos (7 dias)</span></div>
      <div class="stat"><b>${liked}</b><span>aceites</span></div>
      <div class="stat"><b>${activeLogs().length}</b><span>registos</span></div>
    </div>
  </section>

  <section class="card">
    <h2>🛡️ Alergénios</h2>
    <div class="agrid">
      ${ALLERGENS.map(a0 => {
        const a = info[a0.id];
        const sub = a.status === 'none' ? 'por introduzir' : a.status === 'reaction' ? 'reação' : a.status === 'done' ? 'introduzido' : `${a.count}/${ALLERGEN_TARGET}`;
        return `<button class="acell ${a.status}" data-action="allergen" data-id="${a.id}"><span class="e">${a.emoji}</span><b>${esc(a.name)}</b><small>${sub}</small></button>`;
      }).join('')}
    </div>
    ${allergenMsg}
  </section>

  <section class="card">
    <h2>📅 Hoje no plano <button class="btn small ghost right" data-action="goto-plan">Ver semana</button></h2>
    ${planToday.length ? planToday.map(planRow).join('') : `<p class="empty">Nada planeado para hoje.</p><button class="btn block" data-action="plan-add" data-date="${t}">+ Planear refeição</button>`}
  </section>

  ${retry.length ? `
  <section class="card">
    <h2>🔁 Voltar a oferecer</h2>
    <p class="muted small">Às vezes são precisas 8 a 15 exposições até um alimento ser aceite.</p>
    ${retry.map(({ f, last, n }) => `
      <button class="row" data-action="open-food" data-id="${esc(f.id)}">
        <span class="emoji">${esc(foodEmoji(f))}</span>
        <span class="grow"><b>${esc(f.name)}</b><small>${n}× · último ${esc(fmtDate(last))}</small></span>
        <span class="pill retry">A insistir</span>
      </button>`).join('')}
  </section>` : ''}

  <section class="card">
    <h2>🕑 Últimos registos</h2>
    ${recent.length ? recent.map(logRow).join('') : '<p class="empty">Ainda não há registos. Toca no <b>+</b> para registar a primeira refeição.</p>'}
  </section>

  <p class="disclaimer">Esta app serve só para registo. Segue sempre as indicações do pediatra.<br>Em caso de dificuldade em respirar ou inchaço da cara/língua, liga 112.</p>`;
}

function logRow(l) {
  const f = foodById(l.foodId);
  const r = byId(REACTIONS, l.reaction);
  const meal = byId(MEALS, l.meal);
  const sym = hasSymptoms(l) ? ' · <span style="color:var(--red);font-weight:600">reação</span>' : '';
  return `<button class="row" data-action="open-food" data-id="${esc(l.foodId)}">
    <span class="emoji">${esc(foodEmoji(f))}</span>
    <span class="grow"><b>${esc(foodName(f))}</b><small>${esc(fmtDay(l.date))}${meal ? ' · ' + esc(meal.name) : ''}${l.by ? ' · ' + esc(l.by) : ''}${sym}</small></span>
    <span class="react" title="${r ? esc(r.name) : ''}">${r ? r.emoji : ''}</span>
  </button>`;
}

/* ---------- Alimentos ---------- */
const FILTERS = [
  { id: 'todos', name: 'Todos' },
  { id: 'untried', name: 'Por provar' },
  { id: 'liked', name: 'Aceites' },
  { id: 'retry', name: 'A insistir' },
  { id: 'reaction', name: 'Reações' },
  { id: 'allergens', name: 'Alergénios' },
];
function viewAlimentos() {
  return `
  <input id="food-search" class="search" type="search" placeholder="Procurar alimento…" value="${esc(state.search)}" autocomplete="off">
  <div class="filters">
    ${FILTERS.map(f => `<button class="chip ${state.filter === f.id ? 'on' : ''}" data-action="filter" data-id="${f.id}">${f.name}</button>`).join('')}
  </div>
  <div id="food-list"></div>
  <button class="btn block" data-action="add-food">+ Adicionar outro alimento</button>`;
}
function mountAlimentos() {
  const inp = $('#food-search');
  inp.addEventListener('input', () => { state.search = inp.value; renderFoodList(); });
  renderFoodList();
}
function renderFoodList() {
  const byFood = logsByFood();
  const q = norm(state.search);
  const html = CATEGORIES.map(cat => {
    const inCat = allFoods().filter(f => f.cat === cat.id).sort((a, b) => a.name.localeCompare(b.name, 'pt'));
    const triedCount = inCat.filter(f => byFood.has(f.id)).length;
    const shown = inCat.filter(f => {
      if (q && !norm(f.name).includes(q)) return false;
      const st = statusOf(byFood.get(f.id)).key;
      if (state.filter === 'allergens') return !!f.allergen;
      return state.filter === 'todos' || state.filter === st;
    });
    if (!shown.length) return '';
    const pct = inCat.length ? Math.round(triedCount / inCat.length * 100) : 0;
    return `<section class="card">
      <div class="cat-head"><h2>${cat.emoji} ${esc(cat.name)}</h2><div class="bar"><i style="width:${pct}%"></i></div><small>${triedCount}/${inCat.length}</small></div>
      ${shown.map(f => {
        const st = statusOf(byFood.get(f.id));
        return `<button class="row" data-action="open-food" data-id="${esc(f.id)}">
          <span class="emoji">${esc(foodEmoji(f))}</span>
          <span class="grow"><b>${esc(f.name)}</b><small>${foodSub(f, byFood)}</small></span>
          <span class="pill ${st.key}">${st.label}</span>
        </button>`;
      }).join('')}
    </section>`;
  }).join('');
  $('#food-list').innerHTML = html || '<p class="empty" style="margin-top:20px">Nenhum alimento encontrado.</p>';
}

/* ---------- Plano ---------- */
function planRow(p) {
  const f = foodById(p.foodId);
  const meal = byId(MEALS, p.meal);
  const byFood = logsByFood();
  const untried = !byFood.has(p.foodId);
  let tags = '';
  if (!p.done && untried) tags += '<span class="tag">novo</span>';
  if (!p.done && f && f.allergen) {
    const conflict = allergenConflict(p.foodId, p.date) || planAllergenClash(p);
    if (conflict) tags += '<span class="tag warn">⚠️ alergénio</span>';
  }
  return `<button class="pitem ${p.done ? 'done' : ''}" data-action="plan-item" data-id="${esc(p.id)}">
    <span class="check">${p.done ? '✓' : ''}</span>
    <span class="emoji">${esc(foodEmoji(f))}</span>
    <span class="grow"><span class="pname">${esc(foodName(f))}</span>${tags}<small>${meal ? esc(meal.name) : ''}</small></span>
  </button>`;
}
/* Dois alergénios novos planeados demasiado perto um do outro */
function planAllergenClash(p) {
  const f = foodById(p.foodId);
  if (!f || !f.allergen) return false;
  const info = allergenInfo();
  if (info[f.allergen].first && info[f.allergen].first <= p.date) return false;
  const days = settings().allergenDays;
  return Object.values(data.plan).some(o => {
    if (!o || o.deleted || o.id === p.id || o.done) return false;
    const of = foodById(o.foodId);
    if (!of || !of.allergen || of.allergen === f.allergen) return false;
    if (info[of.allergen].first) return false;
    return Math.abs(diffDays(o.date, p.date)) < days;
  });
}
function viewPlano() {
  const ws = state.weekStart;
  const t = today();
  const items = Object.values(data.plan).filter(p => p && !p.deleted && p.date >= ws && p.date <= addDays(ws, 6));
  const days = [...Array(7)].map((_, i) => addDays(ws, i));
  return `
  <div class="week-nav">
    <button class="btn small" data-action="week" data-delta="-7" aria-label="Semana anterior">‹</button>
    <span class="label-week">${esc(fmtDate(ws))} – ${esc(fmtDate(addDays(ws, 6)))}</span>
    <button class="btn small" data-action="week" data-delta="7" aria-label="Semana seguinte">›</button>
  </div>
  ${ws !== mondayOf(t) ? '<button class="btn small ghost block" data-action="week" data-delta="0">Voltar a esta semana</button>' : ''}
  ${days.map(d => {
    const di = items.filter(p => p.date === d).sort((a, b) => MEALS.findIndex(m => m.id === a.meal) - MEALS.findIndex(m => m.id === b.meal));
    return `<section class="card day ${d === t ? 'today' : ''} ${d < t ? 'past' : ''}">
      <div class="day-head">
        <h3>${esc(WEEKDAYS[parseISO(d).getDay()] + ', ' + fmtDate(d))}</h3>
        <button class="btn small ghost" data-action="plan-add" data-date="${d}">+ Adicionar</button>
      </div>
      ${di.length ? `<div class="day-items">${di.map(planRow).join('')}</div>` : ''}
    </section>`;
  }).join('')}
  <p class="disclaimer">Com a sincronização ligada, o plano aparece também no telemóvel da outra pessoa.</p>`;
}

/* ---------- Sincronizar e definições ---------- */
function viewSync() {
  const b = baby(), s = settings();
  const ro = 'autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off"';
  const syncCard = syncOn() ? `
  <section class="card">
    <h2>☁️ Sincronização</h2>
    <p class="small">Ligado a <b>${esc(sync.owner)}/${esc(sync.repo)}</b><br>Última sincronização: <b>${relTime(sync.lastSync)}</b></p>
    ${sync.lastError
      ? `<div class="note danger">${esc(sync.lastError)}</div>`
      : '<div class="note ok">Tudo o que registas é enviado sozinho para o GitHub. As alterações da outra pessoa aparecem quando abres a app (e a cada minuto com a app aberta).</div>'}
    <button class="btn primary block" data-action="sync-now">Sincronizar agora</button>
    <button class="btn block" data-action="sync-code">Copiar código para o outro telemóvel</button>
    <p class="small muted" style="margin-top:10px">O código inclui a chave de acesso. Envia-o só à outra pessoa e apaga a mensagem depois de ela o usar.</p>
    <button class="link-danger" data-action="sync-disconnect">Desligar a sincronização neste telemóvel</button>
  </section>` : `
  <section class="card">
    <h2>☁️ Ligar a sincronização</h2>
    <p class="small muted">Os dados ficam guardados num repositório <b>privado</b> teu no GitHub e sincronizam sozinhos entre os dois telemóveis.</p>
    <p class="small"><b>A outra pessoa já ligou a app?</b> Pede-lhe o código de ligação e cola-o aqui:</p>
    <textarea id="sync-code-in" class="code" placeholder="PVS1.…" ${ro}></textarea>
    <button class="btn primary block" data-action="sync-paste">Ligar com código</button>
    <p class="small" style="margin-top:20px"><b>És o primeiro a ligar?</b> Preenche os dados do GitHub:</p>
    <label class="field"><span>Utilizador do GitHub</span><input id="sync-owner" value="${esc(sync.owner)}" ${ro}></label>
    <label class="field"><span>Repositório privado dos dados</span><input id="sync-repo" value="${esc(sync.repo || 'provinhas-dados')}" ${ro}></label>
    <label class="field"><span>Chave de acesso (token)</span><input id="sync-token" type="password" placeholder="github_pat_…" ${ro}></label>
    <button class="btn primary block" data-action="sync-connect">Ligar</button>
  </section>`;
  return syncCard + `
  <section class="card">
    <h2>⚙️ Definições</h2>
    <label class="field"><span>O teu nome</span><input id="set-me" value="${esc(local.me)}" placeholder="Ex.: Mãe, Pai, Ana…" autocomplete="given-name"></label>
    <div class="two">
      <label class="field"><span>Nome do bebé</span><input id="set-baby" value="${esc(b.name)}" placeholder="Opcional"></label>
      <label class="field"><span>Nascimento</span><input id="set-birth" type="date" value="${esc(b.birth)}" max="${today()}"></label>
    </div>
    <label class="field"><span>Dias entre alergénios novos</span><input id="set-days" type="number" inputmode="numeric" min="1" max="14" value="${esc(s.allergenDays)}"></label>
    <button class="btn primary block" data-action="save-settings">Guardar definições</button>
    <p class="small muted" style="margin-top:10px">O teu nome fica só neste telemóvel e aparece nos registos que fizeres. O nome e a data de nascimento do bebé são partilhados.</p>
  </section>

  <section class="card">
    <h2>📲 Instalar no iPhone</h2>
    <ol class="steps small">
      <li>Abre esta página no <b>Safari</b>.</li>
      <li>Toca em <b>Partilhar</b> (o quadrado com a seta).</li>
      <li>Escolhe <b>Adicionar ao ecrã principal</b>.</li>
      <li>Usa sempre a app a partir do ícone. Funciona sem internet.</li>
    </ol>
  </section>

  <section class="card">
    <h2>💾 Dados</h2>
    <button class="btn block" data-action="backup">Descarregar cópia de segurança</button>
    <button class="btn block" data-action="import-file">Restaurar a partir de uma cópia</button>
    <input id="import-input" class="hidden-input" type="file" accept=".json,application/json">
    <button class="btn danger block" data-action="wipe">Apagar os dados deste telemóvel</button>
  </section>
  <p class="disclaimer">Provinhas ${VERSION} · Os dados ficam neste telemóvel${syncOn() ? ' e no teu repositório privado do GitHub' : ''}.</p>`;
}
function mountSync() {
  const inp = $('#import-input');
  inp.addEventListener('change', async () => {
    const file = inp.files && inp.files[0];
    inp.value = '';
    if (!file) return;
    try { await importText(await file.text()); }
    catch (e) { alert(e.message || 'Não foi possível ler o ficheiro.'); }
  });
}

/* ---------- Cópias de segurança ---------- */
function exportPayload() { return { app: APP_ID, v: 1, exportedAt: Date.now(), by: local.me, data }; }
async function importText(text) {
  const obj = safeParse(String(text || '').trim());
  if (!obj || obj.app !== APP_ID || !obj.data || typeof obj.data !== 'object') throw new Error('Este ficheiro não é uma cópia da app Provinhas.');
  const res = mergeInto(data, obj.data);
  saveData();
  render();
  toast(res.added + res.updated === 0 ? 'Já estava tudo atualizado ✓' : `Importado: ${res.added} novos, ${res.updated} atualizados ✓`);
}
/* Junta os registos de "src" em "target": fica sempre a versão mais recente de cada um. */
function mergeInto(target, src) {
  let added = 0, updated = 0, changed = 0;
  for (const col of COLLECTIONS) {
    const from = src && src[col];
    if (!from || typeof from !== 'object') continue;
    if (!target[col] || typeof target[col] !== 'object') target[col] = {};
    for (const [id, r] of Object.entries(from)) {
      if (!r || typeof r !== 'object' || typeof r.updatedAt !== 'number') continue;
      r.id = id;
      const cur = target[col][id];
      if (!cur) { target[col][id] = r; changed++; if (!r.deleted) added++; }
      else if (r.updatedAt > (cur.updatedAt || 0)) { target[col][id] = r; changed++; updated++; }
    }
  }
  return { added, updated, changed };
}
function downloadFile(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
function fileName() { return `provinhas-copia-${today()}.json`; }

/* ---------- Sincronização com o GitHub ----------
   Os dados ficam num ficheiro (dados.json) num repositório privado.
   Cada telemóvel guarda uma cópia local para funcionar sem internet;
   ao sincronizar, junta a versão do GitHub com a local e grava o resultado. */
const SYNC_KEY = 'provinhas-sync-v1';
let sync = Object.assign({ owner: '', repo: '', path: 'dados.json', token: '', lastSync: 0, lastError: '' }, safeParse(localStorage.getItem(SYNC_KEY)) || {});
const syncOn = () => !!(sync.owner && sync.repo && sync.token);
function saveSync() { localStorage.setItem(SYNC_KEY, JSON.stringify(sync)); }
let syncBusy = false, syncAgain = false, syncTimer = null;

function bytesToB64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function b64ToText(b64) {
  const s = atob(String(b64).replace(/\s/g, ''));
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return new TextDecoder().decode(out);
}
const textToB64 = t => bytesToB64(new TextEncoder().encode(t));
const b64url = t => textToB64(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64url = b => { b = b.replace(/-/g, '+').replace(/_/g, '/'); while (b.length % 4) b += '='; return b64ToText(b); };

async function ghFetch(method, body) {
  const url = `https://api.github.com/repos/${encodeURIComponent(sync.owner)}/${encodeURIComponent(sync.repo)}/contents/${encodeURIComponent(sync.path)}`;
  const headers = { Authorization: 'Bearer ' + sync.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
  if (body) headers['Content-Type'] = 'application/json';
  try {
    return await fetch(url, { method, headers, cache: 'no-store', body: body ? JSON.stringify(body) : undefined });
  } catch (e) {
    throw new Error(navigator.onLine === false
      ? 'Sem internet. Os registos ficam guardados neste telemóvel e sincronizam quando voltar a haver ligação.'
      : 'Não foi possível contactar o GitHub. Tenta daqui a pouco.');
  }
}
function ghError(res) {
  if (res.status === 401) return new Error('A chave de acesso (token) é inválida ou expirou. Cria uma nova no GitHub.');
  if (res.status === 403) return new Error('A chave de acesso não tem permissão. Confirma que tem "Contents: Read and write" neste repositório.');
  if (res.status === 404) return new Error('Repositório não encontrado, ou a chave de acesso não tem acesso a ele. Confirma o utilizador e o nome do repositório.');
  return new Error(`O GitHub respondeu com um erro (${res.status}). Tenta daqui a pouco.`);
}
async function ghRead() {
  const res = await ghFetch('GET');
  if (res.status === 404) return { data: null, sha: null }; // ficheiro ainda não existe
  if (!res.ok) throw ghError(res);
  const j = await res.json();
  const parsed = safeParse(b64ToText(j.content || ''));
  return { data: parsed && parsed.app === APP_ID && parsed.data ? parsed.data : null, sha: j.sha };
}
async function ghWrite(sha) {
  const payload = { app: APP_ID, v: 1, updatedAt: Date.now(), by: local.me, data };
  const body = { message: `Provinhas: alterações de ${local.me || '?'}`, content: textToB64(JSON.stringify(payload)) };
  if (sha) body.sha = sha;
  const res = await ghFetch('PUT', body);
  if (res.status === 409 || res.status === 422) return { conflict: true }; // a outra pessoa gravou entretanto
  if (!res.ok) throw ghError(res);
  return { conflict: false };
}

async function syncNow() {
  if (!syncOn()) return;
  if (syncBusy) { syncAgain = true; return; }
  syncBusy = true;
  updateSyncBadge();
  let changedLocal = false;
  try {
    for (let attempt = 0; ; attempt++) {
      const remote = await ghRead();
      const remoteData = remote.data || emptyData();
      // 1) traz para aqui o que a outra pessoa mudou
      if (mergeInto(data, remoteData).changed) { changedLocal = true; saveData({ fromSync: true }); }
      // 2) envia o que só existe aqui
      const missingRemotely = mergeInto(remoteData, data).changed;
      if (remote.data && !missingRemotely) break;
      const w = await ghWrite(remote.sha);
      if (!w.conflict) break;
      if (attempt >= 3) throw new Error('A outra pessoa está a gravar ao mesmo tempo. Tenta outra vez daqui a pouco.');
    }
    sync.lastSync = Date.now();
    sync.lastError = '';
  } catch (e) {
    sync.lastError = e.message || 'Erro ao sincronizar.';
  } finally {
    syncBusy = false;
    saveSync();
    updateSyncBadge();
    if (changedLocal || state.tab === 'sync') softRender();
    if (syncAgain) { syncAgain = false; scheduleSync(300); }
  }
}
function scheduleSync(ms = 1200) {
  if (!syncOn()) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(syncNow, ms);
}
function updateSyncBadge() {
  const b = $('#sync-badge');
  if (!b) return;
  let text, cls = '';
  if (!syncOn()) { text = '☁️ Sem sincronização'; cls = 'off'; }
  else if (syncBusy) { text = '⏳ A sincronizar…'; }
  else if (sync.lastError) { text = navigator.onLine === false ? '📴 Offline' : '⚠️ Erro ao sincronizar'; cls = 'err'; }
  else { text = '✓ Sincronizado ' + relTime(sync.lastSync); cls = 'ok'; }
  b.textContent = text;
  b.className = 'sync-badge ' + cls;
}
/* Volta a desenhar o ecrã sem estragar o que se está a escrever */
let renderPending = false;
function softRender() {
  const el = document.activeElement;
  if (el && $('#view').contains(el) && /INPUT|TEXTAREA/.test(el.tagName)) {
    if (state.tab === 'alimentos') renderFoodList();
    else renderPending = true;
    return;
  }
  render();
}
function syncCode() {
  return 'PVS1.' + b64url(JSON.stringify({ o: sync.owner, r: sync.repo, p: sync.path, t: sync.token }));
}
function parseSyncCode(text) {
  const m = String(text || '').match(/PVS1\.([A-Za-z0-9_-]+)/);
  if (!m) return null;
  let o = null;
  try { o = safeParse(fromB64url(m[1])); } catch (e) { return null; }
  return o && o.o && o.r && o.t ? { owner: o.o, repo: o.r, path: o.p || 'dados.json', token: o.t } : null;
}
async function connectSync(cfg) {
  const prev = { ...sync };
  Object.assign(sync, cfg, { lastSync: 0, lastError: '' });
  saveSync();
  toast('A ligar ao GitHub…');
  await syncNow();
  if (sync.lastError) {
    const err = sync.lastError;
    Object.assign(sync, prev, { token: '' });
    saveSync();
    updateSyncBadge();
    render();
    alert('Não foi possível ligar:\n\n' + err);
    return false;
  }
  render();
  toast('Ligado e sincronizado ✓');
  return true;
}

/* ---------- Folha (modal) ---------- */
let sheetCleanup = null;
function openSheet(html, onMount) {
  const root = $('#sheet-root');
  root.innerHTML = `<div class="backdrop" data-close></div><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
  root.classList.add('open');
  document.body.classList.add('noscroll');
  const sheet = $('.sheet', root);
  sheet.scrollTop = 0;
  if (onMount) sheetCleanup = onMount(sheet) || null;
}
function closeSheet() {
  const root = $('#sheet-root');
  root.classList.remove('open');
  root.innerHTML = '';
  document.body.classList.remove('noscroll');
  if (typeof sheetCleanup === 'function') sheetCleanup();
  sheetCleanup = null;
}
function chips(group, options, selected, opts = {}) {
  const sel = Array.isArray(selected) ? selected : [selected];
  return `<div class="chips ${opts.cls || ''}" data-group="${group}" ${opts.multi ? 'data-multi' : ''} ${opts.optional ? 'data-optional' : ''}>
    ${options.map(o => {
      const on = sel.includes(o.id);
      return `<button type="button" class="chip ${on ? 'on' : ''}" data-value="${esc(o.id)}" aria-pressed="${on}">${o.emoji ? `<span class="ce">${o.emoji}</span>` : ''}${esc(o.name)}</button>`;
    }).join('')}
  </div>`;
}
function readChips(root, group) {
  const el = root.querySelector(`[data-group="${group}"]`);
  const on = [...el.querySelectorAll('.chip.on')].map(b => b.dataset.value);
  return el.hasAttribute('data-multi') ? on : (on[0] || '');
}
function toggleChip(chip) {
  const group = chip.parentElement;
  const multi = group.hasAttribute('data-multi');
  const optional = group.hasAttribute('data-optional');
  const wasOn = chip.classList.contains('on');
  if (!multi) group.querySelectorAll('.chip.on').forEach(c => { c.classList.remove('on'); c.setAttribute('aria-pressed', 'false'); });
  const on = (multi || optional) ? !wasOn : true;
  chip.classList.toggle('on', on);
  chip.setAttribute('aria-pressed', String(on));
  group.dispatchEvent(new CustomEvent('chipchange', { bubbles: true }));
}

/* Seletor de alimento com pesquisa */
function mountPicker(sheet, initialId, onChange) {
  const wrap = $('.picker', sheet);
  let selected = initialId || '';
  const byFood = logsByFood();
  function draw() {
    const f = selected ? foodById(selected) : null;
    if (f) {
      wrap.innerHTML = `<div class="picked"><span class="emoji">${esc(foodEmoji(f))}</span><div class="grow"><b>${esc(f.name)}</b><small>${foodSub(f, byFood)}</small></div><button type="button" class="btn small ghost" data-pick-change>Mudar</button></div>`;
      $('[data-pick-change]', wrap).onclick = () => { selected = ''; draw(); if (onChange) onChange(''); };
      return;
    }
    wrap.innerHTML = `<input type="search" placeholder="Procurar alimento…" autocomplete="off"><div class="picker-list"></div>`;
    const inp = $('input', wrap), list = $('.picker-list', wrap);
    const drawList = () => {
      const q = norm(inp.value);
      const items = allFoods().filter(f2 => !q || norm(f2.name).includes(q)).sort((a, b) => a.name.localeCompare(b.name, 'pt'));
      list.innerHTML = items.length ? items.map(f2 => {
        const st = statusOf(byFood.get(f2.id));
        return `<button type="button" class="row" data-id="${esc(f2.id)}"><span class="emoji">${esc(foodEmoji(f2))}</span><span class="grow"><b>${esc(f2.name)}</b><small>${foodSub(f2, byFood)}</small></span><span class="pill ${st.key}">${st.label}</span></button>`;
      }).join('') : '<p class="empty">Nenhum alimento encontrado.</p>';
    };
    inp.oninput = drawList;
    list.onclick = e => {
      const b = e.target.closest('button[data-id]');
      if (!b) return;
      selected = b.dataset.id;
      draw();
      if (onChange) onChange(selected);
    };
    drawList();
  }
  draw();
  return () => selected;
}

/* ---------- Registar refeição ---------- */
function openLogForm({ logId, foodId, date, meal, planId, after } = {}) {
  const ex = logId ? data.logs[logId] : null;
  const v = ex ? { ...ex } : { foodId: foodId || '', date: date || today(), meal: meal || guessMeal(), texture: '', amount: '', reaction: '', symptoms: [], notes: '' };
  if (v.date > today()) v.date = today();
  openSheet(`
    <h2>${ex ? 'Editar registo' : 'Registar refeição'}</h2>
    <div class="field"><span class="label">Alimento</span><div class="picker"></div></div>
    <div id="allergen-note"></div>
    <label class="field"><span>Data</span><input id="f-date" type="date" value="${esc(v.date)}" max="${today()}"></label>
    <div class="field"><span class="label">Refeição</span>${chips('meal', MEALS, v.meal)}</div>
    <div class="field"><span class="label">Como reagiu?</span>${chips('reaction', REACTIONS, v.reaction, { cls: 'big' })}</div>
    <div class="field"><span class="label">Quanto comeu</span>${chips('amount', AMOUNTS, v.amount, { optional: true })}</div>
    <div class="field"><span class="label">Textura</span>${chips('texture', TEXTURES, v.texture, { optional: true })}</div>
    <div class="field"><span class="label">Sintomas (se houve)</span>${chips('symptoms', SYMPTOMS, v.symptoms || [], { multi: true, cls: 'symptoms' })}</div>
    <div id="sym-note"></div>
    <label class="field"><span>Notas</span><textarea id="f-notes" placeholder="Ex.: misturado com batata, fez caretas mas pediu mais…">${esc(v.notes)}</textarea></label>
    ${ex ? `<button type="button" class="link-danger" id="f-delete">Apagar este registo</button>` : ''}
    <div class="sheet-actions">
      <button type="button" class="btn" data-close>Cancelar</button>
      <button type="button" class="btn primary" id="f-save">Guardar</button>
    </div>`, sheet => {
    const updateAllergenNote = () => {
      const fid = getFood();
      const f = fid ? foodById(fid) : null;
      const box = $('#allergen-note', sheet);
      if (!f || !f.allergen) { box.innerHTML = ''; return; }
      const a = byId(ALLERGENS, f.allergen);
      const conflict = allergenConflict(fid, $('#f-date', sheet).value || today(), logId);
      box.innerHTML = conflict
        ? `<div class="note warn">⚠️ <b>${esc(a.name)}</b> seria um alergénio novo. ${esc(conflict.other.name)} foi introduzido a ${esc(fmtDate(conflict.other.first))}; o recomendado é esperar ${conflict.days} dias entre alergénios novos.</div>`
        : `<div class="note">${a.emoji} Contém <b>${esc(a.name)}</b>. Fica atento a sintomas nas horas seguintes.</div>`;
    };
    const getFood = mountPicker(sheet, v.foodId, updateAllergenNote);
    updateAllergenNote();
    $('#f-date', sheet).addEventListener('change', updateAllergenNote);

    const symNote = () => {
      const s = readChips(sheet, 'symptoms');
      $('#sym-note', sheet).innerHTML = s.length
        ? '<div class="note danger"><b>Se houver dificuldade em respirar, inchaço da cara ou da língua, ou o bebé ficar muito mole/sonolento, liga já 112.</b> Para outros sintomas, contacta o pediatra ou o SNS 24 (808 24 24 24).</div>'
        : '';
    };
    $('[data-group="symptoms"]', sheet).addEventListener('chipchange', symNote);
    symNote();

    $('#f-save', sheet).onclick = () => {
      const fid = getFood();
      const dt = $('#f-date', sheet).value;
      const reaction = readChips(sheet, 'reaction');
      if (!fid) return toast('Escolhe o alimento');
      if (!dt) return toast('Indica a data');
      if (!reaction) return toast('Escolhe como reagiu');
      const conflict = allergenConflict(fid, dt, logId);
      if (conflict && !confirm(`${conflict.allergen.name} seria um alergénio novo e ${conflict.other.name} foi introduzido a ${fmtDate(conflict.other.first)}.\n\nO recomendado é esperar ${conflict.days} dias entre alergénios novos. Guardar na mesma?`)) return;
      const rec = {
        ...(ex || {}),
        id: logId || uid(),
        foodId: fid,
        date: dt,
        meal: readChips(sheet, 'meal'),
        reaction,
        amount: readChips(sheet, 'amount'),
        texture: readChips(sheet, 'texture'),
        symptoms: readChips(sheet, 'symptoms'),
        notes: $('#f-notes', sheet).value.trim(),
        by: (ex && ex.by) || local.me,
        createdAt: (ex && ex.createdAt) || Date.now(),
      };
      if (ex) rec.editedBy = local.me;
      putRecord('logs', rec);
      // Marca como feito no plano
      const planItem = planId ? data.plan[planId]
        : Object.values(data.plan).find(p => p && !p.deleted && !p.done && p.date === dt && p.foodId === fid);
      if (planItem && !planItem.deleted && !ex) putRecord('plan', { ...planItem, done: true, logId: rec.id });
      closeSheet();
      render();
      toast(ex ? 'Registo atualizado ✓' : 'Refeição registada ✓');
      if (after) after();
    };
    const del = $('#f-delete', sheet);
    if (del) del.onclick = () => {
      if (!confirm('Apagar este registo?')) return;
      removeRecord('logs', logId);
      Object.values(data.plan).forEach(p => { if (p && !p.deleted && p.logId === logId) putRecord('plan', { ...p, done: false, logId: '' }); });
      closeSheet();
      render();
      toast('Registo apagado');
      if (after) after();
    };
  });
}

/* ---------- Detalhe do alimento ---------- */
function openFood(id) {
  const f = foodById(id);
  const logs = (logsByFood().get(id) || []).slice().reverse();
  const st = statusOf(logs.slice().reverse());
  const a = f && f.allergen ? byId(ALLERGENS, f.allergen) : null;
  const cat = f ? byId(CATEGORIES, f.cat) : null;
  let allergenBox = '';
  if (a) {
    const info = allergenInfo()[a.id];
    allergenBox = info.status === 'reaction'
      ? `<div class="note danger">${a.emoji} <b>Alergénio: ${esc(a.name)}</b> — houve reação. Fala com o pediatra antes de voltar a oferecer.</div>`
      : info.status === 'done'
        ? `<div class="note ok">${a.emoji} <b>Alergénio: ${esc(a.name)}</b> — introduzido (${info.count} exposições sem reação). Continua a oferecer regularmente.</div>`
        : `<div class="note warn">${a.emoji} <b>Alergénio: ${esc(a.name)}</b> — ${info.count}/${ALLERGEN_TARGET} exposições sem reação.</div>`;
  }
  openSheet(`
    <div class="food-hero">
      <span class="emoji">${esc(foodEmoji(f))}</span>
      <div><h2>${esc(foodName(f))}</h2><span class="pill ${st.key}">${st.label}</span> <span class="muted small">${cat ? esc(cat.name) : ''}</span></div>
    </div>
    ${allergenBox}
    <div class="btn-row">
      <button class="btn primary" data-action="new-log" data-food="${esc(id)}" data-from-food="1">Registar</button>
      <button class="btn" data-action="plan-add" data-food="${esc(id)}" data-date="${today()}">Planear</button>
    </div>
    <div class="card" style="margin-top:16px">
      <h2>Histórico <span class="right">${logs.length}×</span></h2>
      ${logs.length ? logs.map(l => {
        const r = byId(REACTIONS, l.reaction);
        const det = [byId(MEALS, l.meal), byId(AMOUNTS, l.amount), byId(TEXTURES, l.texture)].filter(Boolean).map(x => x.name);
        const sym = (l.symptoms || []).map(s => (byId(SYMPTOMS, s) || {}).name).filter(Boolean);
        return `<button class="log-item" data-action="edit-log" data-id="${esc(l.id)}" data-food="${esc(id)}">
          <span class="react">${r ? r.emoji : '•'}</span>
          <span class="grow"><b>${esc(fmtDay(l.date))}</b> · ${r ? esc(r.name) : ''}
            <small>${esc(det.join(' · '))}${l.by ? ' · por ' + esc(l.by) : ''}</small>
            ${sym.length ? `<small class="sym">Sintomas: ${esc(sym.join(', '))}</small>` : ''}
            ${l.notes ? `<small>“${esc(l.notes)}”</small>` : ''}
          </span>
        </button>`;
      }).join('') : '<p class="empty">Ainda não foi provado.</p>'}
    </div>
    ${f && f.custom ? `<button class="link-danger" data-action="delete-food" data-id="${esc(id)}">Apagar este alimento</button>` : ''}
    <div class="sheet-end"></div>`);
}

/* ---------- Adicionar alimento ---------- */
function openAddFood() {
  openSheet(`
    <h2>Novo alimento</h2>
    <label class="field"><span>Nome</span><input id="nf-name" placeholder="Ex.: Pescada com batata" maxlength="40"></label>
    <div class="field"><span class="label">Categoria</span>${chips('cat', CATEGORIES, 'legumes')}</div>
    <div class="field"><span class="label">Contém algum alergénio?</span>${chips('allergen', ALLERGENS, '', { optional: true })}</div>
    <label class="field"><span>Emoji (opcional)</span><input id="nf-emoji" maxlength="4" placeholder="🍽️"></label>
    <div class="sheet-actions">
      <button type="button" class="btn" data-close>Cancelar</button>
      <button type="button" class="btn primary" id="nf-save">Adicionar</button>
    </div>`, sheet => {
    $('#nf-save', sheet).onclick = () => {
      const name = $('#nf-name', sheet).value.trim();
      if (!name) return toast('Escreve o nome do alimento');
      if (allFoods().some(f => norm(f.name) === norm(name))) return toast('Esse alimento já existe');
      const rec = { id: 'c:' + uid(), name, cat: readChips(sheet, 'cat') || 'outros', allergen: readChips(sheet, 'allergen'), emoji: $('#nf-emoji', sheet).value.trim(), createdAt: Date.now(), by: local.me };
      putRecord('foods', rec);
      closeSheet();
      render();
      toast('Alimento adicionado ✓');
      openFood(rec.id);
    };
  });
}

/* ---------- Planear ---------- */
function openPlanAdd({ date, foodId } = {}) {
  openSheet(`
    <h2>Planear refeição</h2>
    <label class="field"><span>Dia</span><input id="p-date" type="date" value="${esc(date || today())}"></label>
    <div class="field"><span class="label">Refeição</span>${chips('meal', MEALS, 'almoco')}</div>
    <div class="field"><span class="label">Alimento</span><div class="picker"></div></div>
    <div id="p-note"></div>
    <div class="sheet-actions">
      <button type="button" class="btn" data-close>Cancelar</button>
      <button type="button" class="btn primary" id="p-save">Adicionar ao plano</button>
    </div>`, sheet => {
    const note = () => {
      const fid = getFood();
      const f = fid ? foodById(fid) : null;
      const d = $('#p-date', sheet).value || today();
      const c = f && f.allergen ? (allergenConflict(fid, d) || (planAllergenClash({ id: '', foodId: fid, date: d }) ? { other: { name: 'outro alergénio planeado' }, days: settings().allergenDays } : null)) : null;
      $('#p-note', sheet).innerHTML = c ? `<div class="note warn">⚠️ Alergénio novo perto de ${esc(c.other.name)}. O recomendado é esperar ${c.days} dias entre alergénios novos.</div>` : '';
    };
    const getFood = mountPicker(sheet, foodId, note);
    $('#p-date', sheet).addEventListener('change', note);
    note();
    $('#p-save', sheet).onclick = () => {
      const fid = getFood();
      const d = $('#p-date', sheet).value;
      if (!fid) return toast('Escolhe o alimento');
      if (!d) return toast('Escolhe o dia');
      putRecord('plan', { id: uid(), date: d, meal: readChips(sheet, 'meal'), foodId: fid, done: false, createdAt: Date.now(), by: local.me });
      closeSheet();
      state.weekStart = mondayOf(d);
      render();
      toast('Adicionado ao plano ✓');
    };
  });
}
function openPlanItem(id) {
  const p = data.plan[id];
  if (!p || p.deleted) return;
  const f = foodById(p.foodId);
  const meal = byId(MEALS, p.meal);
  openSheet(`
    <div class="food-hero">
      <span class="emoji">${esc(foodEmoji(f))}</span>
      <div><h2>${esc(foodName(f))}</h2><span class="muted">${esc(fmtDate(p.date, { weekday: 'long', day: 'numeric', month: 'long' }))}${meal ? ' · ' + esc(meal.name) : ''}</span></div>
    </div>
    ${p.done ? '<div class="note ok">✓ Já foi registado.</div>' : ''}
    ${!p.done && p.date <= today() ? `<button class="btn primary block" data-action="plan-log" data-id="${esc(id)}">Registar como comeu</button>` : ''}
    ${p.done && p.logId && data.logs[p.logId] && !data.logs[p.logId].deleted ? `<button class="btn block" data-action="edit-log" data-id="${esc(p.logId)}">Ver registo</button>` : ''}
    <button class="btn block" data-action="open-food" data-id="${esc(p.foodId)}">Ver alimento</button>
    ${!p.done ? `<button class="btn block" data-action="plan-toggle" data-id="${esc(id)}">Marcar como feito (sem registo)</button>` : `<button class="btn block" data-action="plan-toggle" data-id="${esc(id)}">Desmarcar</button>`}
    <button class="link-danger" data-action="plan-remove" data-id="${esc(id)}">Remover do plano</button>
    <div class="sheet-end"></div>`);
}

/* ---------- Boas-vindas ---------- */
function openWelcome() {
  const b = baby();
  openSheet(`
    <h2>Bem-vindo à Provinhas 🥄</h2>
    <p class="muted">Registem juntos os alimentos que o bebé vai provando, os alergénios e o plano da semana.</p>
    <label class="field"><span>Como te chamas?</span><input id="w-me" placeholder="Ex.: Mãe, Pai, Ana…" autocomplete="given-name"></label>
    <div class="two">
      <label class="field"><span>Nome do bebé</span><input id="w-baby" value="${esc(b.name)}" placeholder="Opcional"></label>
      <label class="field"><span>Nascimento</span><input id="w-birth" type="date" value="${esc(b.birth)}" max="${today()}"></label>
    </div>
    <p class="small muted">Se a outra pessoa já usa a app, basta escreveres o teu nome e depois colar o código de ligação dela em <b>Sincronizar</b>.</p>
    <div class="sheet-actions"><button type="button" class="btn primary" id="w-save">Começar</button></div>`, sheet => {
    $('#w-save', sheet).onclick = () => {
      const me = $('#w-me', sheet).value.trim();
      if (!me) return toast('Escreve o teu nome');
      local.me = me.slice(0, 40);
      saveLocal();
      const name = $('#w-baby', sheet).value.trim().slice(0, 40), birth = $('#w-birth', sheet).value;
      if (name || birth) setMeta('baby', { name, birth });
      closeSheet();
      render();
    };
  });
  // Sem fechar ao tocar fora: o nome é necessário
  $('#sheet-root .backdrop').removeAttribute('data-close');
}

/* ---------- Ações ---------- */
const ACTIONS = {
  'new-log': d => {
    const after = d.fromFood ? () => openFood(d.food) : null;
    openLogForm({ foodId: d.food, after });
  },
  'edit-log': d => openLogForm({ logId: d.id, after: d.food ? () => openFood(d.food) : null }),
  'open-food': d => openFood(d.id),
  'allergen': d => {
    state.tab = 'alimentos';
    state.filter = 'allergens';
    state.search = '';
    const a = byId(ALLERGENS, d.id);
    if (a) state.search = '';
    render();
    window.scrollTo(0, 0);
  },
  'filter': d => { state.filter = d.id; render(); },
  'add-food': () => openAddFood(),
  'delete-food': d => {
    const n = (logsByFood().get(d.id) || []).length;
    if (!confirm(n ? `Este alimento tem ${n} registo(s). Apagar o alimento e os registos?` : 'Apagar este alimento?')) return;
    activeLogs().filter(l => l.foodId === d.id).forEach(l => removeRecord('logs', l.id));
    Object.values(data.plan).forEach(p => { if (p && !p.deleted && p.foodId === d.id) removeRecord('plan', p.id); });
    removeRecord('foods', d.id);
    closeSheet();
    render();
    toast('Alimento apagado');
  },
  'goto-plan': () => { state.tab = 'plano'; state.weekStart = mondayOf(today()); render(); window.scrollTo(0, 0); },
  'week': d => {
    const delta = Number(d.delta);
    state.weekStart = delta === 0 ? mondayOf(today()) : addDays(state.weekStart, delta);
    render();
  },
  'plan-add': d => openPlanAdd({ date: d.date, foodId: d.food }),
  'plan-item': d => openPlanItem(d.id),
  'plan-log': d => {
    const p = data.plan[d.id];
    if (p) openLogForm({ foodId: p.foodId, date: p.date, meal: p.meal, planId: p.id });
  },
  'plan-toggle': d => {
    const p = data.plan[d.id];
    if (!p) return;
    putRecord('plan', { ...p, done: !p.done });
    closeSheet();
    render();
  },
  'plan-remove': d => {
    removeRecord('plan', d.id);
    closeSheet();
    render();
    toast('Removido do plano');
  },
  'sync-badge': () => {
    state.tab = 'sync';
    render();
    window.scrollTo(0, 0);
    syncNow();
  },
  'sync-now': () => syncNow(),
  'sync-connect': async () => {
    const owner = $('#sync-owner').value.trim().replace(/^@/, '');
    const repo = $('#sync-repo').value.trim();
    const token = $('#sync-token').value.trim();
    if (!owner || !repo || !token) return toast('Preenche os três campos');
    await connectSync({ owner, repo, token, path: 'dados.json' });
  },
  'sync-paste': async () => {
    const cfg = parseSyncCode($('#sync-code-in').value);
    if (!cfg) return alert('Esse código não é válido. Confirma que copiaste a mensagem toda (começa por PVS1.).');
    await connectSync(cfg);
  },
  'sync-code': async () => {
    const text = `🥄 Código de ligação da Provinhas. Abre a app → Sincronizar, e cola esta mensagem em "Ligar com código":\n\n${syncCode()}`;
    if (navigator.share) {
      try { await navigator.share({ text }); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    await copy(text);
  },
  'sync-disconnect': () => {
    if (!confirm('Desligar a sincronização neste telemóvel? Os dados ficam neste telemóvel e no GitHub, mas deixam de se atualizar aqui.')) return;
    Object.assign(sync, { token: '', lastSync: 0, lastError: '' });
    saveSync();
    render();
    toast('Sincronização desligada');
  },
  'import-file': () => $('#import-input').click(),
  'save-settings': () => {
    const me = $('#set-me').value.trim();
    if (!me) return toast('Escreve o teu nome');
    local.me = me.slice(0, 40);
    saveLocal();
    const b = baby();
    const name = $('#set-baby').value.trim().slice(0, 40), birth = $('#set-birth').value;
    if (name !== b.name || birth !== b.birth) setMeta('baby', { name, birth });
    const days = Math.min(14, Math.max(1, parseInt($('#set-days').value, 10) || 3));
    if (days !== settings().allergenDays) setMeta('settings', { allergenDays: days });
    render();
    toast('Definições guardadas ✓');
  },
  'backup': () => downloadFile(fileName(), JSON.stringify(exportPayload(), null, 1)),
  'wipe': () => {
    const msg = syncOn()
      ? 'Apagar os dados deste telemóvel e desligar a sincronização? Os dados no GitHub e no outro telemóvel não são afetados.'
      : 'Apagar TODOS os dados deste telemóvel? Isto não pode ser desfeito.';
    if (!confirm(msg)) return;
    localStorage.removeItem(DATA_KEY);
    data = emptyData();
    Object.assign(sync, { token: '', lastSync: 0, lastError: '' });
    saveSync();
    render();
    toast('Dados apagados deste telemóvel');
  },
};
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast('Copiado ✓ Cola numa mensagem para a outra pessoa');
  } catch (e) {
    openSheet(`<h2>Copiar código</h2><p class="muted small">Seleciona o texto e copia.</p><textarea class="code" readonly style="min-height:200px">${esc(text)}</textarea><div class="sheet-actions"><button class="btn" data-close>Fechar</button></div>`,
      sheet => { const t = $('textarea', sheet); t.focus(); t.select(); });
  }
}

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

/* ---------- Eventos ---------- */
document.addEventListener('click', e => {
  const chip = e.target.closest('.chips .chip');
  if (chip) { toggleChip(chip); return; }
  const tab = e.target.closest('[data-tab]');
  if (tab) {
    state.tab = tab.dataset.tab;
    if (state.tab === 'plano') state.weekStart = mondayOf(today());
    render();
    window.scrollTo(0, 0);
    return;
  }
  if (e.target.closest('[data-close]')) { closeSheet(); return; }
  const a = e.target.closest('[data-action]');
  if (!a) return;
  const fn = ACTIONS[a.dataset.action];
  if (!fn) return;
  // Ações dentro de uma folha que abrem outra folha substituem a atual
  fn(a.dataset, a, e);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#sheet-root').classList.contains('open') && local.me) closeSheet(); });

// Se a app estiver aberta noutro separador, mantém os dados sincronizados
window.addEventListener('storage', e => {
  if (e.key === DATA_KEY) { data = loadData(); render(); }
});
// Atualiza "hoje" quando a app volta ao primeiro plano noutro dia
let lastDay = today();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  if (today() !== lastDay) { lastDay = today(); state.weekStart = mondayOf(lastDay); render(); }
  syncNow();
});
// Sincroniza ao voltar a ter internet e a cada minuto com a app aberta
window.addEventListener('online', () => syncNow());
setInterval(() => {
  if (document.visibilityState === 'visible') syncNow();
  else updateSyncBadge();
}, 60000);
// Desenho adiado enquanto se escrevia num campo
$('#view').addEventListener('focusout', () => setTimeout(() => {
  const el = document.activeElement;
  if (renderPending && !(el && $('#view').contains(el) && /INPUT|TEXTAREA/.test(el.tagName))) render();
}, 400));

/* ---------- Arranque ---------- */
render();
if (!local.me) openWelcome();
syncNow();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
