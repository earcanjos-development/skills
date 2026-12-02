#!/usr/bin/env node
// Migration 0001 (earcanjos-deploy-on-release): give each deploy job a GitHub
// Environment named after its target, with the live URL, so the repo page
// shows a Deployments panel per Worker. Run from the repo root by
// earcanjos-skills-upgrade; safe to run twice. Node stdlib only.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

export const FILE = ".github/workflows/deploy-workers.yml";

const JOB = `    name: deploy \${{ matrix.target.id }}
    runs-on: ubuntu-latest`;
const JOB_NEW = `    name: deploy \${{ matrix.target.id }}
    # One GitHub Environment per target: the repo page lists each Worker's
    # latest deploy and live URL (Deployments). Free on private repos.
    environment:
      name: \${{ matrix.target.id }}
      url: \${{ steps.result.outputs.url }}
    runs-on: ubuntu-latest`;
const RESULT = `      - if: always()
        env:
          TARGET: \${{ matrix.target.id }}`;
const RESULT_NEW = `      - id: result
        if: always()
        env:
          TARGET: \${{ matrix.target.id }}`;

/** Returns [text, status]: "done" (already migrated), "changed", or "manual". */
export function migrate(text) {
  if (text.includes("steps.result.outputs.url")) return [text, "done"];
  if (!text.includes(JOB) || !text.includes(RESULT)) return [text, "manual"];
  return [text.replace(JOB, JOB_NEW).replace(RESULT, RESULT_NEW), "changed"];
}

function main() {
  if (!existsSync(FILE)) {
    console.log(`0001-environments: no ${FILE}, nothing to do`);
    return 0;
  }
  const [text, status] = migrate(readFileSync(FILE, "utf8"));
  if (status === "changed") writeFileSync(FILE, text);
  if (status === "manual") {
    console.error(`0001-environments: ${FILE} differs from the template. By hand: on the deploy job add
    environment:
      name: \${{ matrix.target.id }}
      url: \${{ steps.result.outputs.url }}
and give the "deploy-dashboard.mjs result" step id: result.`);
    return 1;
  }
  console.log(`0001-environments: ${status}`);
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(main());
