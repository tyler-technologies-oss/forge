# Planning Forge UI with plan_forge_ui

`plan_forge_ui` turns what you intend to build into everything needed to write it, in one call. You decide the scope and the parts; the server finds the blocks, the rules for the components in them, the icons and the imports.

## Input

```json
{
  "scope": "app",
  "layout": "sidenav with app bar",
  "features": ["permit applications summary cards", "recent applications table"],
  "icons": ["search", "settings"],
  "block_ids": [],
  "framework": "plain"
}
```

- `scope`: `"app"` for a full page in an application shell, `"feature"` for one piece of UI such as a form, dialog or card.
- `features`: 1–6 short phrases, one for each part of the UI. Each is a block search, so name what the part does ("filter facets", "detail drawer"), not how it looks.
- `layout`: app scope only. The shell you want, matched against the `application-layout` blocks: "sidenav with app bar", "tabs under the app bar", or "detail page" for the page of a single record opened from a list or table.
- `icons`: names or keywords. Real names are verified; for the rest you get the closest icons.
- `block_ids`: blocks you already chose. Their code is included without a search.
- `framework`: `plain` (default), `angular`, `react`, `vue`, `svelte` or `lit`. Sets how the imports are shown.

## Output

1. **Outline**: each part mapped to a block id, with up to 2 alternatives. A part with no matching block is flagged with a query to try.
2. **Blocks**: the code of each chosen block. If the response would get too long, the later blocks are listed by id; fetch them with `get_forge_blocks(blockId: "…")`.
3. **Component rules**: the do/don't rules from the docs for every Forge component in those blocks.
4. **Style rules**: the heading styles and token rules that always apply.
5. **Icons**: verified names, plus alternatives for keywords that aren't icons.
6. **Setup**: the imports, side-effect imports for subpath-only components, and icon registration.

## After the plan

Adapt the blocks into one page: keep their structure, slots and classes, and change the content. Then call `validate_markup` once with the whole page. It reports every problem at once, grouped by rule with the fix for each, so fix them all in one edit before validating again.

`generate_ui_plan` and `validate_ui_plan`, the plan template and plan validator this tool replaces, are still served for older plugins. New work doesn't need them.
