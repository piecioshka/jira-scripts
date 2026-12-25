const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { BIN_DIR, startFakeJira, runScript } = require("./helpers");

const CREATED = { status: 201, body: '{"key":"PROJ-1"}' };
const UPDATED = { status: 204, body: "" };

async function run(t, response, name, args) {
  const jira = await startFakeJira(response);
  t.after(() => jira.close());
  const result = await runScript(name, args, jira.url);
  return { ...result, requests: jira.requests };
}

for (const name of fs.readdirSync(BIN_DIR)) {
  test(`${name} has valid syntax`, () => {
    const file = path.join(BIN_DIR, name);
    const { status, stderr } = spawnSync(process.execPath, ["--check", file]);
    assert.equal(status, 0, String(stderr));
  });
}

const COMMANDS = [
  ["get-jira-issue", ["PROJ-1"]],
  ["get-jira-tokens", []],
  ["new-jira-issue", ["Title"]],
  ["update-jira-issue", ["PROJ-1", "-s", "Title"]],
];

for (const [name, args] of COMMANDS) {
  test(`${name} reports an HTTP error on stderr and exits with 1`, async (t) => {
    const response = {
      status: 404,
      body: '{"errorMessages":["No such issue"]}',
    };
    const { code, stdout, stderr } = await run(t, response, name, args);
    assert.equal(code, 1);
    assert.equal(stdout, "");
    assert.match(stderr, /404/);
    assert.match(stderr, /No such issue/);
  });
}

for (const status of [200, 502]) {
  test(`HTML response with status ${status} is reported with status and URL`, async (t) => {
    const response = { status, body: "<html>Proxy page</html>" };
    const result = await run(t, response, "get-jira-issue", ["PROJ-1"]);
    assert.equal(result.code, 1);
    assert.match(result.stderr, new RegExp(String(status)));
    assert.match(result.stderr, /\/rest\/api\/2\/issue\/PROJ-1/);
  });
}

test("get-jira-issue prints the issue as JSON", async (t) => {
  const response = { body: '{"key":"PROJ-1"}' };
  const result = await run(t, response, "get-jira-issue", ["PROJ-1"]);
  assert.equal(result.code, 0);
  assert.deepEqual(JSON.parse(result.stdout), { key: "PROJ-1" });
});

test("get-jira-tokens prints the tokens", async (t) => {
  const response = { body: '[{"name":"my-token"}]' };
  const result = await run(t, response, "get-jira-tokens", []);
  assert.equal(result.code, 0);
  assert.match(result.stdout, /my-token/);
});

test("new-jira-issue keeps '=' inside a custom field value", async (t) => {
  const args = ["Title", "-c", "customfield_1=https://example.com/?a=b&c=d"];
  const result = await run(t, CREATED, "new-jira-issue", args);
  assert.equal(result.code, 0);
  assert.equal(
    result.requests[0].body.fields.customfield_1,
    "https://example.com/?a=b&c=d",
  );
});

for (const input of ["5", "customfield_1", "=value"]) {
  test(`new-jira-issue rejects malformed custom field "${input}"`, async (t) => {
    const args = ["Title", "-c", input];
    const result = await run(t, CREATED, "new-jira-issue", args);
    assert.equal(result.code, 1);
    assert.match(result.stderr, /^Invalid custom field.*\n$/);
    assert.equal(result.requests.length, 0);
  });
}

test("new-jira-issue sends a numeric title as a string", async (t) => {
  const result = await run(t, CREATED, "new-jira-issue", ["0123"]);
  assert.equal(result.code, 0);
  assert.equal(result.requests[0].body.fields.summary, "0123");
});

test("update-jira-issue sends only the given fields", async (t) => {
  const args = ["PROJ-1", "-s", "New title", "-l", "a,b"];
  const result = await run(t, UPDATED, "update-jira-issue", args);
  assert.equal(result.code, 0);
  assert.match(result.stdout, /updated successfully/);
  assert.deepEqual(result.requests, [
    {
      method: "PUT",
      url: "/rest/api/2/issue/PROJ-1",
      body: { fields: { summary: "New title", labels: ["a", "b"] } },
    },
  ]);
});

test("update-jira-issue clears labels when given an empty value", async (t) => {
  const args = ["PROJ-1", "-l", ""];
  const result = await run(t, UPDATED, "update-jira-issue", args);
  assert.equal(result.code, 0);
  assert.deepEqual(result.requests[0].body, { fields: { labels: [] } });
});

test("update-jira-issue refuses to run without any changes", async (t) => {
  const result = await run(t, UPDATED, "update-jira-issue", ["PROJ-1"]);
  assert.equal(result.code, 1);
  assert.match(result.stderr, /^Nothing to update.*\n$/);
  assert.equal(result.requests.length, 0);
});
