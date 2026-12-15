import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { generateCustomElementArgTypes, getCssVariableArgs } from '../../utils.js';
import { storyStyles } from '../../decorators.js';

import '@tylertech/forge/stack';
import styles from './Stack.scss?inline';

const component = 'forge-stack';

const meta = {
  title: 'Components/Stack',
  component,
  render: args => {
    const cssVarArgs = getCssVariableArgs(args);
    const style = cssVarArgs ? styleMap(cssVarArgs) : nothing;
    return html`
      <div class="stack-container">
        <forge-stack
          .inline=${args.inline}
          .wrap=${args.wrap}
          .stretch=${args.stretch}
          .gap=${args.gap}
          .alignment=${args.alignment}
          .justify=${args.justify}
          style=${style}>
          <div class="box small"></div>
          <div class="box medium"></div>
          <div class="box large"></div>
          <div class="box xlarge"></div>
        </forge-stack>
      </div>
    `;
  },
  parameters: {
    actions: { disable: true }
  },
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component,
      controls: {
        alignment: { control: 'select', options: ['start', 'center', 'end'] },
        justify: { control: 'select', options: ['start', 'center', 'end'] },
        gap: { control: { type: 'range', min: 0, max: 100, step: 1 } }
      }
    })
  },
  args: {
    inline: false,
    wrap: false,
    stretch: false,
    gap: 16,
    alignment: 'start',
    justify: 'start'
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {
  decorators: [storyStyles(styles)]
};
