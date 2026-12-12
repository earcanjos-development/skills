---
name: xlsx-export
description: Use when an app must generate a filled spreadsheet from a styled .xlsx template - clone the template and patch input cells so formats, formulas, merges and images survive; @earcanjos/form-xlsx (the hucre engine), never the abandoned npm xlsx package.
---

# Spreadsheet export from a cloned template

## Clone the template, never rebuild it

The styled spreadsheet (number formats, merged cells, data validation,
column widths, images) already exists as an .xlsx template authored in
Excel. Generating the filled file means opening that template through the
preservation path and patching only the input cells - rebuilding sheets
from code loses the shape and grows a formatting layer nobody maintains.

## The npm xlsx package is abandoned; the engine is hucre

npm `xlsx` last shipped 0.18.5 in 2022 and carries open advisories with no
fix coming - never `npm install xlsx`. The package that owns this flow,
`@earcanjos/form-xlsx`, runs on hucre (npm, MIT, zero-dependency,
TypeScript-native, alive on npm): a normal dependency, so no vendored
bundle, no checksummed tarball to maintain.

## Patch values, drop stale formula caches

A patched value replaces what the cell held: keep the cell's other
properties (its number format) and drop its cached formula. Then sweep
the whole workbook and drop the cached result of every remaining formula
cell (`invalidateFormulaResults`) - the save emits those formulas without
cached values and the file carries `fullCalcOnLoad`, so Excel recomputes
on open instead of showing the template's stale numbers.

## Fidelity rules

The preservation open must read styles: `cloneTemplateWorkbook` does it
(a plain `readWorkbook` is for comparing values). The preservation save
copies byte-for-byte every part the engine does not model, so images,
comments and the rest of the template survive untouched. Every entry
point is async.

## In code

Published by earcanjos-development/form-engine (framework-free):
`@earcanjos/form-xlsx`. Its functions (`readWorkbook`,
`cloneTemplateWorkbook`, `saveWorkbook`, `setCell`, `setFormulaCell`,
`invalidateFormulaResults`, `parseCellRef`, `cellRef`) are listed in
form-engine's `llms.txt` and the package README. Fetching the template
file, triggering the download (Blob + anchor) and reporting errors stay
in the app - viabilidade's `src/client/excel.ts` is the live reference
consumer.

## Web platform guidance

Before writing the browser code, check current guidance for the download
path (a[download], the File System Access API) with
`mwg-modern-web-guidance` (GoogleChrome/modern-web-guidance, installed
unedited). When its `npx` search cannot run,
`earcanjos-modern-web-guidance-offline` reads its bundled guides. If
either is missing, install them from the project root:

```sh
npm run skills:add -- GoogleChrome/modern-web-guidance --skill modern-web-guidance --rename mwg-modern-web-guidance -y
npm run skills:add -- earcanjos-development/skills --skill modern-web-guidance-offline --rename earcanjos-modern-web-guidance-offline -y
```

Without the `skills:*` scripts, run `DISABLE_TELEMETRY=1 npx skills add`
with the same arguments plus `--agent <agents>`. Both then sit in the
project's `skills-lock.json`, so `skills:restore` brings them back.
