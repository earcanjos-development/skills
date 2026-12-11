---
name: xlsx-export
description: Use when an app must generate a filled spreadsheet from a styled .xlsx template - clone the template and patch input cells so formats, formulas and merges survive; vendored SheetJS, never the abandoned npm xlsx package.
---

# Spreadsheet export from a cloned template

## Clone the template, never rebuild it

The styled spreadsheet (number formats, merged cells, data validation,
column widths) already exists as an .xlsx template authored in Excel.
Generating the filled file means parsing that template and patching only
the input cells - rebuilding sheets from code loses the shape and grows a
formatting layer nobody maintains.

## The npm xlsx package is abandoned

npm `xlsx` last shipped 0.18.5 in 2022 and carries open advisories with no
fix coming; SheetJS distributes from cdn.sheetjs.com tarballs. The
library is vendored once, checksummed (VENDOR.md: tarball and file
sha256, manual updates on purpose) - never `npm install xlsx`.

## Patch values, drop stale formula caches

A patched value replaces what the cell held: keep the cell's other
properties (its number format) and drop its cached formula. Then sweep
the whole workbook and delete the cached result of every remaining
formula cell, or Excel shows the template's stale numbers until it
recalculates.

## One fidelity rule on read

Style-class metadata (column widths, cell styles) only survives a read
with `cellStyles: true` - that is the template-clone option; a plain read
is for comparing values. And a sheet without `!ref` serializes empty:
when building a sheet from scratch, set the range.

## In code

Published by earcanjos-development/form-engine (framework-free):
`@earcanjos/form-xlsx`. Its functions (`cloneTemplateWorkbook`,
`readWorkbook`, `writeWorkbook`, `downloadWorkbook`, `setCell`,
`setFormulaCell`, `invalidateFormulaResults`, `decodeCell`, `encodeRange`)
are listed in form-engine's `llms.txt` and the package README. Fetching
the template file, wiring buttons and reporting errors stay in the app.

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
