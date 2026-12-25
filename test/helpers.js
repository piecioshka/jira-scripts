const http = require("node:http");
const path = require("node:path");
const { spawn } = require("node:child_process");

const BIN_DIR = path.join(__dirname, "..", "bin");

/**
 * Start a fake Jira server which records requests and always sends the given response.
 */
async function startFakeJira({ status = 200, body = "{}" } = {}) {
  const requests = [];
  const server = http.createServer((req, res) => {
    let data = "";
    req.on("data", (chunk) => (data += chunk));
    req.on("end", () => {
      requests.push({
        method: req.method,
        url: req.url,
        body: data ? JSON.parse(data) : undefined,
      });
      res.writeHead(status);
      res.end(body);
    });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    url: `http://127.0.0.1:${server.address().port}`,
    requests,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

/**
 * Run a script from `bin/` against the given Jira URL.
 */
function runScript(name, args, jiraUrl, extraEnv = {}) {
  const env = {
    ...process.env,
    JIRA_URL: jiraUrl,
    JIRA_API_TOKEN: "test-token",
    JIRA_PROJECT_KEY: "PROJ",
    ...extraEnv,
  };
  delete env.DEBUG;

  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [path.join(BIN_DIR, name), ...args], {
      env,
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (chunk) => (stdout += chunk));
    child.stderr.on("data", (chunk) => (stderr += chunk));
    child.on("error", reject);
    child.on("close", (code) => resolve({ code, stdout, stderr }));
  });
}

module.exports = { BIN_DIR, startFakeJira, runScript };
