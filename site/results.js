// Reading agent answers and keeping one clean list of cars. No page code here.
import { MAKES, REASONS } from './data.js';

export const STATUSES = ['for_sale', 'reserved', 'sold', 'gone', 'unknown'];
export const ACTIVE = ['for_sale', 'reserved', 'unknown'];
export const emptyDb = () => ({ next: 1, cars: [] });

/* ---------- small cleaners: an answer is untrusted text ---------- */

export const plain = (v) => String(v ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const text = (v, max) => {
  if (v == null || typeof v === 'object') return '';
  const s = String(v).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
  return /^(null|undefined|unknown|onbekend|niet vermeld|not stated|n\/?a|-)$/i.test(s) ? '' : s;
};

export function number(v, max = 1e7) {
  if (typeof v === 'number') return Number.isFinite(v) && v >= 0 && v <= max ? Math.round(v) : null;
  if (typeof v !== 'string') return null;
  const m = v.replace(/\s/g, '').match(/\d[\d.,]*/);
  if (!m) return null;
  // 14.950 / 14,950 / 14.950,00 / 14950.00: groups of three are thousands, a short tail is decimals
  const n = Number(m[0].replace(/[.,](?=\d{3}(?:\D|$))/g, '').replace(/[.,]\d*$/, ''));
  return Number.isFinite(n) && n <= max ? n : null;
}

export function date(v) {
  const s = text(v, 40);
  let m = s.match(/^(\d{4})-?(\d{2})-?(\d{2})/);
  if (!m) { const d = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/); if (d) m = [0, d[3], d[2].padStart(2, '0'), d[1].padStart(2, '0')]; }
  if (!m) return '';
  const iso = `${m[1]}-${m[2]}-${m[3]}`, t = new Date(`${iso}T12:00:00Z`);
  return !Number.isNaN(+t) && t.toISOString().slice(0, 10) === iso && m[1] >= '1900' ? iso : '';
}

export function link(v) {
  const m = String(v ?? '').match(/https?:\/\/[^\s<>"'\])}]+/i); // also finds the URL in [text](url)
  if (!m) return '';
  try { const u = new URL(m[0]); return u.hostname.includes('.') && !u.username ? u.href.slice(0, 600) : ''; } catch { return ''; }
}

// The same listing can be linked in many ways, so compare on the listing number where a site has one.
const keys = new Map(); // reading a URL is slow, and every import compares them all
export function listingKey(url) {
  if (!keys.has(url)) keys.set(url, makeKey(url));
  return keys.get(url);
}

function makeKey(url) {
  let u; try { u = new URL(url); } catch { return ''; }
  const host = u.hostname.replace(/^(www|m|suchen|link)\./, '');
  const id = host.match(/^(marktplaats\.nl|2dehands\.be|2ememain\.be)$/) ? u.pathname.match(/\/([ma]\d{6,})/)?.[1]
    : host.startsWith('autoscout24.') ? u.pathname.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i)?.[0].toLowerCase()
      : host === 'mobile.de' ? (u.searchParams.get('id') || u.pathname.match(/\/(\d{7,})/)?.[1]) : null;
  if (id) return `${host.split('.')[0]}:${id}`;
  const q = [...u.searchParams].filter(([k]) => !/^(utm_|gclid|fbclid|msclkid|ref|referrer|source|src|campaign|previouspage|pos)/i.test(k)).sort().map(([k, v]) => `${k}=${v}`).join('&');
  return `${host}${u.pathname.replace(/\/+$/, '').toLowerCase()}${q ? `?${q}` : ''}`;
}

export function plate(v) {
  const s = text(v, 20).toUpperCase().replace(/[^A-Z0-9]/g, '');
  return s.length >= 4 && s.length <= 9 && /\d/.test(s) && /[A-Z]/.test(s) && !/^(AB123C|XX999X|AA11BB)$/.test(s) ? s : '';
}

// AB123C -> AB-123-C. Empty for anything that is not a Dutch plate.
export function dutchPlate(p) {
  if (!/^[A-Z0-9]{6}$/.test(p || '')) return '';
  const parts = p.match(/[A-Z]+|\d+/g).flatMap((x) => (x.length === 4 ? [x.slice(0, 2), x.slice(2)] : [x]));
  return parts.length === 3 && parts.every((x) => x.length <= 3) ? parts.join('-') : '';
}

function status(v) {
  const s = plain(v);
  if (!s) return '';
  if (STATUSES.includes(s.replace(/ /g, '_'))) return s.replace(/ /g, '_');
  if (/verkocht|sold/.test(s) && !/niet|not|unsold/.test(s)) return 'sold';
  if (/gereserveerd|reserved|onder bod/.test(s)) return 'reserved';
  if (/verlopen|verwijderd|weg|expired|removed|offline|404|gone/.test(s)) return 'gone';
  if (/te koop|beschikbaar|available|active|actief|online|for sale/.test(s) && !/niet|not|un/.test(s)) return 'for_sale';
  return 'unknown';
}

const FUEL = [['phev', /plug ?in|phev/], ['hybrid', /hybr|hev/], ['ev', /^ev$|elek|elec/], ['diesel', /diesel/], ['lpg', /lpg/], ['cng', /cng|aardgas|natural gas/], ['petrol', /benz|petrol|gasoline/]];
const oneOf = (v, rows) => { const s = plain(v); return rows.find(([, re]) => re.test(s))?.[0] || ''; };

function siteName(name, url) {
  const host = new URL(url).hostname.replace(/^www\./, '');
  return text(name, 40) || host;
}

function cleanCar(raw, checked, today) {
  const day = (v) => { const d = date(v); return d && d <= today ? d : ''; }; // an agent can get a date wrong, never accept the future
  const seen = day(raw.checked) || checked;
  const whole = status(raw.status);
  const rows = Array.isArray(raw.listings) ? raw.listings : Array.isArray(raw.links) ? raw.links : [];
  if (!rows.length && (raw.url || raw.link)) rows.push({ url: raw.url || raw.link, site: raw.site, listed: raw.listed });
  const listings = [];
  for (const r of rows.slice(0, 12)) {
    const o = typeof r === 'string' ? { url: r } : r || {};
    const url = link(o.url ?? o.link);
    if (!url || listings.some((x) => listingKey(x.url) === listingKey(url))) continue;
    listings.push({ url, site: siteName(o.site, url), price: number(o.price) || null, listed: day(o.listed), status: status(o.status) || whole || 'unknown', checked: day(o.checked) || seen });
  }
  const car = {
    id: /^c\d{1,6}$/.test(raw.id) ? raw.id : '',
    title: text(raw.title, 120), make: text(raw.make, 40), model: text(raw.model, 60), plate: plate(raw.plate),
    price: number(raw.price) || null, year: number(raw.year, 2100), km: number(raw.km, 2e6), hp: number(raw.hp, 2500) || null,
    fuel: oneOf(raw.fuel, FUEL), gear: oneOf(raw.gear, [['auto', /auto|dsg|cvt/], ['manual', /manual|hand/]]),
    town: text(raw.town, 60), distance: number(raw.distance_km ?? raw.distance, 5000), seller: oneOf(raw.seller, [['private', /priv|partic/], ['dealer', /deal|bedrijf|garage|bovag/]]), sellerName: text(raw.seller_name, 80),
    apk: date(raw.apk), score: raw.score == null ? null : Math.min(10, number(raw.score, 100) ?? 0) || null, note: text(raw.note, 400),
    listings, checked: seen, star: raw.star === true, hidden: raw.hidden === true, reason: REASONS.some((x) => x[0] === raw.reason) ? raw.reason : '', firstSeen: day(raw.first_seen) || today,
  };
  if (!listings.length && whole) car.whole = whole; // "c3 is sold" without links: used by merge, never saved
  if (car.year != null && car.year < 1900) car.year = null;
  if (!car.title) car.title = [car.make, car.model].filter(Boolean).join(' ');
  if (!car.make) car.make = Object.keys(MAKES).find((m) => plain(car.title).startsWith(plain(m))) || '';
  const prices = listings.filter((l) => ACTIVE.includes(l.status) && l.price).map((l) => l.price);
  if (prices.length) car.price = Math.min(...prices);
  return car.title && (listings.length || car.id || car.plate) ? car : null;
}

/* ---------- reading an answer ---------- */

// End index of the balanced {...} or [...] that starts at i, or -1 when it is cut off.
function closing(s, i) {
  let depth = 0, quoted = false;
  for (let k = i; k < s.length; k++) {
    const c = s[k];
    if (quoted) { if (c === '\\') k++; else if (c === '"') quoted = false; } else if (c === '"') quoted = true;
    else if (c === '{' || c === '[') depth++;
    else if (c === '}' || c === ']') { if (--depth === 0) return k; }
  }
  return -1;
}

const tryParse = (s) => {
  try { return JSON.parse(s); } catch { /* repair below */ }
  try { return JSON.parse(s.replace(/,\s*([}\]])/g, '$1')); } catch { return undefined; }
};

const isCar = (o) => o && typeof o === 'object' && !Array.isArray(o) && (o.title || o.make || o.plate || o.id) && (o.listings || o.links || o.url || o.link || o.id);

export function parseAnswer(input, today = new Date().toLocaleDateString('sv')) {
  let s = String(input ?? '').slice(0, 3e6).replace(/\u00a0/g, ' ');
  if (!/"cars"|"listings"/.test(s) && /[“”]/.test(s)) s = s.replace(/[“”]/g, '"');
  const found = [];
  let cut = false;
  for (let i = 0; i < s.length; i++) {
    if (s[i] !== '{' && s[i] !== '[') continue;
    const end = closing(s, i);
    const value = end > 0 ? tryParse(s.slice(i, end + 1)) : undefined;
    if (value === undefined) { if (/^\{\s*"(carsearch|cars)"/.test(s.slice(i, i + 40))) cut = true; continue; } // look inside for cars that are complete
    const rows = Array.isArray(value) ? value : Array.isArray(value.cars) ? value.cars : isCar(value) ? [value] : null;
    if (!rows) { continue; }
    const checked = date(value.checked), at = checked && checked <= today ? checked : today;
    const cars = rows.filter(isCar).map((r) => cleanCar(r, at, today)).filter(Boolean);
    if (cars.length) found.push(...cars);
    if (cars.length || Array.isArray(value.cars)) i = end;
  }
  return { cars: found.slice(0, 10000), cut };
}

/* ---------- one car, one entry ---------- */

const sameWords = (a, b) => {
  const name = (c) => plain(`${c.make} ${c.model}`.trim() || c.title).split(' ');
  const [x, y] = [name(a), name(b)];
  const [short, long] = x.length <= y.length ? [x, y] : [y, x];
  return short.length > 1 && short.every((w) => long.includes(w));
};

// How sure are we that a and b are the same physical car?
export function sameCar(a, b) {
  if (a.plate && b.plate) return a.plate === b.plate;
  if (a.listings.some((x) => b.listings.some((y) => listingKey(x.url) === listingKey(y.url)))) return true;
  // No shared plate or link: the same car on another site has the same name, year and almost the same mileage and price.
  if (!a.year || a.year !== b.year || a.km == null || b.km == null || a.km < 1000 || Math.abs(a.km - b.km) > 250 || !sameWords(a, b)) return false;
  if (a.price && b.price && Math.abs(a.price - b.price) > 0.15 * Math.max(a.price, b.price)) return false;
  if (a.fuel && b.fuel && a.fuel !== b.fuel) return false;
  if (a.gear && b.gear && a.gear !== b.gear) return false;
  const host = (l) => new URL(l.url).hostname;
  const sameSite = a.listings.some((l) => l.status === 'for_sale' && b.listings.some((m) => m.status === 'for_sale' && host(m) === host(l)));
  return sameSite ? Boolean(a.town && plain(a.town) === plain(b.town)) : true;
}

export function overall(car) {
  const s = car.listings.map((l) => l.status);
  return ['for_sale', 'reserved', 'unknown', 'sold', 'gone'].find((x) => s.includes(x)) || 'unknown';
}

const note = (car, day, price) => {
  if (!price) return;
  const last = car.prices.at(-1);
  if (!last || (last.price !== price && day >= last.day)) car.prices.push({ day, price });
};

function absorb(car, extra, justAdded) {
  const newer = extra.checked >= car.checked;
  for (const l of extra.listings) {
    const mine = car.listings.find((x) => listingKey(x.url) === listingKey(l.url));
    if (!mine) { car.listings.push({ ...l }); continue; }
    if (l.checked < mine.checked) continue; // an old answer pasted again must not undo newer facts
    // "Could not open the page" says nothing new, so keep what we knew and its date.
    if (l.status !== 'unknown') { mine.status = l.status; mine.checked = l.checked; }
    if (l.price) mine.price = l.price;
    if (l.listed) mine.listed = l.listed;
  }
  if (extra.whole && extra.whole !== 'unknown') for (const l of car.listings) if (extra.checked >= l.checked) { l.status = extra.whole; l.checked = extra.checked; }
  for (const k of ['title', 'make', 'model', 'plate', 'year', 'km', 'hp', 'fuel', 'gear', 'town', 'distance', 'seller', 'sellerName', 'apk', 'score', 'note']) {
    const v = extra[k];
    if (v != null && v !== '' && (newer || car[k] == null || car[k] === '')) car[k] = v;
  }
  const live = car.listings.filter((l) => ACTIVE.includes(l.status) && l.price).map((l) => l.price);
  const price = live.length ? Math.min(...live) : newer ? extra.price || car.price : car.price;
  if (price && justAdded && car.prices.length) car.prices.at(-1).price = price; // two sites with two prices is not a price drop
  else if (price) note(car, extra.checked, price);
  if (price) car.price = price;
  if (newer) car.checked = extra.checked;
  if (extra.firstSeen < car.firstSeen) car.firstSeen = extra.firstSeen;
  car.star ||= extra.star; car.hidden ||= extra.hidden; car.reason ||= extra.reason;
}

export function merge(db, incoming) {
  const out = JSON.parse(JSON.stringify(db));
  const before = new Map(out.cars.map((c) => [c.id, { status: overall(c), price: c.price }]));
  const added = new Set(), touched = new Set();
  let duplicates = 0;
  for (const item of incoming) {
    const hits = out.cars.filter((c) => sameCar(c, item) || (item.id && c.id === item.id && !(c.plate && item.plate && c.plate !== item.plate) && (!item.make || !c.make || plain(item.make) === plain(c.make))));
    let car = hits[0];
    if (!car) {
      car = { ...item, id: `c${out.next++}`, listings: item.listings.map((l) => ({ ...l })), prices: [] };
      delete car.whole;
      note(car, item.checked, item.price);
      out.cars.push(car); added.add(car.id);
      continue;
    }
    if (added.has(car.id) || touched.has(car.id)) duplicates++;
    absorb(car, item, added.has(car.id)); touched.add(car.id);
    for (const other of hits.slice(1)) { // this answer proves two entries are one car
      absorb(car, other, true); duplicates++; added.delete(other.id); touched.delete(other.id);
      out.cars = out.cars.filter((c) => c !== other);
    }
  }
  let sold = 0, cheaper = 0, updated = 0;
  for (const c of out.cars) {
    const was = before.get(c.id);
    if (!was || !touched.has(c.id)) continue;
    updated++;
    if (ACTIVE.includes(was.status) && !ACTIVE.includes(overall(c))) sold++;
    if (was.price && c.price && c.price < was.price) cheaper++;
  }
  return { db: out, stats: { added: out.cars.filter((c) => added.has(c.id)).length, updated, sold, cheaper, duplicates } };
}

// Saved data can be old or damaged: run it through the same cleaners.
export function cleanDb(raw, today = new Date().toLocaleDateString('sv')) {
  const out = emptyDb();
  if (!raw || !Array.isArray(raw.cars)) return out;
  for (const r of raw.cars.slice(0, 10000)) {
    if (!r || typeof r !== 'object') continue;
    const c = cleanCar({ ...r, distance_km: r.distance, seller_name: r.sellerName, first_seen: r.firstSeen }, date(r.checked) || today, today);
    if (!c || !c.id || out.cars.some((x) => x.id === c.id)) continue;
    c.price = number(r.price) || c.price;
    c.prices = (Array.isArray(r.prices) ? r.prices : []).map((p) => ({ day: date(p?.day), price: number(p?.price) })).filter((p) => p.day && p.price).slice(-30);
    out.cars.push(c);
    out.next = Math.max(out.next, Number(c.id.slice(1)) + 1);
  }
  return out;
}

// Same shape as an agent's answer, so it can be pasted on another device.
export const exportAnswer = (db, day) => JSON.stringify({
  carsearch: 1, checked: day,
  cars: db.cars.map(({ id, prices, distance, sellerName, firstSeen, ...c }) => ({ ...c, distance_km: distance, seller_name: sellerName, first_seen: firstSeen })),
}, null, 1);
