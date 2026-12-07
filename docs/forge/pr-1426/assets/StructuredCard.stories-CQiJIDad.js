import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{D as r,v as i}from"./iframe-D248Av3Q.js";import{M as a,N as o,j as s,t as c}from"./dist-CFa9tBi6.js";import{a as l,p as u,r as d}from"./async-directive-CDibq2SV.js";import{t as f}from"./class-map-DEew1OiS.js";import{t as p}from"./class-map-8zp5OV2u.js";import{n as m,t as h}from"./decorators-C6QnIPxM.js";import{a as g,n as _,o as v,s as y,t as b}from"./base-lit-element--UZsWXSF.js";import{s as x,x as S}from"./utils-B2Tk8obI.js";import{p as C}from"./constants-DvoRZrQD.js";import{t as w}from"./decorate-2OK4V6AF.js";import{n as T,r as E,t as D}from"./card-XGI9IMTH.js";import{n as O,r as k,t as A}from"./content-scaffold-NNK5-wPM.js";var j;function M(){return(M=e((()=>{j=`:host{--_structured-card-body-height:var(--forge-structured-card-body-height,auto);display:block}:host(:state(body-spacing-none)) forge-content-scaffold{--forge-content-scaffold-body-padding-inline:0;--forge-content-scaffold-footer-full-padding:var(--forge-spacing-small,12px) var(--forge-spacing-medium,16px);--forge-content-scaffold-body-padding-block:0}:host(:state(body-spacing-none)) .footer-container{padding-block-end:0}.header-container{grid-template-columns:auto 1fr auto;grid-template-areas:"start.actions";align-items:center;min-height:48px;display:grid}forge-content-scaffold{--forge-content-scaffold-body-height:var(--_structured-card-body-height)}.container{--forge-card-padding:0;--forge-card-gap:0;height:100%}.title-container{grid-area:start;align-items:center;gap:0;display:flex}.title-with-margin{margin-inline-start:var(--forge-spacing-medium,16px)}::slotted([slot=title]){-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-heading3-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-heading3-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading3-font-size-scale,1.125)));font-weight:var(--forge-typography-heading3-font-weight,500);line-height:var(--forge-typography-heading3-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading3-line-height-scale,1.375)));letter-spacing:var(--forge-typography-heading3-letter-spacing,.00833333em);text-transform:var(--forge-typography-heading3-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-heading3-text-decoration,inherit);text-decoration:var(--forge-typography-heading3-text-decoration,inherit)}.actions-container{grid-area:actions;align-items:center;gap:0;display:flex}::slotted([slot=header-actions]){margin-inline-end:var(--forge-spacing-medium,16px)}::slotted([slot=body]){height:var(--_structured-card-body-height)}.footer-container{justify-content:space-between;align-items:center;column-gap:var(--forge-spacing-medium,16px);flex-wrap:wrap;display:flex}.footer-start-container{flex:1;flex-basis:content;justify-content:flex-end}.footer-actions{align-items:center;gap:var(--forge-spacing-medium,16px);display:flex}`})))()}var N,P;function F(){return(F=e((()=>{i(),d(),p(),c(),_(),y(),x(),D(),A(),E(),k(),M(),N=`forge-structured-card`,P=class extends b{static{this[o]=N}static{this[a]=[T,O]}static{this.styles=r(j)}#e;#t;#n;constructor(){super(),this.headingLevel=2,this.bodySpacing=`default`,this.#t=g(),this.#n=g(),this.#e=this.attachInternals()}willUpdate(e){e.has(`bodySpacing`)&&S(this.#e,`body-spacing-none`,this.bodySpacing===`none`)}render(){return t`
      <forge-card class="container">
        <forge-content-scaffold>
          <div slot=${this.#t.hidden?n:`header`} class="header-container" ${v(this.#t)}>
            <div class="title-container">
              <slot name="before-title" @slotchange=${this.#r}></slot>
              <div
                role="heading"
                aria-level=${this.headingLevel}
                id="title"
                class=${f({"title-with-margin":this._beforeTitleNodes.length===0})}>
                <slot name="title"></slot>
              </div>
            </div>
            <div class="actions-container" ${v()}>
              <slot name="header-actions"></slot>
              <slot name="after-header-actions"></slot>
            </div>
          </div>
          <slot name="body" slot="body"></slot>
          <div class="footer-container" slot=${this.#n.hidden?n:`footer`} ${v(this.#n)}>
            <div class="footer-start-container">
              <slot name="footer-start"></slot>
            </div>
            <div class="footer-actions" ${v()}>
              <slot name="footer-secondary-action"></slot>
              <slot name="footer-primary-action"></slot>
            </div>
          </div>
        </forge-content-scaffold>
      </forge-card>
    `}#r(){this.requestUpdate()}},w([u({attribute:`heading-level`,type:Number})],P.prototype,`headingLevel`,void 0),w([u({attribute:`body-spacing`})],P.prototype,`bodySpacing`,void 0),w([l({slot:`before-title`,flatten:!0})],P.prototype,`_beforeTitleNodes`,void 0),s(N,P)})))()}function I(){return(I=e((()=>{C()})))()}function L(){return(L=e((()=>{c(),F(),I()})))()}var R,z,B;function V(){return(V=e((()=>{i(),h(),L(),R={title:`Components/Structured Card`,component:`forge-structured-card`,render:()=>t`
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
  `},z={decorators:[m(`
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
    `)]},z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{
  decorators: [storyStyles(\`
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
    \`)]
}`,...z.parameters?.docs?.source}}},B=[`Demo`]})))()}V();export{z as Demo,B as __namedExportsOrder,R as default};