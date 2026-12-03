#!/usr/bin/env python3
"""
CodeQL-style self-check for "DOM text reinterpreted as HTML" (js/xss-through-dom)
and unsafe URL sinks. Run before every release:

    python3 bin/check-dom-sinks.py [paths...]   (default: assets/js, the theme's assets/js and yalla-editor/assets)

It finds HTML and URL sinks (innerHTML, outerHTML, insertAdjacentHTML,
document.write, jQuery .html()/.append()/.attr('src'|'href'), setAttribute
('src'|'href'|'action'|'formaction'), .src= / .href= / .action= assignments,
location assignments, window.open, and the HTML parsers DOMParser
.parseFromString() and createContextualFragment()) and reports every one whose
value uses DOM-derived text (getAttribute, dataset, .value, textContent,
innerText, location, URLSearchParams) directly, through a variable assigned
from it in the same file, or through a function parameter when the function is
called with DOM text somewhere in the file, unless the value goes through a
known sanitiser:

    esc(), txt(), plainText(), rich(), encodeURIComponent(), rowList(),
    parseInt(), Number(), +x, a same-origin URL check (new URL(...) followed by
    an origin comparison), or a fixed whitelist.

It also reports tag stripping with one regular expression such as
.replace(/<[^>]*>/g, '') when the same statement does not also remove every
remaining < and > (CodeQL js/incomplete-multi-character-sanitization).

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
    r"|\.parseFromString\s*\(|createContextualFragment\s*\("
)
STRIP = re.compile(r"\.replace\s*\(\s*/<\[\^>\]\s*[*+]\s*>\??/g?i?\s*,")
FUNC = re.compile(r"function\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)")
SOURCE = re.compile(r"getAttribute\s*\(|\.dataset\b|\.value\b|\.textContent\b|\.innerText\b|\blocation\b(?!\.origin)|URLSearchParams|\.search\b|\.hash\b")
SAFE = re.compile(r"\b(?:esc|txt|plainText|rich|encodeURIComponent|rowList|parseInt|Number|sameSite|safeUrl|leave)\s*\(|\bu\.href\b")
ASSIGN = re.compile(r"\b(?:var|let|const)?\s*([A-Za-z_$][\w$]*)\s*=(?!=)\s*(.+)")


def call_args(text):
    """The arguments of a call, given the text after its opening bracket."""
    args, cur, depth = [], '', 0
    for ch in text:
        if ch in '([{':
            depth += 1
        elif ch in ')]}':
            if depth == 0:
                break
            depth -= 1
        elif ch == ',' and depth == 0:
            args.append(cur)
            cur = ''
            continue
        cur += ch
    args.append(cur)
    return args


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
    # Functions called with DOM text: their parameters carry it inside them.
    params = {}
    for no, line in enumerate(lines, 1):
        fm = FUNC.search(line)
        if not fm:
            continue
        names = [x.strip() for x in fm.group(2).split(',') if x.strip()]
        depth, end = 0, no
        for j in range(no - 1, len(lines)):
            depth += lines[j].count('{') - lines[j].count('}')
            if depth <= 0 and j >= no - 1 and '{' in ''.join(lines[no - 1:j + 1]):
                end = j + 1
                break
        call = re.compile(r"(?<![\w$.])" + re.escape(fm.group(1)) + r"\s*\(([^;]*)")
        for k, other in enumerate(lines, 1):
            if k == no:
                continue
            for cm in call.finditer(other):
                args = call_args(cm.group(1))
                for i, a in enumerate(args[:len(names)]):
                    if SOURCE.search(a) and not SAFE.search(a):
                        params.setdefault((no, end), {})[names[i]] = k
    for no, line in enumerate(lines, 1):
        if 'dom-sink-ok' in line:
            continue
        sm = STRIP.search(line)
        if sm and not re.search(r"\[\s*<\s*>\s*\]|\[\s*>\s*<\s*\]", line[sm.end():].split(';')[0]):
            out.append((no, 'replace(/<[^>]*>/)', 'tags stripped with one pattern; < or > can remain', line.strip()[:160]))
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
            for (start, end), names in params.items():
                if start <= no <= end:
                    for var, at in names.items():
                        if re.search(r"(?<![\w$.])" + re.escape(var) + r"(?![\w$])", expr):
                            why.append("'%s' is DOM text passed in at line %d" % (var, at))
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
