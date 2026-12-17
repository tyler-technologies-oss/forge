---
name: setup
description: Add Tyler Forge to a project, or fix a broken Forge setup, for Angular, React, Vue, Svelte, Lit, Blazor or plain HTML, including styles, fonts, icons, theming and Tailwind. Use when the user asks to install, set up, configure or start a project with Forge.
---

# Set up Forge

Get Forge installed and rendering correctly, in the way this project's framework expects. The installation guidance comes from the Forge docs through `get_forge_guidance`, so read it rather than relying on memory.

## 1. Inspect the project

- Find the framework, build tool and package manager.
- Check whether `@tylertech/forge` is already installed, and at what version. If it's on an older major version, use the `migrate` skill instead.
- Ask the user whether they want `@tylertech/forge-tailwind`, if that's an open choice and the project uses Tailwind.

## 2. Read the guidance

Load only the pages this project needs:

- `get_forge_guidance(topic: "development/installation")`: packages, CDN, the stylesheets to load, and registering components.
- The framework page: `development/frameworks/angular`, `development/frameworks/react`, `development/frameworks/vue`, `development/frameworks/svelte` or `development/frameworks/blazor`.
- `get_forge_guidance(topic: "development/typography")` for fonts and type classes.
- `get_forge_guidance(topic: "components/icon")` for registering icons from `@tylertech/tyler-icons`.
- `get_forge_guidance(topic: "development/tailwind")`, if they're using Tailwind.
- `get_forge_guidance(topic: "development/theming")`, if they need a custom or dark theme.

## 3. Install and configure

- Install the packages with the project's package manager.
- Register components with subpath imports, such as `@tylertech/forge/button`, and import only what the app uses.
- Load the Forge stylesheets the installation page lists, including the core stylesheet for full-page app shells.
- Set up fonts and the icon registry.
- Follow the framework page for anything framework-specific, like the Angular adapter's modules or the React wrappers.

## 4. Prove it works

Build a starter page from an application layout block:

```
get_forge_blocks(blockId: "application-layout/basic/basic")
```

Then call `validate_markup(html: "…", framework: "…")` on it. Ask the user to run the app and confirm the components render styled, not as plain text. Unstyled components usually mean a missing stylesheet or an unregistered component.

## 5. Report

List what you installed and changed, the Forge version, and where to add components next.
