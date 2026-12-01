import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t}from"./lit-html-SpIZ5SkX.js";import{T as n,g as r}from"./iframe-CcfR2DR3.js";import{C as i,S as a,t as o,x as s}from"./dist-CPhmYI86.js";import{p as c,r as l,s as u}from"./async-directive-BfACltLn.js";import{n as d,t as f}from"./base-lit-element-BlOY4iAj.js";import{s as p,x as m}from"./utils-B2Tk8obI.js";import{i as h,n as g,t as _}from"./icon-B_8UcGn7.js";import{St as v,jt as y,t as b}from"./tyler-icons-CVLe9PRD.js";import{p as x}from"./constants-jVWZdget.js";import{t as S}from"./decorate-2OK4V6AF.js";import{t as C}from"./icon-B7sjK8JC.js";import{n as w,t as T}from"./icon-button-j3IqgE-1.js";import{t as E}from"./icon-button-B6kOTrbS.js";import{a as D,i as O,t as k}from"./text-field-CsfwruZS.js";var A;function j(){return(j=e((()=>{A=`:host{display:inline-block}.container,.inner{gap:var(--forge-spacing-xxsmall,4px);display:flex}.container{flex-direction:column}.inner{align-items:center}::slotted(:is([slot=label],[slot=support-text])){-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-label1-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-label1-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-label-font-size-scale,.75)));font-weight:var(--forge-typography-label1-font-weight,400);line-height:var(--forge-typography-label1-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-label-line-height-scale,1.25)));letter-spacing:var(--forge-typography-label1-letter-spacing,.0357143em);text-transform:var(--forge-typography-label1-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-label1-text-decoration,inherit);text-decoration:var(--forge-typography-label1-text-decoration,inherit)}::slotted([slot=label]){color:var(--forge-theme-text-high,#000000de)}::slotted([slot=support-text]){color:var(--forge-theme-text-medium,#0009)}:host(:state(required)) ::slotted([slot=label]):before{content:"*";color:var(--forge-theme-error,#b00020);margin-inline-end:var(--forge-spacing-xxsmall,4px)}:host(:state(invalid)) ::slotted(:where([slot=label],[slot=support-text])){color:var(--forge-theme-error,#b00020)}:host(:state(invalid)) forge-icon-button{color:var(--forge-theme-error,#b00020);--forge-icon-button-focus-indicator-color:var(--forge-theme-error,#b00020)}`})))()}var M,N;function P(){return(P=e((()=>{r(),l(),o(),b(),d(),p(),E(),C(),k(),w(),g(),D(),j(),M=`forge-quantity-field`,N=class extends f{static{this[i]=M}static{this[a]=[T,_,O]}static{h.define([v,y])}static{this.styles=n(A)}#e;constructor(){super(),this.invalid=!1,this.required=!1,this.decrementLabel=`Decrement`,this.incrementLabel=`Increment`,this.#e=this.attachInternals()}willUpdate(e){e.has(`required`)&&m(this.#e,`required`,this.required),e.has(`invalid`)&&m(this.#e,`invalid`,this.invalid)}render(){return t`
      <div class="container">
        <slot name="label"></slot>
        <div class="inner">
          <slot name="decrement-button" @click=${this.#n}>
            <forge-icon-button shape="squared" aria-label=${this.decrementLabel}>
              <slot name="decrement-icon">
                <forge-icon name="minus"></forge-icon>
              </slot>
            </forge-icon-button>
          </slot>
          <forge-text-field .invalid=${this.invalid} .required=${this.required}>
            <slot></slot>
          </forge-text-field>
          <slot name="increment-button" @click=${this.#r}>
            <forge-icon-button shape="squared" aria-label=${this.incrementLabel}>
              <slot name="increment-icon">
                <forge-icon name="plus"></forge-icon>
              </slot>
            </forge-icon-button>
          </slot>
        </div>
        <slot name="support-text"></slot>
      </div>
    `}#t(){return this._defaultSlotElements.find(e=>e.tagName===`INPUT`)}#n(){let e=this.#t();e?.stepDown(),e?.dispatchEvent(new Event(`input`,{bubbles:!0,composed:!0})),e?.dispatchEvent(new Event(`change`,{bubbles:!0,composed:!0}))}#r(){let e=this.#t();e?.stepUp(),e?.dispatchEvent(new Event(`input`,{bubbles:!0,composed:!0})),e?.dispatchEvent(new Event(`change`,{bubbles:!0,composed:!0}))}},S([c({type:Boolean})],N.prototype,`invalid`,void 0),S([c({type:Boolean})],N.prototype,`required`,void 0),S([c({attribute:`decrement-label`})],N.prototype,`decrementLabel`,void 0),S([c({attribute:`increment-label`})],N.prototype,`incrementLabel`,void 0),S([u()],N.prototype,`_defaultSlotElements`,void 0),s(M,N)})))()}function F(){return(F=e((()=>{x()})))()}function I(){return(I=e((()=>{o(),P(),F()})))()}var L,R,z,B,V,H,U;function W(){return(W=e((()=>{r(),I(),{action:L}=__STORYBOOK_MODULE_ACTIONS__,R=`forge-quantity-field`,z=L(`change`),B=L(`input`),V={title:`Components/Quantity Field`,component:R,render:e=>t`
    <forge-quantity-field .invalid=${e.invalid} .required=${e.required}>
      <label slot="label" for="quantity">Quantity</label>
      <input id="quantity" type="number" value="1" aria-label="Set a quantity" step="2" @change=${z} @input=${B} />
      <span slot="support-text">Enter a quantity</span>
    </forge-quantity-field>
  `,argTypes:{invalid:{control:`boolean`},required:{control:`boolean`}},args:{invalid:!1,required:!1}},H={},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{}`,...H.parameters?.docs?.source}}},U=[`Demo`]})))()}W();export{H as Demo,U as __namedExportsOrder,V as default};