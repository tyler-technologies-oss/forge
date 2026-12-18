import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { action } from 'storybook/actions';
import { generateCustomElementArgTypes } from '../../utils.js';

import '@tylertech/forge/button';
import '@tylertech/forge/keyboard-shortcut';
import { IKeyboardShortcutComponent } from '@tylertech/forge/keyboard-shortcut';

const component = 'forge-keyboard-shortcut';

const activateAction = action('forge-keyboard-shortcut-activate');
const activateCallbackAction = action('activateCallback');

const meta = {
  title: 'Components/Keyboard Shortcut',
  render: args => {
    const handleActivate = (evt: CustomEvent<KeyboardEvent>): void => {
      activateAction(evt);
      alert('Keyboard shortcut activated');
    };

    return html`
      <div forge-keyboard-shortcut-scope @forge-keyboard-shortcut-activate=${handleActivate}>
        <forge-button id="demo-shortcut-target" variant="raised">Shortcut target (${args.key})</forge-button>
        <forge-keyboard-shortcut
          anchor="demo-shortcut-target"
          .activateCallback=${activateCallbackAction}
          .key=${args.key}
          .global=${args.global}
          .allowWhileTyping=${args.allowWhileTyping}
          .allowRepeat=${args.allowRepeat}
          .fallthrough=${args.fallthrough}
          .preventDefault=${args.preventDefault}
          .capture=${args.capture}
          .useCode=${args.useCode}
          .disabled=${args.disabled}
          .action=${args.action}
          .anchorAccessibility=${args.anchorAccessibility}>
        </forge-keyboard-shortcut>
      </div>
    `;
  },
  component,
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component,
      exclude: ['activateCallback', 'keyBinding', 'target', 'anchor', 'anchorElement', 'scope', 'scopeElement'],
      controls: {
        action: { control: 'select', options: ['default', 'click'] },
        anchorAccessibility: { control: 'select', options: ['auto', 'none'] }
      }
    })
  },
  args: {
    key: 'a',
    global: false,
    allowWhileTyping: false,
    allowRepeat: false,
    fallthrough: false,
    preventDefault: true,
    capture: false,
    useCode: false,
    disabled: false,
    action: 'click',
    anchorAccessibility: 'auto'
  }
} satisfies Meta<Partial<IKeyboardShortcutComponent>>;

export default meta;

type Story = StoryObj;

export const Demo: Story = {};
