"""315 Writes lib/features/content/content_icons.dart: every icon the website names for a kind of entry or a page. Run from business/."""
import pathlib
import re
import subprocess

root = pathlib.Path(__file__).resolve().parent.parent.parent
web = root / "platform" / "web" / "src"
files = [
    *(web / "lib" / "owner" / "content" / "collections").glob("*.ts"),
    *(web / "lib" / "staff" / "content" / "collections").glob("*.ts"),
    web / "lib" / "app" / "kinds.ts",
    web / "lib" / "dashboard" / "nav.ts",
    web / "lib" / "admin" / "menu.ts",
    web / "lib" / "studio" / "project-nav.ts",
    web / "app" / "admin" / "settings" / "pages.ts",
]
# Short names some kinds use, and names our set of icons writes another way.
ALIAS = {
    "car": "directions_car", "calendar": "calendar_month", "ticket": "confirmation_number", "chart": "monitoring",
    "task": "task_alt", "bundle": "inventory_2", "class": "school", "play": "play_arrow",
}
names = set()
# 326 The icons an app's tabs and links can have, and Studio's elements'.
names |= set(re.findall(r'^  "([a-z0-9_]+)",$', (web / "components" / "icon-names.ts").read_text(encoding="utf-8"), re.M))
for f in ("studio/elements.ts", "studio/premium-motion.ts", "pages/blocks.ts"):
    names |= set(re.findall(r'icon: "([a-z0-9_]+)"', (web / "lib" / f).read_text(encoding="utf-8")))
for f in files:
    text = f.read_text(encoding="utf-8")
    names |= set(re.findall(r'icon: (?:[^",}]*\? )?"([a-z0-9_]+)"', text))
    names |= set(re.findall(r'icon: [^",}]*\? "[a-z0-9_]+" : "([a-z0-9_]+)"', text))
    names |= set(re.findall(r'item\("[^"]+", .*?, "([a-z0-9_]+)"\)', text))
symbols = pathlib.Path(subprocess.check_output(["python3", "-c", """
import json,pathlib
c=json.load(open('.dart_tool/package_config.json'))
p=[x for x in c['packages'] if x['name']=='material_symbols_icons'][0]
print(p['rootUri'].replace('file://','')+'/lib/symbols.dart')"""], text=True, cwd=root / "business").strip()).read_text(encoding="utf-8")
known = set(re.findall(r"static const IconData (\w+)_rounded\b", symbols))
unknown = sorted(n for n in names if ALIAS.get(n, n) not in known)
if unknown:
    raise SystemExit(f"No such icons: {unknown}")
lines = [f"  '{n}': Symbols.{ALIAS.get(n, n)}_rounded," for n in sorted(names)]
(root / "business/lib/features/content/content_icons.dart").write_text(
    "import 'package:flutter/widgets.dart';\n"
    "import 'package:material_symbols_icons/symbols.dart';\n\n"
    "/// 315 The icons the website names for a kind of entry or a page, written by\n"
    "/// tool/content_icons.py; a name this version doesn't know gets a plain one.\n"
    "IconData contentIcon(String name) => _icons[name] ?? Symbols.category_rounded;\n\n"
    "/// Whether [name] has an icon of its own here (the tests).\n"
    "bool knowsContentIcon(String name) => _icons.containsKey(name);\n\n"
    "const _icons = <String, IconData>{\n" + "\n".join(lines) + "\n};\n",
    encoding="utf-8",
)
print(len(names), "icons")
