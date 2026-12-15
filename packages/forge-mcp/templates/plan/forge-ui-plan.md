# Forge UI plan ({{scope}})

## Outline
{{#each planned}}- {{{this.role}}} → {{{this.name}}} (`{{this.id}}`){{#if this.alternatives.length}}. Alternatives: {{#each this.alternatives}}`{{this}}`{{#unless @last}}, {{/unless}}{{/each}}{{/if}}
{{/each}}{{#each unmatched}}- {{{this.feature}}} → no block matches. Compose it from the components in the blocks below, or try get_forge_blocks(query: "{{{this.query}}}").
{{/each}}{{#each invalidIds}}- `{{this.id}}` is not a block id.{{#if this.suggestions.length}} Did you mean {{#each this.suggestions}}`{{this}}`{{#unless @last}} or {{/unless}}{{/each}}?{{/if}}
{{/each}}
To swap a block for an alternative, call get_forge_blocks(blockId: "...").

## Blocks
{{#each planned}}
### {{{this.role}}}: {{{this.name}}} (`{{this.id}}`)
{{#if this.pagePattern}}A page pattern shown in a full app. In an existing app, keep the `body-header` toolbar, the body, and any right drawer, and drop the `forge-app-layout` shell, app bar and navigation.
{{/if}}{{#if this.code}}```html
{{{this.code}}}
```
{{#if this.script}}Its script sets what the markup can't, such as table columns, cell templates and data. Port it with the markup.
```js
{{{this.script}}}
```
{{/if}}{{else}}Code left out to keep this response small: get_forge_blocks(blockId: "{{this.id}}").
{{/if}}{{/each}}
{{#if componentRules.length}}
## Component rules
{{#each componentRules}}
**{{this.tag}}**
{{#each this.rules}}- {{{this}}}
{{/each}}{{/each}}{{/if}}
## Style rules
- Page and dialog titles are styled text-heading4; card and drawer titles text-heading3. The h1–h6 element follows the page outline: the app bar title is the h1, so content headings start at h2.
- Spacing, color and shape come from Forge tokens (var(--forge-spacing-*), var(--forge-theme-*)) in a stylesheet class. No inline styles.
- Use Forge components, not styled divs or native tables, and only the tags, attributes and slots shown in these blocks.

## Icons
{{#if iconsFound.length}}Verified: {{#each iconsFound}}`{{this}}`{{#unless @last}}, {{/unless}}{{/each}}
{{/if}}{{#each iconsMissing}}Not an icon: `{{this.name}}`{{#if this.alternatives.length}}; use {{#each this.alternatives}}`{{this}}`{{#unless @last}} or {{/unless}}{{/each}}{{/if}}
{{/each}}{{#unless iconImports.length}}{{#unless iconsMissing.length}}No icons.
{{/unless}}{{/unless}}
## Setup
{{#if isPlain}}```html
<link rel="stylesheet" href="https://cdn.forge.tylertech.com/v1/css/tyler-font.css" />
<link rel="stylesheet" href="https://cdn.forge.tylertech.com/v1/libs/@tylertech/forge@{{version}}/forge.css" />
<!-- Prototype only: the Forge Tailwind utility classes the blocks use (p-small, gap-medium, ...) -->
<link rel="stylesheet" href="https://forge.tylerdev.io/blocks/v1/styles.css" />
<script type="module" src="https://cdn.forge.tylertech.com/v1/libs/@tylertech/forge@{{version}}/index.js"></script>
{{#each subpathImports}}<script type="module" src="https://cdn.forge.tylertech.com/v1/libs/@tylertech/forge@{{../version}}/{{this}}/index.js"></script>
{{/each}}```
{{#if iconImports.length}}Add the `external` attribute to every `<forge-icon>` so it loads from the CDN.
{{/if}}{{else}}```js
import '@tylertech/forge';
{{#each subpathImports}}import '@tylertech/forge/{{this}}';
{{/each}}{{#if iconImports.length}}import { IconRegistry } from '@tylertech/forge';
import { {{join iconImports ", "}} } from '@tylertech/tyler-icons';

IconRegistry.define([{{join iconImports ", "}}]);
{{/if}}```
{{#if frameworkTopic}}Framework setup: get_forge_guidance(topic: "{{frameworkTopic}}").
{{/if}}{{/if}}
## Next step
Adapt these blocks into one page: keep their structure, slots and classes, change the content, and add the icons and imports above. Then call validate_markup once with the whole page{{#if validateFramework}} (framework: "{{validateFramework}}"){{/if}}.
