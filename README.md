# Drift Radar — Airbyte Connector Drift Findings

Check an exact Airbyte connector version and sync scenario for historical evidence of silently omitted records, with a cited JSON finding or an honest `unknown`. The demo returns one JSON record; it does not connect to your account or start a sync.

## Search terms this answers

- airbyte missing records
- shopify bulk missing data
- connector data loss check
- hubspot deals not syncing

## Check coverage without an Actor run

Read the coverage below without spending Actor run quota. After listing, an MCP client can use Apify's `search-actors` and `fetch-actor-details` to discover and inspect the Actor. With run access and a suitable account quota, use `call-actor` and read the default dataset with `get-dataset-items`. No standalone MCP server is needed.

### Airbyte `source-hubspot` / `deals` — full-refresh overwrite with concurrent updates

| Exact version | Preconditions | Status |
| --- | --- | --- |
| `6.13.0` | Full-refresh overwrite, with existing deals updated during the sync | `affected` — reported in a public issue, not independently reproduced |
| `6.14.2` | The same scenario, with `sync_state: absent` | `fix_documented` — the maintainer documents a fix; runtime was not verified |
| Everything else | Including omitted or unknown required conditions | `unknown` — not a finding of compatibility |

### Airbyte `source-shopify` / bulk streams — incremental, `objectCount >= job_checkpoint_interval`

Bulk streams (`discount_codes`, `metafield_customers`, `transactions` reported). A bulk job that finishes at or above the checkpoint interval between two polls is cancelled, emits zero records, advances state, and the sync reports success.

| Exact version | Preconditions | Status |
| --- | --- | --- |
| `3.5.1` | Bulk job at or above the checkpoint interval | `affected` — two independent public reports; open issue, no fix at capture time |
| `4.0.0` | Same code path, unchanged on master per the issue | `affected` — per the same open issue |
| Everything else | Including omitted or unknown required conditions | `unknown` — not a finding of compatibility |

Machine-readable coverage (list, one entry per connector×stream×scenario), readable without starting a run:

```json
[
  {
    "connector": "source-hubspot",
    "stream": "deals",
    "scenario": "deals_full_refresh_overwrite_concurrent_updates",
    "sync_mode": "full_refresh_overwrite",
    "cases": [
      {"version": "6.13.0", "requires": {}, "status": "affected"},
      {"version": "6.14.2", "requires": {"sync_state": "absent"}, "status": "fix_documented"}
    ],
    "otherwise": "unknown"
  },
  {
    "connector": "source-shopify",
    "stream": "bulk_streams",
    "scenario": "shopify_bulk_checkpoint_omission",
    "sync_mode": "incremental",
    "cases": [
      {"version": "3.5.1", "requires": {}, "status": "affected"},
      {"version": "4.0.0", "requires": {}, "status": "affected"}
    ],
    "otherwise": "unknown"
  }
]
```

## Run a lookup

`{"operation":"describe"}` returns machine-readable coverage. For an exact lookup:

```json
{
  "operation": "check",
  "connector": "source-hubspot",
  "stream": "deals",
  "scenario": "deals_full_refresh_overwrite_concurrent_updates",
  "version": "6.13.0"
}
```

### Check a batch of targets (one run)

```json
{
  "operation": "check_batch",
  "targets": [
    {"connector":"source-hubspot","stream":"deals","scenario":"deals_full_refresh_overwrite_concurrent_updates","version":"6.13.0"},
    {"connector":"source-shopify","stream":"bulk_streams","scenario":"shopify_bulk_checkpoint_omission","version":"3.5.1"}
  ]
}
```

`targets` accepts 1 to 20 entries. The dataset contains one row per target, in input order. Every row echoes its exact target in `scope`, including rows that return `unknown`. Each row stands alone and says only what its own evidence supports; the demo draws no conclusion about a set of connectors.

The dataset contains one row for `describe` and `check`. `available` means a historical finding matches the input. It does not mean safe to deploy. `basis`, `evidence`, `freshness` and `next_action` explain what the evidence supports and what to do next. Here are the decision fields from the sample (the full row is in `sample-output.json`):
```json
{
  "available": true,
  "status": "affected",
  "basis": "source_reported",
  "finding_code": "silent_record_omission",
  "freshness": {
    "state": "historical_only",
    "sources_as_of": "2026-12-07T14:55:00Z",
    "runtime_verified_at": null,
    "valid_until": null
  },
  "next_action": "Reconcile destination deal IDs with an authorized source of truth before relying on completeness."
}
```

The demo adds no fee. Apify account, quota, and platform usage terms may apply to an Actor run. No orders, payment, sales messages, or signup forms are accepted by the demo.

## Limits and privacy

Sources were captured on December 5 and 7, 2026. No live probes, monitoring, runtime validation, guarantees, or conclusions about other sync modes, other streams, account-specific settings, or versions not listed. No affiliation with Airbyte, HubSpot or Shopify; their names identify the systems covered. Source links are evidence references, not service offers.

Use only public version and scenario identifiers. Do not send customer records, contact information, account identifiers, or secrets. The Actor reads its assigned input and writes one result to its assigned Apify dataset; the platform may retain inputs, outputs, and run metadata under its terms. The Actor does not forward data to an external service or echo unexpected fields. Local use: `node main.cjs --local` with one JSON object on standard input, no network.
