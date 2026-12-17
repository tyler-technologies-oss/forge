---
name: review
description: Review Tyler Forge UI against the Forge design system and accessibility rules, then list what to fix, by severity. Use when the user asks to review, audit, critique or polish a Forge screen, a pull request with Forge markup, or UI that doesn't look right.
---

# Review Forge UI

Find what keeps a screen from looking and working like a well-built Tyler Forge app, and say exactly how to fix each issue the Forge way.

## 1. Gather the UI

- Read the templates, HTML and stylesheets for the screens in scope. For a pull request, review the changed files.
- Note the framework, so you can pass it to the validator.

## 2. Run the validator

Call `validate_markup` once per screen with its whole template:

```
validate_markup(html: "…", framework: "react")
```

It checks every Forge tag, attribute, slot, event and icon name, plus inline styles, card title styles, styled divs and native tables used in place of Forge components, and missing imports. Each of its errors is a finding.

## 3. Review the design

Go through [the review checklist](references/design-checklist.md) section by section: layout, containers, typography, spacing, color, actions, states and accessibility. Look up the detail behind a rule with `get_forge_guidance`, for example `get_forge_guidance(topic: "design/layout")`, and the patterns to avoid with `get_forge_guidance(topic: "anti-patterns")`.

To confirm a component's correct API, use `get_component_docs(component: "forge-…")`. To see how a pattern should be built, find its block with `get_forge_blocks(query: "…")`.

## 4. Report

Group findings by severity:

- **Must fix:** validator errors, broken accessibility (missing labels or names, keyboard traps), and markup that won't render.
- **Should fix:** design-rule breaks a user would notice, such as the wrong title styles, custom colors or spacing, actions floating outside toolbars, or missing empty and loading states.
- **Polish:** small inconsistencies with the blocks.

For each finding give:

- where it is (the file and element)
- what's wrong
- the Forge fix: the component, slot, token or block to use
- the guidance topic that backs the rule

Keep it short. Name the two or three changes that would improve the screen most, first.

## 5. Fix, if asked

Apply the fixes, starting from the matching blocks rather than patching structure by hand. Then validate each changed screen again until it passes.
