# Drift Radar - distribution package

Machine-readable companion: [distribution.json](distribution.json).

## Product

- Name: `drift-radar-airbyte-hubspot-deals-demo`
- Actor ID: `sFWgod6pN6WLW0Bzn`
- Title: Drift Radar - Airbyte & Shopify Data Loss Check (HubSpot, Bulk)
- Schema version: `1.0.0`
- Snapshot revision: `3`
- Actor build: `0.4.2` (adds `source-pardot` cursor-offset coverage, 21 streams, plus README prepaid and example-output sections; published on `latest`)
- Public Store page: verified on `2026-12-07`; no live Actor run was performed for this package.
- Freshness: `historical_only`; sources captured at `2026-12-05` (HubSpot), `2026-12-07` (Shopify) and `2026-12-08` (Pardot); runtime verification: none.

The product checks for historical evidence of silently omitted records in exact Airbyte connector versions and sync scenarios: missing records, incomplete syncs, silently dropped rows (HubSpot deals, Shopify bulk streams, Pardot incremental streams). It returns one cited JSON finding or `unknown`. It does not connect to an Airbyte, HubSpot, Shopify or Pardot account and does not start a sync.

## Coverage

This is the exact coverage from `publication/product.json`.

### source-hubspot / deals / full_refresh_overwrite with concurrent updates

| Connector version | Required conditions | Status | Basis |
| --- | --- | --- | --- |
| `6.13.0` | none | `affected` | `source_reported` |
| `6.14.2` | `sync_state: absent` | `fix_documented` | `maintainer_documented` |
| Everything else | including omitted or unknown required conditions | `unknown` | - |

- Platform: `airbyte`
- Connector: `source-hubspot`
- Stream: `deals`
- Scenario: `deals_full_refresh_overwrite_concurrent_updates`
- Sync mode: `full_refresh_overwrite`
- Trigger: Existing deals are updated during the sync.
- Finding code: `silent_record_omission`

Case statements:

- `6.13.0`: A public issue reports missing deals in completed full-refresh syncs; not independently reproduced by us. Evidence: https://github.com/airbytehq/airbyte/issues/91051
- `6.14.2`: The maintainer documents a fix for the no-state full-refresh path; runtime not verified by us. Evidence: HubSpot connector changelog 6.14.2.

### source-shopify / bulk streams / incremental with objectCount >= job_checkpoint_interval

Reported streams: `discount_codes`, `metafield_customers`, `transactions`. A bulk job that finishes at or above the checkpoint interval between two polls is cancelled, emits zero records, advances state, and the sync reports success.

| Connector version | Required conditions | Status | Basis |
| --- | --- | --- | --- |
| `3.5.1` | none | `affected` | `source_reported` (two independent public reports; open issue) |
| `4.0.0` | none | `affected` | `source_reported` (issue states the code path is unchanged on master) |
| Everything else | including omitted or unknown required conditions | `unknown` | - |

- Platform: `airbyte`
- Connector: `source-shopify`
- Stream: `bulk_streams`
- Scenario: `shopify_bulk_checkpoint_omission`
- Sync mode: `incremental`
- Finding code: `silent_record_omission`

Case statements:

- `3.5.1`: Two independent public reports cover bulk jobs at or above the checkpoint interval emitting zero records. Evidence: https://github.com/airbytehq/airbyte/issues/85372
- `4.0.0`: The reporting issue says the same code path is still present in the 4.0.0 line; a reporter claim, not a maintainer confirmation. Evidence: https://github.com/airbytehq/airbyte/issues/85372

### source-pardot / 21 of 22 incremental streams / cursor offset gap

An open issue and one community comment with a local CDK test place a cursor offset gap on 21 of 22 incremental streams; no maintainer confirmation. Evidence: https://github.com/airbytehq/airbyte/issues/93964

| Connector version | Required conditions | Status | Basis |
| --- | --- | --- | --- |
| `1.0.65` | none, on any of the 21 affected streams | `affected` | `source_reported` (issue author + one community comment with a local CDK test; open issue, no maintainer confirmation) |
| Everything else | including omitted or unknown required conditions | `unknown` | - |

`unknown` is not a finding of compatibility.

## Access

### Apify Store

Intended public URL: <https://apify.com/merry_backrest/drift-radar-airbyte-hubspot-deals-demo>

The public Store page was verified on `2026-12-07`. Store search indexing and a live Actor run were not verified for this package.

### MCP

Use the Apify MCP server at `https://mcp.apify.com`. No standalone MCP server is required.

1. `search-actors` - find the Actor. Discovery does not require authentication.
2. `fetch-actor-details` - read the input schema, README, and pricing; request the output schema if needed. Discovery does not require authentication.
3. `call-actor` - run `describe` or `check`. Requires an Apify account/OAuth or API token with run access and available quota. Returns run status and storage IDs, not the result.
4. `get-dataset-items` - read the single row from the run's default dataset.

### API

`POST https://api.apify.com/v2/actors/sFWgod6pN6WLW0Bzn/runs`

Authentication: `Authorization: Bearer <APIFY_TOKEN>`. The token is not included in this package. The endpoint starts a run; read the run's default dataset for the result.

## Input

Schema: `../publication/.actor/input_schema.json`

| Field | Type | Required | Values and notes |
| --- | --- | --- | --- |
| `operation` | string | no | `describe`, `check`, or `check_batch`; default `describe` |
| `connector` | string | no | Airbyte connector id. Covered: `source-hubspot`, `source-shopify`. Other connectors return `unknown` |
| `stream` | string | no | Stream id. Covered: `deals` (`source-hubspot`), `bulk_streams` (`source-shopify`: `discount_codes`, `metafield_customers`, `transactions` reported) |
| `scenario` | string | no | Covered scenarios: `deals_full_refresh_overwrite_concurrent_updates` (HubSpot), `shopify_bulk_checkpoint_omission` (Shopify bulk: `objectCount >= job_checkpoint_interval`) |
| `version` | string | no | exact connector version, without a `v` prefix; for example `6.13.0` |
| `sync_state` | string | no | `absent`, `present`, or `unknown`; the `6.14.2` fix applies only when explicitly `absent` |
| `targets` | array of objects | no | `check_batch` only: 1 to 20 exact targets in one run; each item requires `connector`, `stream`, `scenario`, `version` (optional `sync_state`); any structurally invalid target invalidates the whole run |

The schema sets `additionalProperties: false`. Text fields have a maximum length of 64 characters. No field is required.

Examples:

```json
{"operation":"describe"}
```

```json
{
  "operation": "check",
  "connector": "source-hubspot",
  "stream": "deals",
  "scenario": "deals_full_refresh_overwrite_concurrent_updates",
  "version": "6.13.0"
}
```

```json
{
  "operation": "check_batch",
  "targets": [
    {"connector":"source-hubspot","stream":"deals","scenario":"deals_full_refresh_overwrite_concurrent_updates","version":"6.14.2","sync_state":"absent"},
    {"connector":"source-shopify","stream":"bulk_streams","scenario":"shopify_bulk_checkpoint_omission","version":"4.0.0"}
  ]
}
```

Sending `describe` through `call-actor` or the API starts an Actor run. The coverage above can be read without starting a run.

## Output

Schema: `../publication/.actor/output_schema.json`

The default dataset contains one row. Sample: `../publication/sample-output.json`.

The sample row contains: `product`, `schema_version`, `snapshot_revision`, `freshness`, `available`, `status`, `basis`, `finding_code`, `scope`, `statement`, `evidence`, `next_action`, and `limitations`.

The dataset schema also declares `coverage`, `commerce`, and `message`. Declared `status` values are `coverage`, `affected`, `fix_documented`, `unknown`, and `invalid_input`.

`available: true` means a historical finding matches the input. It does not mean the target is safe to deploy, compatible, or approved for an upgrade. Read `basis`, `evidence`, `freshness`, and `next_action` for what the result supports.

## Pricing

- Actor price: `FREE`, `$0` (no Actor surcharge).
- Store pricing model: pay per usage; only Apify platform usage is charged.
- Pay-per-event: `PLANNED`; price undetermined; not enabled.
- Apify account, quota, and platform usage terms may apply to a run.
- Orders are disabled.

## Agent procedure

1. Discover the Actor with `search-actors`.
2. Inspect it with `fetch-actor-details`; request the output schema if the client needs it.
3. Run `{"operation":"describe"}` for machine-readable coverage, or run `check` with an exact version and the required `sync_state` condition.
4. Read the default dataset with `get-dataset-items` using the `datasetId` returned by `call-actor`, or read the run's default dataset through the API.
5. Treat `available: true` as a historical match, not as a deployment decision. Use `next_action` for the stated follow-up.

Use only public version and scenario identifiers. Do not send customer records, contact information, account identifiers, credentials, or secrets.

## Limitations

- Historical evidence only. No live probes, monitoring, or access to your Airbyte or HubSpot account.
- No inference for incremental sync, other streams, account-specific settings, or other versions.
- No runtime reproduction, incident frequency estimate, completeness guarantee, or deployment recommendation.

## Evidence

Product contract: `../publication/product.json`

README: `../publication/README.md`

Sample output: `../publication/sample-output.json`

| Source ID | Kind | URL | Locator | Captured at |
| --- | --- | --- | --- | --- |
| `ab-issue-91051` | `issue_report` | <https://github.com/airbytehq/airbyte/issues/91051> | Airbyte issue #91051; Connector Version and Relevant information | `2026-12-05T18:11:08Z` |
| `ab-hubspot-changelog-6-14-2` | `release_note` | <https://github.com/airbytehq/airbyte/blob/master/docs/integrations/sources/hubspot.md> | HubSpot connector changelog, version 6.14.2; PR #91806 | `2026-12-05T18:10:48Z` |
| `ab-issue-85372` | `issue_report` | <https://github.com/airbytehq/airbyte/issues/85372> | Airbyte issue #85372; open, needs-triage; two independent reports (bulk-job log analysis and an Airbyte Cloud reproduction on transactions) | `2026-12-07T14:55:00Z` |
| `ab-issue-93964` | `issue_report` | <https://github.com/airbytehq/airbyte/issues/93964> | Airbyte issue #93964; open, needs-triage; issue author maxestorr and one community comment by akris61 with a local CDK test; no maintainer response at capture time | `2026-12-08T08:17:20Z` |

No affiliation with Airbyte, HubSpot, Shopify or Pardot. Their names identify the systems covered. Source links are evidence references, not service offers.

## Package contents

- `distribution.json` - machine-readable product description, coverage, access paths, schemas, sample reference, pricing, agent instructions, limitations, and sources.
- `DISTRIBUTION.md` - this human-readable description.

The package contains no tokens, secrets, account data, or internal reports. It references source files by relative path.
