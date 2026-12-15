import '@tylertech/forge-rich-text-editor';
import '@tylertech/forge-rich-text-editor/features';
import type { RichTextEditorComponent } from '@tylertech/forge-rich-text-editor';

const form = document.getElementById('form-integration-form') as HTMLFormElement;
const editor = document.getElementById('form-integration-editor') as RichTextEditorComponent;
const output = document.getElementById('form-integration-output') as HTMLPreElement;

form.addEventListener('submit', evt => {
  evt.preventDefault();
  const title = new FormData(form).get('title');
  output.textContent = [`title:    ${title}`, `toHTML(): ${editor.toHTML()}`, `toJSON(): ${JSON.stringify(editor.toJSON())}`].join('\n\n');
});

// The editor isn't form-associated, so a form reset doesn't clear it.
form.addEventListener('reset', () => {
  editor.content = '';
  output.textContent = 'Submit to see the extracted values.';
});
