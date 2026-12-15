import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import '@tylertech/forge/timeline';
import { applyArgs, generateCustomElementArgTypes } from '../../utils.js';

const component = 'forge-timeline';

const meta = {
  title: 'Components/Timeline',
  tags: ['new'],
  render: args => {
    const timeline = document.createElement('forge-timeline');
    applyArgs(timeline, args);

    const events = [
      { content: 'Project kickoff meeting completed' },
      { content: 'Initial design mockups reviewed' },
      { content: 'API endpoints finalized' },
      { content: 'Code review session' }
    ];

    events.forEach(event => {
      const item = document.createElement('forge-timeline-item');
      item.textContent = event.content;
      timeline.appendChild(item);
    });

    return timeline;
  },
  component,
  subcomponents: {
    ['Timeline Item']: 'forge-timeline-item',
    ['Timeline Break']: 'forge-timeline-break'
  },
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component
    })
  },
  args: {}
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
