import { html, nothing } from 'lit';
import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { customElementStoryRenderer, generateCustomElementArgTypes, getCssVariableArgs } from '../../utils.js';
import { styleMap } from 'lit/directives/style-map.js';

import '@tylertech/forge/secret';
import '@tylertech/forge/secret/forge-secret.scss';

const component = 'forge-secret';

const meta = {
  title: 'Components/Secret',
  tags: ['new'],
  render: args => {
    const cssVarArgs = getCssVariableArgs(args);
    const style = cssVarArgs ? styleMap(cssVarArgs) : nothing;
    const el = customElementStoryRenderer(component, args);
    el.textContent = args.text;
    if (style) {
      el.setAttribute('style', String(style));
    }
    return el;
  },
  component,
  decorators: [story => html`<div style="padding-block-start: var(--forge-spacing-xlarge)">${story()}</div>`],
  parameters: {
    actions: { disable: true },
    docs: { source: { excludeDecorators: true } }
  },
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component,
      exclude: ['name'],
      controls: {
        variant: { control: 'select', options: ['blur', 'masked', 'noise'] },
        buttonPosition: { control: 'select', options: ['start', 'end'] }
      }
    }),
    text: { control: 'text' }
  },
  args: {
    text: 'Secret content here',
    open: false,
    variant: 'blur',
    mask: '',
    maskCharacter: '●',
    unmaskedCharacters: '',
    block: false,
    buttonPosition: 'end',
    showOnHover: false
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
