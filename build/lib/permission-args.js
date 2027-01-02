/**
 * permission-args.js - Command line parsing for the permission key generators
 */

const VALUE_FLAGS = {
  "--source": "source",
  "-s": "source",
  "--output": "output",
  "-o": "output",
  "--gid": "gid",
};
const HELP_FLAGS = ["--help", "-h"];

/**
 * Parse the generators' arguments. Anything unrecognised is an error, so that a
 * mistyped option never ends in files being written with it ignored.
 * @param {string[]} args - Arguments after the script name
 * @param {{source: string, output: string}} defaults
 * @returns {{source: string, output: string, gid: ?string, help: boolean}}
 * @throws {Error} On an unknown or extra argument, or an option with no value
 */
function parseArgs(args, defaults) {
  const options = { ...defaults, gid: null, help: false };
  let hasSource = false;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (HELP_FLAGS.includes(arg)) {
      options.help = true;
    } else if (Object.hasOwn(VALUE_FLAGS, arg)) {
      const value = args[++i];
      if (!value || value.startsWith("--") || (arg === "--gid" && value.startsWith("-")) || Object.hasOwn(VALUE_FLAGS, value) || HELP_FLAGS.includes(value)) {
        throw new Error(`${arg} needs a value`);
      }
      const key = VALUE_FLAGS[arg];
      if (key === "source") {
        if (hasSource) throw new Error("Only one CSV source can be given");
        hasSource = true;
      }
      options[key] = value;
    } else if (!arg.startsWith("-") && !hasSource) {
      // The first positional argument is the source.
      options.source = arg;
      hasSource = true;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return options;
}

module.exports = { parseArgs };
