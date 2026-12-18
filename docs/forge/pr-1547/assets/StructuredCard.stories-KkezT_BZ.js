import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{L as r,O as i}from"./iframe-BBKgdhCX.js";import{n as a,t as o}from"./decorators-BdBrPUHT.js";import{C as s,S as c,t as l,x as u}from"./dist-BowM7DYC.js";import{a as d,p as f,r as p}from"./async-directive-9qR60t2M.js";import{a as m,n as h,o as g,s as _,t as v}from"./base-lit-element-Ch-hri-A.js";import{t as y}from"./class-map-DEew1OiS.js";import{t as b}from"./class-map-8zp5OV2u.js";import{s as x,x as S}from"./utils-B2Tk8obI.js";import{p as C}from"./constants-BmKBQmDZ.js";import{t as w}from"./decorate-2OK4V6AF.js";import{n as T,r as E,t as D}from"./card-elC_1g-0.js";import{n as O,r as k,t as A}from"./content-scaffold-CW_kZ52I.js";var j;function M(){return(M=e((()=>{j=`:host{--_structured-card-body-height:var(--forge-structured-card-body-height,auto);display:block}:host(:state(body-spacing-none)) forge-content-scaffold{--forge-content-scaffold-body-padding-inline:0;--forge-content-scaffold-footer-full-padding:var(--forge-spacing-small,12px) var(--forge-spacing-medium,16px);--forge-content-scaffold-body-padding-block:0}:host(:state(body-spacing-none)) .footer-container{padding-block-end:0}.header-container{grid-template-columns:auto 1fr auto;grid-template-areas:"start.actions";align-items:center;min-height:48px;display:grid}forge-content-scaffold{--forge-content-scaffold-body-height:var(--_structured-card-body-height)}.container{--forge-card-padding:0;--forge-card-gap:0;height:100%}.title-container{grid-area:start;align-items:center;gap:0;display:flex}.title-with-margin{margin-inline-start:var(--forge-spacing-medium,16px)}::slotted([slot=title]){-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-heading3-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-heading3-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading3-font-size-scale,1.125)));font-weight:var(--forge-typography-heading3-font-weight,500);line-height:var(--forge-typography-heading3-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading3-line-height-scale,1.375)));letter-spacing:var(--forge-typography-heading3-letter-spacing,.00833333em);text-transform:var(--forge-typography-heading3-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-heading3-text-decoration,inherit);text-decoration:var(--forge-typography-heading3-text-decoration,inherit)}.actions-container{grid-area:actions;align-items:center;gap:0;display:flex}::slotted([slot=header-actions]){margin-inline-end:var(--forge-spacing-medium,16px)}::slotted([slot=body]){height:var(--_structured-card-body-height)}.footer-container{justify-content:space-between;align-items:center;column-gap:var(--forge-spacing-medium,16px);flex-wrap:wrap;display:flex}.footer-start-container{flex:1;flex-basis:content;justify-content:flex-end}.footer-actions{align-items:center;gap:var(--forge-spacing-medium,16px);display:flex}`})))()}var N,P;function F(){return(F=e((()=>{i(),p(),b(),l(),h(),_(),x(),D(),A(),E(),k(),M(),N=`forge-structured-card`,P=class extends v{static{this[s]=N}static{this[c]=[T,O]}static{this.styles=r(j)}#e;#t;#n;constructor(){super(),this.headingLevel=2,this.bodySpacing=`default`,this.#t=m(),this.#n=m(),this.#e=this.attachInternals()}willUpdate(e){e.has(`bodySpacing`)&&S(this.#e,`body-spacing-none`,this.bodySpacing===`none`)}render(){return t`
      <forge-card class="container">
        <forge-content-scaffold>
          <div slot=${this.#t.hidden?n:`header`} class="header-container" ${g(this.#t)}>
            <div class="title-container">
              <slot name="before-title" @slotchange=${this.#r}></slot>
              <div
                role="heading"
                aria-level=${this.headingLevel}
                id="title"
                class=${y({"title-with-margin":this._beforeTitleNodes.length===0})}>
                <slot name="title"></slot>
              </div>
            </div>
            <div class="actions-container" ${g()}>
              <slot name="header-actions"></slot>
              <slot name="after-header-actions"></slot>
            </div>
          </div>
          <slot name="body" slot="body"></slot>
          <div class="footer-container" slot=${this.#n.hidden?n:`footer`} ${g(this.#n)}>
            <div class="footer-start-container">
              <slot name="footer-start"></slot>
            </div>
            <div class="footer-actions" ${g()}>
              <slot name="footer-secondary-action"></slot>
              <slot name="footer-primary-action"></slot>
            </div>
          </div>
        </forge-content-scaffold>
      </forge-card>
    `}#r(){this.requestUpdate()}},w([f({attribute:`heading-level`,type:Number})],P.prototype,`headingLevel`,void 0),w([f({attribute:`body-spacing`})],P.prototype,`bodySpacing`,void 0),w([d({slot:`before-title`,flatten:!0})],P.prototype,`_beforeTitleNodes`,void 0),u(N,P)})))()}function I(){return(I=e((()=>{C()})))()}function L(){return(L=e((()=>{l(),F(),I()})))()}var R,z,B;function V(){return(V=e((()=>{i(),o(),L(),R={title:`Components/Structured Card`,component:`forge-structured-card`,render:()=>t`
    <forge-structured-card id="storybook-demo">
      <span slot="before-title" class="forge-typography--label1">before-title</span>
      <span slot="title" class="forge-typography--label1">title</span>
      <span slot="header-actions" class="forge-typography--label1">header-actions</span>
      <span slot="after-header-actions" class="forge-typography--label1">after-header-actions</span>
      <span slot="body" class="forge-typography--label1" style="height: 300px;">body</span>
      <span slot="footer-start" class="forge-typography--label1">footer-start</span>
      <span slot="footer-secondary-action" class="forge-typography--label1">footer-secondary-action</span>
      <span slot="footer-primary-action" class="forge-typography--label1">footer-primary-action</span>
    </forge-structured-card>
  `},z={decorators:[a(`
      forge-structured-card[id='storybook-demo'] [slot] {
        display: block;
        height: 100%;
        padding: var(--forge-spacing-xxsmall);
        border: 2px dashed;
        border-radius: 4px;
      }

      forge-structured-card[id='storybook-demo'] [slot='header-actions'],
      forge-structured-card[id='storybook-demo'] [slot='after-header-actions'],
      forge-structured-card[id='storybook-demo'] [slot='before-title'],
      forge-structured-card[id='storybook-demo'] [slot='title'] {
        background: var(--forge-theme-primary-container-low);
        border-color: var(--forge-theme-primary);
      }

      forge-structured-card[id='storybook-demo'] [slot='body'] {
        display: grid;
        place-content: center;
        background: var(--forge-theme-success-container-low);
        border-color: var(--forge-theme-success);
      }

      forge-structured-card[id='storybook-demo'] [slot='footer-start'],
      forge-structured-card[id='storybook-demo'] [slot='footer-secondary-action'],
      forge-structured-card[id='storybook-demo'] [slot='footer-primary-action'] {
        background: var(--forge-theme-tertiary-container-low);
        border-color: var(--forge-theme-tertiary);
      }
    `)]},B=[`Demo`],z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{
  decorators: [
    storyStyles(\`
      forge-structured-card[id='storybook-demo'] [slot] {
        display: block;
        height: 100%;
        padding: var(--forge-spacing-xxsmall);
        border: 2px dashed;
        border-radius: 4px;
      }

      forge-structured-card[id='storybook-demo'] [slot='header-actions'],
      forge-structured-card[id='storybook-demo'] [slot='after-header-actions'],
      forge-structured-card[id='storybook-demo'] [slot='before-title'],
      forge-structured-card[id='storybook-demo'] [slot='title'] {
        background: var(--forge-theme-primary-container-low);
        border-color: var(--forge-theme-primary);
      }

      forge-structured-card[id='storybook-demo'] [slot='body'] {
        display: grid;
        place-content: center;
        background: var(--forge-theme-success-container-low);
        border-color: var(--forge-theme-success);
      }

      forge-structured-card[id='storybook-demo'] [slot='footer-start'],
      forge-structured-card[id='storybook-demo'] [slot='footer-secondary-action'],
      forge-structured-card[id='storybook-demo'] [slot='footer-primary-action'] {
        background: var(--forge-theme-tertiary-container-low);
        border-color: var(--forge-theme-tertiary);
      }
    \`)
  ]
}`,...z.parameters?.docs?.source}}}})))()}V();export{z as Demo,B as __namedExportsOrder,R as default};