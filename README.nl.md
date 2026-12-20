<p align="center"><a href="https://carsearch.infamust.com/"><img src="site/og.png" alt="Carsearch: een auto van neon met een vergrootglas als voorwiel" width="640"></a></p>

# Carsearch

Carsearch maakt een prompt waarmee een AI-agent een tweedehands auto zoekt, en houdt bij wat de agent vindt.

**Gebruik de site: [carsearch.infamust.com](https://carsearch.infamust.com/)** · [Handleiding](https://carsearch.infamust.com/handleiding/) · [English](README.md)

![De zoekpagina met links de filters en rechts de prompt](docs/screenshots/search-nl.png)

## Zo werkt het

1. Kies je filters. De prompt past zich meteen aan.
2. Plak de prompt in een agent die op internet kan zoeken, zoals ChatGPT, Claude, Gemini, Perplexity of Le Chat.
3. Kopieer het antwoord en plak het terug in Carsearch.
4. Laat dezelfde auto's na een paar dagen opnieuw controleren. Je ziet dan welke verkocht, gereserveerd of goedkoper zijn.

Carsearch zoekt zelf niet en is niet verbonden aan de genoemde autosites.

## Wat je ermee kunt

**Zoeken**

- Meerdere merken tegelijk, en per merk zoveel modellen als je wilt
- Prijs, bouwjaar, kilometerstand, brandstof, transmissie, carrosserie, kleur, vermogen, trekgewicht, actieradius, accuconditie, APK, aanbieder en afstand
- Opties als eis of als wens
- Marktplaats, AutoScout24, Gaspedaal, AutoTrack, viaBOVAG, AutoWereld, 2dehands en mobile.de
- Acht manieren om te sorteren, met een tweede volgorde erachter
- Vier vormen voor het antwoord: tabel met advies, alleen een tabel, een lijst of alleen gegevens
- Naar keuze: het kenteken laten controleren bij de RDW, maandlasten laten schatten en auto's tonen die net buiten je eisen vallen
- Een link waarmee je je filters deelt
- Eén onderdeel van je filters wissen of alles, en dat ongedaan maken

**Bijhouden**

- Eén regel per auto, ook als hij op meer sites staat of als je hem twee keer plakt
- Een knop naar de resultaten zodra je een prompt kopieert, en één knop die het antwoord plakt en verwerkt
- Bij elke link een eigen status, prijs, plaatsingsdatum en controledatum
- De datum waarop elke auto aan je lijst is toegevoegd
- Prijsverlagingen, met de oude prijs doorgestreept
- Auto's markeren als favoriet of als niet voor jou, met een reden. De volgende prompt geeft dat door, zodat de agent je smaak leert kennen
- Zoeken en filteren in je resultaten op model, prijs, kilometerstand, bouwjaar, brandstof, transmissie, aanbieder en website
- Tien manieren om te sorteren, ook op favorieten en grootste prijsverlaging
- Een prompt die alleen je bekende auto's controleert
- Downloaden als CSV en je gegevens meenemen naar een ander apparaat

![De resultatenpagina na een tweede antwoord: één auto nieuw, één verkocht en één goedkoper](docs/screenshots/results-nl.png)

*De auto's op deze afbeeldingen zijn verzonnen.*

## Op je telefoon

<img src="docs/screenshots/phone-nl.png" alt="De zoekpagina op een telefoon" width="300">

## Privacy

Er is geen account, geen servercode, geen cookie en geen tracking. Je filters en auto's staan in de `localStorage` van je eigen browser. Op de [privacypagina](https://carsearch.infamust.com/privacy/) wis je alles met één knop. Plak je de prompt in een agent, dan krijgt die dienst je filters en de auto's die in de prompt staan.

## Voor AI-agents

[llms.txt](https://carsearch.infamust.com/llms.txt) legt de site uit aan AI-agents. In [llms-full.txt](https://carsearch.infamust.com/llms-full.txt) staat hoe een agent een link met ingevulde filters maakt en hoe hij een prompt beantwoordt. Beide komen uit dezelfde lijsten als de site en blijven dus actueel.

Agents die aan de code werken, beginnen bij [AGENTS.md](AGENTS.md).

## Zelf draaien

Je hebt alleen Python 3 nodig.

```bash
git clone https://github.com/jeffreyrijnsburger/carsearch.git
cd carsearch
python3 test/serve.py
```

Open daarna <http://127.0.0.1:8137/>.

## Documentatie

De technische documentatie is in het Engels.

| Document | Inhoud |
| --- | --- |
| [Handleiding](https://carsearch.infamust.com/handleiding/) | De site gebruiken, stap voor stap |
| [Architecture](docs/architecture.md) | Hoe de onderdelen samenwerken, wat er wordt opgeslagen, hoe dubbele auto's worden herkend, beveiliging |
| [Answer format](docs/answer-format.md) | De JSON die een agent teruggeeft, veld voor veld |
| [Development](docs/development.md) | Bouwen, testen en welk bestand je voor wat aanpast |
| [Deployment](docs/deployment.md) | Publiceren op IIS of een andere webserver |
| [Contributing](CONTRIBUTING.md) | Problemen melden en wijzigingen insturen |

## Licentie

De code valt onder de [MIT-licentie](LICENSE). De Barlow-lettertypen in `site/fonts` hebben een eigen licentie, de [SIL Open Font License](site/fonts/OFL.txt).

De namen van automerken, autosites en AI-diensten zijn van hun eigenaren.
