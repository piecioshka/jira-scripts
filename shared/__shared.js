const debug = require("debug");

const console = {
  debug: debug("jira-scripts:debug"),
};

async function makeRequest(url, token, options) {
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    ...options,
  });
  // fetch() rejects only on network failures, so HTTP errors need a check
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`${describeResponse(response, url, options)}\n${body}`);
  }
  return response;
}

function describeResponse(response, url, { method }) {
  return `${method} ${url} responded with ${response.status} ${response.statusText}`.trim();
}

async function makeJsonRequest(url, token, options) {
  const response = await makeRequest(url, token, options);
  const body = await response.text();
  try {
    return JSON.parse(body);
  } catch {
    const summary = describeResponse(response, url, options);
    throw new Error(`${summary}, but the body is not valid JSON`);
  }
}

async function makeJsonPostRequest(url, token, payload) {
  console.debug(`[REQUEST] POST ${url}`, JSON.stringify({ payload }, null, 2));
  return await makeJsonRequest(url, token, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

async function makeJsonGetRequest(url, token) {
  console.debug(`[REQUEST] GET ${url}`);
  return await makeJsonRequest(url, token, {
    method: "GET",
  });
}

async function makePutRequest(url, token, payload) {
  console.debug(`[REQUEST] PUT ${url}`, JSON.stringify({ payload }, null, 2));
  return await makeRequest(url, token, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

/**
 * Parse custom fields from command line arguments
 * @param {string|string[]} customFieldInputs - Custom field input(s) in format "key=value"
 * @returns {Object} Object with custom field keys and values
 * @throws {Error} When an input is not in format "key=value"
 */
function parseCustomFields(customFieldInputs) {
  const customFields = /** @type {Record<string, string>} */ ({});
  if (customFieldInputs) {
    const inputs = Array.isArray(customFieldInputs)
      ? customFieldInputs
      : [customFieldInputs];
    inputs.forEach((input) => {
      // Only the first "=" separates the key, the value may contain more
      const separatorIndex = input.indexOf("=");
      if (separatorIndex < 1) {
        throw new Error(`Invalid custom field "${input}", expected key=value`);
      }
      const key = input.slice(0, separatorIndex);
      customFields[key] = input.slice(separatorIndex + 1);
    });
  }
  return customFields;
}

module.exports = {
  makeJsonPostRequest,
  makeJsonGetRequest,
  makePutRequest,
  parseCustomFields,
};
