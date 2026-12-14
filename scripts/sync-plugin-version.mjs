#!/usr/bin/env node
// Adapted from mattpocock/skills (MIT, Copyright (c) 2026 Matt Pocock).
// Copies package.json's version into .claude-plugin/plugin.json.
// `gates` runs it with --check; Release Please bumps plugin.json through
// release-please-config.json's extra-files. Without --check it rewrites the
// version line, the manual fallback for a repo that does not use Release Please.
// With --check it changes nothing and exits 1 if the two versions differ.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const pluginPath = join(repo, ".claude-plugin", "plugin.json");
const VERSION_RE = /("version"\s*:\s*")[^"]*(")/;

export function pluginVersion(source) {
  return JSON.parse(source).version;
}

export function versionsMatch(source, version) {
  return pluginVersion(source) === version;
}

export function replaceVersion(source, version) {
  const updated = source.replace(VERSION_RE, `$1${version}$2`);
  return pluginVersion(updated) === version ? updated : null;
}

function main(argv) {
  const { version } = JSON.parse(readFileSync(join(repo, "package.json"), "utf8"));
  const source = readFileSync(pluginPath, "utf8");
  const current = pluginVersion(source);

  if (current === version) {
    console.log(`plugin.json version is ${version} (already in sync)`);
    return 0;
  }

  if (argv.includes("--check")) {
    console.error(
      `plugin.json version is ${current}, package.json is ${version}. Run \`node scripts/sync-plugin-version.mjs\`.`,
    );
    return 1;
  }

  // Rewrite only the version line, to keep the key order and the formatting.
  const updated = replaceVersion(source, version);
  if (updated === null) {
    console.error(`Could not find a version field to replace in ${pluginPath}.`);
    return 1;
  }

  writeFileSync(pluginPath, updated);
  console.log(`plugin.json version ${current} -> ${version}`);
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main(process.argv.slice(2)));
}
