import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { customElementStoryRenderer, generateCustomElementArgTypes } from '../../utils.js';
import { storyStyles } from '../../decorators.js';

import '@tylertech/forge/card';

import styles from './Card.scss?inline';

const component = 'forge-card';

const meta = {
  title: 'Components/Card',
  render: args => {
    const el = customElementStoryRenderer(component, args);
    el.textContent = args.text;
    return el;
  },
  component,
  decorators: [storyStyles(styles)],
  parameters: {
    actions: { disable: true }
  },
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component
    })
  },
  args: {
    raised: false,
    text: 'Lorem ipsum dolor sit amet consectetur adipisicing elit. Molestias quas sed aliquid cumque sunt iste ad, alias quod adipisci? Nulla, libero necessitatibus enim sint nesciunt provident excepturi dolorum pariatur illum?'
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
