# Instructions for coding agents

Carsearch is a static website in Dutch and English, without dependencies. Documentation for agents that *use* the site is in `site/llms.txt` and `site/llms-full.txt`.

## Commands

| Task | Command |
| --- | --- |
| Write the generated pages | `python3 build.py` |
| View the site on port 8137 | `python3 test/serve.py` |
| Build and run every check | `bash test/run.sh` |
| Make the package for the server | `python3 deploy/pack.py` |

The checks need Chromium or Chrome and ChromeDriver in the `PATH`, or the variables `CHROME` and `CHROMEDRIVER`.

## Do not edit these by hand

`build.py` writes them:

- every `index.html` under `site/`
- `site/sitemap.xml`, `site/robots.txt` and `site/favicon.svg`
- `site/llms.txt` and `site/llms-full.txt`

Edit the sources in `src/`, the texts in `site/data.js`, or `build.py` itself. Then build, and commit the result too.

## Rules

- Every text exists in Dutch and in English. Interface texts are in `UI` in `site/data.js`, in the form `key: 'text'`, because `build.py` reads them with a pattern.
- Do not change existing ids in `site/data.js`. Saved searches and shared links use them.
- `site/prompt.js` and `site/results.js` contain no page code, so they can be tested on their own.
- A pasted answer is untrusted text. Clean every field in `cleanCar()` and add it to the page with `h()`, never with `innerHTML`.
- The Content Security Policy blocks inline scripts, inline styles and other servers. Do not loosen it.
- Nothing may be sent to a server. The privacy page promises that. If a change affects what is stored or shared, update `src/privacy.nl.html` and `src/privacy.en.html`.
- If you add or rename a field in the answer, change `site/prompt.js`, `site/results.js` and `docs/answer-format.md` together.
- If you add a filter, also add it to `KEYS` in `site/app.js` and to `FIELDS` in `build.py`.
- Add a check for every bug you fix.

`main` is meant to change through pull requests. More background is in [docs/architecture.md](docs/architecture.md) and [docs/development.md](docs/development.md).
