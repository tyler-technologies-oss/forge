import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { customElementStoryRenderer, generateCustomElementArgTypes } from '../../utils.js';

import '@tylertech/forge/switch';

const component = 'forge-switch';

const meta = {
  title: 'Components/Switch',
  render: args => {
    const el = customElementStoryRenderer(component, args);
    el.textContent = 'off/on';
    return el;
  },
  component,
  parameters: {
    actions: { disable: true }
  },
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component,
      exclude: ['icon', 'form', 'labels', 'name', 'on', 'defaultOn', 'selected'],
      controls: {
        labelPosition: {
          control: 'select',
          options: ['start', 'end']
        }
      }
    })
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
