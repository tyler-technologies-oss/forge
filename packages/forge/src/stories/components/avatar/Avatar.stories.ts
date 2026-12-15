import { html, nothing } from 'lit';
import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { generateCustomElementArgTypes, getCssVariableArgs } from '../../utils.js';
import { styleMap } from 'lit/directives/style-map.js';
import { AVATAR_CONSTANTS } from '@tylertech/forge/avatar';

import '@tylertech/forge/avatar';

const component = 'forge-avatar';

const meta = {
  title: 'Components/Avatar',
  render: ({ text, letterCount, imageUrl, ...args }) => {
    const cssVarArgs = getCssVariableArgs(args);
    const style = cssVarArgs ? styleMap(cssVarArgs) : nothing;
    return html`<forge-avatar
      style=${style}
      text=${text}
      letter-count=${letterCount !== AVATAR_CONSTANTS.numbers.DEFAULT_LETTER_COUNT ? letterCount : nothing}
      image-url=${imageUrl ?? nothing}></forge-avatar>`;
  },
  component,
  parameters: {
    actions: { disable: true }
  },
  argTypes: {
    ...generateCustomElementArgTypes({ tagName: component })
  },
  args: {
    text: 'Tyler Forge',
    letterCount: 2
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
