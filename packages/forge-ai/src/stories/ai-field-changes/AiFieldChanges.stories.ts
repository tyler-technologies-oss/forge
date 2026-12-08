import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { action } from 'storybook/actions';

import '@tylertech/forge-ai/ai-field-changes';
import type { AiFieldChangesApplyEventData } from '@tylertech/forge-ai/ai-field-changes';
import { fieldChanges } from './field-changes-data';

const component = 'forge-ai-field-changes';

const storyStyles = html`<style>
  .story-container {
    max-inline-size: 520px;
  }
</style>`;

const logApply = action('forge-ai-field-changes-apply');

const meta = {
  title: 'Components/Tools & Reasoning/Field Changes',
  component,
  argTypes: {
    changes: {
      control: 'object',
      description: 'The proposed changes, each with an id, a label, an optional section, and the current and proposed values'
    },
    heading: {
      control: 'text',
      description: 'Title of the dialog, also its accessible label'
    },
    open: {
      control: 'boolean',
      description: 'Whether the dialog is open'
    },
    status: {
      control: 'select',
      options: ['reviewing', 'applying', 'applied'],
      description: 'Where the review is: choosing, applying the choice, or a read-only record'
    },
    accepted: {
      control: 'object',
      description: 'The ids of the changes that were applied, shown once the status is `applied`'
    }
  },
  args: { changes: fieldChanges, heading: 'Review proposed changes', open: false, status: 'reviewing', accepted: [] },
  render: args => html`
    ${storyStyles}
    <div class="story-container">
      <forge-ai-field-changes
        .changes=${args.changes}
        heading=${args.heading}
        .open=${args.open}
        .status=${args.status}
        .accepted=${args.accepted}
        @forge-ai-field-changes-apply=${(evt: CustomEvent<AiFieldChangesApplyEventData>) =>
          logApply({
            accepted: evt.detail.accepted.map(change => change.id),
            rejected: evt.detail.rejected.map(change => change.id)
          })}></forge-ai-field-changes>
    </div>
  `
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};

export const Open: Story = {
  args: { open: true }
};

/** Once applied, the summary and dialog are a read-only record of which changes were kept. */
export const Applied: Story = {
  args: {
    status: 'applied',
    accepted: fieldChanges.filter(change => !['date-of-birth', 'notes'].includes(change.id)).map(change => change.id)
  }
};

export const WithoutSections: Story = {
  args: {
    changes: [
      { id: 'status', label: 'Case status', before: 'Open', after: 'Pending review' },
      { id: 'officer', label: 'Assigned officer', before: null, after: 'J. Rivera' }
    ]
  }
};

export const NoChanges: Story = {
  args: { changes: [] }
};
