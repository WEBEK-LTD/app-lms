#!/usr/bin/env python3
# Run from flora-theme/: python3 bin/check-ruban-pages-css.py
"""Ruban pages CSS guard: no rule in rb-pages.css may style a class the home and
shop use (their templates, layout parts, scripts and PHP helpers) unless it sits
under a page ancestor the home never has (.rb-pg), or is a marketing piece."""
import re, glob, sys
T = sys.argv[1] if len(sys.argv) > 1 else '.'
theirs = set()
src = glob.glob(T + '/template-parts/ruban/home/*.php') + glob.glob(T + '/template-parts/ruban/layout/*.php') + \
      [T + '/template-parts/ruban/templates/front-page.php'] + \
      [T + '/assets/ruban/js/' + f for f in ('ruban.js', 'rb-shop.js', 'rb-moments.js', 'rb-tags.js', 'rb-flash.js', 'rb-best.js')] + \
      [f for f in glob.glob(T + '/inc/modules/ruban/*.php') if not f.endswith('/pages.php')]
for f in src:
    s = open(f, encoding='utf-8').read()
    theirs |= set(re.findall(r'\b(rb-[a-z0-9]+(?:__[a-z0-9-]+|--[a-z0-9-]+|-[a-z0-9]+)*)', s))
css = open(T + '/assets/ruban/css/rb-pages.css', encoding='utf-8').read()
css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
bad = []
for m in re.finditer(r'([^{}@]+)\{', css):
    for sel in m.group(1).split(','):
        sel = sel.strip()
        if not sel or sel.startswith(('from', 'to')) or re.match(r'^[\d.]+%$', sel):
            continue
        cls = re.findall(r'\.(rb-[a-z0-9_-]+)', sel)
        hit = [c for c in cls if c in theirs]
        mine = [c for c in cls if c not in theirs]
        # Safe: under .rb-pg (no home element has it), or tied to a class only these pages use.
        if hit and '.rb-pg' not in sel and not mine:
            bad.append((sel, hit))
for sel, hit in bad:
    print('UNSCOPED', hit, '::', sel)
print(len(theirs), 'classes of theirs;', len(bad), 'unscoped selectors')
sys.exit(1 if bad else 0)
