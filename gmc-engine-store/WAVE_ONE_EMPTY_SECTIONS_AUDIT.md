# Wave One Pages: Empty Section Content Audit

**Audit date:** 7 December 2026  
**Pages checked:** 4 brand pages, 61 model pages, 46 hub pages (all newly added Wave One records).

## How to read this report

A section is listed when its customer-facing data collection is empty and the page therefore has no cards, bullets, or links for that section. Headings, explanatory copy, and empty-state notices may still appear. This report checks rendered sections; unused empty fields in the JSON are not counted.

## Summary

- **Brand pages:** 4/4 have no replacement-engine listing cards.
- **Model pages:** all 61 have no hero engine-guide bullets, no Featured Engine cards, and no related-model cards. 52 also have no matched compatible-engine listing cards.
- **Hub pages:** all 46 have no vehicle-application cards in the “Buy [family] Engine For Your Vehicle” section.

## Brand pages

The engine listing section has zero listing cards on each new brand page. The component displays an empty-state notice in place of the cards.

| Brand page | Empty section | Listing cards |
| --- | --- | ---: |
| `/ford-engines` | Explore Ford Replacement Engine Listings | 0 |
| `/kia-engines` | Explore Kia Replacement Engine Listings | 0 |
| `/mazda-engines` | Explore Mazda Replacement Engine Listings | 0 |
| `/skoda-engines` | Explore Škoda Replacement Engine Listings | 0 |

## Model pages

These three content areas are empty on **all 61 model pages**:

- **Hero engine-guide bullets:** no `hero.bullets` content is supplied, so the bullet list does not render.
- **Featured [model] Engines:** no featured engine cards are supplied. The page shows the quote-only empty-state message instead.
- **Other [brand] models:** the related-model link list is empty; its heading and helper text remain.

The table below lists every new model route and whether its **compatible engine listings** area also has zero matched listing cards. “Has listings” means existing listing records matched the model; it does not imply a new Wave One supplier listing.

| Brand | Model page | Compatible engine listings |
| --- | --- | --- |
| Ford | `/ford-engines/b-max` | 1 matched listing card(s) |
| Ford | `/ford-engines/c-max` | 3 matched listing card(s) |
| Ford | `/ford-engines/ecosport` | **Empty — no matched listing cards** |
| Ford | `/ford-engines/edge` | **Empty — no matched listing cards** |
| Ford | `/ford-engines/fiesta` | 1 matched listing card(s) |
| Ford | `/ford-engines/focus` | 4 matched listing card(s) |
| Ford | `/ford-engines/galaxy` | **Empty — no matched listing cards** |
| Ford | `/ford-engines/ka` | **Empty — no matched listing cards** |
| Ford | `/ford-engines/kuga` | **Empty — no matched listing cards** |
| Ford | `/ford-engines/mondeo` | 2 matched listing card(s) |
| Ford | `/ford-engines/mustang` | **Empty — no matched listing cards** |
| Ford | `/ford-engines/puma` | **Empty — no matched listing cards** |
| Ford | `/ford-engines/ranger` | **Empty — no matched listing cards** |
| Ford | `/ford-engines/s-max` | 1 matched listing card(s) |
| Ford | `/ford-engines/tourneo-connect` | **Empty — no matched listing cards** |
| Ford | `/ford-engines/tourneo-courier` | **Empty — no matched listing cards** |
| Ford | `/ford-engines/tourneo-custom` | **Empty — no matched listing cards** |
| Ford | `/ford-engines/transit` | **Empty — no matched listing cards** |
| Ford | `/ford-engines/transit-connect` | **Empty — no matched listing cards** |
| Ford | `/ford-engines/transit-courier` | **Empty — no matched listing cards** |
| Ford | `/ford-engines/transit-custom` | **Empty — no matched listing cards** |
| Kia | `/kia-engines/carens` | **Empty — no matched listing cards** |
| Kia | `/kia-engines/ceed` | **Empty — no matched listing cards** |
| Kia | `/kia-engines/magentis` | **Empty — no matched listing cards** |
| Kia | `/kia-engines/niro` | **Empty — no matched listing cards** |
| Kia | `/kia-engines/optima` | **Empty — no matched listing cards** |
| Kia | `/kia-engines/picanto` | **Empty — no matched listing cards** |
| Kia | `/kia-engines/proceed` | **Empty — no matched listing cards** |
| Kia | `/kia-engines/rio` | **Empty — no matched listing cards** |
| Kia | `/kia-engines/sorento` | **Empty — no matched listing cards** |
| Kia | `/kia-engines/soul` | **Empty — no matched listing cards** |
| Kia | `/kia-engines/sportage` | **Empty — no matched listing cards** |
| Kia | `/kia-engines/stinger` | **Empty — no matched listing cards** |
| Kia | `/kia-engines/stonic` | **Empty — no matched listing cards** |
| Kia | `/kia-engines/venga` | **Empty — no matched listing cards** |
| Kia | `/kia-engines/xceed` | **Empty — no matched listing cards** |
| Mazda | `/mazda-engines/bt-50` | **Empty — no matched listing cards** |
| Mazda | `/mazda-engines/cx-3` | **Empty — no matched listing cards** |
| Mazda | `/mazda-engines/cx-30` | **Empty — no matched listing cards** |
| Mazda | `/mazda-engines/cx-5` | **Empty — no matched listing cards** |
| Mazda | `/mazda-engines/cx-60` | **Empty — no matched listing cards** |
| Mazda | `/mazda-engines/cx-7` | **Empty — no matched listing cards** |
| Mazda | `/mazda-engines/cx-80` | **Empty — no matched listing cards** |
| Mazda | `/mazda-engines/mazda2` | **Empty — no matched listing cards** |
| Mazda | `/mazda-engines/mazda3` | **Empty — no matched listing cards** |
| Mazda | `/mazda-engines/mazda5` | **Empty — no matched listing cards** |
| Mazda | `/mazda-engines/mazda6` | **Empty — no matched listing cards** |
| Mazda | `/mazda-engines/mx-5` | **Empty — no matched listing cards** |
| Mazda | `/mazda-engines/rx-8` | **Empty — no matched listing cards** |
| Škoda | `/skoda-engines/citigo` | **Empty — no matched listing cards** |
| Škoda | `/skoda-engines/fabia` | 4 matched listing card(s) |
| Škoda | `/skoda-engines/kamiq` | **Empty — no matched listing cards** |
| Škoda | `/skoda-engines/karoq` | **Empty — no matched listing cards** |
| Škoda | `/skoda-engines/kodiaq` | **Empty — no matched listing cards** |
| Škoda | `/skoda-engines/octavia` | 4 matched listing card(s) |
| Škoda | `/skoda-engines/praktik` | **Empty — no matched listing cards** |
| Škoda | `/skoda-engines/rapid` | **Empty — no matched listing cards** |
| Škoda | `/skoda-engines/roomster` | **Empty — no matched listing cards** |
| Škoda | `/skoda-engines/scala` | **Empty — no matched listing cards** |
| Škoda | `/skoda-engines/superb` | **Empty — no matched listing cards** |
| Škoda | `/skoda-engines/yeti` | 3 matched listing card(s) |

The nine models with matched existing listings are Ford B-MAX (1), C-MAX (3), Fiesta (1), Focus (4), Mondeo (2), S-MAX (1), and Škoda Fabia (4), Octavia (4), Yeti (3). The remaining **52** compatible-listing areas are empty.

## Hub pages

All **46** new hubs have an empty `applications.units` collection. Their “Buy [family] Engine For Your Vehicle” section has no vehicle-application cards. The section heading, explanatory text, and empty-state or browse control can still be visible.

| Hub route | Section with no application cards |
| --- | --- |
| `/engines/beta-2-0` | Buy A Beta 2.0 Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/coyote-5-0` | Buy A Ford Coyote 5.0 Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/delta-2-7` | Buy A Delta 2.7 Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/duratorq-2-2` | Buy A Duratorq 2.2 Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/duratorq-3-2` | Buy A Duratorq 3.2 Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/ecoblue-2-0` | Buy An EcoBlue 2.0 Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/ecoboost-1-0` | Buy An EcoBoost 1.0 Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/ecoboost-1-5` | Buy An EcoBoost 1.5 Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/ecoboost-1-6` | Buy An EcoBoost 1.6 Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/ford-1-1-ti-vct` | Buy A Ford 1.1 Ti-VCT Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/ford-1-2-ti-vct-ka` | Buy A Ford 1.2 Ti-VCT (Ka+) Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/ford-1-5-tdci` | Buy A Ford 1.5 TDCi Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/ford-2-5-atkinson-phev` | Buy A Ford 2.5 Atkinson PHEV Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/ford-duratec-1-4-petrol` | Buy A Ford Duratec 1.4 petrol Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/ford-ecoblue-1-5` | Buy A Ford EcoBlue 1.5 Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/ford-ecoboost-2-3` | Buy A Ford EcoBoost 2.3 Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/hyundai-kia-1-6-gdi-hybrid` | Buy A Hyundai/Kia 1.6 GDi hybrid Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/hyundai-kia-d4ea-2-0-crdi` | Buy A Hyundai/Kia D4EA 2.0 CRDi Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/hyundai-kia-gamma-g4fj` | Buy A Hyundai/Kia Gamma G4FJ Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/hyundai-kia-kappa-1-0-mpi` | Buy A Hyundai/Kia Kappa 1.0 MPI Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/hyundai-kia-kappa-1-0-t-gdi` | Buy A Hyundai/Kia Kappa 1.0 T-GDi Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/hyundai-kia-kappa-1-25-mpi` | Buy A Hyundai/Kia Kappa 1.25 MPI Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/hyundai-kia-r-d4ha` | Buy A Hyundai/Kia R D4HA Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/hyundai-kia-r-d4hb` | Buy A Hyundai/Kia R D4HB Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/hyundai-kia-smartstream-1-6-t-gdi` | Buy A Hyundai/Kia Smartstream 1.6 T-GDi Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/hyundai-kia-u2-d4fb` | Buy A Hyundai/Kia U2 D4FB Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/hyundai-kia-u2-d4fc-1-4-crdi` | Buy A Hyundai/Kia U2 D4FC 1.4 CRDi Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/hyundai-kia-u2-d4fd` | Buy A Hyundai/Kia U2 D4FD Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/hyundai-kia-u3-1-6-crdi` | Buy A Hyundai/Kia U3 1.6 CRDi Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/kia-stinger-2-0-t-gdi` | Buy A Kia Stinger 2.0 T-GDi Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/kia-stinger-3-3-t-gdi-v6` | Buy A Kia Stinger 3.3 T-GDi V6 Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/mazda-13b-rotary` | Buy A Mazda 13B RENESIS rotary Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/mazda-2-5-skyactiv-g-phev` | Buy A Mazda 2.5 Skyactiv-G PHEV Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/mazda-bt-50-2-5-mzr-turbo-diesel` | Buy A Mazda BT-50 2.5 MZR turbo diesel Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/mazda-bt-50-3-0-turbo-diesel` | Buy A Mazda BT-50 3.0 turbo diesel Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/mazda-mzr-2-3-disi-turbo` | Buy A Mazda MZR 2.3 DISI turbo Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/mazda-mzr-cd-diesel` | Buy A Mazda MZR-CD diesel Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/mazda-mzr-petrol` | Buy A Mazda MZR petrol Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/mazda-skyactiv-d-1-5` | Buy A Mazda Skyactiv-D 1.5 Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/mazda-skyactiv-d-2-2` | Buy A Mazda Skyactiv-D 2.2 Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/mazda-skyactiv-d-3-3` | Buy A Mazda Skyactiv-D 3.3 Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/mazda-skyactiv-g-1-5` | Buy A Mazda Skyactiv-G 1.5 Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/mazda-skyactiv-g-2-0` | Buy A Mazda Skyactiv-G 2.0 Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/mazda-skyactiv-g-2-5` | Buy A Mazda Skyactiv-G 2.5 Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/mazda-skyactiv-x-2-0` | Buy A Mazda Skyactiv-X 2.0 Engine For Your Vehicle — 0 vehicle-application cards |
| `/engines/smartstream-1-5` | Buy A Smartstream 1.5 Engine For Your Vehicle — 0 vehicle-application cards |

## Findings that are not completely empty sections

- The model engine tables, generations, FAQs, and price-guide cards contain content across the new models.
- Some model Before You Order pages have no approved price-summary rows, but they still display quote guidance and explanatory copy; they are not counted as empty sections.
- Hub compatibility rows, price-guide rows, hero specs, and FAQs are populated. The missing hub content is the vehicle-application listing-card collection.
- Brand model grids and Engine Families cards are populated; only the live replacement-engine listing cards are absent on the brand pages.

## Listing data note

The new source pack provides documented applications, but not live supplier listing records for these new brand/model/family pages. This is why the cards are empty while fitment tables and guide content can still be present.

One hub needs a separate data check: `/engines/kia-stinger-3-3-t-gdi-v6` is matched by the current folder resolver to the generic `vq35-37-v6` listing folder, whose records are for Nissan/Infiniti VQ applications. Do not treat those records as valid Kia Stinger listings.
