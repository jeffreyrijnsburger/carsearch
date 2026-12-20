import { parseAnswer, merge, emptyDb, cleanDb, exportAnswer, listingKey, dutchPlate, number, date, link, overall } from '/results.js';
import { buildPrompt, isPrompt, summary } from '/prompt.js';
import { DEFAULTS } from '/data.js';
const out = []; let bad = 0;
const eq = (name, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) bad++; out.push(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : `\n     got  ${JSON.stringify(got)}\n     want ${JSON.stringify(want)}`}`); };
const T = '2026-12-20', D2 = '2026-12-27';
const car = (o = {}, l = {}) => ({ title: 'Volkswagen Golf 1.5 TSI', make: 'Volkswagen', model: 'Golf', price: 14950, year: 2019, km: 82000, fuel: 'petrol', gear: 'manual', town: 'Utrecht', ...o, listings: o.listings || [{ site: 'Marktplaats', url: 'https://www.marktplaats.nl/v/auto-s/volkswagen/m2100000001-golf', price: o.price || 14950, listed: '2026-12-14', status: 'for_sale', checked: T, ...l }] });
const ans = (cars, checked = T) => JSON.stringify({ carsearch: 1, checked, cars });
const add = (db, txt, today = T) => merge(db, parseAnswer(txt, today).cars);
const as24 = (n, extra = {}) => ({ site: 'AutoScout24', url: `https://www.autoscout24.nl/aanbod/vw-golf-0000000${n}-1111-4222-8333-444444444444?utm_source=x`, price: 14950, status: 'for_sale', checked: T, ...extra });

eq('numbers', ['€ 14.950,-', '14,950', '14.950,00', '82.000 km', 1.5, 'op aanvraag', '9.5', -3].map((x) => number(x)), [14950, 14950, 14950, 82000, 2, null, 9, null]);
eq('dates', ['2026-12-14', '14-12-2026', '2026-02-31', 'gisteren', '20270501'].map(date), ['2026-12-14', '2026-12-14', '', '', '2027-05-01']);
eq('links', [link('[Golf](https://a.nl/x?a=1)'), link('javascript:alert(1)'), link('https://'), link('https://user:pw@a.nl/')], ['https://a.nl/x?a=1', '', '', '']);
eq('plates', ['AB123C', 'VVX35G', '1ABC23', '12ABCD', 'XX99XX', '999XX9', 'MAB1234', 'ABC'].map(dutchPlate), ['AB-123-C', 'VVX-35-G', '1-ABC-23', '12-AB-CD', 'XX-99-XX', '999-XX-9', '', '']);
eq('same listing, other link', listingKey('https://link.marktplaats.nl/m2100000001?x=1') === listingKey('https://www.marktplaats.nl/v/auto-s/volkswagen/m2100000001-golf#foto'), true);
eq('mobile.de keeps id', listingKey('https://suchen.mobile.de/fahrzeuge/details.html?id=412345678&ref=a') !== listingKey('https://suchen.mobile.de/fahrzeuge/details.html?id=412345679&ref=a'), true);

eq('prose, fence and citation', parseAnswer(`Hier zijn je auto's {top}:\n| a | b |\n\`\`\`json\n${ans([car()])}\n\`\`\`\nSucces! [1]`, T).cars.length, 1);
eq('trailing commas', parseAnswer(ans([car()]).replace('}]}]}', '},]},]}'), T).cars.length, 1);
eq('curly quotes', parseAnswer(ans([car()]).replace(/"/g, '“'), T).cars.length, 1);
eq('two blocks', parseAnswer(`${ans([car()])}\n\n${ans([car({ title: 'Toyota Yaris', make: 'Toyota', model: 'Yaris' })])}`, T).cars.length, 2);
const three = ans([car(), car({ km: 1 }), car({ km: 2 })]);
{ const r = parseAnswer(three.slice(0, three.length - 60), T); eq('cut off keeps whole cars', [r.cars.length, r.cut], [2, true]); }
eq('garbage', [parseAnswer('', T).cars.length, parseAnswer('{"a":[1,2,{}]} hallo', T).cars.length, parseAnswer('[[[[{{{{', T).cars.length], [0, 0, 0]);
eq('empty template is ignored', parseAnswer(buildPrompt(DEFAULTS, 'nl'), T).cars.length, 0);
eq('recognises its own prompts', [...['nl', 'en'].flatMap((l) => ['both', 'check'].map((mode) => isPrompt(buildPrompt(DEFAULTS, l, { known: add(emptyDb(), ans([car()])).db.cars, mode })))), isPrompt(ans([car()]))], [true, true, true, true, false]);
eq('bad url dropped', parseAnswer(ans([car({}, { url: 'javascript:alert(1)' })]), T).cars.length, 0);
eq('future date refused', parseAnswer(ans([car({}, { listed: '2031-01-01' })]), T).cars[0].listings[0].listed, '');

let r = add(emptyDb(), ans([car(), car()])); eq('same link twice', [r.db.cars.length, r.stats.duplicates], [1, 1]);
r = add(emptyDb(), ans([car({ plate: 'GB-001-B' }), car({ plate: 'GB001B', km: 90000, listings: [as24(1)] })])); eq('same plate', [r.db.cars.length, r.db.cars[0].listings.length], [1, 2]);
r = add(emptyDb(), ans([car(), car({ km: 82100, title: 'VW Golf', listings: [as24(1)] })])); eq('other site, no plate', [r.db.cars.length, r.stats.added, r.stats.duplicates], [1, 1, 1]);
r = add(emptyDb(), ans([car({ plate: 'GB001B' }), car({ plate: 'GB002B', listings: [as24(1)] })])); eq('different plates stay apart', r.db.cars.length, 2);
r = add(emptyDb(), ans([car(), car({ km: 95000, listings: [as24(1)] })])); eq('different mileage stays apart', r.db.cars.length, 2);
r = add(emptyDb(), ans([car({ km: 10 }), car({ km: 10, listings: [as24(1)] })])); eq('new stock cars stay apart', r.db.cars.length, 2);
r = add(emptyDb(), ans([car({ km: 82000, model: 'Golf' }), car({ model: 'Polo', title: 'Volkswagen Polo', listings: [as24(1)] })])); eq('other model stays apart', r.db.cars.length, 2);
r = add(emptyDb(), ans([car({ km: 82000 }), car({ km: 95000, listings: [as24(1)] }), car({ plate: null, km: 82000, listings: [car().listings[0], as24(1)] })])); eq('answer links two entries', [r.db.cars.length, r.stats.added], [1, 1]);

r = add(emptyDb(), ans([car(), car({ km: 82100, listings: [as24(1, { price: 14500 })] })])); eq('two sites, two prices is no drop', [r.db.cars[0].price, r.db.cars[0].prices.length], [14500, 1]);
const first = add(emptyDb(), ans([car()])).db;
r = add(first, ans([{ id: 'c1', title: 'Volkswagen Golf', make: 'Volkswagen', listings: [{ url: car().listings[0].url, status: 'sold', checked: D2 }] }], D2), D2);
eq('sold', [r.db.cars.length, overall(r.db.cars[0]), r.stats.sold, r.db.cars[0].price], [1, 'sold', 1, 14950]);
eq('old answer does not undo sold', overall(add(r.db, ans([car()]), D2).db.cars[0]), 'sold');
r = add(first, ans([car({ price: 13950 }, { price: 13950, checked: D2 })], D2), D2); eq('price drop', [r.db.cars[0].price, r.stats.cheaper, r.db.cars[0].prices.map((p) => p.price)], [13950, 1, [14950, 13950]]);
r = add(first, ans([car({}, { status: 'unknown', checked: D2 })], D2), D2); eq('could not open keeps status', overall(r.db.cars[0]), 'for_sale');
r = add(first, ans([{ id: 'c1', title: 'Volkswagen Golf', make: 'Volkswagen', status: 'verkocht', listings: [] }], D2), D2); eq('id only, status without links', [r.db.cars.length, overall(r.db.cars[0])], [1, 'sold']);
r = add(first, ans([{ id: 'c1', title: 'Toyota Yaris', make: 'Toyota', listings: [as24(5)], km: 5000, year: 2020 }])); eq('wrong id from agent', r.db.cars.length, 2);
{ const db = add(first, ans([car({ title: 'Kia Niro', make: 'Kia', model: 'Niro', km: 30000, listings: [as24(7)] })])).db; db.cars[0].star = true; db.cars[0].hidden = true;
  eq('saved and loaded', cleanDb(JSON.parse(JSON.stringify(db)), T), db);
  const moved = add(emptyDb(), exportAnswer(db, T)).db; eq('copied to other device', [moved.cars.length, moved.cars[0].star, moved.cars[0].hidden, moved.cars[0].town], [2, true, true, 'Utrecht']);
  const p = buildPrompt(DEFAULTS, 'nl', { known: db.cars, mode: 'both' }); eq('prompt lists known and hidden', [/- c2 \| Kia Niro/.test(p), /- c1 \|/.test(p), /Niet opnieuw tonen\n.*\n- Volkswagen Golf/.test(p)], [true, false, true]); }
{ const many = Array.from({ length: 3000 }, (_, i) => car({ title: `Volkswagen Golf ${i}`, km: 5000 + i * 600, note: 'Goed onderhouden, trekhaak aanwezig, eerste eigenaar.' }, { url: `https://www.marktplaats.nl/v/auto-s/volkswagen/m${2200000000 + i}-volkswagen-golf-1-5-tsi-life` }));
  const big = { next: 3001, cars: many.map((c, i) => ({ ...parseAnswer(ans([c]), T).cars[0], id: `c${i + 1}`, prices: [{ day: T, price: c.price }] })) };
  const back = cleanDb(JSON.parse(JSON.stringify(big)), T); eq('3000 cars load again', back.cars.length, 3000);
  const t0 = performance.now(), m = merge(back, parseAnswer(ans(many.slice(0, 25)), T).cars), ms = Math.round(performance.now() - t0); eq('25 known cars into 3000', [m.stats.added, m.stats.updated], [0, 25]);
  const per = JSON.stringify(big).length / 3000; let fit = 0; try { localStorage.clear(); for (let s = 'x'.repeat(100000), k = 0; k < 200; k++) { localStorage.setItem(`q${k}`, s); fit += 100002; } } catch { /* full */ } localStorage.clear();
  out.push(`INFO ${Math.round(per)} characters per car, room for ${(fit / 1e6).toFixed(1)} million characters = about ${Math.round(fit / per)} cars; merge took ${ms} ms`); }
{ const db = add(first, ans([car({ title: 'Kia Niro', make: 'Kia', model: 'Niro', km: 30000, listings: [as24(7)] })])).db; db.cars[0].star = true; Object.assign(db.cars[1], { hidden: true, reason: 'price' });
  const p = buildPrompt(DEFAULTS, 'nl', { known: db.cars, mode: 'both' }); eq('taste in the prompt', [/## Mijn smaak/.test(p), /- Favoriet: Volkswagen Golf[^\n]*km/.test(p), /- Afgevallen: Kia Niro[^\n]*\| te duur/.test(p)], [true, true, true]);
  eq('no taste when only rechecking', /Mijn smaak/.test(buildPrompt(DEFAULTS, 'nl', { known: db.cars, mode: 'check' })), false);
  eq('reason survives saving and copying', [cleanDb(JSON.parse(JSON.stringify(db)), T).cars[1].reason, add(emptyDb(), exportAnswer(db, T)).db.cars[1].reason], ['price', 'price']);
  eq('unknown reason dropped', parseAnswer(ans([{ ...car(), reason: '<b>x' }]), T).cars[0].reason, ''); }
for (const lang of ['nl', 'en']) for (const mode of ['both', 'new', 'check']) for (const format of ['advice', 'table', 'list', 'data']) { const p = buildPrompt({ ...DEFAULTS, format, sort2: 'distance', radius: '25' }, lang, { known: first.cars, mode }); if (/undefined|null,null|NaN|\[object/.test(p) || !p.includes('"carsearch":1')) { bad++; out.push(`FAIL prompt ${lang} ${mode} ${format}`); } }
document.querySelector('pre').textContent = `${bad ? `${bad} FAILED` : 'ALL PASSED'} of ${out.length}\n${out.join('\n')}`;
document.title = bad ? 'fail' : 'pass';
