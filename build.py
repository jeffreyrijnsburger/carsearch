#!/usr/bin/env python3
"""Writes the HTML pages, sitemap, robots.txt, documentation for AI agents and favicon into site/. Texts come from site/data.js and src/.
Run after changing a text or the logo: python3 build.py"""
import base64, datetime, html, json, re, sys
from pathlib import Path
root = Path(__file__).resolve().parent; site = root / 'site'; sys.path.insert(0, str(root / 'src'))
import logo

BASE = 'https://carsearch.infamust.com'
data = (site / 'data.js').read_text()
ui = data[data.index('export const UI'):data.index('export const RESULT_SORTS')]
blocks = dict(zip(('nl', 'en'), ui.split('\n  en: {')))
T = {k: {m[1]: m[2].replace("\\'", "'") for m in re.finditer(r"(\w+): '((?:[^'\\]|\\.)*)'", v)} for k, v in blocks.items()}
PATHS = {'home': {'nl': '/', 'en': '/en/'}, 'guide': {'nl': '/handleiding/', 'en': '/en/guide/'}, 'privacy': {'nl': '/privacy/', 'en': '/en/privacy/'}}
META = {
    ('home', 'nl'): ('Carsearch: AI-prompt om een tweedehands auto te zoeken', 'Kies merk, prijs, bouwjaar en opties en kopieer een prompt waarmee ChatGPT, Claude of een andere AI-agent het actuele auto-aanbod doorzoekt. Gratis.'),
    ('home', 'en'): ('Carsearch: AI prompt to find a used car in the Netherlands', 'Pick make, price, year and features and copy a prompt that lets ChatGPT, Claude or another AI agent search the cars for sale right now. Free.'),
    ('privacy', 'nl'): ('Privacy: je gegevens blijven in je browser | Carsearch', 'Carsearch bewaart je filters en auto’s niet op een server. Lees wat er in je eigen browser staat, wat je zelf deelt en hoe je alles in één keer wist.'),
    ('privacy', 'en'): ('Privacy: your data stays in your browser | Carsearch', 'Carsearch does not keep your filters or cars on a server. Read what is in your own browser, what you share yourself and how to clear it all at once.'),
    ('guide', 'nl'): ('Handleiding: auto zoeken met een AI-agent | Carsearch', 'Zo zoek je een tweedehands auto met een AI-agent: filters kiezen, prompt kopiëren, antwoord terugplakken en bijhouden welke auto verkocht of goedkoper is.'),
    ('guide', 'en'): ('Guide: find a used car with an AI agent | Carsearch', 'How to find a used car with an AI agent: pick filters, copy the prompt, paste the answer back and keep track of which cars are sold or cheaper.'),
}
HOW = {
    'nl': ('Zo werkt het', ['Kies je filters en kopieer de prompt.', 'Plak hem in een AI-agent die op internet zoekt. Die bekijkt de advertenties van nu.', 'Plak het antwoord terug. Je ziet welke auto’s nieuw, goedkoper of verkocht zijn, zonder dubbele.'], 'Lees de handleiding'),
    'en': ('How it works', ['Pick your filters and copy the prompt.', 'Paste it into an AI agent that searches the web. It looks at the listings of today.', 'Paste the answer back. You see which cars are new, cheaper or sold, without duplicates.'], 'Read the guide'),
}
GUIDE = {'nl': 'Handleiding', 'en': 'Guide'}
FOR_AGENTS = {'nl': 'Voor AI-agents', 'en': 'For AI agents'}
FAQ = {
    'nl': ('Veelgestelde vragen', [
        ('Is Carsearch gratis?', 'Ja, en je hebt geen account nodig. Voor je AI-agent gelden de kosten en regels van die dienst.'),
        ('Met welke AI-agents werkt het?', 'Met elke agent die op internet kan zoeken, zoals ChatGPT, Claude, Gemini, Perplexity of Le Chat. Niet elke autosite laat elke agent toe. De agent meldt welke sites niet lukten.'),
        ('Op welke sites zoekt de agent?', 'Op de sites die jij kiest: Marktplaats, AutoScout24, Gaspedaal, AutoTrack, viaBOVAG, AutoWereld, 2dehands en mobile.de.'),
        ('Worden mijn gegevens bewaard?', 'Niet op een server. Je filters en auto’s staan alleen in je eigen browser, en je wist ze wanneer je wilt.')], 'Lees meer over privacy'),
    'en': ('Frequently asked questions', [
        ('Is Carsearch free?', 'Yes, and you do not need an account. The costs and rules of your AI agent’s own service apply there.'),
        ('Which AI agents does it work with?', 'Any agent that can search the web, such as ChatGPT, Claude, Gemini, Perplexity or Le Chat. Not every car site allows every agent. The agent tells you which sites did not work.'),
        ('Which sites does the agent search?', 'The ones you choose: Marktplaats, AutoScout24, Gaspedaal, AutoTrack, viaBOVAG, AutoWereld, 2dehands and mobile.de.'),
        ('Is my data kept?', 'Not on a server. Your filters and cars are only in your own browser, and you can clear them whenever you like.')], 'Read more about privacy'),
}
esc = lambda s: html.escape(s, quote=True)

SCRIPT = {'home': '\n<script type="module" src="/app.js"></script>', 'privacy': '\n<script type="module" src="/privacy.js"></script>'}

def head(kind, lang):
    title, desc = META[kind, lang]; url = BASE + PATHS[kind][lang]
    site_ld = {'@type': 'WebSite', '@id': BASE + '/#site', 'name': 'Carsearch', 'url': BASE + '/', 'inLanguage': ['nl', 'en']}
    if kind == 'home': graph = [site_ld,
        {'@type': 'WebApplication', 'name': 'Carsearch', 'url': url, 'description': desc, 'inLanguage': lang, 'applicationCategory': 'UtilitiesApplication', 'operatingSystem': 'Any', 'browserRequirements': 'JavaScript', 'image': BASE + '/og.png', 'isAccessibleForFree': True, 'license': 'https://opensource.org/license/mit', 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'EUR'}},
        {'@type': 'FAQPage', 'inLanguage': lang, 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in FAQ[lang][1]]}]
    else: graph = [site_ld,
        {'@type': 'TechArticle' if kind == 'guide' else 'WebPage', 'headline' if kind == 'guide' else 'name': title.split(' | ')[0], 'description': desc, 'inLanguage': lang, 'url': url, 'image': BASE + '/og.png', 'isPartOf': {'@id': BASE + '/#site'}},
        {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': n, 'name': x, 'item': BASE + p} for n, (x, p) in enumerate((('Carsearch', PATHS['home'][lang]), (GUIDE[lang] if kind == 'guide' else 'Privacy', PATHS[kind][lang])), 1)]}]
    ld = {'@context': 'https://schema.org', '@graph': graph}
    alt = ''.join(f'<link rel="alternate" hreflang="{l}" href="{BASE}{p}">\n' for l, p in [*PATHS[kind].items(), ('x-default', PATHS[kind]['nl'])])
    return f'''<!DOCTYPE html>
<html lang="{lang}" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}">
{alt}<meta name="color-scheme" content="dark light">
<meta name="theme-color" content="#0f1113">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Carsearch">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:locale" content="{'nl_NL' if lang == 'nl' else 'en_GB'}">
<meta property="og:image" content="{BASE}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/icon-96.png" sizes="96x96" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/barlow-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/barlow-semi-condensed-700.woff2" as="font" type="font/woff2" crossorigin>
<script src="/boot.js"></script>
<link rel="stylesheet" href="/styles.css">
<link rel="help" type="text/plain" href="/llms.txt" title="Documentation for AI agents">{SCRIPT.get(kind, '')}
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head>
'''

def top(kind, lang):
    t = T[lang]; home = PATHS['home'][lang]
    at = '' if kind == 'home' else home
    cur = ' aria-current="page"'
    langs = ''.join(f'<a href="{PATHS[kind][l]}" hreflang="{l}" lang="{l}" aria-label="{n}"{cur if l == lang else ""}>{l.upper()}</a>' for l, n in (('nl', 'Nederlands'), ('en', 'English')))
    return f'''<header class="top">
  <a class="home" href="{home}">{logo.header()}</a>
  <nav class="nav">
    <a href="{at}#search" data-view="search"{cur if kind == 'home' else ''}>{t['navSearch']}</a>
    <a href="{at}#results" data-view="results">{t['navResults']} <span class="count" id="count"></span></a>
    <a href="{PATHS['guide'][lang]}"{cur if kind == 'guide' else ''}>{GUIDE[lang]}</a>
  </nav>
  <div class="tools">
    <div class="langs" role="group" aria-label="{t['language']}">{langs}</div>
    <button type="button" id="theme" class="theme" aria-label="{t['theme']}" title="{t['theme']}"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/></svg></button>
  </div>
</header>
'''

def footer(lang):
    return f'''<footer>
  <p>{esc(T[lang]['foot'])}</p>
  <p class="foot-links"><a href="{PATHS['privacy'][lang]}">Privacy</a> <a href="/llms.txt">{FOR_AGENTS[lang]}</a> <a href="https://github.com/jeffreyrijnsburger/carsearch">GitHub</a></p>
</footer>'''

def home(lang):
    t = {k: esc(v) for k, v in T[lang].items()}; how = HOW[lang]; faq = FAQ[lang]
    noscript = 'Zet JavaScript aan om je prompt te maken.' if lang == 'nl' else 'Turn on JavaScript to build your prompt.'
    return head('home', lang) + f'''<body class="has-bar">
{top('home', lang)}
<main id="search">
  <div class="intro">
    <div>
      <h1>{t['h1']}</h1>
      <p>{t['intro']}</p>
      <noscript><p class="warn">{noscript}</p></noscript>
    </div>
    {logo.sign()}
  </div>

  <div class="layout">
    <div class="form">
      <div class="start">
        <div class="start-top"><span class="label">{t['startWith']}</span><button type="button" class="link" data-reset hidden>{t['reset']}</button></div>
        <div id="presets" class="presets"></div>
      </div>
      <form id="filters" autocomplete="off"></form>
    </div>

    <section class="result" id="result" aria-labelledby="prompt-title">
      <div class="plate live"><span class="eu" aria-hidden="true">NL</span><span class="reg" data-summary></span></div>
      <div class="result-head">
        <h2 id="prompt-title">{t['prompt']}</h2>
        <div class="minor">
          <button type="button" class="link" id="share">{t['share']}</button>
          <button type="button" class="link" data-reset hidden>{t['reset']}</button>
        </div>
      </div>
      <fieldset id="known" class="known" hidden>
        <legend class="label">{t['known']}</legend>
        <label class="check"><input type="radio" name="mode" value="both"><span>{t['mBoth']}</span></label>
        <label class="check"><input type="radio" name="mode" value="new"><span>{t['mNew']}</span></label>
        <label class="check"><input type="radio" name="mode" value="check"><span>{t['mCheck']}</span></label>
      </fieldset>
      <div class="go"><button type="button" class="copy" data-copy>{t['copy']}</button><a href="#results" class="next" data-next hidden>{t['toResults']}</a></div>
      <pre id="prompt" tabindex="0" aria-labelledby="prompt-title"></pre>
      <div class="agents">
        <span class="label">{t['openIn']}</span>
        <div id="agents"></div>
        <p class="hint">{t['openNote']}</p>
      </div>
    </section>
  </div>

  <section class="how">
    <h2>{how[0]}</h2>
    <ol>{''.join(f'<li>{esc(x)}</li>' for x in how[1])}</ol>
    <p><a href="{PATHS['guide'][lang]}">{how[2]}</a></p>
  </section>

  <section class="faq">
    <h2>{faq[0]}</h2>
    <div>{''.join(f'<div><h3>{esc(q)}</h3><p>{esc(a)}</p></div>' for q, a in faq[1])}</div>
    <p><a href="{PATHS['privacy'][lang]}">{faq[2]}</a></p>
  </section>
</main>

<main id="results" hidden></main>

{footer(lang)}

<div class="bar">
  <a href="#result">{t['view']}</a>
  <a href="#results" class="next" data-next hidden>{t['toResults']}</a>
  <button type="button" class="copy" data-copy>{t['copy']}</button>
</div>
<div id="toast" class="toast" role="status" aria-live="polite"></div>
</body>
</html>
'''

def article(kind, lang):
    body = (root / f'src/{kind}.{lang}.html').read_text()
    toc = ''.join(f'<li><a href="#{i}">{x}</a></li>' for i, x in re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body))
    label = 'Op deze pagina' if lang == 'nl' else 'On this page'
    return head(kind, lang) + f'''<body>
{top(kind, lang)}
<main class="guide">
<nav class="toc" aria-label="{label}"><span class="label">{label}</span><ul>{toc}</ul></nav>
<article>
{body}</article>
</main>

{footer(lang)}
</body>
</html>
'''

# ---------- documentation for AI agents ----------
# The lists come straight from data.js, so the documentation cannot fall behind.

def block(name): return re.search(rf'export const {name} = (.*?);\n', data, re.S)[1]

def choices(name):
    if name == 'RADII': return [('', 'any distance')] + [(n, f'within {n} km') for n in re.search(r'\[(\d[\d, ]+)\]', block(name))[1].split(', ')]
    if name == 'COUNTS': return [(n, f'{n} cars') for n in re.findall(r"'(\d+)'", block(name))]
    rows = re.findall(r"\['((?:[^'\\]|\\.)*)', '((?:[^'\\]|\\.)*)', '((?:[^'\\]|\\.)*)'(, \[)?", block(name))
    return [(r[0], (r[1] if name == 'SITES' else r[2]).replace("\\'", "'")) for r in rows if not r[3]] # r[3]: heading of a group

FIELDS = [
    ('One value', [('gear', 'GEARS'), ('doors', 'DOORS'), ('seats', 'SEATS'), ('drive', 'DRIVES'), ('euro', 'EUROS'), ('apk', 'APKS'), ('seller', 'SELLERS'), ('radius', 'RADII'), ('since', 'SINCE'), ('sort', 'SORTS'), ('sort2', 'SORTS'), ('count', 'COUNTS'), ('format', 'FORMATS')]),
    ('A list of values', [('fuel', 'FUELS'), ('body', 'BODIES'), ('color', 'COLORS'), ('cond', 'CONDITIONS'), ('sellerExtra', 'SELLER_EXTRAS'), ('countries', 'COUNTRIES'), ('sites', 'SITES')]),
]
NONE = {'sort2': '"" none, '} # the empty choice is added by the form, not by data.js
EXAMPLE = {'cars': [{'make': 'Volkswagen', 'models': ['Golf', 'Polo'], 'other': '', 'trim': ''}], 'priceMax': '15000', 'yearMin': '2018', 'kmMax': '120000', 'fuel': ['petrol'], 'gear': 'auto', 'opts': {'towbar': 'must'}}

def for_agents(text):
    defaults = json.loads(re.sub(r',(\s*})', r'\1', re.sub(r'(\w+):', r'"\1":', block('DEFAULTS')).replace("'", '"')))
    show = lambda v: json.dumps(v, ensure_ascii=False)
    ids = lambda name: ', '.join(f'{show(i)} {label}' if i else f'"" {label.lower()}' for i, label in choices(name))
    out = ['Cars:', '', '- "cars": a list of at most 8 objects with "make", "models" (a list), "other" (text, several models separated by commas) and "trim" (text). Leave "models" empty for every model.', '',
           'Whole numbers, written as text with digits only, such as "15000":', '', '- "priceMin", "priceMax": asking price in euros', '- "yearMin", "yearMax": year', '- "kmMin", "kmMax": mileage in km', '- "hpMin", "hpMax": power in hp', '- "tow": braked towing weight in kg, at least', '- "range": WLTP range in km, at least', '- "soh": battery health in percent, at least', '']
    for title, rows in FIELDS:
        out += [title + ':', ''] + [f'- "{k}": {NONE.get(k, "")}{ids(name)}' + (f'. Default: {show(defaults[k])}' if defaults[k] else '') for k, name in rows] + ['']
    out += ['Features, as an object such as {"towbar": "must", "carplay": "nice"}. "must" is a requirement and "nice" a preference:', '', f'- "opts": {ids("OPTION_GROUPS")}', '',
            'true or false:', '', *(f'- "{k}": {what}. Default: {show(defaults[k])}' for k, what in (('flex', 'also show cars that just miss the requirements'), ('rdw', 'check Dutch licence plates with the RDW'), ('costs', 'estimate monthly running costs'))), '',
            'Free text:', '', '- "exclude": what to leave out, at most 300 characters', '- "place": postcode or town, at most 80 characters', '- "notes": anything else the agent should know, at most 2000 characters']
    names = lambda line: ', '.join(x.replace('\\', '') for x in re.findall(r"'((?:[^'\\]|\\.)*)'", line))
    makes = '\n'.join(f'- {m}: {names(models)}' for m, models in re.findall(r"^  '?([^':\n]+?)'?: \[(.*)\],$", block('MAKES'), re.M))
    fmt = re.sub(r'^#', '##', (root / 'docs/answer-format.md').read_text().split('\n', 1)[1].strip(), flags=re.M)
    link = f"{BASE}/en/#f." + base64.urlsafe_b64encode(json.dumps(EXAMPLE).encode()).decode().rstrip('=')
    for k, v in {'FIELDS': '\n'.join(out), 'MAKES': makes, 'ANSWER_FORMAT': fmt, 'EXAMPLE_JSON': json.dumps(EXAMPLE), 'EXAMPLE_LINK': link, 'BASE': BASE}.items(): text = text.replace('{{' + k + '}}', v)
    return text

def main():
    changed = False
    for kind in PATHS:
        for lang, path in PATHS[kind].items():
            f = site / path.strip('/') / 'index.html'; f.parent.mkdir(parents=True, exist_ok=True); page = home(lang) if kind == 'home' else article(kind, lang)
            if not f.exists() or f.read_text() != page: f.write_text(page); changed = True
    old = re.search(r'<lastmod>(.*?)<', (site / 'sitemap.xml').read_text()) if (site / 'sitemap.xml').exists() else None
    today = old[1] if old and not changed else datetime.date.today().isoformat()
    urls = ''.join(f'<url><loc>{BASE}{p}</loc><lastmod>{today}</lastmod>' + ''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{BASE}{q}"/>' for l, q in PATHS[k].items()) + '</url>\n' for k in PATHS for p in PATHS[k].values())
    (site / 'sitemap.xml').write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n{urls}</urlset>\n')
    (site / 'robots.txt').write_text(f'# Everyone is welcome, including AI agents and their crawlers.\n# Documentation for agents: {BASE}/llms.txt\nUser-agent: *\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n')
    for name in ('llms.txt', 'llms-full.txt'): (site / name).write_text(for_agents((root / 'src' / name).read_text()))
    (site / 'favicon.svg').write_text(logo.icon())
    # Source for og.png and the PNG icons (see test/images.sh)
    (root / 'test/images.html').write_text(f'''<!DOCTYPE html><html data-theme="dark"><meta charset="utf-8"><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/test/images.css">
<div class="say"><h1>{esc(T['nl']['h1'])}</h1><p>carsearch.infamust.com</p></div>{logo.sign()}</html>''')
    (root / 'test/icon.html').write_text('<!DOCTYPE html><link rel="stylesheet" href="/test/images.css">' + logo.icon().replace('<svg ', '<svg width="512" height="512" ', 1))
    print('pages:', *sorted(str(p.relative_to(site)) for p in site.rglob('*.html')))

main()
