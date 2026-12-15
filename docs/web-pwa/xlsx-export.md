## What it does

`xlsx-export` is a pattern from a field app that hands the user a filled
spreadsheet: clone a styled .xlsx template, patch its input cells, write
the result with the template's shape intact. The package behind it,
`@earcanjos/form-xlsx`, runs on hucre, a normal npm dependency; the
abandoned npm `xlsx` package is never used.

## When to reach for it

The agent reaches for it when the task matches the description above. It
is opt-in: install it as the README shows (`npm run skills:add -- earcanjos-development/skills --skill xlsx-export --rename earcanjos-xlsx-export -y`).

## Common questions

**Is it tied to one project?**

No project paths. The rules hold for any framework or none; the package
is framework-free.

**Is there a package for it?**

Yes: `@earcanjos/form-xlsx`, from earcanjos-development/form-engine. The
skill's **In code** section names it; form-engine's `llms.txt` and the
package README list the functions.

**Why hucre instead of the npm `xlsx` package?**

npm `xlsx` stopped at 0.18.5 (2022) with open advisories and no fix
coming, so never `npm install xlsx`. `@earcanjos/form-xlsx` runs on hucre
(npm, MIT, zero-dependency, TypeScript-native, maintained): a normal
dependency, so there is no vendored bundle or checksummed tarball to
maintain.

## It's working if

- The export opens in Excel with the template's formats, merges and
  column widths intact, and formula cells recompute on open.
- The app imports from `@earcanjos/form-xlsx` instead of carrying its own
  vendored spreadsheet engine.
