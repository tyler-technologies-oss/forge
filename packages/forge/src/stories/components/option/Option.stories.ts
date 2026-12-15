import { html, nothing } from 'lit';
import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { generateCustomElementArgTypes, getCssVariableArgs } from '../../utils.js';
import { styleMap } from 'lit/directives/style-map.js';

import '@tylertech/forge/listbox';
import '@tylertech/forge/option';

const component = 'forge-option';
const groupComponent = 'forge-option-group';

const meta = {
  title: 'Components/Option',
  render: args => {
    const cssVarArgs = getCssVariableArgs(args);
    const style = cssVarArgs ? styleMap(cssVarArgs) : nothing;

    return html`
      <forge-listbox style=${style}>
        <forge-option value="1" ?disabled=${args.disabled} ?two-line=${args.twoLine} ?three-line=${args.threeLine}>
          Option 1 ${args.twoLine || args.threeLine ? html`<span slot="secondary">Secondary text</span>` : nothing}
          ${args.threeLine ? html`<span slot="tertiary">Tertiary text</span>` : nothing}
        </forge-option>
        <forge-option value="2" ?disabled=${args.disabled} ?two-line=${args.twoLine} ?three-line=${args.threeLine}>
          Option 2 ${args.twoLine || args.threeLine ? html`<span slot="secondary">Secondary text</span>` : nothing}
          ${args.threeLine ? html`<span slot="tertiary">Tertiary text</span>` : nothing}
        </forge-option>
        <forge-option value="3" ?disabled=${args.disabled} ?two-line=${args.twoLine} ?three-line=${args.threeLine}>
          Option 3 ${args.twoLine || args.threeLine ? html`<span slot="secondary">Secondary text</span>` : nothing}
          ${args.threeLine ? html`<span slot="tertiary">Tertiary text</span>` : nothing}
        </forge-option>
      </forge-listbox>
    `;
  },
  component,
  subcomponents: {
    'Forge Option Group': groupComponent
  },
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component,
      exclude: ['value', 'label', 'secondaryLabel', 'optionClass']
    })
  },
  args: {
    disabled: false,
    twoLine: false,
    threeLine: false
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
