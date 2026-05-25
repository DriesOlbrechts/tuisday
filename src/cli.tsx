#!/usr/bin/env bun
const args = process.argv.slice(2);

if (args.includes("--help") || args.includes("-h")) {
  console.log(`tuisday — Terminal UI for Monday.com

Usage:
  tuisday [options]

Options:
  --help, -h     Show this help message
  --version, -v  Show version

Config:
  ~/.config/tuisday/config.json    Config file (JSON)
  MONDAY_API_TOKEN                  API token (env var or config)
`);
  process.exit(0);
}

if (args.includes("--version") || args.includes("-v")) {
  console.log("tuisday 0.1.0");
  process.exit(0);
}

await import("./index");
