#!/usr/bin/env node
/**
 * generate-permission-golang.js - Go Permission Keys Code Generation Script
 *
 * DESCRIPTION:
 *   Generates Go constants for permission keys from a CSV source.
 *   Each constant is named using the Category (Theme) + Function columns in PascalCase,
 *   with the Key ID (UUID) as the value and Feature as a comment.
 *
 * WHAT IT DOES:
 *   1. Reads permissions from a CSV source (local file, URL, or Google Sheets)
 *   2. Parses each row to extract Category, Function, Feature, and Key ID
 *   3. Generates Go constants with proper naming conventions
 *   4. Outputs to the specified location (default: models/permissions.go)
 *
 * USAGE:
 *   node build/generate-permission-golang.js [options]
 *
 * OPTIONS:
 *   --source, -s    CSV source: local file path, URL, or Google Sheets URL
 *                   (default: permissions.csv)
 *   --output, -o    Output file path (default: models/permissions.go)
 *   --gid           Google Sheets tab GID (optional, for multi-tab sheets)
 *   --help, -h      Show this help message
 *
 * EXAMPLES:
 *   # Use local CSV file (default)
 *   node build/generate-permission-golang.js
 *
 *   # Use a specific local file
 *   node build/generate-permission-golang.js --source ./data/permissions.csv
 *
 *   # Download from Google Sheets
 *   node build/generate-permission-golang.js --source "https://docs.google.com/spreadsheets/d/SHEET_ID/edit"
 *
 *   # Specify output location
 *   node build/generate-permission-golang.js --output ./pkg/permissions/keys.go
 *
 * OUTPUT:
 *   - Go file with PermissionKey type and constants
 */

const { execSync } = require("child_process");
const fs = require("fs");
const logger = require("./lib/logger");
const paths = require("./lib/paths");
const { loadPermissionsSource, loadOAuthScopes, loadOAuthVerifiedClients, generateGoFile, buildIndex, saveIndex } = require("./lib/permissions");
const { formatGoFile, requireGofmt } = require("./lib/gofmt");

// Default values
const DEFAULT_SOURCE = "build/permissions.csv";
const DEFAULT_OUTPUT = "models/permissions/permissions.go";

/**
 * Parse command line arguments
 * @returns {Object} Parsed arguments
 */
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    source: DEFAULT_SOURCE,
    output: DEFAULT_OUTPUT,
    gid: null,
    help: false,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    switch (arg) {
      case "--source":
      case "-s":
        options.source = args[++i];
        break;
      case "--output":
      case "-o":
        options.output = args[++i];
        break;
      case "--gid":
        options.gid = args[++i];
        break;
      case "--help":
      case "-h":
        options.help = true;
        break;
      default:
        // If no flag, treat first positional arg as source
        if (!arg.startsWith("-") && options.source === DEFAULT_SOURCE) {
          options.source = arg;
        }
        break;
    }
  }

  return options;
}

/**
 * Print help message
 */
function printHelp() {
  console.log(`
Usage: node build/generate-permission-golang.js [options]

Options:
  --source, -s    CSV source: local file path, URL, or Google Sheets URL
                  (default: ${DEFAULT_SOURCE})
  --output, -o    Output file path (default: ${DEFAULT_OUTPUT})
  --gid           Google Sheets tab GID (optional, for multi-tab sheets)
  --help, -h      Show this help message

Examples:
  # Use local CSV file (default)
  node build/generate-permission-golang.js

  # Use a specific local file
  node build/generate-permission-golang.js --source ./data/permissions.csv

  # Download from Google Sheets
  node build/generate-permission-golang.js --source "https://docs.google.com/spreadsheets/d/SHEET_ID/edit"

  # Specify output location
  node build/generate-permission-golang.js --output ./pkg/permissions/keys.go
`);
}

/**
 * Main entry point
 */
async function main() {
  const startTime = Date.now();

  try {
    // Parse command line arguments
    const options = parseArgs();

    if (options.help) {
      printHelp();
      process.exit(0);
    }

    // Change to project root
    process.chdir(paths.getProjectRoot());

    // Generated Go must be gofmt-clean as generated; fail before writing anything.
    requireGofmt(logger);

    logger.header("🔑 Generating Go permission key constants...");

    // Resolve source path (make relative paths absolute from project root)
    let source = options.source;
    if (!source.startsWith("http") && !source.startsWith("/")) {
      source = paths.fromRoot(source);
    }

    // Load and parse permissions
    const { csvContent, permissions } = await loadPermissionsSource(source, { gid: options.gid });
    logger.info(`Parsed ${permissions.length} permission keys`);

    if (permissions.length === 0) {
      logger.error("No permissions found in source!");
      process.exit(1);
    }

// Phase 1: build and save index (hash-based id)
const scopes = loadOAuthScopes(csvContent, { gid: options.gid });
const verifiedClients = loadOAuthVerifiedClients();
const index = buildIndex(permissions);
const indexPath = saveIndex(index);
logger.info(`Saved permissions index: ${paths.relativePath(indexPath)}`);

// Phase 2: generate Go file from index
const goContent = generateGoFile(index.items, index.id, scopes, verifiedClients);

// Resolve output path
    let outputPath = options.output;
    if (!outputPath.startsWith("/")) {
      outputPath = paths.fromRoot(outputPath);
    }

    paths.ensureParentDir(outputPath);
    fs.writeFileSync(outputPath, goContent, "utf-8");
    // Generated Go must be gofmt-clean as generated.
    requireGofmt(logger);
    formatGoFile(outputPath);

    execSync(`gofmt -w "${outputPath}"`, { stdio: "inherit" });

    execSync(`gofmt -w "${outputPath}"`);

    logger.success(`Generated: ${paths.relativePath(outputPath)}`);

    // Summary
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    logger.blank();
    logger.success(`Go permission keys generation complete! (${duration}s)`);
    logger.info(`Total constants generated: ${permissions.length}`);
    logger.outputFiles([paths.relativePath(outputPath)]);
  } catch (err) {
    logger.error(err.message);
    console.error(err.stack);
    process.exit(1);
  }
}

main();
