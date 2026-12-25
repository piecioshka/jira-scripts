const path = require("path");
const dotenv = require("dotenv");

const ENV_PATH = path.join(__dirname, "..", ".env");

/**
 * Read required variables from the environment or the `.env` file.
 * @param {string[]} names
 * @returns {Record<string, string>}
 */
function loadEnv(names) {
  dotenv.config({ quiet: true, path: ENV_PATH });
  const missing = names.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    throw new Error(`Missing ${missing.join(", ")} in .env file`);
  }
  return Object.fromEntries(names.map((name) => [name, process.env[name]]));
}

/**
 * Run a command: print the usage when asked for help or when the required
 * argument is missing, and turn any error into a message and exit code 1.
 * @param {Object} command
 * @param {string} command.usage
 * @param {boolean} command.help - The user asked for help
 * @param {boolean} [command.valid] - All required arguments are present
 * @param {() => Promise<void>} command.main
 */
async function runCommand({ usage, help, valid = true, main }) {
  if (help) {
    console.log(usage);
    return;
  }
  if (!valid) {
    console.error(usage);
    process.exitCode = 1;
    return;
  }
  try {
    await main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { loadEnv, runCommand };
