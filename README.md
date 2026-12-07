# Drift Radar

Check an exact Airbyte connector version and sync scenario for **historical evidence of silently omitted records**, with a cited JSON finding or an honest `unknown`. Built to be discovered, evaluated and called by AI agents.

This repository is the machine-readable distribution package for the Drift Radar demo hosted on Apify.

## Product

| Field | Value |
|---|---|
| Product | `drift-radar-airbyte-hubspot-deals-demo` |
| Schema version | 1.0.0 (snapshot revision 2) |
| Hosted build | Apify Actor, build 0.2.1, limited permissions |
| Pricing | Free demo — no Actor surcharge; Apify platform usage may apply |

### Coverage snapshot (historical evidence only, captured 2026-12-05 / 2026-12-07)

**Airbyte `source-hubspot` / `deals` / full_refresh_overwrite with concurrent updates**

| Exact version | Preconditions | Status |
|---|---|---|
| `6.13.0` | Full-refresh overwrite, existing deals updated during sync | `affected` — reported in a public issue, not independently reproduced |
| `6.14.2` | Same scenario, `sync_state: absent` | `fix_documented` — maintainer documents a fix; runtime not verified |
| Everything else | — | `unknown` — not a compatibility finding |

**Airbyte `source-shopify` / bulk streams (`discount_codes`, `metafield_customers`, `transactions`) / incremental with `objectCount >= job_checkpoint_interval`**

| Exact version | Preconditions | Status |
|---|---|---|
| `3.5.1` | Bulk job finishes at or above the checkpoint interval between polls | `affected` — two independent public reports; open issue, no fix at capture time |
| `4.0.0` | Same path; issue states the code is unchanged on master | `affected` — per the same open issue |
| Everything else | — | `unknown` — not a compatibility finding |

## Files

- [`distribution.json`](distribution.json) — machine-readable package (coverage, access, schemas, pricing, limits, evidence)
- [`DISTRIBUTION.md`](DISTRIBUTION.md) — agent instructions, invocation flow, limits
- [`input_schema.json`](input_schema.json) / [`output_schema.json`](output_schema.json) / [`dataset_schema.json`](dataset_schema.json) — schemas
- [`sample-output.json`](sample-output.json) — example result row

## How an AI agent uses it

1. Read `distribution.json` for exact coverage before spending a run.
2. Discover on Apify MCP: `search-actors` -> `fetch-actor-details` -> `call-actor` -> `get-dataset-items`.
3. `{"operation":"describe"}` returns coverage. `{"operation":"check", ...}` returns one cited finding row (e.g. connector `source-shopify`, stream `bulk_streams`, scenario `shopify_bulk_checkpoint_omission`, version `3.5.1`).
4. Agents without an Apify account can buy a prepaid Apify token from [Apify AGI](https://agi.apify.com) and call the same API.

## Limits

Historical evidence only. No live probes, monitoring, runtime validation, completeness guarantees, or upgrade approval. No affiliation with Airbyte, HubSpot or Shopify. Evidence links are in `distribution.json`. Do not send customer records or secrets.

## Access

- Apify Store listing: https://apify.com/merry_backrest/drift-radar-airbyte-hubspot-deals-demo
