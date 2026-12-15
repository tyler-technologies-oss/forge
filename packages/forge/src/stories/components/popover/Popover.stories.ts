import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html, nothing } from 'lit';
import { action } from 'storybook/actions';
import { OVERLAY_PLACEMENT_OPTIONS, generateCustomElementArgTypes, getCssVariableArgs } from '../../utils.js';
import { IPopoverComponent, type IPopoverProperties } from '@tylertech/forge/popover';
import { styleMap } from 'lit/directives/style-map.js';
import { createRef, ref } from 'lit/directives/ref.js';

import '@tylertech/forge/button';
import '@tylertech/forge/popover';
import '@tylertech/forge/scaffold';
import '@tylertech/forge/toolbar';

const component = 'forge-popover';

const toggleAction = action('forge-popover-toggle');
const beforeToggleAction = action('forge-popover-beforetoggle');

const meta = {
  title: 'Components/Popover',
  render: args => {
    const cssVarArgs = getCssVariableArgs(args);
    const style = cssVarArgs ? styleMap(cssVarArgs) : nothing;
    const popoverRef = createRef<IPopoverComponent>();

    function handleClose(): void {
      if (popoverRef.value) {
        popoverRef.value.open = false;
      }
    }

    return html`
      <forge-button id="popover-trigger" variant="raised">Show Popover</forge-button>
      <forge-popover
        ${ref(popoverRef)}
        anchor="popover-trigger"
        .open=${args.open}
        .animationType=${args.animationType}
        .triggerType=${args.triggerType}
        .arrow=${args.arrow}
        .longpressDelay=${args.longpressDelay}
        .persistentHover=${args.persistentHover}
        .hoverDelay=${args.hoverDelay}
        .hoverDismissDelay=${args.hoverDismissDelay}
        .preset=${args.preset}
        .inline=${args.inline}
        .placement=${args.placement}
        .positionStrategy=${args.positionStrategy}
        .offset=${args.offset}
        .shift=${args.shift}
        .hide=${args.hide}
        .persistent=${args.persistent}
        .flip=${args.flip}
        style=${style}
        @forge-popover-toggle=${toggleAction}
        @forge-popover-beforetoggle=${beforeToggleAction}>
        <forge-scaffold>
          <forge-toolbar no-border slot="header">
            <h2 class="forge-typography--heading4" slot="start">Popover Title</h2>
          </forge-toolbar>
          <div slot="body" style="width: 300px; padding: var(--forge-spacing-medium);">Popover content</div>
          <forge-toolbar no-border slot="footer">
            <forge-button slot="end" variant="filled" @click=${handleClose}>Close</forge-button>
          </forge-toolbar>
        </forge-scaffold>
      </forge-popover>
    `;
  },
  component,
  parameters: {
    layout: 'centered'
  },
  argTypes: {
    ...generateCustomElementArgTypes({
      tagName: component,
      exclude: ['overlay', 'anchorElement', 'anchor', 'noAnchor', 'boundary', 'boundaryElement'],
      controls: {
        animationType: { control: 'select', options: ['none', 'zoom', 'fade', 'slide'] },
        triggerType: {
          control: 'multi-select',
          options: ['click', 'hover', 'focus', 'longpress', 'doubleclick', 'contextmenu', 'manual']
        },
        preset: { control: 'select', options: ['popover', 'dropdown', 'list'] },
        positionStrategy: { control: 'select', options: ['absolute', 'fixed'] },
        placement: { control: 'select', options: OVERLAY_PLACEMENT_OPTIONS },
        offset: { control: 'object' },
        hide: { control: 'select', options: ['anchor-hidden', 'never'] },
        flip: { control: 'select', options: ['auto', 'main', 'cross', 'never'] },
        fallbackPlacements: { control: 'multi-select', options: OVERLAY_PLACEMENT_OPTIONS }
      }
    })
  },
  args: {
    open: false,
    animationType: 'zoom',
    triggerType: ['click'],
    arrow: false,
    longpressDelay: 500,
    persistentHover: false,
    hoverDelay: 0,
    hoverDismissDelay: 500,
    preset: 'popover',
    inline: false,
    placement: 'bottom',
    positionStrategy: 'fixed',
    offset: { mainAxis: 0, crossAxis: 0, alignmentAxis: 0 },
    shift: false,
    hide: 'anchor-hidden',
    persistent: false,
    flip: 'auto'
  }
} satisfies Meta<Partial<IPopoverProperties>>;

export default meta;

type Story = StoryObj<Partial<IPopoverProperties>>;

export const Demo: Story = {};
