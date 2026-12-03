#!/usr/bin/env python3
"""
CodeQL-style self-check for "DOM text reinterpreted as HTML" (js/xss-through-dom)
and unsafe URL sinks. Run before every release:

    python3 bin/check-dom-sinks.py [paths...]   (default: assets/js, the theme's assets/js and yalla-editor/assets)

It finds HTML and URL sinks (innerHTML, outerHTML, insertAdjacentHTML,
document.write, jQuery .html()/.append()/.attr('src'|'href'), setAttribute
('src'|'href'|'action'|'formaction'), .src= / .href= / .action= assignments,
location assignments, window.open) and reports every one whose value uses
DOM-derived text (getAttribute, dataset, .value, textContent, innerText,
location, URLSearchParams) directly, or through a variable assigned from it in
the same file, unless the value goes through a known sanitiser:

    esc(), txt(), plainText(), rich(), encodeURIComponent(), rowList(),
    parseInt(), Number(), +x, a same-origin URL check (new URL(...) followed by
    an origin comparison), or a fixed whitelist.

It is a heuristic: it lists lines to review, it does not prove safety. Exit
status 1 when there are findings that are not marked reviewed. A line is marked
reviewed with a trailing comment `// dom-sink-ok: <reason>`.
"""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# The theme sits beside the plugin as yalla-theme/ in development and lms-theme/ in the app-lms repository.
DEFAULT = [os.path.join(ROOT, 'assets', 'js')] + [
    os.path.join(os.path.dirname(ROOT), theme, *part)
    for theme in ('yalla-theme', 'lms-theme')
    for part in (('assets', 'js'), ('yalla-editor', 'assets'))
]

SINK = re.compile(
    r"\.innerHTML\s*[+]?=|\.outerHTML\s*=|insertAdjacentHTML\s*\(|document\.write\s*\("
    r"|\.html\s*\(\s*[^)\s]|\.(?:append|prepend|before|after|replaceWith)\s*\(\s*(?:['\"]\s*<|<)"
    r"|\.attr\s*\(\s*['\"](?:src|href|action)['\"]\s*,"
    r"|setAttribute\s*\(\s*['\"](?:src|href|action|formaction|srcdoc)['\"]"
    r"|\.(?:src|href|action)\s*=(?!=)|(?:window\.)?location(?:\.href)?\s*=(?!=)|location\.(?:assign|replace)\s*\("
    r"|window\.open\s*\("
)
SOURCE = re.compile(r"getAttribute\s*\(|\.dataset\b|\.value\b|\.textContent\b|\.innerText\b|\blocation\b(?!\.origin)|URLSearchParams|\.search\b|\.hash\b")
SAFE = re.compile(r"\b(?:esc|txt|plainText|rich|encodeURIComponent|rowList|parseInt|Number|sameSite|safeUrl|leave)\s*\(|\bu\.href\b")
ASSIGN = re.compile(r"\b(?:var|let|const)?\s*([A-Za-z_$][\w$]*)\s*=(?!=)\s*(.+)")


def scan(path):
    out = []
    with open(path, encoding='utf-8', errors='replace') as f:
        lines = f.read().split('\n')
    tainted = {}
    for no, line in enumerate(lines, 1):
        for part in re.split(r";|,(?=\s*[A-Za-z_$][\w$]*\s*=[^=])", line):
            m = ASSIGN.search(part)
            if m and SOURCE.search(m.group(2)) and not SAFE.search(m.group(2)):
                tainted[m.group(1)] = no
    for no, line in enumerate(lines, 1):
        if 'dom-sink-ok' in line:
            continue
        for m in SINK.finditer(line):
            tail = line[m.end():]
            expr = tail.split(';')[0]
            if SAFE.search(expr):
                continue
            why = []
            if SOURCE.search(expr):
                why.append('DOM text used directly')
            for var, at in tainted.items():
                if re.search(r"(?<![\w$.])" + re.escape(var) + r"(?![\w$])", expr):
                    why.append("'%s' from DOM text (line %d)" % (var, at))
            if why:
                out.append((no, m.group(0).strip(), '; '.join(why), line.strip()[:160]))
    return out


def main():
    paths = sys.argv[1:] or DEFAULT
    files = []
    for p in paths:
        if os.path.isdir(p):
            for d, _, fs in os.walk(p):
                files += [os.path.join(d, x) for x in fs if x.endswith('.js') and not x.endswith('.min.js') and 'vendor' not in d]
        elif p.endswith('.js'):
            files.append(p)
    total = 0
    for f in sorted(files):
        for no, sink, why, src in scan(f):
            total += 1
            print('%s:%d  %s  <- %s\n    %s' % (os.path.relpath(f, os.path.dirname(ROOT)), no, sink, why, src))
    print('\n%d line(s) to review.' % total)
    return 1 if total else 0


if __name__ == '__main__':
    sys.exit(main())
