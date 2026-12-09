// Local verification for the Drift Radar n8n workflow (no n8n runtime needed).
// Checks: workflow JSON structure, node code compiles, request mapping against the
// published input schema, and result mapping for known / unknown / error responses.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const p = (f) => join(here, f);
const read = (f) => readFileSync(p(f), 'utf8');

let pass = 0;
let fail = 0;
const failures = [];
function check(name, cond, detail = '') {
  if (cond) { pass++; console.log('PASS ' + name); }
  else { fail++; failures.push(name + (detail ? ' :: ' + detail : '')); console.log('FAIL ' + name + (detail ? ' :: ' + detail : '')); }
}

// ---------- 1. workflow structure ----------
const wf = JSON.parse(read('drift-radar-pre-migration-check.n8n.json'));
check('workflow has name', typeof wf.name === 'string' && wf.name.length > 0);
check('workflow is inactive', wf.active === false);
check('workflow has nodes', Array.isArray(wf.nodes) && wf.nodes.length === 10, 'nodes=' + (wf.nodes || []).length);

const names = wf.nodes.map((n) => n.name);
check('node names unique', new Set(names).size === names.length);
const ids = wf.nodes.map((n) => n.id);
check('node ids unique', new Set(ids).size === ids.length);
for (const n of wf.nodes) {
  check('node fields ' + n.name, !!n.type && n.typeVersion != null && Array.isArray(n.position) && n.position.length === 2);
}
const byName = Object.fromEntries(wf.nodes.map((n) => [n.name, n]));

// connections reference existing nodes
let connOk = true;
const connDetail = [];
for (const [src, spec] of Object.entries(wf.connections || {})) {
  if (!byName[src]) { connOk = false; connDetail.push('missing source ' + src); }
  for (const group of (spec.main || [])) {
    for (const c of group) {
      if (!byName[c.node]) { connOk = false; connDetail.push('missing target ' + c.node); }
    }
  }
}
check('connections reference existing nodes', connOk, connDetail.join('; '));

// linear path: start -> target -> build -> http -> map -> if
const chain = ['Start here', 'Target (edit me)', 'Build Apify input', 'Apify run-sync check', 'Map result', 'Historical finding?'];
const nextOf = (name) => {
  const g = (wf.connections[name] || {}).main || [];
  return (g[0] || []).map((c) => c.node);
};
for (let i = 0; i < chain.length - 1; i++) {
  check('chain ' + chain[i] + ' -> ' + chain[i + 1], nextOf(chain[i]).includes(chain[i + 1]));
}
check('IF has two branches', ((wf.connections['Historical finding?'] || {}).main || []).length === 2);

// no secrets in any parameter
const raw = read('drift-radar-pre-migration-check.n8n.json');
const secretPatterns = [/apify_api_[A-Za-z0-9]+/, /\bsk-[A-Za-z0-9]{8,}/, /Bearer\s+[A-Za-z0-9._-]{10,}/];
check('no token-like strings in workflow', secretPatterns.every((r) => !r.test(raw)));
check('HTTP node uses a buyer credential, none embedded', !('credentials' in byName['Apify run-sync check']));
check('HTTP node is generic header auth', byName['Apify run-sync check'].parameters.genericAuthType === 'httpHeaderAuth');
check('HTTP node posts to run-sync endpoint', byName['Apify run-sync check'].parameters.method === 'POST' && byName['Apify run-sync check'].parameters.url === 'https://api.apify.com/v2/acts/merry_backrest~drift-radar-airbyte-hubspot-deals-demo/run-sync-get-dataset-items');

// ---------- 2. compile + run node code ----------
const codeNodes = wf.nodes.filter((n) => n.type === 'n8n-nodes-base.code');
check('exactly three code nodes', codeNodes.length === 3, 'found=' + codeNodes.length);
for (const n of codeNodes) {
  try { new Function('$input', n.parameters.jsCode); pass++; console.log('PASS compiles ' + n.name); }
  catch (e) { fail++; failures.push('compiles ' + n.name + ' :: ' + e.message); console.log('FAIL compiles ' + n.name + ' :: ' + e.message); }
}
const runNode = (name, items) => {
  const fn = new Function('$input', byName[name].parameters.jsCode);
  const $input = { all: () => items, first: () => items[0] };
  return fn($input);
};

// ---------- 3. request mapping against published input schema ----------
const schema = JSON.parse(readFileSync(join(here, 'input_schema-0.5.1.json'), 'utf8'));
const targetOut = runNode('Target (edit me)', [{ json: {} }]);
check('target node returns one item', targetOut.length === 1);
const target = targetOut[0].json;
check('default target is the HubSpot known case', target.connector === 'source-hubspot' && target.version === '6.13.0' && target.stream === 'deals' && target.scenario === 'deals_full_refresh_overwrite_concurrent_updates');

const built = runNode('Build Apify input', [{ json: target }])[0].json.payload;
check('payload has operation=check', built.operation === 'check');
check('payload omits empty sync_state', !('sync_state' in built));
check('payload keys are schema keys only', Object.keys(built).every((k) => k in schema.properties));
check('payload operation is an allowed enum', schema.properties.operation.enum.includes(built.operation));

// explicit sync_state is passed through when set
const withState = runNode('Build Apify input', [{ json: { ...target, version: '6.14.2', sync_state: 'absent' } }])[0].json.payload;
check('sync_state passed when provided', withState.sync_state === 'absent');
check('sync_state is an allowed enum', schema.properties.sync_state.enum.includes(withState.sync_state));

// check_batch is explicitly out of scope: the workflow must fail closed, not send a malformed payload
let batchRejected = false;
let batchMessage = '';
try {
  runNode('Build Apify input', [{ json: { operation: 'check_batch', connector: 'source-shopify', stream: 'bulk_streams', scenario: 'shopify_bulk_checkpoint_omission', version: '3.5.1' } }]);
} catch (e) { batchRejected = true; batchMessage = e.message; }
check('check_batch is rejected with a clear message', batchRejected && /check_batch/.test(batchMessage), batchMessage);

// ---------- 4. result mapping ----------
const known = JSON.parse(read('sample-response-known.json'));
const unknown = JSON.parse(read('sample-response-unknown.json'));

const knownMap = runNode('Map result', known.map((r) => ({ json: r })))[0].json;
check('known -> outcome finding', knownMap.outcome === 'finding', JSON.stringify(knownMap).slice(0, 120));
check('known -> status affected', knownMap.status === 'affected');
check('known -> evidence url present', knownMap.evidence_urls.length === 1 && knownMap.evidence_urls[0].startsWith('https://github.com/airbytehq/airbyte/issues/91051'));
check('known -> statement and next_action kept', knownMap.statement.length > 0 && knownMap.next_action.length > 0);
check('known -> scope echoed', knownMap.scope.version === '6.13.0' && knownMap.scope.connector === 'source-hubspot');

const unknownMap = runNode('Map result', unknown.map((r) => ({ json: r })))[0].json;
check('unknown -> outcome unknown', unknownMap.outcome === 'unknown');
check('unknown -> available false', unknownMap.available === false);
check('unknown -> basis no_evidence', unknownMap.basis === 'no_evidence');
check('unknown -> evidence empty', unknownMap.evidence_urls.length === 0);
check('unknown -> statement empty (no invented claim)', unknownMap.statement === '');

const errMap = runNode('Map result', [{ json: { error: { message: 'Unauthorized', status: 401 } } }])[0].json;
check('error -> outcome error', errMap.outcome === 'error' && /Unauthorized/.test(errMap.message));

const bodyWrapped = runNode('Map result', [{ json: { body: known } }])[0].json;
check('array in body is unwrapped', bodyWrapped.outcome === 'finding');

const noRow = runNode('Map result', [{ json: [] }])[0].json;
check('empty response -> error, not a fake finding', noRow.outcome === 'error');

// ---------- 5. MCP configs: anonymous discovery vs buyer auth ----------
const disco = JSON.parse(read('mcp-discovery-config.json'));
const runcfg = JSON.parse(read('mcp-run-config.json'));
const dsrv = disco.mcpServers['apify-discovery'];
const rsrv = runcfg.mcpServers['apify'];
check('discovery config uses the anonymous tool subset', dsrv.url === 'https://mcp.apify.com?tools=search-actors,fetch-actor-details');
check('discovery config has no auth header', !('headers' in dsrv));
check('discovery config has no credentials', !JSON.stringify(disco).match(/apify_api_|Bearer\s+[A-Za-z0-9]/));
check('run config points at default endpoint', rsrv.url === 'https://mcp.apify.com');
check('run config stores no token (OAuth default)', !('headers' in rsrv) && !JSON.stringify(runcfg).match(/apify_api_|Bearer\s+[A-Za-z0-9]/));
check('run config recommends OAuth first (no inline secret)', rsrv.type === 'http');

// ---------- 6. samples shape ----------
for (const [label, rows] of [['known', known], ['unknown', unknown]]) {
  check('sample ' + label + ' is an array of one row', Array.isArray(rows) && rows.length === 1);
  const r = rows[0];
  for (const f of ['product', 'schema_version', 'snapshot_revision', 'status', 'available', 'basis', 'scope']) {
    check('sample ' + label + ' has ' + f, f in r);
  }
  check('sample ' + label + ' freshness is historical_only', r.freshness && r.freshness.state === 'historical_only');
}

// ---------- summary ----------
console.log('\n' + pass + ' passed, ' + fail + ' failed');
if (fail) { console.log('FAILURES:\n' + failures.join('\n')); process.exit(1); }
