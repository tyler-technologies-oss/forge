import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t}from"./lit-html-SpIZ5SkX.js";import{L as ee,O as n}from"./iframe-BICCRZI0.js";import{C as r,S as i,t as a,x as te}from"./dist-BowM7DYC.js";import{a as o,d as s,p as c,r as l}from"./async-directive-D_MF6_nS.js";import{n as ne,t as re}from"./base-lit-element-DVsfzgcM.js";import{s as ie,x as u}from"./utils-B2Tk8obI.js";import{i as d,n as ae,t as oe}from"./icon-hVtPt5Be.js";import{Bt as se,O as ce,Ut as le,Vt as ue,dt as de,ft as f,t as p}from"./tyler-icons-DG82bFJD.js";import{p as m}from"./constants-BmKBQmDZ.js";import{t as h}from"./decorate-2OK4V6AF.js";import{t as g}from"./icon-StEt4x6m.js";import{c as _,i as v,n as y,o as b,r as x,s as S,t as C}from"./menu-button-BqOZ-Fpx.js";import{n as w,t as T}from"./icon-button-C0frf-WA.js";import{t as E}from"./icon-button-ClMKqGwU.js";import{t as D}from"./list-yrhWtmDr.js";import{n as O,r as k,t as A}from"./toolbar-BFAEH30t.js";import{n as j}from"./when-Daf2bbVy.js";import{n as fe,r as M,t as N}from"./dialog-Cl5fwwQ4.js";import{r as P,t as F}from"./if-defined-B1ve8lTA.js";import{n as I,r as L,t as R}from"./drawer-De7f6JUx.js";import{n as z,r as B,t as V}from"./mini-drawer-DUXnAHeP.js";import{n as pe,r as me,t as he}from"./scaffold-BCgJT-My.js";function H(){return(H=e((()=>{m()})))()}var U;function W(){return(W=e((()=>{U=`:host{--_drawer-width:var(--forge-app-layout-drawer-width,320px);--_dialog-width:var(--forge-app-layout-dialog-width,320px);--_mini-drawer-z-index:var(--forge-app-layout-mini-drawer-z-index,3);height:100%;display:block}::slotted(:not([slot])){grid-area:body-inner;min-width:0;min-height:0;overflow:auto}forge-app-bar{--forge-app-bar-logo-font-size:40px;--forge-app-bar-columns:auto 1fr auto}:host(:state(small)) forge-app-bar{--forge-app-bar-row-padding:0}slot[name=app-bar-logo]{--forge-icon-font-size:var(--forge-app-bar-logo-font-size)}.drawer-container.mini-hover{z-index:var(--_mini-drawer-z-index);overflow:visible}forge-drawer{--forge-drawer-width:var(--_drawer-width)}.close-drawer-button{padding-inline-start:var(--forge-spacing-xxsmall,4px)}.left-sheet-dialog{--forge-dialog-width:var(--_dialog-width)}.left-sheet-dialog::part(surface){display:block}`})))()}var G,K;function q(){return(q=e((()=>{n(),l(),a(),p(),ne(),ie(),b(),C(),N(),R(),V(),E(),g(),he(),A(),H(),_(),x(),M(),L(),B(),w(),ae(),me(),k(),W(),G=`forge-app-layout`,K=class extends re{static{this[r]=G}static{this[i]=[pe,S,y,fe,I,z,T,oe,O]}static{d.define([ce,le])}static{this.styles=ee(U)}get isLargeScreen(){return this._isLargeScreen}#e;#t;constructor(){super(),this.appTitle=``,this.appTitleHref=``,this.breakpoint=960,this.useMiniDrawer=!1,this.miniHover=!1,this.closeAriaLabel=`Close navigation drawer`,this.menuTooltipText=v.defaults.TOOLTIP_TEXT,this._leftDrawerOpen=!1,this._isLargeScreen=!1,this.#e=null,this.#a=e=>{this._isLargeScreen=e.matches,this.#o(),this.#f(this._isLargeScreen?`large`:`small`)},this.#s=()=>{this._isLargeScreen||(this._leftDrawerOpen=!this._leftDrawerOpen,u(this.#t,`drawer-open`,this._leftDrawerOpen),u(this.#t,`drawer-closed`,!this._leftDrawerOpen),this.#d(),this.#p(this._leftDrawerOpen))},this.#c=()=>{this.#n()},this.#l=e=>{e.target.name===`navigation`&&this.requestUpdate()},this.#u=e=>{e.composedPath().some(e=>e instanceof HTMLElement&&e.hasAttribute(`data-forge-app-layout-close`))&&this.closeDrawer()},this.#t=this.attachInternals()}connectedCallback(){super.connectedCallback(),this.#r()}firstUpdated(e){super.firstUpdated(e),this.#o(),this.#d()}updated(e){super.updated(e),e.has(`breakpoint`)&&(this.#i(),this.#r())}disconnectedCallback(){super.disconnectedCallback(),this.#i()}closeDrawer(){this._isLargeScreen||this.#n()}render(){let e=t`<slot name="navigation" @slotchange=${this.#l}></slot>`;return t`
      <forge-scaffold>
        <forge-app-bar slot="header" .titleText=${this.appTitle} .href=${this.appTitleHref} theme-mode="scoped">
          <slot name="app-bar-logo" slot="logo">
            <forge-icon name="tyler_talking_t_logo"></forge-icon>
          </slot>
          <slot name="app-bar-start" slot="start"></slot>
          ${j(!this._isLargeScreen,()=>t`<forge-app-bar-menu-button slot="start" .tooltipText=${this.menuTooltipText} @click=${this.#s}></forge-app-bar-menu-button>`)}
          <slot name="app-bar-center" slot="center"></slot>
          <slot name="app-bar-end" slot="end"></slot>
        </forge-app-bar>

        <!-- Small screens: Navigation in left slot -->
        ${this._isLargeScreen?``:this.#m?t`
                <forge-dialog
                  class="left-sheet-dialog"
                  fullscreen-threshold="0"
                  preset="left-sheet"
                  slot="left"
                  ?open=${this._leftDrawerOpen}
                  @forge-dialog-close=${this.#c}>
                  <div class="drawer-container">
                    <forge-toolbar no-divider>
                      <forge-icon-button
                        autofocus
                        class="close-drawer-button"
                        slot="before-start"
                        aria-label=${this.closeAriaLabel}
                        @click=${this.#s}>
                        <forge-icon name="close"></forge-icon>
                      </forge-icon-button>
                    </forge-toolbar>
                    <aside @click=${this.#u}>${e}</aside>
                  </div>
                </forge-dialog>
              `:e}
        <slot name="body-header" slot="body-header"></slot>

        <!-- Large screens: Navigation in body-left slot -->
        ${this._isLargeScreen?this.#m?t`
                <div class="drawer-container ${this.miniHover?`mini-hover`:``}" slot="body-left">
                  ${this.useMiniDrawer?t`
                        <forge-mini-drawer ?hover=${this.miniHover} ?open=${this._leftDrawerOpen} @forge-drawer-after-close=${this.#c}>
                          ${e}
                        </forge-mini-drawer>
                      `:t`
                        <forge-drawer ?open=${this._leftDrawerOpen} @forge-drawer-after-close=${this.#c}
                          >${e}</forge-drawer
                        >
                      `}
                </div>
              `:e:``}

        <slot name="body" slot="body"></slot>
        <slot slot="body"></slot>
        <slot name="right" slot="right"></slot>
        <slot name="body-right" slot="body-right"></slot>
        <slot name="body-footer" slot="body-footer"></slot>

        <slot name="footer" slot="footer"></slot>
      </forge-scaffold>
    `}#n(){this._leftDrawerOpen&&(this._leftDrawerOpen=!1,u(this.#t,`drawer-open`,!1),u(this.#t,`drawer-closed`,!0),this.#p(!1))}#r(){this.#e=window.matchMedia(`(min-width: ${this.breakpoint}px)`),this._isLargeScreen=this.#e.matches,this.#o(),this.#e.addEventListener(`change`,this.#a)}#i(){this.#e&&=(this.#e.removeEventListener(`change`,this.#a),null)}#a;#o(){u(this.#t,`small`,!this._isLargeScreen),u(this.#t,`large`,this._isLargeScreen),this._leftDrawerOpen=!!this._isLargeScreen,u(this.#t,`drawer-open`,this._leftDrawerOpen),u(this.#t,`drawer-closed`,!this._leftDrawerOpen),this.hasUpdated&&this.#d()}#s;#c;#l;#u;#d(){let e=this.useMiniDrawer?`forge-mini-drawer`:`forge-drawer`,t=this.shadowRoot?.querySelector(e);t&&t.open!==this._leftDrawerOpen&&(t.open=this._leftDrawerOpen)}#f(e){let t=new CustomEvent(`forge-app-layout-breakpoint-change`,{bubbles:!0,composed:!0,cancelable:!0,detail:{breakpoint:e}});this.dispatchEvent(t)}#p(e){let t=new CustomEvent(`forge-app-layout-drawer-change`,{bubbles:!0,composed:!0,cancelable:!0,detail:{open:e}});this.dispatchEvent(t)}get#m(){return this._navigationNodes.length>0}},h([c({type:String,attribute:`app-title`})],K.prototype,`appTitle`,void 0),h([c({type:String,attribute:`app-title-href`})],K.prototype,`appTitleHref`,void 0),h([c({type:Number})],K.prototype,`breakpoint`,void 0),h([c({type:Boolean,attribute:`use-mini-drawer`})],K.prototype,`useMiniDrawer`,void 0),h([c({type:Boolean,attribute:`mini-hover`})],K.prototype,`miniHover`,void 0),h([c({type:String,attribute:`close-aria-label`})],K.prototype,`closeAriaLabel`,void 0),h([c({type:String,attribute:`menu-tooltip-text`})],K.prototype,`menuTooltipText`,void 0),h([o({slot:`navigation`,flatten:!0})],K.prototype,`_navigationNodes`,void 0),h([s()],K.prototype,`_leftDrawerOpen`,void 0),h([s()],K.prototype,`_isLargeScreen`,void 0),te(G,K)})))()}function J(){return(J=e((()=>{a(),q(),H()})))()}var Y,X,Z,Q;function $(){return($=e((()=>{n(),F(),g(),p(),J(),D(),Y=`forge-app-layout`,d.define([de,f,se,ue]),X={title:`Components/App Layout`,component:Y,argTypes:{appTitle:{control:`text`,description:`The title text to display in the app bar`,table:{category:`Properties`}},appTitleHref:{control:`text`,description:`The URL that the app bar title links to`,table:{category:`Properties`}},breakpoint:{control:`number`,description:`The screen width breakpoint in pixels for responsive behavior`,table:{category:`Properties`}}},args:{appTitle:`App Layout Demo`,appTitleHref:void 0,breakpoint:960}},Z={render:e=>t`
    <forge-app-layout app-title=${e.appTitle} app-title-href=${P(e.appTitleHref)} breakpoint=${e.breakpoint}>
      <forge-list navlist slot="navigation" data-forge-app-layout-close>
        <forge-list-item>
          <forge-icon slot="start" name="home"></forge-icon>
          <a href="javascript: void(0);">Home</a>
        </forge-list-item>
        <forge-list-item>
          <forge-icon slot="start" name="inbox"></forge-icon>
          <a href="javascript: void(0);">Inbox</a>
        </forge-list-item>
        <forge-list-item>
          <forge-icon slot="start" name="star"></forge-icon>
          <a href="javascript: void(0);">Starred</a>
        </forge-list-item>
        <forge-list-item>
          <forge-icon slot="start" name="settings"></forge-icon>
          <a href="javascript: void(0);">Settings</a>
        </forge-list-item>
      </forge-list>

      <div style="padding: var(--forge-spacing-medium);" slot="body">
        <p class="forge-typography--body1">Resize the frame to see the responsive behavior</p>
      </div>
    </forge-app-layout>
  `},Q=[`Demo`],Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  render: args => html\`
    <forge-app-layout app-title=\${args.appTitle} app-title-href=\${ifDefined(args.appTitleHref)} breakpoint=\${args.breakpoint}>
      <forge-list navlist slot="navigation" data-forge-app-layout-close>
        <forge-list-item>
          <forge-icon slot="start" name="home"></forge-icon>
          <a href="javascript: void(0);">Home</a>
        </forge-list-item>
        <forge-list-item>
          <forge-icon slot="start" name="inbox"></forge-icon>
          <a href="javascript: void(0);">Inbox</a>
        </forge-list-item>
        <forge-list-item>
          <forge-icon slot="start" name="star"></forge-icon>
          <a href="javascript: void(0);">Starred</a>
        </forge-list-item>
        <forge-list-item>
          <forge-icon slot="start" name="settings"></forge-icon>
          <a href="javascript: void(0);">Settings</a>
        </forge-list-item>
      </forge-list>

      <div style="padding: var(--forge-spacing-medium);" slot="body">
        <p class="forge-typography--body1">Resize the frame to see the responsive behavior</p>
      </div>
    </forge-app-layout>
  \`
}`,...Z.parameters?.docs?.source}}}})))()}$();export{Z as Demo,Q as __namedExportsOrder,X as default};