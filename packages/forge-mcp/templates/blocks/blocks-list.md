# Forge UI Blocks

{{#if query}}**Search:** "{{{query}}}" - showing only blocks close to the best match, ranked by relevance (higher is better).
{{/if}}{{#if category}}**Category:** {{{category}}}
{{/if}}{{#if component}}**Component:** {{{component}}}
{{/if}}**Found:** {{foundCount}} block(s)
{{#if categories}}
## Categories

{{#each categories}}- {{{this.name}}}
{{/each}}{{/if}}
## Blocks

{{#if showScore}}| Name | Description | Components Used | Score | ID |
|------|-------------|-----------------|-------|-----|
{{#each blocks}}| {{{this.name}}} | {{{this.description}}} | {{{this.componentsPreview}}} | {{this.score}} | {{{this.id}}} |
{{/each}}{{else}}| Name | Description | Components Used | ID |
|------|-------------|-----------------|-----|
{{#each blocks}}| {{{this.name}}} | {{{this.description}}} | {{{this.componentsPreview}}} | {{{this.id}}} |
{{/each}}{{/if}}
{{#if hasMore}}
*Showing {{shownCount}} of {{totalCount}} blocks. Use `limit` parameter to see more.*
{{/if}}
{{#if topBlockCode}}
{{{topBlockCode}}}
{{else}}
To get the code for a block, call this tool with `blockId` (add `include_code: true` to a search to get the best match's code in the same call):
```
get_forge_blocks(blockId: "cards/avatar-card/avatar-card")
```
{{/if}}
