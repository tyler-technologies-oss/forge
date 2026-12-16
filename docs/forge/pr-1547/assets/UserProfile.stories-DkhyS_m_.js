import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{D as r,a as ee,o as te,s as i,v as a}from"./iframe-D6Owa74k.js";import{C as o,S as s,t as c,x as l}from"./dist-BowM7DYC.js";import{a as ne,d as re,p as u,r as d}from"./async-directive-M9N1ohPW.js";import{n as ie,t as f}from"./base-lit-element-CCKpwq0s.js";import{s as p,x as m}from"./utils-B2Tk8obI.js";import{i as h,n as g,t as _}from"./icon-oCyUuyVL.js";import{Bt as ae,Ct as oe,Dt as se,Ht as ce,n as le,qt as ue,r as de,t as v}from"./tyler-icons-DG82bFJD.js";import{p as y}from"./constants-BmKBQmDZ.js";import{t as b}from"./decorate-2OK4V6AF.js";import{t as x}from"./icon-CNXCdE-F.js";import{n as fe,t as pe}from"./divider-DBv16BOx.js";import{t as me}from"./divider-DuoFJFGh.js";import{t as he}from"./app-bar-B7_xEsnv.js";import{n as ge,t as _e}from"./icon-button-CXh-ZdvY.js";import{t as ve}from"./icon-button-ENZTfGdx.js";import{i as ye,n as be,r as xe}from"./list-BiPnoZw7.js";import{n as Se,t as Ce}from"./popover-5FfIX-3F.js";import{t as we}from"./popover-BwcQBNCK.js";import{n as Te,t as Ee}from"./button-C3yDosji.js";import{t as De}from"./button-DaBuZtML.js";import{a as Oe,n as ke,o as Ae}from"./avatar-DKepCOKS.js";import{n as je,r as Me,t as Ne}from"./toolbar-BPcPBYuv.js";import{n as S}from"./when-Daf2bbVy.js";import{i as C,n as w,t as T}from"./ref-Hyh9e2kY.js";import{a as Pe,i as Fe,n as Ie,o as Le,r as Re,t as ze}from"./button-toggle-group-DqIUNS4g.js";import{t as E}from"./profile-link-Y7jUR6g6.js";function Be(){let e=window.localStorage.getItem(k);return j.includes(e)?e:`system`}function Ve(e){window.localStorage.setItem(k,e)}function D(){return window.matchMedia(`(prefers-color-scheme: dark)`).matches?`dark`:`light`}function O(e){let t=e===`system`?D():e;document.documentElement.setAttribute(A,t),Ve(e)}var k,A,j;function M(){return(M=e((()=>{k=`.forge-theme`,A=`data-forge-theme`,j=[`light`,`dark`,`system`]})))()}var N;function P(){return(P=e((()=>{N=`:host{--toggle-background:var(--forge-theme-surface-dim,#fafafa);display:contents}.title{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-heading1-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-heading1-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading1-font-size-scale,.875)));font-weight:var(--forge-typography-heading1-font-weight,500);line-height:var(--forge-typography-heading1-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading1-line-height-scale,1.125)));letter-spacing:var(--forge-typography-heading1-letter-spacing,.0178571em);text-transform:var(--forge-typography-heading1-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-heading1-text-decoration,inherit);text-decoration:var(--forge-typography-heading1-text-decoration,inherit);margin-block-end:var(--forge-spacing-xsmall,8px)}forge-button-toggle-group{--forge-button-toggle-group-height:32px;--forge-button-toggle-group-outline-width:0;--forge-button-toggle-group-shape:calc(var(--forge-shape-large,8px) * var(--forge-shape-factor,1))}forge-button-toggle-group::part(root){background-color:var(--toggle-background)}forge-button-toggle{--forge-button-toggle-color:var(--forge-theme-text-high,#000000de);--forge-button-toggle-selected-color:var(--forge-theme-text-high,#000000de);--forge-button-toggle-selected-background:var(--forge-theme-surface-bright,#fff);--forge-button-toggle-shape:calc(var(--forge-shape-large,8px) * var(--forge-shape-factor,1))}forge-button-toggle[selected]::part(root){position:relative}forge-button-toggle[selected]::part(root):before{content:"";border:1px solid var(--forge-theme-outline-low,#9e9e9e);border-radius:inherit;position:absolute;inset:0}:host(:state(light)){--toggle-background:var(--forge-theme-surface-container-minimum,#f5f5f5)}:host(:state(dark)){--toggle-background:var(--forge-theme-surface-container-low,#ebebeb)}`})))()}var F,I;function L(){return(L=e((()=>{a(),d(),c(),v(),ie(),p(),M(),Fe(),ze(),x(),Le(),Re(),g(),P(),F=`forge-theme-toggle`,I=class extends f{static{this[o]=F}static{this[s]=[Ie,Pe,_]}static{h.define([ue,se,ce])}static{this.styles=r(N)}#e;#t;constructor(){super(),this.groupAriaLabel=`Select a theme`,this._theme=`system`,this.#t=window.matchMedia(`(prefers-color-scheme: dark)`),this.#n=t`<slot name="title" id="theme-toggle-title">Theme</slot>`,this.#r=t`<slot name="light-label" id="light-label-slot">Light</slot>`,this.#i=t`<slot name="dark-label" id="dark-label-slot">Dark</slot>`,this.#a=t`<slot name="system-label" id="system-label-slot">System</slot>`,this.#u=()=>{this._theme===`system`&&this.#s()},this.#e=this.attachInternals(),this._theme=Be(),O(this._theme),this.#c()}connectedCallback(){super.connectedCallback(),this.#t.addEventListener(`change`,this.#u)}disconnectedCallback(){super.disconnectedCallback(),this.#t.removeEventListener(`change`,this.#u)}#n;#r;#i;#a;render(){return t`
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
    `}setTheme(e){this._theme=e,O(this._theme),this.#c()}#o(e){this._theme=e.detail,this.#s()}#s(){O(this._theme),this.#c(),this.#l(this._theme)}#c(){switch(this._theme){case`light`:m(this.#e,`light`,!0),m(this.#e,`dark`,!1);break;case`dark`:m(this.#e,`dark`,!0),m(this.#e,`light`,!1);break;case`system`:{let e=D();m(this.#e,`light`,e===`light`),m(this.#e,`dark`,e===`dark`);break}}}#l(e){let t=e===`system`?D():e,n=new CustomEvent(`forge-theme-toggle-update`,{bubbles:!0,composed:!0,cancelable:!0,detail:{theme:e,resolvedTheme:t}});this.dispatchEvent(n)}#u},b([u({attribute:`group-aria-label`})],I.prototype,`groupAriaLabel`,void 0),b([re()],I.prototype,`_theme`,void 0),l(F,I)})))()}function R(){return(R=e((()=>{y()})))()}function z(){return(z=e((()=>{c(),L(),R()})))()}var B;function V(){return(V=e((()=>{B=`:host{--_popover-avatar-background:var(--forge-avatar-background,var(--forge-theme-secondary-container-low,#fff8e1));--_popover-avatar-color:var(--forge-avatar-color,var(--forge-theme-on-secondary-container-low,#8a6804));display:contents}.sign-in-button{--forge-button-spacing:var(--forge-spacing-xsmall,8px);--forge-button-pill-padding-inline:var(--forge-spacing-xsmall,8px);--forge-button-outlined-color:var(--forge-theme-on-brand,#fff);--forge-button-outlined-border-color:var(--forge-theme-on-brand,#fff);--forge-button-outlined-background:color-mix(in srgb, var(--forge-theme-on-brand,#fff) 16%, transparent)}.user-info-container{gap:var(--forge-spacing-medium,16px);padding:var(--forge-spacing-medium,16px);grid-template-columns:56px 1fr;align-items:center;display:grid}.popover-avatar{--forge-avatar-size:56px;--forge-avatar-shape:calc(var(--forge-shape-extra-large,16px) * var(--forge-shape-factor,1));--forge-avatar-background:var(--_popover-avatar-background);--forge-avatar-color:var(--_popover-avatar-color)}.popover-avatar::part(root){font-size:calc(var(--forge-avatar-size) * .4)}.user-info{flex-direction:column;display:flex}.full-name{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-heading2-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-heading2-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading2-font-size-scale,1)));font-weight:var(--forge-typography-heading2-font-weight,500);line-height:var(--forge-typography-heading2-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading2-line-height-scale,1.25)));letter-spacing:var(--forge-typography-heading2-letter-spacing,.0125em);text-transform:var(--forge-typography-heading2-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-heading2-text-decoration,inherit);text-decoration:var(--forge-typography-heading2-text-decoration,inherit)}.email{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-body1-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-body1-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-body-font-size-scale,.875)));font-weight:var(--forge-typography-body1-font-weight,400);line-height:var(--forge-typography-body1-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-body-line-height-scale,1.125)));letter-spacing:var(--forge-typography-body1-letter-spacing,.0357143em);text-transform:var(--forge-typography-body1-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-body1-text-decoration,inherit);text-decoration:var(--forge-typography-body1-text-decoration,inherit)}.theme-toggle-container{padding:var(--forge-spacing-medium,16px)}.sign-out-button{--forge-button-color:var(--forge-theme-text-high,#000000de)}`})))()}var H,U;function W(){return(W=e((()=>{a(),d(),T(),c(),v(),ie(),p(),ke(),De(),me(),ve(),x(),be(),we(),Ne(),z(),M(),Ae(),Te(),fe(),ge(),g(),ye(),Se(),Me(),L(),V(),H=`forge-user-profile`,U=class extends f{static{this[o]=H}static{this[s]=[Oe,Ee,pe,_e,_,xe,Ce,je,I]}static{h.define([oe,de])}static{this.styles=r(B)}#e;#t;#n;#r;#i;#a;#o;#s;#c;constructor(){super(),this.fullName=``,this.email=``,this.imageUrl=``,this.buttonLabel=`Open user profile`,this.themeToggle=!1,this.themeToggleAriaLabel=`Select a theme`,this.open=!1,this._signedIn=!1,this.#t=t`<slot name="link" id="link-slot"></slot>`,this.#n=t`<slot name="sign-in-button-text" id="sign-in-button-slot">Sign in</slot>`,this.#r=t`<slot name="sign-out-button-text" id="sign-out-button-slot">Sign Out</slot>`,this.#i=t`<slot name="theme-toggle-title" slot="title">Theme</slot>`,this.#a=t`<slot name="theme-toggle-light-label" slot="light-label">Light</slot>`,this.#o=t`<slot name="theme-toggle-dark-label" slot="dark-label">Dark</slot>`,this.#s=t`<slot name="theme-toggle-system-label" slot="system-label">System</slot>`,this.#c=w(),this.#e=this.attachInternals(),this._signedIn=this.fullName.trim().length>0}willUpdate(e){e.has(`open`)&&m(this.#e,`open`,this.open),e.has(`fullName`)&&(this._signedIn=this.fullName.trim().length>0)}get#l(){let e=this._slottedLinkNodes.length>0;return S(e,()=>t`<forge-list>${this.#t}</forge-list>`,()=>this.#t)}get#u(){return S(this.themeToggle,()=>t`
        <forge-divider></forge-divider>
        <div class="theme-toggle-container">
          <forge-theme-toggle ${C(this.#c)} .groupAriaLabel=${this.themeToggleAriaLabel}>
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
      ${S(this._signedIn,()=>t`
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
            ${S(this._slottedLinkNodes.length>0,()=>t`<forge-divider></forge-divider>`)} ${this.#l} ${this.#u}
            ${this.#f}
          </forge-popover>
        `)}
    `}setTheme(e){this.#c.value?this.#c.value.setTheme(e):O(e)}#p(e){this.open=e.detail.newState===`open`}#m(){let e=new Event(`forge-user-profile-sign-in`,{bubbles:!0,composed:!0});this.dispatchEvent(e)}#h(){let e=new Event(`forge-user-profile-sign-out`,{bubbles:!0,composed:!0});this.dispatchEvent(e)}#g(e){let t=e.target.name;[`link`,`sign-in-button-text`,`sign-out-button-text`].includes(t)&&this.requestUpdate()}},b([u({attribute:`full-name`})],U.prototype,`fullName`,void 0),b([u()],U.prototype,`email`,void 0),b([u({attribute:`image-url`})],U.prototype,`imageUrl`,void 0),b([u({attribute:`button-label`})],U.prototype,`buttonLabel`,void 0),b([u({type:Boolean,attribute:`theme-toggle`})],U.prototype,`themeToggle`,void 0),b([u({attribute:`theme-toggle-aria-label`})],U.prototype,`themeToggleAriaLabel`,void 0),b([u({type:Boolean})],U.prototype,`open`,void 0),b([re()],U.prototype,`_signedIn`,void 0),b([ne({slot:`link`,flatten:!0})],U.prototype,`_slottedLinkNodes`,void 0),l(H,U)})))()}function G(){return(G=e((()=>{y()})))()}function K(){return(K=e((()=>{c(),W(),G(),E()})))()}var q,J,Y,X,He,Ue,We,Z,Ge,Q,Ke;function $(){return($=e((()=>{a(),T(),i(),x(),v(),K(),E(),he(),{addons:q}=__STORYBOOK_MODULE_PREVIEW_API__,{action:J}=__STORYBOOK_MODULE_ACTIONS__,Y=q.getChannel(),X=J(`forge-user-profile-sign-out`),He=J(`forge-user-profile-sign-in`),h.define([ae,le]),Ue=`forge-user-profile`,We=!1,Z=null,Ge={title:`Components/User Profile`,render:e=>{let r=w();function i(e){Z=e.detail.theme,Y.emit(te,e.detail.resolvedTheme)}function a(e){Z===`system`?Z=null:r.value&&r.value.setTheme(e?`dark`:`light`)}return We||=(Y.on(ee,a),!0),t`<forge-app-bar theme-mode="scoped" title-text="Forge Extended">
      <forge-user-profile
        ${C(r)}
        @forge-user-profile-sign-in=${e=>He(e)}
        @forge-user-profile-sign-out=${e=>X(e)}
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