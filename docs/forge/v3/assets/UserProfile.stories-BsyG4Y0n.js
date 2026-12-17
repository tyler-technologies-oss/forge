import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./runtime-N9L0juVZ.js";import{a as r,t as i}from"./lit-html-SpIZ5SkX.js";import{E as a,F as o,a as ee,o as te,s as ne}from"./iframe-DnyHkEGH.js";import{C as re,S as s,t as c,x as l}from"./dist-CPhmYI86.js";import{a as ie,d as u,p as d,r as f}from"./async-directive-Xbpu7J9W.js";import{n as p,t as m}from"./base-lit-element-CirN7HdX.js";import{s as h,x as g}from"./utils-B2Tk8obI.js";import{i as _,n as v,t as ae}from"./icon-B0VG7iXC.js";import{It as oe,Rt as se,Ut as ce,bt as le,n as ue,r as de,t as y,wt as fe}from"./tyler-icons-CVLe9PRD.js";import{p as b}from"./constants-jVWZdget.js";import{t as x}from"./decorate-2OK4V6AF.js";import{t as S}from"./icon-D_lNf1bi.js";import{n as pe,t as me}from"./divider-CNuOrN8I.js";import{t as he}from"./divider-B8_dwNwh.js";import{t as ge}from"./app-bar-BmuO2Nof.js";import{n as _e,t as ve}from"./icon-button-Dx2h0_Ll.js";import{t as ye}from"./icon-button-BVcooub0.js";import{i as be,n as xe,r as Se}from"./list-H9UrwufN.js";import{n as Ce,t as we}from"./popover-BmCfEp0b.js";import{t as Te}from"./popover-BYgxpA8O.js";import{n as Ee,t as De}from"./button-C0NscbH0.js";import{t as Oe}from"./button-Ce0foshy.js";import{a as ke,n as Ae,o as je}from"./avatar-C3s4Q9MV.js";import{n as Me,r as Ne,t as Pe}from"./toolbar-CklEits1.js";import{n as C}from"./when-Daf2bbVy.js";import{i as w,n as T,t as E}from"./ref-DxQt9h_e.js";import{a as Fe,i as Ie,n as Le,o as Re,r as ze,t as Be}from"./button-toggle-group-D48w3uaI.js";import{t as D}from"./profile-link-DChJE3cy.js";function Ve(){let e=window.localStorage.getItem(A);return M.includes(e)?e:`system`}function He(e){window.localStorage.setItem(A,e)}function O(){return window.matchMedia(`(prefers-color-scheme: dark)`).matches?`dark`:`light`}function k(e){let t=e===`system`?O():e;document.documentElement.setAttribute(j,t),He(e)}var A,j,M;function N(){return(N=e((()=>{A=`.forge-theme`,j=`data-forge-theme`,M=[`light`,`dark`,`system`]})))()}var P;function F(){return(F=e((()=>{P=`:host{--toggle-background:var(--forge-theme-surface-dim,#fafafa);display:contents}.title{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-heading1-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-heading1-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading1-font-size-scale,.875)));font-weight:var(--forge-typography-heading1-font-weight,500);line-height:var(--forge-typography-heading1-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading1-line-height-scale,1.125)));letter-spacing:var(--forge-typography-heading1-letter-spacing,.0178571em);text-transform:var(--forge-typography-heading1-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-heading1-text-decoration,inherit);text-decoration:var(--forge-typography-heading1-text-decoration,inherit);margin-block-end:var(--forge-spacing-xsmall,8px)}forge-button-toggle-group{--forge-button-toggle-group-height:32px;--forge-button-toggle-group-outline-width:0;--forge-button-toggle-group-shape:calc(var(--forge-shape-large,8px) * var(--forge-shape-factor,1))}forge-button-toggle-group::part(root){background-color:var(--toggle-background)}forge-button-toggle{--forge-button-toggle-color:var(--forge-theme-text-high,#000000de);--forge-button-toggle-selected-color:var(--forge-theme-text-high,#000000de);--forge-button-toggle-selected-background:var(--forge-theme-surface-bright,#fff);--forge-button-toggle-shape:calc(var(--forge-shape-large,8px) * var(--forge-shape-factor,1))}forge-button-toggle[selected]::part(root){position:relative}forge-button-toggle[selected]::part(root):before{content:"";border:1px solid var(--forge-theme-outline-low,#9e9e9e);border-radius:inherit;position:absolute;inset:0}:host(:state(light)){--toggle-background:var(--forge-theme-surface-container-minimum,#f5f5f5)}:host(:state(dark)){--toggle-background:var(--forge-theme-surface-container-low,#ebebeb)}`})))()}var I,L;function R(){return(R=e((()=>{a(),f(),c(),y(),p(),h(),N(),Ie(),Be(),S(),Re(),ze(),v(),F(),I=`forge-theme-toggle`,L=class extends m{static{this[re]=I}static{this[s]=[Le,Fe,ae]}static{_.define([ce,fe,se])}static{this.styles=o(P)}#e;#t;constructor(){super(),this.groupAriaLabel=`Select a theme`,this._theme=`system`,this.#t=window.matchMedia(`(prefers-color-scheme: dark)`),this.#n=r`<slot name="title" id="theme-toggle-title">Theme</slot>`,this.#r=r`<slot name="light-label" id="light-label-slot">Light</slot>`,this.#i=r`<slot name="dark-label" id="dark-label-slot">Dark</slot>`,this.#a=r`<slot name="system-label" id="system-label-slot">System</slot>`,this.#u=()=>{this._theme===`system`&&this.#s()},this.#e=this.attachInternals(),this._theme=Ve(),k(this._theme),this.#c()}connectedCallback(){super.connectedCallback(),this.#t.addEventListener(`change`,this.#u)}disconnectedCallback(){super.disconnectedCallback(),this.#t.removeEventListener(`change`,this.#u)}#n;#r;#i;#a;render(){return r`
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
    `}setTheme(e){this._theme=e,k(this._theme),this.#c()}#o(e){this._theme=e.detail,this.#s()}#s(){k(this._theme),this.#c(),this.#l(this._theme)}#c(){switch(this._theme){case`light`:g(this.#e,`light`,!0),g(this.#e,`dark`,!1);break;case`dark`:g(this.#e,`dark`,!0),g(this.#e,`light`,!1);break;case`system`:{let e=O();g(this.#e,`light`,e===`light`),g(this.#e,`dark`,e===`dark`);break}}}#l(e){let t=e===`system`?O():e,n=new CustomEvent(`forge-theme-toggle-update`,{bubbles:!0,composed:!0,cancelable:!0,detail:{theme:e,resolvedTheme:t}});this.dispatchEvent(n)}#u},x([d({attribute:`group-aria-label`})],L.prototype,`groupAriaLabel`,void 0),x([u()],L.prototype,`_theme`,void 0),l(I,L)})))()}function z(){return(z=e((()=>{b()})))()}function B(){return(B=e((()=>{c(),R(),z()})))()}var V;function H(){return(H=e((()=>{V=`:host{--_popover-avatar-background:var(--forge-avatar-background,var(--forge-theme-secondary-container-low,#fff8e1));--_popover-avatar-color:var(--forge-avatar-color,var(--forge-theme-on-secondary-container-low,#8a6804));display:contents}.sign-in-button{--forge-button-spacing:var(--forge-spacing-xsmall,8px);--forge-button-pill-padding-inline:var(--forge-spacing-xsmall,8px);--forge-button-outlined-color:var(--forge-theme-on-brand,#fff);--forge-button-outlined-border-color:var(--forge-theme-on-brand,#fff);--forge-button-outlined-background:color-mix(in srgb, var(--forge-theme-on-brand,#fff) 16%, transparent)}.user-info-container{gap:var(--forge-spacing-medium,16px);padding:var(--forge-spacing-medium,16px);grid-template-columns:56px 1fr;align-items:center;display:grid}.popover-avatar{--forge-avatar-size:56px;--forge-avatar-shape:calc(var(--forge-shape-extra-large,16px) * var(--forge-shape-factor,1));--forge-avatar-background:var(--_popover-avatar-background);--forge-avatar-color:var(--_popover-avatar-color)}.popover-avatar::part(root){font-size:calc(var(--forge-avatar-size) * .4)}.user-info{flex-direction:column;display:flex}.full-name{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-heading2-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-heading2-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading2-font-size-scale,1)));font-weight:var(--forge-typography-heading2-font-weight,500);line-height:var(--forge-typography-heading2-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading2-line-height-scale,1.25)));letter-spacing:var(--forge-typography-heading2-letter-spacing,.0125em);text-transform:var(--forge-typography-heading2-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-heading2-text-decoration,inherit);text-decoration:var(--forge-typography-heading2-text-decoration,inherit)}.email{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-body1-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-body1-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-body-font-size-scale,.875)));font-weight:var(--forge-typography-body1-font-weight,400);line-height:var(--forge-typography-body1-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-body-line-height-scale,1.125)));letter-spacing:var(--forge-typography-body1-letter-spacing,.0357143em);text-transform:var(--forge-typography-body1-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-body1-text-decoration,inherit);text-decoration:var(--forge-typography-body1-text-decoration,inherit)}.theme-toggle-container{padding:var(--forge-spacing-medium,16px)}.sign-out-button{--forge-button-color:var(--forge-theme-text-high,#000000de)}`})))()}var U,W;function G(){return(G=e((()=>{a(),f(),E(),c(),y(),p(),h(),Ae(),Oe(),he(),ye(),S(),xe(),Te(),Pe(),B(),N(),je(),Ee(),pe(),_e(),v(),be(),Ce(),Ne(),R(),H(),U=`forge-user-profile`,W=class extends m{static{this[re]=U}static{this[s]=[ke,De,me,ve,ae,Se,we,Me,L]}static{_.define([le,de])}static{this.styles=o(V)}#e;#t;#n;#r;#i;#a;#o;#s;#c;constructor(){super(),this.fullName=``,this.email=``,this.imageUrl=``,this.buttonLabel=`Open user profile`,this.themeToggle=!1,this.themeToggleAriaLabel=`Select a theme`,this.open=!1,this._signedIn=!1,this.#t=r`<slot name="link" id="link-slot"></slot>`,this.#n=r`<slot name="sign-in-button-text" id="sign-in-button-slot">Sign in</slot>`,this.#r=r`<slot name="sign-out-button-text" id="sign-out-button-slot">Sign Out</slot>`,this.#i=r`<slot name="theme-toggle-title" slot="title">Theme</slot>`,this.#a=r`<slot name="theme-toggle-light-label" slot="light-label">Light</slot>`,this.#o=r`<slot name="theme-toggle-dark-label" slot="dark-label">Dark</slot>`,this.#s=r`<slot name="theme-toggle-system-label" slot="system-label">System</slot>`,this.#c=T(),this.#e=this.attachInternals(),this._signedIn=this.fullName.trim().length>0}willUpdate(e){e.has(`open`)&&g(this.#e,`open`,this.open),e.has(`fullName`)&&(this._signedIn=this.fullName.trim().length>0)}get#l(){let e=this._slottedLinkNodes.length>0;return C(e,()=>r`<forge-list>${this.#t}</forge-list>`,()=>this.#t)}get#u(){return C(this.themeToggle,()=>r`
        <forge-divider></forge-divider>
        <div class="theme-toggle-container">
          <forge-theme-toggle ${w(this.#c)} .groupAriaLabel=${this.themeToggleAriaLabel}>
            ${this.#i} ${this.#a} ${this.#o} ${this.#s}
          </forge-theme-toggle>
        </div>
      `,()=>i)}get#d(){return this._signedIn?r`
          <forge-icon-button theme="app-bar" aria-label=${this.buttonLabel} id="popover-trigger">
            <forge-avatar .text=${this.fullName} .imageUrl=${this.imageUrl} id="button-avatar"></forge-avatar>
          </forge-icon-button>
        `:r`
          <forge-button variant="outlined" class="sign-in-button" pill @click=${this.#m}>
            <forge-icon name="account_outline" slot="start"></forge-icon>
            ${this.#n}
          </forge-button>
        `}get#f(){return r`
      <forge-toolbar inverted>
        <div slot="end">
          <forge-button class="sign-out-button" id="sign-out-button" @click=${this.#h}>
            ${this.#r}
            <forge-icon name="logout" external slot="end"></forge-icon>
          </forge-button>
        </div>
      </forge-toolbar>
    `}render(){return r`
      ${this.#d}
      ${C(this._signedIn,()=>r`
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
            ${C(this._slottedLinkNodes.length>0,()=>r`<forge-divider></forge-divider>`)} ${this.#l} ${this.#u}
            ${this.#f}
          </forge-popover>
        `)}
    `}setTheme(e){this.#c.value?this.#c.value.setTheme(e):k(e)}#p(e){this.open=e.detail.newState===`open`}#m(){let e=new Event(`forge-user-profile-sign-in`,{bubbles:!0,composed:!0});this.dispatchEvent(e)}#h(){let e=new Event(`forge-user-profile-sign-out`,{bubbles:!0,composed:!0});this.dispatchEvent(e)}#g(e){let t=e.target.name;[`link`,`sign-in-button-text`,`sign-out-button-text`].includes(t)&&this.requestUpdate()}},x([d({attribute:`full-name`})],W.prototype,`fullName`,void 0),x([d()],W.prototype,`email`,void 0),x([d({attribute:`image-url`})],W.prototype,`imageUrl`,void 0),x([d({attribute:`button-label`})],W.prototype,`buttonLabel`,void 0),x([d({type:Boolean,attribute:`theme-toggle`})],W.prototype,`themeToggle`,void 0),x([d({attribute:`theme-toggle-aria-label`})],W.prototype,`themeToggleAriaLabel`,void 0),x([d({type:Boolean})],W.prototype,`open`,void 0),x([u()],W.prototype,`_signedIn`,void 0),x([ie({slot:`link`,flatten:!0})],W.prototype,`_slottedLinkNodes`,void 0),l(U,W)})))()}function K(){return(K=e((()=>{b()})))()}function q(){return(q=e((()=>{c(),G(),K(),D()})))()}var J,Y,X,Ue,We,Ge,Ke,Z,qe,Q,Je;function $(){return($=e((()=>{n(),a(),E(),ne(),S(),y(),q(),D(),ge(),t(),{addons:J}=__STORYBOOK_MODULE_PREVIEW_API__,{action:Y}=__STORYBOOK_MODULE_ACTIONS__,X=J.getChannel(),Ue=Y(`forge-user-profile-sign-out`),We=Y(`forge-user-profile-sign-in`),_.define([oe,ue]),Ge=`forge-user-profile`,Ke=!1,Z=null,qe={title:`Components/User Profile`,render:e=>{let t=T();function n(e){Z=e.detail.theme,X.emit(te,e.detail.resolvedTheme)}function a(e){Z===`system`?Z=null:t.value&&t.value.setTheme(e?`dark`:`light`)}return Ke||=(X.on(ee,a),!0),r`<forge-app-bar theme-mode="scoped" title-text="Forge Extended">
      <forge-user-profile
        ${w(t)}
        @forge-user-profile-sign-in=${e=>We(e)}
        @forge-user-profile-sign-out=${e=>Ue(e)}
        @forge-theme-toggle-update=${n}
        slot="end"
        button-label="${e.buttonAriaLabel}"
        ?theme-toggle=${e.showThemeToggle}
        image-url="${e.imageUrl}"
        full-name="${e.fullName}"
        email="first.last@tylertech.com"
        theme-toggle-aria-label="${e.themeToggleAriaLabel}">
        ${e.showSlottedLinks?r`<forge-profile-link slot="link">
                <forge-icon slot="icon" name="settings"></forge-icon>
                <a href="http://www.google.com" target="_blank">Settings</a>
              </forge-profile-link>
              <forge-profile-link slot="link">
                <forge-icon slot="icon" name="account"></forge-icon>
                <a href="http://www.google.com" target="_blank">Profile</a>
              </forge-profile-link>`:i}
        ${e.signInButtonText.length?r`<span slot="sign-in-button-text">${e.signInButtonText}</span>`:``}
        ${e.signOutButtonText.length?r`<span slot="sign-out-button-text">${e.signOutButtonText}</span>`:``}
        ${e.themeToggleTitle.length?r`<span slot="theme-toggle-title">${e.themeToggleTitle}</span>`:``}
        ${e.themeToggleLightLabel.length?r`<span slot="theme-toggle-light-label">${e.themeToggleLightLabel}</span>`:``}
        ${e.themeToggleDarkLabel.length?r`<span slot="theme-toggle-dark-label">${e.themeToggleDarkLabel}</span>`:``}
        ${e.themeToggleSystemLabel.length?r`<span slot="theme-toggle-system-label">${e.themeToggleSystemLabel}</span>`:``}
      </forge-user-profile>
    </forge-app-bar>`},component:Ge,subcomponents:{"Profile Link":`forge-profile-link`},argTypes:{fullName:{control:`text`},signInButtonText:{control:`text`},signOutButtonText:{control:`text`},buttonAriaLabel:{control:`text`},imageUrl:{control:`text`},showSlottedLinks:{control:`boolean`},showThemeToggle:{control:`boolean`},themeToggleAriaLabel:{control:`text`},themeToggleTitle:{control:`text`},themeToggleLightLabel:{control:`text`},themeToggleDarkLabel:{control:`text`},themeToggleSystemLabel:{control:`text`}},args:{fullName:`First Last`,signInButtonText:`Sign in`,signOutButtonText:`Sign Out`,buttonAriaLabel:`Open the incredibly awesome profile menu`,imageUrl:``,showSlottedLinks:!0,showThemeToggle:!0,themeToggleAriaLabel:`Select a theme`,themeToggleTitle:`Theme`,themeToggleLightLabel:`Light`,themeToggleDarkLabel:`Dark`,themeToggleSystemLabel:`System`}},Q={},Je=[`Demo`],Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{}`,...Q.parameters?.docs?.source}}}})))()}$();export{Q as Demo,Je as __namedExportsOrder,qe as default};