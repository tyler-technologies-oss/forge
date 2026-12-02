import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { GLOBAL_THEME_OPTIONS, customElementStoryRenderer, generateCustomElementArgTypes } from '../../utils.js';
import { IconRegistry } from '@tylertech/forge/icon';
import { tylIconInfo } from '@tylertech/tyler-icons';

import '@tylertech/forge/inline-message';

const component = 'forge-inline-message';

IconRegistry.define(tylIconInfo);

const meta = {
  title: 'Components/Inline Message',
  render: args => {
    const el = customElementStoryRenderer(component, args);
    el.textContent = args.text;
    return el;
  },
  component,
  parameters: {
    actions: { disable: true }
  },
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component,
      controls: {
        theme: { control: { type: 'select' }, options: ['default', ...GLOBAL_THEME_OPTIONS, 'critical', 'info-secondary'] },
        variant: { control: { type: 'select' }, options: ['tonal', 'outlined'] }
      }
    })
  },
  args: {
    text: 'Qui nulla anim sunt eiusmod eiusmod id esse veniam proident ea adipisicing ad exercitation.'
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
