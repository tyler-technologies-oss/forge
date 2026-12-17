import { describe, it, expect } from 'vitest';
import { MarkupValidationResult, MarkupValidationService } from './markup-validation-service.js';
import { ComponentSource } from './component-source.js';
import { CEMComponentDeclaration } from '../types/cem.js';

const declaration = (tagName: string, overrides: Partial<CEMComponentDeclaration> = {}): CEMComponentDeclaration => ({
  kind: 'class',
  name: tagName,
  tagName,
  customElement: true,
  ...overrides
});

const components = [
  declaration('forge-badge', {
    members: [
      { kind: 'field', name: 'theme', privacy: 'public', type: { text: 'BadgeTheme' } },
      { kind: 'field', name: 'strong', privacy: 'public', type: { text: 'boolean' } },
      { kind: 'field', name: 'legacy', privacy: 'public', type: { text: 'boolean' }, deprecated: 'Use strong.' }
    ],
    slots: [{ name: '' }, { name: 'start' }]
  }),
  declaration('forge-list-item', {
    attributes: [{ name: 'noninteractive' }],
    slots: [{ name: '' }, { name: 'start' }, { name: 'end' }],
    members: [{ kind: 'field', name: 'selected', privacy: 'public', type: { text: 'boolean' } }]
  }),
  declaration('forge-list', { slots: [{ name: '' }] }),
  declaration('forge-icon', { attributes: [{ name: 'name' }] }),
  declaration('forge-button', {
    attributes: [{ name: 'variant' }],
    events: [{ name: 'click', type: { text: 'MouseEvent' } }],
    cssProperties: [{ name: '--forge-button-background' }]
  })
];

const source: ComponentSource = {
  getComponent: tag => components.find(c => c.tagName === tag),
  getTagNames: () => components.map(c => c.tagName),
  getAllComponents: () => components,
  getManifestSource: () => undefined
};

describe('MarkupValidationService', () => {
  const service = new MarkupValidationService();
  const validate = (html: string, framework?: 'angular' | 'react' | 'vue' | 'lit'): Promise<MarkupValidationResult> =>
    service.validate({ html, source, framework });

  it('should report no issues for valid markup, accepting attributes inferred from fields', async () => {
    const result = await validate('<forge-badge theme="info" strong>2</forge-badge>');

    expect(result.issues).toEqual([]);
    expect(result.elementCount).toBe(1);
  });

  it('should skip Angular form and router directive bindings on Forge elements', async () => {
    const result = await validate(
      [
        '<forge-badge [formField]="form.priority"></forge-badge>',
        '<forge-badge formControlName="priority" [(ngModel)]="priority" (ngModelChange)="save()"></forge-badge>',
        '<forge-list-item routerLink="/users" [routerLinkActiveOptions]="{ exact: true }"></forge-list-item>'
      ].join(''),
      'angular'
    );

    expect(result.issues).toEqual([]);
  });

  it('should still flag a directive binding outside an Angular template', async () => {
    const result = await validate('<forge-badge formField="priority"></forge-badge>');

    expect(result.issues).toHaveLength(1);
  });

  it('should warn, not fail, on an unknown Angular input that may belong to another directive', async () => {
    const result = await validate('<forge-badge [appTooltip]="help"></forge-badge>', 'angular');

    expect(result.issues).toEqual([expect.objectContaining({ kind: 'property', severity: 'warning', name: 'appTooltip' })]);
  });

  it('should keep an Angular binding that looks like a typo as an error', async () => {
    const result = await validate('<forge-badge [stong]="true"></forge-badge>', 'angular');

    expect(result.issues).toEqual([expect.objectContaining({ severity: 'error', name: 'stong', suggestions: ['strong'] })]);
  });

  it('should treat slot="default" as a real slot name that does not exist', async () => {
    const result = await validate('<forge-list><forge-list-item slot="default"></forge-list-item></forge-list>');

    expect(result.issues.filter(i => i.kind === 'slot')).toHaveLength(1);
  });

  it('should reject list-item guesses that do not exist while accepting the real names', async () => {
    const result = await validate(
      '<forge-list><forge-list-item static noninteractive><span slot="leading"></span><span slot="start"></span><span slot="end"></span></forge-list-item></forge-list>'
    );

    expect(result.issues.map(i => `${i.kind}:${i.name}`).sort()).toEqual(['attribute:static', 'slot:leading']);
  });

  it('should report unknown tags with a suggestion and line and column', async () => {
    const result = await validate('<div>\n  <forge-buton variant="raised"></forge-buton>\n</div>');
    const [issue] = result.issues;

    expect(issue).toMatchObject({ kind: 'tag', name: 'forge-buton', line: 2, col: 3 });
    expect(issue.suggestions).toContain('forge-button');
  });

  it('should report every problem in one pass', async () => {
    const result = await validate('<forge-badge colour="red"></forge-badge><forge-nope></forge-nope><forge-button vairant="x"></forge-button>');

    expect(result.issues.map(i => i.name).sort()).toEqual(['colour', 'forge-nope', 'vairant']);
  });

  it('should flag slots that the parent component does not define', async () => {
    const result = await validate('<forge-list-item><forge-icon slot="leading" name="star"></forge-icon></forge-list-item>');

    expect(result.issues).toHaveLength(1);
    expect(result.issues[0]).toMatchObject({ kind: 'slot', name: 'leading' });
    expect(result.issues[0].suggestions).toEqual(expect.arrayContaining(['start']));
  });

  it('should check slot names on plain elements placed inside a Forge component', async () => {
    const result = await validate('<forge-list-item><span slot="leading"></span><div slot="end"></div></forge-list-item>');

    expect(result.issues).toHaveLength(1);
    expect(result.issues[0]).toMatchObject({ kind: 'slot', name: 'leading', tag: 'forge-list-item' });
  });

  it('should warn about deprecated attributes without failing them', async () => {
    const result = await validate('<forge-badge legacy></forge-badge>');

    expect(result.issues).toHaveLength(1);
    expect(result.issues[0]).toMatchObject({ kind: 'deprecated', severity: 'warning' });
  });

  it('should flag component CSS custom properties that are not defined', async () => {
    const result = await validate('<forge-button style="--forge-button-background: red; --forge-button-colour: blue"></forge-button>');
    const cssIssues = result.issues.filter(i => i.kind === 'cssProperty');

    expect(cssIssues).toHaveLength(1);
    expect(cssIssues[0]).toMatchObject({ rule: 'unknown-css-property', name: '--forge-button-colour' });
  });

  it('should verify static icon names and skip bound ones', async () => {
    const result = await service.validate({
      html: '<forge-icon name="restaraunt"></forge-icon><forge-icon name="{{ icon }}"></forge-icon><forge-icon [name]="icon"></forge-icon>',
      source,
      verifyIcons: async names => ({ found: [], missing: names.map(name => ({ name, suggestions: ['restaurant'] })) })
    });

    expect(result.issues).toHaveLength(1);
    expect(result.issues[0]).toMatchObject({ kind: 'icon', name: 'restaraunt', suggestions: ['restaurant'] });
  });

  it('should read Angular bindings, treating (event) and [property] syntax correctly', async () => {
    const result = await validate(
      '<forge-badge [theme]="t" [strong]="s" (click)="go()" [class.big]="b" *ngIf="show" #ref></forge-badge><forge-badge [thme]="t" (boom)="x()"></forge-badge>',
      'angular'
    );

    expect(result.issues.map(i => `${i.kind}:${i.name}`).sort()).toEqual(['event:boom', 'property:thme']);
  });

  it('should read React and Vue syntax', async () => {
    const react = await validate('<forge-button className="a" onClick={go} variant={v} fullWidth />', 'react');
    const vue = await validate('<forge-button :variant="v" @click="go" v-if="x" :bogus="1" />', 'vue');

    expect(react.issues.map(i => i.name)).toEqual(['fullWidth']);
    expect(vue.issues.map(i => i.name)).toEqual(['bogus']);
  });

  it('should ignore standard, aria and data attributes and anything inside comments or scripts', async () => {
    const result = await validate(
      '<!-- <forge-fake> --><script>const a = "<forge-fake>";</script><forge-badge id="a" class="b" aria-label="c" data-x="1" role="status" slot="end"></forge-badge>'
    );

    expect(result.issues).toEqual([]);
    expect(result.elementCount).toBe(1);
  });
});
