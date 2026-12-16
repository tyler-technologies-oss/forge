# ADR-0002: plan_forge_ui — the model states intent, the server does the lookups

## Status

Accepted. Supersedes [ADR-0001](0001-generate-ui-plan-model-composes-plan.md).

## Context

ADR-0001 kept `generate_ui_plan` as a template dispenser, because only the model knows what UI the user wants. The resulting flow was: fetch the template, call `get_forge_blocks` several times, `find_icons`, `get_component_docs` and `get_forge_guidance` to fill it in, `validate_ui_plan` (and fix rounds), then fetch the chosen blocks' code, write markup and validate it. A dashboard prompt took 19 Forge tool calls. Each one is a round trip, and in Claude Code each also pays for loading the tool on demand.

The judgement ADR-0001 protects doesn't happen in the template step. When the model fills in the template, it already knows the layout and features it wants. What it does next is lookups that the server can do just as well, in one response.

## Decision

`plan_forge_ui` replaces `generate_ui_plan` and `validate_ui_plan`. The model passes its intent as structured input: a scope (`app` or `feature`), 1–6 feature phrases, an optional layout phrase, icon names or keywords, and any block ids it already chose. The server returns, in one response:

- an outline that maps each feature to a real block id, with up to 2 alternatives;
- each chosen block's markup, up to a size cap (`MAX_PLAN_CODE_CHARS`), with later blocks listed by id;
- the docs' Do/Don't rules for every `forge-*` tag in that markup (`componentRules` in the docs site's `rules.json`);
- the fixed heading and token style rules;
- verified icon names, with alternatives for keywords that aren't icons;
- the imports and icon registration for the chosen framework;
- the next step: adapt the blocks, then call `validate_markup` once.

The composition rules `validate_ui_plan` enforced (no page title inside a card, no hand-rolled tables, legal typography styles) move into `validate_markup`, where they run on the markup the model actually wrote.

The principle of ADR-0001 still holds: the server never interprets the user's request. It runs a block search for each phrase the model chose, and the model decides whether to keep a match, swap in an alternative or compose the feature itself.

## Consequences

- Invalid block ids, tags and icon names can't enter a plan, because the server picks them from its catalogues.
- A typical feature takes 2–4 Forge calls (`plan_forge_ui`, write, `validate_markup`, maybe one fix round), and a full app 3–6.
- Plan quality depends on block search. Weak matches send the model back to `get_forge_blocks`, so the eval harness (`evals/`) tracks the extra calls per prompt.
- `generate_ui_plan` and `validate_ui_plan` stay registered while `FORGE_MCP_LEGACY_TOOLS` is on, for plugins that still gate on them.
