import{n as e,r as t}from"./rolldown-runtime-sJBDdmOt.js";import{a as n}from"./lit-html-SpIZ5SkX.js";import{D as r,v as i}from"./iframe-DcieFa4R.js";import{M as a,N as o,j as s,t as c}from"./dist-CFa9tBi6.js";import{a as l,p as u,r as d}from"./async-directive-BkJYB9O7.js";import{t as f}from"./class-map-DEew1OiS.js";import{t as p}from"./class-map-8zp5OV2u.js";import{_ as m,m as h}from"./utils-CGTo0rly.js";import{n as g,t as _}from"./decorators-CqB-AT9n.js";import{i as v,n as y,s as b,t as x}from"./base-lit-element-Dsj9K3nn.js";import{p as S}from"./constants-DvoRZrQD.js";import{t as C}from"./decorate-2OK4V6AF.js";import{n as w,r as T,t as ee}from"./linear-progress-DnZqQ2qz.js";import{n as te,t as E}from"./button-DpZlrTyB.js";import{t as D}from"./button-CaQDs6Fw.js";import{n as O,r as k,t as A}from"./dialog-CanlOhRL.js";import{i as j,n as M,t as N}from"./ref-eP75NNyl.js";import{n as P,r as F,t as I}from"./circular-progress-DBd-GQSS.js";import{n as L}from"./when-Daf2bbVy.js";var R;function z(){return(z=e((()=>{R=`:host{border-radius:inherit;display:contents}.surface{padding:var(--forge-spacing-large,24px);gap:var(--forge-spacing-large,24px);display:grid}.layout-container{align-items:center;gap:var(--forge-spacing-large,24px);display:flex}.layout-container .content{align-items:center;gap:var(--forge-spacing-medium,16px);width:100%;display:flex}.message{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-body2-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-body2-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-body-font-size-scale,1)));font-weight:var(--forge-typography-body2-font-weight,400);line-height:var(--forge-typography-body2-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-body-line-height-scale,1.375)));letter-spacing:var(--forge-typography-body2-letter-spacing,.015625em);text-transform:var(--forge-typography-body2-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-body2-text-decoration,inherit);text-decoration:var(--forge-typography-body2-text-decoration,inherit);color:var(--forge-theme-text-medium,#0009);flex:auto;margin-block:0}.title{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-heading4-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-heading4-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading4-font-size-scale,1.25)));font-weight:var(--forge-typography-heading4-font-weight,500);line-height:var(--forge-typography-heading4-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading4-line-height-scale,1.5)));letter-spacing:var(--forge-typography-heading4-letter-spacing,.005em);text-transform:var(--forge-typography-heading4-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-heading4-text-decoration,inherit);text-decoration:var(--forge-typography-heading4-text-decoration,inherit);margin:0}.progress-container{min-width:244px}forge-dialog.inline{border-radius:inherit}forge-dialog.inline::part(root){position:absolute;overflow:clip}forge-dialog.inline::part(root),forge-dialog.inline::part(backdrop){border-radius:inherit}.transparent{--forge-dialog-background:transparent;--forge-dialog-elevation:none}`})))()}var B,V;function H(){return(H=e((()=>{i(),d(),p(),c(),y(),b(),D(),I(),A(),ee(),te(),F(),k(),T(),z(),B=`forge-busy-indicator`,V=class extends x{constructor(...e){super(...e),this.open=!1,this.mode=`fullscreen`,this.headingLevel=1,this.cancelable=!1,this.variant=`spinner`,this.determinate=!1,this.progress=0,this.buffer=0,this.transparent=!1,this.#e=null}static{this[o]=B}static{this[a]=[E,P,O,w]}static{this.styles=r(R)}#e;get#t(){let e=!!this.titleText?.trim()||this._slottedTitleNodes.length>0;return L(e,()=>n`<div role="heading" aria-level=${this.headingLevel} id="title" class="title"><slot name="title">${this.titleText}</slot></div>`,()=>n`<slot name="title"></slot>`)}get#n(){let e=!!this.message?.trim()||this._slottedMessageNodes.length>0;return L(e,()=>n`<p id="message" class="message"><slot name="message">${this.message}</slot></p>`,()=>n`<slot name="message"></slot>`)}get#r(){return L(this.variant===`spinner`,()=>n`<div>
          <forge-circular-progress class="spinner" aria-hidden="true" ?determinate="${this.determinate}" .progress=${this.progress}></forge-circular-progress>
        </div>`)}get#i(){let e=this.variant===`message-only`||this.message||this.cancelable;return L(e,()=>n`<div class="content">${this.#n} ${this.#a}</div>`)}get#a(){return L(this.cancelable,()=>n`<forge-button class="cancel-button" variant="outlined" @click=${this.#s}>
          <slot name="cancel-text">Cancel</slot>
        </forge-button>`)}get#o(){return L(this.variant===`progress`,()=>n`<div class="progress-container">
          <forge-linear-progress
            aria-hidden="true"
            .determinate="${this.determinate}"
            .buffer=${this.buffer}
            .progress=${this.progress}></forge-linear-progress>
        </div>`)}disconnectedCallback(){this.#e&&this.#u(),super.disconnectedCallback()}willUpdate(e){e.has(`open`)&&this.#c()}render(){return n`
      <forge-dialog
        class=${f({inline:this.mode===`inline`,transparent:this.transparent})}
        persistent
        fullscreen-threshold="0"
        .open=${this.open}
        .mode=${this.mode===`inline`?`inline-modal`:`modal`}
        .label=${this.label||this.titleText||v(this._slottedTitleNodes)||``}
        .description=${this.description||this.message||v(this._slottedMessageNodes)||``}>
        <div class="surface" @slotchange=${this.#d}>
          ${this.#t}
          ${L(this.variant===`spinner`||this.variant===`message-only`||this.message||this.cancelable,()=>n`<div class="layout-container">${this.#r} ${this.#i}</div>`)}
          ${this.#o}
        </div>
      </forge-dialog>
    `}#s(){let e=new CustomEvent(`forge-busy-indicator-cancel`,{bubbles:!0,cancelable:!0});this.dispatchEvent(e),e.defaultPrevented||(this.open=!1)}#c(){this.open&&this.mode===`fullscreen`?this.#l():this.#e&&this.#u()}#l(){this.#e=document.activeElement}#u(){this.#e?.focus({preventScroll:!0}),this.#e=null}#d(e){let t=e.target.name;[`title`,`message`].includes(t)&&this.requestUpdate()}},C([u({type:Boolean})],V.prototype,`open`,void 0),C([u({type:String})],V.prototype,`mode`,void 0),C([u({attribute:`title-text`})],V.prototype,`titleText`,void 0),C([u({attribute:`heading-level`,type:Number})],V.prototype,`headingLevel`,void 0),C([u()],V.prototype,`message`,void 0),C([u()],V.prototype,`label`,void 0),C([u()],V.prototype,`description`,void 0),C([u({type:Boolean})],V.prototype,`cancelable`,void 0),C([u()],V.prototype,`variant`,void 0),C([u({type:Boolean})],V.prototype,`determinate`,void 0),C([u({type:Number})],V.prototype,`progress`,void 0),C([u({type:Number})],V.prototype,`buffer`,void 0),C([u({type:Boolean})],V.prototype,`transparent`,void 0),C([l({slot:`title`,flatten:!0})],V.prototype,`_slottedTitleNodes`,void 0),C([l({slot:`message`,flatten:!0})],V.prototype,`_slottedMessageNodes`,void 0),s(B,V)})))()}function U(){return(U=e((()=>{S()})))()}function W(){return(W=e((()=>{c(),H(),U()})))()}var G=t({Demo:()=>X,Inline:()=>Z,__namedExportsOrder:()=>Q,default:()=>Y}),K,q,J,Y,X,Z,Q;function $(){return($=e((()=>{i(),N(),_(),h(),W(),{action:K}=__STORYBOOK_MODULE_ACTIONS__,q=`forge-busy-indicator`,J=K(`forge-busy-indicator-cancel`),Y={title:`Components/Busy Indicator`,component:q,render:e=>{let t=M();function r(){let e=t.value;e.open=!0,setTimeout(()=>e.open=!1,3e3)}return n`
      <forge-button variant="raised" @click=${r}>Show Busy Indicator</forge-button>
      <forge-busy-indicator
        ${j(t)}
        @forge-busy-indicator-cancel=${J}
        .mode=${e.mode}
        .titleText="${e.titleText}"
        .message=${e.message}
        .cancelable=${e.cancelable}
        .variant=${e.variant}
        .determinate=${e.determinate}
        .progress=${e.progress}
        .buffer=${e.buffer}
        .transparent=${e.transparent}></forge-busy-indicator>
    `},argTypes:{mode:{control:`select`,options:[`modal`,`inline`]},variant:{control:`select`,options:[`spinner`,`progress`,`message-only`]}},args:{mode:`modal`,titleText:``,message:`Please wait while we load your data...`,cancelable:!1,variant:`spinner`,progress:.5,buffer:1,determinate:!1,transparent:!1}},X={},Z={...m,decorators:[g(`
    .parent {
      position: relative;
      height: 300px;
      border: 1px solid var(--forge-theme-outline);
      border-radius: var(--forge-shape-large);
    }
  `)],render:()=>n`
    <div class="parent">
      <forge-busy-indicator open mode="inline" title-text="Loading" message="Please wait while we load your data..."></forge-busy-indicator>
    </div>
  `},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  ...standaloneStoryParams,
  decorators: [storyStyles(\`
    .parent {
      position: relative;
      height: 300px;
      border: 1px solid var(--forge-theme-outline);
      border-radius: var(--forge-shape-large);
    }
  \`)],
  render: () => html\`
    <div class="parent">
      <forge-busy-indicator open mode="inline" title-text="Loading" message="Please wait while we load your data..."></forge-busy-indicator>
    </div>
  \`
}`,...Z.parameters?.docs?.source}}},Q=[`Demo`,`Inline`]})))()}export{$ as i,X as n,Z as r,G as t};