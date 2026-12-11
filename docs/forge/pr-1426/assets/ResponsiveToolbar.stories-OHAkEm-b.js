import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{D as r,v as i}from"./iframe-DMAqwQee.js";import{M as a,N as o,Rt as s,j as c,o as l,t as u}from"./dist-CFa9tBi6.js";import{p as d}from"./constants-DvoRZrQD.js";import{p as f,r as p}from"./async-directive-BX4mszvz.js";import{n as m,t as h}from"./base-lit-element-Cixj-tna.js";import{s as g,x as _}from"./utils-B2Tk8obI.js";import{t as v}from"./decorate-2OK4V6AF.js";import{t as y}from"./icon-uLNp5Z9-.js";import{n as b}from"./button-2JtvS0Bs.js";import{n as x}from"./icon-button-CmLUIbof.js";import{t as S}from"./menu-BdzzmD9V.js";import{n as C,r as w,t as T}from"./toolbar-DUkuYFDs.js";import{t as E}from"./card-D8T2zLN4.js";import{r as D,t as O}from"./if-defined-B1ve8lTA.js";import{i as k,n as A,t as j}from"./ref-K9gtUVI0.js";import{t as M}from"./split-view-nPFurpV0.js";import{t as N}from"./stack-B2k45JvO.js";var P;function F(){return(F=e((()=>{P=`:host{display:block;position:relative}forge-toolbar[auto-height]{--forge-toolbar-min-height:var(--_toolbar-height)}#end-small,#end-large{margin-inline-start:var(--forge-spacing-medium,16px)}[slot=start]{padding-block:var(--forge-spacing-xxxsmall,2px)}:host(:state(small)) #end-large,:host(:state(large)) #end-small{visibility:hidden;position:absolute}`})))()}var I,L,R,z;function B(){return(B=e((()=>{i(),p(),j(),u(),m(),g(),T(),w(),F(),I=24,L=100,R=`forge-responsive-toolbar`,z=class extends h{static{this[o]=R}static{this[a]=[C]}static{this.styles=r(P)}#e;#t;#n;#r;#i;constructor(){super(),this.noBorder=!1,this.inverted=!1,this.resizeDelay=L,this.#e=A(),this.#t=A(),this.#o=()=>{this.#r?.()},this.#n=this.attachInternals()}connectedCallback(){super.connectedCallback(),this.#a(),l.observe(this,this.#o)}disconnectedCallback(){super.disconnectedCallback(),this.#i=void 0,l.unobserve(this)}willUpdate(e){e.has(`resizeDelay`)&&this.resizeDelay!==e.get(`resizeDelay`)&&this.#a()}render(){return t`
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
    `}#a(){this.#r=s(()=>requestAnimationFrame(()=>this.#s()),this.resizeDelay)}#o;#s(){let e=this.#e.value?.getBoundingClientRect().right||0,t=this.#t.value?.getBoundingClientRect().left||0,n=e+I>=t?`small`:`large`;this.#i!==n&&(this.#i=n,_(this.#n,`small`,n===`small`),_(this.#n,`large`,n===`large`),this.#c(n))}#c(e){let t=new CustomEvent(`forge-responsive-toolbar-update`,{bubbles:!0,composed:!0,cancelable:!0,detail:{state:e}});this.dispatchEvent(t)}},v([f({type:Boolean,attribute:`no-border`})],z.prototype,`noBorder`,void 0),v([f({type:Boolean})],z.prototype,`inverted`,void 0),v([f({type:Number,attribute:`resize-delay`})],z.prototype,`resizeDelay`,void 0),c(R,z)})))()}function V(){return(V=e((()=>{d()})))()}function H(){return(H=e((()=>{u(),B(),V()})))()}var U,W,G,K,q;function J(){return(J=e((()=>{i(),O(),H(),b(),N(),x(),y(),S(),M(),E(),{action:U}=__STORYBOOK_MODULE_ACTIONS__,W=U(`forge-responsive-toolbar-update`),G={title:`Components/Responsive Toolbar`,render:e=>{let r=[{label:`Add User `,value:`add-user`,variant:`text`},{label:`Remove User`,value:`remove-user`,variant:`outlined`},{label:`Third action`,value:`third-action`,variant:`raised`}];return t`
      <forge-split-view auto-close-threshold="120">
        <forge-split-view-panel>
          <div class="container">
            <forge-card no-padding>
              <forge-responsive-toolbar @forge-responsive-toolbar-update=${W} ?no-border=${e.noBorder} ?inverted=${e.inverted}>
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
    `},component:`forge-responsive-toolbar`,argTypes:{title:{control:`text`},noBorder:{control:`boolean`},inverted:{control:`boolean`},afterEnd:{control:`boolean`,name:`Show after-end slot content`}},args:{title:`User management`,noBorder:!1,inverted:!1,afterEnd:!1}},K={args:{afterEnd:!1}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  args: {
    afterEnd: false
  }
}`,...K.parameters?.docs?.source}}},q=[`Demo`]})))()}J();export{K as Demo,q as __namedExportsOrder,G as default};