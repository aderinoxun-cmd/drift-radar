# Drift Radar - public distribution

Drift Radar checks an exact Airbyte connector version and sync scenario against cited historical
public reports of silently omitted records. One synchronous REST call (or a short Apify MCP
sequence) returns one JSON row per target: a cited finding, or an explicit `unknown`.

## describe (coverage catalog)

`describe` returns the public coverage catalog, not findings. For every covered case it lists the
platform, connector, stream, scenario, sync mode, finding code, trigger and `otherwise` rule, plus
per-version `cases` with their required conditions, status, basis and evidence identifiers, and a
`sources` map that resolves each evidence identifier to its public URL. Full findings
(`statement`, evidence references, `freshness`, `next_action`) come only from `check` and
`check_batch`.

| Connector | Stream | Scenario | Sync mode | Trigger | Covered versions (status, basis, evidence ids) |
| --- | --- | --- | --- | --- | --- |
| source-hubspot | deals | deals_full_refresh_overwrite_concurrent_updates | full_refresh_overwrite | Existing deals are updated during the sync. | 6.13.0 (affected, source_reported, ab-issue-91051); 6.14.2 (fix_documented, maintainer_documented, requires {"sync_state":"absent"}, ab-hubspot-changelog-6-14-2) |
| source-shopify | bulk_streams | shopify_bulk_checkpoint_omission | incremental | A bulk job finishes with objectCount >= job_checkpoint_interval between two polls; the connector cancels, emits zero records and advances state. | 3.5.1 (affected, source_reported, ab-issue-85372); 4.0.0 (affected, source_reported, ab-issue-85372) |
| source-pardot | campaigns | pardot_incremental_cursor_offset_gap | incremental | Incremental sync whose manifest datetime_format hard-codes the offset -12:00 (21 of the 22 incremental streams). | 1.0.65 (affected, source_reported, ab-issue-93964) |
| source-pardot | list_membership | pardot_incremental_cursor_offset_gap | incremental | Incremental sync whose manifest datetime_format hard-codes the offset -12:00 (21 of the 22 incremental streams). | 1.0.65 (affected, source_reported, ab-issue-93964) |
| source-pardot | lists | pardot_incremental_cursor_offset_gap | incremental | Incremental sync whose manifest datetime_format hard-codes the offset -12:00 (21 of the 22 incremental streams). | 1.0.65 (affected, source_reported, ab-issue-93964) |
| source-pardot | prospects | pardot_incremental_cursor_offset_gap | incremental | Incremental sync whose manifest datetime_format hard-codes the offset -12:00 (21 of the 22 incremental streams). | 1.0.65 (affected, source_reported, ab-issue-93964) |
| source-pardot | users | pardot_incremental_cursor_offset_gap | incremental | Incremental sync whose manifest datetime_format hard-codes the offset -12:00 (21 of the 22 incremental streams). | 1.0.65 (affected, source_reported, ab-issue-93964) |
| source-pardot | visitor_activities | pardot_incremental_cursor_offset_gap | incremental | Incremental sync whose manifest datetime_format hard-codes the offset -12:00 (21 of the 22 incremental streams). | 1.0.65 (affected, source_reported, ab-issue-93964) |
| source-pardot | visitors | pardot_incremental_cursor_offset_gap | incremental | Incremental sync whose manifest datetime_format hard-codes the offset -12:00 (21 of the 22 incremental streams). | 1.0.65 (affected, source_reported, ab-issue-93964) |
| source-pardot | visits | pardot_incremental_cursor_offset_gap | incremental | Incremental sync whose manifest datetime_format hard-codes the offset -12:00 (21 of the 22 incremental streams). | 1.0.65 (affected, source_reported, ab-issue-93964) |
| source-pardot | emails | pardot_incremental_cursor_offset_gap | incremental | Incremental sync whose manifest datetime_format hard-codes the offset -12:00 (21 of the 22 incremental streams). | 1.0.65 (affected, source_reported, ab-issue-93964) |
| source-pardot | engagement_studio_programs | pardot_incremental_cursor_offset_gap | incremental | Incremental sync whose manifest datetime_format hard-codes the offset -12:00 (21 of the 22 incremental streams). | 1.0.65 (affected, source_reported, ab-issue-93964) |
| source-pardot | folder_contents | pardot_incremental_cursor_offset_gap | incremental | Incremental sync whose manifest datetime_format hard-codes the offset -12:00 (21 of the 22 incremental streams). | 1.0.65 (affected, source_reported, ab-issue-93964) |
| source-pardot | form_fields | pardot_incremental_cursor_offset_gap | incremental | Incremental sync whose manifest datetime_format hard-codes the offset -12:00 (21 of the 22 incremental streams). | 1.0.65 (affected, source_reported, ab-issue-93964) |
| source-pardot | landing_pages | pardot_incremental_cursor_offset_gap | incremental | Incremental sync whose manifest datetime_format hard-codes the offset -12:00 (21 of the 22 incremental streams). | 1.0.65 (affected, source_reported, ab-issue-93964) |
| source-pardot | lifecycle_stages | pardot_incremental_cursor_offset_gap | incremental | Incremental sync whose manifest datetime_format hard-codes the offset -12:00 (21 of the 22 incremental streams). | 1.0.65 (affected, source_reported, ab-issue-93964) |
| source-pardot | lifecycle_histories | pardot_incremental_cursor_offset_gap | incremental | Incremental sync whose manifest datetime_format hard-codes the offset -12:00 (21 of the 22 incremental streams). | 1.0.65 (affected, source_reported, ab-issue-93964) |
| source-pardot | list_emails | pardot_incremental_cursor_offset_gap | incremental | Incremental sync whose manifest datetime_format hard-codes the offset -12:00 (21 of the 22 incremental streams). | 1.0.65 (affected, source_reported, ab-issue-93964) |
| source-pardot | opportunities | pardot_incremental_cursor_offset_gap | incremental | Incremental sync whose manifest datetime_format hard-codes the offset -12:00 (21 of the 22 incremental streams). | 1.0.65 (affected, source_reported, ab-issue-93964) |
| source-pardot | tags | pardot_incremental_cursor_offset_gap | incremental | Incremental sync whose manifest datetime_format hard-codes the offset -12:00 (21 of the 22 incremental streams). | 1.0.65 (affected, source_reported, ab-issue-93964) |
| source-pardot | visitor_page_views | pardot_incremental_cursor_offset_gap | incremental | Incremental sync whose manifest datetime_format hard-codes the offset -12:00 (21 of the 22 incremental streams). | 1.0.65 (affected, source_reported, ab-issue-93964) |
| source-pardot | custom_fields | pardot_incremental_cursor_offset_gap | incremental | Incremental sync whose manifest datetime_format hard-codes the offset -12:00 (21 of the 22 incremental streams). | 1.0.65 (affected, source_reported, ab-issue-93964) |
| source-pardot | dynamic_contents | pardot_incremental_cursor_offset_gap | incremental | Incremental sync whose manifest datetime_format hard-codes the offset -12:00 (21 of the 22 incremental streams). | 1.0.65 (affected, source_reported, ab-issue-93964) |

| Source id | Kind | URL |
| --- | --- | --- |
| ab-issue-91051 | issue_report | https://github.com/airbytehq/airbyte/issues/91051 |
| ab-hubspot-changelog-6-14-2 | release_note | https://github.com/airbytehq/airbyte/blob/master/docs/integrations/sources/hubspot.md |
| ab-issue-85372 | issue_report | https://github.com/airbytehq/airbyte/issues/85372 |
| ab-issue-93964 | issue_report | https://github.com/airbytehq/airbyte/issues/93964 |

## Agent instructions

- Send only public version and scenario identifiers; unknown input fields are rejected.
- `check` returns one row; `check_batch` returns one row per target, in input order, each echoing
  its exact target in `scope`.
- Through Apify MCP: `call-actor` starts the run, `get-dataset-items` returns the rows after the run
  has finished; check the run's status first if it is still running.
- Historical evidence only: no live probes, no monitoring, no runtime validation, no completeness
  guarantee, not an upgrade approval. `unknown` is never a finding of compatibility.
- Do not send customer records, contact information, account identifiers or secrets.
