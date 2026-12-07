{{#each groups}}
{{#if ../showGroupHeadings}}## "{{this.query}}"
{{else}}Icons for "{{this.query}}":
{{/if}}{{#if this.hasResults}}{{#each this.results}}- `{{name}}` ({{matchType}} {{score}}){{#if keywords.length}} - {{join keywords ", "}}{{/if}}
{{/each}}{{else}}No icons found. Try different search terms.
{{/if}}
{{/each}}
{{#if verification}}
{{#if verification.found.length}}Verified: {{join verification.found ", "}}
{{/if}}{{#each verification.missing}}Not found: `{{name}}`{{#if suggestions.length}} - did you mean {{join suggestions " or "}}?{{/if}}
{{/each}}{{/if}}
{{#if usage}}
Import and register, then use `<forge-icon name="..."></forge-icon>`:

```javascript
import { {{#each usage.results}}{{esmImportName}}{{#unless @last}}, {{/unless}}{{/each}} } from '@tylertech/tyler-icons';
import { IconRegistry } from '@tylertech/forge';

IconRegistry.define([{{#each usage.results}}{{esmImportName}}{{#unless @last}}, {{/unless}}{{/each}}]);
```
{{/if}}
