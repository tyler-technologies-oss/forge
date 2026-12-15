import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { GLOBAL_THEME_OPTIONS, customElementStoryRenderer, generateCustomElementArgTypes } from '../../utils.js';
import { IconRegistry, type IIconProperties } from '@tylertech/forge/icon';
import { tylIconForgeLogo } from '@tylertech/tyler-icons';

import '@tylertech/forge/icon';

const component = 'forge-icon';

IconRegistry.define(tylIconForgeLogo);

const meta = {
  title: 'Components/Icon',
  render: args => customElementStoryRenderer(component, { ...args, name: tylIconForgeLogo.name }),
  component,
  parameters: {
    actions: { disable: true }
  },
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component,
      include: /theme|^--/i,
      controls: {
        theme: { control: 'select', options: [...GLOBAL_THEME_OPTIONS, 'text-medium', 'text-low'] }
      }
    })
  }
} satisfies Meta<IIconProperties>;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
