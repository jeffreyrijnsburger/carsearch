// Choices shown in the form. Each choice: [id, Dutch, English].

export const MAKES = {
  'Abarth': ['500e', '595', '695'],
  'Alfa Romeo': ['147', '159', 'Giulia', 'Giulietta', 'Junior', 'MiTo', 'Stelvio', 'Tonale'],
  'Audi': ['A1', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'e-tron', 'Q2', 'Q3', 'Q4 e-tron', 'Q5', 'Q7', 'Q8', 'TT'],
  'BMW': ['1-serie', '2-serie', '3-serie', '4-serie', '5-serie', '7-serie', 'i3', 'i4', 'iX1', 'iX3', 'X1', 'X2', 'X3', 'X5', 'Z4'],
  'BYD': ['Atto 3', 'Dolphin', 'Dolphin Surf', 'Seal', 'Seal U', 'Sealion 7'],
  'Chevrolet': ['Aveo', 'Camaro', 'Captiva', 'Corvette', 'Cruze', 'Kalos', 'Matiz', 'Spark'],
  'Citroën': ['Berlingo', 'C1', 'C3', 'C3 Aircross', 'C4', 'C4 Cactus', 'C4 Picasso', 'C5', 'C5 Aircross', 'DS3'],
  'Cupra': ['Ateca', 'Born', 'Formentor', 'Leon', 'Tavascan'],
  'Dacia': ['Dokker', 'Duster', 'Jogger', 'Lodgy', 'Logan', 'Sandero', 'Spring'],
  'DS': ['DS 3', 'DS 4', 'DS 5', 'DS 7'],
  'Fiat': ['500', '500C', '500e', '500L', '500X', 'Panda', 'Punto', 'Tipo'],
  'Ford': ['B-Max', 'C-Max', 'EcoSport', 'Explorer', 'Fiesta', 'Focus', 'Galaxy', 'Ka', 'Kuga', 'Mondeo', 'Mustang', 'Mustang Mach-E', 'Puma', 'S-Max'],
  'Honda': ['Accord', 'Civic', 'CR-V', 'e', 'HR-V', 'Jazz'],
  'Hyundai': ['Bayon', 'i10', 'i20', 'i30', 'i40', 'IONIQ', 'IONIQ 5', 'IONIQ 6', 'ix20', 'ix35', 'Kona', 'Santa Fe', 'Tucson'],
  'Jaguar': ['E-Pace', 'F-Pace', 'F-Type', 'I-Pace', 'XE', 'XF'],
  'Jeep': ['Avenger', 'Cherokee', 'Compass', 'Grand Cherokee', 'Renegade', 'Wrangler'],
  'Kia': ['Ceed', 'EV3', 'EV6', 'EV9', 'Niro', 'Picanto', 'ProCeed', 'Rio', 'Sorento', 'Soul', 'Sportage', 'Stonic', 'Venga', 'XCeed'],
  'Land Rover': ['Defender', 'Discovery', 'Discovery Sport', 'Range Rover', 'Range Rover Evoque', 'Range Rover Sport', 'Range Rover Velar'],
  'Lexus': ['CT', 'ES', 'IS', 'LBX', 'NX', 'RX', 'UX'],
  'Lynk & Co': ['01', '02', '08'],
  'Mazda': ['2', '3', '5', '6', 'CX-3', 'CX-30', 'CX-5', 'CX-60', 'MX-30', 'MX-5'],
  'Mercedes-Benz': ['A-Klasse', 'B-Klasse', 'C-Klasse', 'CLA', 'CLK', 'E-Klasse', 'EQA', 'EQB', 'EQC', 'GLA', 'GLB', 'GLC', 'GLE', 'S-Klasse', 'SLK', 'V-Klasse'],
  'MG': ['3', '4', '5', 'Cyberster', 'EHS', 'HS', 'Marvel R', 'ZS'],
  'MINI': ['Cabrio', 'Clubman', 'Cooper', 'Countryman', 'Electric', 'One'],
  'Mitsubishi': ['ASX', 'Colt', 'Eclipse Cross', 'Outlander', 'Space Star'],
  'Nissan': ['Ariya', 'Juke', 'Leaf', 'Micra', 'Note', 'Pulsar', 'Qashqai', 'X-Trail'],
  'Opel': ['Adam', 'Ampera-e', 'Astra', 'Corsa', 'Crossland', 'Grandland', 'Insignia', 'Karl', 'Meriva', 'Mokka', 'Zafira'],
  'Peugeot': ['107', '108', '2008', '206', '207', '208', '3008', '307', '308', '408', '5008', '508', 'Partner', 'Rifter'],
  'Polestar': ['2', '3', '4'],
  'Porsche': ['911', '718', 'Boxster', 'Cayenne', 'Cayman', 'Macan', 'Panamera', 'Taycan'],
  'Renault': ['5 E-Tech', 'Arkana', 'Austral', 'Captur', 'Clio', 'Espace', 'Kadjar', 'Kangoo', 'Mégane', 'Mégane E-Tech', 'Scénic', 'Twingo', 'ZOE'],
  'Saab': ['9-3', '9-5', '900'],
  'SEAT': ['Alhambra', 'Arona', 'Ateca', 'Ibiza', 'Leon', 'Mii', 'Tarraco', 'Toledo'],
  'Škoda': ['Citigo', 'Elroq', 'Enyaq', 'Fabia', 'Kamiq', 'Karoq', 'Kodiaq', 'Octavia', 'Rapid', 'Scala', 'Superb', 'Yeti'],
  'Smart': ['#1', '#3', 'forfour', 'fortwo'],
  'Subaru': ['BRZ', 'Forester', 'Impreza', 'Legacy', 'Outback', 'Solterra', 'XV'],
  'Suzuki': ['Alto', 'Baleno', 'Celerio', 'Ignis', 'Jimny', 'S-Cross', 'Splash', 'Swace', 'Swift', 'SX4', 'Vitara'],
  'Tesla': ['Model 3', 'Model S', 'Model X', 'Model Y'],
  'Toyota': ['Auris', 'Avensis', 'Aygo', 'Aygo X', 'bZ4X', 'C-HR', 'Corolla', 'GR86', 'Land Cruiser', 'Prius', 'RAV4', 'Verso', 'Yaris', 'Yaris Cross'],
  'Volkswagen': ['Arteon', 'Caddy', 'Golf', 'Golf Plus', 'ID.3', 'ID.4', 'ID.5', 'ID.7', 'ID. Buzz', 'Multivan', 'Passat', 'Polo', 'Sharan', 'T-Cross', 'T-Roc', 'Tiguan', 'Touareg', 'Touran', 'up!'],
  'Volvo': ['C30', 'C40', 'EX30', 'S40', 'S60', 'S90', 'V40', 'V50', 'V60', 'V70', 'V90', 'XC40', 'XC60', 'XC70', 'XC90'],
  'XPENG': ['G6', 'G9', 'P7'],
};

export const FUELS = [
  ['petrol', 'Benzine', 'Petrol'],
  ['diesel', 'Diesel', 'Diesel'],
  ['hybrid', 'Hybride', 'Hybrid'],
  ['phev', 'Plug-in hybride', 'Plug-in hybrid'],
  ['ev', 'Elektrisch', 'Electric'],
  ['lpg', 'LPG', 'LPG'],
  ['cng', 'CNG (aardgas)', 'CNG (natural gas)'],
];

export const GEARS = [
  ['', 'Maakt niet uit', 'Any'],
  ['manual', 'Handgeschakeld', 'Manual'],
  ['auto', 'Automaat', 'Automatic'],
];

export const BODIES = [
  ['hatch', 'Hatchback', 'Hatchback'],
  ['estate', 'Stationwagon', 'Estate'],
  ['sedan', 'Sedan', 'Saloon'],
  ['suv', 'SUV of terreinwagen', 'SUV or off-roader'],
  ['mpv', 'MPV', 'MPV'],
  ['coupe', 'Coupé', 'Coupé'],
  ['cabrio', 'Cabriolet', 'Convertible'],
  ['van', 'Bestelauto', 'Van'],
];

export const DOORS = [
  ['', 'Maakt niet uit', 'Any'],
  ['3', '2 of 3 deuren', '2 or 3 doors'],
  ['5', '4 of 5 deuren', '4 or 5 doors'],
];

export const SEATS = [
  ['', 'Maakt niet uit', 'Any'],
  ['4', 'Minimaal 4', 'At least 4'],
  ['5', 'Minimaal 5', 'At least 5'],
  ['7', 'Minimaal 7', 'At least 7'],
];

export const DRIVES = [
  ['', 'Maakt niet uit', 'Any'],
  ['fwd', 'Voorwielaandrijving', 'Front-wheel drive'],
  ['rwd', 'Achterwielaandrijving', 'Rear-wheel drive'],
  ['awd', 'Vierwielaandrijving', 'All-wheel drive'],
];

export const EUROS = [
  ['', 'Maakt niet uit', 'Any'],
  ['4', 'Euro 4 of hoger', 'Euro 4 or higher'],
  ['5', 'Euro 5 of hoger', 'Euro 5 or higher'],
  ['6', 'Euro 6 of hoger', 'Euro 6 or higher'],
];

export const COLORS = [
  ['black', 'Zwart', 'Black'],
  ['grey', 'Grijs', 'Grey'],
  ['silver', 'Zilver', 'Silver'],
  ['white', 'Wit', 'White'],
  ['blue', 'Blauw', 'Blue'],
  ['red', 'Rood', 'Red'],
  ['green', 'Groen', 'Green'],
  ['brown', 'Bruin of beige', 'Brown or beige'],
  ['yellow', 'Geel of oranje', 'Yellow or orange'],
];

export const OPTION_GROUPS = [
  ['comfort', 'Comfort', 'Comfort', [
    ['ac', 'Airco', 'Air conditioning'],
    ['climate', 'Climate control', 'Climate control'],
    ['cruise', 'Cruisecontrol', 'Cruise control'],
    ['acc', 'Adaptieve cruisecontrol', 'Adaptive cruise control'],
    ['heatseat', 'Stoelverwarming', 'Heated seats'],
    ['leather', 'Leren bekleding', 'Leather upholstery'],
    ['pano', 'Panoramadak', 'Panoramic roof'],
    ['keyless', 'Keyless entry', 'Keyless entry'],
  ]],
  ['media', 'Navigatie en telefoon', 'Navigation and phone', [
    ['nav', 'Navigatie', 'Navigation'],
    ['carplay', 'Apple CarPlay', 'Apple CarPlay'],
    ['aauto', 'Android Auto', 'Android Auto'],
  ]],
  ['safety', 'Parkeren en veiligheid', 'Parking and safety', [
    ['pdc', 'Parkeersensoren', 'Parking sensors'],
    ['camera', 'Achteruitrijcamera', 'Reversing camera'],
    ['blind', 'Dodehoekdetectie', 'Blind spot detection'],
    ['lane', 'Rijstrookassistent', 'Lane assist'],
    ['isofix', 'Isofix', 'Isofix'],
  ]],
  ['outside', 'Buitenkant', 'Exterior', [
    ['towbar', 'Trekhaak', 'Tow bar'],
    ['roofrails', 'Dakrails', 'Roof rails'],
    ['alloy', 'Lichtmetalen velgen', 'Alloy wheels'],
    ['led', 'Led- of xenonkoplampen', 'LED or xenon headlights'],
  ]],
  ['electric', 'Elektrisch', 'Electric', [
    ['dc', 'Snelladen (DC)', 'DC fast charging'],
    ['ac11', '11 kW thuisladen (3-fase)', '11 kW home charging (3-phase)'],
    ['heatpump', 'Warmtepomp', 'Heat pump'],
  ]],
];

export const CONDITIONS = [
  ['nodamage', 'Schadevrij, geen schadeverleden', 'No damage, no accident history'],
  ['nap', 'Logische tellerstand (NAP)', 'Verified mileage (NAP)'],
  ['service', 'Aantoonbaar onderhouden', 'Documented service history'],
  ['oneowner', 'Eerste eigenaar', 'One owner from new'],
  ['nlcar', 'Oorspronkelijk Nederlands, geen import', 'Originally Dutch, not imported'],
  ['notaxi', 'Geen taxi- of huurverleden', 'Never a taxi or rental car'],
  ['nosmoke', 'Rookvrij', 'Smoke-free'],
];

export const APKS = [
  ['', 'Maakt niet uit', 'Any'],
  ['3', 'Nog minimaal 3 maanden', 'At least 3 months left'],
  ['6', 'Nog minimaal 6 maanden', 'At least 6 months left'],
  ['12', 'Nog minimaal 12 maanden', 'At least 12 months left'],
  ['new', 'Nieuwe APK bij aflevering', 'New APK on delivery'],
];

export const SELLERS = [
  ['', 'Maakt niet uit', 'Any'],
  ['private', 'Particulier', 'Private seller'],
  ['dealer', 'Autobedrijf', 'Dealer'],
];

export const SELLER_EXTRAS = [
  ['bovag', 'BOVAG-garantie', 'BOVAG warranty'],
  ['tradein', 'Inruil mogelijk', 'Trade-in possible'],
  ['vat', 'Btw-auto (btw verrekenbaar)', 'VAT-deductible car'],
];

export const COUNTRIES = [
  ['nl', 'Nederland', 'Netherlands'],
  ['be', 'België', 'Belgium'],
  ['de', 'Duitsland', 'Germany'],
];

export const RADII = [
  ['', 'Alle afstanden', 'Any distance'],
  ...[10, 25, 50, 75, 100, 150].map((n) => [String(n), `Binnen ${n} km`, `Within ${n} km`]),
];

export const SINCE = [
  ['', 'Altijd', 'Any time'],
  ['1', 'Afgelopen 24 uur', 'Last 24 hours'],
  ['3', 'Afgelopen 3 dagen', 'Last 3 days'],
  ['7', 'Afgelopen 7 dagen', 'Last 7 days'],
  ['30', 'Afgelopen 30 dagen', 'Last 30 days'],
];

// [id, name, start page, domain used for site: searches]
export const SITES = [
  ['mp', 'Marktplaats', 'https://www.marktplaats.nl/l/auto-s/', 'marktplaats.nl'],
  ['as24', 'AutoScout24', 'https://www.autoscout24.nl/', 'autoscout24.nl'],
  ['gp', 'Gaspedaal', 'https://www.gaspedaal.nl/', 'gaspedaal.nl'],
  ['at', 'AutoTrack', 'https://www.autotrack.nl/', 'autotrack.nl'],
  ['vb', 'viaBOVAG', 'https://www.viabovag.nl/', 'viabovag.nl'],
  ['aw', 'AutoWereld', 'https://www.autowereld.nl/', 'autowereld.nl'],
  ['2dh', '2dehands (BE)', 'https://www.2dehands.be/l/auto-s/', '2dehands.be'],
  ['mde', 'mobile.de (DE)', 'https://www.mobile.de/', 'mobile.de'],
];
export const COUNTRY_SITE = { be: '2dh', de: 'mde' };

export const SORTS = [
  ['value', 'Beste koop', 'Best value'],
  ['newest', 'Nieuwste advertentie eerst', 'Newest listing first'],
  ['price_asc', 'Prijs, laag naar hoog', 'Price, low to high'],
  ['price_desc', 'Prijs, hoog naar laag', 'Price, high to low'],
  ['km_asc', 'Kilometerstand, laag naar hoog', 'Mileage, low to high'],
  ['year_desc', 'Bouwjaar, nieuw naar oud', 'Year, newest first'],
  ['distance', 'Afstand, dichtbij eerst', 'Distance, nearest first'],
  ['cost', 'Laagste maandlasten', 'Lowest running costs'],
];

export const COUNTS = ['5', '10', '15', '25'];

export const FORMATS = [
  ['advice', 'Tabel met advies', 'Table with advice'],
  ['table', 'Alleen tabel', 'Table only'],
  ['list', 'Lijst (fijn op mobiel)', 'List (good on mobile)'],
  ['data', 'Alleen gegevens voor deze app', 'Only data for this app'],
];

export const AGENTS = [
  ['ChatGPT', 'https://chatgpt.com/'],
  ['Claude', 'https://claude.ai/new'],
  ['Gemini', 'https://gemini.google.com/app'],
  ['Perplexity', 'https://www.perplexity.ai/'],
  ['Le Chat', 'https://chat.mistral.ai/chat'],
];

export const DEFAULTS = {
  cars: [{ make: '', models: [], other: '', trim: '' }],
  exclude: '',
  priceMin: '', priceMax: '', yearMin: '', yearMax: '', kmMin: '', kmMax: '',
  fuel: [], gear: '', body: [], doors: '', seats: '', color: [],
  hpMin: '', hpMax: '', drive: '', tow: '', euro: '', range: '', soh: '',
  opts: {},
  cond: [], apk: '',
  seller: '', sellerExtra: [],
  place: '', radius: '', countries: ['nl'], since: '',
  sites: ['mp', 'as24', 'gp', 'at', 'vb'],
  sort: 'value', sort2: '', count: '10', format: 'advice',
  flex: false, rdw: true, costs: false,
  notes: '',
};

export const PRESETS = [
  ['Eerste auto tot € 6.000', 'First car up to €6,000', {
    priceMax: '6000', kmMax: '160000', fuel: ['petrol'], body: ['hatch'], hpMax: '100', cond: ['nodamage', 'nap'], apk: '6',
  }],
  ['Gezinsauto', 'Family car', {
    priceMax: '20000', yearMin: '2017', body: ['estate', 'suv', 'mpv'], seats: '5', opts: { isofix: 'must', carplay: 'nice', towbar: 'nice' }, cond: ['nodamage', 'nap', 'service'],
  }],
  ['Elektrisch tot € 20.000', 'Electric up to €20,000', {
    priceMax: '20000', fuel: ['ev'], range: '300', opts: { dc: 'must', heatpump: 'nice' }, cond: ['nodamage'],
  }],
  ['Trekauto voor de caravan', 'Towing a caravan', {
    priceMax: '25000', yearMin: '2016', tow: '1500', opts: { towbar: 'must', cruise: 'nice' }, cond: ['nap', 'service'],
  }],
];

export const UI = {
  nl: {
    title: 'Carsearch: prompt voor je auto-zoekopdracht',
    h1: 'Laat een AI-agent je volgende auto zoeken',
    intro: 'Kies je filters, kopieer de prompt en plak hem in een agent die op internet kan zoeken. Die doorzoekt het aanbod van nu.',
    startWith: 'Begin met een voorbeeld',
    sCar: 'Merk en model', sBasics: 'Prijs, bouwjaar en kilometerstand', sFuel: 'Brandstof en transmissie', sBody: 'Carrosserie en kleur',
    sEngine: 'Motor, aandrijving en trekgewicht', sOpts: 'Opties', sCond: 'Staat en historie', sSeller: 'Aanbieder', sPlace: 'Locatie en plaatsingsdatum',
    sSites: 'Waar zoeken', sResult: 'Sortering en resultaat', sNotes: 'Extra wensen',
    make: 'Merk', anyMake: 'Alle merken', otherMake: 'Ander merk', makeModel: 'Merk en model', makeModelPh: 'Bijv. Lancia Ypsilon', model: 'Model', models: 'Modellen', modelsHelp: 'Kies er zoveel je wilt. Kies je niets, dan telt elk model mee.', otherModel: 'Staat je model er niet bij?', otherModelPh: 'Typ het hier, meer met komma’s', anyModel: 'Alle modellen', trim: 'Uitvoering', trimPh: 'Bijv. GTI',
    addCar: 'Nog een merk toevoegen', removeCar: 'Merk verwijderen', exclude: 'Niet tonen', excludePh: 'Bijv. Smart, 1.2 TSI, rechtsgestuurd',
    price: 'Prijs', year: 'Bouwjaar', km: 'Kilometerstand', from: 'Van', to: 'Tot', swapped: 'Van is hoger dan tot. In de prompt staan ze omgedraaid.',
    fuel: 'Brandstof', gear: 'Transmissie', body: 'Carrosserie', color: 'Kleur', doors: 'Deuren', seats: 'Zitplaatsen',
    hp: 'Vermogen (pk)', drive: 'Aandrijving', tow: 'Trekgewicht geremd, minimaal (kg)', euro: 'Emissieklasse', range: 'Actieradius WLTP, minimaal (km)', soh: 'Accuconditie, minimaal (%)',
    optsHelp: 'Tik één keer voor een eis, twee keer voor een wens, drie keer voor uit.', must: 'eis', nice: 'wens', off: 'uit',
    cond: 'Staat', apk: 'APK', seller: 'Type aanbieder', sellerExtra: 'Voorwaarden',
    place: 'Postcode of plaats', placePh: 'Bijv. 3511 of Utrecht', radius: 'Afstand', radiusNeedsPlace: 'Vul een postcode of plaats in, anders vraagt de agent ernaar.', countries: 'Landen', since: 'Aangeboden sinds',
    sites: 'Websites', sitesNone: 'Geen site gekozen. De agent kiest dan zelf.',
    sort: 'Sorteer op', sort2: 'Daarna op', none: 'Geen', count: 'Aantal auto’s', format: 'Weergave',
    flex: 'Toon ook auto’s die net buiten mijn eisen vallen', rdw: 'Laat kentekens controleren bij de RDW', costs: 'Laat de maandlasten schatten',
    notes: 'Wat moet de agent nog weten?', notesPh: 'Bijv. ik rijd 15.000 km per jaar en parkeer in een smalle garage.',
    chosen: (n) => `${n} gekozen`,
    prompt: 'Jouw prompt', copy: 'Kopieer prompt', copied: 'Prompt gekopieerd', copyFail: 'Kopiëren lukte niet. Selecteer de tekst en kopieer hem zelf.',
    openIn: 'Kopieer en open', openNote: 'Plak de prompt daar in het tekstvak en zet zoeken op internet aan.',
    share: 'Kopieer link', shared: 'Link gekopieerd', clear: 'Wis', restore: 'Herstel', partCleared: 'Keuzes gewist', partRestored: 'Standaardkeuzes hersteld', reset: 'Wis alle filters', resetDone: 'Filters gewist', presetDone: 'Voorbeeld ingevuld', undo: 'Ongedaan maken',
    view: 'Bekijk prompt', anyCar: 'Elke auto', upTo: 'tot', fromPrice: 'vanaf', more: (n) => `+${n}`,
    theme: 'Neon of daglicht', language: 'Taal',
    navSearch: 'Zoekopdracht', navResults: 'Resultaten',
    known: 'Auto’s die je al hebt', mBoth: 'Nieuwe zoeken en bekende controleren', mNew: 'Alleen nieuwe zoeken', mCheck: 'Alleen bekende controleren',
    toResults: 'Ga naar resultaten',
    rTitle: 'Plak het antwoord van je agent', rIntro: 'Plak het hele antwoord. De app haalt de auto’s eruit, werkt bekende auto’s bij en voegt dubbele samen.',
    pasteLabel: 'Antwoord', pastePh: 'Plak hier het antwoord', process: 'Verwerk antwoord', fromClip: 'Plak antwoord', isPrompt: 'Dit is de prompt zelf. Kopieer eerst het antwoord van je agent.', clipFail: 'De browser gaf geen toegang tot het klembord. Plak het antwoord in het tekstvak.',
    noCars: 'Geen auto’s gevonden in deze tekst. Controleer of het JSON-blok aan het eind van het antwoord erbij zit.', cut: 'Het antwoord is afgekapt. De volledige auto’s zijn wel verwerkt. Vraag je agent om de rest.',
    stAdded: (n) => `${n} nieuw`, stUpdated: (n) => `${n} bijgewerkt`, stSold: (n) => `${n} verkocht of weg`, stCheaper: (n) => `${n} in prijs verlaagd`, stDup: (n) => `${n} dubbel samengevoegd`,
    show: 'Toon', vActive: 'Te koop', vStar: 'Favorieten', vSold: 'Verkocht of weg', vHidden: 'Niet voor mij', emptyAll: 'Nog geen auto’s. Kopieer je prompt, geef hem aan een agent en plak het antwoord hierboven.', emptyView: 'Geen auto’s in deze weergave.',
    storageFull: 'Opslaan lukte niet. De opslag van je browser is vol of geblokkeerd. Kies Kopieer gegevens om je auto’s te bewaren voordat je de pagina sluit.',
    find: 'Zoek in je resultaten', findPh: 'Bijv. trekhaak of Utrecht', moreFilters: 'Meer filters', allValues: 'Alles', priceTo: 'Prijs tot (€)', kmTo: 'Kilometerstand tot', yearFrom: 'Bouwjaar vanaf', site: 'Website', onlyNew: 'Nieuw in het laatste antwoord', onlyCheaper: 'In prijs verlaagd', matches: (a, b) => `${a} van ${b} auto’s`, clearFind: 'Wis zoekfilters', noMatch: 'Geen auto’s die hieraan voldoen.',
    rSort: 'Sorteer op', copyCheck: 'Kopieer controleprompt', checkNote: 'Laat je agent nagaan welke auto’s verkocht zijn of een andere prijs hebben.', copyData: 'Kopieer gegevens', copiedData: 'Gegevens gekopieerd. Plak ze op een ander apparaat bij Resultaten.', csv: 'Download CSV', clearAll: 'Wis alle auto’s', clearedAll: 'Alle auto’s gewist',
    st: { for_sale: 'Te koop', reserved: 'Gereserveerd', sold: 'Verkocht', gone: 'Advertentie weg', unknown: 'Niet gecontroleerd' },
    was: (p) => `was ${p}`, listed: (d) => `geplaatst ${d}`, checked: (d) => `gecontroleerd ${d}`, added: (d) => `Toegevoegd ${d}`, today: 'vandaag', yesterday: 'gisteren', apkTo: (d) => `APK tot ${d}`, away: (n) => `${n} km weg`, score: (n) => `Cijfer ${n}/10`, noPrice: 'Prijs onbekend',
    star: 'Favoriet', hide: 'Niet voor mij', why: 'Waarom niet?', remove: 'Verwijder', removed: 'Auto verwijderd', hiddenDone: 'Niet voor jou. Je agent slaat deze auto voortaan over.', rdwLink: 'Bekijk kenteken bij RDW',
    csvHead: ['Status', 'Auto', 'Kenteken', 'Prijs', 'Bouwjaar', 'Kilometerstand', 'Brandstof', 'Transmissie', 'Pk', 'Plaats', 'Aanbieder', 'APK', 'Cijfer', 'Geplaatst', 'Gecontroleerd', 'Toegevoegd', 'Links', 'Opmerking'],
    kept: (x) => `Bewaard: ${x}.`, keptFilters: 'je filters', keptCars: (n) => (n === 1 ? '1 auto' : `${n} auto’s`), keptSettings: 'je instellingen', keptNothing: 'Er is niets bewaard in deze browser.', wiped: 'Alles is gewist.',
    foot: 'Je filters en auto’s staan alleen in je eigen browser en niet op een server. Carsearch is niet verbonden aan de genoemde websites.',
  },
  en: {
    title: 'Carsearch: a prompt for your car search',
    h1: 'Let an AI agent find your next car',
    intro: 'Pick your filters, copy the prompt and paste it into an agent that can search the web. It will go through what is for sale right now.',
    startWith: 'Start with an example',
    sCar: 'Make and model', sBasics: 'Price, year and mileage', sFuel: 'Fuel and transmission', sBody: 'Body and colour',
    sEngine: 'Engine, drivetrain and towing', sOpts: 'Features', sCond: 'Condition and history', sSeller: 'Seller', sPlace: 'Location and listing date',
    sSites: 'Where to search', sResult: 'Sorting and results', sNotes: 'Anything else',
    make: 'Make', anyMake: 'All makes', otherMake: 'Other make', makeModel: 'Make and model', makeModelPh: 'E.g. Lancia Ypsilon', model: 'Model', models: 'Models', modelsHelp: 'Pick as many as you like. Pick none and every model counts.', otherModel: 'Model not listed?', otherModelPh: 'Type it here, several with commas', anyModel: 'All models', trim: 'Trim', trimPh: 'E.g. GTI',
    addCar: 'Add another make', removeCar: 'Remove make', exclude: 'Leave out', excludePh: 'E.g. Smart, 1.2 TSI, right-hand drive',
    price: 'Price', year: 'Year', km: 'Mileage (km)', from: 'From', to: 'To', swapped: 'From is higher than to. The prompt has them the right way round.',
    fuel: 'Fuel', gear: 'Transmission', body: 'Body type', color: 'Colour', doors: 'Doors', seats: 'Seats',
    hp: 'Power (hp)', drive: 'Drivetrain', tow: 'Braked towing weight, at least (kg)', euro: 'Emission class', range: 'WLTP range, at least (km)', soh: 'Battery health, at least (%)',
    optsHelp: 'Tap once for a requirement, twice for a preference, three times to clear.', must: 'required', nice: 'preferred', off: 'off',
    cond: 'Condition', apk: 'APK (Dutch roadworthiness test)', seller: 'Seller type', sellerExtra: 'Terms',
    place: 'Postcode or town', placePh: 'E.g. 3511 or Utrecht', radius: 'Distance', radiusNeedsPlace: 'Enter a postcode or town, or the agent will ask for it.', countries: 'Countries', since: 'Listed since',
    sites: 'Websites', sitesNone: 'No site selected. The agent will choose for itself.',
    sort: 'Sort by', sort2: 'Then by', none: 'None', count: 'Number of cars', format: 'Layout',
    flex: 'Also show cars that just miss my requirements', rdw: 'Have licence plates checked with the RDW', costs: 'Have monthly running costs estimated',
    notes: 'What else should the agent know?', notesPh: 'E.g. I drive 15,000 km a year and park in a narrow garage.',
    chosen: (n) => `${n} selected`,
    prompt: 'Your prompt', copy: 'Copy prompt', copied: 'Prompt copied', copyFail: 'Copying failed. Select the text and copy it yourself.',
    openIn: 'Copy and open', openNote: 'Paste the prompt into the text box there and turn on web search.',
    share: 'Copy link', shared: 'Link copied', clear: 'Clear', restore: 'Reset', partCleared: 'Choices cleared', partRestored: 'Default choices restored', reset: 'Clear all filters', resetDone: 'Filters cleared', presetDone: 'Example filled in', undo: 'Undo',
    view: 'View prompt', anyCar: 'Any car', upTo: 'up to', fromPrice: 'from', more: (n) => `+${n}`,
    theme: 'Neon or daylight', language: 'Language',
    navSearch: 'Search', navResults: 'Results',
    known: 'Cars you already have', mBoth: 'Find new ones and recheck these', mNew: 'Only find new ones', mCheck: 'Only recheck these',
    toResults: 'Go to results',
    rTitle: 'Paste your agent’s answer', rIntro: 'Paste the whole answer. The app picks out the cars, updates the ones you already have and merges duplicates.',
    pasteLabel: 'Answer', pastePh: 'Paste the answer here', process: 'Process answer', fromClip: 'Paste answer', isPrompt: 'This is the prompt itself. Copy your agent’s answer first.', clipFail: 'The browser did not allow access to the clipboard. Paste the answer into the text box.',
    noCars: 'No cars found in this text. Check that it includes the JSON block at the end of the answer.', cut: 'The answer was cut off. The complete cars were processed. Ask your agent for the rest.',
    stAdded: (n) => `${n} new`, stUpdated: (n) => `${n} updated`, stSold: (n) => `${n} sold or gone`, stCheaper: (n) => `${n} cheaper`, stDup: (n) => `${n} duplicate${n === 1 ? '' : 's'} merged`,
    show: 'Show', vActive: 'For sale', vStar: 'Favourites', vSold: 'Sold or gone', vHidden: 'Not for me', emptyAll: 'No cars yet. Copy your prompt, give it to an agent and paste the answer above.', emptyView: 'No cars in this view.',
    storageFull: 'Saving failed. Your browser storage is full or blocked. Choose Copy data to keep your cars before you close the page.',
    find: 'Search your results', findPh: 'E.g. tow bar or Utrecht', moreFilters: 'More filters', allValues: 'All', priceTo: 'Price up to (€)', kmTo: 'Mileage up to (km)', yearFrom: 'Year from', site: 'Website', onlyNew: 'New in the last answer', onlyCheaper: 'Price reduced', matches: (a, b) => `${a} of ${b} cars`, clearFind: 'Clear search filters', noMatch: 'No cars match this.',
    rSort: 'Sort by', copyCheck: 'Copy recheck prompt', checkNote: 'Have your agent find out which cars are sold or have a new price.', copyData: 'Copy data', copiedData: 'Data copied. Paste it under Results on another device.', csv: 'Download CSV', clearAll: 'Clear all cars', clearedAll: 'All cars cleared',
    st: { for_sale: 'For sale', reserved: 'Reserved', sold: 'Sold', gone: 'Listing gone', unknown: 'Not checked' },
    was: (p) => `was ${p}`, listed: (d) => `listed ${d}`, checked: (d) => `checked ${d}`, added: (d) => `Added ${d}`, today: 'today', yesterday: 'yesterday', apkTo: (d) => `APK until ${d}`, away: (n) => `${n} km away`, score: (n) => `Rated ${n}/10`, noPrice: 'Price unknown',
    star: 'Favourite', hide: 'Not for me', why: 'Why not?', remove: 'Delete', removed: 'Car deleted', hiddenDone: 'Not for you. Your agent will skip this car from now on.', rdwLink: 'Look up plate with the RDW',
    csvHead: ['Status', 'Car', 'Plate', 'Price', 'Year', 'Mileage', 'Fuel', 'Transmission', 'Hp', 'Town', 'Seller', 'APK', 'Rating', 'Listed', 'Checked', 'Added', 'Links', 'Note'],
    kept: (x) => `Stored: ${x}.`, keptFilters: 'your filters', keptCars: (n) => (n === 1 ? '1 car' : `${n} cars`), keptSettings: 'your settings', keptNothing: 'Nothing is stored in this browser.', wiped: 'Everything has been cleared.',
    foot: 'Your filters and cars are only in your own browser and not on a server. Carsearch is not affiliated with the websites it mentions.',
  },
};

// Why a car is not for me. Goes into the next prompt, so the agent learns from it.
export const REASONS = [
  ['price', 'Te duur', 'Too expensive'],
  ['km', 'Te veel kilometers', 'Mileage too high'],
  ['old', 'Te oud', 'Too old'],
  ['far', 'Te ver weg', 'Too far away'],
  ['look', 'Kleur of uiterlijk', 'Colour or looks'],
  ['equipment', 'Mist opties', 'Missing features'],
  ['trust', 'Vertrouw ik niet', 'Do not trust it'],
];

export const RESULT_SORTS = [
  ['score', 'Cijfer, hoog naar laag', 'Rating, high to low'],
  ['fav', 'Favorieten eerst', 'Favourites first'],
  ['new', 'Laatst toegevoegd eerst', 'Most recently added'],
  ['newest', 'Nieuwste advertentie eerst', 'Newest listing first'],
  ['price_asc', 'Prijs, laag naar hoog', 'Price, low to high'],
  ['price_desc', 'Prijs, hoog naar laag', 'Price, high to low'],
  ['drop', 'Grootste prijsverlaging', 'Biggest price drop'],
  ['km_asc', 'Kilometerstand, laag naar hoog', 'Mileage, low to high'],
  ['year_desc', 'Bouwjaar, nieuw naar oud', 'Year, newest first'],
  ['distance', 'Afstand, dichtbij eerst', 'Distance, nearest first'],
];
