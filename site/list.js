// The Results page: paste an answer, see one list of cars.
import * as D from './data.js';
import { h, $, store } from './dom.js';
import { ACTIVE, cleanDb, dutchPlate, emptyDb, exportAnswer, merge, overall, parseAnswer } from './results.js';

const KEY = 'carsearch-results';
const VIEWS = [['active', 'vActive'], ['star', 'vStar'], ['sold', 'vSold'], ['hidden', 'vHidden']];
const inView = {
  active: (c) => !c.hidden && ACTIVE.includes(overall(c)),
  star: (c) => !c.hidden && c.star,
  sold: (c) => !c.hidden && !ACTIVE.includes(overall(c)),
  hidden: (c) => c.hidden,
};

export function createResults({ toast, copy, changed, checkPrompt }) {
  let db = emptyDb();
  try { db = cleanDb(JSON.parse(store.get(KEY) || 'null')); } catch { /* damaged save: start empty */ }
  let lang = 'nl', t = D.UI.nl, view = 'active', fresh = new Set();
  let sort = store.get('carsearch-sort') || 'score';
  if (!D.RESULT_SORTS.some((x) => x[0] === sort)) sort = 'score';

  const tr = (rows, id) => (rows.find((x) => x[0] === id) || [])[lang === 'nl' ? 1 : 2];
  const num = (v) => new Intl.NumberFormat(lang === 'nl' ? 'nl-NL' : 'en-GB').format(v);
  const eur = (v) => (lang === 'nl' ? `€\u00a0${num(v)}` : `€${num(v)}`);
  const day = (iso) => new Intl.DateTimeFormat(lang === 'nl' ? 'nl-NL' : 'en-GB', { day: 'numeric', month: 'short', year: iso.slice(0, 4) === String(new Date().getFullYear()) ? undefined : 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
  const today = () => new Date().toLocaleDateString('sv');

  let full = false;
  const save = (next) => { db = next; full = !store.set(KEY, JSON.stringify(db)); list(); changed(); };
  const withUndo = (next, message) => { const before = db; save(next); toast(message, () => save(before)); };
  const patch = (id, values) => ({ ...db, cars: db.cars.map((c) => (c.id === id ? { ...c, ...values } : c)) });

  const listed = (c) => c.listings.map((l) => l.listed).filter(Boolean).sort().at(-1) || '';
  const highest = (c) => Math.max(c.price || 0, ...c.prices.map((p) => p.price));
  const asc = (f) => (a, b) => (f(a) ?? Infinity) - (f(b) ?? Infinity);
  const desc = (f) => (a, b) => (f(b) ?? -Infinity) - (f(a) ?? -Infinity);
  const order = {
    score: desc((c) => c.score), new: (a, b) => b.firstSeen.localeCompare(a.firstSeen) || Number(b.id.slice(1)) - Number(a.id.slice(1)), newest: (a, b) => listed(b).localeCompare(listed(a)),
    price_asc: asc((c) => c.price), price_desc: desc((c) => c.price), drop: desc((c) => (c.price ? highest(c) - c.price : 0)),
    km_asc: asc((c) => c.km), year_desc: desc((c) => c.year), distance: asc((c) => c.distance),
  };

  function process() {
    const { cars, cut } = parseAnswer($('answer').value, today());
    const out = $('outcome');
    if (!cars.length) { out.className = 'hint warn'; out.textContent = t.noCars; return; }
    const { db: next, stats } = merge(db, cars);
    const old = new Set(db.cars.map((c) => c.id));
    fresh = new Set(next.cars.filter((c) => !old.has(c.id)).map((c) => c.id));
    const line = [['added', t.stAdded], ['updated', t.stUpdated], ['sold', t.stSold], ['cheaper', t.stCheaper], ['duplicates', t.stDup]].filter(([k]) => stats[k]).map(([k, f]) => f(stats[k])).join(', ');
    $('answer').value = '';
    view = 'active';
    withUndo(next, line);
    out.className = cut ? 'hint warn' : 'hint done';
    out.textContent = cut ? `${line}. ${t.cut}` : `${line}.`;
  }

  async function fromClipboard() {
    try { $('answer').value = await navigator.clipboard.readText(); } catch { $('outcome').className = 'hint warn'; $('outcome').textContent = t.clipFail; $('answer').focus(); return; }
    process();
  }

  function row(c) {
    const s = overall(c), nl = dutchPlate(c.plate), top = highest(c);
    const facts = [c.year, c.km != null && `${num(c.km)} km`, c.fuel && tr(D.FUELS, c.fuel), c.gear && tr(D.GEARS, c.gear), c.hp && `${c.hp} ${lang === 'nl' ? 'pk' : 'hp'}`].filter(Boolean).join(' · ');
    const where = [c.town, c.distance != null && t.away(num(c.distance)), c.sellerName || (c.seller && tr(D.SELLERS, c.seller)), c.apk && t.apkTo(day(c.apk))].filter(Boolean).join(' · ');
    return h('li', { class: 'result-car', 'data-status': s, 'data-id': c.id },
      h('div', { class: 'what' },
        h('div', { class: 'head' }, h('h3', {}, c.title), fresh.has(c.id) && h('span', { class: 'flag' }, t.stAdded('').trim()),
          nl ? h('a', { class: 'plate small', href: `https://ovi.rdw.nl/default.aspx?kenteken=${c.plate}`, target: '_blank', rel: 'noopener noreferrer', title: t.rdwLink, 'aria-label': `${nl}, ${t.rdwLink}` }, h('span', { class: 'eu', 'aria-hidden': 'true' }, 'NL'), h('span', { class: 'reg' }, nl)) : c.plate && h('span', { class: 'foreign' }, c.plate)),
        facts && h('p', {}, facts), where && h('p', { class: 'muted' }, where), c.note && h('p', { class: 'note' }, c.note),
        h('ul', { class: 'links' }, c.listings.map((l) => h('li', { 'data-status': l.status }, h('a', { href: l.url, target: '_blank', rel: 'noopener noreferrer' }, l.site),
          h('span', {}, [t.st[l.status], l.price && l.price !== c.price && eur(l.price), l.listed && t.listed(day(l.listed)), t.checked(day(l.checked))].filter(Boolean).join(', ')))))),
      h('div', { class: 'price' }, h('strong', {}, c.price ? eur(c.price) : t.noPrice), c.price && top > c.price && h('s', {}, eur(top)), h('span', { class: 'status' }, t.st[s]), c.score && h('span', { class: 'muted' }, t.score(c.score))),
      h('div', { class: 'acts' },
        h('button', { type: 'button', class: 'link', 'aria-pressed': String(c.star), onclick: () => save(patch(c.id, { star: !c.star })) }, c.star ? `★ ${t.starred}` : `☆ ${t.star}`),
        h('button', { type: 'button', class: 'link', onclick: () => (c.hidden ? save(patch(c.id, { hidden: false })) : withUndo(patch(c.id, { hidden: true }), t.hiddenDone)) }, c.hidden ? t.unhide : t.hide),
        h('button', { type: 'button', class: 'link', onclick: () => withUndo({ ...db, cars: db.cars.filter((x) => x.id !== c.id) }, t.removed) }, t.remove)));
  }

  function list() {
    $('tools').hidden = !db.cars.length;
    $('storage').hidden = !full;
    const focused = document.activeElement?.dataset?.filter;
    $('views').replaceChildren(...VIEWS.map(([id, label]) => h('button', { type: 'button', class: 'chip-btn', 'data-filter': id, 'aria-pressed': String(view === id), 'data-state': view === id ? 'must' : '', onclick: () => { view = id; list(); } }, t[label], h('span', { class: 'tag' }, String(db.cars.filter(inView[id]).length)))));
    if (focused) $('views').querySelector(`[data-filter="${focused}"]`)?.focus();
    const cars = db.cars.filter(inView[view]).sort(order[sort]);
    $('cars').replaceChildren(...cars.map(row));
    $('empty').hidden = cars.length > 0;
    $('empty').textContent = db.cars.length ? t.emptyView : t.emptyAll;
  }

  function csv() {
    // A leading = + - @ would run as a formula in Excel.
    const cell = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t]/.test(s)) s = `'${s}`; return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const rows = db.cars.filter((c) => !c.hidden).sort(order[sort]).map((c) => [t.st[overall(c)], c.title, dutchPlate(c.plate) || c.plate, c.price, c.year, c.km, tr(D.FUELS, c.fuel), c.gear && tr(D.GEARS, c.gear), c.hp, c.town, c.sellerName || (c.seller && tr(D.SELLERS, c.seller)), c.apk, c.score, listed(c), c.checked, c.listings.map((l) => l.url).join(' '), c.note]);
    const url = URL.createObjectURL(new Blob([`\ufeff${[t.csvHead, ...rows].map((r) => r.map(cell).join(';')).join('\r\n')}`], { type: 'text/csv;charset=utf-8' }));
    h('a', { href: url, download: `carsearch-${today()}.csv` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  function draw(nextLang) {
    lang = nextLang; t = D.UI[lang];
    const draft = $('answer')?.value || '';
    const pick = h('select', { id: 'rsort', onchange: (e) => { sort = e.target.value; store.set('carsearch-sort', sort); list(); } }, D.RESULT_SORTS.map((x) => h('option', { value: x[0] }, x[lang === 'nl' ? 1 : 2])));
    pick.value = sort;
    $('results').replaceChildren(
      h('section', { class: 'paste' }, h('h1', {}, t.rTitle), h('p', {}, t.rIntro),
        h('div', { class: 'field' }, h('label', { for: 'answer' }, t.pasteLabel), h('textarea', { id: 'answer', rows: 3, placeholder: t.pastePh, spellcheck: 'false', value: draft, onpaste: () => setTimeout(() => { if (parseAnswer($('answer').value, today()).cars.length) process(); }) })),
        h('div', { class: 'row' }, h('button', { type: 'button', class: 'copy', onclick: process }, t.process), navigator.clipboard?.readText && h('button', { type: 'button', class: 'link', onclick: fromClipboard }, t.fromClip)),
        h('p', { id: 'outcome', class: 'hint', role: 'status' })),
      h('p', { id: 'storage', class: 'warn', role: 'alert', hidden: true }, t.storageFull),
      h('div', { id: 'tools', class: 'results-tools' },
        h('div', { class: 'recheck' }, h('button', { type: 'button', class: 'preset', onclick: () => copy(checkPrompt(), t.copied) }, t.copyCheck), h('p', { class: 'hint' }, t.checkNote)),
        h('div', { class: 'bar2' }, h('div', { id: 'views', class: 'chips', role: 'group', 'aria-label': t.show }), h('div', { class: 'field' }, h('label', { for: 'rsort' }, t.rSort), pick))),
      h('ul', { id: 'cars', class: 'car-list' }), h('p', { id: 'empty', class: 'empty' }),
      h('div', { class: 'row end' }, h('button', { type: 'button', class: 'link', onclick: () => copy(exportAnswer(db, today()), t.copiedData) }, t.copyData), h('button', { type: 'button', class: 'link', onclick: csv }, t.csv),
        h('button', { type: 'button', class: 'link', onclick: () => db.cars.length && withUndo(emptyDb(), t.clearedAll) }, t.clearAll)));
    list();
  }

  return { draw, cars: () => db.cars };
}
