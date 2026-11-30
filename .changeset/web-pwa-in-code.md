---
"earcanjos-skills": minor
---

web-pwa skills now end with an **In code** section naming the `@earcanjos/form-*` package subpath and functions that implement each pattern (form-engine 0.1.1), so apps import them instead of rewriting them. `branching-forms`, `offline-forms`, `image-pipeline`, `static-maps`, `brand-theming` and `i18n-registry` name their functions; `crdt-file-handoff` says no package implements it yet (ADR 0010). Used by: earcanjos-development/inquerito-casa; next: earcanjos-development/form-engine installs the six with a package.
