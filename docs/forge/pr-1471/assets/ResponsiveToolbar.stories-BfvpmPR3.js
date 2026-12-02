import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{T as r,g as i}from"./iframe-eWDPgHXN.js";import{C as a,Ot as o,S as s,o as c,t as l,x as u}from"./dist-CPhmYI86.js";import{p as d,r as f}from"./async-directive-Dv4HdWfe.js";import{n as p,t as m}from"./base-lit-element-CkcXWc7J.js";import{s as h,x as g}from"./utils-B2Tk8obI.js";import{p as _}from"./constants-jVWZdget.js";import{t as v}from"./decorate-2OK4V6AF.js";import{t as y}from"./icon-DYNoSFEb.js";import{t as b}from"./icon-button-Cof2rJps.js";import{t as x}from"./menu-y24aU5LZ.js";import{t as S}from"./button-BitYWD37.js";import{n as C,r as w,t as T}from"./toolbar-DvplvSDD.js";import{t as E}from"./card-DXN3Qu56.js";import{r as D,t as O}from"./if-defined-B1ve8lTA.js";import{i as k,n as A,t as j}from"./ref-BErQcOdn.js";import{t as M}from"./stack-BIkLsbLm.js";import{n as N,t as P}from"./split-view-VJX5Uqrg.js";var F;function I(){return(I=e((()=>{F=`:host{display:block;position:relative}forge-toolbar[auto-height]{--forge-toolbar-min-height:var(--_toolbar-height)}#end-small,#end-large{margin-inline-start:var(--forge-spacing-medium,16px)}[slot=start]{padding-block:var(--forge-spacing-xxxsmall,2px)}:host(:state(small)) #end-large,:host(:state(large)) #end-small{visibility:hidden;position:absolute}`})))()}var L,R,z,B;function V(){return(V=e((()=>{i(),f(),j(),l(),p(),h(),T(),w(),I(),L=24,R=100,z=`forge-responsive-toolbar`,B=class extends m{static{this[a]=z}static{this[s]=[C]}static{this.styles=r(F)}#e;#t;#n;#r;#i;constructor(){super(),this.noBorder=!1,this.inverted=!1,this.resizeDelay=R,this.#e=A(),this.#t=A(),this.#o=()=>{this.#r?.()},this.#n=this.attachInternals()}connectedCallback(){super.connectedCallback(),this.#a(),c.observe(this,this.#o)}disconnectedCallback(){super.disconnectedCallback(),this.#i=void 0,c.unobserve(this)}willUpdate(e){e.has(`resizeDelay`)&&this.resizeDelay!==e.get(`resizeDelay`)&&this.#a()}render(){return t`
      <forge-toolbar auto-height ?no-divider=${this.noBorder} ?inverted=${this.inverted} @slotchange=${this.#s}>
        <slot name="before-start" slot="before-start"></slot>
        <div ${k(this.#e)} slot="start">
          <slot name="start"></slot>
        </div>
        <div slot="end" id="end-large" ${k(this.#t)}>
          <slot name="end-large"></slot>
        </div>
        <div slot="end" id="end-small">
          <slot name="end-small"></slot>
        </div>
        <slot name="after-end" slot="after-end"></slot>
      </forge-toolbar>
    `}#a(){this.#r=o(()=>requestAnimationFrame(()=>this.#s()),this.resizeDelay)}#o;#s(){let e=this.#e.value?.getBoundingClientRect().right||0,t=this.#t.value?.getBoundingClientRect().left||0,n=e+L>=t?`small`:`large`;this.#i!==n&&(this.#i=n,g(this.#n,`small`,n===`small`),g(this.#n,`large`,n===`large`),this.#c(n))}#c(e){let t=new CustomEvent(`forge-responsive-toolbar-update`,{bubbles:!0,composed:!0,cancelable:!0,detail:{state:e}});this.dispatchEvent(t)}},v([d({type:Boolean,attribute:`no-border`})],B.prototype,`noBorder`,void 0),v([d({type:Boolean})],B.prototype,`inverted`,void 0),v([d({type:Number,attribute:`resize-delay`})],B.prototype,`resizeDelay`,void 0),u(z,B)})))()}function H(){return(H=e((()=>{_()})))()}function U(){return(U=e((()=>{l(),V(),H()})))()}function W(){return(W=e((()=>{N(),P()})))()}var G,K,q,J,Y;function X(){return(X=e((()=>{i(),O(),U(),S(),M(),b(),y(),x(),W(),E(),{action:G}=__STORYBOOK_MODULE_ACTIONS__,K=G(`forge-responsive-toolbar-update`),q={title:`Components/Responsive Toolbar`,render:e=>{let r=[{label:`Add User `,value:`add-user`,variant:`text`},{label:`Remove User`,value:`remove-user`,variant:`outlined`},{label:`Third action`,value:`third-action`,variant:`raised`}];return t`
      <forge-split-view auto-close-threshold="120">
        <forge-split-view-panel>
          <div class="container">
            <forge-card no-padding>
              <forge-responsive-toolbar @forge-responsive-toolbar-update=${K} ?no-border=${e.noBorder} ?inverted=${e.inverted}>
                <forge-icon-button aria-label="Icon button demo" slot="before-start">
                  <forge-icon name="arrow_back" external></forge-icon>
                </forge-icon-button>
                <div slot="start" class="title forge-typography--heading4">${e.title}</div>
                <forge-stack inline alignment="center" slot="end-large">
                  ${r.map(e=>t`<forge-button variant=${D(e.variant)}>${e.label}</forge-button>`)}
                </forge-stack>
                <div slot="end-small">
                  <forge-menu .options=${r} id="example-menu">
                    <forge-icon-button aria-label="Open menu">
                      <forge-icon name="more_vert" external></forge-icon>
                    </forge-icon-button>
                  </forge-menu>
                </div>
                ${e.afterEnd?t`<div slot="after-end"><forge-button>After end</forge-button></div>`:n}
              </forge-responsive-toolbar>
              <div class="info">
                <forge-stack inline alignment="start">
                  <p>Resize the split view component to see the responsive behavior.</p>
                  <forge-icon name="arrow_forward" external></forge-icon>
                </forge-stack>
              </div>
            </forge-card>
          </div>
        </forge-split-view-panel>
        <forge-split-view-panel size="150"></forge-split-view-panel>
      </forge-split-view>

      <style>
        .title {
          white-space: nowrap;
        }

        forge-split-view {
          height: 300px;
        }

        .info {
          padding: 16px;
          margin-top: 64px;
          display: flex;
          justify-content: end;
        }

        .info p {
          margin: 0;
        }

        forge-split-view forge-split-view-panel:last-child {
          background-color: var(--forge-theme-surface-dim);
          display: grid;
          place-content: center;
          place-items: center;
          text-align: center;
        }
      </style>
    `},component:`forge-responsive-toolbar`,argTypes:{title:{control:`text`},noBorder:{control:`boolean`},inverted:{control:`boolean`},afterEnd:{control:`boolean`,name:`Show after-end slot content`}},args:{title:`User management`,noBorder:!1,inverted:!1,afterEnd:!1}},J={args:{afterEnd:!1}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: {
    afterEnd: false
  }
}`,...J.parameters?.docs?.source}}},Y=[`Demo`]})))()}X();export{J as Demo,Y as __namedExportsOrder,q as default};