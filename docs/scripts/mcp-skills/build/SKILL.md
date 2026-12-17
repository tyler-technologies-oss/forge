---
name: build
description: Build production-ready Tyler Forge UI in an existing codebase (Angular, React, Vue, Svelte, Lit or plain HTML), from a single dialog or form up to full pages. Use when the user asks to build, implement or add Forge UI to their app.
---

# Build Forge UI

Build UI that ships: real framework code, Forge components from blocks, and the states and accessibility a production screen needs. Every component name, attribute, slot, block id and icon must come from a Forge MCP tool in this session, never from memory.

## 1. Read the project

- Find the framework and the Forge setup in `package.json`: the `@tylertech/forge` version, an adapter (`@tylertech/forge-angular`, `@tylertech/forge-react`), and whether `@tylertech/forge-tailwind` is installed.
- Read the project's own agent rules (`AGENTS.md`, `CLAUDE.md` or a design rules file) if it has them. Where they narrow Forge's options, they win.
- Look at one or two existing screens so new code matches how this app imports components, styles pages, adds routes and names files.
- If the app already has an app shell, put new pages inside it. Don't add a second `forge-app-layout`.
- If Forge isn't installed yet, follow the `setup` skill first.

## 2. Plan

Decide the scope. A full page or app is `scope: "app"`; one piece of UI (a form, a dialog, a card) is `scope: "feature"`. Then call `plan_forge_ui` once:

```
plan_forge_ui(scope: "app", layout: "sidenav with app bar", features: ["permit queue table", "permit summary cards"], icons: ["search", "filter_list"], framework: "angular")
```

Pass the framework you found. The plan returns blocks with their code, each component's do and don't rules, verified icons and the imports. Read [the page patterns](references/page-patterns.md) to check the plan picked the right structure for the screen.

Ask the user only about real choices the code can't answer, such as which layout or which navigation style. Otherwise state your assumptions and continue.

## 3. Write

- Start from the blocks. Keep their structure, slots and classes, and change the content. Take only what's between a block's `<body>` tags.
- Use the app's framework syntax and the plan's subpath imports, for example `@tylertech/forge/button`.
- Lay out cards, dialogs and drawers with `forge-scaffold` and `forge-toolbar` headers and footers, not custom CSS.
- Put spacing and color in stylesheet classes that use Forge tokens (`var(--forge-spacing-medium)`), or Tailwind utilities if the app uses `@tylertech/forge-tailwind`. No inline styles.
- Need an attribute, event or slot the blocks don't show? Call `get_component_docs(component: "forge-…")`.

## 4. Make it production-ready

Work through [the design checklist](references/design-checklist.md) and these production checks:

- **States:** every data region has loading, empty and error states. Use `forge-linear-progress` or skeletons for loading, and an empty state that says what's missing and how to add it.
- **Forms:** every field has a visible label. Required fields are marked, validation messages sit in the field's support text, and the submit action is disabled or shows progress while saving. See `get_forge_guidance(topic: "development/forms")`.
- **Accessibility:** icon-only buttons have an accessible name and a tooltip, focus moves into dialogs and back when they close, and nothing relies on color alone. See `get_forge_guidance(topic: "development/accessibility")`.
- **Tests:** if the app uses `data-testid` or similar hooks, add them to interactive elements in the same style.

## 5. Validate

Call `validate_markup` once with the whole template of each new or changed screen. The server can't read files, so pass the markup itself, with `framework` set:

```
validate_markup(html: "…", framework: "angular")
```

Fix every error in one edit, then validate again. Repeat until it passes.

## 6. Report

Tell the user what you built, which blocks it started from, any assumptions you made, and anything left for them, such as wiring real data or an API.
