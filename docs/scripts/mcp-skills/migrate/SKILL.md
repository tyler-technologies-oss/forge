---
name: migrate
description: Upgrade an app to a newer major version of Tyler Forge, finding and fixing every breaking change in its Forge markup, imports and styles. Use when the user asks to upgrade, migrate or update Forge, for example from Forge 2 to Forge 3.
---

# Migrate Forge

Move an app to a new major version of Tyler Forge in small, verified steps.

## 1. Find the versions

- Read the current `@tylertech/forge` version from `package.json`, and ask which version the user wants if it isn't clear.
- Load the migration guide:

```
get_version_migration_guide(from: "v2", to: "v3")
```

## 2. Take an inventory

Search the codebase for what the guide changes: each renamed or removed element and attribute, old import paths, CSS custom properties and class names. Write the list down with the number of matches for each, so you can show progress and confirm nothing is missed.

## 3. Upgrade in batches

- Update the packages first, including adapters such as `@tylertech/forge-angular` or `@tylertech/forge-react`.
- Then fix one kind of change at a time across the app, such as one renamed element, rather than one file at a time.
- When a change needs more than a rename, look up the new API with `get_component_docs(component: "forge-…")` or the matching block with `get_forge_blocks(component: "forge-…")`.

## 4. Validate

After each batch, call `validate_markup(html: "…", framework: "…")` on the changed templates. Pass the target version as `version` if the validator should check against it. Fix every error before starting the next batch.

## 5. Report

Summarize what changed, anything you couldn't migrate automatically, and what the user should test by hand, such as theming, dark mode and keyboard behavior.
