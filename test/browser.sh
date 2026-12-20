# Sourced by the other scripts: finds Chromium or Chrome and its driver. Set CHROME and CHROMEDRIVER to choose yourself.
first() { for x in "$@"; do command -v "$x" && return; done; echo "None of these was found: $*" >&2; return 1; }
CHROME=${CHROME:-$(first ungoogled-chromium chromium chromium-browser google-chrome)} &&
CHROMEDRIVER=${CHROMEDRIVER:-$(first chromedriver)} &&
export CHROME CHROMEDRIVER
