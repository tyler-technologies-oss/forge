import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { customElementStoryRenderer, generateCustomElementArgTypes, GLOBAL_THEME_OPTIONS } from '../../utils.js';

import '@tylertech/forge/button';

const component = 'forge-button';

const meta = {
  title: 'Components/Button',
  render: args => {
    const el = customElementStoryRenderer(component, args);
    el.textContent = args.text;
    return el;
  },
  component,
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component,
      exclude: ['name', 'value'],
      controls: {
        variant: { control: { type: 'select' }, options: ['text', 'outlined', 'tonal', 'filled', 'raised', 'link'] },
        theme: { control: { type: 'select' }, options: GLOBAL_THEME_OPTIONS }
      }
    }),
    text: { control: 'text' }
  },
  args: {
    text: 'Button',
    variant: 'text',
    pill: false,
    theme: 'primary',
    type: 'button',
    disabled: false,
    popoverIcon: false,
    dense: false,
    fullWidth: false
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
