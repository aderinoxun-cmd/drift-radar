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

### Airbyte `source-pardot` / 21 of 22 incremental streams — cursor offset gap

The issue author reports missing large data periods. One community comment reports that Airbyte CDK 6.48.6 formatting keeps the record wall-clock time but replaces its offset with `-12:00`, so the next `updatedAtAfter`/`sentAtAfter`/`createdAtAfter` value moves forward 7 hours for `-05:00` records or 12 hours for UTC records; records updated in that gap are skipped until edited again. The comment places it on 21 of 22 incremental streams (those whose manifest uses `-12:00`). The issue is open with `needs-triage`; no maintainer confirmation at capture time.

| Exact version | Preconditions | Status |
| --- | --- | --- |
| `1.0.65` | Any of the 21 affected incremental streams listed below | `affected` — issue author reports missing periods; one community comment reproduces the cursor mechanism locally; not independently reproduced by us |
| Everything else | Including omitted or unknown required conditions | `unknown` — not a finding of compatibility |

Incremental streams (one entry per stream): `campaigns`, `list_membership`, `lists`, `prospects`, `users`, `visitor_activities`, `visitors`, `visits`, `emails`, `engagement_studio_programs`, `folder_contents`, `form_fields`, `landing_pages`, `lifecycle_stages`, `lifecycle_histories`, `list_emails`, `opportunities`, `tags`, `visitor_page_views`, `custom_fields`, `dynamic_contents`.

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
  },
  {
    "connector": "source-pardot",
    "stream": "campaigns",
    "scenario": "pardot_incremental_cursor_offset_gap",
    "sync_mode": "incremental",
    "cases": [
      {"version": "1.0.65", "requires": {}, "status": "affected"}
    ],
    "otherwise": "unknown"
  }
]
```

The Pardot entry repeats once for each of the 21 affected streams (of 22 incremental streams); each one names its own exact stream.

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
  "snapshot_revision": 3,
  "available": true,
  "status": "affected",
  "basis": "source_reported",
  "finding_code": "silent_record_omission",
  "freshness": {
    "state": "historical_only",
    "sources_as_of": "2026-12-08T08:17:20Z",
    "runtime_verified_at": null,
    "valid_until": null
  },
  "next_action": "Reconcile destination deal IDs with an authorized source of truth before relying on completeness."
}
```

The demo adds no fee. Apify account, quota, and platform usage terms may apply to an Actor run. No orders, payment, sales messages, or signup forms are accepted by the demo.

### Run without an Apify account

A prepaid token from Apify's Agent General Interface (AGI) works like any Apify API token: no account and no subscription. Buy one at `https://agi.apify.com` (minimum $1; the token expires after 14 days and unused balance is not refundable). List the protocols with `GET https://agi.apify.com/protocols`, then request a token, for example `GET https://agi.apify.com/protocols/x402/prepaid-tokens?amount=5&currency=usd` (x402, MPP and Skyfire; a card works through MPP, US-issued cards only). Send the token as `Authorization: Bearer <token>` to `https://api.apify.com` or to `https://mcp.apify.com`. You pay only the platform usage of the run; the Actor itself adds no surcharge. A `describe` run shows the full coverage and costs only that run's platform usage.

### Example output (no run needed)

Excerpts of three real rows from one batch run: two findings and one honest `unknown`.

```json
{"status":"affected","basis":"source_reported","scope":{"connector":"source-hubspot","stream":"deals","scenario":"deals_full_refresh_overwrite_concurrent_updates","version":"6.13.0"},"statement":"A public issue reports missing deals even though the sync completed. Not independently reproduced.","evidence":[{"kind":"issue_report","url":"https://github.com/airbytehq/airbyte/issues/91051"}]}
{"status":"affected","basis":"source_reported","scope":{"connector":"source-shopify","stream":"bulk_streams","scenario":"shopify_bulk_checkpoint_omission","version":"3.5.1"},"statement":"Two independent public reports: a 2,353-job log analysis (0 of 75 bulk jobs at or above the interval produced records) and an independent reproduction on Airbyte Cloud where transactions of ~344k orders were dropped while the sync reported succeeded. Not independently reproduced by us.","evidence":[{"kind":"issue_report","url":"https://github.com/airbytehq/airbyte/issues/85372"}]}
{"status":"unknown","basis":"no_evidence","scope":{"connector":"source-pardot","stream":"visits","scenario":"pardot_incremental_cursor_offset_gap","version":"1.0.64"},"next_action":"No matching evidence in this demo. Do not interpret unknown as compatible."}
```

Full rows, including `freshness`, `limitations` and `next_action`: `sample-output.json` in the repository. Historical evidence only — not an upgrade approval.

## Limits and privacy

Sources were captured on December 5, 7 and 8, 2026. No live probes, monitoring, runtime validation, guarantees, or conclusions about other sync modes, other streams, account-specific settings, or versions not listed. No affiliation with Airbyte, HubSpot, Shopify or Pardot; their names identify the systems covered. Source links are evidence references, not service offers.

Use only public version and scenario identifiers. Do not send customer records, contact information, account identifiers, or secrets. The Actor reads its assigned input and writes one result to its assigned Apify dataset; the platform may retain inputs, outputs, and run metadata under its terms. The Actor does not forward data to an external service or echo unexpected fields. Local use: `node main.cjs --local` with one JSON object on standard input, no network.

## Use with CrewAI

Connect Drift Radar as a tool for your [CrewAI](https://crewai.com/) crew with one line, using
[`ApifyActorsTool`](https://docs.apify.com/integrations/crewai):

```python
from crewai_tools import ApifyActorsTool

drift_radar_tool = ApifyActorsTool(actor_name="merry_backrest/drift-radar-airbyte-hubspot-deals-demo")
```

Requires the `APIFY_API_TOKEN` environment variable (any Apify account token, or a prepaid token
bought at [agi.apify.com](https://agi.apify.com) without an account).

This section follows the official Apify-CrewAI pattern; we have verified the pattern and the Actor's
input contract, but have not run an end-to-end CrewAI integration test.

Example agent that audits a connector version before a migration:

```python
from crewai import Agent, Task

pipeline_auditor = Agent(
    role="Data Pipeline Auditor",
    goal="Check the exact Airbyte connector version and sync scenario against cited public reports of silently omitted records",
    backstory="Data engineer who never trusts a sync report without reconciling record counts",
    tools=[drift_radar_tool],
)

audit_task = Task(
    description="Before we approve the upgrade, check Airbyte source-shopify 3.5.1 incremental bulk streams for cited public reports of dropped records.",
    agent=pipeline_auditor,
    expected_output="One JSON finding with status, basis, cited evidence and next action, or an explicit unknown.",
)
```

The Actor call maps to its input contract:

```json
{
  "operation": "check",
  "connector": "source-shopify",
  "stream": "bulk_streams",
  "scenario": "shopify_bulk_checkpoint_omission",
  "version": "3.5.1"
}
```

Operations: `describe` (full machine-readable coverage, no fields), `check` (connector, stream,
scenario, version, optional sync_state), `check_batch` (1-20 exact targets in one run).
Historical public evidence only - no live probes, no account access, not an upgrade approval.
Coverage is readable in `distribution.json` before any run.

---
