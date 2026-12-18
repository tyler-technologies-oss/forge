import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import '@tylertech/forge/timestamp';
import '@tylertech/forge/timeline';
import { applyArgs, generateCustomElementArgTypes } from '../../utils.js';

const component = 'forge-timestamp';

const meta = {
  title: 'Components/Timestamp',
  tags: ['new'],
  render: args => {
    const el = document.createElement('forge-timestamp');
    applyArgs(el, args);

    const d = new Date();
    el.setAttribute('datetime', `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`);
    return el;
  },
  component,
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component
    })
  },
  args: {}
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
