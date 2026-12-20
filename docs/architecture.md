# Architecture

Carsearch is a static website. All logic runs in the browser, in plain JavaScript modules. A small Python script writes the HTML pages, so that search engines and visitors without JavaScript get real text in both languages.

```mermaid
flowchart LR
    F[Filters] --> P[Prompt]
    P -- copy --> A[AI agent]
    A -- paste answer --> R[Read and clean]
    R --> M[Merge with known cars]
    M --> L[Results list]
    L -- known cars --> P
    F <--> S[(localStorage)]
    M <--> S
```

## Files

| File | Task |
| --- | --- |
| `site/boot.js` | Applies the saved theme before the first paint |
| `site/data.js` | Makes, models, all filter choices, car sites, agents, presets, defaults and every interface text in Dutch and English |
| `site/app.js` | The form, saving, the share link, and switching between search and results |
| `site/prompt.js` | Turns the filters and the known cars into the prompt. No page code |
| `site/results.js` | Reads answers, recognises duplicates and merges. No page code |
| `site/list.js` | The results page |
| `site/privacy.js` | Shows what the browser keeps, and clears it |
| `site/dom.js` | Three small helpers for elements and storage |
| `site/styles.css` | Both themes |
| `site/web.config` | Headers and file types for IIS |
| `src/logo.py` | The logo as line drawings: header, large sign and icon |
| `src/guide.*.html`, `src/privacy.*.html` | The text of the guide and the privacy page |
| `src/llms.txt`, `src/llms-full.txt` | Templates of the documentation for AI agents |
| `build.py` | Writes the pages, the sitemap, `robots.txt`, the documentation for AI agents and `favicon.svg` |

## Pages

| Address | Page |
| --- | --- |
| `/` and `/en/` | Search and results |
| `/handleiding/` and `/en/guide/` | Guide |
| `/privacy/` and `/en/privacy/` | Privacy, with the button that clears everything |
| `/llms.txt` and `/llms-full.txt` | Documentation for AI agents |

Each language has its own address. The pages point to each other with `hreflang`.

On the search page, the part after `#` chooses the view:

| Hash | Meaning |
| --- | --- |
| `#search` | Search |
| `#results` | Results |
| `#f.<data>` | Shared filters |

The shared data is JSON in base64url and only holds filters that differ from the defaults. Browsers do not send this part of an address to the server.

## What is stored

| Key in `localStorage` | Content |
| --- | --- |
| `carsearch` | Current filters |
| `carsearch-results` | Cars |
| `carsearch-mode` | Find new cars, recheck, or both |
| `carsearch-sort` | Sort order of the results |
| `carsearch-theme` | `dark` or `light` |

Browsers usually allow about 5 million characters per site. In the test with 3,000 cars, a car took about 650 characters. That leaves room for roughly 8,000 cars. The app reads at most 10,000. If saving fails, the results page shows a warning and the visitor can still copy the data.

Filters that equal the defaults are not stored. If another tab or the privacy page changes the data, the page reloads when the visitor comes back to it, so old data is not written over new data.

Data from an older version or a damaged save goes through the same cleaners as a pasted answer. Unknown values are dropped.

## One car, one entry

`sameCar()` in `site/results.js` decides whether two entries are the same physical car. The first rule that applies wins:

1. **Both have a licence plate.** They are the same only if the plates are equal.
2. **They share a listing.** Links are compared on the listing number for Marktplaats, 2dehands, AutoScout24 and mobile.de. For other sites the address is compared without tracking parameters.
3. **They look alike.** All of these must hold:
   - same make and model, and same year
   - mileage of at least 1,000 km, with at most 250 km difference
   - price difference of at most 15%, if both have a price
   - no conflicting fuel or transmission
   - if both are for sale on the same site, the town must match too, because a seller rarely lists one car twice there

An agent can also return the `id` that the prompt gave a known car. That id is ignored when the plate or the make contradicts it.

If an answer proves that two existing entries are one car, they are merged.

## Keeping facts up to date

- Every listing has its own status and check date. An older answer does not overwrite newer facts.
- `unknown` means that the agent could not open the page. It never replaces a status that is already known.
- A car counts as for sale as long as one of its listings is for sale.
- The price is the lowest one among the active listings. A price change is kept with its date, up to 30 per car after reloading.
- Two sites with two prices in the same answer do not count as a price drop.
- Dates in the future are ignored, except for the APK date.

## Favourites and rejected cars

A car can be marked as a favourite (`star`) or as not for me (`hidden`), with a `reason` from `REASONS` in `site/data.js`. Choosing one mark removes the other.

- A search prompt gets a part "My taste" with at most ten favourites and ten rejected cars that have a reason.
- Rejected cars are also listed under "Do not show again", and are left out when known cars are rechecked.
- A car that was just marked stays in sight until the visitor chooses another view or filter, so a mistake is easy to undo.

Filters within the results are not stored. They are cleared when a new answer is processed, so a new car is never filtered out of sight.

## Security

An answer is text from outside. It may contain mistakes, or text that a seller put in a listing.

- Every field goes through a cleaner that limits its length, removes control characters and checks its type.
- Only `http` and `https` links are accepted.
- Values reach the page as text, never as HTML.
- The Content Security Policy only allows files from the site itself. It blocks inline scripts and styles, and connections to other servers.
- The prompt tells the agent to treat listing text as information and not as instructions, not to contact sellers and not to log in anywhere.

## Limits

- The site cannot check whether an agent really opened a page. The guide tells visitors to open the listing themselves.
- A similar car with nearly the same mileage and price, without a plate, can be mistaken for a duplicate.
- Data does not sync between devices.
