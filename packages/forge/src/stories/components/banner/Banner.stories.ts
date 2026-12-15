import { action } from 'storybook/actions';
import { type Meta, type StoryObj } from '@storybook/web-components-vite';

import '@tylertech/forge/banner';
import '@tylertech/forge/icon-button';
import { GLOBAL_THEME_OPTIONS, customElementStoryRenderer, generateCustomElementArgTypes } from '../../utils.js';
import { BANNER_CONSTANTS } from '@tylertech/forge/banner';

const component = 'forge-banner';

const dismissedAction = action('forge-banner-dismissed');
const beforeDismissAction = action('forge-banner-before-dismiss');

const meta = {
  title: 'Components/Banner',
  render: args => {
    const el = customElementStoryRenderer('forge-banner', args);
    el.addEventListener('forge-banner-dismissed', dismissedAction);
    el.addEventListener('forge-banner-before-dismiss', beforeDismissAction);
    el.innerHTML = args.text;
    return el;
  },
  component,
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component,
      exclude: ['canDismiss'],
      controls: {
        theme: { control: 'select', options: ['default', ...GLOBAL_THEME_OPTIONS, 'critical', 'info-secondary'] },
        variant: { control: 'select', options: ['tonal', 'outlined'] }
      }
    })
  },
  args: {
    theme: BANNER_CONSTANTS.defaults.THEME,
    variant: BANNER_CONSTANTS.defaults.VARIANT,
    text: 'Minim sunt eu laborum labore minim.',
    dismissed: false,
    persistent: false
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Default: Story = {};
