---
'@tylertech/forge-mcp': minor
---

feat(forge-mcp): cut the number of tool calls and the size of responses needed to build a page

- Adds `validate_markup`, which checks every `<forge-*>` tag, attribute, slot, event, component CSS custom property, and `<forge-icon name>` in a markup fragment in one call, with line and column and suggested fixes. Supports Angular, React, Vue, Svelte, and Lit template syntax.
- `validate_component_api` and `validate_markup` accept a `version` so results can be checked against a specific `@tylertech/forge` release, and say which version they checked.
- Fixes false positives in API validation: attributes that are declared as Lit properties but missing from the manifest (for example `forge-badge` `theme` and `strong`), `default` as an alias for the unnamed slot, and `name`/`form` on form-associated components.
- `validate_ui_plan` only rejects a page-title heading that is assigned inside a card, reports every problem in one response, and supports a `page_header` region. `generate_ui_plan` returns only a `main` region for `single-feature` pages.
- `get_forge_blocks` returns just the component markup by default (`format: "full"` restores the document), drops weak search matches, and returns the best match's code in the same call with `include_code`.
- `find_icons` accepts `queries` and `verify`, and only returns import snippets with `include_usage`.
- Passing validation responses are one line.
