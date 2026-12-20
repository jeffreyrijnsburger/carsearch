"""The Carsearch logo: one neon car line whose front wheel is a magnifying glass. Red is 'car', blue is 'search'."""
CAR = 'M40 88H28Q16 88 16 76V68Q16 58 27 55L57 48L82 27Q89 21 98 21H126Q135 21 142 27L167 48L203 55Q222 59 222 75V77Q222 88 211 88H201M85 88H139M73 48L92 33H108V48ZM120 48V33H126Q131 33 135 36L149 48Z'
REAR = 'M78 88A16 16 0 1 1 46 88A16 16 0 1 1 78 88'
LENS = 'M190 85A20 20 0 1 1 150 85A20 20 0 1 1 190 85M185 99L203 117'
# Single-line letters on a 40 unit x-height: (advance, path)
L = {
    'c': (36, 'M34 6A20 20 0 1 0 34 34'), 'a': (40, 'M40 20A20 20 0 1 1 0 20A20 20 0 1 1 40 20M40 0V40'),
    'r': (20, 'M0 0V40M0 17A17 17 0 0 1 17 0H20'), 's': (29, 'M28 6C25 2 21 0 15 0C6 0 1 4 1 10C1 17 7 18.500 15 20C23 21.500 29 23 29 30C29 36 24 40 15 40C8 40 3 38 0 33'),
    'e': (40, 'M0 20H40A20 20 0 1 0 33 35'), 'h': (36, 'M0 -22V40M0 18A18 18 0 0 1 36 18V40'),
}

def letters(word, x, y, k=1.0, gap=15):
    out = []
    for ch in word:
        w, d = L[ch]
        out.append(f'<path d="{d}" transform="translate({x:.1f} {y}) scale({k})"/>')
        x += (w + gap) * k
    return ''.join(out), x

def tube(cls, body):  # coloured glass with a pale, hot core
    return f'<g class="tube {cls}">{body}</g><g class="core {cls}" aria-hidden="true">{body}</g>'

def mark_body():
    return tube('car', f'<path d="{CAR}"/><path d="{REAR}"/>') + tube('lens', f'<path d="{LENS}"/>')

def word_body(x, y, k):
    car, nx = letters('car', x, y, k)
    search, end = letters('search', nx, y, k)
    return tube('car', car) + tube('lens', search), end

def header():
    word, end = word_body(250, 50, 1.15)
    return f'<svg class="neon logo" viewBox="6 8 {end - 18:.0f} 120" role="img" aria-label="Carsearch">{mark_body()}{word}</svg>'

def sign():
    word, end = word_body(0, 0, 1)
    width = end - 15
    art = f'<g transform="translate({(width - 238 * 1.5) / 2:.1f} 0) scale(1.5)">{mark_body()}</g><g transform="translate(0 222)">{word}</g>'
    return (f'<div class="sign" aria-hidden="true"><svg class="neon lit" viewBox="-24 10 {width + 48:.0f} 276"><g id="sign-art">{art}</g></svg>'
            f'<svg class="neon wet" viewBox="-24 10 {width + 48:.0f} 276"><defs><filter id="ripple" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".006 .11" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="26" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="2.200 3.500"/></filter></defs><g filter="url(#ripple)"><use href="#sign-art"/></g></svg></div>')

def icon(size=64):
    """Square icon: the same car, cropped to what still reads at 16 px."""
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="13" fill="#0f1113"/>'
            '<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="5">'
            '<path stroke="#ff5a36" d="M10 41H9Q6 41 6 37V33Q6 29 10 28L17 26L24 17Q26 15 29 15H37Q40 15 42 17L49 26L54 27.500M27 41H30"/><circle cx="18" cy="42" r="6" stroke="#ff5a36"/>'
            '<circle cx="43" cy="39" r="9" stroke="#7ccbff"/><path stroke="#7ccbff" d="M50 46L57 53"/></g></svg>')
