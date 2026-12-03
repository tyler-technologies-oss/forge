import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{T as r,v as i,y as a}from"./iframe-DcieFa4R.js";import{N as o,t as s}from"./dist-CFa9tBi6.js";import{n as c,t as l}from"./tslib.es6-2OK4V6AF.js";import{F as ee,It as te,_t as ne,bt as re,dt as ie,ft as ae,gt as oe,ht as se,lt as ce,mt as le,pt as ue,t as u,tn as de,ut as fe,vt as pe,xt as me,yn as he,yt as ge}from"./tyler-icons-ClJZKc2U.js";import{Pt as _e,Vt as ve,an as d,jn as ye}from"./date-picker-Bf_24qXO.js";import{n as f,t as p}from"./consume-BHg1TYBx.js";import{c as be,d as m,h,p as g,r as _}from"./async-directive-BkJYB9O7.js";import{_ as xe,a as v,i as Se,o as y,t as Ce}from"./static-html-DLyOoflO.js";import{r as we,t as Te}from"./if-defined-B1ve8lTA.js";import{r as Ee,t as De}from"./live-b7GArkBt.js";import{C as Oe,D as b,E as x,S as ke,T as Ae,_ as je,a as Me,b as Ne,c as Pe,d as Fe,f as Ie,g as Le,h as Re,i as S,l as ze,m as Be,n as Ve,o as C,p as He,r as Ue,s as w,u as We,v as Ge,w as Ke,x as qe,y as Je}from"./esm-Bria3Eer.js";var T;function E(){return(E=e((()=>{i(),T=r`
  :host {
    display: contents;
  }
`})))()}var Ye,D,O;function k(){return(k=e((()=>{c(),f(),y(),i(),_(),De(),E(),Ve(),s(),D=`forge-rte-tool-button`,O=class extends a{constructor(){super(...arguments),this.label=`Tool`,this.disabled=!1,this.active=!1,this.noToggle=!1,this.controlsElement=null}static{Ye=o}static{this[Ye]=D}static{_e()}static{this.styles=T}connectedCallback(){super.connectedCallback(),this._toolbarFocus?.requestSync()}disconnectedCallback(){let e=this._toolbarFocus;super.disconnectedCallback(),e?.requestSync()}updated(e){super.updated(e),e.has(`disabled`)&&this._toolbarFocus?.requestSync(),e.has(`controlsElement`)&&this._iconButton&&`ariaControlsElements`in this._iconButton&&(this._iconButton.ariaControlsElements=this.controlsElement?[this.controlsElement]:null)}render(){return t`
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
    `}get#e(){return!this._toolbarFocus||this._toolbarFocus.isTabStop(this)?`0`:`-1`}focus(e){this._iconButton?.focus(e)}async _toggle(e){e.preventDefault(),this.dispatchEvent(new CustomEvent(`forge-rte-tool-toggle`,{detail:e.detail}))}#t(){this.noToggle&&this.dispatchEvent(new CustomEvent(`forge-rte-tool-toggle`,{detail:!1}))}#n(e){e.preventDefault()}#r(e){(e.key===` `||e.key===`Enter`)&&(e.preventDefault(),e.target.click())}},l([g()],O.prototype,`label`,void 0),l([g()],O.prototype,`icon`,void 0),l([g({type:Boolean})],O.prototype,`disabled`,void 0),l([g({type:Boolean})],O.prototype,`active`,void 0),l([g({attribute:`keyboard-shortcut`})],O.prototype,`keyboardShortcut`,void 0),l([g({type:Boolean,attribute:`no-toggle`})],O.prototype,`noToggle`,void 0),l([g({attribute:!1})],O.prototype,`controlsElement`,void 0),l([be(`forge-icon-button`)],O.prototype,`_iconButton`,void 0),l([m(),p({context:Ue,subscribe:!0})],O.prototype,`_toolbarFocus`,void 0),O=l([h(D)],O)})))()}var Xe,A,j;function M(){return(M=e((()=>{c(),f(),y(),u(),i(),_(),s(),b(),C(),E(),k(),A=`forge-rte-align`,j=class extends a{constructor(){super(...arguments),this.leftLabel=`Align Left`,this.centerLabel=`Align Center`,this.rightLabel=`Align Right`,this.justifyLabel=`Justify`,this.extensions=S.align}static{Xe=o}static{this[Xe]=A}static{d.define([ie,ce,ae,fe])}static{this.styles=T}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(`left`)}
        label=${this.leftLabel}
        icon=${ie.name}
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
        icon=${ae.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive({textAlign:`right`})}></forge-rte-tool-button>
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(`justify`)}
        label=${this.justifyLabel}
        icon=${fe.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive({textAlign:`justify`})}></forge-rte-tool-button>
    `}async _toggle(e){try{let t=this._editorContext.isActive({textAlign:e}),n=this._editorContext.editor?.chain().focus().toggleTextAlign(e).run();n&&!t?this._editorContext.announce({left:`Left aligned`,center:`Center aligned`,right:`Right aligned`,justify:`Justified`}[e]):n||console.warn(`[RTE Align] Command execution failed for ${e}`)}catch(t){console.error(`[RTE Align] Error toggling ${e} alignment:`,t)}}},l([g({type:String,attribute:`left-label`})],j.prototype,`leftLabel`,void 0),l([g({type:String,attribute:`center-label`})],j.prototype,`centerLabel`,void 0),l([g({type:String,attribute:`right-label`})],j.prototype,`rightLabel`,void 0),l([g({type:String,attribute:`justify-label`})],j.prototype,`justifyLabel`,void 0),l([m(),p({context:x,subscribe:!0})],j.prototype,`_editorContext`,void 0),j=l([h(A)],j)})))()}var Ze,N,P;function Qe(){return(Qe=e((()=>{c(),f(),qe(),y(),u(),i(),_(),s(),b(),C(),E(),k(),N=`forge-rte-bold`,P=class extends a{constructor(){super(...arguments),this.label=`Bold`,this.extensions=S.bold}static{Ze=o}static{this[Ze]=N}static{d.define(ue)}static{this.styles=T}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${ue.name}
        keyboard-shortcut="Control+B"
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(Ne.name)}></forge-rte-tool-button>
    `}async _toggle(e){try{let e=this._editorContext.isActive(Ne.name);if(this._editorContext.editor?.chain().focus().toggleBold().run()){let t=e?`Bold removed`:`Bold applied`;this._editorContext.announce(t)}else console.warn(`[RTE Bold] Command execution failed`)}catch(e){console.error(`[RTE Bold] Error toggling bold:`,e)}}},l([g({type:String})],P.prototype,`label`,void 0),l([m(),p({context:x,subscribe:!0})],P.prototype,`_editorContext`,void 0),P=l([h(N)],P)})))()}var $e,et,F;function tt(){return(tt=e((()=>{c(),f(),Fe(),y(),u(),i(),_(),s(),b(),C(),E(),k(),et=`forge-rte-bullet-list`,F=class extends a{constructor(){super(...arguments),this.label=`Bullet List`,this.extensions=S[`bullet-list`]}static{$e=o}static{this[$e]=et}static{d.define(pe)}static{this.styles=T}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${pe.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(ze.name)}></forge-rte-tool-button>
    `}_toggle(e){try{let e=this._editorContext.isActive(ze.name);if(this._editorContext.editor?.chain().focus().toggleBulletList().run()){let t=e?`List removed`:`Bullet list`;this._editorContext.announce(t)}else console.warn(`[RTE BulletList] Command execution failed`)}catch(e){console.error(`[RTE BulletList] Error toggling bullet list:`,e)}}},l([g({type:String})],F.prototype,`label`,void 0),l([m(),p({context:x,subscribe:!0})],F.prototype,`_editorContext`,void 0),F=l([h(et)],F)})))()}var nt,rt,I;function it(){return(it=e((()=>{c(),f(),He(),y(),u(),i(),_(),s(),b(),C(),E(),k(),rt=`forge-rte-code`,I=class extends a{constructor(){super(...arguments),this.label=Ie.name,this.extensions=S.code}static{nt=o}static{this[nt]=rt}static{d.define(ee)}static{this.styles=T}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${ee.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(Ie.name)}></forge-rte-tool-button>
    `}async _toggle(e){try{let e=this._editorContext.isActive(Ie.name);if(this._editorContext.editor?.chain().focus().toggleCode().run()){let t=e?`Code removed`:`Code applied`;this._editorContext.announce(t)}else console.warn(`[RTE Code] Command execution failed`)}catch(e){console.error(`[RTE Code] Error toggling code:`,e)}}},l([g({type:String})],I.prototype,`label`,void 0),l([m(),p({context:x,subscribe:!0})],I.prototype,`_editorContext`,void 0),I=l([h(rt)],I)})))()}var at,L,R;function z(){return(z=e((()=>{c(),y(),i(),_(),E(),s(),L=`forge-rte-divider`,R=class extends a{static{at=o}static{this[at]=L}static{xe()}static{this.styles=[T,r`
      forge-divider {
        height: 24px;
      }
    `]}render(){return t`<forge-divider vertical part="forge-divider" exportparts="root:forge-divider-root"></forge-divider>`}},R=l([h(L)],R)})))()}var ot,B,V;function H(){return(H=e((()=>{c(),f(),y(),u(),i(),_(),s(),b(),C(),E(),k(),B=`forge-rte-heading`,V=class extends a{constructor(){super(...arguments),this.h1Label=`Heading 1`,this.h2Label=`Heading 2`,this.h3Label=`Heading 3`,this.extensions=S.heading}static{ot=o}static{this[ot]=B}static{d.define([le,se,oe])}static{this.styles=T}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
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
        icon=${se.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(`heading`,{level:2})}></forge-rte-tool-button>
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(3)}
        label=${this.h3Label}
        icon=${oe.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(`heading`,{level:3})}></forge-rte-tool-button>
    `}async _toggle(e){try{let t=this._editorContext.isActive(`heading`,{level:e});if(this._editorContext.editor?.chain().focus().toggleHeading({level:e}).run()){let n=t?`Paragraph style`:`Heading ${e}`;this._editorContext.announce(n)}else console.warn(`[RTE Heading] Command execution failed for level ${e}`)}catch(t){console.error(`[RTE Heading] Error toggling heading ${e}:`,t)}}},l([g({type:String,attribute:`h1-label`})],V.prototype,`h1Label`,void 0),l([g({type:String,attribute:`h2-label`})],V.prototype,`h2Label`,void 0),l([g({type:String,attribute:`h3-label`})],V.prototype,`h3Label`,void 0),l([m(),p({context:x,subscribe:!0})],V.prototype,`_editorContext`,void 0),V=l([h(B)],V)})))()}var st,U,W;function G(){return(G=e((()=>{c(),f(),Ge(),y(),u(),i(),_(),s(),b(),C(),E(),k(),U=`forge-rte-italic`,W=class extends a{constructor(){super(...arguments),this.label=`Italic`,this.extensions=S.italic}static{st=o}static{this[st]=U}static{d.define(ne)}static{this.styles=T}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${ne.name}
        keyboard-shortcut="Control+I"
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(Je.name)}></forge-rte-tool-button>
    `}_toggle(e){try{let e=this._editorContext.isActive(Je.name);if(this._editorContext.editor?.chain().focus().toggleItalic().run()){let t=e?`Italic removed`:`Italic applied`;this._editorContext.announce(t)}else console.warn(`[RTE Italic] Command execution failed`)}catch(e){console.error(`[RTE Italic] Error toggling italic:`,e)}}},l([g({type:String})],W.prototype,`label`,void 0),l([m(),p({context:x,subscribe:!0})],W.prototype,`_editorContext`,void 0),W=l([h(U)],W)})))()}var ct,K,q;function lt(){return(lt=e((()=>{c(),f(),Ae(),Pe(),y(),u(),i(),_(),Te(),b(),C(),E(),Oe(),s(),k(),K=`forge-rte-link`,q=class extends a{constructor(){super(...arguments),this.label=`Link`,this.autoProtocol=!0,this.extensions=S.link,this._linkUrl=``,this._validationError=``,this._validationWarning=``,this._linkText=``,this._urlTouched=!1,this.#e=``,this.#t=``}static{ct=o}static{this[ct]=K}static{d.define(te),ve()}static{this.styles=[T,r`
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
    `]}#e;#t;firstUpdated(e){this._editorContext?.registerFeature(this)}updated(e){e.has(`_popoverAnchor`)&&this._popoverAnchor&&this.updateComplete.then(()=>{requestAnimationFrame(()=>{let e=this._linkText?this._linkUrlInput:this._linkTextInput;e?.focus(),e?.select()})})}render(){let e=!!this._popoverAnchor&&this._editorContext.isActive(w.name);return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this.#p}
        label=${this.label}
        icon=${te.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(w.name)}></forge-rte-tool-button>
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
    `}#n(e){e.detail.newState===`closed`&&this.#f()}#r(e){this._linkUrl=e.target.value.trim(),this.#s()}#i(e){this._linkText=e.target.value}#a(e){e.key===`Enter`?(e.preventDefault(),this._validationError||this.#l()):e.key===`Escape`&&(e.preventDefault(),this.#d())}#o(){this._urlTouched=!0,this.#s()}#s(){if(!this._urlTouched||(this._validationError=``,!this._linkUrl))return;let e=2048;if(this._linkUrl.length>e){this._validationError=`URL too long (maximum ${e} characters)`;return}let t=this._linkUrl.toLowerCase().trim();for(let e of ke)if(t.startsWith(e)){this._validationError=`Invalid protocol. Only http and https URLs are allowed.`;return}try{let e=decodeURIComponent(t);for(let t of ke)if(e.startsWith(t)){this._validationError=`Invalid protocol detected. Only http and https URLs are allowed.`;return}}catch{this._validationError=`Invalid URL encoding`;return}let n=/[^\x00-\x7F]/.test(this._linkUrl),r=this._linkUrl.includes(`xn--`);if(n||r)this._validationWarning=`Warning: This URL contains international characters. Verify carefully to avoid phishing.`;else if(this._validationWarning=``,!/^(https?:\/\/)?([\w-]+(\.[\w-]+)+)(:\d+)?(\/[^\s]*|[?#][^\s]*)?$/.test(this._linkUrl)){this._validationError=`Please enter a valid URL (e.g., https://example.com)`;return}try{let e=this.#c(this._linkUrl),t=new URL(e);if(t.protocol!==`http:`&&t.protocol!==`https:`){this._validationError=`Invalid protocol. Only http and https URLs are allowed.`;return}}catch{this._validationError=`Please enter a valid URL (e.g., https://example.com)`}}#c(e){if(!e)return``;let t=e.trim();return this.autoProtocol&&!t.match(/^[a-zA-Z][a-zA-Z0-9+.-]*:/)?`https://${t}`:t}#l(){if(this._urlTouched=!0,this.#s(),!this._validationError)try{let e=this._editorContext.editor;if(!e)return;if(this._linkUrl){let t=this.#c(this._linkUrl),n=e.isActive(`link`),r=this._linkText!==this.#e,i=e.chain().focus(),a=!1;if(n){let{$head:n}=e.state.selection,a=e.schema.marks[w.name],o=Ke(n,a,{href:this.#t});if(r&&o){let e=this._linkText||t;i=i.insertContentAt(o,e,{updateSelection:!0}).setTextSelection({from:o.from,to:o.from+e.length})}}else{let{from:n,to:a}=e.state.selection;r&&(i=i.insertContentAt({from:n,to:a},this._linkText||t,{updateSelection:!0}).setTextSelection({from:n,to:n+(this._linkText||t).length}))}a=i.setLink({href:t}).run(),a?this._editorContext.announce(n?`Link updated`:`Link added`):console.warn(`[RTE Link] Failed to apply link`)}else e.chain().focus().unsetLink().run()?this._editorContext.announce(`Link removed`):console.warn(`[RTE Link] Failed to remove link`);this.#f()}catch(e){console.error(`[RTE Link] Error applying link:`,e),this.#f()}}#u(){try{this._editorContext.editor?.chain().focus().unsetLink().run()?this._editorContext.announce(`Link removed`):console.warn(`[RTE Link] Failed to remove link`),this.#f()}catch(e){console.error(`[RTE Link] Error removing link:`,e),this.#f()}}#d(){this.#f()}#f(){this._popoverAnchor=void 0,this._linkUrl=``,this._validationError=``,this._validationWarning=``,this._urlTouched=!1}async#p(e){let{x:t,y:n,height:r,width:i}=this.#m();this._popoverAnchor=new ye(t,n,i,r);let a=this._editorContext.editor;if(!a)return;let{href:o}=a?.getAttributes(`link`)??{};this._linkUrl=o??``,this.#t=this._linkUrl;let{from:s,to:c,$head:l}=a.state.selection;if(this._editorContext.isActive(`link`)){let e=a.schema.marks[w.name],t=Ke(l,e,{href:this.#t});this._linkText=t?a.state.doc.textBetween(t.from,t.to,` `):``}else this._linkText=a.state.doc.textBetween(s,c,` `);this.#e=this._linkText}#m(){let e=this._editorContext.editor?.state.selection;if(e&&e.$from&&e.$to){let t=this._editorContext.editor.view.coordsAtPos(e.$from.pos),n=this._editorContext.editor.view.coordsAtPos(e.$to.pos);return{x:t.left,y:t.top,width:n.left-t.left,height:t.bottom-t.top}}return{x:0,y:0,width:0,height:0}}},l([g({type:String})],q.prototype,`label`,void 0),l([g({type:Boolean,attribute:`auto-protocol`})],q.prototype,`autoProtocol`,void 0),l([m(),p({context:x,subscribe:!0})],q.prototype,`_editorContext`,void 0),l([m()],q.prototype,`_popoverAnchor`,void 0),l([m()],q.prototype,`_linkUrl`,void 0),l([m()],q.prototype,`_validationError`,void 0),l([m()],q.prototype,`_validationWarning`,void 0),l([m()],q.prototype,`_linkText`,void 0),l([m()],q.prototype,`_urlTouched`,void 0),l([be(`#link-text`,!0)],q.prototype,`_linkTextInput`,void 0),l([be(`#link-url`,!0)],q.prototype,`_linkUrlInput`,void 0),q=l([h(K)],q)})))()}var ut,J,Y;function dt(){return(dt=e((()=>{c(),f(),Fe(),y(),u(),i(),_(),s(),b(),C(),E(),k(),J=`forge-rte-ordered-list`,Y=class extends a{constructor(){super(...arguments),this.label=`Ordered List`,this.extensions=S[`ordered-list`]}static{ut=o}static{this[ut]=J}static{d.define(ge)}static{this.styles=T}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${ge.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(We.name)}></forge-rte-tool-button>
    `}_toggle(e){try{let e=this._editorContext.isActive(We.name);if(this._editorContext.editor?.chain().focus().toggleOrderedList().run()){let t=e?`List removed`:`Numbered list`;this._editorContext.announce(t)}else console.warn(`[RTE OrderedList] Command execution failed`)}catch(e){console.error(`[RTE OrderedList] Error toggling ordered list:`,e)}}},l([g({type:String})],Y.prototype,`label`,void 0),l([m(),p({context:x,subscribe:!0})],Y.prototype,`_editorContext`,void 0),Y=l([h(J)],Y)})))()}var ft,pt,X;function mt(){return(mt=e((()=>{c(),f(),Le(),y(),u(),i(),_(),s(),b(),C(),E(),k(),pt=`forge-rte-underline`,X=class extends a{constructor(){super(...arguments),this.label=`Underline`,this.extensions=S.underline}static{ft=o}static{this[ft]=pt}static{d.define(me)}static{this.styles=T}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${me.name}
        keyboard-shortcut="Control+U"
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(je.name)}></forge-rte-tool-button>
    `}_toggle(e){try{let e=this._editorContext.isActive(je.name);if(this._editorContext.editor?.chain().focus().toggleUnderline().run()){let t=e?`Underline removed`:`Underline applied`;this._editorContext.announce(t)}else console.warn(`[RTE Underline] Command execution failed`)}catch(e){console.error(`[RTE Underline] Error toggling underline:`,e)}}},l([g({type:String})],X.prototype,`label`,void 0),l([m(),p({context:x,subscribe:!0})],X.prototype,`_editorContext`,void 0),X=l([h(pt)],X)})))()}var ht,Z,Q;function gt(){return(gt=e((()=>{c(),f(),Re(),y(),u(),i(),_(),s(),b(),C(),E(),k(),Z=`forge-rte-strike`,Q=class extends a{constructor(){super(...arguments),this.label=`Strikethrough`,this.extensions=S.strike}static{ht=o}static{this[ht]=Z}static{d.define(re)}static{this.styles=T}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${re.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(Be.name)}></forge-rte-tool-button>
    `}async _toggle(e){try{let e=this._editorContext.isActive(Be.name);if(this._editorContext.editor?.chain().focus().toggleStrike().run()){let t=e?`Strikethrough removed`:`Strikethrough applied`;this._editorContext.announce(t)}else console.warn(`[RTE Strike] Command execution failed`)}catch(e){console.error(`[RTE Strike] Error toggling strike:`,e)}}},l([g({type:String})],Q.prototype,`label`,void 0),l([m(),p({context:x,subscribe:!0})],Q.prototype,`_editorContext`,void 0),Q=l([h(Z)],Q)})))()}var _t,vt,$;function yt(){return(yt=e((()=>{c(),f(),y(),u(),i(),_(),b(),C(),E(),s(),k(),vt=`forge-rte-undo-redo`,$=class extends a{constructor(){super(...arguments),this.undoLabel=`Undo`,this.redoLabel=`Redo`,this.extensions=S[`undo-redo`]}static{_t=o}static{this[_t]=vt}static{d.define([he,de])}static{this.styles=T}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        no-toggle
        @forge-rte-tool-toggle=${this.#n}
        label=${this.undoLabel}
        icon=${he.name}
        keyboard-shortcut="Control+Z"
        .controlsElement=${this._editorContext.controlsElement}
        ?disabled=${!this._editorContext.isEditable()||!this.#e()}></forge-rte-tool-button>
      <forge-rte-tool-button
        no-toggle
        @forge-rte-tool-toggle=${this.#r}
        label=${this.redoLabel}
        icon=${de.name}
        keyboard-shortcut="Control+Shift+Z"
        .controlsElement=${this._editorContext.controlsElement}
        ?disabled=${!this._editorContext.isEditable()||!this.#t()}></forge-rte-tool-button>
    `}#e(){let e=this._editorContext.editor;return!!e&&!e.isDestroyed&&!!e.can().undo()}#t(){let e=this._editorContext.editor;return!!e&&!e.isDestroyed&&!!e.can().redo()}#n(){try{this._editorContext.editor?.chain().focus().undo().run()?this._editorContext.announce(`Undo`):console.warn(`[RTE UndoRedo] Undo command execution failed`)}catch(e){console.error(`[RTE UndoRedo] Error executing undo:`,e)}}#r(){try{this._editorContext.editor?.chain().focus().redo().run()?this._editorContext.announce(`Redo`):console.warn(`[RTE UndoRedo] Redo command execution failed`)}catch(e){console.error(`[RTE UndoRedo] Error executing redo:`,e)}}},l([g({type:String,attribute:`undo-label`})],$.prototype,`undoLabel`,void 0),l([g({type:String,attribute:`redo-label`})],$.prototype,`redoLabel`,void 0),l([m(),p({context:x,subscribe:!0})],$.prototype,`_editorContext`,void 0),$=l([h(vt)],$)})))()}var bt,xt,St,Ct;function wt(){return(wt=e((()=>{c(),i(),Ce(),_(),s(),E(),C(),Qe(),G(),mt(),gt(),tt(),dt(),H(),M(),yt(),z(),xt=`forge-rte-standard-tools`,St=e=>{let t=Se(`forge-rte-${e}`);return v`<${t}></${t}>`},Ct=class extends a{static{bt=o}static{this[bt]=xt}static{this.styles=T}render(){return v`${Me.map((e,t)=>v`${t?v`<forge-rte-divider></forge-rte-divider>`:``}${e.map(St)}`)}`}},Ct=l([h(xt)],Ct)})))()}function Tt(){return(Tt=e((()=>{s(),M(),Qe(),tt(),it(),z(),H(),G(),lt(),dt(),wt(),gt(),k(),mt(),yt()})))()}export{Tt as t};