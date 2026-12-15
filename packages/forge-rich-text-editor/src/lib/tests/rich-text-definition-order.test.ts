import { describe, expect, it } from 'vitest';
import type { RichTextContentComponent } from '../rich-text-content.js';

// Nothing is imported statically: the markup has to exist before the package registers its
// elements, the way it does in a static HTML page that loads the package as a module script. Each
// test file gets its own page, so this one runs before anything is registered.
describe('definition order', () => {
  it('should connect a composed content element to its context when the markup exists before the package is imported', async () => {
    document.body.innerHTML = `
      <forge-rich-text-context>
        <forge-rich-text-toolbar label="Formatting"></forge-rich-text-toolbar>
        <forge-rich-text-content></forge-rich-text-content>
      </forge-rich-text-context>
    `;
    const content = document.querySelector<RichTextContentComponent>('forge-rich-text-content');

    await import('../index.js');

    await expect.poll(() => content?.shadowRoot?.querySelector('[contenteditable="true"]')).toBeTruthy();
  });
});
