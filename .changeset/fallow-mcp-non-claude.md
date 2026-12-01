---
"earcanjos-skills": patch
---

`fallow-baseline`: new section 3b. Fallow 3.51.0 and 3.52.0 expose an MCP tool (`symbol_impact`) whose schema OpenAI-style providers reject, which breaks every opencode turn in a repo with fallow's `.mcp.json`. The fix is one line in opencode's own config, `"tools": { "fallow_symbol_impact": false }`, plus a schema check whenever the fallow pin moves. Used by: earcanjos-development/inquerito-casa, earcanjos-development/viabilidade.
