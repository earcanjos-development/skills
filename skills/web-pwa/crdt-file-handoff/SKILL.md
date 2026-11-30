---
name: crdt-file-handoff
description: Use when two offline devices must converge on the same data with no server - Yjs CRDT state exported as a versioned file, confirmed import, and the idempotency guarantees that make it safe.
---

# CRDT file handoff: serverless convergence between devices

## The transport is a file

Every off-the-shelf Yjs transport needs a server (`y-websocket` relays, `y-webrtc` signals). If
the app is static files with no backend, the honest transport is a file through the OS share
sheet: WhatsApp, email, AirDrop.

## Export a projection, not the whole document

The live CRDT document holds everything the device has ever stored. Export builds a **fresh**
doc holding only the requested entries, then ships `Y.encodeStateAsUpdate(fresh)` wrapped in a
versioned envelope (a magic prefix + version byte, so a wrong file is rejected rather than
merged into garbage).

## Import: inspect, confirm, then merge

1. `inspect(bytes)` applies the update to a throwaway doc and returns what is inside - ids and
   counts - without touching the live document.
2. Show the human what will land; a merge done without confirmation is a surprise.
3. Merge with `Y.applyUpdate(doc, update)`. Commutative + idempotent by construction: bundles
   arrive in any order, re-importing changes nothing, both devices converge.

## The cache gotcha

Import writes the Y.Doc directly, which persists itself on its own `update` handler - but the
app's reactive cache has NOT seen the write. Nudge the cache once (a `refresh()`), and comment
it as the one legitimate manual refresh; ordinary writes must go through the reactive store.

## What this does not solve

Simultaneous editing of the same entry still needs a relay. Say so, and treat adding one as a
premise change (static files -> backend), not a workaround.

## In code

No `@earcanjos/form-*` package implements this yet: the document, the bundle
format and the cache nudge live in the app. If a second app needs them,
extract them into form-engine first (one owner module per concept,
`refactor-update-shared-methods`).

## Web platform guidance

Before writing the browser code, check current guidance for the Web Share API with files and the File API with
`mwg-modern-web-guidance` (GoogleChrome/modern-web-guidance, installed unedited).
When its `npx` search cannot run, `earcanjos-modern-web-guidance-offline` reads
its bundled guides. If either is missing, install them from the project root:

```sh
npm run skills:add -- GoogleChrome/modern-web-guidance --skill modern-web-guidance --rename mwg-modern-web-guidance -y
npm run skills:add -- earcanjos-development/skills --skill modern-web-guidance-offline --rename earcanjos-modern-web-guidance-offline -y
```

Without the `skills:*` scripts, run `DISABLE_TELEMETRY=1 npx skills add` with the
same arguments plus `--agent <agents>`. Both then sit in the project's
`skills-lock.json`, so `skills:restore` brings them back.
