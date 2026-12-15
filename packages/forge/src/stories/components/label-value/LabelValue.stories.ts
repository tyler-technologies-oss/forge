import { html } from 'lit';
import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { generateCustomElementArgTypes, getCssVariableArgs } from '../../utils.js';
import { styleMap } from 'lit/directives/style-map.js';

import '@tylertech/forge/label-value';

const component = 'forge-label-value';

const meta = {
  title: 'Components/Label Value',
  render: args => {
    const cssVarArgs = getCssVariableArgs(args);
    const style = styleMap({ ...cssVarArgs, width: args.ellipsis ? '100px' : null });
    return html`
      <forge-label-value .empty=${args.empty} .ellipsis=${args.ellipsis} .inline=${args.inline} style=${style}>
        <span slot="label">Label</span>
        ${args.empty ? html`<span slot="value">n/a</span>` : html`<span slot="value">A simple value</span>`}
      </forge-label-value>
    `;
  },
  component,
  parameters: {
    actions: { disable: true }
  },
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component,
      exclude: ['dense']
    })
  },
  args: {
    empty: false,
    ellipsis: false,
    inline: false
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
