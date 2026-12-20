"""Drives the real page in headless Chromium. Started by run.sh, which also sets CHROME and CHROMEDRIVER. Usage: ui.py OUTDIR"""
import base64, json, subprocess, sys, time, urllib.request, shutil, os
out = sys.argv[1]; os.makedirs(out, exist_ok=True); prof = os.path.abspath(out) + '/profile'; shutil.rmtree(prof, ignore_errors=True)
drv = subprocess.Popen([os.environ['CHROMEDRIVER'], '--port=9517'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
def call(m, path, body=None):
    r = urllib.request.Request('http://127.0.0.1:9517' + path, method=m, data=None if body is None else json.dumps(body).encode(), headers={'Content-Type': 'application/json'})
    try: return json.load(urllib.request.urlopen(r, timeout=90))['value']
    except urllib.error.HTTPError as e: raise RuntimeError(e.read().decode()[:400])
def until(f, seconds=5):
    """Some things happen just after a click. Wait for the result, not for a fixed time."""
    end = time.time() + seconds
    while not f():
        if time.time() > end: return False
        time.sleep(.05)
    return True
fails = 0
def ok(name, cond, info=''):
    global fails
    fails += not cond; print('ok  ' if cond else 'FAIL', name, '' if cond else info)
try:
    for _ in range(60):
        try: call('GET', '/status'); break
        except Exception: time.sleep(.2)
    S = '/session/' + call('POST', '/session', {'capabilities': {'alwaysMatch': {'goog:loggingPrefs': {'browser': 'ALL'}, 'goog:chromeOptions': {'binary': os.environ['CHROME'], 'args': ['--headless=new', '--no-sandbox', '--user-data-dir=' + prof, '--lang=nl', '--window-size=1360,900']}}}})['sessionId']
    js = lambda code, *a: call('POST', S + '/execute/sync', {'script': code, 'args': list(a)})
    cdp = lambda c, **p: call('POST', S + '/goog/cdp/execute', {'cmd': c, 'params': p})
    def size(w, h, mobile=False): cdp('Emulation.setDeviceMetricsOverride', width=w, height=h, deviceScaleFactor=1, mobile=mobile)
    def shot(name, full=False):
        p = {'format': 'png', 'captureBeyondViewport': full}
        if full:
            m = cdp('Page.getLayoutMetrics')['cssContentSize']; p['clip'] = {'x': 0, 'y': 0, 'width': m['width'], 'height': min(m['height'], 4000), 'scale': 1}
        open(f'{out}/{name}.png', 'wb').write(base64.b64decode(cdp('Page.captureScreenshot', **p)['data']))
    def find(x): return list(call('POST', S + '/element', {'using': 'xpath', 'value': x}).values())[0]
    def click(x): e = find(x); js('arguments[0].scrollIntoView({block:"center"})', {'element-6066-11e4-a52e-4f735466cecf': e}); call('POST', f'{S}/element/{e}/click', {})
    def keys(x, t): call('POST', f'{S}/element/{find(x)}/value', {'text': t})
    prompt = lambda: js('return document.getElementById("prompt").textContent')
    U = 'http://127.0.0.1:8137/'
    size(1360, 900); call('POST', S + '/url', {'url': U})
    ok('starts in Dutch', js('return document.documentElement.lang') == 'nl' and 'Eisen' in prompt(), prompt()[:200])
    shot('1-start')
    f = lambda label: f'//label[normalize-space()="{label}"]/following-sibling::*[1]'
    js('const s=document.querySelector(".car select"); s.value="Volkswagen"; s.dispatchEvent(new Event("change"))')
    M = lambda m: click(f'//div[@class="models"]//span[text()="{m}"]/..')
    for m in ('Golf', 'Polo', 'T-Roc'): M(m)
    ok('several models of one make', '- Auto: Volkswagen Golf, Polo of T-Roc' in prompt() and 'Zoek elk model apart.' in prompt(), prompt()[:400]); ok('plate sums them up', js('return document.querySelector("[data-summary]").textContent') == 'Volkswagen Golf, Polo +1', js('return document.querySelector("[data-summary]").textContent'))
    js('scrollTo(0,0)'); shot('12-models')
    click('//button[text()="Nog een merk toevoegen"]'); js('const s=document.querySelectorAll(".car select")[1]; s.value="Toyota"; s.dispatchEvent(new Event("change"))'); M('Corolla'); ok('two makes become a list', '- Auto, een van deze:\n  - Volkswagen Golf, Polo of T-Roc\n  - Toyota Corolla' in prompt(), prompt()[:400])
    click('(//button[@class="remove"])[2]'); M('Polo'); M('T-Roc'); ok('models can be switched off again', '- Auto: Volkswagen Golf\n' in prompt())
    keys('(//div[contains(@class,"trio")]//input)[2]', '15000'); keys('(//div[contains(@class,"trio")]//input)[3]', '2018'); keys('(//div[contains(@class,"trio")]//input)[6]', '120000')
    click('//span[text()="Benzine"]/..'); click('//span[text()="Automaat"]/..')
    click('//h2[text()="Opties"]/..'); click('//button[contains(@class,"chip-btn")][starts-with(.,"Trekhaak")]'); click('//button[contains(@class,"chip-btn")][starts-with(.,"Apple CarPlay")]'); click('//button[contains(@class,"chip-btn")][starts-with(.,"Apple CarPlay")]')
    p = prompt()
    for want in ['Volkswagen Golf', 'maximaal € 15.000', '2018 of nieuwer', 'maximaal 120.000 km', 'Brandstof: benzine', 'Transmissie: automaat', '- Opties: trekhaak', '- Apple CarPlay', '"carsearch":1']: ok('prompt has ' + want, want in p, p[:900])
    ok('RDW toggle has its own text', 'Laat kentekens controleren bij de RDW' in js('return document.getElementById("filters").textContent'))
    ok('price shown with dot', js('return document.querySelectorAll(".trio input")[1].value') == '15.000')
    js('scrollTo(0,0)'); shot('2-filled')
    open(out + '/prompt-nl.txt', 'w').write(p)
    click('//div[@class="langs"]/a[2]'); ok('English keeps filters', 'at most €15,000' in prompt() and 'Volkswagen Golf' in prompt()); open(out + '/prompt-en.txt', 'w').write(prompt()); click('//div[@class="langs"]/a[1]')
    shown = lambda: js('return [...document.querySelectorAll("[data-next]")].filter(e=>e.offsetParent||getComputedStyle(e).display!=="none").length')
    js('window.__c=[]; navigator.clipboard.writeText=async t=>{window.__c.push(t)}'); ok('no results button before copying', shown() == 0, shown())
    click('//section[@id="result"]//button[@data-copy]'); ok('copy gives whole prompt', js('return window.__c[0]') == prompt()); ok('copy confirmed', 'Prompt gekopieerd' in js('return document.getElementById("toast").textContent'))
    ok('results button after copying', shown() == 2, shown()); js('scrollTo(0,0)'); shot('18-copied'); call('POST', S + '/refresh', {}); ok('results button survives a reload', shown() == 2); js('window.__c=[]; navigator.clipboard.writeText=async t=>{window.__c.push(t)}; window.__c.push("")')
    click('//button[@id="share"]'); shared = js('return window.__c[1]')
    # results
    click('//section[@id="result"]//a[@data-next]'); ok('results button opens the results', until(lambda: js('return !document.getElementById("results").hidden && document.activeElement.id') == 'answer'), js('return [document.getElementById("results").hidden, document.activeElement.id, location.hash]')); shot('3-results-empty')
    L = lambda site, url, **k: {'site': site, 'url': url, 'price': 14950, 'listed': '2026-12-14', 'status': 'for_sale', 'checked': time.strftime('%Y-%m-%d'), **k}
    cars = [
      {'id': None, 'title': 'Volkswagen Golf 1.5 TSI Life <img src=x onerror=alert(1)>', 'make': 'Volkswagen', 'model': 'Golf', 'plate': 'GB-001-B', 'price': 14950, 'year': 2019, 'km': 82000, 'fuel': 'petrol', 'gear': 'auto', 'hp': 130, 'town': 'Utrecht', 'distance_km': 12, 'seller': 'dealer', 'seller_name': 'Voorbeeldgarage', 'apk': '2027-05-01', 'score': 8, 'note': 'Goed onderhouden, trekhaak zit erop.', 'listings': [L('Marktplaats', 'https://www.marktplaats.nl/v/auto-s/volkswagen/m2100000001-golf')]},
      {'id': None, 'title': 'Volkswagen Golf 1.5 TSI', 'make': 'Volkswagen', 'model': 'Golf', 'price': 14750, 'year': 2019, 'km': 82010, 'fuel': 'benzine', 'gear': 'automaat', 'town': 'Utrecht', 'listings': [L('AutoScout24', 'https://www.autoscout24.nl/aanbod/vw-golf-00000001-1111-4222-8333-444444444444', price=14750)]},
      {'id': None, 'title': 'Volkswagen Golf 1.0 TSI Comfortline', 'make': 'Volkswagen', 'model': 'Golf', 'price': 13500, 'year': 2018, 'km': 104000, 'fuel': 'petrol', 'gear': 'auto', 'town': 'Amersfoort', 'score': 7, 'note': 'Eerste eigenaar, geen trekhaak vermeld.', 'listings': [L('Gaspedaal', 'https://www.gaspedaal.nl/x/123456', price=13500, status='reserved')]}]
    ans = lambda c: 'Hier is het overzicht.\n```json\n' + json.dumps({'carsearch': 1, 'checked': time.strftime('%Y-%m-%d'), 'cars': c}) + '\n```'
    paste = lambda t: (js('const a=document.getElementById("answer"); a.value=arguments[0]; a.dispatchEvent(new Event("input",{bubbles:true}))', t), click('//button[@id="process"]'))
    count = lambda: js('return document.querySelectorAll("#cars > li").length')
    button = lambda: js('return document.getElementById("process").textContent'); outcome = lambda: js('return document.getElementById("outcome").textContent')
    js('navigator.clipboard.readText=async()=>window.__clip; window.__clip=arguments[0]', prompt()); ok('button offers to paste', button() == 'Plak antwoord', button())
    click('//button[@id="process"]'); ok('pasting the prompt is explained', until(lambda: outcome().startswith('Dit is de prompt zelf') and button() == 'Verwerk antwoord'), outcome())
    js('const a=document.getElementById("answer"); a.value=""; a.dispatchEvent(new Event("input",{bubbles:true})); window.__clip=arguments[0]', ans(cars[2:])); click('//button[@id="process"]'); ok('one click pastes and processes', until(lambda: count() == 1 and outcome() == '1 nieuw.' and button() == 'Plak antwoord'), (count(), outcome(), button()))
    ok('results button gone after the answer', shown() == 0, shown()); js('localStorage.clear()'); call('POST', S + '/refresh', {})
    paste(ans(cars)); ok('duplicate merged on import', count() == 2, count()); ok('outcome text', js('return document.getElementById("outcome").textContent') == '2 nieuw, 1 dubbel samengevoegd.', js('return document.getElementById("outcome").textContent'))
    ok('answer text is never HTML', js('return document.querySelectorAll("#cars img").length') == 0)
    seen = lambda: js('return [...document.querySelectorAll("#cars time")].map(e=>e.textContent)'); ok('shows when a car was added', seen() == ['Toegevoegd vandaag'] * 2, seen())
    js('scrollTo(0,0)'); shot('4-results', True)
    js('const d=JSON.parse(localStorage.getItem("carsearch-results")), y=new Date(); y.setDate(y.getDate()-1); d.cars[0].firstSeen=y.toLocaleDateString("sv"); d.cars[1].firstSeen="2025-03-04"; localStorage.setItem("carsearch-results",JSON.stringify(d))'); call('POST', S + '/refresh', {}); ok('older dates', seen() == ['Toegevoegd gisteren', 'Toegevoegd 4 mrt 2025'], seen())
    paste(ans(cars)); ok('pasting again keeps the date', seen() == ['Toegevoegd gisteren', 'Toegevoegd 4 mrt 2025'], seen())
    paste(ans(cars)); ok('same answer again adds nothing', count() == 2, count())
    sold = {'id': 'c2', 'title': 'Volkswagen Golf', 'make': 'Volkswagen', 'status': 'sold', 'listings': [L('Gaspedaal', 'https://www.gaspedaal.nl/x/123456', status='sold')]}
    cheaper = dict(cars[0], price=13950, listings=[L('Marktplaats', 'https://www.marktplaats.nl/v/auto-s/volkswagen/m2100000001-golf', price=13950)])
    paste(ans([sold, cheaper])); ok('update reports sold and cheaper', all(x in js('return document.getElementById("outcome").textContent') for x in ['2 bijgewerkt', '1 verkocht of weg', '1 in prijs verlaagd']), js('return document.getElementById("outcome").textContent'))
    ok('sold car leaves active view', count() == 1, count()); click('//button[@data-filter="sold"]'); ok('sold view shows it', count() == 1); click('//button[@data-filter="active"]')
    js('scrollTo(0,0)'); shot('5-updated', True)
    paste('geen json'); ok('clear message without cars', 'Geen auto’s gevonden' in js('return document.getElementById("outcome").textContent'))
    js('window.__s=Storage.prototype.setItem; Storage.prototype.setItem=()=>{throw new Error("full")}'); click('(//ul[@id="cars"]//button)[1]'); ok('warns when storage is full', js('return !document.getElementById("storage").hidden'))
    js('Storage.prototype.setItem=window.__s'); click('(//ul[@id="cars"]//button)[1]'); ok('warning goes away', js('return document.getElementById("storage").hidden'))
    js('window.__c=[]; navigator.clipboard.writeText=async t=>{window.__c.push(t)}'); click('//button[text()="Kopieer controleprompt"]'); c = js('return window.__c[0]'); ok('recheck prompt', 'c1 | Volkswagen Golf' in c and 'c2' not in c and 'Eisen' not in c, c[:600]); open(out + '/prompt-check.txt', 'w').write(c)
    click('//nav//a[@data-view="search"]'); ok('search prompt knows the cars', 'Bekende auto' in prompt()); click('//input[@value="new"]/..'); ok('only-new mode', 'Niet opnieuw tonen' in prompt() and 'opnieuw controleren' not in prompt())
    call('POST', S + '/refresh', {}); ok('survives reload', 'Volkswagen Golf' in prompt() and js('return document.getElementById("count").textContent') == '2')
    js('localStorage.clear()'); call('POST', S + '/url', {'url': 'about:blank'}); call('POST', S + '/url', {'url': shared}); ok('shared link restores filters', 'maximaal € 15.000' in prompt() and 'trekhaak' in prompt() and js('return location.hash') == '')
    js('localStorage.setItem("carsearch", JSON.stringify({cars:[{make:"Kia",model:"Niro",trim:""},{make:"Opel",model:"Manta",trim:""}]}))'); call('POST', S + '/refresh', {}); ok('old saved search still opens', '  - Kia Niro\n  - Opel Manta' in prompt(), prompt()[:300]); js('localStorage.clear()'); call('POST', S + '/url', {'url': 'about:blank'}); call('POST', S + '/url', {'url': shared})
    # marking and filtering within the results
    import re
    click('//nav//a[@data-view="results"]'); paste(ans(cars)); texts = lambda: js('return [...document.querySelectorAll("#cars h3")].map(e => e.textContent)'); tag = lambda v: js(f'return document.querySelector("[data-filter={v}] .tag").textContent')
    everything = texts(); mark = lambda n, a: click(f'(//ul[@id="cars"]/li)[{n}]//*[@data-act="{a}"]')
    mark(1, 'star'); ok('favourite marked', tag('star') == '1' and js('return document.activeElement.dataset.act') == 'star')
    mark(2, 'no'); ok('rejected car stays in sight for a reason', count() == 2 and tag('hidden') == '1' and tag('active') == '1', (count(), tag('hidden'), tag('active')))
    js('const s=document.querySelector("#cars .why"); s.value="price"; s.dispatchEvent(new Event("change",{bubbles:true})); document.getElementById("toast").classList.remove("show"); scrollTo(0,0)'); time.sleep(.3); shot('16-marks', True)
    ok('prompt knows the taste', '- Favoriet: ' in prompt() and '| te duur' in prompt(), prompt()[-1500:])
    click('//button[@data-filter="hidden"]'); ok('rejected view', count() == 1); click('//button[@data-filter="active"]'); ok('rejected car leaves the list', count() == 1)
    click('//button[@data-filter="hidden"]'); mark(1, 'no'); click('//button[@data-filter="active"]'); ok('rejected car can come back', count() == 2 and 'te duur' not in prompt())
    keys('//input[@id="find"]', 'amersfoort'); ok('search within the results', count() == 1 and js('return document.getElementById("matches").textContent') == '1 van 2 auto’s', (count(), js('return document.getElementById("matches").textContent')))
    click('//button[@id="unfind"]'); ok('search cleared', count() == 2 and js('return document.getElementById("find").value') == '')
    click('//details[@class="more"]/summary'); keys('//input[@id="find-price"]', '13600'); ok('filter on price', count() == 1 and js('return document.getElementById("moreCount").textContent') == '1 gekozen', count()); js('scrollTo(0,0)'); shot('17-filters', True)
    keys('//input[@id="find-year"]', '2030'); ok('nothing matches', count() == 0 and 'Geen auto’s die hieraan voldoen' in js('return document.getElementById("empty").textContent')); paste(ans(cars)); ok('a new answer clears the filters', count() == 2 and js('return document.getElementById("find-price").value') == '')
    js('const s=document.getElementById("rsort"); s.value="fav"; s.dispatchEvent(new Event("change"))'); ok('favourites first', js('return document.querySelector("#cars li").dataset.mark') == 'yes')
    js('localStorage.clear()'); call('POST', S + '/url', {'url': 'about:blank'}); call('POST', S + '/url', {'url': shared})
    # clearing
    part = lambda name: f'//div[contains(@class,"part")][.//h2[text()="{name}"]]/button'
    vis = lambda x: js('return arguments[0].offsetParent !== null', {'element-6066-11e4-a52e-4f735466cecf': find(x)})
    go = lambda p: call('POST', S + '/url', {'url': U + p}); kept = lambda: js('return Object.keys(localStorage).sort().join()')
    ok('only changed parts can be cleared', vis(part('Opties')) and not vis(part('Extra wensen')) and not vis(part('Waar zoeken')))
    was = prompt(); click(part('Opties')); ok('one part cleared, the rest kept', 'trekhaak' not in prompt() and 'maximaal € 15.000' in prompt() and not vis(part('Opties')))
    ok('focus stays in the form', js('return document.activeElement.tagName') == 'SUMMARY'); click('//div[@id="toast"]//button'); ok('undo brings the part back', prompt() == was)
    if not js('return document.querySelector("[data-section=place]").open'): click('//details[@data-section="place"]/summary')
    click('//label[.//span[text()="Duitsland"]]')
    ok('country adds its site', 'mobile.de' in prompt()); click(part('Locatie en plaatsingsdatum')); ok('clearing the country removes its site', 'mobile.de' not in prompt())
    js('scrollTo(0,0)'); shot('13-clear'); click('//div[@class="start-top"]/button'); ok('all filters cleared', 'elk merk en model' in prompt() and 'trekhaak' not in prompt() and 'carsearch' not in kept().split(','), kept()); ok('nothing left to clear', not vis('//div[@class="start-top"]/button'))
    # documentation for agents: its example link must really work
    doc = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../site/llms-full.txt')).read(); link = re.search(r'/en/#f\.[\w-]+', doc)[0]
    call('POST', S + '/url', {'url': 'about:blank'}); go(link[1:]); ok('example link from llms-full.txt', all(x in prompt() for x in ('Volkswagen Golf or Polo', 'at most €15,000', '2018 or newer', 'at most 120,000 km', 'petrol', 'automatic', 'tow bar')), prompt()[:500])
    # privacy page
    go('#results'); call('POST', S + '/refresh', {}); click('//nav//a[@data-view="results"]'); paste(ans(cars)); go('privacy/'); stored = lambda: js('return document.getElementById("stored").textContent')
    ok('privacy page shows what is kept', 'je filters' in stored() and '2 auto’s' in stored(), stored()); shot('14-privacy'); old = kept()
    click('//button[@id="wipe"]'); ok('everything wiped', kept() == '' and 'Alles is gewist' in stored(), kept() + stored()); click('//button[@id="unwipe"]'); ok('wipe can be undone', kept() == old and '2 auto’s' in stored(), kept())
    click('//button[@id="wipe"]'); call('POST', S + '/back', {}); time.sleep(.5); ok('going back does not bring cleared data back', js('return localStorage.getItem("carsearch-results")') is None and js('return document.getElementById("count").textContent') == '', kept())
    call('POST', S + '/url', {'url': 'about:blank'}); call('POST', S + '/url', {'url': shared})
    # phone and dark
    size(390, 844, True); call('POST', S + '/url', {'url': U}); shot('6-phone-dark'); ok('clear button lines up with the count', js('return [...document.querySelectorAll(".part.chosen")].every(p=>{const m=e=>{const r=e.getBoundingClientRect();return r.top+r.height/2}, b=p.querySelector(".badge"), c=p.querySelector(".clear"); return !b.textContent||(Math.abs(m(b)-m(c))<3&&b.getBoundingClientRect().right<=c.getBoundingClientRect().left+10)})'))
    shot('7-phone-dark-full', True); click('//div[@class="bar"]//button'); js('document.getElementById("toast").classList.remove("show"); scrollTo(0,0)'); time.sleep(.3); shot('19-phone-copied'); size(320, 700, True); shot('20-narrow-copied'); ok('copied state fits 320 px', js('return document.documentElement.scrollWidth') <= 320 and js('return [...document.querySelectorAll(".bar > :not([hidden])")].every(e=>e.scrollWidth<=e.clientWidth+1&&e.offsetHeight<60)')); size(390, 844, True)
    ok('no sideways scroll on phone (search)', js('return document.documentElement.scrollWidth') <= 390, js('return document.documentElement.scrollWidth'))
    click('//nav//a[@data-view="results"]'); paste(ans(cars)); js('scrollTo(0,0)'); shot('8-phone-results', True)
    ok('no sideways scroll on phone (results)', js('return document.documentElement.scrollWidth') <= 390, js('return document.documentElement.scrollWidth'))
    size(320, 700, True); shot('15-narrow'); ok('fits 320 px', js('return document.documentElement.scrollWidth') <= 320, js('return document.documentElement.scrollWidth'))
    size(1360, 900); call('POST', S + '/url', {'url': 'http://127.0.0.1:8137/handleiding/'}); shot('9-guide'); click('//nav//a[@data-view="results"]'); ok('guide links to results', js('return !document.getElementById("results").hidden'))
    click('//div[@class="langs"]/a[2]'); ok('language switch keeps the view', js('return document.documentElement.lang') == 'en' and js('return !document.getElementById("results").hidden') and count() == 2)
    click('//button[@id="theme"]'); call('POST', S + '/url', {'url': 'http://127.0.0.1:8137/en/'}); ok('daylight theme is remembered', js('return document.documentElement.dataset.theme') == 'light'); shot('10-light')
    size(390, 844, True); call('POST', S + '/url', {'url': 'http://127.0.0.1:8137/en/guide/'}); ok('guide fits phone', js('return document.documentElement.scrollWidth') <= 390); shot('11-guide-phone')
    logs = [x['message'][:300] for x in call('POST', S + '/se/log', {'type': 'browser'}) if x['level'] in ('SEVERE', 'WARNING')]; ok('no browser errors or CSP blocks', not logs, logs)
    call('DELETE', S)
finally:
    drv.terminate()
print('UI:', f'{fails} FAILED' if fails else 'ALL PASSED'); sys.exit(bool(fails))
