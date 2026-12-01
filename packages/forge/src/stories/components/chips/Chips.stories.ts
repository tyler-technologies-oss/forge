import { action } from 'storybook/actions';
import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { IconRegistry } from '@tylertech/forge/icon';
import { tylIconAdjust, tylIconPayment, tylIconPayments } from '@tylertech/tyler-icons';
import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { GLOBAL_THEME_OPTIONS, generateCustomElementArgTypes, getCssVariableArgs } from '../../utils.js';

import '@tylertech/forge/chips/chip';
import '@tylertech/forge/chips/chip-set';

IconRegistry.define([tylIconPayment, tylIconPayments, tylIconAdjust]);

const component = 'forge-chip-set';
const subcomponent = 'forge-chip';

const selectAction = action('forge-chip-select');
const deleteAction = action('forge-chip-delete');

const meta = {
  title: 'Components/Chips',
  render: args => {
    const cssVarArgs = getCssVariableArgs(args);
    const style = cssVarArgs ? styleMap(cssVarArgs) : nothing;
    return html`
      <forge-chip-set
        .vertical=${args.vertical}
        .type=${args.type}
        .dense=${args.dense}
        .disabled=${args.disabled}
        .invalid=${args.invalid}
        .theme=${args.theme}
        style=${style}
        @forge-chip-select=${selectAction}
        @forge-chip-delete=${deleteAction}>
        <forge-chip value="payments"> Payments ${args.withIcon ? html`<forge-icon name="payment" slot=${args.iconSlot}></forge-icon>` : nothing} </forge-chip>
        <forge-chip value="bills"> Bills ${args.withIcon ? html`<forge-icon name="payments" slot=${args.iconSlot}></forge-icon>` : nothing} </forge-chip>
        <forge-chip value="adjustments">
          Adjustments ${args.withIcon ? html`<forge-icon name="adjust" slot=${args.iconSlot}></forge-icon>` : nothing}
        </forge-chip>
      </forge-chip-set>
    `;
  },
  component,
  subcomponents: {
    Chip: subcomponent
  },
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component,
      controls: {
        theme: { control: 'select', options: GLOBAL_THEME_OPTIONS },
        type: { control: 'select', options: ['choice', 'filter', 'action', 'input', 'field'] }
      }
    }),
    ...generateCustomElementArgTypes({
      tagName: subcomponent,
      include: /^--forge-chip/
    }),
    withIcon: { control: 'boolean' },
    iconSlot: { control: 'select', options: ['start', 'end'], if: { arg: 'icon', eq: true } }
  },
  args: {
    withIcon: false,
    iconSlot: 'end',
    vertical: false,
    type: 'action',
    dense: false,
    disabled: false,
    invalid: false,
    theme: 'primary'
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
