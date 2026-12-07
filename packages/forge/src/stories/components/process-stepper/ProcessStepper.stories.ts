import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import '@tylertech/forge/avatar';
import '@tylertech/forge/inline-message';
import '@tylertech/forge/process-stepper';
import { applyArgs, generateCustomElementArgTypes } from '../../utils.js';

const component = 'forge-process-stepper';

const meta = {
  title: 'Components/Process Stepper',
  tags: ['new'],
  render: args => {
    const stepper = document.createElement('forge-process-stepper');
    applyArgs(stepper, args);

    const steps = [
      { label: 'Application received', state: 'completed' },
      { label: 'Fees paid', state: 'completed' },
      { label: 'Internal review', state: 'current' },
      { label: 'Documents approved', state: 'not-started' },
      { label: 'Record issued', state: 'not-started' }
    ];

    steps.forEach(({ label, state }) => {
      const step = document.createElement('forge-process-step');
      step.textContent = label;
      step.state = state as (typeof step)['state'];
      stepper.appendChild(step);
    });

    return stepper;
  },
  component,
  subcomponents: {
    ['Process Step']: 'forge-process-step'
  },
  argTypes: {
    // steps, selectedStep, compact, and progress are read-only getters, so they get no control.
    ...generateCustomElementArgTypes({
      tagName: component,
      exclude: ['steps', 'selectedStep', 'compact', 'progress']
    })
  },
  // The API section adds an h4 for every table, which makes the contents list long enough to
  // scroll. Limiting it to h2 and h3 keeps one entry per documentation section and per component.
  parameters: {
    docs: {
      toc: {
        headingSelector: 'h2,h3'
      }
    }
  },
  args: {
    orientation: 'vertical',
    numbered: false,
    readonly: false
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
