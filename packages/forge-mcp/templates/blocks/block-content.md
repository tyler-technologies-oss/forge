# {{{block.name}}}

{{{block.description}}}
**ID:** {{{block.id}}} | **Tags:** {{{join block.tags ", "}}}{{#if block.componentsUsed.length}} | **Components:** {{{join block.componentsUsed ", "}}}{{/if}}

```html
{{{content}}}
```
{{#if script}}
The block's script sets what the markup can't, such as table columns, cell templates and data. Port it with the markup.

```js
{{{script}}}
```
{{/if}}
