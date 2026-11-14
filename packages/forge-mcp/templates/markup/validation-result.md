{{#if valid}}Markup valid: {{elementCount}} Forge element{{#unless (eq elementCount 1)}}s{{/unless}} checked ({{join tags ", "}}){{#if warnings.length}}, {{warnings.length}} warning{{#unless (eq warnings.length 1)}}s{{/unless}}{{/if}}.
{{else}}Markup has {{errors.length}} error{{#unless (eq errors.length 1)}}s{{/unless}}{{#if warnings.length}} and {{warnings.length}} warning{{#unless (eq warnings.length 1)}}s{{/unless}}{{/if}} across {{elementCount}} Forge element{{#unless (eq elementCount 1)}}s{{/unless}}.
{{/if}}{{#if checkedAgainst}}Checked against {{{checkedAgainst}}}.
{{/if}}{{#if issues.length}}
{{/if}}{{#each issues}}- {{this.line}}:{{this.col}} {{this.severity}} <{{this.tag}}> {{{this.message}}}{{#if this.suggestions.length}} Did you mean {{{join this.suggestions " or "}}}?{{/if}}
{{/each}}{{#unless valid}}
Fix the errors above and call `validate_markup` again. Standard HTML, ARIA and data-* attributes are not checked.
{{/unless}}
