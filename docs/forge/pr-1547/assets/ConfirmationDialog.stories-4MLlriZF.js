import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./runtime-N9L0juVZ.js";import{a as r}from"./lit-html-SpIZ5SkX.js";import{L as i,O as a}from"./iframe-BICCRZI0.js";import{C as ee,S as o,t as s,x as c}from"./dist-BowM7DYC.js";import{a as l,c as u,p as d,r as f}from"./async-directive-D_MF6_nS.js";import{i as p,n as m,s as h,t as g}from"./base-lit-element-DVsfzgcM.js";import{i as _,n as v,t as y}from"./icon-hVtPt5Be.js";import{O as b,t as x}from"./tyler-icons-DG82bFJD.js";import{p as S}from"./constants-BmKBQmDZ.js";import{t as C}from"./decorate-2OK4V6AF.js";import{t as te}from"./icon-StEt4x6m.js";import{n as ne,t as re}from"./icon-button-C0frf-WA.js";import{t as w}from"./icon-button-ClMKqGwU.js";import{n as T,t as E}from"./button-CNYyYTr8.js";import{t as D}from"./button-fEc8gFbt.js";import{r as O,t as k}from"./style-map-C_WKUe4Y.js";import{n as A}from"./when-Daf2bbVy.js";import{n as j,r as M,t as N}from"./dialog-Cl5fwwQ4.js";import{i as P,n as F,t as I}from"./ref-44jjh3E7.js";import{n as L,r as R,t as z}from"./circular-progress-DQa3A6CZ.js";var B;function V(){return(V=e((()=>{B=`:host{display:contents}.outer-container{box-sizing:border-box;padding:var(--forge-spacing-medium,16px);justify-content:center;gap:var(--forge-spacing-medium,16px);flex-direction:column;max-width:480px;display:flex}.title-container{align-items:start;gap:var(--forge-spacing-medium,16px);grid-template-columns:1fr auto;display:grid}.close-button-container{height:24px;margin-block-start:-10px;margin-inline-end:-10px}.title{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-heading4-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-heading4-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading4-font-size-scale,1.25)));font-weight:var(--forge-typography-heading4-font-weight,500);line-height:var(--forge-typography-heading4-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading4-line-height-scale,1.5)));letter-spacing:var(--forge-typography-heading4-letter-spacing,.005em);text-transform:var(--forge-typography-heading4-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-heading4-text-decoration,inherit);text-decoration:var(--forge-typography-heading4-text-decoration,inherit);text-wrap:balance;word-break:break-all}h1{margin:0}.message-container{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-body2-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-body2-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-body-font-size-scale,1)));font-weight:var(--forge-typography-body2-font-weight,400);line-height:var(--forge-typography-body2-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-body-line-height-scale,1.375)));letter-spacing:var(--forge-typography-body2-letter-spacing,.015625em);text-transform:var(--forge-typography-body2-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-body2-text-decoration,inherit);text-decoration:var(--forge-typography-body2-text-decoration,inherit);color:inherit}.actions-container{gap:var(--forge-spacing-medium,16px);flex-flow:wrap;justify-content:end;align-items:center;display:flex}`})))()}var H,U;function W(){return(W=e((()=>{a(),f(),k(),s(),x(),m(),h(),D(),z(),N(),w(),te(),T(),R(),M(),ne(),v(),V(),H=`forge-confirmation-dialog`,U=class extends g{constructor(...e){super(...e),this.open=!1,this.isBusy=!1,this.busyLabel=`Loading`,this.#n=r`<slot name="title" id="confirmation-dialog-title" class="title"></slot>`,this.#i=r`<slot name="secondary-button-text" id="secondary-button-slot"></slot>`}static{this[ee]=H}static{this[o]=[E,L,j,re,y]}static{_.define([b])}static{this.styles=i(B)}#e;get#t(){let e=this._slottedTitleNodes.length>0;return A(e,()=>r`<h1>${this.#n}</h1>`,()=>r`${this.#n}`)}#n;get#r(){return r`
      <forge-icon-button autofocus aria-label="Close confirmation dialog" @click=${()=>this.#l(!1)}>
        <forge-icon name="close"></forge-icon>
      </forge-icon-button>
    `}#i;get#a(){return this.isBusy?this.#o:r`<slot name="primary-button-text" id="primary-button-slot">Confirm</slot>`}get#o(){return r`<forge-circular-progress slot="end" aria-label=${this.busyLabel}></forge-circular-progress>`}get#s(){let e=this._slottedSecondaryButtonTextNodes.length>0;return A(e,()=>r`
        <forge-button variant="outlined" ?disabled=${this.isBusy} id="secondary-button" @click=${()=>this.#l(!1)}>
          ${this.#i}
        </forge-button>
      `,()=>r`${this.#i}`)}get#c(){return r`
      <forge-button
        ?disabled=${this.isBusy}
        variant="raised"
        id="primary-button"
        style=${O({minWidth:this.#e})}
        @click=${()=>this.#l(!0)}>
        ${this.#a}
      </forge-button>
    `}willUpdate(e){e.has(`isBusy`)&&(this.#e=this.isBusy&&this._primaryButtonRef?`${this._primaryButtonRef.clientWidth}px`:void 0)}render(){let e=this._slottedTitleNodes.length>0;return r`
      <forge-dialog
        @slotchange=${this.#d}
        @forge-dialog-before-close=${this.#u}
        @forge-dialog-close=${()=>this.isBusy=!1}
        fullscreen-threshold="0"
        ?open=${this.open}
        .label=${this.label||p(this._slottedTitleNodes)||``}
        .description=${this.description||p(this._slottedMessageNodes)||``}>
        <div class="outer-container">
          <div class="title-container" style=${O({display:e?`grid`:`none`})}>
            ${this.#t}
            <div class="close-button-container">${this.#r}</div>
          </div>
          <div class="message-container">
            <slot name="message" id="confirmation-message"></slot>
          </div>
          <div class="actions-container">${this.#s} ${this.#c}</div>
        </div>
      </forge-dialog>
    `}#l(e,t=`action`,n){let r=new CustomEvent(`forge-confirmation-dialog-action`,{bubbles:!0,composed:!0,cancelable:!0,detail:{value:e,reason:t}});this.dispatchEvent(r),r.defaultPrevented&&n?n?.preventDefault():r.defaultPrevented||(this.open=!1,this.isBusy=!1)}#u(e){e.detail.reason===`backdrop`?e.preventDefault():this.#l(!1,`light-dismiss`,e)}#d(e){let t=e.target.name;[`title`,`secondary-button-text`,`primary-button-text`].includes(t)&&this.requestUpdate()}},C([d({type:Boolean})],U.prototype,`open`,void 0),C([d()],U.prototype,`label`,void 0),C([d()],U.prototype,`description`,void 0),C([d({type:Boolean,attribute:`is-busy`})],U.prototype,`isBusy`,void 0),C([d({type:String,attribute:`busy-label`})],U.prototype,`busyLabel`,void 0),C([l({slot:`title`,flatten:!0})],U.prototype,`_slottedTitleNodes`,void 0),C([l({slot:`message`,flatten:!0})],U.prototype,`_slottedMessageNodes`,void 0),C([l({slot:`secondary-button-text`,flatten:!0})],U.prototype,`_slottedSecondaryButtonTextNodes`,void 0),C([u(`#primary-button`)],U.prototype,`_primaryButtonRef`,void 0),c(H,U)})))()}function G(){return(G=e((()=>{S()})))()}function K(){return(K=e((()=>{s(),W(),G()})))()}var q,J,Y,X,Z,Q;function $(){return($=e((()=>{n(),a(),I(),K(),t(),{action:q}=__STORYBOOK_MODULE_ACTIONS__,J=`forge-confirmation-dialog`,Y=q(`forge-confirmation-dialog-action`),X={title:`Components/Confirmation Dialog`,render:e=>{let t=F();function n(){let e=t.value;e.open=!e.open}function i(t){Y(t),e.preventDefault&&t.preventDefault()}return r`
      <forge-button variant="raised" @click=${n}>Show Confirmation Dialog</forge-button>
      <forge-confirmation-dialog ${P(t)} @forge-confirmation-dialog-action=${i} .isBusy=${e.isBusy}>
        ${e.title.length?r`<span slot="title">${e.title}</span>`:``}
        ${e.message.length?r`<span slot="message">${e.message}</span>`:``}
        ${e.secondaryButtonText.length?r`<span slot="secondary-button-text">${e.secondaryButtonText}</span>`:``}
        ${e.primaryButtonText.length?r`<span slot="primary-button-text">${e.primaryButtonText}</span>`:``}
      </forge-confirmation-dialog>
    `},component:J,argTypes:{isBusy:{control:`boolean`},title:{control:`text`},message:{control:`text`},secondaryButtonText:{control:`text`},primaryButtonText:{control:`text`},preventDefault:{control:`boolean`}},args:{isBusy:!1,title:`Delete selected images?`,message:`Images will be permanently removed from your account and all synced devices.`,secondaryButtonText:`No`,primaryButtonText:`Yes`,preventDefault:!1}},Z={},Q=[`Demo`],Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{}`,...Z.parameters?.docs?.source}}}})))()}$();export{Z as Demo,Q as __namedExportsOrder,X as default};