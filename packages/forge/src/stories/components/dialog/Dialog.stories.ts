import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { DIALOG_CONSTANTS, type IDialogProperties } from '@tylertech/forge/dialog';
import { storyStyles } from '../../decorators.js';
import { generateCustomElementArgTypes } from '../../utils.js';
import { Dialog } from './Dialog.js';

import '@tylertech/forge/dialog';

import styles from './Dialog.scss?inline';

const component = 'forge-dialog';

const meta = {
  title: 'Components/Dialog',
  render: Dialog,
  component: 'forge-dialog',
  decorators: [storyStyles(styles)],
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component,
      exclude: ['trigger', 'triggerElement'],
      controls: {
        mode: { control: 'select', options: ['modal', 'inline-modal', 'nonmodal'] },
        type: { control: 'select', options: ['dialog', 'alertdialog'] },
        animationType: { control: 'select', options: ['none', 'zoom', 'fade', 'slide'] },
        preset: { control: 'select', options: ['dialog', 'left-sheet', 'right-sheet', 'top-sheet', 'bottom-sheet'] },
        sizeStrategy: { control: 'select', options: ['content', 'container-inline', 'container-block'] },
        positionStrategy: { control: 'select', options: ['viewport', 'container'] },
        placement: {
          control: 'select',
          options: ['custom', 'center', 'top', 'right', 'bottom', 'left', 'top-right', 'top-left', 'bottom-right', 'bottom-left']
        },
        fullscreenThreshold: { control: 'number' }
      }
    })
  },
  args: {
    open: false,
    persistent: false,
    fullscreen: false,
    fullscreenThreshold: DIALOG_CONSTANTS.defaults.FULLSCREEN_THRESHOLD,
    moveable: false,
    mode: DIALOG_CONSTANTS.defaults.MODE,
    type: DIALOG_CONSTANTS.defaults.TYPE,
    label: 'My dialog title',
    description: 'My dialog description',
    animationType: DIALOG_CONSTANTS.defaults.ANIMATION_TYPE,
    preset: DIALOG_CONSTANTS.defaults.PRESET,
    sizeStrategy: DIALOG_CONSTANTS.defaults.SIZE_STRATEGY,
    positionStrategy: DIALOG_CONSTANTS.defaults.POSITION_STRATEGY,
    placement: DIALOG_CONSTANTS.defaults.PLACEMENT
  }
} satisfies Meta<Partial<IDialogProperties>>;

export default meta;

type Story = StoryObj<Partial<IDialogProperties>>;

export const Demo: Story = {};
