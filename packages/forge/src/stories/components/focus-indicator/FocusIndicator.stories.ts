import { html, nothing } from 'lit-html';
import { styleMap } from 'lit/directives/style-map.js';
import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { generateCustomElementArgTypes, getCssVariableArgs } from '../../utils.js';

import '@tylertech/forge/focus-indicator';

const component = 'forge-focus-indicator';

const meta = {
  title: 'Components/Focus Indicator',
  render: args => {
    const cssVarArgs = getCssVariableArgs(args);
    const style = cssVarArgs ? styleMap(cssVarArgs) : nothing;
    return html`
      <div style="position: relative; display: inline flex;">
        <button id="target-btn" style="height: 100px; width: 100px; outline: none;">Focus me</button>
        <forge-focus-indicator
          target="target-btn"
          .active=${args.active}
          .inward=${args.inward}
          .circular=${args.circular}
          .allowFocus=${args.allowFocus}
          .focusMode=${args.focusMode}
          style=${style}>
        </forge-focus-indicator>
      </div>
    `;
  },
  component,
  parameters: {
    actions: { disable: true }
  },
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component,
      exclude: ['targetElement', 'target'],
      controls: {
        focusMode: { control: { type: 'select' }, options: ['focusin', 'focus'] }
      }
    })
  },
  args: {
    active: false,
    inward: false,
    circular: false,
    allowFocus: false,
    focusMode: 'focusin'
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
