# Tyler Forge Task

{{{task}}}

---

{{#if rules}}
Follow these Forge rules and workflow exactly. Read any linked guidance page with `get_forge_guidance(topic: "...")`.

{{{rules}}}
{{else}}
Call `get_forge_guidance(topic: "rules")` first and follow the Forge rules and workflow it returns exactly. Then call `plan_forge_ui` once with the scope, features and icons, adapt the blocks it returns, and call `validate_markup` once with the whole page.
{{/if}}

**Use MCP tools for ALL Tyler Forge information. Never rely on general knowledge or assumptions.**
