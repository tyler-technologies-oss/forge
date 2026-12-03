import{n as e,r as t}from"./rolldown-runtime-sJBDdmOt.js";import{a as n,t as r}from"./lit-html-SpIZ5SkX.js";import{D as i,a as ee,o as te,s as a,v as o}from"./iframe-DcieFa4R.js";import{M as ne,N as s,j as c,t as l}from"./dist-CFa9tBi6.js";import{Lt as re,Tn as ie,Vt as ae,cn as oe,hn as se,n as ce,r as le,t as u}from"./tyler-icons-ClJZKc2U.js";import{a as ue,d,p as f,r as p}from"./async-directive-BkJYB9O7.js";import{n as de,t as fe}from"./base-lit-element-Dsj9K3nn.js";import{s as m,x as h}from"./utils-B2Tk8obI.js";import{a as g,i as _,o as v,t as y}from"./icon-BYuyON_s.js";import{p as b}from"./constants-DvoRZrQD.js";import{t as x}from"./decorate-2OK4V6AF.js";import{n as pe,t as me}from"./divider-ClIN8I9y.js";import{t as he}from"./divider-BRmM8-mn.js";import{t as ge}from"./app-bar-DAlEdzyQ.js";import{n as _e,t as ve}from"./icon-button-BhIu1VYL.js";import{t as ye}from"./icon-button-DvRJtJg1.js";import{i as be,n as xe,r as Se}from"./list-TwIYxq7E.js";import{n as Ce,t as we}from"./popover-B-uU3md2.js";import{t as Te}from"./popover-UWCsWHTe.js";import{n as Ee,t as De}from"./button-DpZlrTyB.js";import{t as Oe}from"./button-CaQDs6Fw.js";import{a as ke,n as Ae,o as je}from"./avatar-CVm2LEqE.js";import{n as Me,r as Ne,t as Pe}from"./toolbar-4QBWI6V5.js";import{i as S,n as C,t as w}from"./ref-eP75NNyl.js";import{a as Fe,i as Ie,n as Le,o as Re,r as ze,t as Be}from"./button-toggle-group-Cyki2Stj.js";import{n as T}from"./when-Daf2bbVy.js";import{t as E}from"./profile-link-BqdZstYC.js";function Ve(){let e=window.localStorage.getItem(k);return j.includes(e)?e:`system`}function He(e){window.localStorage.setItem(k,e)}function D(){return window.matchMedia(`(prefers-color-scheme: dark)`).matches?`dark`:`light`}function O(e){let t=e===`system`?D():e;document.documentElement.setAttribute(A,t),He(e)}var k,A,j;function M(){return(M=e((()=>{k=`.forge-theme`,A=`data-forge-theme`,j=[`light`,`dark`,`system`]})))()}var N;function P(){return(P=e((()=>{N=`:host{--toggle-background:var(--forge-theme-surface-dim,#fafafa);display:contents}.title{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-heading1-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-heading1-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading1-font-size-scale,.875)));font-weight:var(--forge-typography-heading1-font-weight,500);line-height:var(--forge-typography-heading1-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading1-line-height-scale,1.125)));letter-spacing:var(--forge-typography-heading1-letter-spacing,.0178571em);text-transform:var(--forge-typography-heading1-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-heading1-text-decoration,inherit);text-decoration:var(--forge-typography-heading1-text-decoration,inherit);margin-block-end:var(--forge-spacing-xsmall,8px)}forge-button-toggle-group{--forge-button-toggle-group-height:32px;--forge-button-toggle-group-outline-width:0;--forge-button-toggle-group-shape:calc(var(--forge-shape-large,8px) * var(--forge-shape-factor,1))}forge-button-toggle-group::part(root){background-color:var(--toggle-background)}forge-button-toggle{--forge-button-toggle-color:var(--forge-theme-text-high,#000000de);--forge-button-toggle-selected-color:var(--forge-theme-text-high,#000000de);--forge-button-toggle-selected-background:var(--forge-theme-surface-bright,#fff);--forge-button-toggle-shape:calc(var(--forge-shape-large,8px) * var(--forge-shape-factor,1))}forge-button-toggle[selected]::part(root){position:relative}forge-button-toggle[selected]::part(root):before{content:"";border:1px solid var(--forge-theme-outline-low,#9e9e9e);border-radius:inherit;position:absolute;inset:0}:host(:state(light)){--toggle-background:var(--forge-theme-surface-container-minimum,#f5f5f5)}:host(:state(dark)){--toggle-background:var(--forge-theme-surface-container-low,#ebebeb)}`})))()}var F,I;function L(){return(L=e((()=>{o(),p(),l(),u(),de(),m(),M(),Ie(),Be(),y(),Re(),ze(),g(),P(),F=`forge-theme-toggle`,I=class extends fe{static{this[s]=F}static{this[ne]=[Le,Fe,_]}static{v.define([ie,ae,se])}static{this.styles=i(N)}#e;#t;constructor(){super(),this.groupAriaLabel=`Select a theme`,this._theme=`system`,this.#t=window.matchMedia(`(prefers-color-scheme: dark)`),this.#n=n`<slot name="title" id="theme-toggle-title">Theme</slot>`,this.#r=n`<slot name="light-label" id="light-label-slot">Light</slot>`,this.#i=n`<slot name="dark-label" id="dark-label-slot">Dark</slot>`,this.#a=n`<slot name="system-label" id="system-label-slot">System</slot>`,this.#u=()=>{this._theme===`system`&&this.#s()},this.#e=this.attachInternals(),this._theme=Ve(),O(this._theme),this.#c()}connectedCallback(){super.connectedCallback(),this.#t.addEventListener(`change`,this.#u)}disconnectedCallback(){super.disconnectedCallback(),this.#t.removeEventListener(`change`,this.#u)}#n;#r;#i;#a;render(){return n`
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
    `}setTheme(e){this._theme=e,O(this._theme),this.#c()}#o(e){this._theme=e.detail,this.#s()}#s(){O(this._theme),this.#c(),this.#l(this._theme)}#c(){switch(this._theme){case`light`:h(this.#e,`light`,!0),h(this.#e,`dark`,!1);break;case`dark`:h(this.#e,`dark`,!0),h(this.#e,`light`,!1);break;case`system`:{let e=D();h(this.#e,`light`,e===`light`),h(this.#e,`dark`,e===`dark`);break}}}#l(e){let t=e===`system`?D():e,n=new CustomEvent(`forge-theme-toggle-update`,{bubbles:!0,composed:!0,cancelable:!0,detail:{theme:e,resolvedTheme:t}});this.dispatchEvent(n)}#u},x([f({attribute:`group-aria-label`})],I.prototype,`groupAriaLabel`,void 0),x([d()],I.prototype,`_theme`,void 0),c(F,I)})))()}function R(){return(R=e((()=>{b()})))()}function z(){return(z=e((()=>{l(),L(),R()})))()}var B;function V(){return(V=e((()=>{B=`:host{--_popover-avatar-background:var(--forge-avatar-background,var(--forge-theme-secondary-container-low,#fff8e1));--_popover-avatar-color:var(--forge-avatar-color,var(--forge-theme-on-secondary-container-low,#8a6804));display:contents}.sign-in-button{--forge-button-spacing:var(--forge-spacing-xsmall,8px);--forge-button-pill-padding-inline:var(--forge-spacing-xsmall,8px);--forge-button-outlined-color:var(--forge-theme-on-brand,#fff);--forge-button-outlined-border-color:var(--forge-theme-on-brand,#fff);--forge-button-outlined-background:color-mix(in srgb, var(--forge-theme-on-brand,#fff) 16%, transparent)}.user-info-container{gap:var(--forge-spacing-medium,16px);padding:var(--forge-spacing-medium,16px);grid-template-columns:56px 1fr;align-items:center;display:grid}.popover-avatar{--forge-avatar-size:56px;--forge-avatar-shape:calc(var(--forge-shape-extra-large,16px) * var(--forge-shape-factor,1));--forge-avatar-background:var(--_popover-avatar-background);--forge-avatar-color:var(--_popover-avatar-color)}.popover-avatar::part(root){font-size:calc(var(--forge-avatar-size) * .4)}.user-info{flex-direction:column;display:flex}.full-name{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-heading2-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-heading2-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading2-font-size-scale,1)));font-weight:var(--forge-typography-heading2-font-weight,500);line-height:var(--forge-typography-heading2-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-heading2-line-height-scale,1.25)));letter-spacing:var(--forge-typography-heading2-letter-spacing,.0125em);text-transform:var(--forge-typography-heading2-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-heading2-text-decoration,inherit);text-decoration:var(--forge-typography-heading2-text-decoration,inherit)}.email{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-body1-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-body1-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-body-font-size-scale,.875)));font-weight:var(--forge-typography-body1-font-weight,400);line-height:var(--forge-typography-body1-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-body-line-height-scale,1.125)));letter-spacing:var(--forge-typography-body1-letter-spacing,.0357143em);text-transform:var(--forge-typography-body1-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-body1-text-decoration,inherit);text-decoration:var(--forge-typography-body1-text-decoration,inherit)}.theme-toggle-container{padding:var(--forge-spacing-medium,16px)}.sign-out-button{--forge-button-color:var(--forge-theme-text-high,#000000de)}`})))()}var H,U;function W(){return(W=e((()=>{o(),p(),w(),l(),u(),de(),m(),Ae(),Oe(),he(),ye(),y(),xe(),Te(),Pe(),z(),M(),je(),Ee(),pe(),_e(),g(),be(),Ce(),Ne(),L(),V(),H=`forge-user-profile`,U=class extends fe{static{this[s]=H}static{this[ne]=[ke,De,me,ve,_,Se,we,Me,I]}static{v.define([re,le])}static{this.styles=i(B)}#e;#t;#n;#r;#i;#a;#o;#s;#c;constructor(){super(),this.fullName=``,this.email=``,this.imageUrl=``,this.buttonLabel=`Open user profile`,this.themeToggle=!1,this.themeToggleAriaLabel=`Select a theme`,this.open=!1,this._signedIn=!1,this.#t=n`<slot name="link" id="link-slot"></slot>`,this.#n=n`<slot name="sign-in-button-text" id="sign-in-button-slot">Sign in</slot>`,this.#r=n`<slot name="sign-out-button-text" id="sign-out-button-slot">Sign Out</slot>`,this.#i=n`<slot name="theme-toggle-title" slot="title">Theme</slot>`,this.#a=n`<slot name="theme-toggle-light-label" slot="light-label">Light</slot>`,this.#o=n`<slot name="theme-toggle-dark-label" slot="dark-label">Dark</slot>`,this.#s=n`<slot name="theme-toggle-system-label" slot="system-label">System</slot>`,this.#c=C(),this.#e=this.attachInternals(),this._signedIn=this.fullName.trim().length>0}willUpdate(e){e.has(`open`)&&h(this.#e,`open`,this.open),e.has(`fullName`)&&(this._signedIn=this.fullName.trim().length>0)}get#l(){let e=this._slottedLinkNodes.length>0;return T(e,()=>n`<forge-list>${this.#t}</forge-list>`,()=>this.#t)}get#u(){return T(this.themeToggle,()=>n`
        <forge-divider></forge-divider>
        <div class="theme-toggle-container">
          <forge-theme-toggle ${S(this.#c)} .groupAriaLabel=${this.themeToggleAriaLabel}>
            ${this.#i} ${this.#a} ${this.#o} ${this.#s}
          </forge-theme-toggle>
        </div>
      `,()=>r)}get#d(){return this._signedIn?n`
          <forge-icon-button theme="app-bar" aria-label=${this.buttonLabel} id="popover-trigger">
            <forge-avatar .text=${this.fullName} .imageUrl=${this.imageUrl} id="button-avatar"></forge-avatar>
          </forge-icon-button>
        `:n`
          <forge-button variant="outlined" class="sign-in-button" pill @click=${this.#m}>
            <forge-icon name="account_outline" slot="start"></forge-icon>
            ${this.#n}
          </forge-button>
        `}get#f(){return n`
      <forge-toolbar inverted>
        <div slot="end">
          <forge-button class="sign-out-button" id="sign-out-button" @click=${this.#h}>
            ${this.#r}
            <forge-icon name="logout" external slot="end"></forge-icon>
          </forge-button>
        </div>
      </forge-toolbar>
    `}render(){return n`
      ${this.#d}
      ${T(this._signedIn,()=>n`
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
            ${T(this._slottedLinkNodes.length>0,()=>n`<forge-divider></forge-divider>`)} ${this.#l} ${this.#u}
            ${this.#f}
          </forge-popover>
        `)}
    `}setTheme(e){this.#c.value?this.#c.value.setTheme(e):O(e)}#p(e){this.open=e.detail.newState===`open`}#m(){let e=new Event(`forge-user-profile-sign-in`,{bubbles:!0,composed:!0});this.dispatchEvent(e)}#h(){let e=new Event(`forge-user-profile-sign-out`,{bubbles:!0,composed:!0});this.dispatchEvent(e)}#g(e){let t=e.target.name;[`link`,`sign-in-button-text`,`sign-out-button-text`].includes(t)&&this.requestUpdate()}},x([f({attribute:`full-name`})],U.prototype,`fullName`,void 0),x([f()],U.prototype,`email`,void 0),x([f({attribute:`image-url`})],U.prototype,`imageUrl`,void 0),x([f({attribute:`button-label`})],U.prototype,`buttonLabel`,void 0),x([f({type:Boolean,attribute:`theme-toggle`})],U.prototype,`themeToggle`,void 0),x([f({attribute:`theme-toggle-aria-label`})],U.prototype,`themeToggleAriaLabel`,void 0),x([f({type:Boolean})],U.prototype,`open`,void 0),x([d()],U.prototype,`_signedIn`,void 0),x([ue({slot:`link`,flatten:!0})],U.prototype,`_slottedLinkNodes`,void 0),c(H,U)})))()}function G(){return(G=e((()=>{b()})))()}function K(){return(K=e((()=>{l(),W(),G(),E()})))()}var Ue=t({Demo:()=>$,__namedExportsOrder:()=>qe,default:()=>Ke}),q,J,Y,X,Z,We,Ge,Q,Ke,$,qe;function Je(){return(Je=e((()=>{o(),w(),a(),y(),u(),K(),E(),ge(),{addons:q}=__STORYBOOK_MODULE_PREVIEW_API__,{action:J}=__STORYBOOK_MODULE_ACTIONS__,Y=q.getChannel(),X=J(`forge-user-profile-sign-out`),Z=J(`forge-user-profile-sign-in`),v.define([oe,ce]),We=`forge-user-profile`,Ge=!1,Q=null,Ke={title:`Components/User Profile`,render:e=>{let t=C();function i(e){Q=e.detail.theme,Y.emit(te,e.detail.resolvedTheme)}function a(e){Q===`system`?Q=null:t.value&&t.value.setTheme(e?`dark`:`light`)}return Ge||=(Y.on(ee,a),!0),n`<forge-app-bar theme-mode="scoped" title-text="Forge Extended">
      <forge-user-profile
        ${S(t)}
        @forge-user-profile-sign-in=${e=>Z(e)}
        @forge-user-profile-sign-out=${e=>X(e)}
        @forge-theme-toggle-update=${i}
        slot="end"
        button-label="${e.buttonAriaLabel}"
        ?theme-toggle=${e.showThemeToggle}
        image-url="${e.imageUrl}"
        full-name="${e.fullName}"
        email="first.last@tylertech.com"
        theme-toggle-aria-label="${e.themeToggleAriaLabel}">
        ${e.showSlottedLinks?n`<forge-profile-link slot="link">
                <forge-icon slot="icon" name="settings"></forge-icon>
                <a href="http://www.google.com" target="_blank">Settings</a>
              </forge-profile-link>
              <forge-profile-link slot="link">
                <forge-icon slot="icon" name="account"></forge-icon>
                <a href="http://www.google.com" target="_blank">Profile</a>
              </forge-profile-link>`:r}
        ${e.signInButtonText.length?n`<span slot="sign-in-button-text">${e.signInButtonText}</span>`:``}
        ${e.signOutButtonText.length?n`<span slot="sign-out-button-text">${e.signOutButtonText}</span>`:``}
        ${e.themeToggleTitle.length?n`<span slot="theme-toggle-title">${e.themeToggleTitle}</span>`:``}
        ${e.themeToggleLightLabel.length?n`<span slot="theme-toggle-light-label">${e.themeToggleLightLabel}</span>`:``}
        ${e.themeToggleDarkLabel.length?n`<span slot="theme-toggle-dark-label">${e.themeToggleDarkLabel}</span>`:``}
        ${e.themeToggleSystemLabel.length?n`<span slot="theme-toggle-system-label">${e.themeToggleSystemLabel}</span>`:``}
      </forge-user-profile>
    </forge-app-bar>`},component:We,subcomponents:{"Profile Link":`forge-profile-link`},argTypes:{fullName:{control:`text`},signInButtonText:{control:`text`},signOutButtonText:{control:`text`},buttonAriaLabel:{control:`text`},imageUrl:{control:`text`},showSlottedLinks:{control:`boolean`},showThemeToggle:{control:`boolean`},themeToggleAriaLabel:{control:`text`},themeToggleTitle:{control:`text`},themeToggleLightLabel:{control:`text`},themeToggleDarkLabel:{control:`text`},themeToggleSystemLabel:{control:`text`}},args:{fullName:`First Last`,signInButtonText:`Sign in`,signOutButtonText:`Sign Out`,buttonAriaLabel:`Open the incredibly awesome profile menu`,imageUrl:``,showSlottedLinks:!0,showThemeToggle:!0,themeToggleAriaLabel:`Select a theme`,themeToggleTitle:`Theme`,themeToggleLightLabel:`Light`,themeToggleDarkLabel:`Dark`,themeToggleSystemLabel:`System`}},$={},$.parameters={...$.parameters,docs:{...$.parameters?.docs,source:{originalSource:`{}`,...$.parameters?.docs?.source}}},qe=[`Demo`]})))()}export{Ue as n,Je as r,$ as t};