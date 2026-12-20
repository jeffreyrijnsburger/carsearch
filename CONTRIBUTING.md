# Contributing

Bug reports and pull requests are welcome.

## Reporting a problem

Open an issue and include:

- what you did, what you expected and what happened
- your browser and device
- for a problem with pasted answers: which AI agent you used and the part of the answer that went wrong. Remove anything personal first.

## Changing something

1. Create a branch from `main`.
2. Make the change. [docs/development.md](docs/development.md) shows which file to edit for what.
3. Run `bash test/run.sh`. It rebuilds the pages and runs every check.
4. Commit the rebuilt pages in `site/` together with your change.
5. Open a pull request.

`main` is protected. Changes go in through a pull request, and the `test` check has to pass first.

## House rules

- **No dependencies.** The site is plain HTML, CSS and JavaScript modules. The build and the tests use the Python standard library.
- **No tracking and no backend.** Filters and cars stay in the visitor's browser. A change that sends data anywhere needs an issue first.
- **Both languages.** Every text exists in Dutch and in English.
- **An answer is untrusted text.** Anything that comes from a pasted answer goes through the cleaners in `site/results.js` and reaches the page as text, never as HTML.
- **No inline scripts or styles.** The Content Security Policy blocks them.
