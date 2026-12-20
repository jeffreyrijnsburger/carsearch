#!/usr/bin/env python3
"""Writes the HTML pages, sitemap and icons into site/. Texts come from site/data.js and src/guide.*.html.
Run after changing a text or the logo: python3 build.py"""
import datetime, html, json, re, sys
from pathlib import Path
root = Path(__file__).resolve().parent; site = root / 'site'; sys.path.insert(0, str(root / 'src'))
import logo

BASE = 'https://carsearch.infamust.com'
data = (site / 'data.js').read_text()
ui = data[data.index('export const UI'):data.index('export const RESULT_SORTS')]
blocks = dict(zip(('nl', 'en'), ui.split('\n  en: {')))
T = {k: {m[1]: m[2].replace("\\'", "'") for m in re.finditer(r"(\w+): '((?:[^'\\]|\\.)*)'", v)} for k, v in blocks.items()}
PATHS = {'home': {'nl': '/', 'en': '/en/'}, 'guide': {'nl': '/handleiding/', 'en': '/en/guide/'}}
META = {
    ('home', 'nl'): ('Carsearch: AI-prompt om een tweedehands auto te zoeken', 'Kies merk, prijs, bouwjaar en opties en kopieer een prompt waarmee ChatGPT, Claude of een andere AI-agent het actuele auto-aanbod doorzoekt. Gratis.'),
    ('home', 'en'): ('Carsearch: AI prompt to find a used car in the Netherlands', 'Pick make, price, year and features and copy a prompt that lets ChatGPT, Claude or another AI agent search the cars for sale right now. Free.'),
    ('guide', 'nl'): ('Handleiding: auto zoeken met een AI-agent | Carsearch', 'Zo zoek je een tweedehands auto met een AI-agent: filters kiezen, prompt kopiëren, antwoord terugplakken en bijhouden welke auto verkocht of goedkoper is.'),
    ('guide', 'en'): ('Guide: find a used car with an AI agent | Carsearch', 'How to find a used car with an AI agent: pick filters, copy the prompt, paste the answer back and keep track of which cars are sold or cheaper.'),
}
HOW = {
    'nl': ('Zo werkt het', ['Kies je filters en kopieer de prompt.', 'Plak hem in een AI-agent die op internet zoekt. Die bekijkt de advertenties van nu.', 'Plak het antwoord terug. Je ziet welke auto’s nieuw, goedkoper of verkocht zijn, zonder dubbele.'], 'Lees de handleiding'),
    'en': ('How it works', ['Pick your filters and copy the prompt.', 'Paste it into an AI agent that searches the web. It looks at the listings of today.', 'Paste the answer back. You see which cars are new, cheaper or sold, without duplicates.'], 'Read the guide'),
}
GUIDE = {'nl': 'Handleiding', 'en': 'Guide'}
esc = lambda s: html.escape(s, quote=True)

def head(kind, lang):
    title, desc = META[kind, lang]; url = BASE + PATHS[kind][lang]
    ld = {'@context': 'https://schema.org', '@type': 'WebApplication', 'name': 'Carsearch', 'url': url, 'description': desc, 'inLanguage': lang, 'applicationCategory': 'UtilitiesApplication', 'operatingSystem': 'Any', 'browserRequirements': 'JavaScript', 'image': BASE + '/og.png', 'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'EUR'}} if kind == 'home' \
        else {'@context': 'https://schema.org', '@type': 'TechArticle', 'headline': title.split(' | ')[0], 'description': desc, 'inLanguage': lang, 'url': url, 'image': BASE + '/og.png', 'isPartOf': {'@type': 'WebSite', 'name': 'Carsearch', 'url': BASE + '/'}}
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
{'<script type="module" src="/app.js"></script>' if kind == 'home' else ''}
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

def home(lang):
    t = {k: esc(v) for k, v in T[lang].items()}; how = HOW[lang]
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
        <span class="label">{t['startWith']}</span>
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
          <button type="button" class="link" id="reset">{t['reset']}</button>
        </div>
      </div>
      <fieldset id="known" class="known" hidden>
        <legend class="label">{t['known']}</legend>
        <label class="check"><input type="radio" name="mode" value="both"><span>{t['mBoth']}</span></label>
        <label class="check"><input type="radio" name="mode" value="new"><span>{t['mNew']}</span></label>
        <label class="check"><input type="radio" name="mode" value="check"><span>{t['mCheck']}</span></label>
      </fieldset>
      <button type="button" class="copy" data-copy>{t['copy']}</button>
      <pre id="prompt" tabindex="0" aria-labelledby="prompt-title"></pre>
      <div class="agents">
        <span class="label">{t['openIn']}</span>
        <div id="agents"></div>
        <p class="hint">{t['openNote']} <a href="#results">{t['afterCopy']}</a></p>
      </div>
    </section>
  </div>

  <section class="how">
    <h2>{how[0]}</h2>
    <ol>{''.join(f'<li>{esc(x)}</li>' for x in how[1])}</ol>
    <p><a href="{PATHS['guide'][lang]}">{how[2]}</a></p>
  </section>
</main>

<main id="results" hidden></main>

<footer><p>{t['foot']}</p></footer>

<div class="bar">
  <a href="#result">{t['view']}</a>
  <button type="button" class="copy" data-copy>{t['copy']}</button>
</div>
<div id="toast" class="toast" role="status" aria-live="polite"></div>
</body>
</html>
'''

def guide(lang):
    body = (root / f'src/guide.{lang}.html').read_text()
    toc = ''.join(f'<li><a href="#{i}">{x}</a></li>' for i, x in re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body))
    label = 'Op deze pagina' if lang == 'nl' else 'On this page'
    return head('guide', lang) + f'''<body>
{top('guide', lang)}
<main class="guide">
<nav class="toc" aria-label="{label}"><span class="label">{label}</span><ul>{toc}</ul></nav>
<article>
{body}</article>
</main>

<footer><p>{esc(T[lang]['foot'])}</p></footer>
</body>
</html>
'''

def main():
    changed = False
    for kind, make in (('home', home), ('guide', guide)):
        for lang, path in PATHS[kind].items():
            f = site / path.strip('/') / 'index.html'; f.parent.mkdir(parents=True, exist_ok=True); page = make(lang)
            if not f.exists() or f.read_text() != page: f.write_text(page); changed = True
    old = re.search(r'<lastmod>(.*?)<', (site / 'sitemap.xml').read_text()) if (site / 'sitemap.xml').exists() else None
    today = old[1] if old and not changed else datetime.date.today().isoformat()
    urls = ''.join(f'<url><loc>{BASE}{p}</loc><lastmod>{today}</lastmod>' + ''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{BASE}{q}"/>' for l, q in PATHS[k].items()) + '</url>\n' for k in PATHS for p in PATHS[k].values())
    (site / 'sitemap.xml').write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n{urls}</urlset>\n')
    (site / 'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n')
    (site / 'favicon.svg').write_text(logo.icon())
    # Source for og.png and the PNG icons (see test/images.sh)
    (root / 'test/images.html').write_text(f'''<!DOCTYPE html><html data-theme="dark"><meta charset="utf-8"><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/test/images.css">
<div class="say"><h1>{esc(T['nl']['h1'])}</h1><p>carsearch.infamust.com</p></div>{logo.sign()}</html>''')
    (root / 'test/icon.html').write_text('<!DOCTYPE html><link rel="stylesheet" href="/test/images.css">' + logo.icon().replace('<svg ', '<svg width="512" height="512" ', 1))
    print('pages:', *sorted(str(p.relative_to(site)) for p in site.rglob('*.html')))

main()
