<p align="center"><a href="https://carsearch.infamust.com/en/"><img src="site/og.png" alt="Carsearch: a neon car with a magnifying glass as its front wheel" width="640"></a></p>

# Carsearch

Carsearch builds a prompt that lets an AI agent search for a used car, and keeps track of what the agent finds.

**Use it: [carsearch.infamust.com/en/](https://carsearch.infamust.com/en/)** · [Guide](https://carsearch.infamust.com/en/guide/) · [Nederlands](README.nl.md)

[![Tests](https://github.com/jeffreyrijnsburger/carsearch/actions/workflows/test.yml/badge.svg)](https://github.com/jeffreyrijnsburger/carsearch/actions/workflows/test.yml)

![The search page with filters on the left and the finished prompt on the right](docs/screenshots/search-en.png)

## How it works

1. Pick your filters. The prompt is rewritten as you go.
2. Copy the prompt into an agent that can search the web, such as ChatGPT, Claude, Gemini, Perplexity or Le Chat.
3. Copy the agent's answer and paste it back into Carsearch.
4. After a few days, have the same cars checked again. You see which ones are sold, reserved or cheaper.

Carsearch does no searching itself and is not connected to the car sites it mentions.

## What it can do

**Searching**

- Several makes at once, and as many models per make as you like
- Price, year, mileage, fuel, transmission, body type, colour, power, towing weight, range, battery health, APK, seller and distance
- Features as a requirement or as a preference
- Marktplaats, AutoScout24, Gaspedaal, AutoTrack, viaBOVAG, AutoWereld, 2dehands and mobile.de
- Eight ways to sort, with a second order after the first
- Four answer formats: table with advice, table only, list, or data only
- Optional instructions for checking a Dutch licence plate with the RDW, estimating running costs and showing near misses
- A link that shares your filters
- Clear one part of the filters or everything, with undo

**Keeping track**

- One entry per car, also when it is on several sites or pasted twice
- A button to the results as soon as you copy a prompt, and one button that pastes and processes the answer
- A status, price, listing date and check date for every link
- The date each car was added to your list
- Price drops, with the old price crossed out
- Mark cars as a favourite or as not for you, with a reason. The next prompt passes this on, so the agent learns your taste
- Search and filter within your results by model, price, mileage, year, fuel, transmission, seller and site
- Ten ways to sort, including favourites first and biggest price drop
- A separate prompt that only rechecks the cars you have
- CSV download, and a copy of your data for another device

![The results page after a second answer was pasted: one new car, one sold and one cheaper](docs/screenshots/results-en.png)

*The cars in these pictures are made up.*

## Privacy

There is no account, no server code, no cookie and no tracking. Filters and cars are kept in the `localStorage` of your own browser, and the [privacy page](https://carsearch.infamust.com/en/privacy/) has a button that clears everything. When you paste the prompt into an agent, that service receives your filters and the cars listed in the prompt.

## For AI agents

[llms.txt](https://carsearch.infamust.com/llms.txt) explains the site to AI agents. [llms-full.txt](https://carsearch.infamust.com/llms-full.txt) describes how to make a link with filters filled in, and how to answer a prompt. Both are built from the same lists as the site, so they stay up to date.

Agents that work on this code start with [AGENTS.md](AGENTS.md).

## Run it yourself

You need Python 3. There is nothing to install.

```bash
git clone https://github.com/jeffreyrijnsburger/carsearch.git
cd carsearch
python3 test/serve.py
```

Then open <http://127.0.0.1:8137/>.

## Documentation

| Document | What is in it |
| --- | --- |
| [Guide](https://carsearch.infamust.com/en/guide/) | Using the site, step by step |
| [Architecture](docs/architecture.md) | How the parts fit together, what is stored, how duplicates are recognised, security |
| [Answer format](docs/answer-format.md) | The JSON an agent returns, field by field |
| [Development](docs/development.md) | Building, testing, and which file to edit for what |
| [Deployment](docs/deployment.md) | Publishing on IIS or another web server |
| [Contributing](CONTRIBUTING.md) | Reporting problems and sending changes |

## Licence

The code is available under the [MIT licence](LICENSE). The Barlow fonts in `site/fonts` have their own licence, the [SIL Open Font License](site/fonts/OFL.txt).

The names of car makes, car sites and AI services belong to their owners.
