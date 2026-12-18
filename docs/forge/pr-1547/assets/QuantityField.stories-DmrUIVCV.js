import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./runtime-N9L0juVZ.js";import{a as r}from"./lit-html-SpIZ5SkX.js";import{L as i,O as a}from"./iframe-C40aqPbl.js";import{C as o,S as s,t as c,x as l}from"./dist-BowM7DYC.js";import{p as u,r as d,s as f}from"./async-directive-DMZCW1sN.js";import{n as p,t as m}from"./base-lit-element-CmS_br7B.js";import{s as h,x as g}from"./utils-B2Tk8obI.js";import{i as _,n as v,t as y}from"./icon-CsHwSBkg.js";import{Pt as b,Tt as x,t as S}from"./tyler-icons-DG82bFJD.js";import{p as C}from"./constants-BmKBQmDZ.js";import{t as w}from"./decorate-2OK4V6AF.js";import{t as T}from"./icon-BaEMSZYx.js";import{n as E,t as D}from"./icon-button-B8y6nqkj.js";import{t as O}from"./icon-button-KbMODxq7.js";import{a as k,i as A,t as j}from"./text-field-D0SceOTw.js";var M;function N(){return(N=e((()=>{M=`:host{display:inline-block}.container,.inner{gap:var(--forge-spacing-xxsmall,4px);display:flex}.container{flex-direction:column}.inner{align-items:center}::slotted(:is([slot=label],[slot=support-text])){-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-label1-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-label1-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-label-font-size-scale,.75)));font-weight:var(--forge-typography-label1-font-weight,400);line-height:var(--forge-typography-label1-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-label-line-height-scale,1.25)));letter-spacing:var(--forge-typography-label1-letter-spacing,.0357143em);text-transform:var(--forge-typography-label1-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-label1-text-decoration,inherit);text-decoration:var(--forge-typography-label1-text-decoration,inherit)}::slotted([slot=label]){color:var(--forge-theme-text-high,#000000de)}::slotted([slot=support-text]){color:var(--forge-theme-text-medium,#0009)}:host(:state(required)) ::slotted([slot=label]):before{content:"*";color:var(--forge-theme-error,#b00020);margin-inline-end:var(--forge-spacing-xxsmall,4px)}:host(:state(invalid)) ::slotted(:where([slot=label],[slot=support-text])){color:var(--forge-theme-error,#b00020)}:host(:state(invalid)) forge-icon-button{color:var(--forge-theme-error,#b00020);--forge-icon-button-focus-indicator-color:var(--forge-theme-error,#b00020)}`})))()}var P,F;function I(){return(I=e((()=>{a(),d(),c(),S(),p(),h(),O(),T(),j(),E(),v(),k(),N(),P=`forge-quantity-field`,F=class extends m{static{this[o]=P}static{this[s]=[D,y,A]}static{_.define([x,b])}static{this.styles=i(M)}#e;constructor(){super(),this.invalid=!1,this.required=!1,this.decrementLabel=`Decrement`,this.incrementLabel=`Increment`,this.#e=this.attachInternals()}willUpdate(e){e.has(`required`)&&g(this.#e,`required`,this.required),e.has(`invalid`)&&g(this.#e,`invalid`,this.invalid)}render(){return r`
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
    `}#t(){return this._defaultSlotElements.find(e=>e.tagName===`INPUT`)}#n(){let e=this.#t();e?.stepDown(),e?.dispatchEvent(new Event(`input`,{bubbles:!0,composed:!0})),e?.dispatchEvent(new Event(`change`,{bubbles:!0,composed:!0}))}#r(){let e=this.#t();e?.stepUp(),e?.dispatchEvent(new Event(`input`,{bubbles:!0,composed:!0})),e?.dispatchEvent(new Event(`change`,{bubbles:!0,composed:!0}))}},w([u({type:Boolean})],F.prototype,`invalid`,void 0),w([u({type:Boolean})],F.prototype,`required`,void 0),w([u({attribute:`decrement-label`})],F.prototype,`decrementLabel`,void 0),w([u({attribute:`increment-label`})],F.prototype,`incrementLabel`,void 0),w([f()],F.prototype,`_defaultSlotElements`,void 0),l(P,F)})))()}function L(){return(L=e((()=>{C()})))()}function R(){return(R=e((()=>{c(),I(),L()})))()}var z,B,V,H,U,W,G;function K(){return(K=e((()=>{n(),a(),R(),t(),{action:z}=__STORYBOOK_MODULE_ACTIONS__,B=`forge-quantity-field`,V=z(`change`),H=z(`input`),U={title:`Components/Quantity Field`,component:B,render:e=>r`
    <forge-quantity-field .invalid=${e.invalid} .required=${e.required}>
      <label slot="label" for="quantity">Quantity</label>
      <input id="quantity" type="number" value="1" aria-label="Set a quantity" step="2" @change=${V} @input=${H} />
      <span slot="support-text">Enter a quantity</span>
    </forge-quantity-field>
  `,argTypes:{invalid:{control:`boolean`},required:{control:`boolean`}},args:{invalid:!1,required:!1}},W={},G=[`Demo`],W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{}`,...W.parameters?.docs?.source}}}})))()}K();export{W as Demo,G as __namedExportsOrder,U as default};