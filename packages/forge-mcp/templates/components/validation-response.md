{{#if (and (eq invalidApis.length 0) (eq deprecatedApis.length 0))}}`<{{tagName}}>`: all {{totalValidated}} API{{#unless (eq totalValidated 1)}}s{{/unless}} valid ({{#each validApis}}{{name}}{{#unless @last}}, {{/unless}}{{/each}}).{{#if manifestSource}} Checked against {{manifestSource.packageName}}{{#if manifestSource.version}}@{{manifestSource.version}}{{/if}}.{{/if}}
{{else}}# API Validation Results: {{tagName}}
{{#if manifestSource}}
Checked against `{{manifestSource.packageName}}{{#if manifestSource.version}}@{{manifestSource.version}}{{/if}}` ({{#if manifestSource.isPinned}}requested version{{else if manifestSource.isInstalled}}installed in this project{{else if (eq manifestSource.source "latest")}}latest published release, no local install found; pass `version` to check another release{{else}}snapshot bundled with this MCP server, no local install found; pass `version` to check another release{{/if}}).
{{/if}}
{{#if invalidApis.length}}
## Unmatched APIs

Standard HTML, ARIA and data-* attributes are always valid and can be ignored. Replace component-specific names using Available APIs below. This tool checks API names only; do not restructure markup based on it.

{{#each invalidApis}}
- **`{{name}}`** ({{apiType}})
{{/each}}

{{#if manifestSource.isInstalled}}
**Version mismatch?** These results reflect the installed `{{manifestSource.packageName}}{{#if manifestSource.version}}@{{manifestSource.version}}{{/if}}`. An API from newer docs or a block may need an upgrade.

{{/if}}
{{/if}}
{{#if deprecatedApis.length}}
## Deprecated APIs

{{#each deprecatedApis}}
- **`{{name}}`** ({{apiType}}){{#if deprecationMessage}}: {{deprecationMessage}}{{/if}}
{{/each}}

{{/if}}
{{#if validApis.length}}
Valid: {{#each validApis}}{{name}}{{#unless @last}}, {{/unless}}{{/each}}

{{/if}}
{{#if invalidApis.length}}
## Available APIs

{{#if availableApis.properties.length}}
**Properties:**
{{#each availableApis.properties}}
- **`{{name}}`**{{#if description}} - {{description}}{{/if}}
{{/each}}
{{/if}}
{{#if availableApis.attributes.length}}
**Attributes:**
{{#each availableApis.attributes}}
- **`{{name}}`**{{#if description}} - {{description}}{{/if}}
{{/each}}
{{/if}}
{{#if availableApis.events.length}}
**Events:**
{{#each availableApis.events}}
- **`{{name}}`**{{#if description}} - {{description}}{{/if}}
{{/each}}
{{/if}}
{{#if availableApis.methods.length}}
**Methods:**
{{#each availableApis.methods}}
- **`{{name}}`**{{#if description}} - {{description}}{{/if}}
{{/each}}
{{/if}}
{{#if availableApis.slots.length}}
**Slots:**
{{#each availableApis.slots}}
- **`{{name}}`**{{#if description}} - {{description}}{{/if}}
{{/each}}
{{/if}}
{{#if availableApis.cssProperties.length}}
**CSS Properties:**
{{#each availableApis.cssProperties}}
- **`{{name}}`**{{#if description}} - {{description}}{{/if}}
{{/each}}
{{/if}}
{{#if availableApis.cssParts.length}}
**CSS Parts:**
{{#each availableApis.cssParts}}
- **`{{name}}`**{{#if description}} - {{description}}{{/if}}
{{/each}}
{{/if}}
{{#if availableApis.cssClasses.length}}
**CSS Classes:**
{{#each availableApis.cssClasses}}
- **`{{name}}`**{{#if description}} - {{description}}{{/if}}
{{/each}}
{{/if}}
{{/if}}
{{/if}}
