import { describe, expect, it } from 'vitest';
import { html } from 'lit';
import { renderFixture } from '../../../testing/fixture.js';
import type { AiFieldChangesComponent } from '../../ai-field-changes/ai-field-changes.js';
import type { FieldChangesToolApplyEventData, FieldChangesToolElement } from './ai-field-changes.js';
import type { FieldChangesArgs, FieldChangesResult } from './changes.js';
import './ai-field-changes.js';

type ToolCall = FieldChangesToolElement['toolCall'];

const changes = [
  { id: 'street', label: 'Street', section: 'Mailing address', before: '123 Main St', after: '456 Oak Ave' },
  { id: 'active', label: 'Active', before: false, after: true }
];

let nextId = 0;

function createToolCall(overrides: Partial<ToolCall> = {}): ToolCall {
  return {
    id: `tc-${++nextId}`,
    messageId: 'msg-1',
    name: 'proposeFieldChanges',
    args: { changes },
    status: 'executing',
    type: 'client',
    ...overrides
  };
}

function createUntrustedToolCall(raw: unknown): ToolCall {
  return createToolCall({ args: { changes: raw } as FieldChangesArgs });
}

async function renderTool(toolCall?: ToolCall): Promise<FieldChangesToolElement> {
  const el = await renderFixture<FieldChangesToolElement>(
    html`<forge-ai-tool-field-changes .toolCall=${toolCall}></forge-ai-tool-field-changes>`,
    'forge-ai-tool-field-changes'
  );
  await primitiveOf(el)?.updateComplete;
  return el;
}

function primitiveOf(el: FieldChangesToolElement): AiFieldChangesComponent | null {
  return el.shadowRoot!.querySelector<AiFieldChangesComponent>('forge-ai-field-changes');
}

function applyFrom(primitive: AiFieldChangesComponent, accepted = [changes[0]], rejected = [changes[1]]): CustomEvent {
  const evt = new CustomEvent('forge-ai-field-changes-apply', { detail: { accepted, rejected }, bubbles: true, composed: true, cancelable: true });
  primitive.dispatchEvent(evt);
  return evt;
}

function collectApplies(el: HTMLElement): CustomEvent<FieldChangesToolApplyEventData>[] {
  const events: CustomEvent<FieldChangesToolApplyEventData>[] = [];
  el.addEventListener('forge-ai-tool-field-changes-apply', evt => events.push(evt));
  return events;
}

describe('FieldChangesToolElement', () => {
  it('should contain shadow root', async () => {
    const el = await renderTool(createToolCall());
    expect(el.shadowRoot).toBeTruthy();
  });

  it('should show the proposed changes for review while the call is executing', async () => {
    const el = await renderTool(createToolCall());
    const primitive = primitiveOf(el)!;
    expect(primitive.changes).toEqual(changes);
    expect(primitive.status).toBe('reviewing');
  });

  it('should render nothing before the tool call is assigned', async () => {
    const el = await renderTool();
    expect(primitiveOf(el)).toBeNull();
  });

  for (const status of ['pending', 'parsing', 'error', 'cancelled'] as const) {
    it(`should render nothing while the call is ${status}`, async () => {
      const el = await renderTool(createToolCall({ status }));
      expect(primitiveOf(el)).toBeNull();
    });
  }

  describe('applying', () => {
    it('should report the choice with the tool call id, and show it as applying until the call completes', async () => {
      const toolCall = createToolCall();
      const el = await renderTool(toolCall);
      const events = collectApplies(document.body);
      const evt = applyFrom(primitiveOf(el)!);
      await el.updateComplete;

      expect(evt.defaultPrevented).toBe(false);
      expect(events.map(event => event.detail)).toEqual([{ toolCallId: toolCall.id, accepted: [changes[0]], rejected: [changes[1]] }]);
      expect(primitiveOf(el)!.status).toBe('applying');
    });

    it("should not let the primitive's apply event escape the tool element", async () => {
      const el = await renderTool(createToolCall());
      let escaped = false;
      el.addEventListener('forge-ai-field-changes-apply', () => (escaped = true));
      applyFrom(primitiveOf(el)!);
      expect(escaped).toBe(false);
    });

    it('should stay in review, with the dialog kept open, when the host prevents the event because nothing is waiting', async () => {
      const el = await renderTool(createToolCall());
      el.addEventListener('forge-ai-tool-field-changes-apply', toolEvent => toolEvent.preventDefault(), { once: true });
      const applyEvent = applyFrom(primitiveOf(el)!);
      await el.updateComplete;
      expect(applyEvent.defaultPrevented).toBe(true);
      expect(primitiveOf(el)!.status).toBe('reviewing');
    });

    it('should report the choice only once however often it is applied', async () => {
      const el = await renderTool(createToolCall());
      const events = collectApplies(el);
      applyFrom(primitiveOf(el)!);
      await el.updateComplete;
      expect(applyFrom(primitiveOf(el)!).defaultPrevented).toBe(true);
      expect(events).toHaveLength(1);
    });

    it('should start in review again when the element is reused for another call', async () => {
      const el = await renderTool(createToolCall());
      applyFrom(primitiveOf(el)!);
      el.toolCall = createToolCall();
      await el.updateComplete;
      expect(primitiveOf(el)!.status).toBe('reviewing');
    });
  });

  describe('record', () => {
    it('should record which changes were applied once the call completes', async () => {
      const toolCall = createToolCall();
      const el = await renderTool(toolCall);
      applyFrom(primitiveOf(el)!);
      el.toolCall = { ...toolCall, status: 'complete', result: { accepted: ['street'], rejected: ['active'] } };
      await el.updateComplete;
      const primitive = primitiveOf(el)!;
      expect(primitive.status).toBe('applied');
      expect(primitive.accepted).toEqual(['street']);
    });

    it('should ignore an apply that arrives after the call has completed', async () => {
      const el = await renderTool(createToolCall({ status: 'complete', result: { accepted: [], rejected: ['street', 'active'] } }));
      const events = collectApplies(el);
      expect(applyFrom(primitiveOf(el)!).defaultPrevented).toBe(true);
      expect(events).toHaveLength(0);
    });

    it('should record nothing for a dismissed review or a result without an accepted list', async () => {
      const results = [{ accepted: ['street'], rejected: [], dismissed: true }, 'Tool executed successfully', undefined, { accepted: 'street' }];
      for (const result of results) {
        const el = await renderTool(createToolCall({ status: 'complete', result: result as FieldChangesResult }));
        expect(primitiveOf(el)).toBeNull();
      }
    });

    it('should keep only text ids from the result', async () => {
      const el = await renderTool(
        createToolCall({ status: 'complete', result: { accepted: ['street', 7, null], rejected: [] } as unknown as FieldChangesResult })
      );
      expect(primitiveOf(el)!.accepted).toEqual(['street']);
    });
  });

  describe('sanitizing', () => {
    async function sanitized(raw: unknown): Promise<AiFieldChangesComponent['changes']> {
      const el = await renderTool(createUntrustedToolCall(raw));
      return primitiveOf(el)!.changes;
    }

    it('should show nothing to review when the arguments have no changes', async () => {
      for (const raw of [undefined, 'nope', []]) {
        expect(await sanitized(raw)).toEqual([]);
      }
    });

    it('should drop entries without a label', async () => {
      const result = await sanitized([null, 'Street', { id: 'a', label: '' }, { id: 'b', label: '   ' }, { id: 'c', label: 'Kept' }]);
      expect(result.map(change => change.label)).toEqual(['Kept']);
    });

    it('should give a missing id a position-based one and keep ids unique', async () => {
      const result = await sanitized([{ label: 'First' }, { id: 'dup', label: 'Second' }, { id: 'dup', label: 'Third' }]);
      expect(result.map(change => change.id)).toEqual(['change-1', 'dup', 'dup-3']);
    });

    it('should keep a suffixed id unique when it collides with an id the agent sent', async () => {
      const result = await sanitized([
        { id: 'x', label: 'First' },
        { id: 'x-3', label: 'Second' },
        { id: 'x', label: 'Third' }
      ]);
      expect(result.map(change => change.id)).toEqual(['x', 'x-3', 'x-4']);
    });

    it('should trim ids, labels and sections, and drop a blank section', async () => {
      const result = await sanitized([
        { id: ' city ', label: '  City  ', section: '  Address  ' },
        { id: 'zip', label: 'Zip', section: '   ' }
      ]);
      expect(result).toEqual([
        { id: 'city', label: 'City', section: 'Address', before: null, after: null },
        { id: 'zip', label: 'Zip', before: null, after: null }
      ]);
    });

    it('should keep text, finite numbers and booleans, and treat any other value as empty', async () => {
      const result = await sanitized([
        { label: 'Kept', before: 'text', after: 3 },
        { label: 'Flag', before: true, after: false },
        { label: 'Dropped', before: { value: 1 }, after: Number.NaN },
        { label: 'Listed', before: ['a'], after: undefined }
      ]);
      expect(result.map(({ before, after }) => [before, after])).toEqual([
        ['text', 3],
        [true, false],
        [null, null],
        [null, null]
      ]);
    });
  });

  describe('updates', () => {
    it('should keep the same changes, and the selection, when the call updates without new arguments', async () => {
      const toolCall = createToolCall();
      const el = await renderTool(toolCall);
      const before = primitiveOf(el)!.changes;
      el.toolCall = { ...toolCall, args: { changes: JSON.parse(JSON.stringify(changes)) } };
      await el.updateComplete;
      expect(primitiveOf(el)!.changes).toBe(before);
    });

    it('should show the new changes when the arguments change', async () => {
      const toolCall = createToolCall();
      const el = await renderTool(toolCall);
      el.toolCall = { ...toolCall, args: { changes: [{ id: 'other', label: 'Other' }] } };
      await el.updateComplete;
      expect(primitiveOf(el)!.changes.map(change => change.id)).toEqual(['other']);
    });
  });
});
