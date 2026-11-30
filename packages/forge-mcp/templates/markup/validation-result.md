{{#if valid}}Markup valid: {{elementCount}} Forge element{{#unless (eq elementCount 1)}}s{{/unless}} checked ({{join tags ", "}}){{#if warnings.length}}, {{warnings.length}} warning{{#unless (eq warnings.length 1)}}s{{/unless}}{{/if}}.
{{else}}Markup has {{errors.length}} error{{#unless (eq errors.length 1)}}s{{/unless}}{{#if warnings.length}} and {{warnings.length}} warning{{#unless (eq warnings.length 1)}}s{{/unless}}{{/if}} across {{elementCount}} Forge element{{#unless (eq elementCount 1)}}s{{/unless}}.
{{/if}}{{#if checkedAgainst}}Checked against {{{checkedAgainst}}}.
{{/if}}{{#each groups}}
{{this.rule}} ({{this.issues.length}}){{#if this.fix}}: {{{this.fix}}} See get_forge_guidance(topic: "{{this.topic}}").{{/if}}
{{#each this.issues}}- {{this.line}}:{{this.col}} {{#if (eq this.severity "warning")}}warning {{/if}}<{{this.tag}}> {{{this.message}}}{{#if this.suggestions.length}} Did you mean {{{join this.suggestions " or "}}}?{{/if}}
{{/each}}{{/each}}{{#unless valid}}
Fix every error above in one edit, then call `validate_markup` again with the whole page. Standard HTML, ARIA and data-* attributes are not checked.
{{/unless}}
