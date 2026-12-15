# Rich Text Editor

Rich text editor provides a WYSIWYG editing surface for formatted text, and a read-only renderer for displaying it.

## Overview

The rich text editor lets users write and format text, such as notes, comments and descriptions, with headings, lists, emphasis and links. It's built on [Tiptap](https://tiptap.dev/) and comes with a read-only renderer for displaying the saved content elsewhere in an app.

It ships in its own package, `@tylertech/forge-rich-text-editor`, so apps that don't need it don't pay for Tiptap. It usually sits in a form alongside text fields, or in a card or dialog where users add a comment.

## Usage

`forge-rich-text-editor` only supports the formatting of the feature elements slotted into it. Slot `forge-rte-standard-tools` for headings, bold, italic, underline, strikethrough, lists, alignment and undo, and add `forge-rte-code` and `forge-rte-link` when you need them. Read the content with `toJSON()` or the `change` event, and display it with `forge-rich-text-renderer`. For plain text, or a single line, use a [text field](./text-field.md) instead.

## Rules

**Do**

- Start with forge-rte-standard-tools, and add the code and link tools only when users need them.
- Store the ProseMirror document from toJSON(), and display it with forge-rich-text-renderer.
- Give the editor a visible label, and set max-length with a character count when the content has a limit.
- Use read-only, not disabled, for content users may need to select or copy.

**Don't**

- Don't use a rich text editor for plain text or a single line — use a text field.
- Don't pass an HTML string to forge-rich-text-renderer; it renders as escaped text.
- Don't rely on FormData to submit the editor's value; it isn't a native form control.
- Don't load content that uses formatting the editor's features don't support; that formatting is dropped.

## Basic usage

Slot `forge-rte-standard-tools` into the editor. An editor with nothing slotted keeps text but supports no formatting.

Example (A rich text editor with the standard formatting tools.): `get_forge_blocks(blockId: "components/rich-text-editor/demo/demo")`

## Composed toolbar

To place the toolbar apart from the content, for a fixed toolbar or a custom layout, wrap them in `forge-rich-text-context` instead of using `forge-rich-text-editor`. Put the tools in a `forge-rich-text-toolbar`, which gives them the toolbar role, an accessible name from its `label`, and a single tab stop, and add a `forge-rich-text-content` for the editing area. `forge-rich-text-context` takes the same properties and events as the editor.

Example (A toolbar and content area laid out separately inside forge-rich-text-context.): `get_forge_blocks(blockId: "components/rich-text-editor/composed-toolbar/composed-toolbar")`

## Output formats

`toJSON()` returns the ProseMirror document, the same value the `change` event emits. Store it to save the content without a round trip through HTML. `toHTML()` returns sanitized HTML, and `toMarkdown()` returns Markdown.

The `content` property accepts either an HTML string or a document; the `content` attribute only accepts HTML. Documents are stricter: one mark the editor has no feature for discards the whole document, while HTML just loses that formatting. The editor reports a discarded document through its `error` event, with `context: 'Invalid document content'`. Load a document into an editor with the same features as the one that saved it.

Example (The editor's content as a ProseMirror document, HTML and Markdown, updating as you type.): `get_forge_blocks(blockId: "components/rich-text-editor/output-formats/output-formats")`

## Renderer

`forge-rich-text-renderer` displays saved content read-only, with no toolbar. Its `content` property only takes a ProseMirror document. To display HTML, convert it first with `toRichTextDocument(html)`.

Example (Saved content displayed read-only with forge-rich-text-renderer.): `get_forge_blocks(blockId: "components/rich-text-editor/renderer/renderer")`

The renderer has `role="article"` unless you set another role. Give it an `aria-label` or `aria-labelledby` when there's more than one on the page.

## Links

`forge-rte-link` adds a link tool that opens a popover for the URL. Dangerous protocols such as `javascript:` are always rejected, in typed and pasted links. With `auto-protocol`, a URL with no protocol gets `https://`. Links open in a new tab with `rel="noopener noreferrer nofollow"`.

Example (An editor with the link tool. Select text, then use the link button to add a URL.): `get_forge_blocks(blockId: "components/rich-text-editor/links/links")`

## Character limits

`max-length` limits the number of characters, and each block boundary, like a new paragraph, counts as one. Typing and pasting stop at the limit, and a paste that would go over it is refused rather than cut short. `show-character-count` and `show-word-count` add counters below the editor.

Content set through `content` loads even when it's over the limit. The editor then shows `error-message` and reports `{ isValid, errors }` through its `validation` event, which you can use to block a form submission.

Example (An editor with a 500 character limit and character and word counts.): `get_forge_blocks(blockId: "components/rich-text-editor/character-limits/character-limits")`

## Disabled

`disabled` dims the whole editor, and the content can't be edited or selected.

Example (A disabled rich text editor.): `get_forge_blocks(blockId: "components/rich-text-editor/disabled/disabled")`

## Read-only

`readonly` keeps the content selectable and copyable, and only dims the toolbar. Use it for content users may need to read or quote. In a composed layout, `--forge-rich-text-toolbar-readonly-opacity` sets how much `forge-rich-text-toolbar` is dimmed.

Example (A read-only rich text editor.): `get_forge_blocks(blockId: "components/rich-text-editor/read-only/read-only")`

## Form integration

The editor isn't a native form control, so it isn't included in `FormData` and a form reset doesn't clear it. Read its value on submit with `toJSON()` or `toHTML()`, and clear it on reset by setting `content` to an empty string. See <a href={`${import.meta.env.BASE_URL}developing/forms/`}>Forms</a> for validation patterns.

Example (A form that reads the editor's content on submit and clears it on reset.): `get_forge_blocks(blockId: "components/rich-text-editor/form-integration/form-integration")`

## Pasting and sanitization

All content is sanitized before it reaches the editor, whether it's set through `content` or pasted. Dangerous elements and `on*` handlers are removed, and every URL is protocol-checked. The `text-align`, `color` and `background-color` styles are kept, but `class` and `data-*` attributes are removed, so formatting that depends on them is lost.

To paste plain text only, set the `allowPasteFormatting` property to `false`. It's a boolean attribute that defaults to on, so set the property rather than the attribute, and set it before the editor initializes: changing it on a live editor has no effect. Users can paste plain text at any time with <kbd>Ctrl+Shift+V</kbd> (<kbd>Cmd+Shift+V</kbd> on macOS).

```js
const editor = document.createElement('forge-rich-text-editor');
editor.allowPasteFormatting = false;
editor.append(document.createElement('forge-rte-standard-tools'));
container.append(editor);
```

## Installation

### NPM

The rich text editor is in its own package, so apps that don't use it never load Tiptap. `@tylertech/forge` is a peer dependency, which your app already has.

```bash
npm install @tylertech/forge-rich-text-editor
```

### Registration

The core elements and the feature elements are registered separately, so an app only loads the tools it uses. Import both entry points to register everything:

```ts
import '@tylertech/forge-rich-text-editor';
import '@tylertech/forge-rich-text-editor/features';
```

Or call the define functions:

```ts
import { defineRichTextEditorComponents } from '@tylertech/forge-rich-text-editor';
import { defineRteFeatureComponents } from '@tylertech/forge-rich-text-editor/features';

defineRichTextEditorComponents();
defineRteFeatureComponents();
```

The package root registers `forge-rich-text-editor`, `forge-rich-text-renderer`, `forge-rich-text-context`, `forge-rich-text-content` and `forge-rich-text-toolbar`. The `/features` entry point registers the `forge-rte-*` tools.

### React

```bash
npm install @tylertech/forge-rich-text-editor-react @tylertech/forge-rich-text-editor
```

Importing a component registers its element, so there's no define call to make:

```tsx
import { ForgeRichTextEditor, ForgeRteStandardTools } from '@tylertech/forge-rich-text-editor-react';

export const Editor = () => (
  <ForgeRichTextEditor maxLength={500} onChange={event => console.log(event.detail)}>
    <ForgeRteStandardTools />
  </ForgeRichTextEditor>
);
```

### Angular

```bash
npm install @tylertech/forge-rich-text-editor-angular @tylertech/forge-rich-text-editor
```

Import `ForgeRteModule` for every element, or the individual modules you need. Importing a module registers its element.

```ts
import { ForgeRteModule } from '@tylertech/forge-rich-text-editor-angular';

@NgModule({
  imports: [ForgeRteModule]
})
export class AppModule {}
```

```html
<forge-rich-text-editor [maxLength]="500" (change)="onChange($event)">
  <forge-rte-standard-tools></forge-rte-standard-tools>
</forge-rich-text-editor>
```

## Accessibility

### Keyboard interaction

The toolbar follows the [WAI-ARIA toolbar pattern](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) and is a single tab stop. `forge-rich-text-editor` does this for you. In a composed layout, wrap the tools in `forge-rich-text-toolbar` to get the same behavior; tools in a plain container are each their own tab stop.

| Key                                            | Action                                                                                                         |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| <kbd>Tab</kbd>                                 | Moves focus into the toolbar, on the last tool used, then into the content.                                    |
| <kbd>Right Arrow</kbd> / <kbd>Left Arrow</kbd> | Moves to the next or previous tool, reversed in right-to-left layouts. Focus stops at the first and last tool. |
| <kbd>Home</kbd> / <kbd>End</kbd>               | Moves to the first or last tool.                                                                               |
| <kbd>Enter</kbd> / <kbd>Space</kbd>            | Activates the focused tool.                                                                                    |
| <kbd>Enter</kbd> (link popover)                | Applies the link, if the URL is valid.                                                                         |
| <kbd>Escape</kbd> (link popover)               | Closes the popover without changing the link.                                                                  |

Disabled tools are skipped.

### Formatting shortcuts

Each shortcut works in the content while the feature that provides it is slotted. Use <kbd>Cmd</kbd> in place of <kbd>Ctrl</kbd> on macOS.

| Shortcut                                                             | Action                               | Feature                  |
| -------------------------------------------------------------------- | ------------------------------------ | ------------------------ |
| <kbd>Ctrl+B</kbd>                                                    | Bold                                 | `forge-rte-bold`         |
| <kbd>Ctrl+I</kbd>                                                    | Italic                               | `forge-rte-italic`       |
| <kbd>Ctrl+U</kbd>                                                    | Underline                            | `forge-rte-underline`    |
| <kbd>Ctrl+Shift+S</kbd>                                              | Strikethrough                        | `forge-rte-strike`       |
| <kbd>Ctrl+E</kbd>                                                    | Inline code                          | `forge-rte-code`         |
| <kbd>Ctrl+Alt+1</kbd> to <kbd>Ctrl+Alt+3</kbd>                       | Heading 1 to 3                       | `forge-rte-heading`      |
| <kbd>Ctrl+Shift+8</kbd>                                              | Bulleted list                        | `forge-rte-bullet-list`  |
| <kbd>Ctrl+Shift+7</kbd>                                              | Numbered list                        | `forge-rte-ordered-list` |
| <kbd>Ctrl+Shift+L</kbd> / <kbd>E</kbd> / <kbd>R</kbd> / <kbd>J</kbd> | Align left, center, right or justify | `forge-rte-align`        |
| <kbd>Ctrl+Z</kbd>                                                    | Undo                                 | `forge-rte-undo-redo`    |
| <kbd>Ctrl+Shift+Z</kbd> or <kbd>Ctrl+Y</kbd>                         | Redo                                 | `forge-rte-undo-redo`    |
| <kbd>Ctrl+Shift+V</kbd>                                              | Paste as plain text                  | Always available         |

### Screen reader behavior

- The editable area is a multi-line textbox. Tiptap builds its own `contenteditable` element inside the content area, and that inner element is the real control: it receives focus and is where assistive technology lands. Attributes on the outer `forge-rich-text-editor` don't reach it.
- Formatting tools are toggle buttons that expose their state with `aria-pressed` and are disabled with the editor. Undo and redo are plain buttons with no pressed state. Bold, italic, underline, undo and redo also list their shortcut in `aria-keyshortcuts`.
- Applying formatting is announced politely through Forge's live announcer, for example "Bold applied", so it isn't a silent action.
- `forge-rich-text-renderer` has `role="article"` unless you set another role.

### Labeling

- The editable area is always named "Rich text editor content", and there's currently no way to change that name or point it at your own label. Put a visible label next to the editor so sighted users know what it's for, and describe its purpose in the surrounding content.
- In a composed layout, give `forge-rich-text-toolbar` a `label` so the toolbar has an accessible name.
- Give each `forge-rich-text-renderer` an `aria-label` or `aria-labelledby` when there's more than one on a page.
- Every tool has a default label, which you can change for localization: `label` on most tools, `h1-label` to `h3-label` on `forge-rte-heading`, `left-label` to `justify-label` on `forge-rte-align`, and `undo-label` and `redo-label` on `forge-rte-undo-redo`.

### Disabled and read-only

Both states stop editing and disable the tools. `disabled` also dims the content and blocks selecting it, and the content area reports `aria-disabled`. `readonly` leaves the content at full contrast and selectable, so users can still read and copy it, and reports `aria-readonly`. Prefer `readonly` for content users need to read.
