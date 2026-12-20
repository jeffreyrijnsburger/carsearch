import * as D from './data.js';
import { buildPrompt, summary, bounds, modelsOf } from './prompt.js';
import { h, $, store } from './dom.js';
import { createResults } from './list.js';

const clone = (x) => JSON.parse(JSON.stringify(x));
/* ---------- state ---------- */

const LISTS = { fuel: D.FUELS, body: D.BODIES, color: D.COLORS, cond: D.CONDITIONS, sellerExtra: D.SELLER_EXTRAS, countries: D.COUNTRIES, sites: D.SITES };
const SINGLES = { gear: D.GEARS, doors: D.DOORS, seats: D.SEATS, drive: D.DRIVES, euro: D.EUROS, apk: D.APKS, seller: D.SELLERS, radius: D.RADII, since: D.SINCE, sort: D.SORTS, sort2: [[''], ...D.SORTS], count: D.COUNTS.map((c) => [c]), format: D.FORMATS };
const NUMBERS = ['priceMin', 'priceMax', 'yearMin', 'yearMax', 'kmMin', 'kmMax', 'hpMin', 'hpMax', 'tow', 'range', 'soh'];
const FLAGS = ['flex', 'rdw', 'costs'];
const OPTION_IDS = D.OPTION_GROUPS.flatMap((g) => g[3].map((o) => o[0]));

// Saved searches and shared links come from outside, so keep only known values.
function clean(raw) {
  const s = clone(D.DEFAULTS);
  if (!raw || typeof raw !== 'object') return s;
  const text = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
  if (Array.isArray(raw.cars) && raw.cars.length) {
    s.cars = raw.cars.slice(0, 8).map((c) => {
      const make = c && (c.make === 'other' || Object.hasOwn(D.MAKES, c.make)) ? c.make : '';
      const known = D.MAKES[make] || [], old = text(c?.model, 60); // saves from before several models were possible
      const picked = Array.isArray(c?.models) ? c.models : [old];
      return { make, models: known.filter((m) => picked.includes(m)), other: text(c?.other, 160) || (known.includes(old) ? '' : old), trim: text(c?.trim, 60) };
    });
  }
  for (const [k, list] of Object.entries(LISTS)) if (Array.isArray(raw[k])) s[k] = list.map((x) => x[0]).filter((id) => raw[k].includes(id));
  for (const [k, list] of Object.entries(SINGLES)) if (list.some((x) => x[0] === raw[k])) s[k] = raw[k];
  for (const k of NUMBERS) if (/^\d{1,9}$/.test(raw[k] ?? '')) s[k] = String(raw[k]);
  for (const k of FLAGS) if (typeof raw[k] === 'boolean') s[k] = raw[k];
  if (raw.opts && typeof raw.opts === 'object') for (const id of OPTION_IDS) if (['must', 'nice'].includes(raw.opts[id])) s.opts[id] = raw.opts[id];
  s.exclude = text(raw.exclude, 300); s.place = text(raw.place, 80); s.notes = text(raw.notes, 2000);
  return s;
}

const changed = (s) => Object.fromEntries(Object.entries(s).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(D.DEFAULTS[k])));
const encode = (o) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const decode = (t) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))));

const lang = document.documentElement.lang === 'en' ? 'en' : 'nl'; // each language has its own address
let state = clean(null);
try { state = clean(JSON.parse(store.get('carsearch') || 'null')); } catch { /* ignore a damaged save */ }

function readLink() {
  const m = location.hash.match(/^#f\.([\w-]+)$/);
  if (!m) return false;
  try { state = clean(decode(m[1])); } catch { return false; }
  history.replaceState(null, '', location.pathname);
  return true;
}
readLink();

const t = D.UI[lang];
const open = new Set(['car', 'basics', 'fuel', 'result']);
let warnings = [];

/* ---------- form controls ---------- */

const tr = (row) => row[lang === 'nl' ? 1 : 2];
let uid = 0;

function field(labelText, control, extraClass = '') {
  const id = `f${++uid}`;
  control.id = id;
  return h('div', { class: `field ${extraClass}` }, h('label', { for: id }, labelText), control);
}

function group(labelText, ...kids) {
  const id = `g${++uid}`;
  return h('div', { class: 'group', role: 'group', 'aria-labelledby': id }, h('div', { class: 'label', id }, labelText), ...kids);
}

const textInput = (key, placeholder, max) => h('input', { type: 'text', value: state[key], placeholder, maxlength: max, autocomplete: 'off', oninput: (e) => { state[key] = e.target.value; update(); } });

function numberInput(key, { grouped = true, suggest = [], max = 9 } = {}) {
  const nf = new Intl.NumberFormat(lang === 'nl' ? 'nl-NL' : 'en-GB', { useGrouping: grouped });
  const show = () => (state[key] === '' ? '' : nf.format(Number(state[key])));
  const listId = suggest.length ? `l${++uid}` : null;
  const input = h('input', {
    type: 'text', inputmode: 'numeric', autocomplete: 'off', value: show(), list: listId, maxlength: max + 3,
    oninput: (e) => { state[key] = e.target.value.replace(/\D/g, '').slice(0, max).replace(/^0+(?=\d)/, ''); update(); },
    onblur: (e) => { e.target.value = show(); },
  });
  return [input, listId && h('datalist', { id: listId }, suggest.map((v) => h('option', { value: nf.format(v) })))];
}

function range(labelText, min, max, opts) {
  const warn = h('p', { class: 'hint warn', hidden: true }, t.swapped);
  warnings.push(() => { warn.hidden = !bounds(state[min], state[max])[2]; });
  const side = (key, l) => { const [input, list] = numberInput(key, opts); const f = field(l, input); if (list) f.append(list); return f; };
  return group(labelText, h('div', { class: 'pair' }, side(min, t.from), side(max, t.to)), warn);
}

function single(labelText, key, opts) {
  const [input, list] = numberInput(key, opts);
  const f = field(labelText, input); if (list) f.append(list);
  return f;
}

function select(labelText, key, rows, first) {
  const s = h('select', { onchange: (e) => { state[key] = e.target.value; update(); } },
    first != null && h('option', { value: '' }, first), rows.map((r) => h('option', { value: r[0] }, r.length > 2 ? tr(r) : r[0])));
  s.value = state[key];
  return field(labelText, s);
}

function checks(labelText, key, rows, { name = tr, after } = {}) {
  return group(labelText, h('div', { class: 'chips' }, rows.map((r) => h('label', { class: 'chip' },
    h('input', {
      type: 'checkbox', checked: state[key].includes(r[0]), onchange: (e) => {
        state[key] = e.target.checked ? [...state[key], r[0]] : state[key].filter((x) => x !== r[0]);
        after?.(r[0], e.target.checked); update();
      },
    }), h('span', {}, name(r))))));
}

function radios(labelText, key, rows) {
  const nm = `r${++uid}`;
  return group(labelText, h('div', { class: 'chips' }, rows.map((r) => h('label', { class: 'chip' },
    h('input', { type: 'radio', name: nm, checked: state[key] === r[0], onchange: () => { state[key] = r[0]; update(); } }), h('span', {}, tr(r))))));
}

const toggle = (key, text) => h('label', { class: 'check' },
  h('input', { type: 'checkbox', checked: state[key], onchange: (e) => { state[key] = e.target.checked; update(); } }), h('span', {}, text));

function optionChip(o) {
  const tag = h('span', { class: 'tag' });
  const b = h('button', { type: 'button', class: 'chip-btn', onclick: () => {
    const next = { undefined: 'must', must: 'nice', nice: undefined }[state.opts[o[0]]];
    if (next) state.opts[o[0]] = next; else delete state.opts[o[0]];
    paint(); update();
  } }, tr(o), tag);
  const paint = () => {
    const v = state.opts[o[0]];
    b.dataset.state = v || '';
    tag.textContent = v ? t[v] : '';
    b.setAttribute('aria-label', `${tr(o)}: ${v ? t[v] : t.off}`);
  };
  paint();
  return b;
}

function carRows() {
  const wrap = h('div', { class: 'cars' });
  const draw = (focusLast) => {
    wrap.replaceChildren(...state.cars.map((car, idx) => {
      const typed = (key, placeholder, max) => h('input', { type: 'text', value: car[key], placeholder, maxlength: max, autocomplete: 'off', oninput: (e) => { car[key] = e.target.value; update(); } });
      const picker = h('div', { class: 'models' });
      const fill = () => {
        const known = D.MAKES[car.make];
        const [label, hint] = known ? [t.otherModel, t.otherModelPh] : car.make ? [t.makeModel, t.makeModelPh] : [t.model, t.anyModel];
        picker.replaceChildren(...(known ? [group(t.models, h('div', { class: 'chips' }, known.map((m) => h('label', { class: 'chip' },
          h('input', { type: 'checkbox', checked: car.models.includes(m), onchange: (e) => { car.models = known.filter((x) => (x === m ? e.target.checked : car.models.includes(x))); update(); } }), h('span', {}, m)))),
        h('p', { class: 'hint' }, t.modelsHelp))] : []), field(label, typed('other', hint, 160)));
      };
      const make = h('select', { onchange: (e) => { car.make = e.target.value; car.models = []; car.other = ''; fill(); update(); } },
        h('option', { value: '' }, t.anyMake), Object.keys(D.MAKES).map((m) => h('option', { value: m }, m)), h('option', { value: 'other' }, t.otherMake));
      make.value = car.make;
      fill();
      return h('div', { class: 'car', role: 'group', 'aria-label': `${t.sCar} ${idx + 1}` },
        h('div', { class: 'car-top' }, field(t.make, make), field(t.trim, typed('trim', t.trimPh, 60)),
          state.cars.length > 1 && h('button', { type: 'button', class: 'remove', 'aria-label': `${t.removeCar} ${idx + 1}`, title: t.removeCar, onclick: () => { state.cars.splice(idx, 1); draw(true); update(); } }, '×')), picker);
    }), state.cars.length < 8 && h('button', { type: 'button', class: 'link', onclick: () => { state.cars.push(clone(D.DEFAULTS.cars[0])); draw(true); update(); } }, t.addCar));
    if (focusLast) wrap.querySelector('.car:last-of-type select')?.focus();
  };
  draw(false);
  return wrap;
}

/* ---------- sections ---------- */

const years = () => { const y = new Date().getFullYear(); return Array.from({ length: 20 }, (_, k) => y - k); };
const filled = (...keys) => keys.filter((k) => (Array.isArray(state[k]) ? state[k].length : state[k] !== '')).length;
const differs = (...keys) => keys.filter((k) => JSON.stringify(state[k]) !== JSON.stringify(D.DEFAULTS[k])).length;

const SECTIONS = [
  ['car', 'sCar', () => state.cars.reduce((n, c) => n + (modelsOf(c).length || (c.make || c.trim ? 1 : 0)), 0) + filled('exclude'),
    () => [carRows(), field(t.exclude, textInput('exclude', t.excludePh, 300))]],
  ['basics', 'sBasics', () => filled('priceMin', 'priceMax', 'yearMin', 'yearMax', 'kmMin', 'kmMax'), () => [h('div', { class: 'trio' },
    range(`${t.price} (€)`, 'priceMin', 'priceMax', { suggest: [2500, 5000, 7500, 10000, 12500, 15000, 20000, 25000, 30000, 40000, 50000] }),
    range(t.year, 'yearMin', 'yearMax', { grouped: false, suggest: years(), max: 4 }),
    range(t.km, 'kmMin', 'kmMax', { suggest: [25000, 50000, 75000, 100000, 125000, 150000, 200000, 250000] }))]],
  ['fuel', 'sFuel', () => state.fuel.length + filled('gear'), () => [checks(t.fuel, 'fuel', D.FUELS), radios(t.gear, 'gear', D.GEARS)]],
  ['body', 'sBody', () => state.body.length + state.color.length + filled('doors', 'seats'), () => [checks(t.body, 'body', D.BODIES),
    h('div', { class: 'cols' }, select(t.doors, 'doors', D.DOORS), select(t.seats, 'seats', D.SEATS)), checks(t.color, 'color', D.COLORS)]],
  ['engine', 'sEngine', () => filled('hpMin', 'hpMax', 'drive', 'tow', 'euro', 'range', 'soh'), () => [
    range(t.hp, 'hpMin', 'hpMax', { suggest: [75, 100, 125, 150, 200, 250, 300], max: 4 }),
    h('div', { class: 'cols' }, select(t.drive, 'drive', D.DRIVES), select(t.euro, 'euro', D.EUROS),
      single(t.tow, 'tow', { suggest: [750, 1000, 1250, 1500, 1800, 2000, 2500, 3500], max: 4 }),
      single(t.range, 'range', { suggest: [200, 250, 300, 350, 400, 450, 500], max: 4 }),
      single(t.soh, 'soh', { suggest: [80, 85, 90, 95], max: 2 }))]],
  ['opts', 'sOpts', () => Object.keys(state.opts).length, () => [h('p', { class: 'hint' }, t.optsHelp),
    ...D.OPTION_GROUPS.map((g) => group(tr(g), h('div', { class: 'chips' }, g[3].map(optionChip))))]],
  ['cond', 'sCond', () => state.cond.length + filled('apk'), () => [checks(t.cond, 'cond', D.CONDITIONS), h('div', { class: 'cols' }, select(t.apk, 'apk', D.APKS))]],
  ['seller', 'sSeller', () => state.sellerExtra.length + filled('seller'), () => [radios(t.seller, 'seller', D.SELLERS), checks(t.sellerExtra, 'sellerExtra', D.SELLER_EXTRAS)]],
  ['place', 'sPlace', () => filled('place', 'radius', 'since') + differs('countries'), () => {
    const warn = h('p', { class: 'hint warn', hidden: true }, t.radiusNeedsPlace);
    warnings.push(() => { warn.hidden = !((state.radius || state.sort === 'distance' || state.sort2 === 'distance') && !state.place.trim()); });
    return [h('div', { class: 'cols' }, field(t.place, textInput('place', t.placePh, 80)), select(t.radius, 'radius', D.RADII), select(t.since, 'since', D.SINCE)), warn,
      checks(t.countries, 'countries', D.COUNTRIES, { after: (id, on) => {
        const site = D.COUNTRY_SITE[id]; if (!site) return;
        state.sites = state.sites.filter((x) => x !== site).concat(on ? site : []);
        redraw('sites');
      } })];
  }],
  ['sites', 'sSites', () => state.sites.length, () => {
    const warn = h('p', { class: 'hint warn', hidden: true }, t.sitesNone);
    warnings.push(() => { warn.hidden = state.sites.length > 0; });
    return [checks(t.sites, 'sites', D.SITES, { name: (r) => r[1] }), warn];
  }],
  ['result', 'sResult', () => 0, () => [h('div', { class: 'cols' }, select(t.sort, 'sort', D.SORTS), select(t.sort2, 'sort2', D.SORTS, t.none),
    select(t.count, 'count', D.COUNTS.map((c) => [c])), select(t.format, 'format', D.FORMATS)),
  h('div', { class: 'checks' }, toggle('flex', t.flex), toggle('rdw', t.rdw), toggle('costs', t.costs))]],
  ['notes', 'sNotes', () => (state.notes.trim() ? 1 : 0), () => [field(t.notes, h('textarea', { rows: 3, maxlength: 2000, placeholder: t.notesPh, value: state.notes, oninput: (e) => { state.notes = e.target.value; update(); } }))]],
];

// Which filters belong to which part of the form, so one part can be cleared
const KEYS = {
  car: ['cars', 'exclude'], basics: ['priceMin', 'priceMax', 'yearMin', 'yearMax', 'kmMin', 'kmMax'], fuel: ['fuel', 'gear'], body: ['body', 'color', 'doors', 'seats'],
  engine: ['hpMin', 'hpMax', 'drive', 'tow', 'euro', 'range', 'soh'], opts: ['opts'], cond: ['cond', 'apk'], seller: ['seller', 'sellerExtra'],
  place: ['place', 'radius', 'since', 'countries'], sites: ['sites'], result: ['sort', 'sort2', 'count', 'format', 'flex', 'rdw', 'costs'], notes: ['notes'],
};
const HAS_DEFAULTS = ['sites', 'result']; // these go back to the standard choice instead of to empty

function clearPart(id) {
  const before = state, next = clone(state);
  if (id === 'place') next.sites = next.sites.filter((x) => !state.countries.some((c) => D.COUNTRY_SITE[c] === x)); // came along with the country
  for (const k of KEYS[id]) next[k] = clone(D.DEFAULTS[k]);
  state = next; draw();
  parts[id].querySelector('summary').focus({ preventScroll: true });
  toast(HAS_DEFAULTS.includes(id) ? t.partRestored : t.partCleared, () => { state = before; draw(); });
}

const parts = {};
const badges = {};
const bodies = {};

function drawForm() {
  warnings = [];
  $('filters').replaceChildren(...SECTIONS.map(([id, title, , build]) => {
    badges[id] = h('span', { class: 'badge' });
    bodies[id] = h('div', { class: 'body' }, build());
    const d = h('details', { open: open.has(id), 'data-section': id, ontoggle: () => { if (d.open) open.add(id); else open.delete(id); } },
      h('summary', {}, h('h2', {}, t[title]), badges[id]), bodies[id]);
    const word = HAS_DEFAULTS.includes(id) ? t.restore : t.clear;
    parts[id] = h('div', { class: HAS_DEFAULTS.includes(id) ? 'part wide' : 'part' }, d, h('button', { type: 'button', class: 'clear', 'aria-label': `${word}: ${t[title]}`, onclick: () => clearPart(id) }, word));
    return parts[id];
  }));
}

function redraw(id) {
  bodies[id]?.replaceChildren(...SECTIONS.find((x) => x[0] === id)[3]());
}

/* ---------- page ---------- */

function update() {
  const any = Object.keys(changed(state)).length > 0;
  if (any) store.set('carsearch', JSON.stringify(state)); else store.remove('carsearch'); // nothing chosen, nothing kept
  for (const b of document.querySelectorAll('[data-reset]')) b.hidden = !any;
  const line = summary(state, lang);
  const known = results.cars();
  $('known').hidden = !known.length;
  for (const r of document.querySelectorAll('[name="mode"]')) r.checked = r.value === mode;
  $('prompt').textContent = buildPrompt(state, lang, { known, mode: known.length ? mode : 'new' });
  $('count').textContent = known.length ? String(known.filter((c) => !c.hidden).length) : '';
  for (const e of document.querySelectorAll('[data-summary]')) e.textContent = line;
  for (const [id, , count] of SECTIONS) { const n = count(); badges[id].textContent = n ? t.chosen(n) : ''; parts[id].classList.toggle('chosen', differs(...KEYS[id]) > 0); }
  warnings.forEach((f) => f());
}

function draw() {
  $('presets').replaceChildren(...D.PRESETS.map((p) => h('button', { type: 'button', class: 'preset', onclick: () => replaceState({ ...clone(D.DEFAULTS), ...clone(p[2]) }, t.presetDone) }, p[lang === 'nl' ? 0 : 1])));
  drawForm();
  results.draw(lang);
  update();
}

let toastTimer;
function toast(text, undo) {
  const box = $('toast');
  box.replaceChildren(h('span', {}, text), undo ? h('button', { type: 'button', onclick: () => { undo(); box.classList.remove('show'); } }, t.undo) : '');
  box.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.remove('show'), undo ? 8000 : 4000);
}

function replaceState(next, message) {
  const before = state;
  state = clean(next);
  for (const [id, , count] of SECTIONS) if (count() && id !== 'sites') open.add(id);
  draw();
  toast(message, () => { state = before; draw(); });
}

async function copy(text, done) {
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch {
    const area = h('textarea', { class: 'offscreen', readonly: true, value: text });
    document.body.append(area); area.select();
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    area.remove();
  }
  toast(ok ? done : t.copyFail);
  return ok;
}

let mode = ['both', 'new', 'check'].includes(store.get('carsearch-mode')) ? store.get('carsearch-mode') : 'both';
for (const r of document.querySelectorAll('[name="mode"]')) r.addEventListener('change', () => { mode = r.value; store.set('carsearch-mode', mode); update(); });

const results = createResults({ toast, copy, changed: () => update(), checkPrompt: () => buildPrompt(state, lang, { known: results.cars(), mode: 'check' }), processed: () => setCopied(false) });

// After copying, the next step gets its own button. The history entry remembers it, because a phone often reloads the page when you come back from your agent.
function setCopied(on) {
  if (on !== Boolean(history.state?.copied)) history.replaceState(on ? { copied: true } : null, '');
  for (const e of document.querySelectorAll('[data-next]')) e.hidden = !on;
  document.querySelector('.bar [href="#result"]').hidden = on;
}

function show(view, focus) {
  for (const v of ['search', 'results']) $(v).hidden = v !== view;
  for (const a of document.querySelectorAll('.nav [data-view]')) if (a.dataset.view === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  document.querySelector('.langs a:not([aria-current])').hash = view === 'results' ? 'results' : '';
  document.body.dataset.view = view;
  if (focus) { scrollTo(0, 0); // On a phone, the text box would open the keyboard.
    if (view === 'results') $(matchMedia('(pointer: coarse)').matches ? 'process' : 'answer').focus({ preventScroll: true }); }
}

const copyPrompt = () => { update(); setCopied(true); return copy($('prompt').textContent, t.copied); };

for (const b of document.querySelectorAll('[data-copy]')) b.addEventListener('click', copyPrompt);
$('agents').append(...D.AGENTS.map(([name, url]) => h('a', { href: url, target: '_blank', rel: 'noopener noreferrer', onclick: copyPrompt }, name)));
$('share').addEventListener('click', () => copy(`${location.origin}${location.pathname}#f.${encode(changed(state))}`, t.shared));
for (const b of document.querySelectorAll('[data-reset]')) b.addEventListener('click', () => replaceState(null, t.resetDone));
addEventListener('hashchange', () => {
  if (readLink()) { draw(); show('search', true); } else if (location.hash === '#results') show('results', true); else if (location.hash === '#search') show('search', true);
});

// Another tab or the privacy page changed what is stored: read it again before this tab overwrites it.
let stale = false;
const refresh = () => { if (stale && !document.hidden) location.reload(); };
addEventListener('storage', (e) => { if (e.key === null || ['carsearch', 'carsearch-results'].includes(e.key)) stale = true; });
addEventListener('focus', refresh);
document.addEventListener('visibilitychange', refresh);
addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });

draw();
setCopied(Boolean(history.state?.copied));
show(location.hash === '#results' ? 'results' : 'search');
