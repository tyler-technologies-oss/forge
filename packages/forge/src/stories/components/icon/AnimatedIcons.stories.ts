import { type Meta, type StoryObj } from '@storybook/web-components-vite';
import { html, type TemplateResult } from 'lit';
import { IconRegistry } from '@tylertech/forge/icon';
import { storyStyles } from '../../decorators.js';

import '@tylertech/forge/icon';

import styles from './AnimatedIcons.scss?inline';
import rawData from './animated-icons.data.json';

interface IconSvg {
  name: string;
  svg: string;
}

interface CommonIcon extends IconSvg {
  action: string;
  repos: number;
  alternate: string | null;
}

interface DomainOption {
  id: string;
  label: string;
  oneshot: boolean;
  svg: string;
}

interface DomainIcon extends IconSvg {
  why: string;
  common: string | null;
  options: DomainOption[];
}

interface AnimatedIconData {
  basics: IconSvg[];
  common: CommonIcon[];
  alternates: IconSvg[];
  domain: DomainIcon[];
}

interface DefaultAnimation {
  id: string;
  label: string;
  kind: 'Loop' | 'One-shot';
  note: string;
}

interface AnimatedIconArgs {
  trigger: 'always' | 'hover';
  reducedMotion: boolean;
}

const data = rawData as AnimatedIconData;

const DEFAULTS: readonly DefaultAnimation[] = [
  { id: 'pulse', label: 'Pulse', kind: 'Loop', note: 'Grows and shrinks.' },
  { id: 'breathe', label: 'Breathe', kind: 'Loop', note: 'Shrinks slightly and fades.' },
  { id: 'float', label: 'Lift', kind: 'Loop', note: 'Rises and settles.' },
  { id: 'nudge', label: 'Nudge', kind: 'Loop', note: 'Pushes forward. Suits arrows and links.' },
  { id: 'glow', label: 'Glow', kind: 'Loop', note: 'Soft halo in the icon color.' },
  { id: 'bounce', label: 'Bounce', kind: 'Loop', note: 'Hops up.' },
  { id: 'wiggle', label: 'Wiggle', kind: 'Loop', note: 'Rocks side to side.' },
  { id: 'heartbeat', label: 'Heartbeat', kind: 'Loop', note: 'Double beat.' },
  { id: 'ping', label: 'Ping', kind: 'Loop', note: 'A ring radiates out. Suits status and alerts.' },
  { id: 'pop', label: 'Pop', kind: 'One-shot', note: 'Quick grow, overshoot, settle.' },
  { id: 'pop-in', label: 'Pop in', kind: 'One-shot', note: 'Entrance from 90% with a fade.' },
  { id: 'jelly', label: 'Jelly', kind: 'One-shot', note: 'Squash and stretch.' },
  { id: 'tada', label: 'Tada', kind: 'One-shot', note: 'Grow and shimmy, for success moments.' },
  { id: 'flip', label: 'Flip', kind: 'One-shot', note: 'Turns over on its vertical axis.' },
  { id: 'shake', label: 'Shake', kind: 'One-shot', note: 'Side-to-side, for errors.' },
  { id: 'spin-once', label: 'Spin once', kind: 'One-shot', note: 'One full turn.' }
];

const QUIET_DEFAULTS = ['pulse', 'breathe', 'nudge', 'float'];

const optionName = (icon: string, option: string): string => `${icon}--${option}`;

IconRegistry.define([
  ...[...data.basics, ...data.common, ...data.alternates, ...data.domain].map(({ name, svg }) => ({ name, data: svg })),
  ...data.domain.flatMap(icon => icon.options.map(option => ({ name: optionName(icon.name, option.id), data: option.svg })))
]);

const root = (args: AnimatedIconArgs, content: TemplateResult): TemplateResult => html`
  <div class="ia-root ia-trigger-${args.trigger} ${args.reducedMotion ? 'ia-reduced' : ''}">${content}</div>
`;

const defaultOf = (id: string): DefaultAnimation => DEFAULTS.find(d => d.id === id) as DefaultAnimation;

const commonOrder = new Map(data.common.flatMap((c, i) => [[c.name, i] as const, ...(c.alternate ? [[c.alternate, i + 0.5] as const] : [])]));
const commonDomain = data.domain.filter(icon => icon.common).sort((a, b) => (commonOrder.get(a.name) ?? 0) - (commonOrder.get(b.name) ?? 0));
const otherDomain = data.domain.filter(icon => !icon.common);

const domainGrid = (icons: DomainIcon[]): TemplateResult => html`
  <div class="ia-grid ia-grid--wide">
    ${icons.map(
      icon => html`
        <div class="ia-tile" tabindex="0">
          <div class="ia-tile-head">
            <span class="forge-typography--subheading2">${icon.name}</span>
            ${icon.common ? html`<span class="ia-tag forge-typography--label1">${icon.common}</span>` : ''}
          </div>
          <p class="ia-note forge-typography--body1">${icon.why}</p>
          <div class="ia-icons">
            <div class="ia-option forge-typography--label1"><forge-icon name=${icon.name}></forge-icon>Original</div>
            ${icon.options.map(
              o => html`<div class="ia-option forge-typography--label1"><forge-icon name=${optionName(icon.name, o.id)}></forge-icon>${o.label}</div>`
            )}
          </div>
        </div>
      `
    )}
  </div>
`;

const meta = {
  title: 'Components/Icon/Animated Icons',
  parameters: {
    actions: { disable: true },
    layout: 'padded'
  },
  args: {
    trigger: 'always',
    reducedMotion: false
  },
  argTypes: {
    trigger: { control: 'inline-radio', options: ['always', 'hover'], description: 'Play continuously, or only while a tile is hovered or focused' },
    reducedMotion: { control: 'boolean', description: 'Preview what people with reduced motion turned on see' }
  },
  decorators: [storyStyles(styles)]
} satisfies Meta<AnimatedIconArgs>;

export default meta;

type Story = StoryObj<AnimatedIconArgs>;

export const PotentialDefaultAnimation: Story = {
  render: args =>
    root(
      args,
      html`
        <h2 class="forge-typography--heading4">Potential Default Animation</h2>
        <p class="ia-note forge-typography--body1">
          A default animation would work on every icon without changing its SVG. Each candidate is shown on the same three icons. In an app it would play once
          on hover or focus; here it loops so the candidates can be compared side by side. Decision needed: pick one or two.
        </p>
        <div class="ia-grid">
          ${DEFAULTS.map(
            d => html`
              <div class="ia-tile ia-default--${d.id}" tabindex="0">
                <div class="ia-tile-head">
                  <span class="forge-typography--subheading2">${d.label}</span>
                  <span class="ia-tag forge-typography--label1">${d.kind}</span>
                </div>
                <div class="ia-icons">${data.basics.map(b => html`<forge-icon name=${b.name}></forge-icon>`)}</div>
                <p class="ia-note forge-typography--body1">${d.note}</p>
              </div>
            `
          )}
        </div>
      `
    )
};

export const CommonIcons: Story = {
  name: 'Common Icons, Quiet Defaults',
  render: args =>
    root(
      args,
      html`
        <h2 class="forge-typography--heading4">Common icons with quiet defaults</h2>
        <p class="ia-note forge-typography--body1">
          The recommended icon for each common action across Tyler applications, from the Forge icon usage guidance, in the same order. Repos is how many Tyler
          Cloud Platform repositories use the icon today. Many of these are actions people take many times a day, so only the quietest defaults are shown; some,
          like close and menu, may be better with no animation at all.
        </p>
        <div class="ia-table" style="--ia-cols: ${QUIET_DEFAULTS.length}">
          <div class="ia-cell ia-cell--head ia-cell--name forge-typography--subheading2">Action, icon (repos)</div>
          ${QUIET_DEFAULTS.map(id => html`<div class="ia-cell ia-cell--head forge-typography--subheading2">${defaultOf(id).label}</div>`)}
          ${data.common.map(
            icon => html`
              <div class="ia-cell ia-cell--name forge-typography--body1">
                <forge-icon name=${icon.name}></forge-icon>${icon.action}: ${icon.name} (${icon.repos})
              </div>
              ${QUIET_DEFAULTS.map(
                id => html`<div class="ia-cell ia-tile-cell ia-default--${id}" tabindex="0"><forge-icon name=${icon.name}></forge-icon></div>`
              )}
            `
          )}
        </div>
      `
    )
};

export const CommonIconDomainAnimations: Story = {
  name: 'Common Icons, Domain Animations',
  render: args =>
    root(
      args,
      html`
        <h2 class="forge-typography--heading4">Common icons, domain animations</h2>
        <p class="ia-note forge-typography--body1">
          Each common icon acts out what its action does. Options go from restrained to bold: the first could ship in a product, the second is the signature
          move, and the third shows the limit of what the icon can take while it stays readable. At rest, every option is pixel-for-pixel the original icon.
        </p>
        ${domainGrid(commonDomain)}
      `
    )
};

export const DomainAnimations: Story = {
  render: args =>
    root(
      args,
      html`
        <h2 class="forge-typography--heading4">Domain animations</h2>
        <p class="ia-note forge-typography--body1">
          More icons that act out what the real object does: a bin lid opens, cogs turn at their gear ratio, clock hands move at different speeds, signal waves
          ripple outward. At rest, every option is pixel-for-pixel the original icon. Up to three options per icon.
        </p>
        ${domainGrid(otherDomain)}
      `
    )
};
