import { html, nothing } from 'lit';
import { action } from 'storybook/actions';
import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { generateCustomElementArgTypes, getCssVariableArgs } from '../../utils.js';
import { styleMap } from 'lit/directives/style-map.js';

import '@tylertech/forge/listbox';
import '@tylertech/forge/option';

const component = 'forge-listbox';

const changeAction = action('change');

const meta = {
  title: 'Components/Listbox',
  tags: ['new'],
  render: args => {
    const cssVarArgs = getCssVariableArgs(args);
    const style = cssVarArgs ? styleMap(cssVarArgs) : nothing;

    return html`
      <forge-listbox
        .multiple=${args.multiple}
        .disabled=${args.disabled}
        .readonly=${args.readonly}
        .dense=${args.dense}
        .allowDeselect=${args.allowDeselect}
        style=${style}
        @change=${changeAction}>
        <forge-option value="1">Option 1</forge-option>
        <forge-option value="2">Option 2</forge-option>
        <forge-option value="3">Option 3</forge-option>
      </forge-listbox>
    `;
  },
  component,
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component,
      exclude: ['value', 'name', 'required', 'dragLink', 'dragLinkElements', 'dropLink', 'dropLinkElements', 'reorderable', 'labels', 'form']
    })
  },
  args: {
    multiple: false,
    disabled: false,
    readonly: false,
    dense: false,
    allowDeselect: false
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
