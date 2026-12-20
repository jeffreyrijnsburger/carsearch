"""Checks the built pages: SEO tags, links, headings and colour contrast. No browser needed."""
import json, re, sys
from html.parser import HTMLParser
from pathlib import Path
site = Path(__file__).resolve().parent.parent / 'site'; base = 'https://carsearch.infamust.com'; bad = []
def ok(c, *m):
    if not c: bad.append(' '.join(map(str, m)))
class P(HTMLParser):
    def __init__(s): super().__init__(); s.tags = []; s.stack = []; s.text = {}
    def handle_starttag(s, t, a): s.tags.append((t, dict(a))); s.cur = t
    def handle_data(s, d):
        if getattr(s, 'cur', '') in ('title',): s.text[s.cur] = s.text.get(s.cur, '') + d
    def handle_endtag(s, t): s.cur = ''
target = lambda u: site / u.strip('/') / 'index.html' if u.endswith('/') else site / u.strip('/')
pages = {'/' + str(f.parent.relative_to(site)).replace('.', '', 1) + ('/' if f.parent != site else ''): f for f in site.rglob('*.html')}; alts = {}
for url, f in pages.items():
    h = f.read_text(); p = P(); p.feed(h); g = lambda t, **k: [a for x, a in p.tags if x == t and all(a.get(n.replace('_', ':')) == v for n, v in k.items())]
    ids = [a['id'] for _, a in p.tags if 'id' in a]
    ok(len(g('h1')) == 1, url, 'h1 count', len(g('h1'))); ok(15 <= len(p.text['title']) <= 62, url, 'title length', len(p.text['title']))
    d = g('meta', name='description')[0]['content']; ok(110 <= len(d) <= 160, url, 'description length', len(d))
    ok(g('link', rel='canonical')[0]['href'] == base + url, url, 'canonical'); ok(len(ids) == len(set(ids)), url, 'double ids', [i for i in ids if ids.count(i) > 1])
    alts[url] = {a['hreflang']: a['href'] for a in g('link', rel='alternate')}; ok(set(alts[url]) == {'nl', 'en', 'x-default'}, url, 'hreflang')
    for x in re.findall(r'<script type="application/ld\+json">(.*?)</script>', h): json.loads(x)
    ok('{{' not in h and 'undefined' not in h and 'None' not in h, url, 'unfilled text'); ok(not re.search(r'\son\w+=|<script>', h), url, 'inline script blocked by CSP')
    for _, a in p.tags:
        for k in ('href', 'src'):
            v = a.get(k, '')
            if v.startswith('#') and len(v) > 1: ok(v[1:] in ids or v in ('#sign-art',), url, 'dead anchor', v)
            elif v.startswith('/'): ok(target(v.split('#')[0]).is_file(), url, 'dead link', v)
for u, a in alts.items():
    for v in a.values(): ok(v.replace(base, '') in pages and alts[v.replace(base, '')] == a, u, 'hreflang not mutual', v)
locs = re.findall(r'<loc>(.*?)</loc>', (site / 'sitemap.xml').read_text()); ok(sorted(locs) == sorted(base + u for u in pages), 'sitemap', locs)
for n, least in (('og.png', 20000), ('apple-touch-icon.png', 1500), ('icon-96.png', 800)): ok((site / n).stat().st_size > least, n, 'looks empty')
# documentation for agents
import base64
sys.path.insert(0, str(site.parent)); js = (site / 'data.js').read_text()
for n in ('llms.txt', 'llms-full.txt', 'robots.txt'):
    s = (site / n).read_text(); ok('{{' not in s and 'None' not in s, n, 'unfilled text')
    for u in re.findall(re.escape(base) + r'([^\s)#<"]*)', s): ok(target(u or '/').is_file(), n, 'dead link', u)
full = (site / 'llms-full.txt').read_text(); m = re.search(r'/en/#f\.([\w-]+)\n', full); ok(json.loads(base64.urlsafe_b64decode(m[1] + '=' * (-len(m[1]) % 4)))['priceMax'] == '15000', 'llms-full.txt', 'example link')
for k in re.findall(r"^  (\w+):|, (\w+):", js[js.index('export const DEFAULTS'):js.index('export const PRESETS')], re.M): k = k[0] or k[1]; ok(f'"{k}"' in full, 'llms-full.txt', 'filter not documented:', k)
makes = re.findall(r"^  '?([^':\n]+?)'?: \[", js[js.index('export const MAKES'):js.index('export const FUELS')], re.M); ok(len(makes) > 30 and all(f'\n- {x}: ' in full for x in makes), 'llms-full.txt', 'makes missing', len(makes))
ids = [x for x in re.findall(r"^\s*\['([\w]+)', '", js[js.index('export const FUELS'):js.index('export const AGENTS')], re.M) if x not in ('comfort', 'media', 'safety', 'outside', 'electric')]; ok(len(ids) > 90 and all(f'"{x}"' in full for x in ids), 'llms-full.txt', 'ids missing', [x for x in ids if f'"{x}"' not in full][:9], len(ids))
css = (site / 'styles.css').read_text()
def tok(sel): return dict(re.findall(r'(--[\w-]+): (#[0-9a-f]{3,6})\b', css[css.index(sel):css.index('}', css.index(sel))]))
def lum(c):
    c = c.lstrip('#'); c = ''.join(x * 2 for x in c) if len(c) == 3 else c; v = [int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    v = [x / 12.92 if x <= .03928 else ((x + .055) / 1.055) ** 2.4 for x in v]; return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]
def con(a, b): a, b = sorted((lum(a), lum(b)), reverse=True); return (a + .05) / (b + .05)
for name, t in (('neon', tok(':root {')), ('daylight', {**tok(':root {'), **tok(':root[data-theme="light"] {')})):
    for fg in ('--ink', '--muted', '--neon-text', '--argon', '--amber'):
        for bg in ('--bg', '--surface', '--sunk'): ok(con(t[fg], t[bg]) >= 4.5, name, fg, 'on', bg, round(con(t[fg], t[bg]), 2))
    for bg in ('--surface', '--bg'): ok(con(t['--edge'], t[bg]) >= 3, name, 'edge on', bg, round(con(t['--edge'], t[bg]), 2))
    ok(con(t['--on-ink'], t['--on'] if '--on' in t else '#351f1b') >= 4.5, name, 'selected')
print('PAGES:', 'ALL PASSED' if not bad else '\n  '.join([f'{len(bad)} FAILED', *bad])); sys.exit(bool(bad))
