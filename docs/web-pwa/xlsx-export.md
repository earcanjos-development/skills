## What it does

`xlsx-export` is a pattern from a field app that hands the user a filled
spreadsheet: clone a styled .xlsx template, patch its input cells, write
the result with the template's shape intact. The SheetJS bundle behind it
is vendored and checksummed, because the npm `xlsx` package is abandoned.

## When to reach for it

The agent reaches for it when the task matches the description above. It
is opt-in: install it in a repo with `npx skills add
earcanjos-development/skills --skill xlsx-export --rename
earcanjos-xlsx-export`.

## Common questions

**Is it tied to one project?**

No project paths. The rules hold for any framework or none; the package
is framework-free.

**Is there a package for it?**

Yes: `@earcanjos/form-xlsx`, from earcanjos-development/form-engine. The
skill's **In code** section names it; form-engine's `llms.txt` and the
package README list the functions.

**Why is SheetJS vendored instead of installed?**

npm `xlsx` stopped at 0.18.5 (2022) with open advisories; the vendor's
official distribution is the cdn.sheetjs.com tarball. The package's
`vendor/xlsx/VENDOR.md` records the tarball URL, both sha256 checksums
and the manual update steps.

## It's working if

- The export opens in Excel with the template's formats, merges and
  column widths intact, and formula cells recompute on open.
- The app imports from `@earcanjos/form-xlsx` instead of carrying its own
  vendored SheetJS copy.
