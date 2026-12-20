// The Results page: paste an answer, see one list of cars.
import * as D from './data.js';
import { h, $, store } from './dom.js';
import { isPrompt } from './prompt.js';
import { ACTIVE, cleanDb, dutchPlate, emptyDb, exportAnswer, merge, overall, parseAnswer, plain } from './results.js';

const KEY = 'carsearch-results';
const VIEWS = [['active', 'vActive'], ['star', 'vStar'], ['sold', 'vSold'], ['hidden', 'vHidden']];
const inView = {
  active: (c) => !c.hidden && ACTIVE.includes(overall(c)),
  star: (c) => !c.hidden && c.star,
  sold: (c) => !c.hidden && !ACTIVE.includes(overall(c)),
  hidden: (c) => c.hidden,
};

const NO_FILTER = { q: '', name: '', fuel: '', gear: '', seller: '', site: '', price: '', km: '', year: '', fresh: false, cheaper: false };

export function createResults({ toast, copy, changed, checkPrompt, processed }) {
  let db = emptyDb();
  try { db = cleanDb(JSON.parse(store.get(KEY) || 'null')); } catch { /* damaged save: start empty */ }
  let lang = 'nl', t = D.UI.nl, view = 'active', fresh = new Set();
  let want = { ...NO_FILTER }; // filters within the results, not stored
  let stay = new Set(); // just marked: keep the car in sight until the visitor looks at something else
  let sort = store.get('carsearch-sort') || 'score';
  if (!D.RESULT_SORTS.some((x) => x[0] === sort)) sort = 'score';

  const tr = (rows, id) => (rows.find((x) => x[0] === id) || [])[lang === 'nl' ? 1 : 2];
  const num = (v) => new Intl.NumberFormat(lang === 'nl' ? 'nl-NL' : 'en-GB').format(v);
  const eur = (v) => (lang === 'nl' ? `€\u00a0${num(v)}` : `€${num(v)}`);
  const day = (iso) => new Intl.DateTimeFormat(lang === 'nl' ? 'nl-NL' : 'en-GB', { day: 'numeric', month: 'short', year: iso.slice(0, 4) === String(new Date().getFullYear()) ? undefined : 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
  const today = () => new Date().toLocaleDateString('sv');
  const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return d.toLocaleDateString('sv'); };
  const added = (iso) => t.added(iso === today() ? t.today : iso === yesterday() ? t.yesterday : day(iso));

  let full = false;
  const save = (next) => { db = next; if (db.cars.length || db.next > 1) full = !store.set(KEY, JSON.stringify(db)); else { store.remove(KEY); full = false; } finder(); list(); changed(); };
  const withUndo = (next, message) => { const before = db; save(next); toast(message, () => save(before)); };
  const patch = (id, values) => ({ ...db, cars: db.cars.map((c) => (c.id === id ? { ...c, ...values } : c)) });

  const listed = (c) => c.listings.map((l) => l.listed).filter(Boolean).sort().at(-1) || '';
  const highest = (c) => Math.max(c.price || 0, ...c.prices.map((p) => p.price));
  const asc = (f) => (a, b) => (f(a) ?? Infinity) - (f(b) ?? Infinity);
  const desc = (f) => (a, b) => (f(b) ?? -Infinity) - (f(a) ?? -Infinity);
  const order = {
    score: desc((c) => c.score), fav: (a, b) => Number(b.star) - Number(a.star) || (b.score ?? 0) - (a.score ?? 0), new: (a, b) => b.firstSeen.localeCompare(a.firstSeen) || Number(b.id.slice(1)) - Number(a.id.slice(1)), newest: (a, b) => listed(b).localeCompare(listed(a)),
    price_asc: asc((c) => c.price), price_desc: desc((c) => c.price), drop: desc((c) => (c.price ? highest(c) - c.price : 0)),
    km_asc: asc((c) => c.km), year_desc: desc((c) => c.year), distance: asc((c) => c.distance),
  };

  const nameOf = (c) => [c.make, c.model].filter(Boolean).join(' ') || c.title;
  const cheaper = (c) => Boolean(c.price && highest(c) > c.price);
  function matches(c) {
    const words = plain(want.q).split(' ').filter(Boolean);
    const all = words.length ? plain([c.title, c.make, c.model, c.plate, dutchPlate(c.plate), c.town, c.sellerName, c.note, c.year, c.fuel && tr(D.FUELS, c.fuel), c.gear && tr(D.GEARS, c.gear), ...c.listings.map((l) => l.site)].join(' ')) : '';
    return words.every((w) => all.includes(w))
      && (!want.name || nameOf(c) === want.name) && ['fuel', 'gear', 'seller'].every((k) => !want[k] || c[k] === want[k]) && (!want.site || c.listings.some((l) => l.site === want.site))
      && (!want.price || (c.price && c.price <= Number(want.price))) && (!want.km || (c.km != null && c.km <= Number(want.km))) && (!want.year || c.year >= Number(want.year))
      && (!want.fresh || fresh.has(c.id)) && (!want.cheaper || cheaper(c));
  }
  const filters = () => Object.keys(NO_FILTER).filter((k) => want[k] !== NO_FILTER[k]);

  function process() {
    const answer = $('answer').value, { cars, cut } = parseAnswer(answer, today());
    const out = $('outcome');
    if (!cars.length) { out.className = 'hint warn'; out.textContent = isPrompt(answer) ? t.isPrompt : t.noCars; label(); return; }
    const { db: next, stats } = merge(db, cars);
    const old = new Set(db.cars.map((c) => c.id));
    fresh = new Set(next.cars.filter((c) => !old.has(c.id)).map((c) => c.id));
    const line = [['added', t.stAdded], ['updated', t.stUpdated], ['sold', t.stSold], ['cheaper', t.stCheaper], ['duplicates', t.stDup]].filter(([k]) => stats[k]).map(([k, f]) => f(stats[k])).join(', ');
    $('answer').value = ''; label();
    view = 'active'; want = { ...NO_FILTER }; stay.clear(); // a new car must not be filtered out of sight
    withUndo(next, line);
    out.className = cut ? 'hint warn' : 'hint done';
    out.textContent = cut ? `${line}. ${t.cut}` : `${line}.`;
    processed();
    out.scrollIntoView({ block: 'start' }); // the cars are below it
  }

  // One button: it pastes while the text box is empty, and processes what is in there otherwise.
  const canPaste = () => Boolean(navigator.clipboard?.readText) && !$('answer').value.trim();
  const label = () => { $('process').textContent = canPaste() ? t.fromClip : t.process; };

  async function fromClipboard() {
    try { $('answer').value = await navigator.clipboard.readText(); } catch { $('outcome').className = 'hint warn'; $('outcome').textContent = t.clipFail; $('answer').focus(); return; }
    label(); process();
  }

  function reasonPicker(c) {
    const pick = h('select', { class: 'why', 'data-act': 'why', 'aria-label': `${t.why} ${c.title}`, onchange: (e) => save(patch(c.id, { reason: e.target.value })) }, h('option', { value: '' }, t.why), D.REASONS.map((x) => h('option', { value: x[0] }, x[lang === 'nl' ? 1 : 2])));
    pick.value = c.reason;
    return pick;
  }

  function row(c) {
    const s = overall(c), nl = dutchPlate(c.plate), top = highest(c);
    const facts = [c.year, c.km != null && `${num(c.km)} km`, c.fuel && tr(D.FUELS, c.fuel), c.gear && tr(D.GEARS, c.gear), c.hp && `${c.hp} ${lang === 'nl' ? 'pk' : 'hp'}`].filter(Boolean).join(' · ');
    const where = [c.town, c.distance != null && t.away(num(c.distance)), c.sellerName || (c.seller && tr(D.SELLERS, c.seller)), c.apk && t.apkTo(day(c.apk))].filter(Boolean).join(' · ');
    return h('li', { class: 'result-car', 'data-status': s, 'data-id': c.id, 'data-mark': c.hidden ? 'no' : c.star ? 'yes' : null },
      h('div', { class: 'what' },
        h('div', { class: 'head' }, h('h3', {}, c.title), fresh.has(c.id) && h('span', { class: 'flag' }, t.stAdded('').trim()),
          nl ? h('a', { class: 'plate small', href: `https://ovi.rdw.nl/default.aspx?kenteken=${c.plate}`, target: '_blank', rel: 'noopener noreferrer', title: t.rdwLink, 'aria-label': `${nl}, ${t.rdwLink}` }, h('span', { class: 'eu', 'aria-hidden': 'true' }, 'NL'), h('span', { class: 'reg' }, nl)) : c.plate && h('span', { class: 'foreign' }, c.plate)),
        facts && h('p', {}, facts), where && h('p', { class: 'muted' }, where), c.note && h('p', { class: 'note' }, c.note),
        h('ul', { class: 'links' }, c.listings.map((l) => h('li', { 'data-status': l.status }, h('a', { href: l.url, target: '_blank', rel: 'noopener noreferrer' }, l.site),
          h('span', {}, [t.st[l.status], l.price && l.price !== c.price && eur(l.price), l.listed && t.listed(day(l.listed)), t.checked(day(l.checked))].filter(Boolean).join(', ')))))),
      h('div', { class: 'price' }, h('strong', {}, c.price ? eur(c.price) : t.noPrice), c.price && top > c.price && h('s', {}, eur(top)), h('span', { class: 'status' }, t.st[s]), c.score && h('span', { class: 'muted' }, t.score(c.score)), h('time', { class: 'muted', datetime: c.firstSeen }, added(c.firstSeen))),
      h('div', { class: 'acts' },
        h('button', { type: 'button', class: 'chip-btn mark', 'data-act': 'star', 'data-state': c.star ? 'must' : '', 'aria-pressed': String(c.star), onclick: () => { stay.add(c.id); save(patch(c.id, { star: !c.star, hidden: false, reason: '' })); } }, h('span', { 'aria-hidden': 'true' }, c.star ? '♥' : '♡'), t.star),
        h('button', { type: 'button', class: 'chip-btn mark', 'data-act': 'no', 'data-state': c.hidden ? 'no' : '', 'aria-pressed': String(c.hidden), onclick: () => { stay.add(c.id); if (c.hidden) save(patch(c.id, { hidden: false, reason: '' })); else withUndo(patch(c.id, { hidden: true, star: false }), t.hiddenDone); } }, h('span', { 'aria-hidden': 'true' }, '✕'), t.hide),
        c.hidden && reasonPicker(c),
        h('button', { type: 'button', class: 'link', onclick: () => withUndo({ ...db, cars: db.cars.filter((x) => x.id !== c.id) }, t.removed) }, t.remove)));
  }

  function list() {
    $('tools').hidden = !db.cars.length;
    $('storage').hidden = !full;
    const at = document.activeElement, focused = at?.dataset?.filter, act = at?.dataset?.act, car = at?.closest?.('[data-id]')?.dataset.id;
    const found = db.cars.filter(matches), n = filters().length;
    $('views').replaceChildren(...VIEWS.map(([id, label]) => h('button', { type: 'button', class: 'chip-btn', 'data-filter': id, 'aria-pressed': String(view === id), 'data-state': view === id ? 'must' : '', onclick: () => { view = id; stay.clear(); list(); } }, t[label], h('span', { class: 'tag' }, String(found.filter(inView[id]).length)))));
    if (focused) $('views').querySelector(`[data-filter="${focused}"]`)?.focus();
    const here = (c) => inView[view](c) || stay.has(c.id);
    const cars = found.filter(here).sort(order[sort]);
    $('cars').replaceChildren(...cars.map(row));
    if (act && car) $('cars').querySelector(`[data-id="${car}"] [data-act="${act}"]`)?.focus();
    $('matches').textContent = n ? t.matches(cars.length, db.cars.filter(here).length) : '';
    $('unfind').hidden = !n;
    const more = filters().filter((k) => k !== 'q').length;
    $('moreCount').textContent = more ? t.chosen(more) : '';
    $('empty').hidden = cars.length > 0;
    $('empty').textContent = !db.cars.length ? t.emptyAll : n ? t.noMatch : t.emptyView;
  }

  // The filters above the list. Choices come from the cars themselves, and only where there is something to choose.
  function finder() {
    const box = $('finder');
    if (!box) return;
    $('find').value = want.q;
    const options = (f) => { const count = new Map(); for (const c of db.cars) for (const v of new Set([f(c)].flat())) if (v) count.set(v, (count.get(v) || 0) + 1); return [...count].sort((a, b) => String(a[0]).localeCompare(String(b[0]))); };
    const pick = (key, label, f, name = (v) => v) => {
      const rows = options(f);
      if (want[key] && !rows.some(([v]) => v === want[key])) want[key] = ''; // the last car with this value is gone
      if (rows.length < 2 && !want[key]) return null;
      const id = `find-${key}`, s = h('select', { id, onchange: (e) => { want[key] = e.target.value; stay.clear(); list(); } }, h('option', { value: '' }, t.allValues), rows.map(([v, c]) => h('option', { value: v }, `${name(v)} (${c})`)));
      s.value = want[key];
      return h('div', { class: 'field' }, h('label', { for: id }, label), s);
    };
    const limit = (key, label, show = num) => h('div', { class: 'field' }, h('label', { for: `find-${key}` }, label), h('input', { id: `find-${key}`, type: 'text', inputmode: 'numeric', autocomplete: 'off', maxlength: 9, value: want[key] && show(Number(want[key])),
      oninput: (e) => { want[key] = e.target.value.replace(/\D/g, '').replace(/^0+/, ''); stay.clear(); list(); }, onblur: (e) => { e.target.value = want[key] && show(Number(want[key])); } }));
    const only = (key, label, some) => some && h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: want[key], onchange: (e) => { want[key] = e.target.checked; stay.clear(); list(); } }), h('span', {}, label));
    box.replaceChildren(h('div', { class: 'cols' }, pick('name', t.makeModel, nameOf), limit('price', t.priceTo), limit('km', t.kmTo), limit('year', t.yearFrom, String),
      pick('fuel', t.fuel, (c) => c.fuel, (v) => tr(D.FUELS, v)), pick('gear', t.gear, (c) => c.gear, (v) => tr(D.GEARS, v)), pick('seller', t.seller, (c) => c.seller, (v) => tr(D.SELLERS, v)), pick('site', t.site, (c) => c.listings.map((l) => l.site))),
    h('div', { class: 'checks' }, only('fresh', t.onlyNew, fresh.size > 0), only('cheaper', t.onlyCheaper, db.cars.some(cheaper))));
  }

  function csv() {
    // A leading = + - @ would run as a formula in Excel.
    const cell = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t]/.test(s)) s = `'${s}`; return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const rows = db.cars.filter((c) => !c.hidden).sort(order[sort]).map((c) => [t.st[overall(c)], c.title, dutchPlate(c.plate) || c.plate, c.price, c.year, c.km, tr(D.FUELS, c.fuel), c.gear && tr(D.GEARS, c.gear), c.hp, c.town, c.sellerName || (c.seller && tr(D.SELLERS, c.seller)), c.apk, c.score, listed(c), c.checked, c.firstSeen, c.listings.map((l) => l.url).join(' '), c.note]);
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
        h('div', { class: 'field' }, h('label', { for: 'answer' }, t.pasteLabel), h('textarea', { id: 'answer', rows: 3, placeholder: t.pastePh, spellcheck: 'false', value: draft, oninput: () => label(), onpaste: () => setTimeout(() => { if (isPrompt($('answer').value) || parseAnswer($('answer').value, today()).cars.length) process(); }) })),
        h('div', { class: 'row' }, h('button', { type: 'button', class: 'copy', id: 'process', onclick: () => (canPaste() ? fromClipboard() : process()) })),
        h('p', { id: 'outcome', class: 'hint', role: 'status' })),
      h('p', { id: 'storage', class: 'warn', role: 'alert', hidden: true }, t.storageFull),
      h('div', { id: 'tools', class: 'results-tools' },
        h('div', { class: 'recheck' }, h('button', { type: 'button', class: 'preset', onclick: () => copy(checkPrompt(), t.copied) }, t.copyCheck), h('p', { class: 'hint' }, t.checkNote)),
        h('div', { id: 'views', class: 'chips', role: 'group', 'aria-label': t.show }),
        h('div', { class: 'bar2' }, h('div', { class: 'field' }, h('label', { for: 'find' }, t.find), h('input', { id: 'find', type: 'text', placeholder: t.findPh, maxlength: 80, autocomplete: 'off', oninput: (e) => { want.q = e.target.value.trim(); stay.clear(); list(); } })), h('div', { class: 'field' }, h('label', { for: 'rsort' }, t.rSort), pick)),
        h('details', { class: 'more', open: filters().some((k) => k !== 'q') }, h('summary', {}, h('span', {}, t.moreFilters), h('span', { class: 'badge', id: 'moreCount' })), h('div', { class: 'body', id: 'finder' })),
        h('div', { class: 'row' }, h('p', { id: 'matches', role: 'status' }), h('button', { type: 'button', class: 'link', id: 'unfind', hidden: true, onclick: () => { want = { ...NO_FILTER }; stay.clear(); finder(); list(); $('find').focus(); } }, t.clearFind))),
      h('ul', { id: 'cars', class: 'car-list' }), h('p', { id: 'empty', class: 'empty' }),
      h('div', { class: 'row end' }, h('button', { type: 'button', class: 'link', onclick: () => copy(exportAnswer(db, today()), t.copiedData) }, t.copyData), h('button', { type: 'button', class: 'link', onclick: csv }, t.csv),
        h('button', { type: 'button', class: 'link', onclick: () => db.cars.length && withUndo(emptyDb(), t.clearedAll) }, t.clearAll)));
    label(); finder(); list();
  }

  return { draw, cars: () => db.cars };
}
