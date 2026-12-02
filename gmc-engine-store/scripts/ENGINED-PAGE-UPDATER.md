# Engined local page-data updater

`update_engined_pages.py` reads the approved five-section Markdown format, validates its copy and JSON-LD, matches the canonical URL to an existing brand, model, or engine-hub page record, and updates the local Next.js page data. It does not connect to or update a CMS, create page records, or infer the page type from the Markdown filename.

## Input folder

With no positional input, the script scans `C:\Users\hp\Desktop\md-files` recursively for `.md` files. Pass one Markdown file, multiple files, or directories instead. The current BMW model page is an example input, not a restriction on supported page types.

```powershell
python .\scripts\update_engined_pages.py --dry-run `
  --report .\engined-page-dry-run-report.json `
  --csv-report .\engined-page-dry-run-report.csv
```

## Existing page mappings

The script builds exact local canonical URLs from the route records in `src/data/brandPage.json`, `src/data/modelPage.json`, and `src/data/hubPage.json`, using `https://www.engined.co.uk` by default. It matches the input JSON-LD page URL exactly to one of those records. Missing or duplicate matches are skipped; page creation is disabled.

| Page type | URL record | Visible and SEO fields |
| --- | --- | --- |
| Brand | `brandPage.json` key/slug at `/{brandSlug}` | Hero H1 and description, SEO title/description, page JSON-LD, visible FAQ data, engine-family and model collections |
| Model | `modelPage.json` `brandSlug` and `slug` at `/{brandSlug}/{modelSlug}` | Hero H1 and description, SEO title/description, page JSON-LD, FAQ data, engine-family table |
| Engine hub | `hubPage.json` `engineSlug` at `/engines/{engineSlug}` | Hero H1 and description, SEO title/description, page JSON-LD, FAQ data, application and compatibility collections |

An ItemList is mapped to a visible collection based on the matched route, ItemList name, and any supplied item URLs. Every item must match exactly one existing local record in the corresponding collection. Ambiguous or missing records block the page update. Engine families without a supplied destination remain unlinked. Brand/model/product records are never created, and an ItemList does not imply guaranteed vehicle fitment.

The updater replaces mapped fields and leaves page routes/canonicals, images, registration lookup, product listings, enquiries, design, navigation, and unrelated page data alone. Brand FAQs now render from their page-data FAQ array so approved FAQPage content can match the visible questions and answers.

## Apply and rollback

Review the dry-run report first. Apply requires that report's fingerprint and explicit confirmation; if the input or matched local page data changes, the fingerprint check stops the run.

```powershell
python .\scripts\update_engined_pages.py --apply `
  --approved-report .\engined-page-dry-run-report.json `
  --confirm-apply `
  --report .\engined-page-update-report.json `
  --csv-report .\engined-page-update-report.csv
```

Before writing, the script backs up each complete prior page record under `engined-updater-backups`. Repeated runs replace values and report unchanged pages rather than append duplicate schema or content. Restore a backup with:

```powershell
python .\scripts\update_engined_pages.py `
  --rollback .\engined-updater-backups\engined-site-backup-YYYYMMDDTHHMMSSffffffZ.json `
  --confirm-rollback `
  --report .\engined-rollback-report.json
```

Reports include input filename, target URL, validation, changed fields, previous and new values, FAQ and compatibility status, errors/warnings, final status, timestamp, plan fingerprint, and summary counts.
