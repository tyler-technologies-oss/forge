import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { MeterComponent, MeterGroupComponent } from '@tylertech/forge/meter';
import { applyArgs, generateCustomElementArgTypes } from '../../utils.js';

import '@tylertech/forge/meter';

const component = 'forge-meter';

const applyLabel = (element: MeterComponent | MeterGroupComponent): void => {
  element.id = 'meter';
  const label = document.createElement('label');
  label.htmlFor = 'meter';
  label.textContent = 'Label';
  element.appendChild(label);
};

const meta = {
  title: 'Components/Meter',
  render: args => {
    const element = document.createElement('forge-meter');
    applyArgs(element, args);
    applyLabel(element);
    return element;
  },
  component,
  subcomponents: {
    ['Meter Group']: 'forge-meter-group'
  },
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component,
      exclude: ['percentage'],
      controls: {
        value: { control: { type: 'number', step: 0.1 } },
        min: { control: { type: 'number', step: 0.1 } },
        max: { control: { type: 'number', step: 0.1 } },
        low: { control: { type: 'number', step: 0.1 } },
        high: { control: { type: 'number', step: 0.1 } },
        optimum: { control: { type: 'number', step: 0.1 } },
        valueMode: { control: { type: 'inline-radio' }, options: ['manual', 'percentage', 'value'] },
        direction: { control: { type: 'inline-radio' }, options: ['horizontal', 'vertical'] },
        shape: { control: { type: 'inline-radio' }, options: ['default', 'rounded', 'squared'] },
        innerShape: { control: { type: 'inline-radio' }, options: ['default', 'inherit'] },
        density: { control: { type: 'select' }, options: ['small', 'medium', 'large'] },
        theme: { control: { type: 'select' }, options: ['default', 'primary', 'secondary', 'tertiary', 'success', 'warning', 'error', 'info'] }
      }
    })
  },
  args: {
    value: 0.5,
    min: 0,
    max: 1,
    tickmarks: false,
    valueMode: 'manual',
    direction: 'horizontal',
    shape: 'default',
    innerShape: 'default',
    density: 'medium',
    theme: 'default',
    muted: false
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
