import '@tylertech/forge-rich-text-editor';
import { RICH_TEXT_STANDARD_FEATURES, toRichTextDocument, type RichTextRendererComponent } from '@tylertech/forge-rich-text-editor';

// The renderer takes a ProseMirror document, usually the one saved from the editor's toJSON().
// An HTML string renders as escaped text, so convert HTML with toRichTextDocument() first.
const savedDocument = toRichTextDocument(
  `<h2>Release notes</h2>
  <p>This content is displayed read-only through <code>forge-rich-text-renderer</code>.</p>
  <ul>
    <li><p>Displays saved content without a toolbar</p></li>
    <li><p>Keeps the formatting and structure of the document</p></li>
  </ul>
  <p><em>Use it for comments, notes and any other content users read but don't edit.</em></p>`,
  [...RICH_TEXT_STANDARD_FEATURES, 'code']
);

const renderer = document.getElementById('renderer-demo') as RichTextRendererComponent;
renderer.content = savedDocument;
