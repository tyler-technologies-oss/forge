---
name: prototype
description: Prototype a Tyler Forge screen, flow or app with realistic sample data, built the way the current project works, such as inside a prototyping kit or an existing app, or as a single HTML file when there's no project. Use when a designer or product owner wants to mock up, wireframe, explore or demo a Forge UI idea.
---

# Prototype with Forge

Make a clickable, realistic prototype that looks like a finished Tyler Forge app. Speed matters more than production concerns, but the prototype must still be real Forge (blocks, tokens and verified component names), so a developer can build from it directly.

## 1. Find where the prototype lives

Look at the working folder before building anything. The prototype goes where the user already works.

- **A project with its own rules**, such as a prototyping kit or starter with an `AGENTS.md`, `CLAUDE.md` or design rules file. Build inside it, and read its rules first. Where they narrow what Forge allows, the project wins; for everything else, follow the Forge MCP. Look for:
  - fidelity settings, like a wireframe mode
  - design rules that narrow Forge's options
  - where pages, routes and navigation go
  - how sample data is stored
  - its own skills for things like deploying, sharing or switching fidelity
- **An app without prototyping rules.** Build in its framework and structure, the way the `build` skill does, but with sample data and stubbed actions instead of real APIs. Ask where the prototype should go if that isn't clear.
- **No project**, such as an empty folder or a chat with no files. Make a single HTML file. If the user wants more than a quick throwaway, ask whether to start from a project instead, such as their team's prototyping kit.

Never drop a standalone HTML file into a project, and never scaffold a new app when one already exists.

## 2. Understand the idea

- Find the screen's one job, who uses it, and the data it shows. If the request is vague, ask at most two short questions, or state your assumptions and continue.
- A whole app, page or flow is `scope: "app"`. One piece of UI, such as a form, a dialog or a card, is `scope: "feature"`.

## 3. Plan

Call `plan_forge_ui` once with the features, a layout, the icons you need, and the project's framework (`plain` for a single HTML file):

```
plan_forge_ui(scope: "app", layout: "sidenav with app bar", features: ["inspection schedule table", "inspector workload cards"], icons: ["calendar_today", "person"], framework: "angular")
```

Check [the page patterns](references/page-patterns.md) and pick the closest one. If the project already has an app shell, still plan at the page level to get the pattern, then put the block's body header and body into the existing shell. Don't add a second `forge-app-layout`.

## 4. Build

**In a project:**

- Add pages, routes and navigation the same way the existing ones are added.
- Use the project's imports, styling approach and components.
- Keep sample data where the project keeps it, or in one fixture or mock service, so it's easy to swap for real data later.

**As a single HTML file:**

- Load Forge from the CDN exactly as `get_forge_guidance(topic: "development/installation")` shows, pinned to the Forge version the tools report. Never guess a CDN URL or use `@latest`.
- Load the subpath-only components the plan lists with their own script tags.
- Take only what's between each block's `<body>` tags.
- Wire interactions with a few lines of plain JavaScript, and put custom styles in one `<style>` block.

**Either way:**

- Start from the blocks: keep their structure, slots and classes, and change the content.
- Use **realistic sample data** from the user's domain: real-looking names, dates, statuses and amounts, never lorem ipsum. Use enough rows to show how the screen scales.
- Show the states that matter: empty, loading and a validation error.
- Make the main path clickable: open the dialog, switch the tab, filter the list.
- Use Forge tokens for spacing and color. No inline styles, custom colors or fonts.

Work through [the design checklist](references/design-checklist.md) before you validate. Where the project's design rules are stricter, as at wireframe fidelity, follow them.

## 5. Validate

Call `validate_markup` once with each new or changed page's markup and the framework, such as `validate_markup(html: "…", framework: "angular")`. Fix every error in one edit, then validate again until it passes.

## 6. Show it

- **In a project:** tell the user which page to open in the running app, or how to start it if it isn't running. Share or deploy only through the project's own skills or instructions.
- **As a single file:** if a `preview_forge_ui` tool is available, call it so the user sees it rendered. Otherwise save the file and tell the user how to open it.
- List what's real (Forge components and blocks) and what's faked (sample data, stubbed actions), so a developer knows what to replace.
