---
'@tylertech/forge-mcp': minor
---

feat(forge-mcp): resource templates, docs-backed guides and validation findings as data

- Components, framework guides and design token categories are served through `forge://component/{tag}`, `forge://framework/{name}` and `forge://design-tokens/{category}` templates, with completion.
- The installation, usage, icons and framework guides now come from the docs site, so they match `get_forge_guidance`. A Blazor guide is added. The handwritten copies are removed, except the Lit guide, which the docs don't cover.
- `validate_markup` and `preview_forge_ui` return their findings as data in the result's `_meta` (`design.tylerforge/markup-validation`), and the preview lists them. The report stays the only content, and `preview_forge_ui` no longer returns `structuredContent`, which Claude Code showed the model in place of the report.
