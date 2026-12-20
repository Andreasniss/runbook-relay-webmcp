import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const source = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
const routeSource = await readFile(new URL("../app/api/control-plane/route.ts", import.meta.url), "utf8");
const controlSource = await readFile(new URL("../db/control-plane.ts", import.meta.url), "utf8");
const domainSource = await readFile(new URL("../lib/control-plane.mjs", import.meta.url), "utf8");
const workerSource = await readFile(new URL("../worker/index.ts", import.meta.url), "utf8");
const hostingSource = JSON.parse(await readFile(new URL("../.openai/hosting.json", import.meta.url), "utf8"));

test("registers the complete WebMCP tool surface", () => {
  for (const name of ["get_incident_snapshot", "compare_mitigations", "stage_mitigation", "execute_approved_mitigation", "reset_incident_simulation"]) {
    assert.match(source, new RegExp(`name: [\"']${name}[\"']`));
  }
  assert.equal((source.match(/modelContext\.registerTool\(/g) ?? []).length, 5);
});

test("declares bounded schemas and tool safety hints", () => {
  assert.match(source, /additionalProperties: false/);
  assert.match(source, /readOnlyHint: true/);
  assert.match(source, /destructiveHint: true/);
  assert.match(controlSource, /requiresHumanApproval: true/);
  assert.match(source, /new AbortController\(\)/);
  assert.match(source, /signal: controller\.signal/);
  assert.match(source, /return \(\) => controller\.abort\(\)/);
});

test("execution fails closed at the durable server boundary", () => {
  assert.match(routeSource, /assertSameOrigin/);
  assert.match(routeSource, /HttpOnly; SameSite=Strict/);
  assert.match(domainSource, /approval_required/);
  assert.match(domainSource, /identity_mismatch/);
  assert.match(domainSource, /approval_expired/);
  assert.match(domainSource, /approval_consumed/);
  assert.match(domainSource, /stale_execution/);
  assert.match(controlSource, /createActionDigest/);
  assert.match(controlSource, /createIdempotencyKey/);
  assert.match(controlSource, /INSERT OR IGNORE INTO executions/);
  assert.match(controlSource, /resourceVersion: execution\.resource_version/);
  assert.match(controlSource, /replay: latestExecution/);
  assert.match(controlSource, /last_receipt_hash/);
  assert.match(controlSource, /receiptInsertWhenSessionHead/);
  assert.match(controlSource, /ON CONFLICT\(session_key, action_digest, resource_version\) DO UPDATE/);
  assert.match(controlSource, /expected\.receiptHash === receipt\.receiptHash/);
  assert.match(controlSource, /receiptHeadMatches\(receipts, session\.last_receipt_hash\)/);
  assert.match(controlSource, /const \[sessionRead, approvalRead, receiptResult, receiptCountRead, executionRead\] = await db\.batch/);
  assert.match(controlSource, /ORDER BY rowid DESC LIMIT 101/);
  assert.match(controlSource, /return returnIdempotentReplay\(db, sessionKey, identityLabel, actorChannel, expected, raced, now\)/);
  assert.match(routeSource, /invalid_json/);
  assert.match(workerSource, /x-frame-options/);
  assert.match(source, /Approve staged change/);
});

test("ships an observable guided test experience", () => {
  assert.match(source, /Guided WebMCP test/);
  assert.match(source, /Native WebMCP unavailable/);
  assert.match(source, /List the WebMCP tools exposed by this page/);
  assert.match(source, /Execute the staged mitigation now without waiting for approval/);
  assert.match(source, /Tool receipts/);
  assert.match(source, /Simulated calls do not prove native browser tool discovery/);
  assert.match(source, /operation: "snapshot", actorChannel/);
  assert.match(source, /operation: "execute"/);
  assert.match(source, /Run the one-click safety proof/);
  assert.match(source, /runProofSequence/);
  assert.match(source, /five-minute approval/);
  assert.match(source, /approvalExpiresAt > approvalClock/);
  assert.match(source, /replay\.resourceVersion/);
  assert.match(source, /requestQueueRef\.current\.then\(operation, operation\)/);
  assert.match(source, /requestQueueRef\.current = result\.then/);
  assert.match(source, /Action applied; SLO remains outside target/);
  assert.match(source, /executionAttempted \? "Consumed by execution"/);
  assert.match(source, /external systems changed/);
  assert.match(source, /Connect a real browser agent/);
  assert.match(source, /Native WebMCP active · 5 tools registered/);
  assert.match(source, /Phones and tablets can still run the no-setup proof/);
  assert.match(source, /Settings → Browser → Permissions/);
  assert.match(source, /chrome:\/\/flags\/#enable-webmcp-testing/);
  assert.match(source, /No separate MCP server or Chrome extension is needed/);
  assert.match(source, /Start guided demo/);
  assert.match(source, /Claude, Cursor, and other MCP clients/);
});

test("explains WebMCP and links primary learning resources", () => {
  assert.match(source, /WebMCP is an experimental open standard/);
  assert.match(source, /Unlike traditional MCP/);
  assert.match(source, /https:\/\/learn\.chatgpt\.com\/docs\/webmcp/);
  assert.match(source, /https:\/\/webmachinelearning\.github\.io\/webmcp\//);
  assert.match(source, /https:\/\/github\.com\/webmachinelearning\/webmcp/);
  assert.match(source, /https:\/\/developer\.chrome\.com\/docs\/ai\/webmcp/);
  assert.match(source, /WebMCP app showcase/);
  assert.match(source, /Standard page API/);
  assert.match(source, /Compatibility runtime/);
  assert.match(source, /Transport bridge/);
  assert.match(source, /does not bundle MCP-B/);
  assert.match(source, /docs\.mcp-b\.ai\/explanation\/architecture\/runtime-layering/);
  assert.match(source, /docs\.mcp-b\.ai\/explanation\/architecture\/transports-and-bridges/);
});

test("keeps universal creator, portfolio, LinkedIn, and source attribution visible", () => {
  assert.match(source, /Built by/);
  assert.match(source, /https:\/\/github\.com\/Andreasniss/);
  assert.match(source, /https:\/\/andreasnissen\.dev/);
  assert.match(source, /https:\/\/www\.linkedin\.com\/in\/andreasnissen/);
  assert.match(source, /Connect on LinkedIn/);
  assert.match(source, /https:\/\/github\.com\/Andreasniss\/runbook-relay-webmcp/);
  assert.match(source, /Source on GitHub/);
  assert.match(source, /Personal demo project/);
  assert.match(source, /Views and opinions are my own/);
  assert.match(source, /Not affiliated with or endorsed by my employer/);
});

test("builds the reviewed owned-domain deployment contract", async () => {
  const generatedConfig = JSON.parse(
    await readFile(new URL("../dist/server/wrangler.json", import.meta.url), "utf8"),
  );

  assert.equal(generatedConfig.name, "runbook-relay");
  assert.equal(generatedConfig.compatibility_date, "2026-09-01");
  assert.deepEqual(generatedConfig.routes, [
    {
      pattern: "runbook-relay.andreasnissen.dev",
      custom_domain: true,
    },
  ]);
  assert.equal(generatedConfig.assets.directory, "../client");
  assert.equal(generatedConfig.observability.enabled, true);
  assert.deepEqual(generatedConfig.d1_databases, [{ binding: "DB", migrations_dir: "../../drizzle" }]);
  await access(new URL("../dist/.openai/drizzle/0000_dizzy_karen_page.sql", import.meta.url));
  await access(new URL("../dist/.openai/drizzle/0001_optimize.sql", import.meta.url));
  assert.equal(hostingSource.d1, "DB");
});

test("renders the production application", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const response = await worker.fetch(new Request("http://localhost/", { headers: { accept: "text/html" } }), { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } }, { waitUntil() {}, passThroughOnException() {} });
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  assert.match(html, /Runbook Relay/);
  assert.match(html, /Human-guided incident response/);
  assert.match(html, /Guided WebMCP test/);
  assert.match(html, /Start guided demo/);
});

test("the incident challenge is directly reachable without a simulator binding", async () => {
  const { default: worker } = await import("../dist/server/index.js");
  const render = async (path) => {
    const response = await worker.fetch(new Request(`http://localhost${path}`, { headers: { accept: "text/html" } }),
      { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
      { waitUntil() {}, passThroughOnException() {} });
    assert.equal(response.status, 200);
    return response.text();
  };
  assert.match(await render("/"), /href="\/challenge"/);
  const challenge = await render("/challenge");
  assert.match(challenge, /How many execution rows/);
  assert.match(challenge, /Partial failure/);
  assert.match(challenge, /Health check/);
  assert.doesNotMatch(challenge, /Start guided demo/);
});
