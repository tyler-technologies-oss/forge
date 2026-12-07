import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { html } from 'lit';
import { renderFixture } from '../../testing/fixture.js';
import type { AiClarificationQuestion, AiClarificationStepperComponent, AiClarificationStepperSubmitEventData } from './ai-clarification-stepper.js';

import './ai-clarification-stepper.js';

const questions: AiClarificationQuestion[] = [
  {
    id: 'field',
    question: 'Which date field?',
    options: [
      { label: 'Report date', value: 'report_date' },
      { label: 'Status date', value: 'status_date', recommended: true }
    ]
  },
  {
    id: 'window',
    question: 'What does last quarter mean?',
    options: [
      { label: 'Calendar quarter', value: 'calendar', recommended: true },
      { label: 'Trailing three months', value: 'trailing' }
    ],
    allowCustom: false
  }
];

const REPORT_DATE = 1;
const SOMETHING_ELSE = 2;

async function createStepper(items: AiClarificationQuestion[] = questions): Promise<AiClarificationStepperComponent> {
  return renderFixture<AiClarificationStepperComponent>(
    html`<forge-ai-clarification-stepper .questions=${items}></forge-ai-clarification-stepper>`,
    'forge-ai-clarification-stepper'
  );
}

function oneEvent(el: HTMLElement, eventName: string): Promise<CustomEvent<AiClarificationStepperSubmitEventData>> {
  return new Promise(resolve =>
    el.addEventListener(eventName, evt => resolve(evt as CustomEvent<AiClarificationStepperSubmitEventData>), {
      once: true
    })
  );
}

function query<T extends HTMLElement>(el: AiClarificationStepperComponent, selector: string): T {
  return el.shadowRoot!.querySelector<T>(selector)!;
}

function radios(el: AiClarificationStepperComponent): HTMLInputElement[] {
  return Array.from(el.shadowRoot!.querySelectorAll<HTMLInputElement>('input[type="radio"]'));
}

function checked(el: AiClarificationStepperComponent): boolean[] {
  return radios(el).map(radio => radio.checked);
}

async function click(el: AiClarificationStepperComponent, selector: string): Promise<void> {
  query(el, selector).click();
  await el.updateComplete;
}

async function choose(el: AiClarificationStepperComponent, index: number): Promise<void> {
  radios(el)[index].click();
  await el.updateComplete;
}

async function type(el: AiClarificationStepperComponent, text: string): Promise<void> {
  const input = query<HTMLInputElement>(el, '.custom-input');
  input.focus();
  input.value = text;
  input.dispatchEvent(new Event('input'));
  await el.updateComplete;
}

function recommendedForAll(el: AiClarificationStepperComponent): HTMLButtonElement {
  return query<HTMLButtonElement>(el, '.option--auto');
}

function active(el: AiClarificationStepperComponent): Element | null {
  return el.shadowRoot!.activeElement;
}

function pressEnter(el: AiClarificationStepperComponent): void {
  query(el, '.custom-input').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
}

describe('AiClarificationStepper', () => {
  it('should contain shadow root', async () => {
    const el = await createStepper();

    expect(el.shadowRoot).toBeTruthy();
  });

  it('should render nothing without questions', async () => {
    const el = await createStepper([]);

    expect(query(el, '.stepper')).toBeNull();
  });

  it('should show the question with the step counter to its right and no progress trail', async () => {
    const el = await createStepper();
    const header = query(el, '.header');

    expect(Array.from(header.children).map(child => child.className)).toEqual(['question', 'counter']);
    expect(query(el, '.counter').textContent).toBe('Step 1 of 2');
    expect(query(el, '.question').textContent).toBe('Which date field?');
    expect(query(el, '.progress')).toBeNull();
  });

  it('should render the recommended option first and preselect it', async () => {
    const el = await createStepper();
    const labels = Array.from(el.shadowRoot!.querySelectorAll('.option-label')).map(label => label.textContent);

    expect(labels.slice(0, 2)).toEqual(['Status date', 'Report date']);
    expect(checked(el)).toEqual([true, false, false]);
    expect(query(el, '.option-recommended').textContent).toBe('· Recommended');
  });

  it('should group options as a labelled radio group sharing one name', async () => {
    const el = await createStepper();
    const group = query(el, '[role="radiogroup"]');

    expect(group.getAttribute('aria-labelledby')).toBe(`${query(el, '.question').id} ${query(el, '.counter').id}`);
    expect(new Set(radios(el).map(radio => radio.name)).size).toBe(1);
  });

  describe('numbered markers', () => {
    function indexes(el: AiClarificationStepperComponent): string[] {
      return Array.from(el.shadowRoot!.querySelectorAll('.option-index')).map(marker => marker.textContent!.trim());
    }

    it('should number every option in display order, including "Something else" and the auto option', async () => {
      const el = await createStepper();

      expect(indexes(el)).toEqual(['1', '2', '3', '4']);
    });

    it('should number past a closed question that has no "Something else"', async () => {
      const el = await createStepper([questions[1]]);

      expect(indexes(el)).toEqual(['1', '2', '3']);
    });

    it('should hide the numbers from assistive technology and keep the radio inside the marker', async () => {
      const el = await createStepper();

      for (const marker of Array.from(el.shadowRoot!.querySelectorAll('.option-marker'))) {
        expect(marker.querySelector('.option-index')!.getAttribute('aria-hidden')).toBe('true');
      }
      for (const marker of Array.from(el.shadowRoot!.querySelectorAll('[role="radiogroup"] .option-marker'))) {
        expect(marker.querySelector('input[type="radio"]')).toBeTruthy();
      }
    });

    it('should fill the chosen marker and leave the others outlined', async () => {
      const el = await createStepper();
      const markers = Array.from(el.shadowRoot!.querySelectorAll<HTMLElement>('.option-index'));
      const fill = (marker: HTMLElement): string => getComputedStyle(marker).backgroundColor;

      const filled = fill(markers[0]);
      const outlined = fill(markers[1]);
      expect(filled).not.toBe(outlined);
      expect(fill(markers[2])).toBe(outlined);

      await choose(el, REPORT_DATE);
      // The marker fades its fill like a `forge-step`, so read the colors once the transitions have settled.
      await Promise.all(markers.flatMap(marker => marker.getAnimations().map(animation => animation.finished)));

      expect(fill(markers[1])).toBe(filled);
      expect(fill(markers[0])).toBe(outlined);
      expect(fill(markers[2])).toBe(outlined);
    });
  });

  it('should hide the dividers from assistive technology', async () => {
    const el = await createStepper();

    for (const divider of Array.from(el.shadowRoot!.querySelectorAll('hr'))) {
      expect(divider.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('should show no "Back" on the first step', async () => {
    const el = await createStepper();

    expect(query(el, '.back-button')).toBeNull();
  });

  it('should advance with "Next" and show "Back" before it', async () => {
    const el = await createStepper();

    await click(el, '.next-button');

    expect(query(el, '.counter').textContent).toBe('Step 2 of 2');
    const actions = Array.from(el.shadowRoot!.querySelectorAll('.actions button'));
    expect(actions.map(button => button.className.split(' ')[0])).toEqual(['back-button', 'next-button']);
  });

  it('should go back to the previous step', async () => {
    const el = await createStepper();

    await click(el, '.next-button');
    await click(el, '.back-button');

    expect(query(el, '.counter').textContent).toBe('Step 1 of 2');
    expect(query(el, '.back-button')).toBeNull();
  });

  it("should select and focus the next step's recommended option when a later option was chosen on this step", async () => {
    const el = await createStepper();
    radios(el)[0].focus();

    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Enter}');
    await el.updateComplete;

    expect(checked(el)).toEqual([true, false]);
    expect(active(el)).toBe(radios(el)[0]);
  });

  it('should move focus to the recommended option when "Next" is pressed', async () => {
    const el = await createStepper();

    await click(el, '.next-button');

    expect(active(el)).toBe(radios(el)[0]);
    expect(checked(el)).toEqual([true, false]);
  });

  it("should move focus to the next step's option when Enter is pressed on an option", async () => {
    const el = await createStepper();
    radios(el)[0].focus();

    await userEvent.keyboard('{Enter}');
    await el.updateComplete;

    expect(query(el, '.counter').textContent).toBe('Step 2 of 2');
    expect(active(el)).toBe(radios(el)[0]);
  });

  it('should move focus to the earlier answer when going back', async () => {
    const el = await createStepper();
    await choose(el, REPORT_DATE);

    await click(el, '.next-button');
    await click(el, '.back-button');

    expect(active(el)).toBe(radios(el)[REPORT_DATE]);
  });

  it('should move focus to the "Something else" option when going back to a typed answer', async () => {
    const el = await createStepper();
    await type(el, 'Assignment date');

    await click(el, '.next-button');
    await click(el, '.back-button');

    expect(active(el)).toBe(radios(el)[SOMETHING_ELSE]);
  });

  it('should label the forward action "Run" on the last step', async () => {
    const el = await createStepper();

    expect(query(el, '.next-button').textContent!.trim()).toBe('Next');
    await click(el, '.next-button');

    expect(query(el, '.next-button').textContent!.trim()).toBe('Run');
  });

  it('should restore the earlier answer when going back', async () => {
    const el = await createStepper();

    await choose(el, REPORT_DATE);
    await click(el, '.next-button');
    await click(el, '.back-button');

    expect(checked(el)).toEqual([false, true, false]);
  });

  it('should render "Something else" as an editable text field by default and omit it when allowCustom is false', async () => {
    const el = await createStepper();

    expect(query<HTMLInputElement>(el, '.custom-input').placeholder).toBe('Something else');
    await click(el, '.next-button');
    expect(query(el, '.custom-input')).toBeNull();
  });

  it('should keep the current answer when tabbing through the "Something else" field', async () => {
    const el = await createStepper();
    radios(el)[0].focus();

    await userEvent.tab();
    await el.updateComplete;

    expect(active(el)).toBe(query(el, '.custom-input'));
    expect(checked(el)).toEqual([true, false, false]);
    expect(query<HTMLButtonElement>(el, '.next-button').disabled).toBe(false);
  });

  it('should move focus to the "Something else" option and keep the typed answer when shift-tabbing out of its field', async () => {
    const el = await createStepper();
    await userEvent.click(query(el, '.custom-input'));
    await userEvent.keyboard('Assignment date');
    await el.updateComplete;

    await userEvent.tab({ shift: true });
    await el.updateComplete;

    expect(active(el)).toBe(radios(el)[SOMETHING_ELSE]);
    expect(checked(el)).toEqual([false, false, true]);
    expect(query<HTMLInputElement>(el, '.custom-input').value).toBe('Assignment date');
  });

  it('should leave the options when shift-tabbing from the selected "Something else" option', async () => {
    const el = await createStepper();
    await userEvent.click(query(el, '.custom-input'));
    await userEvent.keyboard('Assignment date');
    await el.updateComplete;

    await userEvent.tab({ shift: true });
    await userEvent.tab({ shift: true });

    expect(radios(el)).not.toContain(active(el));
    expect(active(el)).not.toBe(query(el, '.custom-input'));
  });

  it('should reach "Next" by tabbing past the "Something else" field', async () => {
    const el = await createStepper([questions[0]]);
    radios(el)[0].focus();

    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();

    expect(active(el)).toBe(query(el, '.next-button'));
  });

  it('should select "Something else" when its text field is pressed with a pointer', async () => {
    const el = await createStepper();

    await userEvent.click(query(el, '.custom-input'));
    await el.updateComplete;

    expect(checked(el)).toEqual([false, false, true]);
  });

  it('should select "Something else" when typing in its field from the keyboard', async () => {
    const el = await createStepper();
    radios(el)[0].focus();

    await userEvent.tab();
    await userEvent.keyboard('Assignment date');
    await el.updateComplete;

    expect(checked(el)).toEqual([false, false, true]);
    expect(query<HTMLButtonElement>(el, '.next-button').disabled).toBe(false);
  });

  it('should select "Something else" when text is typed in its field', async () => {
    const el = await createStepper();

    await type(el, 'Assignment date');

    expect(checked(el)).toEqual([false, false, true]);
    expect(query<HTMLInputElement>(el, '.custom-input').value).toBe('Assignment date');
  });

  it('should label the text field with the question', async () => {
    const el = await createStepper();

    expect(query<HTMLInputElement>(el, '.custom-input').getAttribute('aria-label')).toContain('Which date field?');
    expect(radios(el)[SOMETHING_ELSE].getAttribute('aria-label')).toBe('Something else');
  });

  it('should move focus into the text field on a pointer click of its radio', async () => {
    const el = await createStepper();

    radios(el)[SOMETHING_ELSE].dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true, composed: true }));
    await el.updateComplete;

    expect(el.shadowRoot!.activeElement).toBe(query(el, '.custom-input'));
  });

  it('should leave focus on the radio when "Something else" is chosen from the keyboard', async () => {
    const el = await createStepper();

    radios(el)[SOMETHING_ELSE].focus();
    await choose(el, SOMETHING_ELSE);

    expect(checked(el)[SOMETHING_ELSE]).toBe(true);
    expect(el.shadowRoot!.activeElement).toBe(radios(el)[SOMETHING_ELSE]);
  });

  it('should move into the field and keep every character when typing after arrowing to "Something else"', async () => {
    const el = await createStepper();
    radios(el)[0].focus();

    await userEvent.keyboard('{ArrowUp}');
    await userEvent.keyboard('Assignment date');
    await el.updateComplete;

    expect(active(el)).toBe(query(el, '.custom-input'));
    expect(query<HTMLInputElement>(el, '.custom-input').value).toBe('Assignment date');
    expect(checked(el)).toEqual([false, false, true]);
  });

  it('should keep arrow navigation on the "Something else" radio', async () => {
    const el = await createStepper();
    radios(el)[SOMETHING_ELSE].focus();
    await choose(el, SOMETHING_ELSE);

    await userEvent.keyboard('{ArrowUp}');
    await el.updateComplete;

    expect(active(el)).toBe(radios(el)[REPORT_DATE]);
    expect(checked(el)).toEqual([false, true, false]);
  });

  it('should leave focus on the "Something else" radio for Space and modifier shortcuts', async () => {
    const el = await createStepper();
    radios(el)[SOMETHING_ELSE].focus();
    await choose(el, SOMETHING_ELSE);

    await userEvent.keyboard(' ');
    await userEvent.keyboard('{Control>}a{/Control}');
    await el.updateComplete;

    expect(active(el)).toBe(radios(el)[SOMETHING_ELSE]);
    expect(query<HTMLInputElement>(el, '.custom-input').value).toBe('');
  });

  describe('after a pointer click on an already chosen "Something else" radio', () => {
    async function clickCustomRadioTwice(el: AiClarificationStepperComponent): Promise<void> {
      for (let count = 0; count < 2; count++) {
        radios(el)[SOMETHING_ELSE].dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true, composed: true }));
        await el.updateComplete;
      }
    }

    it('should keep focus in the text field', async () => {
      const el = await createStepper();

      await clickCustomRadioTwice(el);

      expect(active(el)).toBe(query(el, '.custom-input'));
    });

    it('should leave focus on another option when it is chosen next', async () => {
      const el = await createStepper();
      await clickCustomRadioTwice(el);

      radios(el)[REPORT_DATE].focus();
      await choose(el, REPORT_DATE);

      expect(active(el)).toBe(radios(el)[REPORT_DATE]);
    });

    it('should leave focus on the radios when arrowing', async () => {
      const el = await createStepper();
      await clickCustomRadioTwice(el);

      radios(el)[SOMETHING_ELSE].focus();
      await userEvent.keyboard('{ArrowUp}');
      await el.updateComplete;

      expect(active(el)).toBe(radios(el)[REPORT_DATE]);
    });
  });

  it('should show no helper text beneath "Something else" while it is being edited', async () => {
    const el = await createStepper();

    await choose(el, SOMETHING_ELSE);
    await type(el, 'Assignment date');

    expect(query(el, '.options').querySelector('p')).toBeNull();
  });

  it('should disable "Next" until the custom answer has text', async () => {
    const el = await createStepper();

    await choose(el, SOMETHING_ELSE);
    expect(query<HTMLButtonElement>(el, '.next-button').disabled).toBe(true);

    await type(el, '   ');
    expect(query<HTMLButtonElement>(el, '.next-button').disabled).toBe(true);

    await type(el, 'Assignment date');
    expect(query<HTMLButtonElement>(el, '.next-button').disabled).toBe(false);
  });

  it('should advance on Enter in the text field without submitting', async () => {
    const el = await createStepper();
    let submitted = false;
    el.addEventListener('forge-ai-clarification-stepper-submit', () => (submitted = true));

    await type(el, 'Assignment date');
    pressEnter(el);
    await el.updateComplete;

    expect(query(el, '.counter').textContent).toBe('Step 2 of 2');
    expect(submitted).toBe(false);
  });

  it('should ignore Enter while the field is empty and ignore other keys', async () => {
    const el = await createStepper();

    await choose(el, SOMETHING_ELSE);
    pressEnter(el);
    query(el, '.custom-input').dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true, cancelable: true }));
    await el.updateComplete;

    expect(query(el, '.counter').textContent).toBe('Step 1 of 2');
  });

  it('should ignore Enter on the last step', async () => {
    const el = await createStepper([questions[0]]);
    let submitted = false;
    el.addEventListener('forge-ai-clarification-stepper-submit', () => (submitted = true));

    await type(el, 'Assignment date');
    pressEnter(el);
    await el.updateComplete;

    expect(submitted).toBe(false);
  });

  it('should advance on Enter on an option without submitting', async () => {
    const el = await createStepper();
    let submitted = false;
    el.addEventListener('forge-ai-clarification-stepper-submit', () => (submitted = true));
    radios(el)[0].focus();

    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Enter}');
    await el.updateComplete;

    expect(query(el, '.counter').textContent).toBe('Step 2 of 2');
    expect(submitted).toBe(false);
    await click(el, '.back-button');
    expect(checked(el)).toEqual([false, true, false]);
  });

  it('should ignore Enter on the "Something else" option while its field is empty', async () => {
    const el = await createStepper();
    await choose(el, SOMETHING_ELSE);
    radios(el)[SOMETHING_ELSE].focus();

    await userEvent.keyboard('{Enter}');
    await el.updateComplete;

    expect(query(el, '.counter').textContent).toBe('Step 1 of 2');
  });

  it('should ignore Enter on an option on the last step', async () => {
    const el = await createStepper([questions[0]]);
    let submitted = false;
    el.addEventListener('forge-ai-clarification-stepper-submit', () => (submitted = true));
    radios(el)[0].focus();

    await userEvent.keyboard('{Enter}');
    await el.updateComplete;

    expect(submitted).toBe(false);
  });

  it('should expose Enter as a keyboard shortcut on the options except on the last step', async () => {
    const el = await createStepper();

    expect(radios(el).map(radio => radio.ariaKeyShortcuts)).toEqual(['Enter', 'Enter', 'Enter']);
    expect(query<HTMLInputElement>(el, '.custom-input').ariaKeyShortcuts).toBe('Enter');

    await click(el, '.next-button');

    expect(radios(el).map(radio => radio.ariaKeyShortcuts)).toEqual([null, null]);
  });

  describe('keyboard hints', () => {
    function hint(el: AiClarificationStepperComponent, text: string): HTMLElement | undefined {
      return Array.from(el.shadowRoot!.querySelectorAll<HTMLElement>('.key-hint')).find(item => item.textContent?.includes(text));
    }

    function isShown(element: HTMLElement | undefined): boolean {
      return element?.checkVisibility() ?? false;
    }

    it('should show the arrow and Enter hints without focus', async () => {
      const el = await createStepper();

      expect(isShown(hint(el, 'Navigate'))).toBe(true);
      expect(isShown(hint(el, 'Next'))).toBe(true);
    });

    it('should not offer the Enter hint on the last step', async () => {
      const el = await createStepper([questions[0]]);

      expect(isShown(hint(el, 'Navigate'))).toBe(true);
      expect(hint(el, 'Next')).toBeUndefined();
    });

    it('should not show the hints once the answers are sent', async () => {
      const el = await createStepper();

      el.status = 'sent';
      el.answers = [{ questionId: 'field', value: 'status_date', label: 'Status date', custom: false }];
      await el.updateComplete;

      expect(hint(el, 'Navigate')).toBeUndefined();
    });

    it('should hide the hints from assistive technology', async () => {
      const el = await createStepper();

      expect(query(el, '.key-hints').getAttribute('aria-hidden')).toBe('true');
    });
  });

  it('should restore typed custom text when going back', async () => {
    const el = await createStepper();

    await type(el, 'Assignment date');
    await click(el, '.next-button');
    await click(el, '.back-button');

    expect(query<HTMLInputElement>(el, '.custom-input').value).toBe('Assignment date');
    expect(checked(el)[SOMETHING_ELSE]).toBe(true);
  });

  describe('pencil icon', () => {
    const marker = (el: AiClarificationStepperComponent): HTMLElement => query(el, '.option--custom .option-index');

    it('should show the number on "Something else" while it is not chosen', async () => {
      const el = await createStepper();

      expect(marker(el).textContent!.trim()).toBe('3');
      expect(marker(el).querySelector('svg')).toBeNull();
    });

    it('should replace the number with a decorative pencil once "Something else" is chosen', async () => {
      const el = await createStepper();

      await choose(el, SOMETHING_ELSE);

      expect(marker(el).textContent!.trim()).toBe('');
      expect(marker(el).querySelector('svg.forge-icon path')!.getAttribute('d')).toMatch(/^m14\.06 9/);
      expect(marker(el).getAttribute('aria-hidden')).toBe('true');
    });

    it('should bring the number back when another option is chosen', async () => {
      const el = await createStepper();

      await choose(el, SOMETHING_ELSE);
      await choose(el, REPORT_DATE);

      expect(marker(el).textContent!.trim()).toBe('3');
    });

    it('should show the pencil when the text field is pressed with a pointer', async () => {
      const el = await createStepper();

      await userEvent.click(query(el, '.custom-input'));
      await el.updateComplete;

      expect(marker(el).querySelector('svg')).toBeTruthy();
    });
  });

  describe('summary', () => {
    const summary = (el: AiClarificationStepperComponent): string | undefined => el.shadowRoot!.querySelector('.summary')?.textContent ?? undefined;

    const grouping: AiClarificationQuestion = {
      id: 'group',
      question: 'How should results be grouped?',
      options: [
        { label: 'Beat', value: 'beat', recommended: true },
        { label: 'District', value: 'district' }
      ]
    };

    it('should show nothing on the first step', async () => {
      const el = await createStepper();

      expect(summary(el)).toBeUndefined();
    });

    it('should show nothing for a single question', async () => {
      const el = await createStepper([questions[1]]);

      expect(summary(el)).toBeUndefined();
    });

    it("should list the previous step's answer above the buttons, without the current selection", async () => {
      const el = await createStepper();

      await click(el, '.next-button');

      expect(summary(el)).toBe('Status date');
      expect(summary(el)).not.toContain('Calendar quarter');
      expect(query(el, '.summary').nextElementSibling).toBe(query(el, '.actions'));
    });

    it('should separate several previous answers with a bullet, in step order', async () => {
      const el = await createStepper([...questions, grouping]);

      await click(el, '.next-button');
      await click(el, '.next-button');

      expect(summary(el)).toBe('Status date • Calendar quarter');
    });

    it('should show the choices made in earlier steps, including a typed one', async () => {
      const el = await createStepper([...questions, grouping]);

      await choose(el, REPORT_DATE);
      await click(el, '.next-button');
      expect(summary(el)).toBe('Report date');

      await click(el, '.back-button');
      await type(el, 'Assignment date');
      await click(el, '.next-button');
      expect(summary(el)).toBe('Assignment date');
    });

    it("should not change as the current step's selection changes", async () => {
      const el = await createStepper();

      await click(el, '.next-button');
      await choose(el, 1);

      expect(summary(el)).toBe('Status date');
    });

    it('should be styled like the step counter', async () => {
      const el = await createStepper();
      await click(el, '.next-button');
      const counter = getComputedStyle(query(el, '.counter'));
      const label = getComputedStyle(query(el, '.summary'));

      expect(label.fontSize).toBe(counter.fontSize);
      expect(label.fontWeight).toBe(counter.fontWeight);
      expect(label.color).toBe(counter.color);
    });
  });

  it('should submit every chosen answer from the last step', async () => {
    const el = await createStepper();

    await type(el, 'Assignment date');
    await click(el, '.next-button');

    const submitted = oneEvent(el, 'forge-ai-clarification-stepper-submit');
    query(el, '.next-button').click();
    const { detail } = await submitted;

    expect(detail.answers).toEqual([
      { questionId: 'field', value: 'Assignment date', label: 'Assignment date', custom: true },
      { questionId: 'window', value: 'calendar', label: 'Calendar quarter', custom: false }
    ]);
  });

  describe('choose recommended for all', () => {
    it('should be a button after the options, outside the radio group, with an "Auto" badge', async () => {
      const el = await createStepper();
      const button = recommendedForAll(el);

      expect(button.type).toBe('button');
      expect(query(el, '[role="radiogroup"]').contains(button)).toBe(false);
      expect(button.querySelector('.option-label')!.textContent).toBe('Choose recommended for all');
      expect(query(el, '.auto-badge').textContent).toBe('Auto');
    });

    it('should be offered when the question has no "Something else"', async () => {
      const el = await createStepper([questions[1]]);

      expect(radios(el)).toHaveLength(2);
      expect(recommendedForAll(el)).not.toBeNull();
    });

    it('should be omitted when no question has a recommended option', async () => {
      const el = await createStepper([
        {
          id: 'only',
          question: 'Pick one',
          options: [
            { label: 'A', value: 'a' },
            { label: 'B', value: 'b' }
          ]
        }
      ]);

      expect(recommendedForAll(el)).toBeNull();
      expect(el.shadowRoot!.querySelectorAll('hr')).toHaveLength(0);
    });

    it('should submit every recommended answer when pressed', async () => {
      const el = await createStepper();

      await choose(el, REPORT_DATE);
      const submitted = oneEvent(el, 'forge-ai-clarification-stepper-submit');
      recommendedForAll(el).click();
      const { detail } = await submitted;

      expect(detail.answers).toEqual([
        { questionId: 'field', value: 'status_date', label: 'Status date', custom: false },
        { questionId: 'window', value: 'calendar', label: 'Calendar quarter', custom: false }
      ]);
    });

    it('should submit the recommended answers even when "Something else" was left empty', async () => {
      const el = await createStepper();

      await choose(el, SOMETHING_ELSE);
      const submitted = oneEvent(el, 'forge-ai-clarification-stepper-submit');
      recommendedForAll(el).click();
      const { detail } = await submitted;

      expect(detail.answers.map(answer => answer.value)).toEqual(['status_date', 'calendar']);
    });

    it('should not submit when the arrow keys wrap around the options', async () => {
      const el = await createStepper();
      let submitted = false;
      el.addEventListener('forge-ai-clarification-stepper-submit', () => (submitted = true));
      radios(el)[0].focus();

      await userEvent.keyboard('{ArrowUp}');
      await el.updateComplete;
      expect(checked(el)).toEqual([false, false, true]);

      await userEvent.keyboard('{ArrowDown}');
      await el.updateComplete;
      expect(checked(el)).toEqual([true, false, false]);

      expect(submitted).toBe(false);
    });

    it('should be reached with Tab after the options', async () => {
      const el = await createStepper([questions[1]]);
      radios(el)[0].focus();

      await userEvent.tab();

      expect(active(el)).toBe(recommendedForAll(el));
    });

    it('should not be offered after the first step', async () => {
      const el = await createStepper();

      await click(el, '.next-button');

      expect(recommendedForAll(el)).toBeNull();
      expect(el.shadowRoot!.querySelectorAll('hr')).toHaveLength(0);
    });

    it('should be offered again when returning to the first step', async () => {
      const el = await createStepper();

      await click(el, '.next-button');
      await click(el, '.back-button');

      expect(recommendedForAll(el)).not.toBeNull();
    });

    it('should be disabled and not submit while the stepper is sending', async () => {
      const el = await createStepper();
      el.status = 'sending';
      await el.updateComplete;
      let submitted = false;
      el.addEventListener('forge-ai-clarification-stepper-submit', () => (submitted = true));

      recommendedForAll(el).click();

      expect(recommendedForAll(el).disabled).toBe(true);
      expect(submitted).toBe(false);
    });

    it('should fall back to the first option for a question that has no recommended option', async () => {
      const el = await createStepper([
        questions[0],
        {
          id: 'unranked',
          question: 'Pick one',
          options: [
            { label: 'A', value: 'a' },
            { label: 'B', value: 'b' }
          ]
        }
      ]);

      const submitted = oneEvent(el, 'forge-ai-clarification-stepper-submit');
      recommendedForAll(el).click();
      const { detail } = await submitted;

      expect(detail.answers.map(answer => answer.value)).toEqual(['status_date', 'a']);
    });
  });

  it('should preselect the first option when none is recommended', async () => {
    const el = await createStepper([
      {
        id: 'only',
        question: 'Pick one',
        options: [
          { label: 'A', value: 'a' },
          { label: 'B', value: 'b' }
        ]
      }
    ]);

    expect(radios(el)[0].checked).toBe(true);
    const submitted = oneEvent(el, 'forge-ai-clarification-stepper-submit');
    query(el, '.next-button').click();
    const { detail } = await submitted;

    expect(detail.answers[0].value).toBe('a');
  });

  describe('a question with no options', () => {
    const withEmpty: AiClarificationQuestion[] = [questions[0], { id: 'empty', question: 'Nothing to pick?', options: [] }, questions[1]];

    it('should be skipped in the steps', async () => {
      const el = await createStepper(withEmpty);

      expect(query(el, '.counter').textContent).toBe('Step 1 of 2');
      await click(el, '.next-button');
      expect(query(el, '.question').textContent).toBe('What does last quarter mean?');
    });

    it('should be left out of the submitted answers', async () => {
      const el = await createStepper(withEmpty);
      await click(el, '.next-button');

      const submitted = oneEvent(el, 'forge-ai-clarification-stepper-submit');
      query(el, '.next-button').click();
      const { detail } = await submitted;

      expect(detail.answers.map(answer => answer.questionId)).toEqual(['field', 'window']);
    });

    it('should be left out when choosing recommended for all', async () => {
      const el = await createStepper(withEmpty);

      const submitted = oneEvent(el, 'forge-ai-clarification-stepper-submit');
      recommendedForAll(el).click();
      const { detail } = await submitted;

      expect(detail.answers.map(answer => answer.questionId)).toEqual(['field', 'window']);
    });

    it('should render nothing when no question has options', async () => {
      const el = await createStepper([{ id: 'empty', question: 'Nothing to pick?', options: [] }]);

      expect(query(el, '.stepper')).toBeNull();
    });
  });

  describe('status', () => {
    const submitted = [
      { questionId: 'field', value: 'status_date', label: 'Status date', custom: false },
      { questionId: 'window', value: 'calendar', label: 'Calendar quarter', custom: false }
    ];

    async function setStatus(el: AiClarificationStepperComponent, status: AiClarificationStepperComponent['status']): Promise<void> {
      el.status = status;
      await el.updateComplete;
    }

    it('should be editing by default and reflect its status to an attribute', async () => {
      const el = await createStepper();

      expect(el.status).toBe('editing');
      expect(el.getAttribute('status')).toBe('editing');
    });

    it('should disable every control while sending', async () => {
      const el = await createStepper();
      await click(el, '.next-button');
      await choose(el, SOMETHING_ELSE - 1);

      await setStatus(el, 'sending');

      const controls = Array.from(el.shadowRoot!.querySelectorAll<HTMLInputElement | HTMLButtonElement>('input, button'));
      expect(controls.length).toBeGreaterThan(0);
      for (const control of controls) {
        expect(control.disabled, control.className || control.type).toBe(true);
      }
    });

    it('should keep the chosen answers visible while sending', async () => {
      const el = await createStepper();
      await choose(el, REPORT_DATE);

      await setStatus(el, 'sending');

      expect(checked(el)).toEqual([false, true, false]);
    });

    it('should neither advance nor submit while sending', async () => {
      const el = await createStepper();
      let sent = false;
      el.addEventListener('forge-ai-clarification-stepper-submit', () => (sent = true));
      await type(el, 'Assignment date');

      await setStatus(el, 'sending');
      pressEnter(el);
      await el.updateComplete;

      expect(query(el, '.counter').textContent).toBe('Step 1 of 2');
      expect(sent).toBe(false);
    });

    it('should enable the controls again when it returns to editing', async () => {
      const el = await createStepper();

      await setStatus(el, 'sending');
      await setStatus(el, 'editing');

      expect(radios(el).every(radio => !radio.disabled)).toBe(true);
      expect(query<HTMLButtonElement>(el, '.next-button').disabled).toBe(false);
    });

    it('should show only a record of the answers, against their questions, once sent', async () => {
      const el = await createStepper();

      el.answers = submitted;
      await setStatus(el, 'sent');

      expect(Array.from(el.shadowRoot!.querySelectorAll('.record-question')).map(node => node.textContent)).toEqual([
        'Which date field?',
        'What does last quarter mean?'
      ]);
      expect(Array.from(el.shadowRoot!.querySelectorAll('.record-answer')).map(node => node.textContent)).toEqual(['Status date', 'Calendar quarter']);
      expect(el.shadowRoot!.querySelectorAll('input, button')).toHaveLength(0);
      expect(query(el, '.counter')).toBeNull();
    });

    it('should still show an answer whose question is not known', async () => {
      const el = await createStepper();

      el.answers = [{ questionId: 'gone', value: 'x', label: 'Orphaned answer', custom: false }];
      await setStatus(el, 'sent');

      expect(query(el, '.record-answer').textContent).toBe('Orphaned answer');
      expect(query(el, '.record-question')).toBeNull();
    });

    it('should mark the stepper busy only while sending', async () => {
      const el = await createStepper();
      expect(query(el, '.stepper').hasAttribute('aria-busy')).toBe(false);

      await setStatus(el, 'sending');
      expect(query(el, '.stepper').getAttribute('aria-busy')).toBe('true');

      await setStatus(el, 'editing');
      expect(query(el, '.stepper').hasAttribute('aria-busy')).toBe(false);
    });

    it('should announce that the answers were sent once sending completes', async () => {
      const el = await createStepper();
      const region = query(el, '[role="status"]');
      expect(region.textContent).toBe('');

      await setStatus(el, 'sending');
      el.answers = submitted;
      await setStatus(el, 'sent');

      expect(query(el, '[role="status"]')).toBe(region);
      expect(region.textContent).toBe('Answers sent');
    });

    it('should not announce a stepper that is already sent when it first renders', async () => {
      const el = await renderFixture<AiClarificationStepperComponent>(
        html`<forge-ai-clarification-stepper .questions=${questions} .answers=${submitted} status="sent"></forge-ai-clarification-stepper>`,
        'forge-ai-clarification-stepper'
      );

      expect(query(el, '.record-answer')).not.toBeNull();
      expect(query(el, '[role="status"]').textContent).toBe('');
    });

    it('should not announce when it is sent with no answers', async () => {
      const el = await createStepper();

      await setStatus(el, 'sent');

      expect(query(el, '[role="status"]').textContent).toBe('');
    });

    it('should render nothing once sent with no answers', async () => {
      const el = await createStepper();

      await setStatus(el, 'sent');

      expect(query(el, '.stepper')).toBeNull();
    });
  });

  it('should reset to the first step when the questions change', async () => {
    const el = await createStepper();

    await click(el, '.next-button');
    el.questions = [...questions];
    await el.updateComplete;

    expect(query(el, '.counter').textContent).toBe('Step 1 of 2');
  });
});
