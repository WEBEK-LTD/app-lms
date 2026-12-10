#!/usr/bin/env python3
"""Download the remote images listed in catalog.json and convert them to WebP.

Needs network access to static.wixstatic.com and Pillow (pip install pillow).
Run from anywhere:  python3 flora-theme/demo/fetch_images.py

- products  -> images/<product-slug>-<n>.webp
- categories-> images/categories/<category-slug>.webp
- banners   -> images/banners/<banner-name>.webp
WebP quality 80, longest side max 1400 px, 1 request per second.
catalog.json is updated in place with the local paths ("images", "image", "file").
"""
import io
import json
import os
import time
import urllib.request

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
CATALOG = os.path.join(HERE, "catalog.json")
MAX_SIDE = 1400
QUALITY = 80
UA = {"User-Agent": "Mozilla/5.0 (compatible; catalog-collector/1.0)"}
_last = [0.0]


def fetch(url):
    wait = 1.0 - (time.time() - _last[0])
    if wait > 0:
        time.sleep(wait)
    _last[0] = time.time()
    # Ask Wix for a pre-scaled PNG/JPEG rendition so we never pull huge originals.
    src = url + f"/v1/fit/w_{MAX_SIDE},h_{MAX_SIDE},q_90/file.png"
    with urllib.request.urlopen(urllib.request.Request(src, headers=UA), timeout=60) as r:
        return r.read()


def to_webp(data, rel):
    im = Image.open(io.BytesIO(data))
    im = im.convert("RGBA") if im.mode in ("P", "LA", "RGBA") else im.convert("RGB")
    im.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)
    out = os.path.join(HERE, rel)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    im.save(out, "WEBP", quality=QUALITY, method=6)
    return rel


def main():
    cat = json.load(open(CATALOG, encoding="utf-8"))
    for p in cat["products"]:
        local = []
        for n, url in enumerate(p.get("remote_images", []), 1):
            rel = f"images/{p['slug']}-{n}.webp"
            try:
                local.append(to_webp(fetch(url), rel))
                print("ok", rel)
            except Exception as e:  # keep going, report at the end
                print("ERR", url, e)
        p["images"] = local
    for c in cat["categories"]:
        if c.get("remote_image"):
            try:
                c["image"] = to_webp(fetch(c["remote_image"]), f"images/categories/{c['slug']}.webp")
            except Exception as e:
                print("ERR", c["remote_image"], e)
    for b in cat["banners"]:
        try:
            b["file"] = to_webp(fetch(b["remote_image"]), f"images/banners/{b['name']}.webp")
        except Exception as e:
            print("ERR", b["remote_image"], e)
    json.dump(cat, open(CATALOG, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
