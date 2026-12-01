import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { customElementStoryRenderer, generateCustomElementArgTypes, GLOBAL_THEME_OPTIONS } from '../../utils.js';

import '@tylertech/forge/badge';

const component = 'forge-badge';

const meta = {
  title: 'Components/Badge',
  render: args => {
    const el = customElementStoryRenderer(component, args);
    el.innerHTML = args.text;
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
        theme: { control: 'select', options: ['default', ...GLOBAL_THEME_OPTIONS, 'info-primary', 'info-secondary', 'critical'] },
        variant: { control: 'select', options: ['tonal', 'outlined'] },
        color: {
          control: 'select',
          options: [
            undefined,
            'gray',
            'gold',
            'bronze',
            'brown',
            'yellow',
            'amber',
            'orange',
            'tomato',
            'red',
            'ruby',
            'crimson',
            'pink',
            'plum',
            'purple',
            'violet',
            'iris',
            'indigo',
            'blue',
            'cyan',
            'teal',
            'jade',
            'green',
            'grass',
            'lime',
            'mint',
            'sky'
          ]
        }
      }
    })
  },
  args: {
    text: 'Status',
    dot: false,
    theme: 'default',
    variant: 'tonal',
    strong: false,
    hide: false
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
