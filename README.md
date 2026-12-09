Investigate missing records after successful Airbyte syncs. Drift Radar checks an exact connector
version and sync scenario against cited historical public reports (HubSpot, Shopify, Pardot) and
returns one JSON finding per target - or an honest `unknown`. One synchronous REST call, or a
short Apify MCP sequence (start the run, read the dataset when it has finished), no account
access, no live probes.

Ready-made checks for the three covered scenarios run as public Actor Tasks:
[HubSpot missing deals](https://apify.com/merry_backrest/drift-radar-airbyte-hubspot-deals-demo/examples/hubspot-deals-missing-check) ·
[Shopify bulk data loss](https://apify.com/merry_backrest/drift-radar-airbyte-hubspot-deals-demo/examples/shopify-bulk-data-loss-check) ·
[Pardot incremental gaps](https://apify.com/merry_backrest/drift-radar-airbyte-hubspot-deals-demo/examples/pardot-incremental-gap-check).

## Investigate missing records after successful Airbyte syncs

A successful sync does not always mean all expected records arrived. The run is green, the
destination looks complete, and only a reconciliation later shows the gap - HubSpot deals missing
after a sync, Shopify bulk streams quietly dropping records, Pardot incremental syncs skipping
whole periods of data.

When that happens, the question is narrow and concrete: *does this exact connector version, in
this exact sync scenario, have cited public reports of silently omitted records?* Drift Radar
answers that one question in one REST call (the synchronous `run-sync-get-dataset-items` endpoint),
or through Apify MCP (`call-actor` to start the run, then `get-dataset-items` once the run has
finished; check the run's status first if it is still running) - and returns one
JSON row: a cited finding, or an explicit `unknown` when its evidence does not cover the case. It
never invents a finding.

Drift Radar is a small, focused tool. It covers a documented set of connector/scenario/version
combinations (see [Supported connectors and coverage](#supported-connectors-and-coverage)) and says
`unknown` for everything else. It does not connect to your Airbyte, HubSpot, Shopify or Pardot
account, and it does not run any sync.

## Why use Drift Radar?

- **One call instead of source hunting.** The check reads a curated snapshot of cited public issue
  reports and returns a stable JSON row: `status`, `basis`, `statement`, evidence references,
  `freshness` and `next_action` (or an honest `unknown`).
- **Every non-unknown row is citable.** Each finding carries its provenance basis
  (`source_reported` / `maintainer_documented`) and links to the public issue reports it rests on,
  so your agent can show its work.
- **Honest `unknown`.** No coverage, no finding. `unknown` is never presented as compatibility.
- **Coverage is public before you pay for a single run.** The coverage catalog
  ([distribution.json](https://github.com/aderinoxun-cmd/drift-radar/blob/main/distribution.json)
  in the repository, and the `describe` operation) lists every covered connector, stream, scenario
  and version.

## Built for AI agents and automated workflows

Drift Radar is designed to be called by agents, pipelines and CI checks, not read by hand. The
intent it serves is an **Airbyte connector version check**: before a migration or an upgrade, an
agent asks "is this exact connector version reported to omit records in this exact scenario?" and
gets a cited answer.

- One synchronous REST call (`POST` with a JSON body, Bearer token) returns the dataset items
  directly; through Apify MCP, `call-actor` starts the run and `get-dataset-items` returns the rows
  once it has finished (a run-status check first if the run is still going).
- `check_batch` checks up to 20 exact targets in one run; the dataset contains one row per
  target, in input order, each echoing its exact target in `scope`.
- Structured output contract: `input_schema.json`, `output_schema.json` and `dataset_schema.json`
  in the repository.

### Use with CrewAI

Connect Drift Radar as a tool for your [CrewAI](https://crewai.com/) crew with one line, using
[`ApifyActorsTool`](https://docs.apify.com/integrations/crewai):

```python
from crewai_tools import ApifyActorsTool

drift_radar_tool = ApifyActorsTool(actor_name="merry_backrest/drift-radar-airbyte-hubspot-deals-demo")
```

Requires the `APIFY_API_TOKEN` environment variable: an Apify account token that carries the
**Run** permission for Actors (a standard token does; a scoped token must be granted it - check
your token's permissions), or a prepaid token bought at [agi.apify.com](https://agi.apify.com)
without an account.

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

This is a configuration fragment - a tool definition, an agent and a task - not a complete runnable
workflow. The integration follows Apify's documented CrewAI pattern; the exact example crew has not
been run end-to-end by us.

## Quick start

1. **See the coverage:** read
   [distribution.json](https://github.com/aderinoxun-cmd/drift-radar/blob/main/distribution.json)
   in the repository for free, or send `{"operation":"describe"}` (billed as ordinary Apify platform
   usage, like any run). `describe` returns the public coverage catalog: for every covered case,
   the platform, connector, stream, scenario, sync mode, finding code, trigger and `otherwise`
   rule, plus per-version `cases` with their required conditions, status, basis and evidence
   identifiers - and a `sources` map that resolves each evidence identifier to its public URL. The
   catalog carries no findings: full results (`statement`, evidence references, `freshness`,
   `next_action`) come only from `check` and `check_batch`.
2. **Check one exact target:**

```json
{
  "operation": "check",
  "connector": "source-hubspot",
  "stream": "deals",
  "scenario": "deals_full_refresh_overwrite_concurrent_updates",
  "version": "6.13.0"
}
```

3. **Read the result:** the synchronous REST endpoint (`run-sync-get-dataset-items`) returns an
   **array of dataset items** - one row for `check`, and one row per target for `check_batch`, in
   input order. Alternatively, read the run's default dataset via the API
   (`GET /v2/datasets/{datasetId}/items`) or MCP (`get-dataset-items`).
4. **Batch when you have a list:** `check_batch` with `targets` (1-20 objects, same fields as
   `check` plus optional `sync_state`).

## Supported connectors and coverage

Historical evidence, captured 2026-12-05 / 2026-12-07 / 2026-12-08 - a curated answer to
"Airbyte missing records" questions for the cases below. Exact identifiers matter: a row applies
only to the exact connector + stream + scenario (+ version) you send, including the required
conditions listed. Everything else returns `unknown`.

| Connector | Stream | Scenario | Covered versions | Status |
| --- | --- | --- | --- | --- |
| `source-hubspot` | `deals` | `deals_full_refresh_overwrite_concurrent_updates` (full-refresh overwrite, deals updated during the sync) | `6.13.0` | `affected` (source-reported) |
| `source-hubspot` | `deals` | same, with `sync_state: absent` | `6.14.2` | `fix_documented` (maintainer-documented; runtime not verified) |
| `source-shopify` | `bulk_streams` (`discount_codes`, `metafield_customers`, `transactions` reported) | `shopify_bulk_checkpoint_omission` (incremental, bulk job at or above `job_checkpoint_interval`) | `3.5.1`, `4.0.0` | `affected` (source-reported, two independent public reports) |
| `source-pardot` | 21 of 22 incremental streams (each named in the catalog) | `pardot_incremental_cursor_offset_gap` - the reported pattern behind "Pardot incremental sync missing data" | `1.0.65` | `affected` (source-reported, two community voices; no maintainer confirmation at capture time) |

Every covered case, per stream and with its required conditions and evidence links, is listed once -
machine-readable - in
[distribution.json](https://github.com/aderinoxun-cmd/drift-radar/blob/main/distribution.json);
that file is the single coverage catalog (no duplicate copy here).

## API, MCP and batch integration

**REST (Bearer token; an Apify account token with the Run permission for Actors, or a prepaid AGI
token; if you read the run's dataset separately instead of using the sync endpoint, the token also
needs the Read permission on that storage):**

```
POST https://api.apify.com/v2/acts/merry_backrest~drift-radar-airbyte-hubspot-deals-demo/run-sync-get-dataset-items
Authorization: Bearer <Apify API token or prepaid AGI token>
Content-Type: application/json

{"operation":"check","connector":"source-shopify","stream":"bulk_streams","scenario":"shopify_bulk_checkpoint_omission","version":"3.5.1"}
```

The response body is an array of dataset items: one item for `check`, one item per target for
`check_batch`, in input order.

**MCP:** `https://mcp.apify.com` with the same tokens as the Bearer credential (Run permission for
Actors; Read on the run's dataset when fetching results separately). Discover with
`search-actors`, inspect with `fetch-actor-details`, run with `call-actor` and read the result with
`get-dataset-items`. `call-actor` starts the run; `get-dataset-items` returns the rows once the run
has finished - a longer-running run may need to be waited for (check the run's status first if the
dataset is still empty). Calls without a token are rejected (`401`).

**Batch (one run, 1-20 targets):**

```json
{
  "operation": "check_batch",
  "targets": [
    {"connector":"source-hubspot","stream":"deals","scenario":"deals_full_refresh_overwrite_concurrent_updates","version":"6.13.0"},
    {"connector":"source-pardot","stream":"visits","scenario":"pardot_incremental_cursor_offset_gap","version":"1.0.65"}
  ]
}
```

The dataset contains one row per target, in input order. Each row stands alone and says only what
its own evidence supports; Drift Radar draws no conclusion about a set of connectors.

Only the input fields defined in `input_schema.json` exist (`operation`, `connector`, `stream`,
`scenario`, `version`, `sync_state`, `targets`); unknown fields are rejected. The Actor runs with
limited permissions (`LIMITED_PERMISSIONS`) - it cannot access the rest of your Apify account. A
token must still carry the **Run** permission for Actors to start the run, and the **Read**
permission on the run's dataset to fetch results outside the sync endpoint; not every (scoped)
token has them.

## Example input and output

A small, real sample of the output shape - two findings and one honest `unknown` from a
2026-12-08 batch run of the earlier 0.4.1 build (snapshot revision 3) - is published as
[sample-output.json](https://github.com/aderinoxun-cmd/drift-radar/blob/main/sample-output.json).
Decision fields of a covered row:

```json
{
  "snapshot_revision": 3,
  "available": true,
  "status": "affected",
  "basis": "source_reported",
  "finding_code": "silent_record_omission",
  "freshness": { "state": "historical_only", "sources_as_of": "2026-12-08T08:17:20Z", "runtime_verified_at": null, "valid_until": null }
}
```

`available` means a historical finding matches the input - it does not mean safe to deploy. In the
run result, every non-unknown row carries its full `statement`, evidence references, `freshness`
and `next_action`; `unknown` rows say so explicitly.

## Pricing and prepaid agent access

The Actor itself carries **no Drift Radar fee** - no Actor price is configured. What a run costs
is ordinary **Apify platform usage**, billed by Apify like any other Actor run.

- With an Apify account: your account's terms and quota apply.
- Without an Apify account: a prepaid token from Apify's Agent General Interface works like any
  Apify API token - no account, no subscription. Conditions per the official
  [agi.apify.com](https://agi.apify.com) documentation (checked 2026-12-08): the minimum prepaid
  amount is **$1**; a prepaid token belongs to a temporary account whose TTL is currently
  **14 days**; **unused balance is non-refundable** and expires with that account; every run and
  every MCP tool call is metered against the balance. Buy via `GET /protocols`, then e.g.
  `GET /protocols/x402/prepaid-tokens?amount={usd}&currency=usd` (protocols: x402, MPP - stablecoins
  or card through Stripe, USD only with tax added on top - and Skyfire). Send the token as
  `Authorization: Bearer <token>` to `api.apify.com` or `mcp.apify.com`. This is a description of
  the public interface, not a claim of processed transactions.
- Historical cost observation, not a price of this release - internal measurements of
  2026-12-08: on the 0.4.2 build, a single `check` cost 0.00013671 USD, a 3-target `check_batch`
  0.00009513 USD and a 2-target batch returning only `unknown` rows 0.00008598 USD of platform
  usage; on the earlier 0.4.1 build, a `describe` run cost 0.00016071 USD. Your usage depends on
  your input and Apify's pricing at run time.
- No orders, invoices, payment messages or signup forms are handled by the Actor.

## Limitations, evidence quality and privacy

- **Historical evidence only.** Sources were captured on 2026-12-05, 2026-12-07 and 2026-12-08.
  No live probes, no monitoring, no runtime validation.
- **Not an upgrade approval.** `fix_documented` and `affected` describe cited public evidence.
  Validate any change in an authorized environment before relying on it.
- **No completeness guarantee, no detection of your data.** Drift Radar cannot see your pipelines
  or confirm that your destination is missing records right now; it reports what public evidence
  says about the identifiers you send.
- **No inference beyond the exact target.** Other sync modes, other streams, account-specific
  settings and versions not listed return `unknown`.
- **Evidence quality varies by case** and is stated per row (`basis`): from a single public issue
  report to two independent reports with a local reproduction; maintainer confirmation is noted
  when it exists.
- **Privacy.** Send only public version and scenario identifiers. Do not send customer records,
  contact information, account identifiers or secrets. The Actor reads its assigned input and
  writes one result row set to its assigned Apify dataset; the platform may retain inputs, outputs
  and run metadata under its terms. The Actor forwards nothing to external services.
- **No affiliation** with Airbyte, HubSpot, Shopify or Pardot; their names identify the systems
  covered. Evidence links are references, not service offers.

## FAQ

**What does a run return?**
`describe` returns the machine-readable public coverage catalog (connector, stream, scenario,
version, status, basis, evidence identifiers with a `sources` map of their public URLs) - it
returns no findings. `check` and `check_batch` return an array of JSON dataset items: one row for
`check`, one row per target for `check_batch`. Each finding row carries `status`, `basis`,
`statement`, evidence references, `freshness` and `next_action` - or an explicit `unknown` with
`basis: no_evidence`.

**Did the `describe` contract change?**
Yes - version 0.5 changed `describe` from a full finding database to a coverage catalog: it now
returns per-case identifiers, statuses, bases and evidence identifiers (resolved to public URLs
through the `sources` map) instead of full statements. `check` and `check_batch` results are
unchanged. If your code parsed `statement` or `next_action` out of `describe`, read them from
`check`/`check_batch` instead.

**What do `unknown`, `available`, `affected` and `fix_documented` mean?**
`unknown` - no cited public evidence is captured for that exact connector, stream, scenario and
version, or a required condition of the covered case is not met (for example, the documented
HubSpot `6.14.2` fix applies only with `sync_state: absent`; with a different `sync_state` the row
returns `unknown`). It is never a finding of compatibility. `available` - a historical finding
matches the input; it does not mean safe to deploy. `affected` - cited public reports describe
silently omitted records for that exact case. `fix_documented` - the maintainer documents a fix
for that case; the runtime was not verified by us.

**How do I check several versions in one run?**
Send `check_batch` with 1-20 targets; the dataset contains one row per target, in input order.

**How do I run it without an Apify account?**
Buy a prepaid token at agi.apify.com (minimum $1, currently valid for 14 days, unused balance
non-refundable) and send it as the Bearer credential to api.apify.com or mcp.apify.com; every run
and MCP call is metered against the token's balance.

**Does Drift Radar access my Airbyte or destination account?**
No. It reads only its curated snapshot of cited public issue reports.

**Is it an upgrade approval or a data quality guarantee?**
No. It reports historical public evidence only; validate any change in an authorized environment.

**Where is the full coverage catalog?**
In `distribution.json` in the repository - readable before any run - and from the `describe`
operation.

## Use it from n8n or an MCP client

- **n8n**: import [`n8n/drift-radar-pre-migration-check.n8n.json`](https://github.com/aderinoxun-cmd/drift-radar/blob/main/n8n/drift-radar-pre-migration-check.n8n.json), create a Header Auth credential named `Apify API token (buyer)` with `Authorization: Bearer <your own Apify token>`, set connector / stream / scenario / version, run. One JSON row: a cited finding or an honest `unknown`.
- **MCP discovery without an account**: [`n8n/mcp-discovery-config.json`](https://github.com/aderinoxun-cmd/drift-radar/blob/main/n8n/mcp-discovery-config.json) (`search-actors` and `fetch-actor-details` only).
- **MCP run** (OAuth or your own token): [`n8n/mcp-run-config.json`](https://github.com/aderinoxun-cmd/drift-radar/blob/main/n8n/mcp-run-config.json).
- Sample rows: [covered case](https://github.com/aderinoxun-cmd/drift-radar/blob/main/n8n/sample-response-known.json), [unknown](https://github.com/aderinoxun-cmd/drift-radar/blob/main/n8n/sample-response-unknown.json).
- Anonymous MCP search may not return this Actor yet; use the direct Actor link: https://apify.com/merry_backrest/drift-radar-airbyte-hubspot-deals-demo
- Historical evidence only; not an upgrade approval; no access to your Airbyte account.
