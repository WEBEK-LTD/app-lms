"""59 Writes lib/l10n/app_{en,ar,tr}.arb from the string tables (strings_*.py; 61 strings_d; 60 strings_e; 63 strings_f; 64 strings_g; 64b strings_h; 66 strings_i; 68 strings_j; 70 strings_k; 72 strings_p72; 77 strings_p77; 96 strings_p96; 125 strings_p125; 132 strings_p132; 162 strings_p162; 175 strings_p175; 207 strings_p207; 210 strings_p210; 212 strings_p212; 213 strings_p213; 214 strings_p214; 215 strings_p215; 272 strings_p272; 289 strings_p289; 301 strings_p301; 306 strings_p306; 310 strings_p310; 315 strings_p315, strings_p315b; 326 strings_p326).

Run from business/: python3 tool/build_arb.py, then flutter gen-l10n.
Every key has the three languages; placeholders are declared once.
"""
import json
import pathlib
import re
import sys

here = pathlib.Path(__file__).parent
sys.path.insert(0, str(here))
import strings_a, strings_b, strings_c, strings_d, strings_e, strings_f, strings_g, strings_h, strings_i, strings_j, strings_k, strings_p72, strings_p77, strings_p96, strings_p125, strings_p132, strings_p162, strings_p175, strings_p207, strings_p210, strings_p212, strings_p213, strings_p214, strings_p215, strings_p272, strings_p289, strings_p301, strings_p306, strings_p310, strings_p315, strings_p315b, strings_p326  # noqa: E402

INTS = {
    "bellUnread": ["count"],
    "unreadCount": ["count"],
    "buildVersion": ["number"],
    "usersMatches": ["matches", "total"],
    "ticketsInLabel": ["used", "issued"],
    # 212
    "photoNumber": ["n"],
    "variationNumber": ["id"],
}
ORDER = {"planEnds": ["date", "days"]}

rows = strings_a.S + strings_b.S + strings_c.S + strings_d.S + strings_e.S + strings_f.S + strings_g.S + strings_h.S + strings_i.S + strings_j.S + strings_k.S + strings_p72.S + strings_p77.S + strings_p96.S + strings_p125.S + strings_p132.S + strings_p162.S + strings_p175.S + strings_p207.S + strings_p210.S + strings_p212.S + strings_p213.S + strings_p214.S + strings_p215.S + strings_p272.S + strings_p289.S + strings_p301.S + strings_p306.S + strings_p310.S + strings_p315.S + strings_p315b.S + strings_p326.S
plurals = {k: p for (k, p, *_rest) in strings_c.P + strings_f.P + strings_p77.P + strings_p125.P + strings_p132.P + strings_p162.P + strings_p210.P + strings_p212.P + strings_p289.P + strings_p301.P + strings_p310.P + strings_p315b.P}
for (k, p, en, ar, tr) in strings_c.P + strings_f.P + strings_p77.P + strings_p125.P + strings_p132.P + strings_p162.P + strings_p210.P + strings_p212.P + strings_p289.P + strings_p301.P + strings_p310.P + strings_p315b.P:
    rows.append((k, en, ar, tr))

keys = [r[0] for r in rows]
dupes = {k for k in keys if keys.count(k) > 1}
if dupes:
    sys.exit(f"Duplicate keys: {sorted(dupes)}")

def names(message):
    # Top-level {name} and {name, plural, …} arguments, in order.
    found, depth, i = [], 0, 0
    while i < len(message):
        c = message[i]
        if c == "{":
            if depth == 0:
                m = re.match(r"\{\s*([A-Za-z_][A-Za-z0-9_]*)", message[i:])
                if m and m.group(1) not in found:
                    found.append(m.group(1))
            depth += 1
        elif c == "}":
            depth -= 1
        i += 1
    return found

out = {lang: {"@@locale": lang} for lang in ("en", "ar", "tr")}
for key, en, ar, tr in rows:
    params = ORDER.get(key, names(en))
    for lang, text in (("ar", ar), ("tr", tr)):
        extra = set(names(text)) - set(params)
        if extra:
            sys.exit(f"{key} ({lang}) has unknown placeholders {extra}")
    out["en"][key] = en
    out["ar"][key] = ar
    out["tr"][key] = tr
    if params:
        ints = set(INTS.get(key, []))
        if key in plurals:
            ints.add(plurals[key])
        out["en"]["@" + key] = {
            "placeholders": {
                p: {"type": "int"} if p in ints else {"type": "String"} for p in params
            }
        }

for lang, data in out.items():
    (here.parent / "lib" / "l10n" / f"app_{lang}.arb").write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

used = set()
for path in (here.parent / "lib").rglob("*.dart"):
    if "/l10n/app_localizations" in str(path):
        continue
    used |= set(re.findall(r"l10n\??\.([a-zA-Z0-9_]+)", path.read_text(encoding="utf-8")))
used.discard("dart")
missing = sorted(used - set(keys))
unused = sorted(set(keys) - used - {"appTitle"})
print(f"{len(keys)} strings in en, ar, tr")
if missing:
    sys.exit(f"Missing: {missing}")
if unused:
    print(f"Unused: {unused}")
