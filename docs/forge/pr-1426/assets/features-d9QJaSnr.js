import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{T as r,v as i,y as a}from"./iframe-D248Av3Q.js";import{N as o,t as s}from"./dist-CFa9tBi6.js";import{n as c,t as l}from"./tslib.es6-2OK4V6AF.js";import{At as ee,N as te,at as ne,ct as re,dt as ie,ft as ae,gt as oe,ht as se,it as ce,lt as le,mt as ue,on as de,ot as fe,pt as pe,qt as me,st as he,t as u,ut as ge}from"./tyler-icons-mvbLgpyE.js";import{Pt as _e,Vt as ve,an as d,jn as ye}from"./date-picker-CYbSwgMn.js";import{n as f,t as p}from"./consume-BHg1TYBx.js";import{c as be,d as m,h,p as g,r as _}from"./async-directive-CDibq2SV.js";import{_ as xe,a as v,i as Se,o as y,t as Ce}from"./static-html-6EpPF5W1.js";import{r as we,t as Te}from"./if-defined-B1ve8lTA.js";import{r as Ee,t as De}from"./live-klcQZVNd.js";import{C as Oe,D as b,E as x,O as S,S as ke,T as Ae,_ as je,a as Me,b as Ne,c as Pe,d as Fe,f as C,g as Ie,h as Le,i as w,l as Re,m as ze,n as Be,o as T,p as Ve,r as He,s as E,u as Ue,v as We,w as Ge,x as Ke,y as qe}from"./esm-D9qdPxn0.js";var D;function O(){return(O=e((()=>{i(),D=r`
  :host {
    display: contents;
  }
`})))()}var Je,k,A;function j(){return(j=e((()=>{c(),f(),y(),i(),_(),De(),O(),Be(),s(),k=`forge-rte-tool-button`,A=class extends a{constructor(){super(...arguments),this.label=`Tool`,this.disabled=!1,this.active=!1,this.noToggle=!1,this.controlsElement=null}static{Je=o}static{this[Je]=k}static{_e()}static{this.styles=D}connectedCallback(){super.connectedCallback(),this._toolbarFocus?.requestSync()}disconnectedCallback(){let e=this._toolbarFocus;super.disconnectedCallback(),e?.requestSync()}updated(e){super.updated(e),e.has(`disabled`)&&this._toolbarFocus?.requestSync(),e.has(`controlsElement`)&&this._iconButton&&`ariaControlsElements`in this._iconButton&&(this._iconButton.ariaControlsElements=this.controlsElement?[this.controlsElement]:null)}render(){return t`
      <forge-icon-button
        shape="squared"
        density="medium"
        ?toggle=${!this.noToggle}
        ?pressed=${!this.noToggle&&this.active}
        @forge-icon-button-toggle=${this._toggle}
        @click=${this.#t}
        @pointerdown=${this.#n}
        @keydown=${this.#r}
        ?disabled=${this.disabled}
        tabindex=${this.disabled?n:Ee(this.#e)}
        aria-label=${this.label}
        aria-keyshortcuts=${this.keyboardShortcut||``}>
        <forge-icon .name=${this.icon}></forge-icon>
        <forge-icon slot="on" .name=${this.icon}></forge-icon>
      </forge-icon-button>
    `}get#e(){return!this._toolbarFocus||this._toolbarFocus.isTabStop(this)?`0`:`-1`}focus(e){this._iconButton?.focus(e)}async _toggle(e){e.preventDefault(),this.dispatchEvent(new CustomEvent(`forge-rte-tool-toggle`,{detail:e.detail}))}#t(){this.noToggle&&this.dispatchEvent(new CustomEvent(`forge-rte-tool-toggle`,{detail:!1}))}#n(e){e.preventDefault()}#r(e){(e.key===` `||e.key===`Enter`)&&(e.preventDefault(),e.target.click())}},l([g()],A.prototype,`label`,void 0),l([g()],A.prototype,`icon`,void 0),l([g({type:Boolean})],A.prototype,`disabled`,void 0),l([g({type:Boolean})],A.prototype,`active`,void 0),l([g({attribute:`keyboard-shortcut`})],A.prototype,`keyboardShortcut`,void 0),l([g({type:Boolean,attribute:`no-toggle`})],A.prototype,`noToggle`,void 0),l([g({attribute:!1})],A.prototype,`controlsElement`,void 0),l([be(`forge-icon-button`)],A.prototype,`_iconButton`,void 0),l([m(),p({context:He,subscribe:!0})],A.prototype,`_toolbarFocus`,void 0),A=l([h(k)],A)})))()}var Ye,M,N;function P(){return(P=e((()=>{c(),f(),y(),u(),i(),_(),s(),S(),T(),O(),j(),M=`forge-rte-align`,N=class extends a{constructor(){super(...arguments),this.leftLabel=`Align Left`,this.centerLabel=`Align Center`,this.rightLabel=`Align Right`,this.justifyLabel=`Justify`,this.extensions=w.align}static{Ye=o}static{this[Ye]=M}static{d.define([fe,ce,he,ne])}static{this.styles=D}connectedCallback(){x(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(`left`)}
        label=${this.leftLabel}
        icon=${fe.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive({textAlign:`left`})}></forge-rte-tool-button>
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(`center`)}
        label=${this.centerLabel}
        icon=${ce.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive({textAlign:`center`})}></forge-rte-tool-button>
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(`right`)}
        label=${this.rightLabel}
        icon=${he.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive({textAlign:`right`})}></forge-rte-tool-button>
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(`justify`)}
        label=${this.justifyLabel}
        icon=${ne.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive({textAlign:`justify`})}></forge-rte-tool-button>
    `}async _toggle(e){try{let t=this._editorContext.isActive({textAlign:e}),n=this._editorContext.editor?.chain().focus().toggleTextAlign(e).run();n&&!t?this._editorContext.announce({left:`Left aligned`,center:`Center aligned`,right:`Right aligned`,justify:`Justified`}[e]):n||console.warn(`[RTE Align] Command execution failed for ${e}`)}catch(t){console.error(`[RTE Align] Error toggling ${e} alignment:`,t)}}},l([g({type:String,attribute:`left-label`})],N.prototype,`leftLabel`,void 0),l([g({type:String,attribute:`center-label`})],N.prototype,`centerLabel`,void 0),l([g({type:String,attribute:`right-label`})],N.prototype,`rightLabel`,void 0),l([g({type:String,attribute:`justify-label`})],N.prototype,`justifyLabel`,void 0),l([m(),p({context:b,subscribe:!0})],N.prototype,`_editorContext`,void 0),N=l([h(M)],N)})))()}var Xe,F,I;function L(){return(L=e((()=>{c(),f(),Ke(),y(),u(),i(),_(),s(),S(),T(),O(),j(),F=`forge-rte-bold`,I=class extends a{constructor(){super(...arguments),this.label=`Bold`,this.extensions=w.bold}static{Xe=o}static{this[Xe]=F}static{d.define(re)}static{this.styles=D}connectedCallback(){x(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${re.name}
        keyboard-shortcut="Control+B"
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(Ne.name)}></forge-rte-tool-button>
    `}async _toggle(e){try{let e=this._editorContext.isActive(Ne.name);if(this._editorContext.editor?.chain().focus().toggleBold().run()){let t=e?`Bold removed`:`Bold applied`;this._editorContext.announce(t)}else console.warn(`[RTE Bold] Command execution failed`)}catch(e){console.error(`[RTE Bold] Error toggling bold:`,e)}}},l([g({type:String})],I.prototype,`label`,void 0),l([m(),p({context:b,subscribe:!0})],I.prototype,`_editorContext`,void 0),I=l([h(F)],I)})))()}var Ze,R,z;function B(){return(B=e((()=>{c(),f(),Fe(),y(),u(),i(),_(),s(),S(),T(),O(),j(),R=`forge-rte-bullet-list`,z=class extends a{constructor(){super(...arguments),this.label=`Bullet List`,this.extensions=w[`bullet-list`]}static{Ze=o}static{this[Ze]=R}static{d.define(pe)}static{this.styles=D}connectedCallback(){x(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${pe.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(Re.name)}></forge-rte-tool-button>
    `}_toggle(e){try{let e=this._editorContext.isActive(Re.name);if(this._editorContext.editor?.chain().focus().toggleBulletList().run()){let t=e?`List removed`:`Bullet list`;this._editorContext.announce(t)}else console.warn(`[RTE BulletList] Command execution failed`)}catch(e){console.error(`[RTE BulletList] Error toggling bullet list:`,e)}}},l([g({type:String})],z.prototype,`label`,void 0),l([m(),p({context:b,subscribe:!0})],z.prototype,`_editorContext`,void 0),z=l([h(R)],z)})))()}var Qe,V,H;function $e(){return($e=e((()=>{c(),f(),Ve(),y(),u(),i(),_(),s(),S(),T(),O(),j(),V=`forge-rte-code`,H=class extends a{constructor(){super(...arguments),this.label=C.name,this.extensions=w.code}static{Qe=o}static{this[Qe]=V}static{d.define(te)}static{this.styles=D}connectedCallback(){x(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${te.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(C.name)}></forge-rte-tool-button>
    `}async _toggle(e){try{let e=this._editorContext.isActive(C.name);if(this._editorContext.editor?.chain().focus().toggleCode().run()){let t=e?`Code removed`:`Code applied`;this._editorContext.announce(t)}else console.warn(`[RTE Code] Command execution failed`)}catch(e){console.error(`[RTE Code] Error toggling code:`,e)}}},l([g({type:String})],H.prototype,`label`,void 0),l([m(),p({context:b,subscribe:!0})],H.prototype,`_editorContext`,void 0),H=l([h(V)],H)})))()}var et,U,W;function tt(){return(tt=e((()=>{c(),y(),i(),_(),O(),s(),U=`forge-rte-divider`,W=class extends a{static{et=o}static{this[et]=U}static{xe()}static{this.styles=[D,r`
      forge-divider {
        height: 24px;
      }
    `]}render(){return t`<forge-divider vertical part="forge-divider" exportparts="root:forge-divider-root"></forge-divider>`}},W=l([h(U)],W)})))()}var nt,rt,G;function it(){return(it=e((()=>{c(),f(),y(),u(),i(),_(),s(),S(),T(),O(),j(),rt=`forge-rte-heading`,G=class extends a{constructor(){super(...arguments),this.h1Label=`Heading 1`,this.h2Label=`Heading 2`,this.h3Label=`Heading 3`,this.extensions=w.heading}static{nt=o}static{this[nt]=rt}static{d.define([le,ge,ie])}static{this.styles=D}connectedCallback(){x(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(1)}
        label=${this.h1Label}
        icon=${le.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(`heading`,{level:1})}></forge-rte-tool-button>
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(2)}
        label=${this.h2Label}
        icon=${ge.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(`heading`,{level:2})}></forge-rte-tool-button>
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(3)}
        label=${this.h3Label}
        icon=${ie.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(`heading`,{level:3})}></forge-rte-tool-button>
    `}async _toggle(e){try{let t=this._editorContext.isActive(`heading`,{level:e});if(this._editorContext.editor?.chain().focus().toggleHeading({level:e}).run()){let n=t?`Paragraph style`:`Heading ${e}`;this._editorContext.announce(n)}else console.warn(`[RTE Heading] Command execution failed for level ${e}`)}catch(t){console.error(`[RTE Heading] Error toggling heading ${e}:`,t)}}},l([g({type:String,attribute:`h1-label`})],G.prototype,`h1Label`,void 0),l([g({type:String,attribute:`h2-label`})],G.prototype,`h2Label`,void 0),l([g({type:String,attribute:`h3-label`})],G.prototype,`h3Label`,void 0),l([m(),p({context:b,subscribe:!0})],G.prototype,`_editorContext`,void 0),G=l([h(rt)],G)})))()}var at,ot,K;function st(){return(st=e((()=>{c(),f(),We(),y(),u(),i(),_(),s(),S(),T(),O(),j(),ot=`forge-rte-italic`,K=class extends a{constructor(){super(...arguments),this.label=`Italic`,this.extensions=w.italic}static{at=o}static{this[at]=ot}static{d.define(ae)}static{this.styles=D}connectedCallback(){x(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${ae.name}
        keyboard-shortcut="Control+I"
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(qe.name)}></forge-rte-tool-button>
    `}_toggle(e){try{let e=this._editorContext.isActive(qe.name);if(this._editorContext.editor?.chain().focus().toggleItalic().run()){let t=e?`Italic removed`:`Italic applied`;this._editorContext.announce(t)}else console.warn(`[RTE Italic] Command execution failed`)}catch(e){console.error(`[RTE Italic] Error toggling italic:`,e)}}},l([g({type:String})],K.prototype,`label`,void 0),l([m(),p({context:b,subscribe:!0})],K.prototype,`_editorContext`,void 0),K=l([h(ot)],K)})))()}var ct,lt,q;function ut(){return(ut=e((()=>{c(),f(),Ae(),Pe(),y(),u(),i(),_(),Te(),S(),T(),O(),Oe(),s(),j(),lt=`forge-rte-link`,q=class extends a{constructor(){super(...arguments),this.label=`Link`,this.autoProtocol=!0,this.extensions=w.link,this._linkUrl=``,this._validationError=``,this._validationWarning=``,this._linkText=``,this._urlTouched=!1,this.#e=``,this.#t=``}static{ct=o}static{this[ct]=lt}static{d.define(ee),ve()}static{this.styles=[D,r`
      .link-popover {
        padding: var(--forge-spacing-medium);
        display: flex;
        flex-direction: column;
        gap: var(--forge-spacing-small);
        min-width: 320px;
      }

      .button-group {
        display: flex;
        gap: var(--forge-spacing-xsmall);
        justify-content: flex-end;
      }

      .warning-message {
        color: var(--forge-theme-warning, #b45309);
      }

      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border-width: 0;
      }
    `]}#e;#t;connectedCallback(){x(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}updated(e){e.has(`_popoverAnchor`)&&this._popoverAnchor&&this.updateComplete.then(()=>{requestAnimationFrame(()=>{let e=this._linkText?this._linkUrlInput:this._linkTextInput;e?.focus(),e?.select()})})}render(){let e=!!this._popoverAnchor&&this._editorContext.isActive(E.name);return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this.#p}
        label=${this.label}
        icon=${ee.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(E.name)}></forge-rte-tool-button>
      <forge-popover .arrow=${!0} .open=${!!this._popoverAnchor} .anchorElement=${this._popoverAnchor} @forge-popover-toggle=${this.#n}>
        <div class="link-popover">
          <forge-text-field density="small" label-position="block-start">
            <label for="link-text">Text to display</label>
            <input id="link-text" type="text" .value=${this._linkText} @input=${this.#i} @keydown=${this.#a} />
          </forge-text-field>
          <forge-text-field density="small" label-position="block-start" .invalid=${!!this._validationError}>
            <label for="link-url">URL</label>
            <input
              id="link-url"
              type="url"
              placeholder="https://example.com"
              .value=${this._linkUrl}
              @input=${this.#r}
              @keydown=${this.#a}
              @blur=${this.#o}
              aria-describedby=${we(this._validationError?`link-error`:void 0)}
              aria-invalid=${!!this._validationError} />
            ${this._validationError?t`<div id="link-error" slot="support-text">${this._validationError}</div>`:this._validationWarning?t`<div id="link-error" class="warning-message" slot="support-text">${this._validationWarning}</div>`:``}
          </forge-text-field>
          <!-- Kept permanently mounted so screen readers reliably announce content changes -->
          <div class="sr-only" role="alert" aria-atomic="true">${this._validationError}</div>
          <div class="sr-only" role="status" aria-atomic="true">${this._validationWarning}</div>
          <div class="button-group">
            <forge-button variant="tonal" @click=${this.#l} ?disabled=${!!this._validationError}>
              ${e?`Update`:`Apply`}
            </forge-button>
            ${e?t`<forge-button variant="outlined" @click=${this.#u}>Remove Link</forge-button>`:``}
            <forge-button variant="text" @click=${this.#d}>Cancel</forge-button>
          </div>
        </div>
      </forge-popover>
    `}#n(e){e.detail.newState===`closed`&&this.#f()}#r(e){this._linkUrl=e.target.value.trim(),this.#s()}#i(e){this._linkText=e.target.value}#a(e){e.key===`Enter`?(e.preventDefault(),this._validationError||this.#l()):e.key===`Escape`&&(e.preventDefault(),this.#d())}#o(){this._urlTouched=!0,this.#s()}#s(){if(!this._urlTouched||(this._validationError=``,!this._linkUrl))return;let e=2048;if(this._linkUrl.length>e){this._validationError=`URL too long (maximum ${e} characters)`;return}let t=this._linkUrl.toLowerCase().trim();for(let e of ke)if(t.startsWith(e)){this._validationError=`Invalid protocol. Only http and https URLs are allowed.`;return}try{let e=decodeURIComponent(t);for(let t of ke)if(e.startsWith(t)){this._validationError=`Invalid protocol detected. Only http and https URLs are allowed.`;return}}catch{this._validationError=`Invalid URL encoding`;return}let n=/[^\x00-\x7F]/.test(this._linkUrl),r=this._linkUrl.includes(`xn--`);if(n||r)this._validationWarning=`Warning: This URL contains international characters. Verify carefully to avoid phishing.`;else if(this._validationWarning=``,!/^(https?:\/\/)?([\w-]+(\.[\w-]+)+)(:\d+)?(\/[^\s]*|[?#][^\s]*)?$/.test(this._linkUrl)){this._validationError=`Please enter a valid URL (e.g., https://example.com)`;return}try{let e=this.#c(this._linkUrl),t=new URL(e);if(t.protocol!==`http:`&&t.protocol!==`https:`){this._validationError=`Invalid protocol. Only http and https URLs are allowed.`;return}}catch{this._validationError=`Please enter a valid URL (e.g., https://example.com)`}}#c(e){if(!e)return``;let t=e.trim();return this.autoProtocol&&!t.match(/^[a-zA-Z][a-zA-Z0-9+.-]*:/)?`https://${t}`:t}#l(){if(this._urlTouched=!0,this.#s(),!this._validationError)try{let e=this._editorContext.editor;if(!e)return;if(this._linkUrl){let t=this.#c(this._linkUrl),n=e.isActive(`link`),r=this._linkText!==this.#e,i=e.chain().focus(),a=!1;if(n){let{$head:n}=e.state.selection,a=e.schema.marks[E.name],o=Ge(n,a,{href:this.#t});if(r&&o){let e=this._linkText||t;i=i.insertContentAt(o,e,{updateSelection:!0}).setTextSelection({from:o.from,to:o.from+e.length})}}else{let{from:n,to:a}=e.state.selection;r&&(i=i.insertContentAt({from:n,to:a},this._linkText||t,{updateSelection:!0}).setTextSelection({from:n,to:n+(this._linkText||t).length}))}a=i.setLink({href:t}).run(),a?this._editorContext.announce(n?`Link updated`:`Link added`):console.warn(`[RTE Link] Failed to apply link`)}else e.chain().focus().unsetLink().run()?this._editorContext.announce(`Link removed`):console.warn(`[RTE Link] Failed to remove link`);this.#f()}catch(e){console.error(`[RTE Link] Error applying link:`,e),this.#f()}}#u(){try{this._editorContext.editor?.chain().focus().unsetLink().run()?this._editorContext.announce(`Link removed`):console.warn(`[RTE Link] Failed to remove link`),this.#f()}catch(e){console.error(`[RTE Link] Error removing link:`,e),this.#f()}}#d(){this.#f()}#f(){this._popoverAnchor=void 0,this._linkUrl=``,this._validationError=``,this._validationWarning=``,this._urlTouched=!1}async#p(e){let{x:t,y:n,height:r,width:i}=this.#m();this._popoverAnchor=new ye(t,n,i,r);let a=this._editorContext.editor;if(!a)return;let{href:o}=a?.getAttributes(`link`)??{};this._linkUrl=o??``,this.#t=this._linkUrl;let{from:s,to:c,$head:l}=a.state.selection;if(this._editorContext.isActive(`link`)){let e=a.schema.marks[E.name],t=Ge(l,e,{href:this.#t});this._linkText=t?a.state.doc.textBetween(t.from,t.to,` `):``}else this._linkText=a.state.doc.textBetween(s,c,` `);this.#e=this._linkText}#m(){let e=this._editorContext.editor?.state.selection;if(e&&e.$from&&e.$to){let t=this._editorContext.editor.view.coordsAtPos(e.$from.pos),n=this._editorContext.editor.view.coordsAtPos(e.$to.pos);return{x:t.left,y:t.top,width:n.left-t.left,height:t.bottom-t.top}}return{x:0,y:0,width:0,height:0}}},l([g({type:String})],q.prototype,`label`,void 0),l([g({type:Boolean,attribute:`auto-protocol`})],q.prototype,`autoProtocol`,void 0),l([m(),p({context:b,subscribe:!0})],q.prototype,`_editorContext`,void 0),l([m()],q.prototype,`_popoverAnchor`,void 0),l([m()],q.prototype,`_linkUrl`,void 0),l([m()],q.prototype,`_validationError`,void 0),l([m()],q.prototype,`_validationWarning`,void 0),l([m()],q.prototype,`_linkText`,void 0),l([m()],q.prototype,`_urlTouched`,void 0),l([be(`#link-text`,!0)],q.prototype,`_linkTextInput`,void 0),l([be(`#link-url`,!0)],q.prototype,`_linkUrlInput`,void 0),q=l([h(lt)],q)})))()}var dt,ft,J;function pt(){return(pt=e((()=>{c(),f(),Fe(),y(),u(),i(),_(),s(),S(),T(),O(),j(),ft=`forge-rte-ordered-list`,J=class extends a{constructor(){super(...arguments),this.label=`Ordered List`,this.extensions=w[`ordered-list`]}static{dt=o}static{this[dt]=ft}static{d.define(ue)}static{this.styles=D}connectedCallback(){x(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${ue.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(Ue.name)}></forge-rte-tool-button>
    `}_toggle(e){try{let e=this._editorContext.isActive(Ue.name);if(this._editorContext.editor?.chain().focus().toggleOrderedList().run()){let t=e?`List removed`:`Numbered list`;this._editorContext.announce(t)}else console.warn(`[RTE OrderedList] Command execution failed`)}catch(e){console.error(`[RTE OrderedList] Error toggling ordered list:`,e)}}},l([g({type:String})],J.prototype,`label`,void 0),l([m(),p({context:b,subscribe:!0})],J.prototype,`_editorContext`,void 0),J=l([h(ft)],J)})))()}var mt,ht,Y;function X(){return(X=e((()=>{c(),f(),Ie(),y(),u(),i(),_(),s(),S(),T(),O(),j(),ht=`forge-rte-underline`,Y=class extends a{constructor(){super(...arguments),this.label=`Underline`,this.extensions=w.underline}static{mt=o}static{this[mt]=ht}static{d.define(oe)}static{this.styles=D}connectedCallback(){x(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${oe.name}
        keyboard-shortcut="Control+U"
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(je.name)}></forge-rte-tool-button>
    `}_toggle(e){try{let e=this._editorContext.isActive(je.name);if(this._editorContext.editor?.chain().focus().toggleUnderline().run()){let t=e?`Underline removed`:`Underline applied`;this._editorContext.announce(t)}else console.warn(`[RTE Underline] Command execution failed`)}catch(e){console.error(`[RTE Underline] Error toggling underline:`,e)}}},l([g({type:String})],Y.prototype,`label`,void 0),l([m(),p({context:b,subscribe:!0})],Y.prototype,`_editorContext`,void 0),Y=l([h(ht)],Y)})))()}var gt,_t,Z;function vt(){return(vt=e((()=>{c(),f(),Le(),y(),u(),i(),_(),s(),S(),T(),O(),j(),_t=`forge-rte-strike`,Z=class extends a{constructor(){super(...arguments),this.label=`Strikethrough`,this.extensions=w.strike}static{gt=o}static{this[gt]=_t}static{d.define(se)}static{this.styles=D}connectedCallback(){x(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${se.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(ze.name)}></forge-rte-tool-button>
    `}async _toggle(e){try{let e=this._editorContext.isActive(ze.name);if(this._editorContext.editor?.chain().focus().toggleStrike().run()){let t=e?`Strikethrough removed`:`Strikethrough applied`;this._editorContext.announce(t)}else console.warn(`[RTE Strike] Command execution failed`)}catch(e){console.error(`[RTE Strike] Error toggling strike:`,e)}}},l([g({type:String})],Z.prototype,`label`,void 0),l([m(),p({context:b,subscribe:!0})],Z.prototype,`_editorContext`,void 0),Z=l([h(_t)],Z)})))()}var yt,bt,Q;function xt(){return(xt=e((()=>{c(),f(),y(),u(),i(),_(),S(),T(),O(),s(),j(),bt=`forge-rte-undo-redo`,Q=class extends a{constructor(){super(...arguments),this.undoLabel=`Undo`,this.redoLabel=`Redo`,this.extensions=w[`undo-redo`]}static{yt=o}static{this[yt]=bt}static{d.define([de,me])}static{this.styles=D}connectedCallback(){x(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        no-toggle
        @forge-rte-tool-toggle=${this.#n}
        label=${this.undoLabel}
        icon=${de.name}
        keyboard-shortcut="Control+Z"
        .controlsElement=${this._editorContext.controlsElement}
        ?disabled=${!this._editorContext.isEditable()||!this.#e()}></forge-rte-tool-button>
      <forge-rte-tool-button
        no-toggle
        @forge-rte-tool-toggle=${this.#r}
        label=${this.redoLabel}
        icon=${me.name}
        keyboard-shortcut="Control+Shift+Z"
        .controlsElement=${this._editorContext.controlsElement}
        ?disabled=${!this._editorContext.isEditable()||!this.#t()}></forge-rte-tool-button>
    `}#e(){let e=this._editorContext.editor;return!!e&&!e.isDestroyed&&!!e.can().undo()}#t(){let e=this._editorContext.editor;return!!e&&!e.isDestroyed&&!!e.can().redo()}#n(){try{this._editorContext.editor?.chain().focus().undo().run()?this._editorContext.announce(`Undo`):console.warn(`[RTE UndoRedo] Undo command execution failed`)}catch(e){console.error(`[RTE UndoRedo] Error executing undo:`,e)}}#r(){try{this._editorContext.editor?.chain().focus().redo().run()?this._editorContext.announce(`Redo`):console.warn(`[RTE UndoRedo] Redo command execution failed`)}catch(e){console.error(`[RTE UndoRedo] Error executing redo:`,e)}}},l([g({type:String,attribute:`undo-label`})],Q.prototype,`undoLabel`,void 0),l([g({type:String,attribute:`redo-label`})],Q.prototype,`redoLabel`,void 0),l([m(),p({context:b,subscribe:!0})],Q.prototype,`_editorContext`,void 0),Q=l([h(bt)],Q)})))()}var St,Ct,wt,$;function Tt(){return(Tt=e((()=>{c(),i(),Ce(),_(),s(),O(),T(),L(),st(),X(),vt(),B(),pt(),it(),P(),xt(),tt(),Ct=`forge-rte-standard-tools`,wt=e=>{let t=Se(`forge-rte-${e}`);return v`<${t}></${t}>`},$=class extends a{static{St=o}static{this[St]=Ct}static{this.styles=D}render(){return v`${Me.map((e,t)=>v`${t?v`<forge-rte-divider></forge-rte-divider>`:``}${e.map(wt)}`)}`}},$=l([h(Ct)],$)})))()}function Et(){return(Et=e((()=>{s(),P(),L(),B(),$e(),tt(),it(),st(),ut(),pt(),Tt(),vt(),j(),X(),xt()})))()}export{Et as t};