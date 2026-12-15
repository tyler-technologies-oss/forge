import { describe, expect, it } from 'vitest';
import { html } from 'lit';
import { renderFixture } from '../../../testing/fixture.js';
import type { AiClarificationStepperComponent } from '../../ai-clarification-stepper/ai-clarification-stepper.js';
import type { ClarificationStepperToolElement, ClarificationStepperToolSubmitEventData } from './ai-clarification-stepper.js';
import type { ClarificationStepperData } from './questions.js';

import './ai-clarification-stepper.js';

type ToolCall = ClarificationStepperToolElement['toolCall'];

const validQuestions = [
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

let nextId = 0;

function createToolCall(overrides: Partial<ToolCall> = {}): ToolCall {
  return {
    id: `tc-${++nextId}`,
    messageId: 'msg-1',
    name: 'askClarification',
    args: { questions: validQuestions },
    status: 'executing',
    type: 'client',
    ...overrides
  };
}

function createUntrustedToolCall(questions: unknown): ToolCall {
  return createToolCall({ args: { questions } as ClarificationStepperData });
}

async function renderTool(toolCall: ToolCall): Promise<{ el: ClarificationStepperToolElement; stepper: AiClarificationStepperComponent }> {
  const el = await renderFixture<ClarificationStepperToolElement>(
    html`<forge-ai-tool-clarification-stepper .toolCall=${toolCall}></forge-ai-tool-clarification-stepper>`,
    'forge-ai-tool-clarification-stepper'
  );
  const stepper = el.shadowRoot!.querySelector<AiClarificationStepperComponent>('forge-ai-clarification-stepper')!;
  await stepper.updateComplete;
  return { el, stepper };
}

function stepperOf(el: ClarificationStepperToolElement): AiClarificationStepperComponent | null {
  return el.shadowRoot!.querySelector<AiClarificationStepperComponent>('forge-ai-clarification-stepper');
}

function collectSubmits(el: HTMLElement): CustomEvent<ClarificationStepperToolSubmitEventData>[] {
  const events: CustomEvent<ClarificationStepperToolSubmitEventData>[] = [];
  el.addEventListener('forge-ai-tool-clarification-stepper-submit', evt => events.push(evt));
  return events;
}

function submitFromStepper(stepper: AiClarificationStepperComponent, answers: unknown[] = []): void {
  stepper.dispatchEvent(new CustomEvent('forge-ai-clarification-stepper-submit', { detail: { answers }, bubbles: true, composed: true }));
}

describe('ClarificationStepperToolElement', () => {
  it('should contain shadow root', async () => {
    const { el } = await renderTool(createToolCall());

    expect(el.shadowRoot).toBeTruthy();
  });

  it('should map the tool call arguments onto the stepper primitive', async () => {
    const { stepper } = await renderTool(createToolCall());

    expect(stepper.questions).toEqual([
      {
        id: 'field',
        question: 'Which date field?',
        options: [
          { label: 'Report date', value: 'report_date', recommended: false },
          { label: 'Status date', value: 'status_date', recommended: true }
        ],
        allowCustom: true
      },
      {
        id: 'window',
        question: 'What does last quarter mean?',
        options: [
          { label: 'Calendar quarter', value: 'calendar', recommended: true },
          { label: 'Trailing three months', value: 'trailing', recommended: false }
        ],
        allowCustom: false
      }
    ]);
    expect(stepper.shadowRoot!.querySelector('.question')!.textContent).toBe('Which date field?');
  });

  it('should render no questions when the arguments have none', async () => {
    for (const questions of [undefined, 'nope', []]) {
      const { stepper } = await renderTool(createUntrustedToolCall(questions));

      expect(stepper.questions).toEqual([]);
      expect(stepper.shadowRoot!.querySelector('.stepper')).toBeNull();
    }
  });

  it('should render nothing before the tool call is assigned', async () => {
    const el = await renderFixture<ClarificationStepperToolElement>(
      html`<forge-ai-tool-clarification-stepper></forge-ai-tool-clarification-stepper>`,
      'forge-ai-tool-clarification-stepper'
    );

    expect(stepperOf(el)).toBeNull();
  });

  describe('while the arguments are still arriving', () => {
    for (const status of ['pending', 'parsing'] as const) {
      it(`should draw nothing while the call is ${status}`, async () => {
        const el = await renderFixture<ClarificationStepperToolElement>(
          html`<forge-ai-tool-clarification-stepper .toolCall=${createToolCall({ status })}></forge-ai-tool-clarification-stepper>`,
          'forge-ai-tool-clarification-stepper'
        );

        expect(stepperOf(el)).toBeNull();
      });
    }

    it('should draw the stepper once the call is executing', async () => {
      const el = await renderFixture<ClarificationStepperToolElement>(
        html`<forge-ai-tool-clarification-stepper .toolCall=${createToolCall({ status: 'parsing' })}></forge-ai-tool-clarification-stepper>`,
        'forge-ai-tool-clarification-stepper'
      );

      el.toolCall = createToolCall({ status: 'executing' });
      await el.updateComplete;

      expect(stepperOf(el)!.status).toBe('editing');
    });

    for (const status of ['error', 'cancelled'] as const) {
      it(`should draw nothing for a call that is ${status}`, async () => {
        const el = await renderFixture<ClarificationStepperToolElement>(
          html`<forge-ai-tool-clarification-stepper .toolCall=${createToolCall({ status })}></forge-ai-tool-clarification-stepper>`,
          'forge-ai-tool-clarification-stepper'
        );

        expect(stepperOf(el)).toBeNull();
      });
    }
  });

  describe('sanitizing', () => {
    async function sanitized(questions: unknown): Promise<AiClarificationStepperComponent['questions']> {
      const { stepper } = await renderTool(createUntrustedToolCall(questions));
      return stepper.questions;
    }

    it('should drop a question with no text or no usable options', async () => {
      const result = await sanitized([
        { id: 'a', question: '', options: [{ label: 'A' }] },
        { id: 'b', question: 'No options', options: [] },
        { id: 'c', question: 'Unlabeled options', options: [{ label: '' }, { value: 'x' }, null] },
        { id: 'd', question: 'Options missing', options: 'nope' },
        null,
        { id: 'e', question: 'Kept', options: [{ label: 'A' }] }
      ]);

      expect(result.map(question => question.id)).toEqual(['e']);
    });

    it('should default an option value to its label', async () => {
      const [question] = await sanitized([{ id: 'a', question: 'Q', options: [{ label: 'Beat' }] }]);

      expect(question.options[0].value).toBe('Beat');
    });

    it('should give a missing id a position-based one and keep ids unique', async () => {
      const result = await sanitized([
        { question: 'First', options: [{ label: 'A' }] },
        { id: 'dup', question: 'Second', options: [{ label: 'A' }] },
        { id: 'dup', question: 'Third', options: [{ label: 'A' }] }
      ]);

      expect(result.map(question => question.id)).toEqual(['question-1', 'dup', 'dup-3']);
    });

    it('should keep a suffixed id unique when it collides with an id the agent sent', async () => {
      const result = await sanitized([
        { id: 'x', question: 'First', options: [{ label: 'A' }] },
        { id: 'x-3', question: 'Second', options: [{ label: 'A' }] },
        { id: 'x', question: 'Third', options: [{ label: 'A' }] }
      ]);

      expect(result.map(question => question.id)).toEqual(['x', 'x-3', 'x-4']);
    });

    it('should keep only the first recommended option', async () => {
      const [question] = await sanitized([
        {
          id: 'a',
          question: 'Q',
          options: [{ label: 'A' }, { label: 'B', recommended: true }, { label: 'C', recommended: true }]
        }
      ]);

      expect(question.options.map(option => option.recommended)).toEqual([false, true, false]);
    });

    it('should only treat recommended: true as recommended', async () => {
      const [question] = await sanitized([{ id: 'a', question: 'Q', options: [{ label: 'A', recommended: 'yes' }, { label: 'B' }] }]);

      expect(question.options.map(option => option.recommended)).toEqual([false, false]);
    });

    it('should offer "Something else" unless allowCustom is exactly false', async () => {
      const result = await sanitized([
        { id: 'a', question: 'A', options: [{ label: 'X' }] },
        { id: 'b', question: 'B', options: [{ label: 'X' }], allowCustom: false },
        { id: 'c', question: 'C', options: [{ label: 'X' }], allowCustom: 'no' }
      ]);

      expect(result.map(question => question.allowCustom)).toEqual([true, false, true]);
    });

    it('should not limit the number of questions or options', async () => {
      const options = ['A', 'B', 'C', 'D', 'E'].map(label => ({ label }));
      const result = await sanitized(['1', '2', '3', '4'].map(id => ({ id, question: `Question ${id}`, options })));

      expect(result.map(question => question.id)).toEqual(['1', '2', '3', '4']);
      expect(result[0].options.map(option => option.label)).toEqual(['A', 'B', 'C', 'D', 'E']);
    });

    it('should trim question text and labels', async () => {
      const [question] = await sanitized([{ id: ' a ', question: '  Padded?  ', options: [{ label: '  Yes  ' }] }]);

      expect(question.id).toBe('a');
      expect(question.question).toBe('Padded?');
      expect(question.options[0].label).toBe('Yes');
    });
  });

  describe('answering', () => {
    const singleQuestion = [validQuestions[1]];

    function submit(stepper: AiClarificationStepperComponent): void {
      stepper.shadowRoot!.querySelector<HTMLButtonElement>('.next-button')!.click();
    }

    it('should report the answers with the tool call id, and show the stepper as sending until the call completes', async () => {
      const toolCall = createToolCall({ args: { questions: singleQuestion } });
      const { el, stepper } = await renderTool(toolCall);
      const events = collectSubmits(el);

      submit(stepper);
      await el.updateComplete;
      await stepper.updateComplete;

      expect(events.map(evt => evt.detail)).toEqual([
        { toolCallId: toolCall.id, answers: [{ questionId: 'window', value: 'calendar', label: 'Calendar quarter', custom: false }] }
      ]);
      expect(stepper.status).toBe('sending');
    });

    it('should bubble the submit event out of the shadow roots it is rendered in', async () => {
      const { stepper } = await renderTool(createToolCall({ args: { questions: singleQuestion } }));
      const events = collectSubmits(document.body);

      submit(stepper);

      expect(events).toHaveLength(1);
    });

    it("should not let the stepper's own submit event escape the tool element", async () => {
      const { el, stepper } = await renderTool(createToolCall({ args: { questions: singleQuestion } }));
      let escaped = false;
      el.addEventListener('forge-ai-clarification-stepper-submit', () => (escaped = true));

      submit(stepper);

      expect(escaped).toBe(false);
    });

    it('should report the answers only once however often it is submitted', async () => {
      const { el, stepper } = await renderTool(createToolCall({ args: { questions: singleQuestion } }));
      const events = collectSubmits(el);

      submitFromStepper(stepper);
      await el.updateComplete;
      submit(stepper);
      await el.updateComplete;

      expect(events).toHaveLength(1);
    });

    it('should stay editable when the host cancels the submit event because nothing is waiting', async () => {
      const toolCall = createToolCall({ args: { questions: singleQuestion } });
      const { el, stepper } = await renderTool(toolCall);
      el.addEventListener('forge-ai-tool-clarification-stepper-submit', evt => evt.preventDefault(), { once: true });
      const events = collectSubmits(el);

      submit(stepper);
      await el.updateComplete;
      await stepper.updateComplete;
      expect(stepper.status).toBe('editing');

      submit(stepper);
      await el.updateComplete;
      await stepper.updateComplete;
      expect(events).toHaveLength(2);
      expect(stepper.status).toBe('sending');
    });

    it('should hide the stepper when the call is cancelled after it was answered', async () => {
      const toolCall = createToolCall({ args: { questions: singleQuestion } });
      const { el, stepper } = await renderTool(toolCall);

      submit(stepper);
      el.toolCall = { ...toolCall, status: 'cancelled' };
      await el.updateComplete;

      expect(stepperOf(el)).toBeNull();
    });

    it('should show the answers that were delivered, as a record, once the call completes', async () => {
      const toolCall = createToolCall({ args: { questions: validQuestions } });
      const { el, stepper } = await renderTool(toolCall);
      const answers = [
        { questionId: 'field', value: 'report_date', label: 'Report date', custom: false },
        { questionId: 'window', value: 'calendar', label: 'Calendar quarter', custom: false }
      ];

      el.toolCall = { ...toolCall, status: 'complete', result: { answers } };
      await el.updateComplete;
      await stepper.updateComplete;

      expect(stepper.status).toBe('sent');
      expect(stepper.answers).toEqual(answers);
      expect(Array.from(stepper.shadowRoot!.querySelectorAll('.record-answer')).map(node => node.textContent)).toEqual(['Report date', 'Calendar quarter']);
      expect(stepper.shadowRoot!.querySelectorAll('input, button')).toHaveLength(0);
    });

    it('should show a record from history, where no one in this session submitted', async () => {
      const answers = [{ questionId: 'window', value: 'trailing', label: 'Trailing three months', custom: false }];
      const { stepper } = await renderTool(createToolCall({ args: { questions: singleQuestion }, status: 'complete', result: { answers } }));

      expect(stepper.status).toBe('sent');
      expect(stepper.shadowRoot!.querySelector('.record-answer')!.textContent).toBe('Trailing three months');
    });

    it('should record nothing for a completed call whose result holds no answers', async () => {
      const results = ['Tool askClarification executed successfully', undefined, { answers: 'nope' }];
      for (const result of results) {
        const { stepper } = await renderTool(createToolCall({ status: 'complete', result: result as ToolCall['result'] }));

        expect(stepper.status).toBe('sent');
        expect(stepper.answers).toEqual([]);
        expect(stepper.shadowRoot!.querySelector('.stepper')).toBeNull();
      }
    });

    it('should skip malformed answers in a result from history', async () => {
      const answers = [null, 'Calendar quarter', { questionId: 'window' }, { questionId: 'window', label: 'Trailing three months' }];
      const { stepper } = await renderTool(
        createToolCall({ args: { questions: singleQuestion }, status: 'complete', result: { answers } as unknown as ToolCall['result'] })
      );

      expect(stepper.answers).toEqual([{ questionId: 'window', value: 'Trailing three months', label: 'Trailing three months', custom: false }]);
      expect(Array.from(stepper.shadowRoot!.querySelectorAll('.record-answer')).map(node => node.textContent)).toEqual(['Trailing three months']);
    });

    it('should record nothing for a call that was dismissed, even when the result holds answers', async () => {
      const answers = [{ questionId: 'window', value: 'calendar', label: 'Calendar quarter', custom: false }];
      const { stepper } = await renderTool(createToolCall({ args: { questions: singleQuestion }, status: 'complete', result: { answers, dismissed: true } }));

      expect(stepper.status).toBe('sent');
      expect(stepper.shadowRoot!.querySelector('.record-answer')).toBeNull();
    });

    it('should ignore a submit that arrives after the call has completed', async () => {
      const toolCall = createToolCall({ args: { questions: singleQuestion } });
      const { el, stepper } = await renderTool(toolCall);
      const events = collectSubmits(el);

      el.toolCall = { ...toolCall, status: 'complete', result: { answers: [] } };
      await el.updateComplete;
      submitFromStepper(stepper);
      await el.updateComplete;

      expect(events).toHaveLength(0);
      expect(stepper.status).toBe('sent');
    });
  });

  describe('updates', () => {
    it("should keep the same questions, and the person's selections, when the tool call updates without new arguments", async () => {
      const toolCall = createToolCall();
      const { el, stepper } = await renderTool(toolCall);
      const questions = stepper.questions;
      const radios = (): HTMLInputElement[] => Array.from(stepper.shadowRoot!.querySelectorAll<HTMLInputElement>('input[type="radio"]'));

      radios()[1].click();
      await stepper.updateComplete;
      expect(radios()[1].checked).toBe(true);

      el.toolCall = { ...toolCall, args: { questions: JSON.parse(JSON.stringify(validQuestions)) } };
      await el.updateComplete;
      await stepper.updateComplete;

      expect(stepper.questions).toBe(questions);
      expect(radios()[1].checked).toBe(true);
    });

    it('should show the new questions when the arguments change', async () => {
      const toolCall = createToolCall();
      const { el, stepper } = await renderTool(toolCall);
      const before = stepper.questions;

      el.toolCall = {
        ...toolCall,
        args: {
          questions: [{ id: 'other', question: 'Something new?', options: [{ label: 'Yes', recommended: true }] }]
        }
      };
      await el.updateComplete;
      await stepper.updateComplete;

      expect(stepper.questions).not.toBe(before);
      expect(stepper.questions.map(question => question.id)).toEqual(['other']);
    });

    it('should start editable, with fresh selections, when the element is reused for another call', async () => {
      const first = createToolCall({ args: { questions: [validQuestions[1]] } });
      const { el, stepper } = await renderTool(first);
      const radios = (): HTMLInputElement[] => Array.from(stepper.shadowRoot!.querySelectorAll<HTMLInputElement>('input[type="radio"]'));
      radios()[1].click();
      await stepper.updateComplete;
      stepper.shadowRoot!.querySelector<HTMLButtonElement>('.next-button')!.click();
      await el.updateComplete;
      await stepper.updateComplete;
      expect(stepper.status).toBe('sending');

      const second = createToolCall({ args: { questions: [validQuestions[1]] } });
      el.toolCall = second;
      await el.updateComplete;
      await stepper.updateComplete;

      expect(stepper.status).toBe('editing');
      expect(radios().map(radio => radio.checked)).toEqual([true, false]);

      const events = collectSubmits(el);
      stepper.shadowRoot!.querySelector<HTMLButtonElement>('.next-button')!.click();
      expect(events.map(evt => evt.detail.toolCallId)).toEqual([second.id]);
    });

    it('should not rebuild the questions when an unrelated property changes', async () => {
      const { el, stepper } = await renderTool(createToolCall());
      const questions = stepper.questions;

      el.requestUpdate();
      await el.updateComplete;

      expect(stepper.questions).toBe(questions);
    });
  });
});
