# Drift Radar - n8n workflow and MCP setup

Use the published Drift Radar Actor to check one exact Airbyte connector version and sync scenario
before a migration. The result is one JSON row: a cited public finding, or an honest `unknown`.

Historical evidence only. Not an upgrade approval. No access to your Airbyte account.

## Files

| File | Purpose |
| --- | --- |
| `drift-radar-pre-migration-check.n8n.json` | importable n8n workflow (single check) |
| `mcp-discovery-config.json` | anonymous MCP discovery (no token) |
| `mcp-run-config.json` | MCP endpoint for running (OAuth on first connect) |
| `sample-response-known.json` | example row: covered case (HubSpot deals 6.13.0) |
| `sample-response-unknown.json` | example row: `unknown` (Pardot visits 1.0.64) |
| `input_schema-0.5.1.json` | published input schema used by the local test |
| `verify-workflow.mjs` | local structural and mapping test (`node verify-workflow.mjs`) |

The samples are illustrative rows derived from the published sample output, not new runs.

## n8n: import and run

1. **Workflows → Import from File** and pick `drift-radar-pre-migration-check.n8n.json`.
2. Create a **Header Auth** credential named `Apify API token (buyer)`:
   - Header name: `Authorization`
   - Header value: `Bearer <your own Apify token>`
   Then select it on the **Apify run-sync check** node. No token is stored in the imported file.
3. In **Target (edit me)** set `connector`, `stream`, `scenario`, `version` (and `sync_state` only if needed),
   then run the workflow.

The workflow supports `operation=check` only. For `check_batch` (1-20 targets), call the REST endpoint
directly; the workflow stops with a clear error instead of sending a malformed body.

## MCP: discovery without an account

```json
{
  "mcpServers": {
    "apify-discovery": {
      "type": "http",
      "url": "https://mcp.apify.com?tools=search-actors,fetch-actor-details"
    }
  }
}
```

The `tools` parameter lists only discovery tools, so the endpoint answers anonymously. The default
endpoint `https://mcp.apify.com` requires authentication and returns 401 without it.

Anonymous search may not return this Actor yet; use the direct Actor link:
https://apify.com/merry_backrest/drift-radar-airbyte-hubspot-deals-demo

To run an Actor over MCP, use the default endpoint with OAuth on first connect, or add a header
`Authorization: Bearer <your own Apify token>`.

## Expected result

| Input | `outcome` | `status` | `available` |
| --- | --- | --- | --- |
| HubSpot deals 6.13.0 | `finding` | `affected` | `true` |
| Pardot visits 1.0.64 | `unknown` | `unknown` | `false` |

An HTTP error or an empty response produces `outcome=error`, never a fabricated finding.

## Verification

```
node verify-workflow.mjs
```

Checks the workflow JSON, node code, request mapping against the published input schema, result mapping
for finding / unknown / error / empty response, and both MCP configs.

Not covered: a real n8n import (no n8n runtime here) and a live Actor call.

## Limits

- Historical evidence only; no monitoring, no SLA, no completeness guarantee.
- `unknown` means no matching evidence, not compatibility.
- The Actor is free today; Apify platform usage may apply to your account.
