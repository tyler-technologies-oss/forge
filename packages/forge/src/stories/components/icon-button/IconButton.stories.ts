import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { action } from 'storybook/actions';
import { customElementStoryRenderer, generateCustomElementArgTypes, GLOBAL_THEME_OPTIONS } from '../../utils.js';
import { IconRegistry } from '@tylertech/forge/icon';
import { tylIconForgeLogo, tylIconFavorite, tylIconFavoriteBorder } from '@tylertech/tyler-icons';

import '@tylertech/forge/icon-button';
import '@tylertech/forge/icon';

const component = 'forge-icon-button';

IconRegistry.define([tylIconForgeLogo, tylIconFavorite, tylIconFavoriteBorder]);

const clickAction = action('click');

const meta = {
  title: 'Components/Icon Button',
  render: args => {
    const el = customElementStoryRenderer(component, args);
    el.addEventListener('click', clickAction);

    if (args.toggle) {
      el.setAttribute('aria-label', 'Toggle icon button demo');

      const onEl = document.createElement('forge-icon');
      onEl.name = tylIconFavorite.name;
      onEl.slot = 'on';
      el.appendChild(onEl);

      const offEl = document.createElement('forge-icon');
      offEl.name = tylIconFavoriteBorder.name;
      el.appendChild(offEl);
    } else {
      el.setAttribute('aria-label', 'Icon button demo');

      const icon = document.createElement('forge-icon');
      icon.name = tylIconForgeLogo.name;
      el.appendChild(icon);
    }

    return el;
  },
  component,
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component,
      exclude: ['form', 'name', 'value', 'type', 'on'],
      controls: {
        variant: { control: { type: 'select' }, options: ['icon', 'outlined', 'tonal', 'filled', 'raised'] },
        theme: { control: { type: 'select' }, options: GLOBAL_THEME_OPTIONS },
        shape: { control: { type: 'select' }, options: ['circular', 'squared'] },
        density: { control: { type: 'select' }, options: ['small', 'medium', 'large'] }
      }
    })
  },
  args: {
    variant: 'icon',
    theme: 'default',
    disabled: false,
    dense: false,
    toggle: false,
    pressed: false,
    shape: 'circular',
    density: 'large',
    popoverIcon: false
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
