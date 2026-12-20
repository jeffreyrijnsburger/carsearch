export const $ = (id) => document.getElementById(id);

export const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  remove(k) { try { localStorage.removeItem(k); } catch { /* storage blocked */ } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; /* storage blocked or full: the page still works */ } },
};

// Text always goes in as text, never as HTML.
export function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (k === 'value' || k === 'checked') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat().filter((x) => x != null && x !== false && x !== ''));
  return e;
}
