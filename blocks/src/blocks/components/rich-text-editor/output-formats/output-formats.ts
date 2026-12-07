import '@tylertech/forge-rich-text-editor';
import '@tylertech/forge-rich-text-editor/features';
import type { RichTextEditorComponent } from '@tylertech/forge-rich-text-editor';

const editor = document.getElementById('output-formats-editor') as RichTextEditorComponent;
const jsonOutput = document.getElementById('output-formats-json') as HTMLPreElement;
const htmlOutput = document.getElementById('output-formats-html') as HTMLPreElement;
const markdownOutput = document.getElementById('output-formats-markdown') as HTMLPreElement;

const showOutputs = (): void => {
  jsonOutput.textContent = JSON.stringify(editor.toJSON(), null, 2);
  htmlOutput.textContent = editor.toHTML();
  markdownOutput.textContent = editor.toMarkdown();
};

editor.addEventListener('initialized', showOutputs);
editor.addEventListener('change', showOutputs);
