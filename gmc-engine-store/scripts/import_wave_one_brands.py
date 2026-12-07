#!/usr/bin/env python3
"""Idempotently import the approved Wave One brand expansion into this Next app.

The pack is read in place (it is never extracted). Source page records are
converted into the JSON shapes consumed by the existing brand, model and hub
components. Five separately held model drafts are intentionally excluded.
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import re
import sys
import zipfile
from collections import defaultdict
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_ZIP = Path(r"C:\Users\hp\Downloads\ENGINED_Wave_One_Targeted_Revision_3.zip")
BRANDS = {
    "ford": {"name": "Ford", "logo": "/images/brands/logos/ford-logo-small.webp.webp", "glow": "#3b82f6", "bright": "#93c5fd"},
    "kia": {"name": "Kia", "logo": "/images/brands/logos/kia-logo-small.webp.webp", "glow": "#e11d48", "bright": "#fda4af"},
    "mazda": {"name": "Mazda", "logo": "/images/brands/logos/mazda-logo-small.webp.webp", "glow": "#dc2626", "bright": "#fca5a5"},
    "skoda": {"name": "Škoda", "logo": "/images/brands/logos/skoda-logo-small.webp.webp", "glow": "#16a34a", "bright": "#86efac"},
}
APPROVED_BRAND_IDS = {"ford-engines": "BR-015", "kia-engines": "BR-016", "mazda-engines": "BR-017", "skoda-engines": "BR-018"}
SOURCE_URL = "https://www.engined.co.uk"
GENERIC_CAR = "/images/brands/Brandpage_car.png"
GENERIC_MODEL = "/images/models/Modelpage_car.png"
ENGINE_IMAGE = "/images/listings/engine.png"


def read_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path: Path, value: Any) -> bool:
    rendered = json.dumps(value, ensure_ascii=False, indent=2) + "\n"
    if path.exists() and path.read_text(encoding="utf-8") == rendered:
        return False
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(rendered, encoding="utf-8", newline="\n")
    return True


def load_pack(zf: zipfile.ZipFile, name: str) -> Any:
    try:
        return json.loads(zf.read(name).decode("utf-8"))
    except KeyError as exc:
        raise ValueError(f"Required pack record is missing: {name}") from exc


def verify_file_manifest(zf: zipfile.ZipFile) -> int:
    """Check the ZIP's own SHA-256 manifest before consuming page content."""
    if "FILE_MANIFEST.csv" not in zf.namelist():
        raise ValueError("The pack does not contain FILE_MANIFEST.csv")
    text = zf.read("FILE_MANIFEST.csv").decode("utf-8-sig")
    checked = 0
    for row in csv.DictReader(text.splitlines()):
        name = (row.get("path") or "").strip()
        expected = (row.get("sha256") or "").strip().lower()
        if not name or not expected or name == "FILE_MANIFEST.csv":
            continue
        actual = hashlib.sha256(zf.read(name)).hexdigest()
        if actual != expected:
            raise ValueError(f"SHA-256 mismatch for {name}")
        checked += 1
    if checked < 100:
        raise ValueError(f"Only {checked} manifest payloads verified; refusing partial import")
    return checked


def slug_from_route(route: str, expected_prefix: str | None = None) -> str:
    path = route.strip("/")
    parts = path.split("/")
    if expected_prefix and (not parts or parts[0] != expected_prefix):
        raise ValueError(f"Unexpected route prefix for {route}")
    return parts[-1]


def local_hub_slug(href: Any, hub_slugs: set[str]) -> str | None:
    if not isinstance(href, str):
        return None
    match = re.fullmatch(r"/engines/([a-z0-9-]+)/?", href)
    if not match or match.group(1).lower() not in hub_slugs:
        return None
    return match.group(1).lower()


def route_for_local_hub(href: Any, hub_slugs: set[str]) -> str | None:
    slug = local_hub_slug(href, hub_slugs)
    return f"/engines/{slug}" if slug else None


def money(value: Any) -> str:
    if isinstance(value, (int, float)) and value > 0:
        return f"£{value:,.0f}"
    return "Request A Quote"


def price_value(value: Any, status: Any) -> str:
    if status == "Approved" and isinstance(value, (int, float)) and value > 0:
        return money(value)
    return "Request a quote"


def size_label(statistics: dict[str, Any]) -> str:
    sizes = statistics.get("engineSizeL") or {}
    low, high = sizes.get("minimum"), sizes.get("maximum")
    if isinstance(low, (int, float)) and isinstance(high, (int, float)):
        return f"{low:g}L" if low == high else f"{low:g}–{high:g}L"
    return "Not established"


def output_label(app: dict[str, Any]) -> str:
    low = app.get("combustionPS")
    high = app.get("combustionPSMax") or low
    if isinstance(low, (int, float)) and isinstance(high, (int, float)):
        return f"{low} PS" if low == high else f"{low}–{high} PS"
    return "Not listed"


def source_application_display(app: dict[str, Any]) -> dict[str, Any]:
    return {
        "applicationId": app.get("applicationId"),
        "model": app.get("model"),
        "brand": app.get("brand"),
        "chassis": app.get("chassis"),
        "badge": app.get("badge"),
        "engineCode": app.get("engineCode"),
        "years": app.get("catalogueWindow") or app.get("yearScope"),
        "fuel": app.get("fuel"),
        "sizeL": app.get("engineSizeL"),
        "output": output_label(app),
        "href": app.get("modelHref"),
    }


def extract_pages(zf: zipfile.ZipFile) -> tuple[list[dict[str, Any]], list[dict[str, Any]], list[dict[str, Any]], list[dict[str, Any]]]:
    names = zf.namelist()
    brand_pages = [load_pack(zf, f"pages/brand/{slug}-engines.json") for slug in BRANDS]
    model_pages = [load_pack(zf, name) for name in names if name.startswith("pages/model/") and name.endswith(".json")]
    hub_pages = [load_pack(zf, name) for name in names if name.startswith("pages/engine-hub/") and name.endswith(".json")]
    patches = [load_pack(zf, name) for name in names if name.startswith("pages/existing-hub-patch/") and name.endswith(".json")]
    if (len(brand_pages), len(model_pages), len(hub_pages), len(patches)) != (4, 61, 46, 11):
        raise ValueError(f"Unexpected Wave One counts: brands={len(brand_pages)}, models={len(model_pages)}, hubs={len(hub_pages)}, patches={len(patches)}")
    return brand_pages, model_pages, hub_pages, patches


def import_data(zf: zipfile.ZipFile) -> dict[str, Any]:
    verified_files = verify_file_manifest(zf)
    brand_sources, model_sources, hub_sources, patch_sources = extract_pages(zf)

    brand_page = read_json(ROOT / "src/data/brandPage.json")
    model_page = read_json(ROOT / "src/data/modelPage.json")
    hub_page = read_json(ROOT / "src/data/hubPage.json")
    model_buying = read_json(ROOT / "src/data/model-before-you-order.json")
    brand_cards = read_json(ROOT / "src/data/brands.json")
    shop_by_brand = read_json(ROOT / "src/data/shopByBrand.json")
    brand_logos = read_json(ROOT / "src/data/brandLogos.json")
    navigation = read_json(ROOT / "src/lib/navigation/catalogue.json")
    route_registry = read_json(ROOT / "src/lib/navigation/route-registry.json")
    search_index = read_json(ROOT / "src/lib/navigation/search-index.json")

    existing_brand_slugs = set(brand_page)
    existing_model_routes = {f"/{record['brandSlug']}/{record['slug']}" for record in model_page.values()}
    existing_hub_slugs = set(hub_page)
    new_brand_slugs = {f"{slug}-engines" for slug in BRANDS}
    new_model_routes = {record["route"] for record in model_sources}
    new_hub_slugs = {slug_from_route(record["route"], "engines") for record in hub_sources}
    all_hub_slugs = existing_hub_slugs | new_hub_slugs

    # Protect the repository if a future wave reuses one of these routes.
    brand_sources_by_route = {record["route"]: record for record in brand_sources}
    model_sources_by_route = {record["route"]: record for record in model_sources}
    hub_sources_by_route = {record["route"]: record for record in hub_sources}
    collisions = [
        slug for slug in sorted(existing_brand_slugs & new_brand_slugs)
        if brand_page[slug].get("waveOneSourceId") != brand_sources_by_route[f"/{slug}"].get("id")
    ]
    current_model_by_route = {f"/{record['brandSlug']}/{record['slug']}": record for record in model_page.values()}
    collisions += [
        route for route in sorted(existing_model_routes & new_model_routes)
        if current_model_by_route.get(route, {}).get("waveOneSourceId") != model_sources_by_route[route].get("id")
    ]
    hub_collisions = [
        slug for slug in sorted(existing_hub_slugs & new_hub_slugs)
        if hub_page[slug].get("waveOneSourceId") != hub_sources_by_route[f"/engines/{slug}"].get("id")
    ]
    if collisions or hub_collisions:
        raise ValueError(f"Route collision detected: {collisions + hub_collisions}")

    models_by_brand: dict[str, list[dict[str, Any]]] = defaultdict(list)
    model_by_href: dict[str, dict[str, Any]] = {}
    for model in model_sources:
        brand_slug = model["route"].strip("/").split("/")[0]
        models_by_brand[brand_slug].append(model)
        model_by_href[model["route"]] = model

    hub_by_href = {record["route"]: record for record in hub_sources}
    hub_by_id = {str(record.get("id")): record for record in hub_sources if record.get("id")}
    for patch in patch_sources:
        hub_by_href.setdefault(patch["route"], patch)
        if patch.get("id"):
            hub_by_id.setdefault(str(patch["id"]), patch)
    hub_slug_for_id: dict[str, str] = {}
    for record in hub_sources + patch_sources:
        route_slug = slug_from_route(record["route"], "engines")
        if record.get("id"):
            hub_slug_for_id[str(record["id"])] = route_slug
        for app in record.get("applications", []):
            family_id = app.get("familyId")
            if family_id:
                hub_slug_for_id[str(family_id)] = route_slug

    brand_update_by_slug: dict[str, dict[str, Any]] = {}
    for brand_slug, brand in BRANDS.items():
        update = load_pack(zf, f"source/approved-v2-brand-source/{brand_slug}/brand-update.json")
        brand_update_by_slug[f"{brand_slug}-engines"] = update

    brand_rows_by_slug: dict[str, list[dict[str, Any]]] = {}
    imported_model_updates: dict[str, Any] = {}
    imported_brand_updates: dict[str, Any] = {}
    all_new_hubs: dict[str, Any] = {}
    hub_buying_updates: dict[str, Any] = {}
    counts = {"verifiedPayloads": verified_files, "brands": 0, "models": 0, "hubs": 0, "hubPatches": 0}

    # New engine hub records are converted first, so brand/model price links can
    # resolve IDs and routes into the resulting complete local hub set.
    for source in hub_sources:
        slug = slug_from_route(source["route"], "engines")
        all_new_hubs[slug] = convert_hub(source, slug, all_hub_slugs, brand_logos)
        hub_buying_updates[slug] = convert_hub_buying(source)
    counts["hubs"] = len(all_new_hubs)

    # Additive updates to already-present hubs keep every current row and add
    # only source records that are not already present by application ID.
    for source in patch_sources:
        slug = slug_from_route(source["route"], "engines")
        if slug not in hub_page:
            raise ValueError(f"Pack marks {source['route']} as a patch, but that hub is absent locally")
        hub_page[slug] = merge_hub_patch(hub_page[slug], source, all_hub_slugs)
        hub_buying_updates[slug] = merge_existing_hub_buying(slug, source)
        counts["hubPatches"] += 1

    for source in model_sources:
        brand_slug = source["route"].strip("/").split("/")[0]
        slug = slug_from_route(source["route"], brand_slug)
        model_page[slug] = convert_model(source, brand_slug, slug, all_hub_slugs)
        update = convert_model_buying(source, brand_slug, slug, all_hub_slugs)
        imported_model_updates[f"{brand_slug}/{slug}"] = update
        counts["models"] += 1

    for source in brand_sources:
        brand_slug = slug_from_route(source["route"])
        slug = brand_slug.removesuffix("-engines")
        if slug not in BRANDS:
            raise ValueError(f"Pack supplied an unapproved brand route: {source['route']}")
        update = brand_update_by_slug[brand_slug]
        converted_update = convert_brand_update(update, brand_slug, hub_by_id, all_hub_slugs)
        imported_brand_updates[brand_slug] = converted_update
        families = brand_family_rows(source, update, hub_by_href, all_hub_slugs)
        models = models_by_brand.get(brand_slug, [])
        page = convert_brand(source, brand_slug, families, models, update)
        brand_page[brand_slug] = page
        brand_rows_by_slug[brand_slug] = families
        counts["brands"] += 1

    # Brand page source and price updates link to their model routes. Build the
    # final navigation records only after all page conversions are known.
    add_brand_navigation(brand_page, brand_rows_by_slug, models_by_brand, brand_cards, shop_by_brand, brand_logos, navigation, route_registry, search_index)
    add_hub_navigation(hub_sources, navigation, route_registry, search_index)
    add_model_navigation(model_sources, route_registry, search_index)

    # Keep converted new hub data in one coherent base collection.
    hub_page.update(all_new_hubs)

    return {
        "brandPage": brand_page,
        "modelPage": model_page,
        "hubPage": hub_page,
        "modelBeforeYouOrder": {**model_buying, **imported_model_updates},
        "brandUpdates": imported_brand_updates,
        "hubBuying": hub_buying_updates,
        "brandCards": brand_cards,
        "shopByBrand": shop_by_brand,
        "brandLogos": brand_logos,
        "navigation": navigation,
        "routeRegistry": route_registry,
        "searchIndex": search_index,
        "counts": counts,
        "heldDraftsExcluded": 5,
    }


def app_family_map(source: dict[str, Any]) -> dict[str, dict[str, Any]]:
    result: dict[str, dict[str, Any]] = {}
    for family in source.get("compatibility", {}).get("rows", []):
        for app in family.get("applications", []):
            if app.get("applicationId"):
                result[str(app["applicationId"])] = family
    return result


def convert_model(source: dict[str, Any], brand_slug: str, slug: str, all_hub_slugs: set[str]) -> dict[str, Any]:
    brand = source["brand"]
    model = source["model"]
    full_subject = source.get("subject") or f"{brand} {model}"
    stats = source.get("statistics", {})
    raw_apps = source.get("applications", [])
    family_by_app = app_family_map(source)
    hub_routes_by_family = {
        str(family.get("familyId")): route_for_local_hub(family.get("hubHref"), all_hub_slugs)
        for family in source.get("compatibility", {}).get("rows", [])
    }
    table_rows = []
    generation_labels: list[str] = []
    for app in raw_apps:
        family = family_by_app.get(str(app.get("applicationId")), {})
        generation = (family.get("applications") or [{}])[0].get("generation") if family else None
        generation = generation or app.get("generation") or "Unspecified generation"
        if generation not in generation_labels:
            generation_labels.append(generation)
        family_id = str(app.get("familyId") or family.get("familyId") or "")
        href = route_for_local_hub(app.get("hubHref"), all_hub_slugs) or hub_routes_by_family.get(family_id) or ""
        years = app.get("catalogueWindow") or app.get("yearScope") or "Not established"
        code = app.get("engineCode") or app.get("familyLabel") or family.get("code") or app.get("badge") or "Engine option"
        table_rows.append({
            "gen": generation,
            "variant": app.get("badge") or code,
            "code": code,
            "page": app.get("familyLabel") or family.get("code") or "Engine family",
            "href": href,
            "fuel": app.get("fuel") or "Not listed",
            "years": years,
            "output": output_label(app),
            "waveOneApplicationId": app.get("applicationId"),
        })

    compatibility_intro = source.get("compatibility", {}).get("intro", f"Explore selected documented engine families for the {full_subject}.")
    compatibility_notes = source.get("compatibility", {}).get("notes", "")
    if compatibility_notes:
        compatibility_intro = f"{compatibility_intro} {compatibility_notes}".strip()

    compat_generations = source.get("compatibility", {}).get("generations", [])
    generation_items = []
    for item in compat_generations:
        code = item.get("id") or item.get("label") or "Generation not specified"
        years = item.get("years") or "Not established"
        generation_items.append({"code": code, "years": years, "text": item.get("scope") or "Selected documented engine options; confirm exact vehicle and assembly with the supplier."})
    if not generation_items:
        for label in generation_labels:
            generation_items.append({"code": label, "years": "Not established", "text": "Selected application evidence only. Confirm model year, engine code and installed assembly with the supplier."})
    if not generation_items:
        generation_items.append({"code": "Selected documented options", "years": "Not established", "text": "The supplied evidence does not establish a complete generation or year catalogue."})

    count_families = int(stats.get("engineFamilies") or len(source.get("compatibility", {}).get("rows", [])))
    family_names = list(dict.fromkeys(
        app.get("familyLabel") or app.get("badge") or app.get("engineCode") or "Engine option"
        for app in raw_apps
    ))
    engine_cards = []
    for app in raw_apps[:4]:
        family = family_by_app.get(str(app.get("applicationId")), {})
        family_id = str(app.get("familyId") or family.get("familyId") or "")
        href = route_for_local_hub(app.get("hubHref"), all_hub_slugs) or hub_routes_by_family.get(family_id) or ""
        engine_cards.append({
            "code": app.get("engineCode") or app.get("familyLabel") or family.get("code") or "Engine family",
            "spec": app.get("badge") or app.get("familyLabel") or "Selected option",
            "condition": "Used",
            "priceFrom": "",
            "image": ENGINE_IMAGE,
            "inStock": False,
            "href": href,
        })

    price_guide_source = source.get("priceGuide", {})
    price_rows = price_guide_source.get("rows", [])
    generation_prices = []
    for index, item in enumerate(generation_items):
        generation_prices.append({
            "code": item["code"],
            "years": item["years"],
            "variants": len([row for row in raw_apps if (app_family_map(source).get(str(row.get("applicationId")), {}).get("applications", [{}])[0].get("generation") or row.get("generation") or "Unspecified generation") == item["code"]]),
            "families": count_families if index == 0 else 0,
            "priceFrom": "Request a quote",
            "current": False,
            "image": GENERIC_MODEL,
        })

    price_rows_by_id = {str(row.get("id")): row for row in price_rows if row.get("id")}
    source_faqs = source.get("faq", [])
    faqs = [{"q": item.get("question", ""), "a": item.get("answer", "")} for item in source_faqs]
    route = f"/{brand_slug}/{slug}"
    model_candidates = [item for item in models_for_brand_placeholder(source)]

    # A quote-only summary is explicit because the existing buying component
    # requires either up to five real guide rows or a supplied summary sentence.
    before = source.get("beforeYouOrder", {})
    guide = before.get("summaryGuide", {})
    guide_rows = guide.get("rows", [])
    summary_text = guide.get("summaryText")
    if not guide_rows and not summary_text:
        summary_text = f"The supplied pack does not establish a static starting price for the selected {full_subject} engine options. Request a quote and have the supplier confirm the exact engine code and specification."
    before_you_order = {**before, "summaryGuide": {**guide, "summaryText": summary_text}}

    return {
        "slug": slug,
        "brandSlug": brand_slug,
        "seo": {"title": source.get("metadata", {}).get("title", source.get("h1", f"{full_subject} engines")), "description": source.get("metadata", {}).get("description", source.get("hero", "")), "canonical": source.get("canonical")},
        "hero": {
            "brand": brand,
            "model": model,
            "logo": BRANDS[brand_slug.removesuffix("-engines")]["logo"],
            "titleSuffix": "Engines for Sale –",
            "highlight": "Used & Reconditioned",
            "description": source.get("hero", ""),
            "longDescription": source.get("hero", ""),
            "carImage": GENERIC_MODEL,
            "carImageLight": GENERIC_MODEL,
            "regCheck": {"placeholder": "ENTER REG NUMBER", "buttonText": "Find my engine", "countryFlag": "GB"},
            "trustBadges": [
                {"icon": "shield-check", "title": "Supplier confirmed fitment", "subtitle": "Confirm the exact unit before purchase"},
                {"icon": "truck", "title": "UK delivery", "subtitle": "Arranged by your chosen supplier"},
            ],
            "cards": engine_cards,
        },
        "featured": {"title": f"Featured {model} Engines", "subtitle": "Live supplier stock is shown when available.", "viewAllText": "View all engines", "viewAllHref": "/engines", "buyButtonText": "Request a quote", "engines": []},
        "engineTable": {
            "title": f"Every Engine Option Documented for the {full_subject}",
            "subtitle": compatibility_intro,
            "generations": ["All Generations", *generation_labels],
            "columns": ["Variant", "Engine code", "Engine page", "Fuel", "Years", "Output"],
            "viewAllText": f"View all {count_families} documented engine families",
            "viewAllHref": "#engine-families",
            "rows": table_rows,
        },
        "priceGuide": {
            "title": price_guide_source.get("heading", f"{full_subject} Engine Price Guide"),
            "subtitle": price_guide_source.get("intro", "Request a quote for the exact engine and vehicle specification."),
            "note": price_guide_source.get("footnote", "Prices and terms are confirmed by your chosen supplier."),
            "rangeStart": "Selected options",
            "rangeEnd": "Current guide",
            "generations": generation_prices,
        },
        "usedVsRecon": {
            "title": f"Used Or Reconditioned {full_subject} Engines?",
            "options": [
                {"icon": "recycle", "title": "Used engines", "text": "Used engines come from donor vehicles. Ask about donor mileage, history, testing evidence, included components and the supplier’s written warranty."},
                {"icon": "wrench", "title": "Reconditioned engines", "text": "Preparation and testing vary by supplier. Ask what work was completed, which parts were replaced and what the written warranty covers."},
            ],
        },
        "generations": {"title": "Documented application windows", "items": generation_items},
        "faqs": {"title": f"{full_subject} Engine FAQs", "items": faqs},
        "related": {"title": f"Other {brand} models", "models": []},
        "cta": {"title": f"Get a {full_subject} engine quote", "description": "Provide your registration, engine code and vehicle specification so the supplier can confirm fitment and terms.", "buttonText": "Request a quote", "buttonHref": "/engines", "image": GENERIC_MODEL},
        "schema": source.get("schema"),
        "waveOneSourceId": source.get("id"),
        "waveOneStatistics": stats,
        "waveOneCompatibility": source.get("compatibility"),
        "waveOneApplications": raw_apps,
        "waveOnePriceGuide": price_guide_source,
        "waveOneBeforeYouOrder": before_you_order,
        "waveOneSections": source.get("sections"),
        "waveOneInternalLinks": source.get("internalLinks", []),
        "waveOneEvidenceRecords": raw_apps,
        "waveOnePageStatus": source.get("status"),
        "waveOneRoute": route,
    }


def models_for_brand_placeholder(_source: dict[str, Any]) -> list[dict[str, Any]]:
    # Kept as a small helper to make the conversion's empty related-model list
    # explicit; the caller fills these links once all model routes are present.
    return []


def convert_model_buying(source: dict[str, Any], brand_slug: str, slug: str, all_hub_slugs: set[str]) -> dict[str, Any]:
    price_source = source.get("priceGuide", {})
    rows = []
    for row in price_source.get("rows", []):
        rows.append({
            "id": row.get("id"),
            "engine": row.get("engine", "Engine family"),
            "used": row.get("used"),
            "reconditioned": row.get("reconditioned"),
            "href": route_for_local_hub(row.get("href"), all_hub_slugs),
            "note": row.get("note", "Confirm the exact application and supplier terms."),
            "stage": "live" if route_for_local_hub(row.get("href"), all_hub_slugs) else row.get("stage", "candidate"),
            "status": row.get("status", "Request a quote"),
            "sourceIds": row.get("sourceIds", []),
            "applicationIds": row.get("applicationIds", []),
        })
    before = source.get("beforeYouOrder", {})
    guide = before.get("summaryGuide", {})
    summary_guide = dict(guide)
    summary_guide.pop("summaryText", None)
    if guide.get("summaryText"):
        summary_guide["summaryText"] = guide["summaryText"]
    elif not guide.get("rows"):
        summary_guide["summaryText"] = f"The supplied pack does not establish a static starting price for the selected {source.get('subject', 'vehicle')} engine options. Request a supplier quote after confirming the exact engine code and vehicle specification."
    return {
        "subject": source.get("subject") or f"{source.get('brand')} {source.get('model')}",
        "beforeYouOrder": {**before, "summaryGuide": summary_guide},
        "priceGuide": {
            "heading": price_source.get("heading", "Engine Price Guide"),
            "intro": price_source.get("intro", "Request a quote for your exact vehicle."),
            "columns": ["Engine", "Used from", "Reconditioned from"],
            "updated": price_source.get("updated", "December 2026"),
            "rows": rows,
            "footnote": price_source.get("footnote", "Supplier confirms final pricing and terms."),
        },
        "waveOneSourceId": source.get("id"),
    }


def convert_hub(source: dict[str, Any], slug: str, all_hub_slugs: set[str], brand_logos: dict[str, str]) -> dict[str, Any]:
    applications = source.get("applications", [])
    subject = source.get("subject") or slug.replace("-", " ").title()
    article = "An" if subject[:1].casefold() in {"a", "e", "i", "o", "u"} else "A"
    statistics = source.get("statistics", {})
    brand = next((app.get("brand") for app in applications if app.get("brand")), "Engine family")
    brand_key = re.sub(r"[^a-z0-9]+", "-", brand.casefold()).strip("-")
    logo_key = "skoda" if brand_key in {"skoda", "koda"} else brand_key
    logo = brand_logos.get(logo_key) or GENERIC_CAR
    size = size_label(statistics)
    fuels = statistics.get("engineOptions") or []
    fuel = " / ".join(str(value) for value in fuels) if fuels else "Not established"
    window = statistics.get("modelYears")
    app_window = str(window) if window not in (None, "", [], {}) else "Not established"

    compatibility_rows = []
    for app in applications:
        application = " ".join(part for part in [app.get("brand"), app.get("model")] if part) or "Vehicle not established"
        badge = app.get("badge") or subject
        engine_code = app.get("engineCode")
        variants = f"{badge} ({engine_code})" if engine_code and engine_code not in badge else badge
        litres = app.get("engineSizeL")
        config = " · ".join(part for part in [f"{litres:g}L" if isinstance(litres, (int, float)) else None, app.get("fuel"), output_label(app) if output_label(app) != "Not listed" else None] if part) or "Not established"
        compatibility_rows.append({
            "model": application,
            "chassis": app.get("chassis") or "Not specified",
            "variants": variants,
            "years": app.get("catalogueWindow") or app.get("yearScope") or "Not established",
            "config": config,
            "href": f"/engines/{slug}",
            "linkText": f"Explore {subject}",
            "waveOneApplicationId": app.get("applicationId"),
        })

    price_rows = []
    for row in source.get("fullApplicationPriceGuide", {}).get("rows", []):
        price_rows.append({
            "application": " · ".join(part for part in [row.get("make"), row.get("model"), row.get("chassis")] if part) or subject,
            "used": price_value(row.get("used"), row.get("status")),
            "recon": price_value(row.get("reconditioned"), row.get("status")),
            "waveOnePriceId": row.get("id"),
            "status": row.get("status"),
            "scope": row.get("scope"),
            "href": row.get("href"),
        })
    family_price_guide = source.get("familyGuidePrices", [])
    for row in family_price_guide:
        scope = str(row.get("scope") or "")
        approved = "approved" in scope.casefold()
        price_rows.append({
            "application": f"{row.get('brandScope') or brand} {subject} — family-level guide (not model-specific)",
            "used": price_value(row.get("used"), "Approved" if approved else None),
            "recon": price_value(row.get("reconditioned"), "Approved" if approved else None),
            "waveOnePriceId": row.get("priceId"),
            "status": "Approved" if approved else "Request a quote",
            "scope": scope,
            "sourceIds": row.get("sourceIds", []),
        })
    if not price_rows:
        price_rows = [{"application": f"Selected {subject} applications", "used": "Request a quote", "recon": "Request a quote"}]

    generation = {"id": "wave-one", "label": "Selected documented applications", "years": app_window}
    specs = [
        {"icon": "cog", "value": size, "label": "Engine size"},
        {"icon": "fuel", "value": fuel, "label": "Fuel options"},
        {"icon": "calendar", "value": app_window, "label": "Application window"},
    ]
    price_guide = source.get("fullApplicationPriceGuide", {})
    bullets = []
    for row in price_guide.get("rows", [])[:5]:
        model = row.get("model", "Vehicle application")
        chassis = f" ({row['chassis']})" if row.get("chassis") else ""
        used = price_value(row.get("used"), row.get("status"))
        recon = price_value(row.get("reconditioned"), row.get("status"))
        bullets.append(f"**{model}{chassis} ({subject}):** Used {used}, reconditioned {recon}")

    faqs = source.get("faq", [])
    before = source.get("beforeYouOrder", {})
    sections = source.get("sections", {})
    compatibility_copy = sections.get("compatibilityAdvice", {})
    extra_compatibility_note = " ".join(compatibility_copy.get("paragraphs", []))
    compatibility_intro = " ".join(part for part in [source.get("hero", ""), extra_compatibility_note] if part)
    used_recon = sections.get("usedVsReconditioned", {})
    used_recon_copy = " ".join(used_recon.get("paragraphs", []))
    terms = sections.get("supplierTerms", {})
    terms_copy = " ".join(terms.get("paragraphs", []))

    what_you_get_body = "Ask your chosen supplier to confirm the engine condition, testing records, exact included components and written warranty. The supplied pack contains documented applications, not live engine stock."
    if used_recon_copy:
        what_you_get_body = f"{used_recon_copy} {what_you_get_body}"
    aside_body = "Confirm exact code, layout, emissions, gearbox, included parts, delivery charges and any old-engine exchange terms before ordering."
    if terms_copy:
        aside_body = f"{terms_copy} {aside_body}"
    final_cta = sections.get("finalCTA", {})

    return {
        "engineSlug": slug,
        "seo": {"title": source.get("metadata", {}).get("title", source.get("h1", f"{subject} Engines")), "description": source.get("metadata", {}).get("description", source.get("hero", "")), "canonical": source.get("canonical")},
        "breadcrumb": [{"label": "Home", "href": "/"}, {"label": "Engines", "href": "/engines"}, {"label": subject}],
        "hero": {
            "brand": brand,
            "brandLogo": logo,
            "titleLead": f"{subject} Engine –",
            "titleHighlight": "Used & Reconditioned",
            "titleTail": " for Sale",
            "alsoKnownAs": "Selected documented engine-family applications",
            "description": source.get("hero", ""),
            "heroImage": "/images/hub/hero_dark_cut.png",
            "heroImageLight": "/images/hub/hero_light_cut.png",
            "quickSpecs": specs,
            "specCards": specs + [{"icon": "box", "value": str(len(applications)), "label": "Documented applications"}],
            "regCheck": {"countryFlag": "GB", "placeholder": "ENTER REG NUMBER", "buttonText": "Check fit"},
            "microTrust": ["Supplier-confirmed fitment", "Exact engine code check", "Independent UK suppliers"],
            "trustBadges": [
                {"icon": "shield-check", "title": "Verify the exact code", "subtitle": "Ask the supplier to confirm the assembly"},
                {"icon": "truck", "title": "Delivery arranged by supplier", "subtitle": "Confirm delivery and unloading terms"},
            ],
            "heading": source.get("h1", f"{subject} Engines for Sale – Used & Reconditioned"),
            "bullets": bullets,
            "descriptionAfterBullets": "Selected documented applications are listed below. Source catalogue windows are not complete UK production periods. Confirm exact engine code, specification and fitment with the supplier.",
        },
        "applications": {"title": f"Buy {article} {subject} Engine For Your Vehicle", "subtitle": "This source pack records vehicle applications, not live supplier stock. Ask a supplier to confirm availability and exact fitment.", "ctaText": "Request a quote", "units": []},
        "compatibility": {
            "title": f"Full {subject} Compatibility",
            "intro": compatibility_intro,
            "columns": ["Model", "Chassis", "Variants", "Years", "Config.", "Unit page"],
            "note": "A shared engine family does not establish that complete engines interchange. Confirm exact code, installation, emissions, gearbox and supplier unit.",
            "rows": compatibility_rows,
            "waveOneAdditionalNote": extra_compatibility_note,
        },
        "prices": {
            "title": price_guide.get("heading", f"{subject} Application Price Guide"),
            "intro": "Indicative engine-only guides are shown only where the source marks a row Approved. Family-level rows are labelled and are not model-specific. Otherwise request an exact supplier quote.",
            "columns": ["Application", "Used from", "Reconditioned from"],
            "note": price_guide.get("footnote", "The supplier confirms the exact unit, final price and terms."),
            "rows": price_rows,
        },
        "whatYouGet": {
            "titleLead": "What to Confirm With Your",
            "titleHighlight": f"{subject} Supplier",
            "titleTail": "Before Ordering",
            "includedTitle": "Confirm what is included",
            "includedBody": what_you_get_body,
            "excludedTitle": "Commonly excluded items",
            "excluded": ["Turbocharger and ancillaries, where applicable", "Fuel system components, where applicable", "Fitting labour and delivery charges unless agreed"],
            "asideTitle": "Fitment and supplier terms",
            "asideBody": aside_body,
        },
        "faqs": {"title": f"{subject} Engine FAQs", "subtitle": "Confirm the exact vehicle application and terms with your chosen supplier.", "items": [{"q": item.get("question", ""), "a": item.get("answer", "")} for item in faqs]},
        "cta": {"title": final_cta.get("heading", f"Request a {subject} engine quote"), "body": final_cta.get("description", "Provide your registration and engine code so a supplier can confirm fitment."), "buttonText": final_cta.get("cta", "Request a quote"), "buttonHref": "#reg-check"},
        "schema": source.get("schema"),
        "waveOneSourceId": source.get("id"),
        "waveOneStatistics": statistics,
        "waveOneApplications": applications,
        "waveOneVehicleApplications": source.get("vehicleApplications", []),
        "waveOneFullApplicationPriceGuide": price_guide,
        "waveOneFamilyGuidePrices": source.get("familyGuidePrices", []),
        "waveOneBeforeYouOrder": before,
        "waveOneSections": sections,
        "waveOneInternalLinks": source.get("internalLinks", []),
        "waveOnePageStatus": source.get("status"),
        "waveOneSourceCanonical": source.get("canonical"),
        "waveOneCompatibilityGeneration": generation,
    }


def convert_brand_update(source: dict[str, Any], brand_slug: str, hub_by_id: dict[str, dict[str, Any]], all_hub_slugs: set[str]) -> dict[str, Any]:
    guide = source.get("priceGuide", {})
    rows = []
    for row in guide.get("rows", []):
        href = route_for_local_hub(row.get("href"), all_hub_slugs)
        if not href:
            refs = [row.get("id"), *(row.get("sourceIds") or [])]
            for ref in refs:
                target = hub_by_id.get(str(ref))
                if target:
                    href = route_for_local_hub(target.get("route"), all_hub_slugs)
                    if href:
                        break
        local_slug = local_hub_slug(href, all_hub_slugs)
        rows.append({
            "id": str(row.get("id") or row.get("engine")),
            "engine": row.get("engine", "Engine family"),
            "used": row.get("used") if row.get("status") == "Approved" else None,
            "reconditioned": row.get("reconditioned") if row.get("status") == "Approved" else None,
            "href": href,
            "note": row.get("note", "Confirm exact fitment and supplier terms."),
            "stage": "live" if local_slug else row.get("stage", "planned"),
            "status": row.get("status", "Request a quote"),
        })
    before = source.get("beforeYouOrder", {})
    return {
        "brand": source.get("brand"),
        "brandUrl": f"/{brand_slug}",
        "priceGuide": {
            "heading": guide.get("heading", "Replacement Engine Price Guide"),
            "intro": guide.get("intro", "Compare indicative prices and request supplier quotes."),
            "columns": guide.get("columns", ["Engine family", "Used from", "Reconditioned from"]),
            "updated": guide.get("updated", "December 2026"),
            "rows": rows,
            "footnote": guide.get("footnote", "Prices are indicative and confirmed by your chosen supplier."),
        },
        "beforeYouOrder": before,
        "additionalFaqs": source.get("additionalFaqs", []),
        "heldRecords": source.get("heldRecords", []),
        "waveOneSourceVersion": source.get("version"),
    }


def brand_family_rows(source: dict[str, Any], update: dict[str, Any], hub_by_href: dict[str, dict[str, Any]], all_hub_slugs: set[str]) -> list[dict[str, Any]]:
    updates = update.get("priceGuide", {}).get("rows", [])
    model_count = len(source.get("modelCatalogue", []))
    rows = []
    for link in source.get("engineCatalogue", []):
        href = route_for_local_hub(link.get("href"), all_hub_slugs)
        if not href:
            continue
        target = hub_by_href.get(href)
        title = link.get("anchor", "Engine family")
        title = re.sub(r"\s+engines?\s*$", "", title, flags=re.I)
        family = target.get("subject", title) if target else title
        stats = target.get("statistics", {}) if target else {}
        size = size_label(stats)
        fuels = stats.get("engineOptions") or []
        fuel = ", ".join(fuels)
        spec = " · ".join(item for item in [size if size != "Not established" else None, fuel] if item) or "Selected documented applications"
        target_id = str(link.get("targetId") or "")
        candidate = next((row for row in updates if target_id and target_id in [str(row.get("id")), *(str(x) for x in row.get("sourceIds", []))]), None)
        if candidate is None:
            candidate = next((row for row in updates if route_for_local_hub(row.get("href"), all_hub_slugs) == href), None)
        min_price = None
        if candidate and candidate.get("status") == "Approved":
            numeric = [price for price in [candidate.get("used"), candidate.get("reconditioned")] if isinstance(price, (int, float)) and price > 0]
            min_price = min(numeric) if numeric else None
        rows.append({
            "code": family,
            "name": title,
            "spec": spec,
            "href": href,
            "priceFrom": money(min_price) if min_price else "",
            "targetId": target_id,
            "image": ENGINE_IMAGE,
        })
    return rows


def convert_brand(source: dict[str, Any], brand_slug: str, families: list[dict[str, Any]], models: list[dict[str, Any]], update: dict[str, Any]) -> dict[str, Any]:
    brand = source.get("brand") or BRANDS[brand_slug.removesuffix("-engines")]["name"]
    brand_config = BRANDS[brand_slug.removesuffix("-engines")]
    meta = source.get("metadata", {})
    model_links_by_href = {record.get("route"): record for record in models}
    shop_models = []
    for item in source.get("modelCatalogue", []):
        href = item.get("href")
        target = model_links_by_href.get(href)
        if not target:
            continue
        model_name = target.get("model") or item.get("anchor", "").replace(f"{brand} ", "").replace(" engines", "")
        app_values = target.get("applications", [])
        family_names = list(dict.fromkeys(app.get("familyLabel") or app.get("badge") for app in app_values if app.get("familyLabel") or app.get("badge")))
        chassis = list(dict.fromkeys(app.get("chassis") for app in app_values if app.get("chassis")))
        shop_models.append({"name": model_name, "image": GENERIC_MODEL, "href": href, "chassis": ", ".join(chassis[:3]), "families": ", ".join(family_names[:3])})
    price_rows = []
    for family in families:
        candidate = next((row for row in update.get("priceGuide", {}).get("rows", []) if row.get("href") == family["href"]), None)
        price_rows.append({
            "family": family["code"],
            "used": money(candidate.get("used")) if candidate and candidate.get("status") == "Approved" else "Request A Quote",
            "recon": money(candidate.get("reconditioned")) if candidate and candidate.get("status") == "Approved" else "Request A Quote",
            "note": candidate.get("note") if candidate else "Confirm the exact engine code, application and supplier terms before purchase.",
        })

    about_paragraphs = []
    for heading, content in source.get("approvedV2EditorialSections", {}).items():
        if content and heading.lower().startswith("buying a compatible"):
            about_paragraphs.extend(paragraph.strip() for paragraph in content.split("\n\n") if paragraph.strip())
    if not about_paragraphs:
        about_paragraphs = [source.get("hero", ""), "The model and engine family links below cover selected documented applications. Confirm the exact engine code and assembly with your supplier before ordering."]
    sections = source.get("sections", {})
    used_copy = sections.get("usedVsReconditioned", {}).get("paragraphs", [])
    compatibility_copy = sections.get("compatibilityAdvice", {}).get("paragraphs", [])
    delivery_copy = sections.get("supplierTerms", {}).get("paragraphs", [])
    combined = " ".join(compatibility_copy + delivery_copy)

    brand_faqs = [{"q": item.get("question", ""), "a": item.get("answer", "")} for item in source.get("faq", [])]
    for item in update.get("additionalFaqs", []):
        candidate = {"q": item.get("question", ""), "a": item.get("answer", "")}
        if candidate["q"] and not any(existing["q"].casefold() == candidate["q"].casefold() for existing in brand_faqs):
            brand_faqs.append(candidate)

    before = update.get("beforeYouOrder", {})
    id_by_family = {row.get("engine"): row for row in update.get("priceGuide", {}).get("rows", [])}
    summary = before.get("summaryGuide", {})
    summary_rows = summary.get("rows", [])
    brand_price = update.get("priceGuide", {})
    route = f"/{brand_slug}"
    return {
        "slug": brand_slug,
        "seo": {"title": meta.get("title", source.get("h1", f"{brand} engines")), "description": meta.get("description", source.get("hero", "")), "canonical": route},
        "hero": {
            "brand": brand,
            "name": brand,
            "logo": brand_config["logo"],
            "heading": None,
            "title": "Engines for Sale",
            "highlight": "Used & Reconditioned",
            "description": source.get("hero", ""),
            "carImage": GENERIC_CAR,
            "regCheck": {"placeholder": "ENTER REG NUMBER", "buttonText": "Find my engine", "helpText": f"Browse {brand} models and engine families" , "countryFlag": "GB"},
            "trustBadges": ["UK suppliers", "Supplier-confirmed fitment", "Used and reconditioned options"],
            "cards": [{"code": item["code"], "name": item["name"], "image": ENGINE_IMAGE, "href": item["href"], "priceFrom": item["priceFrom"]} for item in families[:5]],
        },
        "howItWorks": {"title": f"How to Get {brand} Engine Quotes", "steps": [
            {"number": 1, "icon": "search", "title": "Find Your Engine", "description": f"Browse {brand} models and selected engine families, or provide your registration and engine code."},
            {"number": 2, "icon": "chat", "title": "Receive Supplier Quotes", "description": "Independent suppliers confirm the exact specification, availability, price and terms for your enquiry."},
            {"number": 3, "icon": "check-circle", "title": "Choose Your Supplier", "description": "Compare written quotes and arrange the purchase or service directly with your chosen supplier."},
        ]},
        "featuredEngines": {"title": f"Explore {brand} Replacement Engine Listings", "subtitle": "Live supplier listings are shown when available.", "viewAllText": "View All Listings", "viewAllHref": "/engines", "buyButtonText": "View Engine & Request Quotes", "engines": []},
        "shopByModel": {"title": f"Find {brand} Replacement Engines by Model", "subtitle": "Browse the linked model guides and selected engine options.", "viewAllText": "View All Models", "viewAllHref": f"/{brand_slug}#shop-by-model", "allModelsLabel": "All models", "allModelsCount": len(shop_models), "models": shop_models},
        "engineFamilies": {"title": f"{brand} Engine Families", "description": "Explore selected documented engine families. A family page does not establish that complete engines interchange.", "image": ENGINE_IMAGE, "families": families},
        "priceGuide": {"title": brand_price.get("heading", f"{brand} Replacement Engine Price Guide"), "description": brand_price.get("intro", "Compare indicative starting guides and request exact supplier quotes."), "columns": brand_price.get("columns", ["Engine family", "Used from", "Reconditioned from", "Application note"]), "rows": price_rows, "note": brand_price.get("footnote", "Prices and terms are confirmed by your chosen supplier."), "image": ENGINE_IMAGE},
        "usedVsRecon": {"title": f"Used or Reconditioned {brand} Engines?", "options": [
            {"title": "Used engines", "paragraphs": [used_copy[0] if used_copy else "Used engines come from donor vehicles. Ask the supplier about history, testing evidence, included parts and warranty terms."]},
            {"title": "Reconditioned engines", "paragraphs": ["Reconditioning work and testing vary by supplier. Ask what work was completed, which parts were replaced and what the warranty covers."]},
        ]},
        "about": {"title": f"About {brand} replacement engines", "logo": brand_config["logo"], "carImage": GENERIC_CAR, "paragraphs": about_paragraphs},
        "warrantyDelivery": {"title": "Supplier Warranty, Delivery and Returns", "items": [
            {"icon": "shield", "title": "Warranty and coverage", "paragraphs": ["The chosen supplier confirms the written warranty, covered parts and fitting conditions."]},
            {"icon": "truck", "title": "Delivery and fitting", "paragraphs": ["Confirm delivery availability, charges, timescales, unloading and fitting arrangements directly with the supplier."]},
            {"icon": "returns", "title": "Returns and exchange", "paragraphs": ["Ask whether an old engine return or exchange surcharge applies, and confirm the supplier’s return terms before ordering."]},
        ]},
        "faqs": {"title": f"{brand} Engine FAQs", "subtitle": "Check the exact engine specification with your chosen supplier.", "items": brand_faqs, "whyBuy": []},
        "cta": {"title": f"Get Quotes for Your {brand} Replacement Engine", "highlight": "Request supplier quotes", "description": "Provide your registration, engine code and vehicle details for a supplier to confirm fitment and terms.", "placeholder": "ENTER REG NUMBER", "buttonText": "Get free engine quotes", "countryFlag": "GB", "carImage": GENERIC_CAR, "badges": []},
        "schema": source.get("schema"),
        "waveOneSourceId": source.get("id"),
        "waveOneStatistics": source.get("statistics"),
        "waveOneSections": sections,
        "waveOneApprovedV2EditorialSections": source.get("approvedV2EditorialSections", {}),
        "waveOneInternalLinks": source.get("internalLinks", []),
        "waveOneBeforeYouOrder": before,
        "waveOneModelCatalogue": source.get("modelCatalogue", []),
        "waveOneEngineCatalogue": source.get("engineCatalogue", []),
        "waveOneSummaryGuideReferences": summary_rows,
        "waveOneAdditionalCompatibilityCopy": combined,
        "waveOnePageStatus": source.get("status"),
    }


def convert_hub_buying(source: dict[str, Any]) -> dict[str, Any]:
    before = source.get("beforeYouOrder", {})
    rows = []
    for row in before.get("rows", []):
        rows.append({
            "id": row.get("id"),
            "make": row.get("make", ""),
            "model": row.get("model", ""),
            "chassis": row.get("chassis", ""),
            "used": row.get("used"),
            "reconditioned": row.get("reconditioned"),
            "status": row.get("status", "Request a quote"),
            "scope": row.get("scope"),
            "sourceId": row.get("sourceId"),
            "href": row.get("href"),
            "applicationIds": row.get("applicationIds", []),
        })
    return {
        "subject": before.get("subject", source.get("subject", "Engine family")),
        "label": before.get("label", "Before you order"),
        "displayTitle": before.get("displayTitle", f"Buying a {source.get('subject', 'replacement')} engine – what to know before you enquire"),
        "intro": before.get("intro", "Check the exact engine code, included components and supplier terms before ordering."),
        "sections": before.get("sections", []),
        "rows": rows,
        "summaryIds": before.get("summaryIds", []),
        "footnote": before.get("footnote", source.get("fullApplicationPriceGuide", {}).get("footnote", "Request an exact quote from your chosen supplier.")),
        "closingNote": before.get("closingNote", "ENGINED connects buyers with independent suppliers. The supplier confirms fitment, availability, price and terms."),
        "updated": before.get("updated"),
    }


def merge_existing_hub_buying(slug: str, source: dict[str, Any]) -> dict[str, Any]:
    path = ROOT / "src/data/hub-buying" / f"{slug}.json"
    if not path.exists():
        raise ValueError(f"Existing hub buying section is missing: {path}")
    current = read_json(path)
    patch = convert_hub_buying(source)
    rows = list(current.get("rows", []))
    row_ids = {str(row.get("id")) for row in rows}
    for row in patch["rows"]:
        if str(row.get("id")) not in row_ids:
            rows.append(row)
            row_ids.add(str(row.get("id")))
    summary_ids = list(current.get("summaryIds", []))
    for row_id in patch["summaryIds"]:
        if row_id not in summary_ids and len(summary_ids) < 5:
            summary_ids.append(row_id)
    section_heads = {section.get("heading", "").casefold() for section in current.get("sections", [])}
    sections = list(current.get("sections", []))
    for section in patch["sections"]:
        if section.get("heading", "").casefold() not in section_heads:
            sections.append(section)
    # The shared buying component requires exactly four question sections.
    sections = sections[:4]
    return {
        **current,
        "sections": sections,
        "rows": rows,
        "summaryIds": summary_ids,
        "footnote": current.get("footnote") or patch.get("footnote"),
        "waveOneAddedRows": [row for row in patch["rows"] if str(row.get("id")) not in {str(item.get("id")) for item in current.get("rows", [])}],
    }


def merge_hub_patch(current: dict[str, Any], source: dict[str, Any], all_hub_slugs: set[str]) -> dict[str, Any]:
    old = json.loads(json.dumps(current))
    patch_apps = source.get("applications", [])
    patch_app_ids = {str(app.get("applicationId")) for app in patch_apps if app.get("applicationId")}
    old["compatibility"]["rows"] = [
        row for row in old.get("compatibility", {}).get("rows", [])
        if str(row.get("waveOneApplicationId")) not in patch_app_ids
    ]
    old["waveOneApplications"] = [
        app for app in old.get("waveOneApplications", [])
        if str(app.get("applicationId")) not in patch_app_ids
    ]
    existing_app_ids = {str(row.get("waveOneApplicationId")) for row in old.get("compatibility", {}).get("rows", []) if row.get("waveOneApplicationId")}
    legacy_composites = {
        "|".join(str(row.get(key, "")).casefold() for key in ["model", "chassis", "variants", "years"])
        for row in old.get("compatibility", {}).get("rows", [])
    }
    new_compat = []
    for app in patch_apps:
        app_id = str(app.get("applicationId", ""))
        badge = app.get("badge") or source.get("subject", "Engine family")
        code = app.get("engineCode")
        variants = f"{badge} ({code})" if code and code not in badge else badge
        legacy = "|".join(str(value or "").casefold() for value in [f"{app.get('brand', '')} {app.get('model', '')}".strip(), app.get("chassis") or "Not specified", variants, app.get("catalogueWindow") or app.get("yearScope") or "Not established"])
        if (app_id and app_id in existing_app_ids) or legacy in legacy_composites:
            continue
        size = app.get("engineSizeL")
        code = app.get("engineCode")
        new_compat.append({
            "model": f"{app.get('brand', '')} {app.get('model', '')}".strip(),
            "chassis": app.get("chassis") or "Not specified",
            "variants": f"{badge} ({code})" if code and code not in badge else badge,
            "years": app.get("catalogueWindow") or app.get("yearScope") or "Not established",
            "config": " · ".join(part for part in [f"{size:g}L" if isinstance(size, (int, float)) else None, app.get("fuel"), output_label(app) if output_label(app) != "Not listed" else None] if part) or "Not established",
            "href": f"/engines/{slug_from_route(source['route'], 'engines')}",
            "linkText": f"Explore {source.get('subject', 'engine family')}",
            "waveOneApplicationId": app_id,
        })
        if app_id:
            existing_app_ids.add(app_id)
        legacy_composites.add(legacy)
    old["compatibility"]["rows"] = list(old["compatibility"].get("rows", [])) + new_compat
    patch_rows = []
    patch_price_ids = {str(row.get("id")) for row in source.get("fullApplicationPriceGuide", {}).get("rows", []) if row.get("id")}
    old["prices"]["rows"] = [
        row for row in old.get("prices", {}).get("rows", [])
        if str(row.get("waveOnePriceId")) not in patch_price_ids
    ]
    existing_price_ids = {str(row.get("waveOnePriceId")) for row in old.get("prices", {}).get("rows", []) if row.get("waveOnePriceId")}
    for row in source.get("fullApplicationPriceGuide", {}).get("rows", []):
        if str(row.get("id")) in existing_price_ids:
            continue
        patch_rows.append({
            "application": " · ".join(part for part in [row.get("make"), row.get("model"), row.get("chassis")] if part) or source.get("subject", "Application"),
            "used": price_value(row.get("used"), row.get("status")),
            "recon": price_value(row.get("reconditioned"), row.get("status")),
            "waveOnePriceId": row.get("id"),
            "status": row.get("status"),
            "scope": row.get("scope"),
            "href": row.get("href"),
        })
        existing_price_ids.add(str(row.get("id")))
    old["prices"]["rows"] = list(old["prices"].get("rows", [])) + patch_rows

    faq_items = list(old.get("faqs", {}).get("items", []))
    faq_questions = {str(item.get("q", "")).strip().casefold() for item in faq_items}
    for item in source.get("faq", []):
        q, a = item.get("question", ""), item.get("answer", "")
        if q and q.strip().casefold() not in faq_questions:
            faq_items.append({"q": q, "a": a})
            faq_questions.add(q.strip().casefold())
    old.setdefault("faqs", {})["items"] = faq_items

    # Merge additional source FAQ entities into existing JSON-LD while leaving
    # all current page/schema entities intact.
    schema = old.get("schema")
    try:
        schema_obj = json.loads(schema) if isinstance(schema, str) else schema
    except (TypeError, json.JSONDecodeError):
        schema_obj = None
    if isinstance(schema_obj, dict):
        graph = schema_obj.get("@graph")
        if isinstance(graph, list):
            faq_page = next((node for node in graph if isinstance(node, dict) and node.get("@type") == "FAQPage"), None)
            if faq_page is not None:
                faq_page.setdefault("mainEntity", [])
                known_questions = {str(item.get("name", "")).strip().casefold() for item in faq_page["mainEntity"] if isinstance(item, dict)}
                for item in source.get("faq", []):
                    q, a = item.get("question", ""), item.get("answer", "")
                    if q and q.strip().casefold() not in known_questions:
                        faq_page["mainEntity"].append({"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}})
                        known_questions.add(q.strip().casefold())
                old["schema"] = schema_obj

    old["waveOneApplications"] = list(old.get("waveOneApplications", [])) + patch_apps
    old["waveOnePatch"] = source
    old["waveOneAddedCompatibilityRows"] = new_compat
    old["waveOneAddedPriceRows"] = patch_rows
    old["waveOneSourceFAQ"] = source.get("faq", [])
    old["waveOnePatchNote"] = source.get("mergePolicy", {})
    return old


def add_route(registry: list[dict[str, Any]], label: str, href: str, kind: str, parent: str = "") -> None:
    found = next((row for row in registry if row.get("href") == href), None)
    entry = {"label": label, "href": href, "kind": kind, "parent": parent, "status": "new-route", "source": "Manager-approved Wave One brand expansion"}
    if found is None:
        registry.append(entry)
    else:
        found.update(entry)


def add_search(index: list[dict[str, Any]], label: str, href: str, kind: str, aliases: list[str]) -> None:
    found = next((row for row in index if row.get("href") == href), None)
    entry = {"label": label, "href": href, "kind": kind, "aliases": list(dict.fromkeys(alias for alias in aliases if alias))}
    if found is None:
        index.append(entry)
    else:
        found.update(entry)


def add_brand_navigation(brand_page: dict[str, Any], brand_families: dict[str, list[dict[str, Any]]], models_by_brand: dict[str, list[dict[str, Any]]], brand_cards: dict[str, Any], shop_by_brand: dict[str, Any], logos: dict[str, Any], nav: dict[str, Any], registry: list[dict[str, Any]], search: list[dict[str, Any]]) -> None:
    for slug, config in BRANDS.items():
        brand_slug = f"{slug}-engines"
        brand = config["name"]
        href = f"/{brand_slug}"
        logos[slug] = config["logo"]
        models = models_by_brand.get(brand_slug, [])
        catalogue_brand = next((item for item in nav["brands"] if item.get("href") == href), None)
        model_links = []
        for source in sorted(models, key=lambda item: item.get("model", "").casefold()):
            model_name = source.get("model", "Model")
            model_href = source["route"]
            entry = {"label": model_name, "href": model_href, "aliases": [f"{model_name} engines", f"{brand} {model_name} engines"]}
            model_links.append(entry)
            add_route(registry, f"{brand} {model_name}", model_href, "model", href)
            add_search(search, f"{brand} {model_name} engines", model_href, "Model", [model_name, f"{brand} {model_name}", f"{model_name} engines"])
        if catalogue_brand is None:
            nav["brands"].append({"label": brand, "href": href, "aliases": [], "models": model_links})
        else:
            catalogue_brand["label"] = brand
            catalogue_brand["models"] = model_links
        add_route(registry, brand, href, "brand")
        add_search(search, f"{brand} engines", href, "Brand", [brand, f"{brand} engine replacement"])

        brand_page_data = brand_page[brand_slug]
        engine_count = len(brand_families.get(brand_slug, []))
        list_card = {
            "name": brand,
            "logo": config["logo"],
            "car": GENERIC_CAR,
            "engineCount": engine_count,
            "caption": f"{len(models)} model guides",
            "glow": config["glow"],
            "glowBright": config["bright"],
            "href": href,
        }
        existing_card = next((item for item in brand_cards["brands"] if item.get("href") == href), None)
        if existing_card is None:
            brand_cards["brands"].append(list_card)
        else:
            existing_card.update(list_card)
        shop_card = {"name": brand, "logo": config["logo"], "href": href}
        existing_shop_card = next((item for item in shop_by_brand["brands"] if item.get("href") == href), None)
        if existing_shop_card is None:
            shop_by_brand["brands"].append(shop_card)
        else:
            existing_shop_card.update(shop_card)


def add_model_navigation(model_sources: list[dict[str, Any]], registry: list[dict[str, Any]], search: list[dict[str, Any]]) -> None:
    for source in model_sources:
        brand = source.get("brand", "")
        model = source.get("model", "")
        add_route(registry, f"{brand} {model}", source["route"], "model", f"/{source['route'].strip('/').split('/')[0]}")
        add_search(search, f"{brand} {model} engines", source["route"], "Model", [model, f"{brand} {model}", f"{model} engines"])


def add_hub_navigation(hub_sources: list[dict[str, Any]], nav: dict[str, Any], registry: list[dict[str, Any]], search: list[dict[str, Any]]) -> None:
    groups = nav.setdefault("engineGroups", [])
    group_by_id = {group.get("id"): group for group in groups}
    for source in hub_sources:
        slug = slug_from_route(source["route"], "engines")
        subject = source.get("subject", slug)
        label = re.sub(r"\s+engines?\s+for\s+sale.*$", "", source.get("h1", subject), flags=re.I)
        label = label.replace(" – Used & Reconditioned", "").strip() or subject
        normalized = unicodedata_normalize(subject)
        group_id = "numeric" if normalized[:1].isdigit() else (normalized[:1].lower() or "other")
        group_label = "0–9" if group_id == "numeric" else group_id.upper()
        group = group_by_id.get(group_id)
        if group is None:
            group = {"id": group_id, "label": group_label, "engines": []}
            groups.append(group)
            group_by_id[group_id] = group
        href = f"/engines/{slug}"
        engine = {"label": label, "href": href, "aliases": list(dict.fromkeys([slug, subject, f"{subject} engine", f"{label} engines"]))}
        existing = next((item for item in group["engines"] if item.get("href") == href), None)
        if existing is None:
            group["engines"].append(engine)
        else:
            existing.update(engine)
        add_route(registry, subject, href, "engine", "/engines")
        add_search(search, f"{subject} engines", href, "Engine", [slug, subject, f"{subject} engine"])
    groups.sort(key=lambda item: (0 if item.get("id") == "numeric" else 1, item.get("id", "")))
    for group in groups:
        group["engines"].sort(key=lambda item: item.get("label", "").casefold())


def unicodedata_normalize(value: str) -> str:
    import unicodedata
    return "".join(ch for ch in unicodedata.normalize("NFKD", value) if not unicodedata.combining(ch)).strip()


def write_outputs(data: dict[str, Any]) -> list[str]:
    changed = []
    outputs = {
        ROOT / "src/data/brandPage.json": data["brandPage"],
        ROOT / "src/data/modelPage.json": data["modelPage"],
        ROOT / "src/data/hubPage.json": data["hubPage"],
        ROOT / "src/data/model-before-you-order.json": data["modelBeforeYouOrder"],
        ROOT / "src/data/brands.json": data["brandCards"],
        ROOT / "src/data/shopByBrand.json": data["shopByBrand"],
        ROOT / "src/data/brandLogos.json": data["brandLogos"],
        ROOT / "src/lib/navigation/catalogue.json": data["navigation"],
        ROOT / "src/lib/navigation/route-registry.json": data["routeRegistry"],
        ROOT / "src/lib/navigation/search-index.json": data["searchIndex"],
        ROOT / "src/data/hub-buying/waveOneHubBuying.json": data["hubBuying"],
    }
    for path, value in outputs.items():
        if write_json(path, value):
            changed.append(str(path.relative_to(ROOT)))
    for brand_slug, update in data["brandUpdates"].items():
        path = ROOT / "src/data/brand-rollout-updates" / f"{brand_slug.removesuffix('-engines')}-brand-update.json"
        if write_json(path, update):
            changed.append(str(path.relative_to(ROOT)))
    return changed


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--zip", dest="zip_path", type=Path, default=DEFAULT_ZIP, help="Path to the approved Wave One ZIP")
    parser.add_argument("--dry-run", action="store_true", help="Verify and convert the pack without writing project files")
    args = parser.parse_args()
    if not args.zip_path.is_file():
        parser.error(f"ZIP not found: {args.zip_path}")
    try:
        with zipfile.ZipFile(args.zip_path) as zf:
            data = import_data(zf)
        changed = [] if args.dry_run else write_outputs(data)
    except (OSError, zipfile.BadZipFile, json.JSONDecodeError, ValueError, KeyError) as exc:
        print(f"Import stopped: {exc}", file=sys.stderr)
        return 1
    print(json.dumps({"counts": data["counts"], "heldDraftsExcluded": data["heldDraftsExcluded"], "dryRun": args.dry_run, "changedFiles": changed}, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
