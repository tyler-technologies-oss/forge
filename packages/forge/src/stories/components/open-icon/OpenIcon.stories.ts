import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { customElementStoryRenderer, generateCustomElementArgTypes } from '../../utils.js';

import '@tylertech/forge/open-icon';

const component = 'forge-open-icon';

const meta = {
  title: 'Components/Open Icon',
  render: args => customElementStoryRenderer(component, args),
  component,
  parameters: {
    actions: { disable: true }
  },
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component,
      controls: {
        orientation: {
          type: 'string',
          control: 'select',
          options: ['vertical', 'horizontal', 'vertical-half', 'horizontal-half']
        },
        rotation: {
          type: 'string',
          control: 'select',
          options: ['full', 'half']
        }
      }
    })
  },
  args: {
    orientation: 'vertical'
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
