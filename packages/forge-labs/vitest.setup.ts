import { afterEach, expect, type TestContext } from 'vitest';
import { cleanup } from 'vitest-browser-lit';
import { page, userEvent } from 'vitest/browser';
import axe from 'axe-core';
import { DismissibleStack } from '@tylertech/forge';

const FEATURE_TEST_FILE = /\.feature\.test\.ts$/;
const DEFAULT_VIEWPORT = { width: 800, height: 600 };
const OVERLAY_SELECTOR = 'forge-tooltip, forge-popover, forge-dialog, forge-toast, forge-overlay, forge-menu, forge-bottom-sheet';

/**
 * vitest-cucumber runs each Gherkin step as its own test, so the page a `Given` builds has to survive
 * until the scenario's last step. Scenarios are suites, which makes the last step the suite's last task.
 */
function isMidScenario({ task }: TestContext): boolean {
  if (!FEATURE_TEST_FILE.test(task.file.name)) {
    return false;
  }
  return task.suite?.tasks.at(-1) !== task;
}

afterEach(async ctx => {
  if (isMidScenario(ctx)) {
    return;
  }

  cleanup();
  await page.viewport(DEFAULT_VIEWPORT.width, DEFAULT_VIEWPORT.height);
  userEvent.cleanup();
  document.body.querySelectorAll(OVERLAY_SELECTOR).forEach(el => el.remove());
  DismissibleStack.instance.getAll().forEach(el => DismissibleStack.instance.remove(el));
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
  document.body.innerHTML = '';
  await userEvent.hover(document.body);
});

function describeViolation({ id, impact, help, nodes }: axe.Result): string {
  return `- ${id} (${impact}): ${help}\n${nodes.map(({ html }) => `    ${html}`).join('\n')}`;
}

expect.extend({
  async toBeAccessible(received: Element, options?: axe.RunOptions) {
    const { violations } = await axe.run(received, options ?? {});
    const pass = violations.length === 0;
    return {
      pass,
      message: () =>
        pass ? 'Expected element to have accessibility violations' : `Found ${violations.length} violations:\n${violations.map(describeViolation).join('\n')}`
    };
  }
});
