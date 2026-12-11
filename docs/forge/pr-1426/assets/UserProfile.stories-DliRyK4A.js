import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{D as r,a as ee,o as te,s as i,v as a}from"./iframe-s2FRB1hL.js";import{M as o,N as s,j as c,t as l}from"./dist-CFa9tBi6.js";import{Ht as ne,Rt as re,an as ie,c as u,i as d,l as ae,n as f,t as p,u as oe,un as se,yn as ce}from"./icon-DG1rrujG.js";import{p as m}from"./constants-DvoRZrQD.js";import{a as le,d as h,p as g,r as ue}from"./async-directive-K4IQaTk_.js";import{n as _,t as v}from"./base-lit-element-D1ibeFAk.js";import{s as y,x as b}from"./utils-B2Tk8obI.js";import{t as x}from"./decorate-2OK4V6AF.js";import{t as S}from"./icon-CDMLJ8zR.js";import{n as de,t as fe}from"./button-C0sorSjF.js";import{n as pe}from"./button-BwaBw_VF.js";import{n as me,t as he}from"./icon-button-Ky_jaJsB.js";import{n as ge}from"./icon-button-BCc3tOdB.js";import{n as _e,t as ve}from"./popover-DFnX7NaK.js";import{t as ye}from"./popover-BVHJWr5i.js";import{n as be,t as xe}from"./divider-p7PLGhGD.js";import{n as Se}from"./divider-THvWNh3L.js";import{t as Ce}from"./app-bar-l6XRLjXu.js";import{i as we,n as Te,r as Ee}from"./list-ChhrnRya.js";import{a as De,n as Oe,o as ke}from"./avatar-BWmz2Uqk.js";import{n as Ae,r as je,t as Me}from"./toolbar-D-MBvgC_.js";import{n as C}from"./when-Daf2bbVy.js";import{i as w,n as T,t as E}from"./ref-CfHpASpH.js";import{a as Ne,i as Pe,n as Fe,o as Ie,r as Le,t as Re}from"./button-toggle-group-D7lwufAQ.js";import{t as D}from"./profile-link-C-Mp-YJX.js";function ze(){let e=window.localStorage.getItem(A);return M.includes(e)?e:`system`}function Be(e){window.localStorage.setItem(A,e)}function O(){return window.matchMedia(`(prefers-color-scheme: dark)`).matches?`dark`:`light`}function k(e){let t=e===`system`?O():e;document.documentElement.setAttribute(j,t),Be(e)}var A,j,M;function N(){return(N=e((()=>{A=`.forge-theme`,j=`data-forge-theme`,M=[`light`,`dark`,`system`]})))()}var P;function F(){return(F=e((()=>{P=`:host{--toggle-background:var(--forge-theme-surface-dim,#fafafa);display:contents}.title{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-heading1-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-heading1-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading1-font-size-scale,.875)));font-weight:var(--forge-typography-heading1-font-weight,500);line-height:var(--forge-typography-heading1-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading1-line-height-scale,1.125)));letter-spacing:var(--forge-typography-heading1-letter-spacing,.0178571em);text-transform:var(--forge-typography-heading1-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-heading1-text-decoration,inherit);text-decoration:var(--forge-typography-heading1-text-decoration,inherit);margin-block-end:var(--forge-spacing-xsmall,8px)}forge-button-toggle-group{--forge-button-toggle-group-height:32px;--forge-button-toggle-group-outline-width:0;--forge-button-toggle-group-shape:calc(var(--forge-shape-large,8px) * var(--forge-shape-factor,1))}forge-button-toggle-group::part(root){background-color:var(--toggle-background)}forge-button-toggle{--forge-button-toggle-color:var(--forge-theme-text-high,#000000de);--forge-button-toggle-selected-color:var(--forge-theme-text-high,#000000de);--forge-button-toggle-selected-background:var(--forge-theme-surface-bright,#fff);--forge-button-toggle-shape:calc(var(--forge-shape-large,8px) * var(--forge-shape-factor,1))}forge-button-toggle[selected]::part(root){position:relative}forge-button-toggle[selected]::part(root):before{content:"";border:1px solid var(--forge-theme-outline-low,#9e9e9e);border-radius:inherit;position:absolute;inset:0}:host(:state(light)){--toggle-background:var(--forge-theme-surface-container-minimum,#f5f5f5)}:host(:state(dark)){--toggle-background:var(--forge-theme-surface-container-low,#ebebeb)}`})))()}var I,L;function R(){return(R=e((()=>{a(),ue(),l(),u(),_(),y(),N(),Pe(),Re(),S(),Ie(),Le(),f(),F(),I=`forge-theme-toggle`,L=class extends v{static{this[s]=I}static{this[o]=[Fe,Ne,p]}static{d.define([ce,ne,se])}static{this.styles=r(P)}#e;#t;constructor(){super(),this.groupAriaLabel=`Select a theme`,this._theme=`system`,this.#t=window.matchMedia(`(prefers-color-scheme: dark)`),this.#n=t`<slot name="title" id="theme-toggle-title">Theme</slot>`,this.#r=t`<slot name="light-label" id="light-label-slot">Light</slot>`,this.#i=t`<slot name="dark-label" id="dark-label-slot">Dark</slot>`,this.#a=t`<slot name="system-label" id="system-label-slot">System</slot>`,this.#u=()=>{this._theme===`system`&&this.#s()},this.#e=this.attachInternals(),this._theme=ze(),k(this._theme),this.#c()}connectedCallback(){super.connectedCallback(),this.#t.addEventListener(`change`,this.#u)}disconnectedCallback(){super.disconnectedCallback(),this.#t.removeEventListener(`change`,this.#u)}#n;#r;#i;#a;render(){return t`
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
    `}setTheme(e){this._theme=e,k(this._theme),this.#c()}#o(e){this._theme=e.detail,this.#s()}#s(){k(this._theme),this.#c(),this.#l(this._theme)}#c(){switch(this._theme){case`light`:b(this.#e,`light`,!0),b(this.#e,`dark`,!1);break;case`dark`:b(this.#e,`dark`,!0),b(this.#e,`light`,!1);break;case`system`:{let e=O();b(this.#e,`light`,e===`light`),b(this.#e,`dark`,e===`dark`);break}}}#l(e){let t=e===`system`?O():e,n=new CustomEvent(`forge-theme-toggle-update`,{bubbles:!0,composed:!0,cancelable:!0,detail:{theme:e,resolvedTheme:t}});this.dispatchEvent(n)}#u},x([g({attribute:`group-aria-label`})],L.prototype,`groupAriaLabel`,void 0),x([h()],L.prototype,`_theme`,void 0),c(I,L)})))()}function z(){return(z=e((()=>{m()})))()}function B(){return(B=e((()=>{l(),R(),z()})))()}var V;function H(){return(H=e((()=>{V=`:host{--_popover-avatar-background:var(--forge-avatar-background,var(--forge-theme-secondary-container-low,#fff8e1));--_popover-avatar-color:var(--forge-avatar-color,var(--forge-theme-on-secondary-container-low,#8a6804));display:contents}.sign-in-button{--forge-button-spacing:var(--forge-spacing-xsmall,8px);--forge-button-pill-padding-inline:var(--forge-spacing-xsmall,8px);--forge-button-outlined-color:var(--forge-theme-on-brand,#fff);--forge-button-outlined-border-color:var(--forge-theme-on-brand,#fff);--forge-button-outlined-background:color-mix(in srgb, var(--forge-theme-on-brand,#fff) 16%, transparent)}.user-info-container{gap:var(--forge-spacing-medium,16px);padding:var(--forge-spacing-medium,16px);grid-template-columns:56px 1fr;align-items:center;display:grid}.popover-avatar{--forge-avatar-size:56px;--forge-avatar-shape:calc(var(--forge-shape-extra-large,16px) * var(--forge-shape-factor,1));--forge-avatar-background:var(--_popover-avatar-background);--forge-avatar-color:var(--_popover-avatar-color)}.popover-avatar::part(root){font-size:calc(var(--forge-avatar-size) * .4)}.user-info{flex-direction:column;display:flex}.full-name{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-heading2-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-heading2-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading2-font-size-scale,1)));font-weight:var(--forge-typography-heading2-font-weight,500);line-height:var(--forge-typography-heading2-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading2-line-height-scale,1.25)));letter-spacing:var(--forge-typography-heading2-letter-spacing,.0125em);text-transform:var(--forge-typography-heading2-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-heading2-text-decoration,inherit);text-decoration:var(--forge-typography-heading2-text-decoration,inherit)}.email{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-body1-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-body1-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-body-font-size-scale,.875)));font-weight:var(--forge-typography-body1-font-weight,400);line-height:var(--forge-typography-body1-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-body-line-height-scale,1.125)));letter-spacing:var(--forge-typography-body1-letter-spacing,.0357143em);text-transform:var(--forge-typography-body1-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-body1-text-decoration,inherit);text-decoration:var(--forge-typography-body1-text-decoration,inherit)}.theme-toggle-container{padding:var(--forge-spacing-medium,16px)}.sign-out-button{--forge-button-color:var(--forge-theme-text-high,#000000de)}`})))()}var U,W;function G(){return(G=e((()=>{a(),ue(),E(),l(),u(),_(),y(),Oe(),pe(),Se(),ge(),S(),Te(),ye(),Me(),B(),N(),ke(),de(),be(),me(),f(),we(),_e(),je(),R(),H(),U=`forge-user-profile`,W=class extends v{static{this[s]=U}static{this[o]=[De,fe,xe,he,p,Ee,ve,Ae,L]}static{d.define([re,oe])}static{this.styles=r(V)}#e;#t;#n;#r;#i;#a;#o;#s;#c;constructor(){super(),this.fullName=``,this.email=``,this.imageUrl=``,this.buttonLabel=`Open user profile`,this.themeToggle=!1,this.themeToggleAriaLabel=`Select a theme`,this.open=!1,this._signedIn=!1,this.#t=t`<slot name="link" id="link-slot"></slot>`,this.#n=t`<slot name="sign-in-button-text" id="sign-in-button-slot">Sign in</slot>`,this.#r=t`<slot name="sign-out-button-text" id="sign-out-button-slot">Sign Out</slot>`,this.#i=t`<slot name="theme-toggle-title" slot="title">Theme</slot>`,this.#a=t`<slot name="theme-toggle-light-label" slot="light-label">Light</slot>`,this.#o=t`<slot name="theme-toggle-dark-label" slot="dark-label">Dark</slot>`,this.#s=t`<slot name="theme-toggle-system-label" slot="system-label">System</slot>`,this.#c=T(),this.#e=this.attachInternals(),this._signedIn=this.fullName.trim().length>0}willUpdate(e){e.has(`open`)&&b(this.#e,`open`,this.open),e.has(`fullName`)&&(this._signedIn=this.fullName.trim().length>0)}get#l(){let e=this._slottedLinkNodes.length>0;return C(e,()=>t`<forge-list>${this.#t}</forge-list>`,()=>this.#t)}get#u(){return C(this.themeToggle,()=>t`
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
    `}setTheme(e){this.#c.value?this.#c.value.setTheme(e):k(e)}#p(e){this.open=e.detail.newState===`open`}#m(){let e=new Event(`forge-user-profile-sign-in`,{bubbles:!0,composed:!0});this.dispatchEvent(e)}#h(){let e=new Event(`forge-user-profile-sign-out`,{bubbles:!0,composed:!0});this.dispatchEvent(e)}#g(e){let t=e.target.name;[`link`,`sign-in-button-text`,`sign-out-button-text`].includes(t)&&this.requestUpdate()}},x([g({attribute:`full-name`})],W.prototype,`fullName`,void 0),x([g()],W.prototype,`email`,void 0),x([g({attribute:`image-url`})],W.prototype,`imageUrl`,void 0),x([g({attribute:`button-label`})],W.prototype,`buttonLabel`,void 0),x([g({type:Boolean,attribute:`theme-toggle`})],W.prototype,`themeToggle`,void 0),x([g({attribute:`theme-toggle-aria-label`})],W.prototype,`themeToggleAriaLabel`,void 0),x([g({type:Boolean})],W.prototype,`open`,void 0),x([h()],W.prototype,`_signedIn`,void 0),x([le({slot:`link`,flatten:!0})],W.prototype,`_slottedLinkNodes`,void 0),c(U,W)})))()}function K(){return(K=e((()=>{m()})))()}function q(){return(q=e((()=>{l(),G(),K(),D()})))()}var J,Y,X,Z,Ve,He,Ue,Q,We,$,Ge;function Ke(){return(Ke=e((()=>{a(),E(),i(),S(),u(),q(),D(),Ce(),{addons:J}=__STORYBOOK_MODULE_PREVIEW_API__,{action:Y}=__STORYBOOK_MODULE_ACTIONS__,X=J.getChannel(),Z=Y(`forge-user-profile-sign-out`),Ve=Y(`forge-user-profile-sign-in`),d.define([ie,ae]),He=`forge-user-profile`,Ue=!1,Q=null,We={title:`Components/User Profile`,render:e=>{let r=T();function i(e){Q=e.detail.theme,X.emit(te,e.detail.resolvedTheme)}function a(e){Q===`system`?Q=null:r.value&&r.value.setTheme(e?`dark`:`light`)}return Ue||=(X.on(ee,a),!0),t`<forge-app-bar theme-mode="scoped" title-text="Forge Extended">
      <forge-user-profile
        ${w(r)}
        @forge-user-profile-sign-in=${e=>Ve(e)}
        @forge-user-profile-sign-out=${e=>Z(e)}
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
    </forge-app-bar>`},component:He,subcomponents:{"Profile Link":`forge-profile-link`},argTypes:{fullName:{control:`text`},signInButtonText:{control:`text`},signOutButtonText:{control:`text`},buttonAriaLabel:{control:`text`},imageUrl:{control:`text`},showSlottedLinks:{control:`boolean`},showThemeToggle:{control:`boolean`},themeToggleAriaLabel:{control:`text`},themeToggleTitle:{control:`text`},themeToggleLightLabel:{control:`text`},themeToggleDarkLabel:{control:`text`},themeToggleSystemLabel:{control:`text`}},args:{fullName:`First Last`,signInButtonText:`Sign in`,signOutButtonText:`Sign Out`,buttonAriaLabel:`Open the incredibly awesome profile menu`,imageUrl:``,showSlottedLinks:!0,showThemeToggle:!0,themeToggleAriaLabel:`Select a theme`,themeToggleTitle:`Theme`,themeToggleLightLabel:`Light`,themeToggleDarkLabel:`Dark`,themeToggleSystemLabel:`System`}},$={},$.parameters={...$.parameters,docs:{...$.parameters?.docs,source:{originalSource:`{}`,...$.parameters?.docs?.source}}},Ge=[`Demo`]})))()}Ke();export{$ as Demo,Ge as __namedExportsOrder,We as default};