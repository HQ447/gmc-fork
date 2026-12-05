#!/usr/bin/env python3
"""Validate Engined SEO Markdown and update matching local site page data.

By default, Markdown files are read recursively from ~/Desktop/md-files and
the script produces a read-only dry run. Existing brand, model, and engine
page records are matched by the canonical URL in their JSON-LD; pages are
never created.
"""

from __future__ import annotations

import argparse
import copy
import csv
import hashlib
import json
import os
import re
import sys
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import urlsplit


SECTION_NAMES = ["H1", "Description under H1", "Meta title", "Meta description", "Schema"]
TEXT_FIELD_NAMES = ["H1", "Meta title", "Meta description"]
MAX_LENGTHS = {"Meta title": 65, "Meta description": 170}
MAX_HERO_DESCRIPTION_LENGTH = 120
SPECIAL_DEDUP_TYPES = {"Organization", "WebSite", "BreadcrumbList", "FAQPage"}

# These alternate SEO URLs are confirmed by the user to describe one existing
# page. They are used only to explain why an input is skipped; the updater never
# rewrites a source canonical URL or uses an alias as a page-record match.
CONFIRMED_PAGE_URL_ALIASES = {
    "https://www.engined.co.uk/land-rover-engines/defender-classic":
        "https://www.engined.co.uk/land-rover-engines/defender",
    "https://www.engined.co.uk/land-rover-engines/defender-new":
        "https://www.engined.co.uk/land-rover-engines/defender",
    "https://www.engined.co.uk/land-rover-engines/discovery-1-2":
        "https://www.engined.co.uk/land-rover-engines/discovery",
    "https://www.engined.co.uk/land-rover-engines/discovery-3":
        "https://www.engined.co.uk/land-rover-engines/discovery",
    "https://www.engined.co.uk/land-rover-engines/discovery-4":
        "https://www.engined.co.uk/land-rover-engines/discovery",
    "https://www.engined.co.uk/land-rover-engines/discovery-5":
        "https://www.engined.co.uk/land-rover-engines/discovery",
    "https://www.engined.co.uk/land-rover-engines/range-rover-classic-p38":
        "https://www.engined.co.uk/land-rover-engines/range-rover",
    "https://www.engined.co.uk/land-rover-engines/range-rover-l322":
        "https://www.engined.co.uk/land-rover-engines/range-rover",
    "https://www.engined.co.uk/land-rover-engines/range-rover-l405":
        "https://www.engined.co.uk/land-rover-engines/range-rover",
    "https://www.engined.co.uk/land-rover-engines/range-rover-l460":
        "https://www.engined.co.uk/land-rover-engines/range-rover",
    "https://www.engined.co.uk/mercedes-benz-engines/sls-amg-gt":
        "https://www.engined.co.uk/mercedes-benz-engines/amg-gt",
}
REPORT_VERSION = 1


class InputError(ValueError):
    pass


class PlanError(ValueError):
    pass


def timestamp() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


def json_text(value: Any, *, pretty: bool = False) -> str:
    return json.dumps(
        value,
        ensure_ascii=False,
        indent=2 if pretty else None,
        separators=None if pretty else (",", ":"),
    )


def markdown_headings(text: str) -> list[tuple[str, int, int]]:
    """Find level-two headings outside fenced code blocks, retaining source offsets."""
    found: list[tuple[str, int, int]] = []
    offset = 0
    fence_char: str | None = None
    fence_len = 0
    for line in text.splitlines(keepends=True):
        plain = line.rstrip("\r\n")
        fence = re.match(r"^[ \t]*(`{3,}|~{3,})", plain)
        if fence:
            marker = fence.group(1)
            if fence_char is None:
                fence_char, fence_len = marker[0], len(marker)
            elif marker[0] == fence_char and len(marker) >= fence_len:
                fence_char, fence_len = None, 0
        elif fence_char is None:
            heading = re.match(r"^##[ \t]+(.+?)[ \t]*$", plain)
            if heading:
                found.append((heading.group(1), offset, offset + len(line)))
        offset += len(line)
    return found


def parse_schema_section(body: str) -> tuple[str, dict[str, Any]]:
    lines = body.strip().splitlines()
    fences = [i for i, line in enumerate(lines) if re.match(r"^[ \t]*```", line)]
    if len(fences) != 2:
        raise InputError("Schema section must contain exactly one fenced JSON code block.")
    start, end = fences
    if start != 0 or end != len(lines) - 1:
        raise InputError("Schema section may contain only whitespace outside its JSON code block.")
    if lines[start].strip().lower() != "```json" or lines[end].strip() != "```":
        raise InputError("Schema code block must use an opening ```json fence and one closing fence.")
    raw = "\n".join(lines[start + 1 : end]).strip()
    if not raw:
        raise InputError("Schema JSON code block is empty.")
    try:
        parsed = json.loads(raw)
    except json.JSONDecodeError as exc:
        raise InputError(f"Schema is not valid JSON (line {exc.lineno}, column {exc.colno}): {exc.msg}") from exc
    if not isinstance(parsed, dict):
        raise InputError("Schema JSON must be an object containing the approved JSON-LD graph.")
    return raw, parsed


def validate_plain_text(name: str, value: str) -> None:
    if "```" in value or "~~~" in value:
        raise InputError(f"'{name}' must contain plain text, not a fenced code block.")
    if re.search(
        r"\[[^\]]+\]\([^)]+\)|<\/?[A-Za-z][^>]*>|^\s*(?:#{1,6}\s|[-*+]\s|\d+[.)]\s|>)",
        value,
        re.M,
    ):
        raise InputError(f"'{name}' must contain plain text without Markdown links, HTML, or block formatting.")


def bullet_plain_text(bullet: str) -> str:
    """Convert the supported bold bullet label to plain text for schema matching."""
    match = re.match(r"^\*\*(.+?):\*\*\s*(.*)$", bullet) or re.match(r"^\*\*(.+?)\*\*:\s*(.*)$", bullet)
    if match:
        return f"{match.group(1)}: {match.group(2)}".rstrip()
    if re.search(r"[`*_~]", bullet):
        raise InputError("Description bullets may use bold only for a leading label; other Markdown formatting is unsupported.")
    return bullet


def parse_hero_description(
    body: str, *, max_lead_length: int | None = MAX_HERO_DESCRIPTION_LENGTH
) -> dict[str, Any]:
    """Parse a lead paragraph, an optional Markdown bullet list, and an optional closing paragraph."""
    intro_lines: list[str] = []
    bullets: list[str] = []
    closing_lines: list[str] = []
    state = "intro"

    for raw_line in body.splitlines():
        if not raw_line.strip():
            continue
        bullet_match = re.match(r"^[ \t]*[-*+][ \t]+(.+?)[ \t]*$", raw_line)
        if bullet_match:
            if state == "closing":
                raise InputError("Description bullets must be one contiguous list before any closing paragraph.")
            state = "bullets"
            bullets.append(bullet_match.group(1).strip())
            continue

        content = raw_line.strip()
        if state == "intro":
            intro_lines.append(content)
        elif state == "bullets" and raw_line[:1].isspace() and bullets:
            # Support a wrapped bullet detail only when the continuation is indented.
            bullets[-1] = f"{bullets[-1]} {content}"
        else:
            state = "closing"
            closing_lines.append(content)

    intro = " ".join(intro_lines).strip()
    closing = " ".join(closing_lines).strip()
    if not intro:
        raise InputError("'Description under H1' must start with a non-empty plain-text description.")
    validate_plain_text("Description under H1", intro)
    if closing:
        validate_plain_text("Description under H1 closing text", closing)
    if max_lead_length is not None and len(intro) > max_lead_length:
        raise InputError(
            f"Description under H1 lead text is {len(intro)} characters; maximum is {max_lead_length}."
        )

    normalized_bullets: list[str] = []
    for index, bullet in enumerate(bullets, start=1):
        if not bullet:
            raise InputError(f"Description bullet {index} is empty.")
        if re.search(r"\[[^\]]+\]\([^)]+\)|<\/?[A-Za-z][^>]*>|```|~~~", bullet):
            raise InputError(f"Description bullet {index} contains unsupported Markdown link, HTML, or code formatting.")
        normalized_bullets.append(bullet_plain_text(bullet))

    schema_parts = [intro, *normalized_bullets]
    if closing:
        schema_parts.append(closing)
    return {
        "hero_description": intro,
        "hero_bullets": bullets,
        "hero_description_after_bullets": closing,
        "schema_hero_description": " - ".join(schema_parts),
    }


def parse_markdown(path: Path) -> dict[str, Any]:
    try:
        text = path.read_text(encoding="utf-8")
    except UnicodeDecodeError as exc:
        raise InputError(f"File is not valid UTF-8: {exc}") from exc
    except OSError as exc:
        raise InputError(f"Cannot read input file: {exc}") from exc

    headings = markdown_headings(text)
    names = [item[0] for item in headings]
    if names != SECTION_NAMES:
        counts = Counter(names)
        duplicates = [name for name in SECTION_NAMES if counts[name] > 1]
        missing = [name for name in SECTION_NAMES if counts[name] == 0]
        details = []
        if missing:
            details.append("missing: " + ", ".join(missing))
        if duplicates:
            details.append("duplicated: " + ", ".join(duplicates))
        if names and not missing and not duplicates:
            details.append("section headings are out of the required order")
        if not details:
            details.append("expected exactly five section headings in the required order")
        raise InputError("Invalid Markdown sections: " + "; ".join(details) + ".")
    if text[: headings[0][1]].strip():
        raise InputError("Content before the first required section is not allowed.")

    values: dict[str, str] = {}
    for i, (name, _start, body_start) in enumerate(headings):
        next_start = headings[i + 1][1] if i + 1 < len(headings) else len(text)
        values[name] = text[body_start:next_start].strip()

    for name in TEXT_FIELD_NAMES:
        if not values[name]:
            raise InputError(f"Required text field '{name}' is empty.")
        validate_plain_text(name, values[name])

    schema_raw, schema = parse_schema_section(values["Schema"])
    schema_page, _ = canonical_page_entity(schema)
    route_parts = urlsplit(schema_page["url"]).path.strip("/").split("/")
    is_engine_hub = len(route_parts) == 2 and route_parts[0] == "engines"
    hero_content = parse_hero_description(
        values["Description under H1"],
        max_lead_length=None if is_engine_hub else MAX_HERO_DESCRIPTION_LENGTH,
    )

    for name, limit in MAX_LENGTHS.items():
        if len(values[name]) > limit:
            raise InputError(f"'{name}' is {len(values[name])} characters; maximum is {limit}.")

    return {
        "h1": values["H1"],
        **hero_content,
        "meta_title": values["Meta title"],
        "meta_description": values["Meta description"],
        "schema_json": schema_raw,
        "schema": schema,
        "hero_description_limit_exempt": (
            is_engine_hub and len(hero_content["hero_description"]) > MAX_HERO_DESCRIPTION_LENGTH
        ),
    }


def type_names(value: Any) -> set[str]:
    if isinstance(value, str):
        return {value}
    if isinstance(value, list):
        return {entry for entry in value if isinstance(entry, str)}
    return set()


def get_graph(schema: dict[str, Any]) -> list[dict[str, Any]]:
    graph = schema.get("@graph")
    if isinstance(graph, list) and all(isinstance(item, dict) for item in graph):
        return graph
    if isinstance(graph, dict):
        return [graph]
    if graph is None:
        return [schema]
    raise InputError("JSON-LD @graph must be an object or an array of objects.")


def canonical_page_entity(schema: dict[str, Any]) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    graph = get_graph(schema)
    page_nodes = [node for node in graph if "CollectionPage" in type_names(node.get("@type"))]
    if not page_nodes:
        page_nodes = [node for node in graph if "WebPage" in type_names(node.get("@type"))]
    if len(page_nodes) != 1:
        raise InputError(
            "JSON-LD must contain exactly one primary CollectionPage, or one WebPage if no CollectionPage exists."
        )
    page = page_nodes[0]
    page_url = page.get("url")
    if not isinstance(page_url, str) or not page_url:
        raise InputError("Primary CollectionPage/WebPage must have a canonical 'url' property.")
    parsed = urlsplit(page_url)
    if (
        parsed.scheme != "https"
        or parsed.hostname != "www.engined.co.uk"
        or parsed.username
        or parsed.password
        or parsed.query
        or parsed.fragment
    ):
        raise InputError(
            "Canonical page URL must be an https://www.engined.co.uk URL without credentials, query, or fragment."
        )
    return page, graph


def values_named(node: Any, key: str) -> list[Any]:
    """Collect values under a key through nested objects/lists without changing them."""
    found: list[Any] = []
    if isinstance(node, dict):
        for current_key, value in node.items():
            if current_key == key:
                found.append(value)
            found.extend(values_named(value, key))
    elif isinstance(node, list):
        for value in node:
            found.extend(values_named(value, key))
    return found


def validate_schema_texts(
    data: dict[str, Any], page: dict[str, Any], graph: list[dict[str, Any]]
) -> None:
    if page.get("name") != data["meta_title"]:
        raise InputError("Schema page name does not exactly match the Meta title.")
    if page.get("headline") != data["h1"]:
        raise InputError("Schema headline does not exactly match the H1.")
    if page.get("description") != data["meta_description"]:
        raise InputError("Schema description does not exactly match the Meta description.")
    about_descriptions = values_named(page.get("about"), "description")
    about_descriptions = [value for value in about_descriptions if isinstance(value, str)]
    expected_description = data.get("schema_hero_description", data["hero_description"])

    def normalize_hero_description(value: str) -> str:
        # Markdown bullets are joined with " - " for comparison. Some approved
        # schemas use sentence spacing instead of a final list separator; ignore
        # only this presentation delimiter while still comparing every word.
        value = re.sub(r"\s+-\s+", " ", value)
        return re.sub(r"\s+", " ", value).strip()

    normalized_expected = normalize_hero_description(expected_description)
    if any(normalize_hero_description(value) != normalized_expected for value in about_descriptions):
        raise InputError("A schema description under the primary page's 'about' property does not match Description under H1.")


def dedupe_graph_entities(schema: dict[str, Any]) -> dict[str, Any]:
    """Remove identical duplicate @id entities and reject conflicting duplicate IDs."""
    result = copy.deepcopy(schema)
    graph = get_graph(result)
    seen: dict[str, dict[str, Any]] = {}
    kept: list[dict[str, Any]] = []
    for entity in graph:
        entity_id = entity.get("@id")
        if isinstance(entity_id, str) and entity_id:
            if entity_id in seen:
                if seen[entity_id] != entity:
                    raise InputError(f"JSON-LD contains conflicting entities with the same @id: {entity_id}")
                continue
            seen[entity_id] = entity
        kept.append(entity)
    if "@graph" in result:
        result["@graph"] = kept if isinstance(result["@graph"], list) else kept[0]
    return result


def referenced_ids(value: Any) -> set[str]:
    if isinstance(value, dict):
        return {value["@id"]} if isinstance(value.get("@id"), str) else set()
    if isinstance(value, list):
        return set().union(*(referenced_ids(item) for item in value)) if value else set()
    return set()


def related_item_lists(page: dict[str, Any], graph: list[dict[str, Any]]) -> list[dict[str, Any]]:
    refs = referenced_ids(page.get("mainEntity"))
    page_id = page.get("@id")
    result = []
    for entity in graph:
        if "ItemList" not in type_names(entity.get("@type")):
            continue
        linked_by_id = isinstance(entity.get("@id"), str) and entity["@id"] in refs
        linked_by_part = page_id in referenced_ids(entity.get("isPartOf")) if isinstance(page_id, str) else False
        same_url = entity.get("url") == page.get("url")
        if linked_by_id or linked_by_part or same_url:
            result.append(entity)
    return result


def extract_faqs(graph: list[dict[str, Any]]) -> dict[str, Any] | None:
    faq_pages = [node for node in graph if "FAQPage" in type_names(node.get("@type"))]
    if not faq_pages:
        return None
    if len(faq_pages) != 1:
        raise InputError("JSON-LD must contain no more than one FAQPage entity for this page.")
    questions = faq_pages[0].get("mainEntity")
    if not isinstance(questions, list) or not questions:
        raise InputError("FAQPage must contain a non-empty mainEntity array of questions.")
    faqs = []
    for index, question in enumerate(questions, start=1):
        if not isinstance(question, dict) or "Question" not in type_names(question.get("@type")):
            raise InputError(f"FAQPage mainEntity entry {index} is not a Question object.")
        name = question.get("name")
        answer = question.get("acceptedAnswer")
        answer_text = answer.get("text") if isinstance(answer, dict) else None
        if not isinstance(name, str) or not name.strip() or not isinstance(answer_text, str) or not answer_text.strip():
            raise InputError(f"FAQPage question {index} must have a non-empty name and acceptedAnswer.text.")
        faqs.append({"q": name, "a": answer_text})
    faq_title = faq_pages[0].get("name")
    return {"title": faq_title if isinstance(faq_title, str) else "", "items": faqs}


def relationship_component(page_url: str, list_name: str, item_url: str | None) -> str:
    """Map a related ItemList to the visible collection on its existing page."""
    path = urlsplit(page_url).path.strip("/").split("/")
    label = list_name.casefold()
    target_path = urlsplit(item_url).path.strip("/").split("/") if item_url else []
    if len(path) == 1:
        if "model" in label or (target_path and target_path[0] == path[0] and len(target_path) > 1):
            return "shopByModel"
        return "engineFamilies"
    if len(path) == 2 and path[0] == "engines":
        if any(term in label for term in ("compatibility", "fitment", "vehicle model")):
            return "compatibility"
        if any(term in label for term in ("application", "unit", "listing")):
            return "applications"
        if target_path[:2] == path and len(target_path) > 2:
            return "applications"
        return "compatibility"
    if len(path) == 2:
        return "engineTable"
    return "unknown"


def extract_compatibility(page: dict[str, Any], graph: list[dict[str, Any]]) -> list[dict[str, Any]] | None:
    item_lists = related_item_lists(page, graph)
    if not item_lists:
        return None
    output: list[dict[str, Any]] = []
    for list_index, item_list in enumerate(item_lists, start=1):
        entries = item_list.get("itemListElement")
        if not isinstance(entries, list):
            raise InputError(f"Relevant ItemList {list_index} has no itemListElement array.")
        declared_count = item_list.get("numberOfItems")
        if declared_count is not None and declared_count != len(entries):
            raise InputError(
                f"Relevant ItemList {list_index} declares {declared_count} items but contains {len(entries)} entries."
            )
        list_name = item_list.get("name") if isinstance(item_list.get("name"), str) else ""
        for entry_index, entry in enumerate(entries, start=1):
            item = entry.get("item") if isinstance(entry, dict) and "item" in entry else entry
            if not isinstance(item, dict):
                raise InputError(f"Relevant ItemList {list_index}, entry {entry_index} is not a named item.")
            name = item.get("name")
            if not isinstance(name, str) or not name.strip():
                raise InputError(f"Relevant ItemList {list_index}, entry {entry_index} has no name.")
            url = item.get("url")
            if url is not None:
                if not isinstance(url, str) or not url.startswith("https://"):
                    raise InputError(f"ItemList destination for '{name}' must be an absolute HTTPS URL when supplied.")
                parsed = urlsplit(url)
                if parsed.hostname not in {"www.engined.co.uk", "engined.co.uk"}:
                    raise InputError(f"ItemList destination for '{name}' is outside the Engined site.")
            position = entry.get("position") if isinstance(entry, dict) else None
            code_match = re.search(r"\b([A-Za-z]{1,4}\d{1,4}[A-Za-z0-9]*)\s+Engine\b", name, re.I)
            output.append({
                "list_name": list_name,
                "position": position,
                "name": name,
                "engine_code": code_match.group(1).upper() if code_match else None,
                "component": relationship_component(page["url"], list_name, url),
                # An omitted JSON-LD URL stays omitted; no path is inferred from the name or @id.
                "url": url,
            })
    if not output:
        raise InputError("Relevant ItemList entities contain no renderable entries.")
    return output


def render_json_ld(schema: dict[str, Any]) -> str:
    # Prevent a schema string from terminating the script element while preserving JSON semantics.
    payload = json_text(schema).replace("<", "\\u003c").replace(">", "\\u003e").replace("&", "\\u0026")
    return f'<script type="application/ld+json">{payload}</script>'


def normalize_site_origin(value: str) -> str:
    parsed = urlsplit(value)
    if parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.password:
        raise PlanError("Site origin must be an absolute HTTPS origin without credentials.")
    host = parsed.hostname.lower()
    if host == "engined.co.uk":
        host = "www.engined.co.uk"
    netloc = host + (f":{parsed.port}" if parsed.port else "")
    return f"{parsed.scheme}://{netloc}"


def code_key(value: Any) -> str:
    return re.sub(r"[^a-z0-9]", "", str(value or "").lower())


class LocalSiteData:
    """Read and update existing brand, model, and engine-page JSON records."""

    def __init__(self, site_root: Path, site_origin: str):
        self.root = site_root.resolve()
        self.origin = normalize_site_origin(site_origin)
        data_dir = self.root / "src" / "data"
        self.paths = {
            "brand": data_dir / "brandPage.json",
            "model": data_dir / "modelPage.json",
            "hub": data_dir / "hubPage.json",
        }
        self.relative_paths = {
            kind: path.relative_to(self.root).as_posix() for kind, path in self.paths.items()
        }
        self.data = {kind: self._read_object(path) for kind, path in self.paths.items()}

    @staticmethod
    def _read_object(path: Path) -> dict[str, Any]:
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, UnicodeDecodeError, json.JSONDecodeError) as exc:
            raise PlanError(f"Cannot read site data file '{path}': {exc}") from exc
        if not isinstance(data, dict):
            raise PlanError(f"Site data file must contain a JSON object: {path}")
        return data

    def _rows_for(self, record: dict[str, Any]) -> list[dict[str, Any]]:
        table = record.get("engineTable") or {}
        rows = table.get("rows") if isinstance(table, dict) else None
        return rows if isinstance(rows, list) else []

    @staticmethod
    def _faq_values(record: dict[str, Any]) -> dict[str, Any]:
        faqs_record = record.get("faqs") or {}
        faq_items = faqs_record.get("items") if isinstance(faqs_record, dict) else []
        return {
            "title": faqs_record.get("title", "") if isinstance(faqs_record, dict) else "",
            "items": [
                {"q": item.get("q", ""), "a": item.get("a", "")}
                for item in faq_items or [] if isinstance(item, dict)
            ],
        }

    @staticmethod
    def _schema_object(value: Any, page_url: str) -> dict[str, Any] | None:
        if isinstance(value, str):
            try:
                value = json.loads(value)
            except json.JSONDecodeError as exc:
                raise PlanError(f"Stored JSON-LD for {page_url} is invalid JSON: {exc}") from exc
        if value is None:
            return None
        if not isinstance(value, dict):
            raise PlanError(f"Stored JSON-LD for {page_url} must be a JSON object or serialized JSON object.")
        return value

    def _page_record(self, kind: str, slug: str, record: dict[str, Any]) -> dict[str, Any]:
        seo = record.get("seo") or {}
        hero = record.get("hero") or {}
        page_url = ""
        current_relationships: list[dict[str, Any]] = []
        capabilities = {
            "faqs": isinstance((record.get("faqs") or {}).get("items"), list),
            "hero_bullets": kind in {"model", "hub"},
        }
        catalogue_records: list[dict[str, Any]] = []

        if kind == "model":
            brand_slug = record.get("brandSlug")
            record_slug = record.get("slug") or slug
            if not isinstance(brand_slug, str) or not isinstance(record_slug, str):
                raise PlanError(f"Model page record '{slug}' is missing its route slugs.")
            page_url = f"{self.origin}/{brand_slug}/{record_slug}"
            heading = hero.get("heading")
            if not isinstance(heading, str):
                heading = " ".join(str(hero.get(key) or "").strip() for key in ("model", "titleSuffix", "highlight")).strip()
            table = record.get("engineTable") or {}
            engine_table = record.get("engineTable")
            # An empty rows array is still a mapped, renderable catalogue
            # component. Approved relationships may populate it from existing
            # engine-family records during apply.
            capabilities["compatibility"] = (
                isinstance(engine_table, dict) and isinstance(engine_table.get("rows"), list)
            )
            for index, row in enumerate(self._rows_for(record), start=1):
                if not isinstance(row, dict):
                    continue
                code = str(row.get("code") or row.get("variant") or "").strip().upper()
                href = row.get("href")
                link_url = f"{self.origin}{href}" if isinstance(href, str) and href.startswith("/engines/") and not row.get("suppressEngineLink") else None
                current_relationships.append({
                    "component": "engineTable", "list_name": table.get("title", "") if isinstance(table, dict) else "",
                    "position": index, "name": f"{hero.get('brand', '')} {code} Engine".strip(),
                    "engine_code": code, "url": link_url,
                    "aliases": [code_key(f"{hero.get('brand', '')} {code} Engine"), code_key(code)],
                })
            catalogue_records = self._model_catalogue_records(slug, record)
        elif kind == "brand":
            page_slug = record.get("slug") or slug
            if not isinstance(page_slug, str):
                raise PlanError(f"Brand page record '{slug}' is missing its route slug.")
            page_url = f"{self.origin}/{page_slug}"
            heading = hero.get("heading")
            if not isinstance(heading, str):
                heading = " ".join(str(hero.get(key) or "").strip() for key in ("name", "title")).strip()
            families = ((record.get("engineFamilies") or {}).get("families") or [])
            models = ((record.get("shopByModel") or {}).get("models") or [])
            capabilities["compatibility"] = bool(families or models)
            brand_name = str(hero.get("brand") or hero.get("name") or "").strip()
            for index, family in enumerate(families, start=1):
                if not isinstance(family, dict):
                    continue
                code = str(family.get("code") or "").strip().upper()
                href = family.get("href")
                link_url = f"{self.origin}{href}" if isinstance(href, str) and href.startswith("/engines/") else None
                current_relationships.append({
                    "component": "engineFamilies", "list_name": (record.get("engineFamilies") or {}).get("title", ""),
                    "position": index, "name": f"{brand_name} {code} Engine".strip(), "engine_code": code, "url": link_url,
                    "aliases": [code_key(f"{brand_name} {code} Engine"), code_key(code)],
                })
                catalogue_records.append({
                    "component": "engineFamilies", "name": f"{brand_name} {code} Engine".strip(),
                    "engine_code": code, "url": link_url,
                    "aliases": [code_key(f"{brand_name} {code} Engine"), code_key(code)], "approved_for_page_update": True,
                })
            for index, model in enumerate(models, start=1):
                if not isinstance(model, dict):
                    continue
                href = model.get("href")
                link_url = f"{self.origin}{href}" if isinstance(href, str) and href.startswith("/") else None
                model_name = str(model.get("name") or "").strip()
                current_relationships.append({
                    "component": "shopByModel", "list_name": (record.get("shopByModel") or {}).get("title", ""),
                    "position": index, "name": f"{brand_name} {model_name}".strip(), "engine_code": None, "url": link_url,
                    "aliases": [code_key(model_name), code_key(f"{brand_name} {model_name}")],
                })
                catalogue_records.append({
                    "component": "shopByModel", "name": f"{brand_name} {model_name}".strip(),
                    "engine_code": None, "url": link_url,
                    "aliases": [code_key(model_name), code_key(f"{brand_name} {model_name}")], "approved_for_page_update": True,
                })
        else:
            engine_slug = record.get("engineSlug") or slug
            if not isinstance(engine_slug, str):
                raise PlanError(f"Engine page record '{slug}' is missing its route slug.")
            page_url = f"{self.origin}/engines/{engine_slug}"
            heading = hero.get("heading")
            if not isinstance(heading, str):
                heading = "".join(str(hero.get(key) or "") for key in ("titleLead", "titleHighlight", "titleTail")).strip()
            applications = (record.get("applications") or {}).get("units") or []
            compatibility = (record.get("compatibility") or {}).get("rows") or []
            capabilities["compatibility"] = bool(applications or compatibility)
            for component, items in (("applications", applications), ("compatibility", compatibility)):
                for index, item in enumerate(items, start=1):
                    if not isinstance(item, dict):
                        continue
                    href = item.get("href")
                    link_url = f"{self.origin}{href}" if isinstance(href, str) and href.startswith("/engines/") else None
                    if component == "applications":
                        name = str(item.get("title") or "").strip()
                    else:
                        name = " ".join(str(item.get(key) or "").strip() for key in ("model", "chassis", "variants")).strip()
                    current_relationships.append({
                        "component": component,
                        "list_name": (record.get(component) or {}).get("title", "") if isinstance(record.get(component), dict) else "",
                        "position": index, "name": name, "engine_code": None, "url": link_url,
                        "aliases": [code_key(name), code_key(item.get("title") or ""), code_key(item.get("model") or ""), code_key(item.get("chassis") or "")],
                    })
                    catalogue_records.append({
                        "component": component, "name": name, "engine_code": None, "url": link_url,
                        "aliases": [code_key(name), code_key(item.get("title") or ""), code_key(item.get("model") or ""), code_key(item.get("chassis") or "")],
                        "approved_for_page_update": True,
                    })

        schema = self._schema_object(record.get("schema"), page_url)
        comparable_relationships = [
            {key: value for key, value in item.items() if key != "aliases"}
            for item in current_relationships
        ]
        if isinstance(schema, dict):
            try:
                schema_page, schema_graph = canonical_page_entity(schema)
                schema_relationships = extract_compatibility(schema_page, schema_graph)
                if schema_relationships is not None:
                    comparable_relationships = schema_relationships
            except InputError:
                pass
        fields = {
            "h1": heading,
            "hero_description": hero.get("description", ""),
            "meta_title": seo.get("title", ""),
            "meta_description": seo.get("description", ""),
            "schema_html": render_json_ld(schema) if schema is not None else "",
            "faqs": self._faq_values(record),
            "compatibility": comparable_relationships,
        }
        if kind in {"model", "hub"}:
            fields["hero_bullets"] = copy.deepcopy(hero.get("bullets") or [])
            if kind == "model":
                fields["hero_description_after_bullets"] = hero.get("longDescription", "")
            else:
                fields["hero_description_after_bullets"] = hero.get("descriptionAfterBullets", "")

        return {
            "url": page_url, "record_key": slug, "storage_file": self.relative_paths[kind], "page_kind": kind,
            "fields": fields,
            "global_schema_json": {"@context": "https://schema.org", "@graph": []},
            "capabilities": capabilities,
            "catalogue_records": catalogue_records if kind != "model" else self._model_catalogue_records(slug, record),
        }

    def _model_catalogue_records(self, slug: str, record: dict[str, Any]) -> list[dict[str, Any]]:
        brand = str((record.get("hero") or {}).get("brand") or "")
        result: list[dict[str, Any]] = []
        known_codes: set[str] = set()
        for hub_slug, hub in self.data["hub"].items():
            if not isinstance(hub, dict):
                continue
            engine_code = str(hub_slug).upper()
            known_codes.add(code_key(engine_code))
            result.append({
                "id": f"hub:{hub_slug}",
                "component": "engineTable",
                "name": engine_code,
                "engine_code": engine_code,
                "url": f"{self.origin}/engines/{hub_slug}",
                "aliases": [code_key(f"{brand} {engine_code} Engine"), code_key(engine_code)],
                "approved_for_page_update": True,
            })
        for row in self._rows_for(record):
            if not isinstance(row, dict):
                continue
            engine_code = str(row.get("code") or row.get("variant") or "").strip().upper()
            key = code_key(engine_code)
            if not key or key in known_codes:
                continue
            known_codes.add(key)
            result.append({
                "id": f"model:{slug}:{key}",
                "component": "engineTable",
                "name": engine_code,
                "engine_code": engine_code,
                "url": None,
                "aliases": [code_key(f"{brand} {engine_code} Engine"), code_key(engine_code)],
                "approved_for_page_update": True,
            })
        return result

    def list_pages(self) -> list[dict[str, Any]]:
        pages = []
        for kind, records in self.data.items():
            for slug, record in records.items():
                if not isinstance(record, dict):
                    continue
                pages.append(self._page_record(kind, slug, record))
        return pages

    def get_record(self, page: dict[str, Any]) -> dict[str, Any]:
        key = page.get("record_key")
        kind = page.get("page_kind")
        expected_file = self.relative_paths.get(kind)
        record = self.data.get(kind, {}).get(key)
        if not isinstance(record, dict) or page.get("storage_file") != expected_file:
            raise PlanError(f"Local page record is no longer available for {page.get('url')}.")
        return record

    def _write_data(self, kind: str) -> None:
        path = self.paths[kind]
        temp_path = path.with_suffix(path.suffix + ".tmp")
        temp_path.write_text(json_text(self.data[kind], pretty=True) + "\n", encoding="utf-8")
        temp_path.replace(path)

    @staticmethod
    def _schema_from_html(value: str) -> dict[str, Any]:
        match = re.fullmatch(r'<script type="application/ld\+json">(.*?)</script>', value, flags=re.S)
        if not match:
            raise PlanError("Planned JSON-LD is not wrapped in the required application/ld+json script element.")
        try:
            schema = json.loads(match.group(1))
        except json.JSONDecodeError as exc:
            raise PlanError(f"Rendered page JSON-LD is invalid: {exc}") from exc
        if not isinstance(schema, dict):
            raise PlanError("Rendered page JSON-LD must be a JSON object.")
        return schema

    def _new_engine_row(self, item: dict[str, Any], record: dict[str, Any]) -> dict[str, Any]:
        code = str(item.get("engine_code") or "").upper()
        hub = self.data["hub"].get(code.lower())
        if not isinstance(hub, dict):
            raise PlanError(f"No existing model row or engine-family page record exists for '{item.get('name')}'.")
        quick_specs = {
            str(spec.get("label", "")).lower(): str(spec.get("value", ""))
            for spec in (hub.get("hero") or {}).get("quickSpecs", []) if isinstance(spec, dict)
        }
        existing_output = ""
        for model in self.data["model"].values():
            if not isinstance(model, dict):
                continue
            match = next((row for row in self._rows_for(model) if code_key(row.get("code")) == code_key(code)), None)
            if match:
                existing_output = str(match.get("output", ""))
                break
        url = item.get("url")
        return {
            "gen": "",
            "variant": code,
            "code": code,
            "page": item["name"] if url else "No page available",
            "href": urlsplit(url).path if url else "",
            "fuel": quick_specs.get("fuel", "").upper(),
            "years": quick_specs.get("production", ""),
            "output": existing_output,
            "suppressEngineLink": not bool(url),
        }

    def _write_compatibility(self, record: dict[str, Any], relationships: list[dict[str, Any]]) -> None:
        table = record.get("engineTable")
        if not isinstance(table, dict) or not isinstance(table.get("rows"), list):
            raise PlanError("Existing model page has no renderable engineTable rows.")
        existing_rows = {
            code_key(row.get("code") or row.get("variant")): row
            for row in table["rows"] if isinstance(row, dict)
        }
        rows = []
        for item in relationships:
            code = str(item.get("engine_code") or "").upper()
            if not code:
                raise PlanError(f"Cannot map the visible engine-family row for '{item.get('name')}' to an existing record.")
            row = copy.deepcopy(existing_rows.get(code_key(code)))
            if row is None:
                row = self._new_engine_row(item, record)
            row["variant"] = row.get("variant") or code
            row["code"] = code
            if item.get("url"):
                row["page"] = item["name"]
                row["href"] = urlsplit(item["url"]).path
                row["suppressEngineLink"] = False
            elif isinstance(row.get("href"), str) and row.get("href") and not row.get("suppressEngineLink"):
                # Keep an already stored destination; the input supplied no new
                # URL, so this preserves existing data without inventing one.
                row["page"] = row.get("page") or item["name"]
            else:
                row["page"] = "No page available"
                row["href"] = ""
                row["suppressEngineLink"] = True
            rows.append(row)
        list_names = [item.get("list_name") for item in relationships if item.get("list_name")]
        if list_names:
            table["title"] = list_names[0]
        view_all = table.get("viewAllText")
        if isinstance(view_all, str):
            table["viewAllText"] = re.sub(r"\d+", str(len(rows)), view_all, count=1)
        table["rows"] = rows

    @staticmethod
    def _relationship_matches(item: dict[str, Any], current: list[dict[str, Any]], component: str) -> list[dict[str, Any]]:
        candidates = [entry for entry in current if entry.get("component") == component]
        url = item.get("url")
        if url:
            matches = [entry for entry in candidates if entry.get("url") == url]
        elif item.get("engine_code"):
            matches = [entry for entry in candidates if code_key(entry.get("engine_code")) == code_key(item["engine_code"])]
            if not matches:
                needle = code_key(item.get("name"))
                matches = [entry for entry in candidates if needle and needle in entry.get("aliases", [])]
        else:
            needle = code_key(item.get("name"))
            matches = [entry for entry in candidates if needle and needle in entry.get("aliases", [])]
        if len(matches) > 1:
            needle = code_key(item.get("name"))
            exact = [entry for entry in matches if needle == code_key(entry.get("name")) or needle in entry.get("aliases", [])]
            if exact:
                matches = exact
        return matches

    def _write_brand_relationships(self, record: dict[str, Any], relationships: list[dict[str, Any]]) -> None:
        brand = str((record.get("hero") or {}).get("brand") or (record.get("hero") or {}).get("name") or "").strip()
        families_container = record.get("engineFamilies") or {}
        models_container = record.get("shopByModel") or {}
        families = families_container.get("families") if isinstance(families_container, dict) else None
        models = models_container.get("models") if isinstance(models_container, dict) else None
        if not isinstance(families, list) or not isinstance(models, list):
            raise PlanError("Existing brand page does not expose both engine-family and model collections.")
        current = self._page_record("brand", str(record.get("slug") or ""), record)["catalogue_records"]
        for component, container, key in (("engineFamilies", families_container, "families"), ("shopByModel", models_container, "models")):
            target_items = [item for item in relationships if item.get("component") == component]
            if not target_items:
                continue
            source_items = families if component == "engineFamilies" else models
            rows: list[dict[str, Any]] = []
            for item in target_items:
                matches = self._relationship_matches(item, current, component)
                if len(matches) != 1:
                    raise PlanError(f"Cannot map '{item.get('name')}' to one existing brand {component} record.")
                matched_url = matches[0].get("url")
                if component == "engineFamilies":
                    family_code = item.get("engine_code") or matches[0].get("engine_code") or item.get("name")
                    match = next((entry for entry in source_items if isinstance(entry, dict) and code_key(entry.get("code")) == code_key(family_code)), None)
                else:
                    match = next((entry for entry in source_items if isinstance(entry, dict) and entry.get("href") and f"{self.origin}{entry['href']}" == matched_url), None)
                    if match is None and not item.get("url"):
                        aliases = matches[0].get("aliases", [])
                        match = next((entry for entry in source_items if isinstance(entry, dict) and code_key(entry.get("name")) in aliases), None)
                if match is None:
                    raise PlanError(f"Matched brand relationship '{item.get('name')}' has no corresponding visible record.")
                row = copy.deepcopy(match)
                if component == "engineFamilies":
                    row["href"] = urlsplit(item["url"]).path if item.get("url") else ""
                    row.pop("suppressEngineLink", None)
                elif item.get("url"):
                    row["href"] = urlsplit(item["url"]).path
                rows.append(row)
            container[key] = rows

    def _write_hub_relationships(self, record: dict[str, Any], relationships: list[dict[str, Any]]) -> None:
        applications = record.get("applications") or {}
        compatibility = record.get("compatibility") or {}
        app_units = applications.get("units") if isinstance(applications, dict) else None
        compat_rows = compatibility.get("rows") if isinstance(compatibility, dict) else None
        if not isinstance(app_units, list) or not isinstance(compat_rows, list):
            raise PlanError("Existing engine page does not expose renderable application and compatibility collections.")
        current = self._page_record("hub", str(record.get("engineSlug") or ""), record)["catalogue_records"]
        for component, container, key in (("applications", applications, "units"), ("compatibility", compatibility, "rows")):
            target_items = [item for item in relationships if item.get("component") == component]
            if not target_items:
                continue
            source_items = app_units if component == "applications" else compat_rows
            rows: list[dict[str, Any]] = []
            for item in target_items:
                matches = self._relationship_matches(item, current, component)
                if len(matches) != 1:
                    raise PlanError(f"Cannot map '{item.get('name')}' to one existing engine-page {component} record.")
                matched_url = matches[0].get("url")
                if component == "applications":
                    match = next((entry for entry in source_items if isinstance(entry, dict) and entry.get("href") and f"{self.origin}{entry['href']}" == matched_url), None)
                else:
                    match = next((entry for entry in source_items if isinstance(entry, dict) and entry.get("href") and f"{self.origin}{entry['href']}" == matched_url and code_key(" ".join(str(entry.get(key) or "") for key in ("model", "chassis", "variants"))) == code_key(matches[0].get("name"))), None)
                if match is None:
                    raise PlanError(f"Matched engine-page relationship '{item.get('name')}' has no corresponding visible record.")
                row = copy.deepcopy(match)
                if item.get("url"):
                    row["href"] = urlsplit(item["url"]).path
                rows.append(row)
            container[key] = rows

    def _write_relationships(self, page: dict[str, Any], record: dict[str, Any], relationships: list[dict[str, Any]]) -> None:
        kind = page.get("page_kind")
        resolved_relationships = [copy.deepcopy(item) for item in relationships]
        current_records = page.get("catalogue_records") or []
        for item in resolved_relationships:
            matches = self._relationship_matches(item, current_records, item.get("component", ""))
            if len(matches) == 1 and matches[0].get("engine_code"):
                item["engine_code"] = matches[0]["engine_code"]
        if kind == "model":
            self._write_compatibility(record, resolved_relationships)
        elif kind == "brand":
            self._write_brand_relationships(record, resolved_relationships)
        elif kind == "hub":
            self._write_hub_relationships(record, resolved_relationships)
        else:
            raise PlanError(f"Unsupported page type for relationship update: {kind}")

    def update_page(self, page: dict[str, Any], values: dict[str, Any]) -> None:
        record = self.get_record(page)
        hero = record.setdefault("hero", {})
        seo = record.setdefault("seo", {})
        for field, value in values.items():
            if field == "h1":
                hero["heading"] = value
            elif field == "hero_description":
                hero["description"] = value
            elif field == "hero_bullets":
                hero["bullets"] = value
            elif field == "hero_description_after_bullets":
                if page["page_kind"] == "model":
                    hero["longDescription"] = value
                elif page["page_kind"] == "hub":
                    hero["descriptionAfterBullets"] = value
                else:
                    raise PlanError("This page type has no visible hero description after its bullet list.")
            elif field == "meta_title":
                seo["title"] = value
            elif field == "meta_description":
                seo["description"] = value
            elif field == "schema_html":
                schema = self._schema_from_html(value)
                # Keep large JSON-LD graphs out of the inferred TypeScript type
                # of the main page data JSON import. The rendered schema is identical.
                record["schema"] = json_text(schema)
            elif field == "faqs":
                faqs = record.setdefault("faqs", {})
                faqs["title"] = value.get("title") or faqs.get("title", "")
                faqs["items"] = [{"q": item["q"], "a": item["a"]} for item in value["items"]]
            elif field == "compatibility":
                self._write_relationships(page, record, value)
            else:
                raise PlanError(f"Unsupported local page field: {field}")
        self._write_data(page["page_kind"])

    def restore_record(self, page: dict[str, Any], previous_record: dict[str, Any]) -> None:
        key = page.get("record_key")
        kind = page.get("page_kind")
        if key not in self.data.get(kind, {}):
            raise PlanError(f"Cannot restore missing local page record '{key}'.")
        self.data[kind][key] = copy.deepcopy(previous_record)
        self._write_data(kind)


def match_page(page_url: str, pages: list[dict[str, Any]]) -> dict[str, Any] | None:
    matches = [page for page in pages if isinstance(page, dict) and page.get("url") == page_url]
    if len(matches) > 1:
        raise PlanError(f"Site data contains {len(matches)} records with the exact canonical URL {page_url}.")
    return matches[0] if matches else None


def global_schema_entities(page_record: dict[str, Any]) -> list[dict[str, Any]]:
    if "global_schema_json" not in page_record:
        raise PlanError(
            "Local page mapping must include global_schema_json (use an empty @graph when no global schema is rendered) "
            "so duplicate site-wide entities can be detected."
        )
    raw = page_record["global_schema_json"]
    if isinstance(raw, str):
        try:
            raw = json.loads(raw)
        except json.JSONDecodeError as exc:
            raise PlanError(f"Shared site schema for {page_record.get('url')} is invalid JSON: {exc}") from exc
    if not isinstance(raw, dict):
        raise PlanError("global_schema_json must be a JSON-LD object or serialized JSON object.")
    return get_graph(raw)


def remove_global_duplicates(schema: dict[str, Any], global_entities: list[dict[str, Any]]) -> dict[str, Any]:
    """Keep page JSON-LD complete while omitting entities already emitted globally."""
    result = copy.deepcopy(schema)
    graph = get_graph(result)
    global_by_id = {entity.get("@id"): entity for entity in global_entities if isinstance(entity.get("@id"), str)}
    kept: list[dict[str, Any]] = []
    for entity in graph:
        entity_id = entity.get("@id")
        global_entity = global_by_id.get(entity_id) if isinstance(entity_id, str) else None
        if global_entity is None:
            kept.append(entity)
            continue
        if global_entity != entity:
            types = type_names(entity.get("@type"))
            qualifier = "global" if types & SPECIAL_DEDUP_TYPES else "site-wide"
            raise InputError(f"Page schema @id {entity_id} conflicts with an existing {qualifier} schema entity.")
        # Its stable @id and full entity are still present in the site's global schema output.
    if "@graph" in result:
        result["@graph"] = kept if isinstance(result["@graph"], list) else (kept[0] if kept else [])
    return result


def catalogue_status(relationships: list[dict[str, Any]] | None, page_record: dict[str, Any]) -> tuple[str, str | None]:
    if relationships is None:
        return "not_applicable", None
    capabilities = page_record.get("capabilities") or {}
    if capabilities.get("compatibility") is not True:
        return "blocked", "The existing page data has no renderable compatibility catalogue."
    records = page_record.get("catalogue_records")
    if not isinstance(records, list):
        return "blocked", "Existing local engine-family records are unavailable for relationship verification."
    problems: list[str] = []
    for item in relationships:
        component = item.get("component")
        component_records = [record for record in records if isinstance(record, dict) and record.get("component") == component]
        if component == "unknown":
            problems.append(f"Cannot map ItemList '{item.get('list_name')}' to a visible page component")
            continue
        if not item.get("url") and not item.get("engine_code"):
            # A label may say "CZSE engine" while the existing local record is
            # simply named "CZSE". Accept only one exact, delimited code already
            # present in this page's approved catalogue records.
            named_codes: dict[str, str] = {}
            for record in component_records:
                code = str(record.get("engine_code") or "").strip()
                if code and re.search(r"(?<![A-Za-z0-9])" + re.escape(code) + r"(?![A-Za-z0-9])", item["name"], re.I):
                    named_codes.setdefault(code_key(code), code)
            if len(named_codes) == 1:
                item["engine_code"] = next(iter(named_codes.values()))
            elif len(named_codes) > 1:
                problems.append(
                    f"ItemList item '{item['name']}' contains multiple existing engine codes "
                    f"({', '.join(sorted(named_codes.values()))}); its relationship is ambiguous"
                )
                continue
        if item["url"]:
            candidates = [record for record in component_records if record.get("url") == item["url"]]
        elif item.get("engine_code"):
            candidates = [record for record in component_records if code_key(record.get("engine_code")) == code_key(item["engine_code"])]
            if not candidates:
                item_name = code_key(item["name"])
                candidates = [record for record in component_records if item_name == code_key(record.get("name")) or item_name in record.get("aliases", [])]
        else:
            item_name = code_key(item["name"])
            candidates = [record for record in component_records if item_name == code_key(record.get("name")) or item_name in record.get("aliases", [])]
        if len(candidates) > 1:
            item_name = code_key(item["name"])
            exact = [record for record in candidates if item_name == code_key(record.get("name")) or item_name in record.get("aliases", [])]
            if exact:
                candidates = exact
        approved = [record for record in candidates if record.get("approved_for_page_update") is True]
        if len(approved) != 1:
            problems.append(f"No unique existing local {component} record matches '{item['name']}' exactly")
    if problems:
        return "blocked", "Cannot render every ItemList relationship: " + "; ".join(problems) + "."
    return "ready", None


def proposed_fields(
    data: dict[str, Any], schema: dict[str, Any], faqs: Any, relationships: Any, page_kind: str
) -> dict[str, Any]:
    fields: dict[str, Any] = {
        "h1": data["h1"],
        "hero_description": data["hero_description"],
        "meta_title": data["meta_title"],
        "meta_description": data["meta_description"],
        "schema_html": render_json_ld(schema),
    }
    if faqs is not None:
        fields["faqs"] = faqs
    if relationships is not None:
        fields["compatibility"] = relationships
    if page_kind in {"model", "hub"}:
        fields["hero_bullets"] = data["hero_bullets"]
        fields["hero_description_after_bullets"] = data["hero_description_after_bullets"]
    return fields


def collect_inputs(inputs: list[Path]) -> list[Path]:
    found: list[Path] = []
    for path in inputs:
        if path.is_file():
            if path.suffix.lower() == ".md":
                found.append(path)
            else:
                raise PlanError(f"Input file must have a .md extension: {path}")
        elif path.is_dir():
            found.extend(sorted(p for p in path.rglob("*") if p.is_file() and p.suffix.lower() == ".md"))
        else:
            raise PlanError(f"Input path does not exist: {path}")
    # Keep a file supplied both directly and through a directory only once.
    return list(dict.fromkeys(p.resolve() for p in found))


def plan_files(
    files: list[Path], pages: list[dict[str, Any]], *, update_compatibility: bool = False
) -> list[dict[str, Any]]:
    rows: list[dict[str, Any]] = []
    parsed: list[tuple[int, dict[str, Any], dict[str, Any], dict[str, Any], list[dict[str, Any]]]] = []
    for path in files:
        row = {
            "input_filename": str(path),
            "target_page_url": None,
            "validation_result": "failed",
            "fields_changed": [],
            "previous_values": {},
            "new_values": {},
            "faq_update_status": "not_checked",
            "compatibility_update_status": "not_checked",
            "errors": [],
            "warnings": [],
            "final_update_status": "failed",
            "execution_timestamp": timestamp(),
        }
        rows.append(row)
        try:
            data = parse_markdown(path)
            if data["hero_description_limit_exempt"]:
                row["warnings"].append(
                    f"Engine-hub Description under H1 lead text is {len(data['hero_description'])} characters; "
                    f"accepted under the relaxed hub limit (standard limit: {MAX_HERO_DESCRIPTION_LENGTH})."
                )
            page_entity, graph = canonical_page_entity(data["schema"])
            row["target_page_url"] = page_entity["url"]
            validate_schema_texts(data, page_entity, graph)
            data["schema"] = dedupe_graph_entities(data["schema"])
            page_entity, graph = canonical_page_entity(data["schema"])
            faqs = extract_faqs(graph)
            relationships = extract_compatibility(page_entity, graph)
            parsed.append((len(rows) - 1, data, page_entity, {"faqs": faqs, "relationships": relationships}, pages))
        except (InputError, PlanError) as exc:
            row["errors"].append(str(exc))

    by_url: dict[str, list[int]] = defaultdict(list)
    for index, row in enumerate(rows):
        if row["target_page_url"]:
            by_url[row["target_page_url"]].append(index)
    duplicate_indices = {index for indices in by_url.values() if len(indices) > 1 for index in indices}
    parsed_by_index = {index: (data, page_entity, extras) for index, data, page_entity, extras, _ in parsed}

    for index, row in enumerate(rows):
        if row["errors"]:
            continue
        if index in duplicate_indices:
            row["validation_result"] = "failed"
            row["final_update_status"] = "skipped"
            row["errors"].append(
                "Duplicate target canonical URL occurs in this input batch; all files for this URL were skipped."
            )
            continue
        data, page_entity, extras = parsed_by_index[index]
        try:
            record = match_page(row["target_page_url"], pages)
        except PlanError as exc:
            row["validation_result"] = "skipped"
            row["final_update_status"] = "skipped"
            row["errors"].append(str(exc))
            continue
        if record is None:
            row["validation_result"] = "skipped"
            row["final_update_status"] = "skipped"
            alias = CONFIRMED_PAGE_URL_ALIASES.get(row["target_page_url"])
            if alias:
                row["errors"].append(
                    f"This confirmed alternate source URL refers to the existing page {alias}, but the "
                    "schema's canonical URL is different. Exact canonical matching is required, so the "
                    "updater will not rewrite it; use one consolidated approved file with the existing page URL."
                )
            else:
                row["errors"].append(
                    "No exact existing local page-data record matches this canonical URL; page creation is disabled."
                )
            continue
        if not isinstance(record.get("fields"), dict):
            row["validation_result"] = "failed"
            row["final_update_status"] = "failed"
            row["errors"].append("Matched local page-data record has no mapped 'fields' object.")
            continue
        if not isinstance(record.get("capabilities"), dict):
            row["validation_result"] = "failed"
            row["final_update_status"] = "failed"
            row["errors"].append("Matched local page-data record has no mapped 'capabilities' object.")
            continue

        faqs = extras["faqs"]
        relationships = extras["relationships"]
        if faqs is not None and not faqs.get("title"):
            faqs["title"] = (record["fields"].get("faqs") or {}).get("title", "")
        row["faq_update_status"] = "not_applicable" if faqs is None else "ready"
        row["compatibility_update_status"] = "not_applicable"
        errors: list[str] = []
        capabilities = record.get("capabilities") or {}
        required_fields = {"h1", "hero_description", "meta_title", "meta_description", "schema_html"}
        if record.get("page_kind") in {"model", "hub"}:
            required_fields.add("hero_bullets")
            required_fields.add("hero_description_after_bullets")
        elif data["hero_bullets"]:
            errors.append("The matched page does not expose a visible hero bullet list.")
        if data["hero_bullets"] and capabilities.get("hero_bullets") is not True:
            errors.append("The matched page does not expose a visible hero bullet list.")
        if faqs is not None:
            required_fields.add("faqs")
        if relationships is not None and update_compatibility:
            required_fields.add("compatibility")
        missing_fields = sorted(required_fields - set(record["fields"]))
        if missing_fields:
            errors.append("Local page-data record is missing mapped fields: " + ", ".join(missing_fields) + ".")
            if "faqs" in missing_fields:
                row["faq_update_status"] = "blocked"
            if "compatibility" in missing_fields:
                row["compatibility_update_status"] = "blocked"
        if faqs is not None and capabilities.get("faqs") is not True:
            row["faq_update_status"] = "blocked"
            errors.append("The existing page does not expose a visible FAQ component that can be replaced from FAQPage.")
        if relationships is not None and update_compatibility:
            status, error = catalogue_status(relationships, record)
            row["compatibility_update_status"] = status
            if error:
                errors.append(error)
        elif relationships is not None:
            row["compatibility_update_status"] = "not_requested"
            row["warnings"].append(
                "ItemList relationships were retained in the approved JSON-LD; visible engine catalogue data was not requested for this run."
            )

        try:
            final_schema = remove_global_duplicates(data["schema"], global_schema_entities(record))
        except (InputError, PlanError) as exc:
            errors.append(str(exc))
            final_schema = data["schema"]
        if errors:
            row["validation_result"] = "failed"
            row["final_update_status"] = "skipped"
            row["errors"].extend(errors)
            row["warnings"].append("Conflicting page-level schema was withheld because a visible FAQ or catalogue update could not be verified.")
            continue

        updates = proposed_fields(
            data,
            final_schema,
            faqs,
            relationships if update_compatibility else None,
            record.get("page_kind", ""),
        )
        previous = record["fields"]
        changed = {key: value for key, value in updates.items() if previous.get(key) != value}
        row["validation_result"] = "passed"
        row["new_values"] = updates
        row["fields_changed"] = sorted(changed)
        row["previous_values"] = {key: previous.get(key) for key in sorted(changed)}
        row["final_update_status"] = "unchanged" if not changed else "would_update"

    return rows


def plan_fingerprint(rows: list[dict[str, Any]]) -> str:
    material = []
    for row in rows:
        if row["validation_result"] == "passed":
            material.append({
                "input_filename": row["input_filename"],
                "url": row["target_page_url"],
                "fields_changed": row["fields_changed"],
                "previous_values": row["previous_values"],
                "new_values": row["new_values"],
            })
    encoded = json_text(material).encode("utf-8")
    return hashlib.sha256(encoded).hexdigest()


def summary_for(rows: list[dict[str, Any]]) -> dict[str, int]:
    return {
        "total_files_processed": len(rows),
        "pages_validated": sum(row["validation_result"] == "passed" for row in rows),
        "pages_updated": sum(row["final_update_status"] == "updated" for row in rows),
        "unchanged_pages": sum(row["final_update_status"] == "unchanged" for row in rows),
        "skipped_pages": sum(row["final_update_status"] == "skipped" for row in rows),
        "failed_pages": sum(row["final_update_status"] == "failed" for row in rows),
    }


def ensure_output_paths_are_safe(
    outputs: list[Path | None], protected: list[Path | None]
) -> None:
    output_paths = [path.resolve() for path in outputs if path is not None]
    if len(set(output_paths)) != len(output_paths):
        raise PlanError("JSON and CSV report paths must be different files.")
    protected_paths = {path.resolve() for path in protected if path is not None}
    collisions = [path for path in output_paths if path in protected_paths]
    if collisions:
        raise PlanError(
            "A report path would overwrite an input or protected site-data file: "
            + ", ".join(map(str, collisions))
        )


def write_backup(path: Path, site: LocalSiteData, rows: list[dict[str, Any]]) -> None:
    pages = []
    for row in rows:
        if row["validation_result"] != "passed" or not row["fields_changed"]:
            continue
        page = match_page(row["target_page_url"], site.list_pages())
        if page is None:
            raise PlanError(f"Cannot back up missing local page record {row['target_page_url']}.")
        pages.append({
            "url": row["target_page_url"],
            "record_key": page["record_key"],
            "data_file": page["storage_file"],
            "previous_values": row["previous_values"],
            "previous_record": copy.deepcopy(site.get_record(page)),
        })
    backup = {
        "format_version": 1,
        "created_at": timestamp(),
        "site_root": str(site.root),
        "data_files": site.relative_paths,
        "pages": pages,
    }
    path.parent.mkdir(parents=True, exist_ok=True)
    temp_path = path.with_suffix(path.suffix + ".tmp")
    temp_path.write_text(json_text(backup, pretty=True) + "\n", encoding="utf-8")
    temp_path.replace(path)


def write_reports(report: dict[str, Any], json_path: Path | None, csv_path: Path | None) -> None:
    if json_path:
        json_path.parent.mkdir(parents=True, exist_ok=True)
        json_path.write_text(json_text(report, pretty=True) + "\n", encoding="utf-8")
    if csv_path:
        csv_path.parent.mkdir(parents=True, exist_ok=True)
        fields = [
            "input_filename", "target_page_url", "validation_result", "fields_changed", "previous_values",
            "new_values", "faq_update_status", "compatibility_update_status", "errors", "warnings",
            "final_update_status", "execution_timestamp",
        ]
        with csv_path.open("w", encoding="utf-8-sig", newline="") as handle:
            writer = csv.DictWriter(handle, fieldnames=fields)
            writer.writeheader()
            for row in report["pages"]:
                writer.writerow({
                    **row,
                    "fields_changed": json_text(row["fields_changed"]),
                    "previous_values": json_text(row["previous_values"]),
                    "new_values": json_text(row["new_values"]),
                    "errors": json_text(row["errors"]),
                    "warnings": json_text(row["warnings"]),
                })


def print_console_report(report: dict[str, Any], json_path: Path | None, csv_path: Path | None) -> None:
    """Print a concise per-page result and a human-readable execution summary."""
    mode = str(report.get("execution_mode", "execution")).replace("_", " ").upper()
    pages = report.get("pages", [])
    summary = report.get("summary", {})
    status_labels = {
        "would_update": "WOULD UPDATE",
        "updated": "UPDATED",
        "unchanged": "UNCHANGED",
        "skipped": "SKIPPED",
        "failed": "FAILED",
        "restored": "RESTORED",
    }

    print(f"\nENGINED PAGE UPDATER - {mode}")
    print("-" * 72)
    for row in pages:
        input_name = row.get("input_filename")
        label = Path(input_name).name if isinstance(input_name, str) and input_name else "rollback record"
        status = str(row.get("final_update_status", "unknown"))
        status_label = status_labels.get(status, status.upper())
        if row.get("validation_result") == "failed" and status == "skipped":
            status_label = "VALIDATION FAILED - SKIPPED"
        print(f"[{status_label}] {label}")
        target_url = row.get("target_page_url")
        if target_url:
            print(f"  Page: {target_url}")
        validation = row.get("validation_result")
        if validation:
            print(f"  Validation: {validation}")
        changed = row.get("fields_changed") or []
        if changed:
            print("  Fields changed: " + ", ".join(changed))
        for label_key, key in (("FAQ update", "faq_update_status"), ("Catalogue update", "compatibility_update_status")):
            value = row.get(key)
            if value and value != "not_applicable":
                print(f"  {label_key}: {value}")
        for error in row.get("errors") or []:
            print(f"  ERROR: {error}")
        for warning in row.get("warnings") or []:
            print(f"  WARNING: {warning}")

    print("\nSUMMARY")
    print(f"  Files processed: {summary.get('total_files_processed', len(pages))}")
    print(f"  Pages validated: {summary.get('pages_validated', 0)}")
    if mode == "DRY RUN":
        proposed = sum(row.get("final_update_status") == "would_update" for row in pages)
        print(f"  Pages proposed for update: {proposed}")
    validation_failures = sum(row.get("validation_result") == "failed" for row in pages)
    print(f"  Pages with validation errors: {validation_failures}")
    print(f"  Pages updated/restored: {summary.get('pages_updated', 0)}")
    print(f"  Unchanged pages: {summary.get('unchanged_pages', 0)}")
    print(f"  Skipped pages: {summary.get('skipped_pages', 0)}")
    print(f"  Failed pages: {summary.get('failed_pages', 0)}")
    if report.get("backup_file"):
        print(f"  Backup: {report['backup_file']}")
    elif mode == "APPLY":
        print("  Backup: not created (no page data changed).")
    if json_path:
        print(f"  JSON report: {json_path}")
    if csv_path:
        print(f"  CSV report: {csv_path}")


def apply_updates(site: LocalSiteData, rows: list[dict[str, Any]], backup_dir: Path) -> Path | None:
    candidates = [row for row in rows if row["validation_result"] == "passed" and row["fields_changed"]]
    if not candidates:
        return None
    backup_path = backup_dir / f"engined-site-backup-{datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')}.json"
    write_backup(backup_path, site, rows)
    for row in candidates:
        try:
            page = match_page(row["target_page_url"], site.list_pages())
        except Exception as exc:
            row["final_update_status"] = "failed"
            row["errors"].append(f"Could not re-verify local page record before update: {exc}")
            continue
        if page is None:
            row["final_update_status"] = "failed"
            row["errors"].append("Local page record disappeared after preflight; no update was attempted.")
            continue
        previous_record = copy.deepcopy(site.get_record(page))
        try:
            changed_values = {key: row["new_values"][key] for key in row["fields_changed"]}
            site.update_page(page, changed_values)
            row["final_update_status"] = "updated"
        except Exception as exc:
            try:
                site.restore_record(page, previous_record)
                row["final_update_status"] = "failed"
                row["errors"].append(f"Update failed and the previous page record was restored: {exc}")
            except Exception as rollback_exc:
                row["final_update_status"] = "failed"
                row["errors"].append(f"Update failed: {exc}; automatic page-data restore also failed: {rollback_exc}")
    return backup_path


def rollback(backup_path: Path, site: LocalSiteData) -> list[dict[str, Any]]:
    try:
        backup = json.loads(backup_path.read_text(encoding="utf-8"))
    except (OSError, UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise PlanError(f"Cannot read rollback backup '{backup_path}': {exc}") from exc
    if not isinstance(backup, dict) or backup.get("format_version") != 1 or not isinstance(backup.get("pages"), list):
        raise PlanError("Unsupported or invalid backup format.")
    report_rows = []
    for entry in backup["pages"]:
        url = entry.get("url")
        try:
            page = match_page(url, site.list_pages())
            if page is None:
                raise PlanError("No exact local page-data record matches this backup URL; page creation is disabled.")
            if page.get("record_key") != entry.get("record_key") or page.get("storage_file") != entry.get("data_file"):
                raise PlanError("Backup record key or data file no longer matches the existing page.")
            site.restore_record(page, entry["previous_record"])
            report_rows.append({"target_page_url": url, "final_update_status": "restored", "errors": []})
        except Exception as exc:
            report_rows.append({"target_page_url": url, "final_update_status": "failed", "errors": [str(exc)]})
    return report_rows


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("inputs", nargs="*", type=Path, help="Markdown file(s) or directory/directories; defaults to ~/Desktop/md-files")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--dry-run", action="store_true", help="validate and report only (the default)")
    mode.add_argument("--apply", action="store_true", help="write validated changes to matching local page data")
    parser.add_argument("--source-dir", type=Path, default=Path.home() / "Desktop" / "md-files", help="default recursive Markdown input directory")
    parser.add_argument("--site-root", type=Path, default=Path(__file__).resolve().parents[1], help="Next.js project root containing src/data")
    parser.add_argument("--site-origin", default=os.environ.get("NEXT_PUBLIC_SITE_URL", "https://www.engined.co.uk"), help="canonical site origin used to match local routes")
    parser.add_argument(
        "--update-compatibility",
        action="store_true",
        help="also replace visible engine catalogue rows from schema ItemList entries; disabled by default for content-only page updates",
    )
    parser.add_argument("--report", type=Path, default=Path("engined-page-update-report.json"), help="JSON report path")
    parser.add_argument("--csv-report", type=Path, help="also write a CSV report")
    parser.add_argument("--backup-dir", type=Path, default=Path("engined-updater-backups"), help="backup directory used in apply mode")
    parser.add_argument("--approved-report", type=Path, help="dry-run JSON report reviewed and approved for this exact plan")
    parser.add_argument("--confirm-apply", action="store_true", help="explicitly confirm the reviewed apply plan")
    parser.add_argument("--rollback", type=Path, help="restore values from a backup JSON file")
    parser.add_argument("--confirm-rollback", action="store_true", help="explicitly confirm local page-data rollback")
    return parser


def main(argv: list[str] | None = None) -> int:
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="replace")
    parser = build_parser()
    args = parser.parse_args(argv)
    try:
        if args.rollback:
            if not args.confirm_rollback:
                raise PlanError("Rollback requires --confirm-rollback.")
            if args.inputs or args.apply or args.confirm_apply or args.approved_report:
                raise PlanError("--rollback cannot be combined with input files or apply options.")
            site = LocalSiteData(args.site_root, args.site_origin)
            ensure_output_paths_are_safe([args.report, args.csv_report], [args.rollback, *site.paths.values()])
            rows = rollback(args.rollback, site)
            report = {
                "format_version": REPORT_VERSION,
                "execution_mode": "rollback",
                "execution_timestamp": timestamp(),
                "pages": rows,
                "summary": {
                    "total_files_processed": 0,
                    "pages_validated": 0,
                    "pages_updated": sum(row["final_update_status"] == "restored" for row in rows),
                    "unchanged_pages": 0,
                    "skipped_pages": 0,
                    "failed_pages": sum(row["final_update_status"] == "failed" for row in rows),
                },
            }
            write_reports(report, args.report, args.csv_report)
            print_console_report(report, args.report, args.csv_report)
            return 1 if any(row.get("final_update_status") == "failed" for row in rows) else 0

        if args.confirm_rollback:
            raise PlanError("--confirm-rollback is only valid with --rollback.")
        if args.apply:
            if not args.approved_report or not args.confirm_apply:
                raise PlanError("Apply requires --approved-report from a reviewed dry run and --confirm-apply.")
        elif args.confirm_apply or args.approved_report:
            raise PlanError("--approved-report and --confirm-apply are only valid with --apply.")

        files = collect_inputs(args.inputs or [args.source_dir])
        if not files:
            raise PlanError("No Markdown files were found.")
        site = LocalSiteData(args.site_root, args.site_origin)
        ensure_output_paths_are_safe(
            [args.report, args.csv_report],
            [*files, *site.paths.values(), args.approved_report],
        )
        rows = plan_files(files, site.list_pages(), update_compatibility=args.update_compatibility)
        fingerprint = plan_fingerprint(rows)
        backup_file = None
        execution_mode = "apply" if args.apply else "dry_run"

        if args.apply:
            try:
                approved = json.loads(args.approved_report.read_text(encoding="utf-8"))
            except (OSError, UnicodeDecodeError, json.JSONDecodeError) as exc:
                raise PlanError(f"Cannot read approved dry-run report: {exc}") from exc
            if not isinstance(approved, dict) or approved.get("plan_fingerprint") != fingerprint:
                raise PlanError("Approved dry-run fingerprint does not match the current site-data/input plan; review a fresh dry run.")
            backup_file = apply_updates(site, rows, args.backup_dir)
            for row in rows:
                if row["final_update_status"] == "would_update" and not row["fields_changed"]:
                    row["final_update_status"] = "unchanged"

        report = {
            "format_version": REPORT_VERSION,
            "execution_mode": execution_mode,
            "execution_timestamp": timestamp(),
            "plan_fingerprint": fingerprint,
            "backup_file": str(backup_file) if backup_file else None,
            "pages": rows,
            "summary": summary_for(rows),
        }
        write_reports(report, args.report, args.csv_report)
        print_console_report(report, args.report, args.csv_report)
        return 1 if any(
            row.get("validation_result") == "failed" or row.get("final_update_status") == "failed"
            for row in rows
        ) else 0
    except PlanError as exc:
        parser.error(str(exc))
    return 2


if __name__ == "__main__":
    sys.exit(main())
