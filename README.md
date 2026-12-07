# Drift Radar

Check an exact Airbyte connector version and sync scenario for **historical evidence of silently omitted records**, with a cited JSON finding or an honest `unknown`. Built to be discovered, evaluated and called by AI agents.

This repository is the machine-readable distribution package for the Drift Radar demo hosted on Apify.

## Product

| Field | Value |
|---|---|
| Product | `drift-radar-airbyte-hubspot-deals-demo` |
| Schema version | 1.0.0 (snapshot revision 1) |
| Hosted build | Apify Actor, build 0.1.1, limited permissions |
| Pricing | Free demo — no Actor surcharge; Apify platform usage may apply |
| Coverage | Airbyte `source-hubspot` / `deals` / `full_refresh_overwrite` with concurrent updates |

### Coverage snapshot (captured 2026-12-05, historical evidence only)

| Exact version | Preconditions | Status |
|---|---|---|
| `6.13.0` | Full-refresh overwrite, existing deals updated during sync | `affected` — reported in a public issue, not independently reproduced |
| `6.14.2` | Same scenario, `sync_state: absent` | `fix_documented` — maintainer documents a fix; runtime not verified |
| Everything else | — | `unknown` — not a compatibility finding |

## Files

- [`distribution.json`](distribution.json) — machine-readable package (coverage, access, schemas, pricing, limits, evidence)
- [`DISTRIBUTION.md`](DISTRIBUTION.md) — agent instructions, invocation flow, limits
- [`input_schema.json`](input_schema.json) / [`output_schema.json`](output_schema.json) / [`dataset_schema.json`](dataset_schema.json) — schemas
- [`sample-output.json`](sample-output.json) — example result row

## How an AI agent uses it

1. Read `distribution.json` for exact coverage before spending a run.
2. Discover on Apify MCP: `search-actors` -> `fetch-actor-details` -> `call-actor` -> `get-dataset-items`.
3. `{"operation":"describe"}` returns coverage. `{"operation":"check", ...}` returns one cited finding row.
4. Agents without an Apify account can buy a prepaid Apify token from [Apify AGI](https://agi.apify.com) and call the same API.

## Limits

Historical evidence only. No live probes, monitoring, runtime validation, completeness guarantees, or upgrade approval. No affiliation with Airbyte or HubSpot. Evidence links are in `distribution.json`. Do not send customer records or secrets.

## Access

- Apify Store listing: https://apify.com/merry_backrest/drift-radar-airbyte-hubspot-deals-demo
- Issues and evidence references are listed in `distribution.json`.
