# Development

## What you need

| For | Needed |
| --- | --- |
| Viewing and building | Python 3 |
| Running the checks | Bash, curl, Chromium or Chrome, and the matching ChromeDriver |
| Rendering the images again | ImageMagick |

There are no packages to install.

## Viewing your changes

```bash
python3 test/serve.py
```

Open <http://127.0.0.1:8137/>. The server sends the same Content Security Policy as the live site, so a blocked script or style shows up straight away.

## Building

```bash
python3 build.py
```

This writes the six HTML pages, `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt` and `favicon.svg` in `site/`. These files are part of the repository. Commit them together with the change that caused them. A build without changes leaves no difference.

Changes to the other files in `site/` are visible without building.

## Where to change what

| Change | File | Build afterwards |
| --- | --- | --- |
| Interface text | `UI` in `site/data.js` | yes |
| Make or model | `MAKES` in `site/data.js` | yes |
| Filter choice or feature | The lists in `site/data.js` | yes |
| Car site | `SITES` in `site/data.js` | yes |
| Agent link | `AGENTS` in `site/data.js` | no |
| Example search | `PRESETS` in `site/data.js` | no |
| Wording of the prompt | `site/prompt.js` | no |
| Duplicate rules | `sameCar()` in `site/results.js` | no |
| Guide | `src/guide.nl.html` and `src/guide.en.html` | yes |
| Privacy page | `src/privacy.nl.html` and `src/privacy.en.html` | yes |
| Frequently asked questions | `FAQ` in `build.py` | yes |
| Documentation for AI agents | `src/llms.txt`, `src/llms-full.txt` and `docs/answer-format.md` | yes |
| Page titles and descriptions | `META` in `build.py` | yes |
| Colours | The variables at the top of `site/styles.css` | no |
| Logo | `src/logo.py`, then `bash test/images.sh` | yes |

Choices are written as `['id', 'Dutch', 'English']`. The id ends up in saved searches and shared links. Do not change an existing id, because old links would lose that choice.

`build.py` reads the interface texts from `site/data.js` with a simple pattern. Keep them in the form `key: 'text'`.

## Checks

```bash
bash test/run.sh
```

This builds the pages, starts the server and runs three sets of checks at the same time:

| Check | What it covers |
| --- | --- |
| `test/pages.py` | Titles, descriptions, canonical and language links, dead links and anchors, sitemap, documentation for AI agents, images, and colour contrast in both themes |
| `test/logic.js` | Reading answers, duplicates, merging, old data, 3,000 cars, and the prompt |
| `test/ui.py` | The real site in a headless browser: filters, copying, pasting, clearing, undo, storage, sharing, the example link for AI agents, privacy, languages, themes, narrow screens, and browser errors |

Screenshots and logs end up in `test/out/`. Port 8137 must be free.

The scripts look for Chromium, Chrome and ChromeDriver in your `PATH`. To choose them yourself:

```bash
CHROME=/path/to/chrome CHROMEDRIVER=/path/to/chromedriver bash test/run.sh
```

To run only the logic checks, start `test/serve.py` and open <http://127.0.0.1:8137/test/index.html>.

GitHub runs the same script for every pull request and for every change on `main`. It also checks that the built pages are up to date.

## Images

`site/og.png`, `site/apple-touch-icon.png` and `site/icon-96.png` are rendered from the logo. After changing the logo, start `test/serve.py` and run `bash test/images.sh`.
