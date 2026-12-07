import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { customElementStoryRenderer, generateCustomElementArgTypes } from '../../utils.js';
import { tylIconForgeLogo } from '@tylertech/tyler-icons';
import { IconRegistry } from '@tylertech/forge/icon';

import '@tylertech/forge/app-bar';
import '@tylertech/forge/expansion-panel';
import '@tylertech/forge/divider';
import '@tylertech/forge/open-icon';

const component = 'forge-app-bar';

IconRegistry.define([tylIconForgeLogo]);

const meta = {
  title: 'Components/App Bar',
  render: args => {
    const el = customElementStoryRenderer(component, args);
    el.setAttribute('theme-mode', 'scoped');

    const icon = document.createElement('forge-icon');
    icon.setAttribute('slot', 'logo');
    icon.setAttribute('name', 'forge_logo');
    el.appendChild(icon);
    return el;
  },
  component,
  parameters: {
    actions: { disable: true }
  },
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component,
      exclude: ['target'],
      controls: {
        elevation: { type: 'string', control: 'select', options: ['none', 'raised'] },
        theme: { type: 'string', control: 'select', options: ['white', ''] }
      }
    })
  },
  args: {
    titleText: 'Tyler Forge',
    elevation: 'raised',
    theme: '',
    href: ''
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
