import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';

import '@tylertech/forge/checkbox';
import '@tylertech/forge/label';
import { storyStyles } from '../../decorators.js';

const component = 'forge-label';

const meta = {
  title: 'Components/Label',
  component,
  decorators: [
    storyStyles(`
    .align {
      display: flex;
      align-items: center;
    }
  `)
  ],
  parameters: {
    controls: { disable: true },
    actions: { disable: true }
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const IDAssociated: Story = {
  render: () => html`
    <div class="align">
      <forge-label for="my-checkbox">Label</forge-label>
      <forge-checkbox id="my-checkbox"></forge-checkbox>
    </div>
  `
};
