import { html, nothing } from 'lit';
import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { DENSITY_OPTIONS, GLOBAL_THEME_OPTIONS, generateCustomElementArgTypes, getCssVariableArgs } from '../../utils.js';
import { styleMap } from 'lit/directives/style-map.js';
import { tylIconFavorite } from '@tylertech/tyler-icons';
import { IconRegistry } from '@tylertech/forge/icon';

import '@tylertech/forge/floating-action-button';
import '@tylertech/forge/icon';
import '@tylertech/forge/button';

const component = 'forge-fab';

IconRegistry.define([tylIconFavorite]);

const meta = {
  title: 'Components/Floating Action Button',
  render: args => {
    const cssVarArgs = getCssVariableArgs(args);
    const style = cssVarArgs ? styleMap(cssVarArgs) : nothing;

    return html`
      <forge-fab
        .theme=${args.theme}
        .density=${args.density}
        .elevation=${args.elevation}
        .popoverIcon=${args.popoverIcon}
        .disabled=${args.disabled}
        .dense=${args.dense}
        style=${style}
        aria-label="Favorite">
        <forge-icon name="favorite"></forge-icon>
      </forge-fab>
    `;
  },
  component,
  parameters: {
    actions: { disable: true }
  },
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component,
      exclude: ['type', 'name', 'value', 'form'],
      controls: {
        theme: { control: 'select', options: GLOBAL_THEME_OPTIONS },
        density: { control: 'select', options: DENSITY_OPTIONS },
        elevation: { control: 'select', options: ['raised', 'lowered'] }
      }
    })
  },
  args: {
    theme: 'secondary',
    density: 'medium',
    elevation: 'raised',
    disabled: false,
    popoverIcon: false,
    dense: false
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
