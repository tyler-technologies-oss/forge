import { describe, expect, it, vi } from 'vitest';
import { html } from 'lit';
import { renderFixture } from '../../testing/fixture.js';
import type { AiModalComponent } from '../ai-modal/ai-modal.js';
import type { AiFieldChange, AiFieldChangesApplyEventData, AiFieldChangesComponent, AiFieldChangesStatus } from './ai-field-changes.js';
import './ai-field-changes.js';

const changes: AiFieldChange[] = [
  { id: 'street', label: 'Street', section: 'Mailing address', before: '123 Main St', after: '456 Oak Ave' },
  { id: 'employer', label: 'Employer', section: 'Employment', before: null, after: 'Acme Corp' },
  { id: 'city', label: 'City', section: 'Mailing address', before: 'Springfield', after: 'Shelbyville' },
  { id: 'reference', label: 'Reference number', before: 1001, after: 1002 }
];

interface RenderConfig {
  value?: AiFieldChange[];
  open?: boolean;
  status?: AiFieldChangesStatus;
  accepted?: string[];
}

async function renderChanges({ value = changes, open = false, status = 'reviewing', accepted = [] }: RenderConfig = {}): Promise<AiFieldChangesComponent> {
  const el = await renderFixture<AiFieldChangesComponent>(
    html`<forge-ai-field-changes .changes=${value} ?open=${open} .status=${status} .accepted=${accepted}></forge-ai-field-changes>`,
    'forge-ai-field-changes'
  );
  await modalOf(el);
  return el;
}

function query<T extends Element>(el: AiFieldChangesComponent, selector: string): T | null {
  return el.shadowRoot!.querySelector<T>(selector);
}

function texts(el: AiFieldChangesComponent, selector: string): string[] {
  return Array.from(el.shadowRoot!.querySelectorAll(selector)).map(node => node.textContent!.trim());
}

async function modalOf(el: AiFieldChangesComponent): Promise<AiModalComponent | null> {
  const modal = query<AiModalComponent>(el, 'forge-ai-modal');
  await modal?.updateComplete;
  return modal;
}

function isDialogShown(modal: AiModalComponent | null): boolean {
  return !!modal?.shadowRoot?.querySelector('dialog')?.open;
}

function checkbox(el: AiFieldChangesComponent, label: string): HTMLInputElement {
  return query<HTMLInputElement>(el, `input[aria-label="${label}"]`)!;
}

async function click(el: AiFieldChangesComponent, target: HTMLElement): Promise<void> {
  target.click();
  await el.updateComplete;
  await query<AiModalComponent>(el, 'forge-ai-modal')?.updateComplete;
}

function collectApplies(el: HTMLElement): CustomEvent<AiFieldChangesApplyEventData>[] {
  const events: CustomEvent<AiFieldChangesApplyEventData>[] = [];
  el.addEventListener('forge-ai-field-changes-apply', evt => events.push(evt));
  return events;
}

function ids(list: AiFieldChange[]): string[] {
  return list.map(change => change.id);
}

describe('AiFieldChangesComponent', () => {
  it('should contain shadow root', async () => {
    const el = await renderChanges();
    expect(el.shadowRoot).toBeTruthy();
  });

  describe('summary', () => {
    it('should show how many changes are proposed and the sections they are in', async () => {
      const el = await renderChanges();
      expect(query(el, '.summary-title')!.textContent).toBe('4 proposed changes');
      expect(query(el, '.summary-sections')!.textContent).toBe('Mailing address, Employment');
      expect(query(el, '.review-button')!.textContent!.trim()).toBe('Review changes');
    });

    it('should use the singular for one proposed change', async () => {
      const el = await renderChanges({ value: [changes[0]] });
      expect(query(el, '.summary-title')!.textContent).toBe('1 proposed change');
    });

    it('should not list sections when no change has one', async () => {
      const el = await renderChanges({ value: [changes[3]] });
      expect(query(el, '.summary-sections')).toBeNull();
    });

    it('should say nothing is proposed, with no way to review, when there are no changes', async () => {
      const el = await renderChanges({ value: [] });
      expect(query(el, '.no-changes')!.textContent).toBe('No changes proposed.');
      expect(query(el, '.review-button')).toBeNull();
    });

    it('should show that the choice is being applied, with nothing to open', async () => {
      const el = await renderChanges({ status: 'applying' });
      expect(query(el, '.summary-title')!.textContent).toBe('Applying changes…');
      expect(query(el, '.review-button')).toBeNull();
    });

    it('should record how many changes were applied', async () => {
      const all = await renderChanges({ status: 'applied', accepted: ids(changes) });
      expect(query(all, '.summary-title')!.textContent).toBe('Updated 4 fields');
      expect(query(all, '.review-button')!.textContent!.trim()).toBe('View changes');

      const some = await renderChanges({ status: 'applied', accepted: ['street'] });
      expect(query(some, '.summary-title')!.textContent).toBe('Updated 1 of 4 fields');

      const none = await renderChanges({ status: 'applied', accepted: [] });
      expect(query(none, '.summary-title')!.textContent).toBe('No changes applied');
    });

    it('should not render the dialog until it is first opened', async () => {
      const el = await renderChanges();
      expect(query(el, 'forge-ai-modal')).toBeNull();
    });
  });

  describe('dialog', () => {
    it('should open from the review button and close from the close button', async () => {
      const el = await renderChanges();
      await click(el, query<HTMLButtonElement>(el, '.review-button')!);
      const modal = await modalOf(el);
      expect(isDialogShown(modal)).toBe(true);

      await click(el, query<HTMLButtonElement>(el, '.close-button')!);
      expect(el.open).toBe(false);
      expect(isDialogShown(modal)).toBe(false);
    });

    it('should open and close programmatically', async () => {
      const el = await renderChanges();
      el.show();
      await el.updateComplete;
      const modal = await modalOf(el);
      expect(isDialogShown(modal)).toBe(true);

      el.close();
      await el.updateComplete;
      await modal!.updateComplete;
      expect(isDialogShown(modal)).toBe(false);
    });

    it('should stay in sync when the modal closes itself, such as on Escape', async () => {
      const el = await renderChanges({ open: true });
      const modal = await modalOf(el);
      modal!.close();
      await modal!.updateComplete;
      await el.updateComplete;
      expect(el.open).toBe(false);
    });

    it("should not let the modal's open and close events escape", async () => {
      const el = await renderChanges();
      const escaped = vi.fn();
      el.addEventListener('forge-ai-modal-open', escaped);
      el.addEventListener('forge-ai-modal-close', escaped);
      el.show();
      await el.updateComplete;
      const modal = await modalOf(el);
      el.close();
      await el.updateComplete;
      await modal!.updateComplete;
      expect(escaped).not.toHaveBeenCalled();
    });

    it('should use the heading as the title and accessible label', async () => {
      const el = await renderFixture<AiFieldChangesComponent>(
        html`<forge-ai-field-changes .changes=${changes} heading="Application updates" open></forge-ai-field-changes>`,
        'forge-ai-field-changes'
      );
      const modal = await modalOf(el);
      expect(query(el, '.dialog-title')!.textContent).toBe('Application updates');
      expect(modal!.shadowRoot!.querySelector('dialog')!.getAttribute('aria-label')).toBe('Application updates');
    });
  });

  describe('changes', () => {
    it('should give each section its own titled table, with changes without a section first and untitled', async () => {
      const el = await renderChanges({ open: true });
      const groups = Array.from(el.shadowRoot!.querySelectorAll('.change-group'));
      expect(texts(el, '.section-heading')).toEqual(['Mailing address', 'Employment']);
      expect(texts(el, '.field-cell')).toEqual(['Reference number', 'Street', 'City', 'Employer']);
      expect(groups.map(group => group.querySelectorAll('tbody tr').length)).toEqual([1, 2, 1]);
      expect(groups[0].querySelector('.section-heading')).toBeNull();
      expect(groups[0].getAttribute('aria-label')).toBe('Other fields');
      expect(el.shadowRoot!.getElementById(groups[1].getAttribute('aria-labelledby')!)!.textContent).toBe('Mailing address');
    });

    it('should show each change with its current and proposed value', async () => {
      const el = await renderChanges({ value: [changes[0]], open: true });
      const row = query<HTMLTableRowElement>(el, '.forge-table-body__row')!;
      expect(Array.from(row.cells).map(cell => cell.textContent!.trim())).toEqual(['', 'Street', '123 Main St', '456 Oak Ave']);
      expect(texts(el, 'thead th')).toEqual(['', 'Field', 'Current value', 'Proposed value']);
    });

    it('should mark a missing or blank value as empty', async () => {
      const el = await renderChanges({
        value: [
          { id: 'a', label: 'A', before: null, after: '  ' },
          { id: 'b', label: 'B', after: '' }
        ],
        open: true
      });
      expect(texts(el, '.empty-value')).toEqual(['Empty', 'Empty', 'Empty', 'Empty']);
    });

    it('should show booleans as yes or no and numbers as text', async () => {
      const el = await renderChanges({
        value: [
          { id: 'active', label: 'Active', before: false, after: true },
          { id: 'count', label: 'Count', before: 0, after: 12 }
        ],
        open: true
      });
      expect(texts(el, '.before-cell')).toEqual(['No', '0']);
      expect(texts(el, '.after-cell')).toEqual(['Yes', '12']);
    });
  });

  describe('choosing', () => {
    function applyButton(el: AiFieldChangesComponent): HTMLButtonElement {
      return query<HTMLButtonElement>(el, '.apply-button')!;
    }

    it('should start with every change selected', async () => {
      const el = await renderChanges({ open: true });
      expect(changes.every(change => checkbox(el, `Apply ${change.label}`).checked)).toBe(true);
      expect(checkbox(el, 'Select all').checked).toBe(true);
      expect(applyButton(el).textContent!.trim()).toBe('Apply 4 changes');
    });

    it('should apply the selected changes and report the rest as rejected, then close', async () => {
      const el = await renderChanges({ open: true });
      const events = collectApplies(document.body);
      await click(el, checkbox(el, 'Apply City'));
      expect(applyButton(el).textContent!.trim()).toBe('Apply 3 changes');

      await click(el, applyButton(el));
      expect(events).toHaveLength(1);
      expect(ids(events[0].detail.accepted)).toEqual(['street', 'employer', 'reference']);
      expect(ids(events[0].detail.rejected)).toEqual(['city']);
      expect(el.open).toBe(false);
    });

    it('should mark the row of a rejected change', async () => {
      const el = await renderChanges({ open: true });
      await click(el, checkbox(el, 'Apply City'));
      expect(texts(el, '.change-row--rejected .field-cell')).toEqual(['City']);
    });

    it('should select or clear a whole section from its header checkbox', async () => {
      const el = await renderChanges({ open: true });
      const section = checkbox(el, 'Apply all in Mailing address');
      await click(el, section);
      expect([checkbox(el, 'Apply Street').checked, checkbox(el, 'Apply City').checked]).toEqual([false, false]);
      expect(checkbox(el, 'Apply Employer').checked).toBe(true);

      await click(el, section);
      expect([checkbox(el, 'Apply Street').checked, checkbox(el, 'Apply City').checked]).toEqual([true, true]);
    });

    it('should show a partly selected section or list as indeterminate, and select it all from there', async () => {
      const el = await renderChanges({ open: true });
      await click(el, checkbox(el, 'Apply City'));
      const section = checkbox(el, 'Apply all in Mailing address');
      expect([section.checked, section.indeterminate]).toEqual([false, true]);
      expect(checkbox(el, 'Select all').indeterminate).toBe(true);

      await click(el, section);
      expect([section.checked, section.indeterminate]).toEqual([true, false]);
      expect(checkbox(el, 'Apply City').checked).toBe(true);
    });

    it('should reject everything when select all is cleared', async () => {
      const el = await renderChanges({ open: true });
      const events = collectApplies(el);
      await click(el, checkbox(el, 'Select all'));
      expect(applyButton(el).textContent!.trim()).toBe('Reject all changes');

      await click(el, applyButton(el));
      expect(events[0].detail.accepted).toEqual([]);
      expect(ids(events[0].detail.rejected)).toEqual(ids(changes));
    });

    it('should stay open when the apply is prevented', async () => {
      const el = await renderChanges({ open: true });
      el.addEventListener('forge-ai-field-changes-apply', evt => evt.preventDefault());
      await click(el, applyButton(el));
      expect(el.open).toBe(true);
    });

    it('should keep the selection when the dialog is closed and opened again', async () => {
      const el = await renderChanges({ open: true });
      await click(el, checkbox(el, 'Apply City'));
      await click(el, query<HTMLButtonElement>(el, '.cancel-button')!);
      expect(el.open).toBe(false);
      el.show();
      await el.updateComplete;
      expect(checkbox(el, 'Apply City').checked).toBe(false);
    });

    it('should select everything again when the changes are replaced', async () => {
      const el = await renderChanges({ open: true });
      await click(el, checkbox(el, 'Apply City'));
      el.changes = [...changes];
      await el.updateComplete;
      expect(checkbox(el, 'Apply City').checked).toBe(true);
    });
  });

  describe('record', () => {
    it('should show which changes were applied, with no way to change them', async () => {
      const el = await renderChanges({ open: true, status: 'applied', accepted: ['street', 'reference'] });
      expect(changes.map(change => checkbox(el, `Apply ${change.label}`).checked)).toEqual([true, false, false, true]);
      expect(Array.from(el.shadowRoot!.querySelectorAll('input')).every(input => input.disabled)).toBe(true);
      expect(query(el, '.apply-button')).toBeNull();
      expect(query(el, '.select-all')).toBeNull();
      expect(query(el, '.dialog-intro')!.textContent).toBe('Updated 2 of 4 fields.');
      expect(query(el, '.dialog-title')!.textContent).toBe('Applied changes');
    });
  });
});
