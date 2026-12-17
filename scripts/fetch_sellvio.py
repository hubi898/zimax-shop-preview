#!/usr/bin/env python3
"""Download the public ZIMAX catalog (Serbian and Hungarian) into data/catalog.json.

The Sellvio search endpoint returns every visible product when queried with `*`.
Category menus supply the storefront tree. No credentials are used.
"""

from __future__ import annotations

import http.cookiejar
import io
import json
import re
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

from PIL import Image

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "catalog.json"
UA = "Mozilla/5.0 (compatible; ZimaxCatalogImport/1.0)"
SEARCH = {
    "sr": "https://zimax.rs/sr/proizvodi/pretraga",
    "hu": "https://zimax.rs/hu/termekek/kereses",
}


def fetch_bytes(url: str, data: bytes | None = None, headers: dict | None = None, timeout: int = 45) -> bytes:
    last: Exception | None = None
    for attempt in range(5):
        try:
            req = urllib.request.Request(
                url,
                data=data,
                headers={
                    "User-Agent": UA,
                    "Accept": "application/json,text/html",
                    "X-Requested-With": "XMLHttpRequest",
                    **(headers or {}),
                },
            )
            with urllib.request.urlopen(req, timeout=timeout) as res:
                return res.read()
        except Exception as exc:  # noqa: BLE001 - retry network failures
            last = exc
            time.sleep(0.6 * (attempt + 1))
    assert last is not None
    raise last


def num(value) -> float:
    try:
        return float(value or 0)
    except (TypeError, ValueError):
        return 0.0


def compact(product: dict) -> dict:
    price = product.get("price_data") or {}
    brand = product.get("brand") if isinstance(product.get("brand"), dict) else None
    unit = product.get("unit") if isinstance(product.get("unit"), dict) else {}
    categories = []
    for category in product.get("webshop_categories") or []:
        if not isinstance(category, dict) or not category.get("id"):
            continue
        ancestors = []
        for ancestor in category.get("ancestors") or []:
            if isinstance(ancestor, dict) and ancestor.get("id"):
                ancestors.append(
                    {
                        "id": int(ancestor["id"]),
                        "parent_id": ancestor.get("parent_id"),
                        "name": ancestor.get("name") or "",
                        "slug": ancestor.get("slug") or "",
                    }
                )
        categories.append(
            {
                "id": int(category["id"]),
                "parent_id": category.get("parent_id"),
                "name": category.get("name") or "",
                "slug": category.get("slug") or "",
                "ancestors": ancestors,
            }
        )
    return {
        "id": int(product["id"]),
        "sku": str(product.get("code") or ""),
        "priceGross": round(num(price.get("brutto_price")), 2),
        "priceNet": round(num(price.get("netto_price")), 2),
        "vatRate": num(price.get("vat") or 20),
        "oldPrice": round(num(price.get("old_price")), 2),
        "unitCode": unit.get("short_name") or "",
        "unitName": unit.get("name") or "",
        "stockQty": num(product.get("total_quantity")),
        "orderable": bool(product.get("can_be_added_to_cart")),
        "visible": str(product.get("is_visible")) in {"1", "true", "True"},
        "isNew": bool(product.get("is_new_product")),
        "brand": None
        if not brand or not brand.get("id")
        else {"id": int(brand["id"]), "name": brand.get("name") or "", "slug": brand.get("slug") or ""},
        "imageUrl": product.get("image") or "",
        "categories": categories,
        "name": product.get("name") or "",
        "slug": product.get("slug") or "",
        "description": (product.get("description") or product.get("lead_text") or "") or "",
    }


def get_page(locale: str, page: int) -> dict:
    url = f"{SEARCH[locale]}?query=*&header_search=1&page={page}"
    return json.loads(fetch_bytes(url))


def fetch_locale(locale: str) -> list[dict]:
    first = get_page(locale, 1)
    last = int(first.get("last_page") or 1)
    print(f"{locale}: {first.get('total')} products across {last} pages", flush=True)
    pages = {1: first}

    def job(page: int):
        return page, get_page(locale, page)

    with ThreadPoolExecutor(max_workers=6) as pool:
        futures = [pool.submit(job, page) for page in range(2, last + 1)]
        done = 0
        for future in as_completed(futures):
            page, payload = future.result()
            pages[page] = payload
            done += 1
            if done % 25 == 0 or done == last - 1:
                print(f"{locale}: fetched {done + 1}/{last}", flush=True)

    found: dict[int, dict] = {}
    extra_brands: dict[int, dict] = {}
    for page in range(1, last + 1):
        payload = pages[page]
        for brand in payload.get("brands") or []:
            if isinstance(brand, dict) and brand.get("id") and brand.get("name"):
                extra_brands[int(brand["id"])] = {
                    "id": int(brand["id"]),
                    "name": brand.get("name") or "",
                    "slug": brand.get("slug") or "",
                }
        for product in payload.get("data") or []:
            item = compact(product)
            if item["brand"] is None and product.get("brand_id") in extra_brands:
                item["brand"] = extra_brands[int(product["brand_id"])]
            found[item["id"]] = item
    print(f"{locale}: unique products {len(found)}", flush=True)
    return list(found.values())


def slug_from_href(href: str) -> str:
    parts = [part for part in href.split("?")[0].rstrip("/").split("/") if part]
    if len(parts) >= 3 and parts[-2] in {"proizvodi", "termekek", "marka"}:
        return parts[-3]
    return parts[-1] if parts else ""


def parse_menu(html: str) -> list[dict]:
    soup = BeautifulSoup(html, "lxml")
    top_items = []
    for item in soup.find_all("li"):
        if item.find_parent("li") is None and item.get("data-id"):
            top_items.append(item)

    flat: list[dict] = []
    counter = {"n": 0}

    def walk(item, parent_id):
        anchor = item.find("a")
        if anchor is None or not item.get("data-id"):
            return
        counter["n"] += 1
        flat.append(
            {
                "id": int(item["data-id"]),
                "parent_id": parent_id,
                "position": counter["n"],
                "name": anchor.get_text(" ", strip=True),
                "slug": slug_from_href(anchor.get("href") or ""),
            }
        )
        submenu = item.find("ul")
        if not submenu:
            return
        for child in submenu.find_all("li", recursive=False):
            walk(child, int(item["data-id"]))

    for item in top_items:
        walk(item, None)
    return flat


def fetch_menu(locale: str) -> list[dict]:
    jar = http.cookiejar.CookieJar()
    opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))

    def open_url(url: str, data: bytes | None = None, headers: dict | None = None) -> bytes:
        req = urllib.request.Request(url, data=data, headers={"User-Agent": UA, **(headers or {})})
        with opener.open(req, timeout=45) as res:
            return res.read()

    home = open_url(f"https://zimax.rs/{locale}").decode("utf-8", "replace")
    match = re.search(r'name="csrf-token" content="([^"]+)"', home)
    token = match.group(1) if match else ""
    raw = open_url(
        f"https://zimax.rs/{locale}/category-menu",
        data=b"{}",
        headers={
            "X-Requested-With": "XMLHttpRequest",
            "Accept": "application/json",
            "Content-Type": "application/json",
            "X-CSRF-TOKEN": token,
            "Referer": f"https://zimax.rs/{locale}",
        },
    )
    payload = json.loads(raw)
    html = (payload.get("nav_bars") or {}).get("mobile") or ""
    items = parse_menu(html)
    print(f"{locale}: menu categories {len(items)}", flush=True)
    return items


CATEGORY_ID = re.compile(r"/(?:proizvodi|termekek)/(\d+)/?$")
IMAGE_DIR = ROOT / "public" / "categories"


def best_category_image(anchor) -> str:
    candidates: list[str] = []
    source = anchor.find("source")
    if source is not None:
        candidates.append(source.get("data-srcset") or "")
        candidates.append(source.get("srcset") or "")
    image = anchor.find("img")
    if image is not None:
        candidates.append(image.get("data-src") or "")
        candidates.append(image.get("data-srcset") or "")
        candidates.append(image.get("src") or "")
    for raw in candidates:
        url = raw.split(",")[0].strip().split(" ")[0]
        if "webshop_categories" not in url or "blank.png" in url:
            continue
        if "_jpg.png" in url or "_jpg.jpg" in url:
            return url.replace("_jpg.png", "_webp.webp").replace("_jpg.jpg", "_webp.webp")
        return url
    return ""


def images_in_html(html: str) -> dict[int, str]:
    soup = BeautifulSoup(html, "lxml")
    found: dict[int, str] = {}
    for anchor in soup.find_all("a", href=True):
        match = CATEGORY_ID.search(anchor["href"].split("?")[0].rstrip("/"))
        if not match:
            continue
        url = best_category_image(anchor)
        if url:
            found[int(match.group(1))] = url
    return found


def save_category_thumb(category_id: int, url: str) -> tuple[str, int, int]:
    candidates = [url]
    if "_webp.webp" in url:
        candidates.append(url.replace("_webp.webp", "_jpg.png"))
        candidates.append(url.replace("_webp.webp", "_jpg.jpg"))
    data = b""
    for candidate in candidates:
        try:
            data = fetch_bytes(candidate, headers={"Accept": "image/avif,image/webp,image/*,*/*"})
        except Exception:
            data = b""
        if len(data) > 400:
            break
    if len(data) < 400:
        return "", 0, 0
    image = Image.open(io.BytesIO(data))
    image.thumbnail((480, 480), Image.Resampling.LANCZOS)
    if image.mode not in {"RGB", "RGBA"}:
        image = image.convert("RGBA")
    IMAGE_DIR.mkdir(parents=True, exist_ok=True)
    dest = IMAGE_DIR / f"{category_id}.webp"
    image.save(dest, format="WEBP", quality=72, method=4)
    width, height = image.size
    return f"/categories/{category_id}.webp", width, height


def attach_category_images(categories: dict[int, dict]) -> int:
    pages = ["https://zimax.rs/sr"]
    for category in categories.values():
        translation = category.get("translations", {}).get("sr") or next(iter(category.get("translations", {}).values()), None)
        if not translation or not translation.get("slug"):
            continue
        pages.append(f"https://zimax.rs/sr/{translation['slug']}/proizvodi/{category['id']}")

    remote: dict[int, str] = {}

    def load(url: str) -> dict[int, str]:
        try:
            return images_in_html(fetch_bytes(url).decode("utf-8", "replace"))
        except Exception as exc:  # noqa: BLE001
            print(f"category page failed {url} ({exc})", flush=True)
            return {}

    with ThreadPoolExecutor(max_workers=8) as pool:
        for found in pool.map(load, pages):
            remote.update(found)

    saved = 0
    for category_id, url in sorted(remote.items()):
        record = categories.get(category_id)
        if record is None:
            continue
        local, width, height = save_category_thumb(category_id, url)
        if not local:
            record["imageUrl"] = url
            continue
        record["imageUrl"] = local
        record["imageWidth"] = width
        record["imageHeight"] = height
        saved += 1
    print(f"category images saved {saved} of {len(categories)} (remote hits {len(remote)})", flush=True)
    return saved


def empty_category(category_id: int) -> dict:
    return {
        "id": category_id,
        "parent_id": None,
        "position": 9000,
        "translations": {},
    }


def remember_category(store: dict, category: dict, locale: str) -> None:
    category_id = int(category["id"])
    record = store.setdefault(category_id, empty_category(category_id))
    if category.get("parent_id"):
        record["parent_id"] = int(category["parent_id"])
    name = (category.get("name") or "").strip()
    slug = (category.get("slug") or "").strip() or f"kategorija-{category_id}"
    if name:
        record["translations"].setdefault(locale, {"name": name, "slug": slug})


def main() -> None:
    serbian = fetch_locale("sr")
    hungarian = fetch_locale("hu")
    menus = {}
    for locale in ("sr", "hu"):
        try:
            menus[locale] = fetch_menu(locale)
        except Exception as exc:  # noqa: BLE001
            print(f"{locale}: menu failed ({exc})", flush=True)
            menus[locale] = []

    sr_by = {item["id"]: item for item in serbian}
    hu_by = {item["id"]: item for item in hungarian}
    categories: dict[int, dict] = {}
    brands: dict[int, dict] = {}

    def take_brand(brand: dict | None, locale: str) -> None:
        if not brand or not brand.get("id") or not brand.get("name"):
            return
        record = brands.setdefault(
            int(brand["id"]),
            {"id": int(brand["id"]), "translations": {}},
        )
        record["translations"].setdefault(
            locale,
            {"name": brand["name"], "slug": brand.get("slug") or f"marka-{brand['id']}"},
        )

    for locale, source in (("sr", sr_by), ("hu", hu_by)):
        for item in source.values():
            take_brand(item.get("brand"), locale)
            for category in item["categories"]:
                remember_category(categories, category, locale)
                for ancestor in category["ancestors"]:
                    remember_category(categories, ancestor, locale)

    for locale, items in menus.items():
        for item in items:
            record = categories.setdefault(item["id"], empty_category(item["id"]))
            record["parent_id"] = item["parent_id"]
            record["position"] = item["position"]
            if item["name"]:
                record["translations"][locale] = {
                    "name": item["name"],
                    "slug": item["slug"] or record["translations"].get(locale, {}).get("slug") or f"kategorija-{item['id']}",
                }

    attach_category_images(categories)

    products = []
    for product_id in sorted(set(sr_by) | set(hu_by)):
        sr = sr_by.get(product_id)
        hu = hu_by.get(product_id)
        base = sr or hu
        assert base is not None
        brand = (sr or {}).get("brand") or (hu or {}).get("brand")
        sr_text = sr or hu
        hu_text = hu or sr
        products.append(
            {
                "id": product_id,
                "sku": base["sku"],
                "priceGross": base["priceGross"],
                "priceNet": base["priceNet"],
                "vatRate": base["vatRate"],
                "oldPrice": base["oldPrice"] if base["oldPrice"] > base["priceGross"] else 0,
                "unitCode": base["unitCode"],
                "unitName": {"sr": (sr or hu)["unitName"], "hu": (hu or sr)["unitName"]},
                "stockQty": base["stockQty"],
                "orderable": base["orderable"],
                "visible": base["visible"],
                "isNew": bool((sr and sr["isNew"]) or (hu and hu["isNew"])),
                "brandId": int(brand["id"]) if brand and brand.get("id") else None,
                "imageUrl": (sr or hu)["imageUrl"],
                "categoryIds": sorted({category["id"] for category in base["categories"]}),
                "translations": {
                    "sr": {
                        "name": sr_text["name"] or base["sku"] or f"Proizvod {product_id}",
                        "slug": sr_text["slug"] or f"proizvod-{product_id}",
                        "description": sr_text["description"] or "",
                    },
                    "hu": {
                        "name": hu_text["name"] or base["sku"] or f"Termék {product_id}",
                        "slug": hu_text["slug"] or f"termek-{product_id}",
                        "description": hu_text["description"] or "",
                    },
                },
            }
        )

    # Fill a missing translation slug/name from the other language only when that locale was absent.
    catalog = {
        "fetchedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "source": "https://zimax.rs",
        "counts": {
            "products": len(products),
            "sr": len(sr_by),
            "hu": len(hu_by),
            "categories": len(categories),
            "brands": len(brands),
        },
        "brands": [brands[key] for key in sorted(brands)],
        "categories": [categories[key] for key in sorted(categories)],
        "products": products,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(catalog, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"wrote {OUT} ({OUT.stat().st_size} bytes) {catalog['counts']}", flush=True)


def refresh_saved_images() -> None:
    catalog = json.loads(OUT.read_text(encoding="utf-8"))
    categories = {int(category["id"]): category for category in catalog["categories"]}
    attach_category_images(categories)
    catalog["categories"] = [categories[key] for key in sorted(categories)]
    catalog["counts"]["categoryImages"] = sum(1 for category in catalog["categories"] if category.get("imageUrl"))
    OUT.write_text(json.dumps(catalog, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"updated {OUT}", flush=True)


if __name__ == "__main__":
    if "--images-only" in sys.argv:
        refresh_saved_images()
    else:
        main()
