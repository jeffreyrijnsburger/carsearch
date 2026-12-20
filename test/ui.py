"""Drives the real page in headless Chromium. Started by run.sh, which also sets CHROME and CHROMEDRIVER. Usage: ui.py OUTDIR"""
import base64, json, subprocess, sys, time, urllib.request, shutil, os
out = sys.argv[1]; os.makedirs(out, exist_ok=True); prof = os.path.abspath(out) + '/profile'; shutil.rmtree(prof, ignore_errors=True)
drv = subprocess.Popen([os.environ['CHROMEDRIVER'], '--port=9517'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
def call(m, path, body=None):
    r = urllib.request.Request('http://127.0.0.1:9517' + path, method=m, data=None if body is None else json.dumps(body).encode(), headers={'Content-Type': 'application/json'})
    try: return json.load(urllib.request.urlopen(r, timeout=90))['value']
    except urllib.error.HTTPError as e: raise RuntimeError(e.read().decode()[:400])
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
    js('window.__c=[]; navigator.clipboard.writeText=async t=>{window.__c.push(t)}')
    click('//section[@id="result"]//button[@data-copy]'); ok('copy gives whole prompt', js('return window.__c[0]') == prompt()); ok('copy confirmed', 'Prompt gekopieerd' in js('return document.getElementById("toast").textContent'))
    click('//button[@id="share"]'); shared = js('return window.__c[1]')
    # results
    click('//nav//a[@data-view="results"]'); shot('3-results-empty')
    L = lambda site, url, **k: {'site': site, 'url': url, 'price': 14950, 'listed': '2026-12-14', 'status': 'for_sale', 'checked': time.strftime('%Y-%m-%d'), **k}
    cars = [
      {'id': None, 'title': 'Volkswagen Golf 1.5 TSI Life <img src=x onerror=alert(1)>', 'make': 'Volkswagen', 'model': 'Golf', 'plate': 'GB-001-B', 'price': 14950, 'year': 2019, 'km': 82000, 'fuel': 'petrol', 'gear': 'auto', 'hp': 130, 'town': 'Utrecht', 'distance_km': 12, 'seller': 'dealer', 'seller_name': 'Voorbeeldgarage', 'apk': '2027-05-01', 'score': 8, 'note': 'Goed onderhouden, trekhaak zit erop.', 'listings': [L('Marktplaats', 'https://www.marktplaats.nl/v/auto-s/volkswagen/m2100000001-golf')]},
      {'id': None, 'title': 'Volkswagen Golf 1.5 TSI', 'make': 'Volkswagen', 'model': 'Golf', 'price': 14750, 'year': 2019, 'km': 82010, 'fuel': 'benzine', 'gear': 'automaat', 'town': 'Utrecht', 'listings': [L('AutoScout24', 'https://www.autoscout24.nl/aanbod/vw-golf-00000001-1111-4222-8333-444444444444', price=14750)]},
      {'id': None, 'title': 'Volkswagen Golf 1.0 TSI Comfortline', 'make': 'Volkswagen', 'model': 'Golf', 'price': 13500, 'year': 2018, 'km': 104000, 'fuel': 'petrol', 'gear': 'auto', 'town': 'Amersfoort', 'score': 7, 'note': 'Eerste eigenaar, geen trekhaak vermeld.', 'listings': [L('Gaspedaal', 'https://www.gaspedaal.nl/x/123456', price=13500, status='reserved')]}]
    ans = lambda c: 'Hier is het overzicht.\n```json\n' + json.dumps({'carsearch': 1, 'checked': time.strftime('%Y-%m-%d'), 'cars': c}) + '\n```'
    paste = lambda t: (js('document.getElementById("answer").value=arguments[0]', t), click('//button[text()="Verwerk antwoord"]'))
    count = lambda: js('return document.querySelectorAll("#cars > li").length')
    paste(ans(cars)); ok('duplicate merged on import', count() == 2, count()); ok('outcome text', js('return document.getElementById("outcome").textContent') == '2 nieuw, 1 dubbel samengevoegd.', js('return document.getElementById("outcome").textContent'))
    ok('answer text is never HTML', js('return document.querySelectorAll("#cars img").length') == 0)
    js('scrollTo(0,0)'); shot('4-results', True)
    paste(ans(cars)); ok('same answer again adds nothing', count() == 2, count())
    sold = {'id': 'c2', 'title': 'Volkswagen Golf', 'make': 'Volkswagen', 'status': 'sold', 'listings': [L('Gaspedaal', 'https://www.gaspedaal.nl/x/123456', status='sold')]}
    cheaper = dict(cars[0], price=13950, listings=[L('Marktplaats', 'https://www.marktplaats.nl/v/auto-s/volkswagen/m2100000001-golf', price=13950)])
    paste(ans([sold, cheaper])); ok('update reports sold and cheaper', all(x in js('return document.getElementById("outcome").textContent') for x in ['2 bijgewerkt', '1 verkocht of weg', '1 in prijs verlaagd']), js('return document.getElementById("outcome").textContent'))
    ok('sold car leaves active view', count() == 1, count()); click('//button[@data-filter="sold"]'); ok('sold view shows it', count() == 1); click('//button[@data-filter="active"]')
    js('scrollTo(0,0)'); shot('5-updated', True)
    paste('geen json'); ok('clear message without cars', 'Geen auto’s gevonden' in js('return document.getElementById("outcome").textContent'))
    js('window.__s=Storage.prototype.setItem; Storage.prototype.setItem=()=>{throw new Error("full")}'); click('(//ul[@id="cars"]//button)[1]'); ok('warns when storage is full', js('return !document.getElementById("storage").hidden'))
    js('Storage.prototype.setItem=window.__s'); click('(//ul[@id="cars"]//button)[1]'); ok('warning goes away', js('return document.getElementById("storage").hidden'))
    js('window.__c=[]'); click('//button[text()="Kopieer controleprompt"]'); c = js('return window.__c[0]'); ok('recheck prompt', 'c1 | Volkswagen Golf' in c and 'c2' not in c and 'Eisen' not in c, c[:600]); open(out + '/prompt-check.txt', 'w').write(c)
    click('//nav//a[@data-view="search"]'); ok('search prompt knows the cars', 'Bekende auto' in prompt()); click('//input[@value="new"]/..'); ok('only-new mode', 'Niet opnieuw tonen' in prompt() and 'opnieuw controleren' not in prompt())
    call('POST', S + '/refresh', {}); ok('survives reload', 'Volkswagen Golf' in prompt() and js('return document.getElementById("count").textContent') == '2')
    js('localStorage.clear()'); call('POST', S + '/url', {'url': 'about:blank'}); call('POST', S + '/url', {'url': shared}); ok('shared link restores filters', 'maximaal € 15.000' in prompt() and 'trekhaak' in prompt() and js('return location.hash') == '')
    js('localStorage.setItem("carsearch", JSON.stringify({cars:[{make:"Kia",model:"Niro",trim:""},{make:"Opel",model:"Manta",trim:""}]}))'); call('POST', S + '/refresh', {}); ok('old saved search still opens', '  - Kia Niro\n  - Opel Manta' in prompt(), prompt()[:300]); js('localStorage.clear()'); call('POST', S + '/url', {'url': 'about:blank'}); call('POST', S + '/url', {'url': shared})
    # phone and dark
    size(390, 844, True); call('POST', S + '/url', {'url': U}); shot('6-phone-dark'); shot('7-phone-dark-full', True)
    ok('no sideways scroll on phone (search)', js('return document.documentElement.scrollWidth') <= 390, js('return document.documentElement.scrollWidth'))
    click('//nav//a[@data-view="results"]'); paste(ans(cars)); js('scrollTo(0,0)'); shot('8-phone-results', True)
    ok('no sideways scroll on phone (results)', js('return document.documentElement.scrollWidth') <= 390, js('return document.documentElement.scrollWidth'))
    size(320, 700, True); ok('fits 320 px', js('return document.documentElement.scrollWidth') <= 320, js('return document.documentElement.scrollWidth'))
    size(1360, 900); call('POST', S + '/url', {'url': 'http://127.0.0.1:8137/handleiding/'}); shot('9-guide'); click('//nav//a[@data-view="results"]'); ok('guide links to results', js('return !document.getElementById("results").hidden'))
    click('//div[@class="langs"]/a[2]'); ok('language switch keeps the view', js('return document.documentElement.lang') == 'en' and js('return !document.getElementById("results").hidden') and count() == 2)
    click('//button[@id="theme"]'); call('POST', S + '/url', {'url': 'http://127.0.0.1:8137/en/'}); ok('daylight theme is remembered', js('return document.documentElement.dataset.theme') == 'light'); shot('10-light')
    size(390, 844, True); call('POST', S + '/url', {'url': 'http://127.0.0.1:8137/en/guide/'}); ok('guide fits phone', js('return document.documentElement.scrollWidth') <= 390); shot('11-guide-phone')
    logs = [x['message'][:300] for x in call('POST', S + '/se/log', {'type': 'browser'}) if x['level'] in ('SEVERE', 'WARNING')]; ok('no browser errors or CSP blocks', not logs, logs)
    call('DELETE', S)
finally:
    drv.terminate()
print('UI:', f'{fails} FAILED' if fails else 'ALL PASSED'); sys.exit(bool(fails))
