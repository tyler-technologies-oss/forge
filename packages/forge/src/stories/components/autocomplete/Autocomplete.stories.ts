import { html } from 'lit';
import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { action } from 'storybook/actions';
import { generateCustomElementArgTypes } from '../../utils.js';
import { AutocompleteFilterCallback } from '@tylertech/forge/autocomplete';
import { storyStyles } from '../../decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';

import '@tylertech/forge/autocomplete';

const component = 'forge-autocomplete';

const filterCallbackAction = action('filter callback executed');
const changeAction = action('forge-autocomplete-change');
const selectAction = action('forge-autocomplete-select');
const scrolledBottomAction = action('forge-autocomplete-scrolled-bottom');

const states = [
  { label: 'Alabama', value: 'AL' },
  { label: 'Alaska', value: 'AK' },
  { label: 'Arizona', value: 'AZ' },
  { label: 'Arkansas', value: 'AR' },
  { label: 'California', value: 'CA' },
  { label: 'Colorado', value: 'CO' },
  { label: 'Connecticut', value: 'CT' },
  { label: 'Delaware', value: 'DE' },
  { label: 'Florida', value: 'FL' },
  { label: 'Georgia', value: 'GA' },
  { label: 'Hawaii', value: 'HI' },
  { label: 'Idaho', value: 'ID' },
  { label: 'Illinois', value: 'IL' },
  { label: 'Indiana', value: 'IN' },
  { label: 'Iowa', value: 'IA' },
  { label: 'Kansas', value: 'KS' },
  { label: 'Kentucky', value: 'KY' },
  { label: 'Louisiana', value: 'LA' },
  { label: 'Maine', value: 'ME' },
  { label: 'Maryland', value: 'MD' },
  { label: 'Massachusetts', value: 'MA' },
  { label: 'Michigan', value: 'MI' },
  { label: 'Minnesota', value: 'MN' },
  { label: 'Mississippi', value: 'MS' },
  { label: 'Missouri', value: 'MO' },
  { label: 'Montana', value: 'MT' },
  { label: 'Nebraska', value: 'NE' },
  { label: 'Nevada', value: 'NV' },
  { label: 'New Hampshire', value: 'H' },
  { label: 'New Jersey', value: 'J' },
  { label: 'New Mexico', value: 'NM' },
  { label: 'New York', value: 'NY' },
  { label: 'North Carolina', value: 'NC' },
  { label: 'North Dakota', value: 'ND' },
  { label: 'Ohio', value: 'OH' },
  { label: 'Oklahoma', value: 'OK' },
  { label: 'Oregon', value: 'OR' },
  { label: 'Pennsylvania', value: 'PA' },
  { label: 'Rhode Island', value: 'RI' },
  { label: 'South Carolina', value: 'C' },
  { label: 'South Dakota', value: 'SD' },
  { label: 'Tennessee', value: 'TN' },
  { label: 'Texas', value: 'TX' },
  { label: 'Utah', value: 'UT' },
  { label: 'Vermont', value: 'VT' },
  { label: 'Virginia', value: 'VA' },
  { label: 'Washington', value: 'WA' },
  { label: 'West Virginia', value: 'WV' },
  { label: 'Wisconsin', value: 'WI' },
  { label: 'Wyoming', value: 'WY' }
];

const meta = {
  title: 'Components/Autocomplete',
  decorators: [
    storyStyles(`
      forge-autocomplete {
        width: 256px;
      }
    `)
  ],
  render: args => {
    const filterCb: AutocompleteFilterCallback = (filterText, value) => {
      filterCallbackAction(filterText, value);
      return states.filter(state => state.label.toLowerCase().includes(filterText.toLowerCase()));
    };

    return html`
      <forge-autocomplete
        .debounce=${args.debounce}
        .filterOnFocus=${args.filterOnFocus}
        .filterFocusFirst=${args.filterFocusFirst}
        .mode=${args.mode}
        .multiple=${args.multiple}
        .observeScroll=${args.observeScroll}
        .observeScrollThreshold=${args.observeScrollThreshold}
        .optionLimit=${args.optionLimit}
        .filter=${filterCb}
        .allowUnmatched=${args.allowUnmatched}
        .popupClasses=${args.popupClasses}
        .syncPopupWidth=${args.syncPopupWidth}
        .constrainPopupWidth=${args.constrainPopupWidth}
        .wrapOptionText=${args.wrapOptionText}
        .selectFirstOptionOnBlur=${args.selectFirstOptionOnBlur}
        empty-message=${ifDefined(args.emptyMessage)}
        @forge-autocomplete-change=${changeAction}
        @forge-autocomplete-select=${selectAction}
        @forge-autocomplete-scrolled-bottom=${scrolledBottomAction}>
        <forge-text-field show-clear popover-icon>
          <input type="text" id="state" />
          <label for="state" aria-label="choose state">Choose state</label>
        </forge-text-field>
      </forge-autocomplete>
    `;
  },
  component,
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component,
      exclude: [
        'value',
        'popupTarget',
        'filterText',
        'optionBuilder',
        'filter',
        'selectedTextBuilder',
        'popupElement',
        'beforeValueChange',
        'isInitialized',
        'popupHeaderBuilder',
        'popupFooterBuilder',
        'matchKey',
        'open',
        'emptyStateBuilder'
      ],
      controls: {
        mode: {
          control: 'select',
          options: ['default', 'stateless']
        }
      }
    })
  },
  args: {
    debounce: 500,
    filterOnFocus: true,
    filterFocusFirst: true,
    selectFirstOptionOnBlur: false,
    mode: 'default',
    optionLimit: 10,
    observeScroll: true,
    allowUnmatched: false,
    multiple: false,
    syncPopupWidth: false,
    observeScrollThreshold: 100,
    constrainPopupWidth: true,
    wrapOptionText: false
  }
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
