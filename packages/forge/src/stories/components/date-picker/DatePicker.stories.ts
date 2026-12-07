import { html } from 'lit';
import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { action } from 'storybook/actions';
import { generateCustomElementArgTypes } from '../../utils.js';

import '@tylertech/forge/date-picker';

const component = 'forge-date-picker';

const changeAction = (evt: CustomEvent): void => action('forge-date-picker-change')(evt.detail);
const openAction = (evt: CustomEvent): void => action('forge-date-picker-open')(evt.detail);
const closeAction = (evt: CustomEvent): void => action('forge-date-picker-close')(evt.detail);
const inputAction = (evt: CustomEvent): void => action('forge-date-picker-input')(evt.detail);

const meta = {
  title: 'Components/Date Picker',
  render: args => html`
    <forge-date-picker
      .allowInvalidDate=${args.allowInvalidDate}
      ?disabled=${args.disabled}
      .disabledDaysOfWeek=${args.disabledDaysOfWeek}
      .locale=${args.locale}
      .masked=${args.masked}
      .max=${args.max}
      .min=${args.min}
      .open=${args.open}
      .showClear=${args.showClear}
      .showMaskFormat=${args.showMaskFormat}
      .showToday=${args.showToday}
      .yearRange=${args.yearRange}
      .dateFormat=${args.dateFormat}
      @forge-date-picker-change=${changeAction}
      @forge-date-picker-open=${openAction}
      @forge-date-picker-close=${closeAction}
      @forge-date-picker-input=${inputAction}>
      <forge-text-field>
        <label for="date-picker">Date</label>
        <input aria-label="Pick a date" type="text" id="date-picker" autocomplete="off" placeholder="" />
      </forge-text-field>
    </forge-date-picker>
  `,
  component,
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component,
      exclude: [
        'disableDayCallback',
        'prepareMaskCallback',
        'formatCallback',
        'parseCallback',
        'maskFormat',
        'popupClasses',
        'disabledDates',
        'value',
        'valueMode',
        'notifyInputValueChanges'
      ],
      controls: {
        disabledDaysOfWeek: {
          control: {
            type: 'multi-select',
            labels: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
          },
          options: [0, 1, 2, 3, 4, 5, 6]
        },
        dateFormat: {
          control: {
            type: 'select'
          },
          options: ['MM/DD/YYYY', 'MM/DD/YY', 'DD/MMM/YYYY', 'MM-DD-YYYY', 'MM-DD-YY', 'DD-MMM-YYYY', 'YYYY-MM-DD', 'YYYY-MMM-DD', 'DD.MM.YYYY', 'DD.MM.YY']
        }
      }
    })
  },
  args: {
    allowInvalidDate: false,
    disabled: false,
    disabledDaysOfWeek: [],
    locale: 'en-US',
    masked: true,
    dateFormat: 'MM/DD/YYYY',
    max: '',
    min: '',
    open: false,
    showClear: false,
    showMaskFormat: false,
    showToday: false,
    yearRange: '-50:+50'
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
