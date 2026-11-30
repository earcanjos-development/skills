# GoogleChrome/modern-web-guidance

- **Kinds:** `claude-plugin` (`modern-web-guidance@googlechrome`) on the
  operator's machine; `skills-cli` with prefix `mwg` in projects.
- **Why:** current web-platform guidance (HTML, CSS, client JS) for web repos
  such as viabilidade and inquerito-casa.
- **Extended by:** `web-pwa/modern-web-guidance-offline` (reading the
  bundled `guides/` when `npx` cannot run). Never edit the installed copy
  (ADR 0005).
- **Referenced by:** every `web-pwa` skill, in its **Web platform guidance**
  section, with the commands to install it and the offline add-on (ADR 0010).
