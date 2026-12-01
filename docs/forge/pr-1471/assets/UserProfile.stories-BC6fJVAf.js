import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{T as r,a as ee,g as i,o as te,s as a}from"./iframe-TSx7HShO.js";import{C as ne,S as o,t as s,x as c}from"./dist-CPhmYI86.js";import{a as re,d as l,p as u,r as d}from"./async-directive-BsnLHOb_.js";import{n as f,t as p}from"./base-lit-element-Bvzwc9pr.js";import{s as m,x as h}from"./utils-B2Tk8obI.js";import{i as g,n as _,t as v}from"./icon-Rl0Wto1D.js";import{It as ie,Rt as ae,Ut as oe,bt as se,n as ce,r as le,t as y,wt as ue}from"./tyler-icons-CVLe9PRD.js";import{p as b}from"./constants-jVWZdget.js";import{t as x}from"./decorate-2OK4V6AF.js";import{t as S}from"./icon-BwqHxY6y.js";import{n as de,t as fe}from"./divider-D60ywgvk.js";import{t as pe}from"./divider-CpnwU9Ze.js";import{t as me}from"./app-bar-114vHPHT.js";import{n as he,t as ge}from"./icon-button-CeroDxtu.js";import{t as _e}from"./icon-button-BXXVc1Tj.js";import{i as ve,n as ye,r as be}from"./list-31hOioP8.js";import{n as xe,t as Se}from"./popover-CYTNEIvW.js";import{t as Ce}from"./popover-C1yn-vPm.js";import{n as we,t as Te}from"./button-r6yDofNa.js";import{t as Ee}from"./button-B9EGyFso.js";import{a as De,n as Oe,o as ke}from"./avatar-CFsoAAEX.js";import{n as Ae,r as je,t as Me}from"./toolbar-xcEJom1P.js";import{n as C}from"./when-Daf2bbVy.js";import{i as w,n as T,t as E}from"./ref-CXFMkkKt.js";import{a as Ne,i as Pe,n as Fe,o as Ie,r as Le,t as Re}from"./button-toggle-group-D5eW7wlU.js";import{t as D}from"./profile-link-Dg9HlbWJ.js";function ze(){let e=window.localStorage.getItem(A);return M.includes(e)?e:`system`}function Be(e){window.localStorage.setItem(A,e)}function O(){return window.matchMedia(`(prefers-color-scheme: dark)`).matches?`dark`:`light`}function k(e){let t=e===`system`?O():e;document.documentElement.setAttribute(j,t),Be(e)}var A,j,M;function N(){return(N=e((()=>{A=`.forge-theme`,j=`data-forge-theme`,M=[`light`,`dark`,`system`]})))()}var P;function F(){return(F=e((()=>{P=`:host{--toggle-background:var(--forge-theme-surface-dim,#fafafa);display:contents}.title{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-heading1-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-heading1-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading1-font-size-scale,.875)));font-weight:var(--forge-typography-heading1-font-weight,500);line-height:var(--forge-typography-heading1-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading1-line-height-scale,1.125)));letter-spacing:var(--forge-typography-heading1-letter-spacing,.0178571em);text-transform:var(--forge-typography-heading1-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-heading1-text-decoration,inherit);text-decoration:var(--forge-typography-heading1-text-decoration,inherit);margin-block-end:var(--forge-spacing-xsmall,8px)}forge-button-toggle-group{--forge-button-toggle-group-height:32px;--forge-button-toggle-group-outline-width:0;--forge-button-toggle-group-shape:calc(var(--forge-shape-large,8px) * var(--forge-shape-factor,1))}forge-button-toggle-group::part(root){background-color:var(--toggle-background)}forge-button-toggle{--forge-button-toggle-color:var(--forge-theme-text-high,#000000de);--forge-button-toggle-selected-color:var(--forge-theme-text-high,#000000de);--forge-button-toggle-selected-background:var(--forge-theme-surface-bright,#fff);--forge-button-toggle-shape:calc(var(--forge-shape-large,8px) * var(--forge-shape-factor,1))}forge-button-toggle[selected]::part(root){position:relative}forge-button-toggle[selected]::part(root):before{content:"";border:1px solid var(--forge-theme-outline-low,#9e9e9e);border-radius:inherit;position:absolute;inset:0}:host(:state(light)){--toggle-background:var(--forge-theme-surface-container-minimum,#f5f5f5)}:host(:state(dark)){--toggle-background:var(--forge-theme-surface-container-low,#ebebeb)}`})))()}var I,L;function R(){return(R=e((()=>{i(),d(),s(),y(),f(),m(),N(),Pe(),Re(),S(),Ie(),Le(),_(),F(),I=`forge-theme-toggle`,L=class extends p{static{this[ne]=I}static{this[o]=[Fe,Ne,v]}static{g.define([oe,ue,ae])}static{this.styles=r(P)}#e;#t;constructor(){super(),this.groupAriaLabel=`Select a theme`,this._theme=`system`,this.#t=window.matchMedia(`(prefers-color-scheme: dark)`),this.#n=t`<slot name="title" id="theme-toggle-title">Theme</slot>`,this.#r=t`<slot name="light-label" id="light-label-slot">Light</slot>`,this.#i=t`<slot name="dark-label" id="dark-label-slot">Dark</slot>`,this.#a=t`<slot name="system-label" id="system-label-slot">System</slot>`,this.#u=()=>{this._theme===`system`&&this.#s()},this.#e=this.attachInternals(),this._theme=ze(),k(this._theme),this.#c()}connectedCallback(){super.connectedCallback(),this.#t.addEventListener(`change`,this.#u)}disconnectedCallback(){super.disconnectedCallback(),this.#t.removeEventListener(`change`,this.#u)}#n;#r;#i;#a;render(){return t`
      <div class="title">${this.#n}</div>
      <forge-button-toggle-group aria-label=${this.groupAriaLabel} .value=${this._theme} mandatory @forge-button-toggle-group-change=${this.#o}>
        <forge-button-toggle value="light" id="light-button">
          <forge-icon slot="start" name="wb_sunny"></forge-icon>
          <span>${this.#r}</span>
        </forge-button-toggle>
        <forge-button-toggle value="dark" id="dark-button">
          <forge-icon slot="start" name="moon_waning_crescent"></forge-icon>
          <span>${this.#i}</span>
        </forge-button-toggle>
        <forge-button-toggle value="system" id="system-button">
          <forge-icon slot="start" name="tonality"></forge-icon>
          <span>${this.#a}</span>
        </forge-button-toggle>
      </forge-button-toggle-group>
    `}setTheme(e){this._theme=e,k(this._theme),this.#c()}#o(e){this._theme=e.detail,this.#s()}#s(){k(this._theme),this.#c(),this.#l(this._theme)}#c(){switch(this._theme){case`light`:h(this.#e,`light`,!0),h(this.#e,`dark`,!1);break;case`dark`:h(this.#e,`dark`,!0),h(this.#e,`light`,!1);break;case`system`:{let e=O();h(this.#e,`light`,e===`light`),h(this.#e,`dark`,e===`dark`);break}}}#l(e){let t=e===`system`?O():e,n=new CustomEvent(`forge-theme-toggle-update`,{bubbles:!0,composed:!0,cancelable:!0,detail:{theme:e,resolvedTheme:t}});this.dispatchEvent(n)}#u},x([u({attribute:`group-aria-label`})],L.prototype,`groupAriaLabel`,void 0),x([l()],L.prototype,`_theme`,void 0),c(I,L)})))()}function z(){return(z=e((()=>{b()})))()}function B(){return(B=e((()=>{s(),R(),z()})))()}var V;function H(){return(H=e((()=>{V=`:host{--_popover-avatar-background:var(--forge-avatar-background,var(--forge-theme-secondary-container-low,#fff8e1));--_popover-avatar-color:var(--forge-avatar-color,var(--forge-theme-on-secondary-container-low,#8a6804));display:contents}.sign-in-button{--forge-button-spacing:var(--forge-spacing-xsmall,8px);--forge-button-pill-padding-inline:var(--forge-spacing-xsmall,8px);--forge-button-outlined-color:var(--forge-theme-on-brand,#fff);--forge-button-outlined-border-color:var(--forge-theme-on-brand,#fff);--forge-button-outlined-background:color-mix(in srgb, var(--forge-theme-on-brand,#fff) 16%, transparent)}.user-info-container{gap:var(--forge-spacing-medium,16px);padding:var(--forge-spacing-medium,16px);grid-template-columns:56px 1fr;align-items:center;display:grid}.popover-avatar{--forge-avatar-size:56px;--forge-avatar-shape:calc(var(--forge-shape-extra-large,16px) * var(--forge-shape-factor,1));--forge-avatar-background:var(--_popover-avatar-background);--forge-avatar-color:var(--_popover-avatar-color)}.popover-avatar::part(root){font-size:calc(var(--forge-avatar-size) * .4)}.user-info{flex-direction:column;display:flex}.full-name{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-heading2-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-heading2-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading2-font-size-scale,1)));font-weight:var(--forge-typography-heading2-font-weight,500);line-height:var(--forge-typography-heading2-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading2-line-height-scale,1.25)));letter-spacing:var(--forge-typography-heading2-letter-spacing,.0125em);text-transform:var(--forge-typography-heading2-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-heading2-text-decoration,inherit);text-decoration:var(--forge-typography-heading2-text-decoration,inherit)}.email{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-body1-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-body1-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-body-font-size-scale,.875)));font-weight:var(--forge-typography-body1-font-weight,400);line-height:var(--forge-typography-body1-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-body-line-height-scale,1.125)));letter-spacing:var(--forge-typography-body1-letter-spacing,.0357143em);text-transform:var(--forge-typography-body1-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-body1-text-decoration,inherit);text-decoration:var(--forge-typography-body1-text-decoration,inherit)}.theme-toggle-container{padding:var(--forge-spacing-medium,16px)}.sign-out-button{--forge-button-color:var(--forge-theme-text-high,#000000de)}`})))()}var U,W;function G(){return(G=e((()=>{i(),d(),E(),s(),y(),f(),m(),Oe(),Ee(),pe(),_e(),S(),ye(),Ce(),Me(),B(),N(),ke(),we(),de(),he(),_(),ve(),xe(),je(),R(),H(),U=`forge-user-profile`,W=class extends p{static{this[ne]=U}static{this[o]=[De,Te,fe,ge,v,be,Se,Ae,L]}static{g.define([se,le])}static{this.styles=r(V)}#e;#t;#n;#r;#i;#a;#o;#s;#c;constructor(){super(),this.fullName=``,this.email=``,this.imageUrl=``,this.buttonLabel=`Open user profile`,this.themeToggle=!1,this.themeToggleAriaLabel=`Select a theme`,this.open=!1,this._signedIn=!1,this.#t=t`<slot name="link" id="link-slot"></slot>`,this.#n=t`<slot name="sign-in-button-text" id="sign-in-button-slot">Sign in</slot>`,this.#r=t`<slot name="sign-out-button-text" id="sign-out-button-slot">Sign Out</slot>`,this.#i=t`<slot name="theme-toggle-title" slot="title">Theme</slot>`,this.#a=t`<slot name="theme-toggle-light-label" slot="light-label">Light</slot>`,this.#o=t`<slot name="theme-toggle-dark-label" slot="dark-label">Dark</slot>`,this.#s=t`<slot name="theme-toggle-system-label" slot="system-label">System</slot>`,this.#c=T(),this.#e=this.attachInternals(),this._signedIn=this.fullName.trim().length>0}willUpdate(e){e.has(`open`)&&h(this.#e,`open`,this.open),e.has(`fullName`)&&(this._signedIn=this.fullName.trim().length>0)}get#l(){let e=this._slottedLinkNodes.length>0;return C(e,()=>t`<forge-list>${this.#t}</forge-list>`,()=>this.#t)}get#u(){return C(this.themeToggle,()=>t`
        <forge-divider></forge-divider>
        <div class="theme-toggle-container">
          <forge-theme-toggle ${w(this.#c)} .groupAriaLabel=${this.themeToggleAriaLabel}>
            ${this.#i} ${this.#a} ${this.#o} ${this.#s}
          </forge-theme-toggle>
        </div>
      `,()=>n)}get#d(){return this._signedIn?t`
          <forge-icon-button theme="app-bar" aria-label=${this.buttonLabel} id="popover-trigger">
            <forge-avatar .text=${this.fullName} .imageUrl=${this.imageUrl} id="button-avatar"></forge-avatar>
          </forge-icon-button>
        `:t`
          <forge-button variant="outlined" class="sign-in-button" pill @click=${this.#m}>
            <forge-icon name="account_outline" slot="start"></forge-icon>
            ${this.#n}
          </forge-button>
        `}get#f(){return t`
      <forge-toolbar inverted>
        <div slot="end">
          <forge-button class="sign-out-button" id="sign-out-button" @click=${this.#h}>
            ${this.#r}
            <forge-icon name="logout" external slot="end"></forge-icon>
          </forge-button>
        </div>
      </forge-toolbar>
    `}render(){return t`
      ${this.#d}
      ${C(this._signedIn,()=>t`
          <forge-popover
            id="user-profile-popover"
            anchor="popover-trigger"
            placement="bottom-end"
            arrow
            position-strategy="fixed"
            .open=${this.open}
            @forge-popover-toggle=${this.#p}
            @slotchange=${this.#g}>
            <div class="user-info-container">
              <forge-avatar .text=${this.fullName} class="popover-avatar" .imageUrl=${this.imageUrl} id="popover-avatar"></forge-avatar>
              <div class="user-info">
                <div class="full-name">${this.fullName}</div>
                <div class="email">${this.email}</div>
              </div>
            </div>
            ${C(this._slottedLinkNodes.length>0,()=>t`<forge-divider></forge-divider>`)} ${this.#l} ${this.#u}
            ${this.#f}
          </forge-popover>
        `)}
    `}setTheme(e){this.#c.value?this.#c.value.setTheme(e):k(e)}#p(e){this.open=e.detail.newState===`open`}#m(){let e=new Event(`forge-user-profile-sign-in`,{bubbles:!0,composed:!0});this.dispatchEvent(e)}#h(){let e=new Event(`forge-user-profile-sign-out`,{bubbles:!0,composed:!0});this.dispatchEvent(e)}#g(e){let t=e.target.name;[`link`,`sign-in-button-text`,`sign-out-button-text`].includes(t)&&this.requestUpdate()}},x([u({attribute:`full-name`})],W.prototype,`fullName`,void 0),x([u()],W.prototype,`email`,void 0),x([u({attribute:`image-url`})],W.prototype,`imageUrl`,void 0),x([u({attribute:`button-label`})],W.prototype,`buttonLabel`,void 0),x([u({type:Boolean,attribute:`theme-toggle`})],W.prototype,`themeToggle`,void 0),x([u({attribute:`theme-toggle-aria-label`})],W.prototype,`themeToggleAriaLabel`,void 0),x([u({type:Boolean})],W.prototype,`open`,void 0),x([l()],W.prototype,`_signedIn`,void 0),x([re({slot:`link`,flatten:!0})],W.prototype,`_slottedLinkNodes`,void 0),c(U,W)})))()}function K(){return(K=e((()=>{b()})))()}function q(){return(q=e((()=>{s(),G(),K(),D()})))()}var J,Y,X,Ve,He,Ue,We,Z,Ge,Q,Ke;function $(){return($=e((()=>{i(),E(),a(),S(),y(),q(),D(),me(),{addons:J}=__STORYBOOK_MODULE_PREVIEW_API__,{action:Y}=__STORYBOOK_MODULE_ACTIONS__,X=J.getChannel(),Ve=Y(`forge-user-profile-sign-out`),He=Y(`forge-user-profile-sign-in`),g.define([ie,ce]),Ue=`forge-user-profile`,We=!1,Z=null,Ge={title:`Components/User Profile`,render:e=>{let r=T();function i(e){Z=e.detail.theme,X.emit(te,e.detail.resolvedTheme)}function a(e){Z===`system`?Z=null:r.value&&r.value.setTheme(e?`dark`:`light`)}return We||=(X.on(ee,a),!0),t`<forge-app-bar theme-mode="scoped" title-text="Forge Extended">
      <forge-user-profile
        ${w(r)}
        @forge-user-profile-sign-in=${e=>He(e)}
        @forge-user-profile-sign-out=${e=>Ve(e)}
        @forge-theme-toggle-update=${i}
        slot="end"
        button-label="${e.buttonAriaLabel}"
        ?theme-toggle=${e.showThemeToggle}
        image-url="${e.imageUrl}"
        full-name="${e.fullName}"
        email="first.last@tylertech.com"
        theme-toggle-aria-label="${e.themeToggleAriaLabel}">
        ${e.showSlottedLinks?t`<forge-profile-link slot="link">
                <forge-icon slot="icon" name="settings"></forge-icon>
                <a href="http://www.google.com" target="_blank">Settings</a>
              </forge-profile-link>
              <forge-profile-link slot="link">
                <forge-icon slot="icon" name="account"></forge-icon>
                <a href="http://www.google.com" target="_blank">Profile</a>
              </forge-profile-link>`:n}
        ${e.signInButtonText.length?t`<span slot="sign-in-button-text">${e.signInButtonText}</span>`:``}
        ${e.signOutButtonText.length?t`<span slot="sign-out-button-text">${e.signOutButtonText}</span>`:``}
        ${e.themeToggleTitle.length?t`<span slot="theme-toggle-title">${e.themeToggleTitle}</span>`:``}
        ${e.themeToggleLightLabel.length?t`<span slot="theme-toggle-light-label">${e.themeToggleLightLabel}</span>`:``}
        ${e.themeToggleDarkLabel.length?t`<span slot="theme-toggle-dark-label">${e.themeToggleDarkLabel}</span>`:``}
        ${e.themeToggleSystemLabel.length?t`<span slot="theme-toggle-system-label">${e.themeToggleSystemLabel}</span>`:``}
      </forge-user-profile>
    </forge-app-bar>`},component:Ue,subcomponents:{"Profile Link":`forge-profile-link`},argTypes:{fullName:{control:`text`},signInButtonText:{control:`text`},signOutButtonText:{control:`text`},buttonAriaLabel:{control:`text`},imageUrl:{control:`text`},showSlottedLinks:{control:`boolean`},showThemeToggle:{control:`boolean`},themeToggleAriaLabel:{control:`text`},themeToggleTitle:{control:`text`},themeToggleLightLabel:{control:`text`},themeToggleDarkLabel:{control:`text`},themeToggleSystemLabel:{control:`text`}},args:{fullName:`First Last`,signInButtonText:`Sign in`,signOutButtonText:`Sign Out`,buttonAriaLabel:`Open the incredibly awesome profile menu`,imageUrl:``,showSlottedLinks:!0,showThemeToggle:!0,themeToggleAriaLabel:`Select a theme`,themeToggleTitle:`Theme`,themeToggleLightLabel:`Light`,themeToggleDarkLabel:`Dark`,themeToggleSystemLabel:`System`}},Q={},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{}`,...Q.parameters?.docs?.source}}},Ke=[`Demo`]})))()}$();export{Q as Demo,Ke as __namedExportsOrder,Ge as default};