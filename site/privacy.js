// Shows what this browser keeps, and clears it.
import { UI } from './data.js';
import { $, store } from './dom.js';

const t = UI[document.documentElement.lang === 'en' ? 'en' : 'nl'];
const KEYS = ['carsearch', 'carsearch-results', 'carsearch-mode', 'carsearch-sort', 'carsearch-theme'];
let backup = null;

function show() {
  let cars = 0;
  try { cars = JSON.parse(store.get('carsearch-results')).cars.length; } catch { /* none, or damaged */ }
  const parts = [store.get('carsearch') && t.keptFilters, cars && t.keptCars(cars), ['mode', 'sort', 'theme'].some((k) => store.get(`carsearch-${k}`)) && t.keptSettings].filter(Boolean);
  $('stored').textContent = parts.length ? t.kept(parts.join(', ')) : backup ? t.wiped : t.keptNothing;
  $('wipe').hidden = !KEYS.some((k) => store.get(k) != null);
  $('unwipe').hidden = !backup;
}

$('wipe').addEventListener('click', () => {
  backup = KEYS.map((k) => [k, store.get(k)]).filter(([, v]) => v != null);
  KEYS.forEach(store.remove);
  document.documentElement.dataset.theme = 'dark';
  show(); $('unwipe').focus();
});
$('unwipe').addEventListener('click', () => {
  for (const [k, v] of backup) store.set(k, v);
  if (store.get('carsearch-theme') === 'light') document.documentElement.dataset.theme = 'light';
  backup = null; show(); $('wipe').focus();
});
addEventListener('storage', show); // changed in another tab
addEventListener('pageshow', show);
show();
