// records.mjs, offline. Run: node --test <this file>
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { appendFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, test } from "node:test";
import { END, START, fmGet, fmSet, main, readHandoff, splitFrontmatter } from "./records.mjs";

const OLD_INDEX = `# Handoff index

Intro kept by hand.

## Current (read first)

\`2026-01-03-c.md\` - latest.

## Executed / closed

| Handoff | Status | Durable knowledge moved to |
|---|---|---|
| \`2026-01-02-b.md\` | EXECUTED 2026-01-02 (#5 merged) | \`CHANGELOG.md\` |
`;

let root, h;

function run(...argv) {
  const lines = [];
  const log = console.log;
  console.log = (...a) => lines.push(a.join(" "));
  try {
    return [main(["--root", root, ...argv]), lines.join("\n")];
  } finally {
    console.log = log;
  }
}
const handoff = (name, front = "", body = "# Title\n") =>
  writeFileSync(join(h, name), (front ? `---\n${front}---\n` : "") + body);
const git = (...a) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", ...a], { cwd: root, stdio: "ignore" });
const commit = () => { git("add", "-A"); git("commit", "-qm", "c"); };

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "records-"));
  h = join(root, "docs", "handoffs");
  mkdirSync(h, { recursive: true });
  writeFileSync(join(root, "CHANGELOG.md"), "# Changelog\n\nPreamble.\n\n## 2026-01-01 (old)\n- old\n");
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe("changelog", () => {
  test("new then collect folds newest first and deletes the fragments", () => {
    run("new", "feat/a", "--date", "2026-02-01");
    run("new", "fix/b", "--date", "2026-03-01");
    const frag = join(root, "changelog.d");
    assert.deepEqual(readdirSync(frag).sort(), ["2026-02-01-feat-a.md", "2026-03-01-fix-b.md"]);
    assert.equal(run("collect", "--write")[0], 0);
    const log = readFileSync(join(root, "CHANGELOG.md"), "utf8");
    assert.ok(log.startsWith("# Changelog\n\nPreamble.\n\n## 2026-03-01"));
    assert.ok(log.indexOf("fix/b") < log.indexOf("feat/a"));
    assert.ok(log.indexOf("feat/a") < log.indexOf("## 2026-01-01 (old)"));
    assert.deepEqual(readdirSync(frag), []);
  });

  test("collect without --write changes nothing", () => {
    run("new", "x", "--date", "2026-02-01");
    const before = readFileSync(join(root, "CHANGELOG.md"), "utf8");
    run("collect");
    assert.equal(readFileSync(join(root, "CHANGELOG.md"), "utf8"), before);
  });

  test("check rejects bad fragment names and bodies", () => {
    const frag = join(root, "changelog.d");
    mkdirSync(frag);
    writeFileSync(join(frag, "Bad Name.md"), "## x\n");
    writeFileSync(join(frag, "2026-02-01-ok.md"), "no heading\n");
    const [code, out] = run("check");
    assert.equal(code, 1);
    assert.match(out, /Bad Name\.md/);
    assert.match(out, /'## ' heading/);
  });
});

describe("frontmatter", () => {
  test("quoted status and a colon in a value", () => {
    const [lines] = splitFrontmatter('---\nstatus: "open"\nsummary: "a: b"\n---\nbody\n');
    assert.equal(fmGet(lines, "status"), "open");
    assert.equal(fmGet(lines, "summary"), "a: b");
    assert.equal(fmGet(["summary: a: b"], "summary"), "a: b");
  });

  test("a colon value round-trips through fmSet and fmGet", () => {
    const [lines] = splitFrontmatter(fmSet("# T\n", { summary: "a: b" }));
    assert.equal(fmGet(lines, "summary"), "a: b");
  });

  test("a multi-line note is written on one line and read back", () => {
    const note = "line one\nline two";
    const [lines] = splitFrontmatter(fmSet("# T\n", { status_note: note }));
    assert.equal(fmGet(lines, "status_note"), note);
  });

  test("a block-scalar note reads its indented lines", () => {
    const [lines] = splitFrontmatter("---\nstatus_note: |\n  line one\n  line two\nstatus: \"closed\"\n---\n");
    assert.equal(fmGet(lines, "status_note"), "line one\nline two");
    assert.equal(fmGet(lines, "status"), "closed");
  });

  test("an unquoted value with a quote stays as written", () => {
    const [lines] = splitFrontmatter('---\ntitle: He said "hi"\nother: "a" and "b"\n---\n');
    assert.equal(fmGet(lines, "title"), 'He said "hi"');
    assert.equal(fmGet(lines, "other"), '"a" and "b"');
  });

  test("a file without frontmatter has no lines and keeps its body", () => {
    const [lines, body] = splitFrontmatter("# Title\n");
    assert.equal(lines, null);
    assert.equal(body, "# Title\n");
    assert.equal(fmGet(lines, "status"), null);
  });

  test("BOM and CRLF frontmatter parse; the body is normalized", () => {
    const [lines, body] = splitFrontmatter('\uFEFF---\r\nstatus: "open"\r\n---\r\nbody\r\n');
    assert.equal(fmGet(lines, "status"), "open");
    assert.equal(body, "body\n");
  });
});

describe("handoffs", () => {
  test("migrate reads the old index", () => {
    writeFileSync(join(h, "README.md"), OLD_INDEX);
    handoff("2026-01-03-c.md", 'title: "C"\n');
    handoff("2026-01-02-b.md", 'title: "B"\n');
    handoff("2026-01-01-a.md"); // no frontmatter, not in the index
    run("migrate-handoffs", "--write");
    const get = (n) => readHandoff(join(h, n));
    assert.equal(get("2026-01-03-c.md").status, "open");
    assert.equal(get("2026-01-02-b.md").note, "EXECUTED 2026-01-02 (#5 merged)");
    assert.equal(get("2026-01-02-b.md").moved_to, "`CHANGELOG.md`");
    assert.equal(get("2026-01-01-a.md").status, "closed");
    assert.equal(run("check")[0], 0);
  });

  test("close sets frontmatter and keeps other keys", () => {
    handoff("2026-01-03-c.md", 'title: "C"\nstatus: "open"\n');
    run("close", "2026-01-03-c.md", "--note", "EXECUTED (#7)");
    const text = readFileSync(join(h, "2026-01-03-c.md"), "utf8");
    assert.match(text, /title: "C"/);
    assert.match(text, /status: "closed"/);
    assert.match(text, /status_note: "EXECUTED \(#7\)"/);
  });

  test("collect rebuilds only between the markers", () => {
    writeFileSync(join(h, "README.md"), `# Index\n\nHand text.\n\n${START}\nstale\n${END}\n\nFooter.\n`);
    handoff("2026-01-03-c.md", 'title: "C"\nstatus: "open"\n');
    handoff("2026-01-02-b.md", 'status: "closed"\nstatus_note: "done"\n');
    run("collect", "--write");
    const idx = readFileSync(join(h, "README.md"), "utf8");
    assert.ok(idx.startsWith("# Index\n\nHand text.\n"));
    assert.ok(idx.endsWith("\n\nFooter.\n"));
    assert.ok(!idx.includes("stale"));
    assert.ok(idx.includes("[`2026-01-03-c.md`](./2026-01-03-c.md): C"));
    assert.ok(idx.includes("| `2026-01-02-b.md` | done |"));
  });

  test("collect --index-only rebuilds the index and leaves the fragments", () => {
    writeFileSync(join(h, "README.md"), `# Index\n\n${START}\nstale\n${END}\n`);
    handoff("2026-01-03-c.md", 'title: "C"\nstatus: "open"\n');
    run("new", "feat/a", "--date", "2026-02-01");
    const log = readFileSync(join(root, "CHANGELOG.md"), "utf8");
    assert.equal(run("collect", "--index-only", "--write")[0], 0);
    assert.equal(readFileSync(join(root, "CHANGELOG.md"), "utf8"), log);
    assert.deepEqual(readdirSync(join(root, "changelog.d")), ["2026-02-01-feat-a.md"]);
    assert.ok(readFileSync(join(h, "README.md"), "utf8").includes("[`2026-01-03-c.md`]"));
  });

  test("check requires a status", () => {
    handoff("2026-01-03-c.md", 'title: "C"\n');
    const [code, out] = run("check");
    assert.equal(code, 1);
    assert.match(out, /status must be one of open\/closed/);
  });

  test("a handoff with no frontmatter fails check", () => {
    writeFileSync(join(h, "2026-01-03-no-frontmatter.md"), "# Title\n");
    const [code, out] = run("check");
    assert.equal(code, 1);
    assert.match(out, /2026-01-03-no-frontmatter\.md: frontmatter status must be one of open\/closed \(got null\)/);
  });

  test("a BOM/CRLF handoff with a status passes; without one it fails", () => {
    writeFileSync(join(h, "2026-01-04-bom.md"), '\uFEFF---\r\nstatus: "open"\r\n---\r\n# Title\r\n');
    assert.equal(run("check")[0], 0);
    writeFileSync(join(h, "2026-01-05-bom-nostatus.md"), '\uFEFF---\r\ntitle: "x"\r\n---\r\n# Title\r\n');
    const [code, out] = run("check");
    assert.equal(code, 1);
    assert.match(out, /2026-01-05-bom-nostatus\.md: frontmatter status must be one of open\/closed \(got null\)/);
  });
});

describe("check --base", () => {
  beforeEach(() => {
    handoff("2026-01-03-c.md", 'status: "open"\n');
    git("init", "-q", "-b", "main");
    commit();
    git("switch", "-qc", "feature");
  });

  test("a feature branch editing the changelog fails", () => {
    appendFileSync(join(root, "CHANGELOG.md"), "- sneaked in\n");
    commit();
    const [code, out] = run("check", "--base", "main");
    assert.equal(code, 1);
    assert.match(out, /CHANGELOG\.md: edited outside collect/);
  });

  test("a missing base fails with a one-line message", () => {
    const errs = [];
    const error = console.error;
    console.error = (...a) => errs.push(a.join(" "));
    try {
      assert.equal(main(["--root", root, "check", "--base", "origin/missing"]), 2);
    } finally {
      console.error = error;
    }
    assert.equal(errs.length, 1);
    assert.match(errs[0], /base ref origin\/missing not found; fetch it first/);
  });

  test("a fragment-only branch passes", () => {
    run("new", "feature", "--date", "2026-02-01");
    writeFileSync(join(root, "changelog.d", "2026-02-01-feature.md"), "## 2026-02-01 (x)\n");
    commit();
    assert.equal(run("check", "--base", "main")[0], 0);
  });

  test("an index-only branch may rebuild the index", () => {
    writeFileSync(join(h, "README.md"), `# Index\n\n${START}\nstale\n${END}\n`);
    commit();
    git("switch", "-q", "main");
    git("merge", "-q", "feature");
    git("switch", "-qc", "index");
    run("collect", "--index-only", "--write");
    commit();
    assert.equal(run("check", "--base", "main")[0], 0);
  });

  test("a hand edit of the index fails, inside or outside the markers", () => {
    writeFileSync(join(h, "README.md"), `# Index\n\n${START}\nstale\n${END}\n`);
    commit();
    git("switch", "-q", "main");
    git("merge", "-q", "feature");
    git("switch", "-qc", "index");
    run("collect", "--index-only", "--write");
    appendFileSync(join(h, "README.md"), "Hand note.\n");
    commit();
    const [code, out] = run("check", "--base", "main");
    assert.equal(code, 1);
    assert.match(out, /README\.md: edited outside collect/);
  });

  test("a collect branch may edit the changelog", () => {
    mkdirSync(join(root, "changelog.d"));
    writeFileSync(join(root, "changelog.d", "2026-02-01-x.md"), "## 2026-02-01 (x)\n");
    commit();
    git("switch", "-q", "main");
    git("merge", "-q", "feature");
    git("switch", "-qc", "collect");
    run("collect", "--write");
    commit();
    assert.equal(run("check", "--base", "main")[0], 0);
  });
});

describe("changelog off (\"changelog\": null, for repos whose release tool writes it)", () => {
  const off = () => {
    writeFileSync(join(root, "records.json"), JSON.stringify({ changelog: null }));
    return ["--config", "records.json"];
  };

  test("check --base accepts a release PR's CHANGELOG.md edit", () => {
    const cfg = off();
    git("init", "-q", "-b", "main");
    handoff("2026-01-01-a.md", "status: \"open\"\n");
    commit();
    git("switch", "-qc", "release");
    appendFileSync(join(root, "CHANGELOG.md"), "\n## 1.1.0\n- from the release tool\n");
    commit();
    assert.equal(run(...cfg, "check", "--base", "main")[0], 0);
    assert.equal(run("check", "--base", "main")[0], 1, "with the default config it is still flagged");
  });

  test("new refuses, collect leaves CHANGELOG.md and still rebuilds the index", () => {
    const cfg = off();
    assert.equal(run(...cfg, "new", "x")[0], 2, "new is refused");
    handoff("2026-01-01-a.md", "status: \"open\"\n");
    writeFileSync(join(h, "README.md"), `# Index\n\n${START}\n${END}\n`);
    const before = readFileSync(join(root, "CHANGELOG.md"), "utf8");
    assert.equal(run(...cfg, "collect", "--write")[0], 0);
    assert.equal(readFileSync(join(root, "CHANGELOG.md"), "utf8"), before);
    assert.match(readFileSync(join(h, "README.md"), "utf8"), /2026-01-01-a\.md/);
  });

  test("stray fragments are not checked or folded", () => {
    const cfg = off();
    mkdirSync(join(root, "changelog.d"));
    writeFileSync(join(root, "changelog.d", "bad name.md"), "x");
    assert.equal(run(...cfg, "check")[0], 0);
  });
});
