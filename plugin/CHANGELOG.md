# @tylertech/forge-plugin

## 1.11.0

### Documentation

- e5c6471: **designing**: add UX writing guidance (voice and tone, common messages, punctuation, dates and times, data formats, terminology, glossary)

## 1.10.0

### Documentation

- 8690486: **app-layout**: add accessibility guidance for the app layout, and document `tooltip-text` labeling for the app bar menu, help and notification buttons
- f04b63a: **app-layout**: document how to localize the app layout and app bar button labels
- 459de33: **multi-select-header**: add usage, rules, and accessibility guidance
- 2b5a888: **tree**: add reorderable tree guidance to the forge skill
- 32318e8: **list**: document list items, selection and focus behavior
- 84dbf20: **list**: explain that multi-line list items need `two-line`, `three-line` or `wrap`, link those attributes to the `secondary-text` and `tertiary-text` slots, and add multi-line and status list blocks
- 2b5a888: **motion**: add motion guidance (easing by use, durations, reduced motion, no animation on repeated keyboard actions) and use the new easing tokens in the Tailwind, Angular and usage examples
- 2b5a888: **motion**: give dialogs 250ms to open and 200ms to close, drawers and sheets 500ms and 400ms, and list the longer duration tokens
- 2b5a888: **motion**: add tree item and in-place panel timing, and note that keyboard tree opening is instant
- a436018: **table**: name and describe a table with `labelledby`, `label`, and `describedby` instead of reaching into its rendered `<table>`
- 320745f: **table**: add row navigation, search and filter placement, and toolbar back navigation guidance
- b024e14: **list**: add expandable and indented list examples, and a tip on when to use a tree
- a436018: **table**: remove code snippets that duplicate the examples' Code tab

## 1.9.0

### Documentation

- 143e617: **layout**: place the detail page breadcrumb in the body header toolbar, above the page title
- 87754a1: **expansion-panel**: recommend placing the trigger button and header outside the panel, linked with `trigger`, instead of the deprecated `header` slot
- b48ce29: **layout**: add the detail page pattern, and end breadcrumb trails with the current page
- 5369fb7: **angular**: recommend Forge subpath imports and `ng update` for smaller bundles
- e928a5e: **landing-page-layout**: add landing page layout guidance
- 64a4501: **table**: explain that the app sorts, filters, and pages the data, and add guidance for sorting, filtering, selection, cell templates, and server-side data
- 19fb6a8: **expansion-panel**: document keyboard handling, `forge-ignore` scope and interactive content, with new header actions and interactive content block examples
- ea278c9: **mcp-server**: move the Claude Code plugin to its own page and show client setup in tabs
- ea278c9: **mcp-server**: recommend the hosted remote MCP server, with the plugin as the option for enforcing the Forge workflow in Claude Code

## 1.8.0

### Features

- fa30f2f: **plugin**: build Forge UI with `plan_forge_ui` and leave rule checks to `validate_markup`
  - The skill's workflow is now: scope, then `plan_forge_ui`, then write, then `validate_markup`. Rules that `validate_markup` enforces are summarised in one line, and the reference index is compact.
  - The write hook only gates on tool calls. A `plan_forge_ui` call satisfies both the blocks gate and the plan gate, and a passing `validate_ui_plan` still counts. Content checks moved to `validate_markup`.
  - The hooks find the start of the turn from the last prompt, not the last tool result, so earlier calls in a turn count.
  - The MCP server runs with `FORGE_MCP_LEGACY_TOOLS=false`, so only the lean tool set loads.
  - The docs gained setup details from the retired setup tools (Angular binding, icon naming, typography CSS) and fixes to two icon examples.
- fa30f2f: **plugin**: recommend `validate_markup` and accept it in the stop hook

  The stop hook counts tags covered by a `validate_markup` call as validated, so one call replaces a `validate_component_api` call per component. The skill and UI plan reference describe the new tools and the `page_header` region.

### Documentation

- 024be8b: **app-launcher**: add basic usage, lazy loading, and empty state guidance
- 434279e: **select**: describe type-ahead cycling in the forge-design skill
- db8aac5: **tree**: describe reorderable trees in the forge-design skill
- 283cb98: **icon**: merge icon guidance, installation, and iconography into the icon component docs
- 879a267: **rich-text-editor**: add the rich text editor component docs
- 973ab56: **forge-design**: show the `get_component_docs(component: "forge-…")` call shape so agents don't guess the parameter name
- c44e1a2: **sass-library**: remove roadmap link from the CSS library note

## 1.7.0

### Documentation

- 37771d9: point bug reports and feature requests at the FORGE Jira forms
- 37771d9: remove the Customization development guide

### Other Changes

- 630dc0d: Added docs pages for breadcrumb, confirmation-dialog, count-card, footer, listbox, process-stepper, quantity-field, responsive-toolbar, and user-profile.
- 3ce0717: Fixed listbox example block IDs in the forge-design skill to point at existing blocks.

## 1.6.0

### Documentation

- 6b203c3: add overview sections and usage guidance to component pages
- 22d4f24: **dialog**: style dialog titles with heading4 like page titles, and fix the timestamp separator values
- 8496768: **kbd**: add the kbd component docs page
- 9cbbb58: **timestamp**: show the separators example from its block

## 1.5.0

### Documentation

- afe63da: **structured-card**: add structured card component guidance, and drop anatomy diagram markup from the forge-design skill
- 25b6854: **app-bar**: point the profile section at forge-user-profile instead of the deprecated profile button
- 6811a90: **designing**: mark the color, getting started, iconography, and typography design guides as stable
- ad39d3e: **mcp-server**: fix the plugin marketplace source and document enabling auto-update
- ad39d3e: **mcp-server**: document the experimental remote MCP server
- 6811a90: **designing**: present the spacing don'ts as a single Don't list, note the adjustable app layout breakpoint, and link the layout patterns to their blocks
- 25b6854: **tree**: point the basic usage example at the tree demo block

## 1.4.1

### Documentation

- a4d4c99: **dialog**: prefer `labelledby` and `describedby` for labeling, note `label` and `description` for Forge versions before 3.24.0, and show how to handle the confirmation dialog's result

## 1.4.0

### Features

- 275a834: **plugin**: generate the forge-design skill from the Forge docs site

  The skill is now built from the docs site's component, design, and developer guide pages, so it stays in sync with the documentation and covers every component. The plugin is also versioned on its own, so skill updates reach users without waiting for a forge-mcp release.
