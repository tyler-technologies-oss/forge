import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./runtime-N9L0juVZ.js";import{a as r,t as i}from"./lit-html-SpIZ5SkX.js";import{L as a,O as o}from"./iframe-BBKgdhCX.js";import{C as s,S as c,jt as l,o as u,t as d,x as f}from"./dist-BowM7DYC.js";import{p,r as m}from"./async-directive-9qR60t2M.js";import{n as h,t as g}from"./base-lit-element-Ch-hri-A.js";import{s as _,x as v}from"./utils-B2Tk8obI.js";import{p as y}from"./constants-BmKBQmDZ.js";import{t as b}from"./decorate-2OK4V6AF.js";import{t as x}from"./icon-DXlc7uYI.js";import{t as S}from"./icon-button-C29SFyzQ.js";import{t as C}from"./menu-V-4NcPZK.js";import{t as w}from"./button-885HVRh1.js";import{n as T,r as E,t as D}from"./toolbar-CFJJr1E5.js";import{t as O}from"./card-elC_1g-0.js";import{r as k,t as A}from"./if-defined-B1ve8lTA.js";import{i as j,n as M,t as N}from"./ref-BPYsOgkk.js";import{t as P}from"./stack-CebvDZIk.js";import{n as F,t as I}from"./split-view-CTrOp5xC.js";var L;function R(){return(R=e((()=>{L=`:host{display:block;position:relative}forge-toolbar[auto-height]{--forge-toolbar-min-height:var(--_toolbar-height)}#end-small,#end-large{margin-inline-start:var(--forge-spacing-medium,16px)}[slot=start]{padding-block:var(--forge-spacing-xxxsmall,2px)}:host(:state(small)) #end-large,:host(:state(large)) #end-small{visibility:hidden;position:absolute}`})))()}var z,B,V,H;function U(){return(U=e((()=>{o(),m(),N(),d(),h(),_(),D(),E(),R(),z=24,B=100,V=`forge-responsive-toolbar`,H=class extends g{static{this[s]=V}static{this[c]=[T]}static{this.styles=a(L)}#e;#t;#n;#r;#i;constructor(){super(),this.noBorder=!1,this.inverted=!1,this.resizeDelay=B,this.#e=M(),this.#t=M(),this.#o=()=>{this.#r?.()},this.#n=this.attachInternals()}connectedCallback(){super.connectedCallback(),this.#a(),u.observe(this,this.#o)}disconnectedCallback(){super.disconnectedCallback(),this.#i=void 0,u.unobserve(this)}willUpdate(e){e.has(`resizeDelay`)&&this.resizeDelay!==e.get(`resizeDelay`)&&this.#a()}render(){return r`
      <forge-toolbar auto-height ?no-divider=${this.noBorder} ?inverted=${this.inverted} @slotchange=${this.#s}>
        <slot name="before-start" slot="before-start"></slot>
        <div ${j(this.#e)} slot="start">
          <slot name="start"></slot>
        </div>
        <div slot="end" id="end-large" ${j(this.#t)}>
          <slot name="end-large"></slot>
        </div>
        <div slot="end" id="end-small">
          <slot name="end-small"></slot>
        </div>
        <slot name="after-end" slot="after-end"></slot>
      </forge-toolbar>
    `}#a(){this.#r=l(()=>requestAnimationFrame(()=>this.#s()),this.resizeDelay)}#o;#s(){let e=this.#e.value?.getBoundingClientRect().right||0,t=this.#t.value?.getBoundingClientRect().left||0,n=e+z>=t?`small`:`large`;this.#i!==n&&(this.#i=n,v(this.#n,`small`,n===`small`),v(this.#n,`large`,n===`large`),this.#c(n))}#c(e){let t=new CustomEvent(`forge-responsive-toolbar-update`,{bubbles:!0,composed:!0,cancelable:!0,detail:{state:e}});this.dispatchEvent(t)}},b([p({type:Boolean,attribute:`no-border`})],H.prototype,`noBorder`,void 0),b([p({type:Boolean})],H.prototype,`inverted`,void 0),b([p({type:Number,attribute:`resize-delay`})],H.prototype,`resizeDelay`,void 0),f(V,H)})))()}function W(){return(W=e((()=>{y()})))()}function G(){return(G=e((()=>{d(),U(),W()})))()}function K(){return(K=e((()=>{F(),I()})))()}var q,J,Y,X,Z;function Q(){return(Q=e((()=>{n(),o(),A(),G(),w(),P(),S(),x(),C(),K(),O(),t(),{action:q}=__STORYBOOK_MODULE_ACTIONS__,J=q(`forge-responsive-toolbar-update`),Y={title:`Components/Responsive Toolbar`,render:e=>{let t=[{label:`Add User `,value:`add-user`,variant:`text`},{label:`Remove User`,value:`remove-user`,variant:`outlined`},{label:`Third action`,value:`third-action`,variant:`raised`}];return r`
      <forge-split-view auto-close-threshold="120">
        <forge-split-view-panel>
          <div class="container">
            <forge-card no-padding>
              <forge-responsive-toolbar @forge-responsive-toolbar-update=${J} ?no-border=${e.noBorder} ?inverted=${e.inverted}>
                <forge-icon-button aria-label="Icon button demo" slot="before-start">
                  <forge-icon name="arrow_back" external></forge-icon>
                </forge-icon-button>
                <div slot="start" class="title forge-typography--heading4">${e.title}</div>
                <forge-stack inline alignment="center" slot="end-large">
                  ${t.map(e=>r`<forge-button variant=${k(e.variant)}>${e.label}</forge-button>`)}
                </forge-stack>
                <div slot="end-small">
                  <forge-menu .options=${t} id="example-menu">
                    <forge-icon-button aria-label="Open menu">
                      <forge-icon name="more_vert" external></forge-icon>
                    </forge-icon-button>
                  </forge-menu>
                </div>
                ${e.afterEnd?r`<div slot="after-end"><forge-button>After end</forge-button></div>`:i}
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
    `},component:`forge-responsive-toolbar`,argTypes:{title:{control:`text`},noBorder:{control:`boolean`},inverted:{control:`boolean`},afterEnd:{control:`boolean`,name:`Show after-end slot content`}},args:{title:`User management`,noBorder:!1,inverted:!1,afterEnd:!1}},X={args:{afterEnd:!1}},Z=[`Demo`],X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: {
    afterEnd: false
  }
}`,...X.parameters?.docs?.source}}}})))()}Q();export{X as Demo,Z as __namedExportsOrder,Y as default};