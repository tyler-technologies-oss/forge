import{d as e,n as t,p as n}from"./esm--XHiYVGE.js";import{t as r}from"./query-C1Y03zGv.js";import{C as i,D as a,H as o,S as s,T as c,b as l,g as ee,h as u}from"./create-context-WlPg_wI5.js";import{M as te,_ as ne,l as re}from"./toast-CWGRamHi.js";import{i as d,s as f}from"./when-Bg-aqsgs.js";import{Hn as p,Jr as m,Ot as h,_n as g,_r as ie,bn as ae,dn as oe,fn as se,gn as _,hn as v,i as y,ln as b,mn as ce,pn as le,un as ue,vn as de,xn as fe,yn as pe}from"./icon-DMr7FYPa.js";import{_ as x,a as me,c as S,d as C,f as w,g as T,h as E,l as D,m as O,n as he,o as k,p as A,r as j,s as M,u as N}from"./esm-D9_HrilN.js";import{n as ge,r as P}from"./static-html-CE3FFTzH.js";var F=c`
  :host {
    display: contents;
  }
`,I,L=`forge-rte-tool-button`,R=class extends u{constructor(){super(...arguments),this.label=`Tool`,this.disabled=!1,this.active=!1,this.noToggle=!1,this.controlsElement=null}static{I=o}static{this[I]=L}static{ne()}static{this.styles=F}connectedCallback(){super.connectedCallback(),this._toolbarFocus?.requestSync()}disconnectedCallback(){let e=this._toolbarFocus;super.disconnectedCallback(),e?.requestSync()}updated(e){super.updated(e),e.has(`disabled`)&&this._toolbarFocus?.requestSync(),e.has(`controlsElement`)&&this._iconButton&&`ariaControlsElements`in this._iconButton&&(this._iconButton.ariaControlsElements=this.controlsElement?[this.controlsElement]:null)}render(){return l`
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
        tabindex=${this.disabled?ee:t(this.#e)}
        aria-label=${this.label}
        aria-keyshortcuts=${this.keyboardShortcut||``}>
        <forge-icon .name=${this.icon}></forge-icon>
        <forge-icon slot="on" .name=${this.icon}></forge-icon>
      </forge-icon-button>
    `}get#e(){return!this._toolbarFocus||this._toolbarFocus.isTabStop(this)?`0`:`-1`}focus(e){this._iconButton?.focus(e)}async _toggle(e){e.preventDefault(),this.dispatchEvent(new CustomEvent(`forge-rte-tool-toggle`,{detail:e.detail}))}#t(){this.noToggle&&this.dispatchEvent(new CustomEvent(`forge-rte-tool-toggle`,{detail:!1}))}#n(e){e.preventDefault()}#r(e){(e.key===` `||e.key===`Enter`)&&(e.preventDefault(),e.target.click())}};a([i()],R.prototype,`label`,void 0),a([i()],R.prototype,`icon`,void 0),a([i({type:Boolean})],R.prototype,`disabled`,void 0),a([i({type:Boolean})],R.prototype,`active`,void 0),a([i({attribute:`keyboard-shortcut`})],R.prototype,`keyboardShortcut`,void 0),a([i({type:Boolean,attribute:`no-toggle`})],R.prototype,`noToggle`,void 0),a([i({attribute:!1})],R.prototype,`controlsElement`,void 0),a([r(`forge-icon-button`)],R.prototype,`_iconButton`,void 0),a([s(),d({context:he,subscribe:!0})],R.prototype,`_toolbarFocus`,void 0),R=a([f(L)],R);var z,B=`forge-rte-align`,V=class extends u{constructor(){super(...arguments),this.leftLabel=`Align Left`,this.centerLabel=`Align Center`,this.rightLabel=`Align Right`,this.justifyLabel=`Justify`,this.extensions=j.align}static{z=o}static{this[z]=B}static{y.define([oe,b,se,ue])}static{this.styles=F}connectedCallback(){T(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return l`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(`left`)}
        label=${this.leftLabel}
        icon=${oe.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive({textAlign:`left`})}></forge-rte-tool-button>
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(`center`)}
        label=${this.centerLabel}
        icon=${b.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive({textAlign:`center`})}></forge-rte-tool-button>
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(`right`)}
        label=${this.rightLabel}
        icon=${se.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive({textAlign:`right`})}></forge-rte-tool-button>
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(`justify`)}
        label=${this.justifyLabel}
        icon=${ue.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive({textAlign:`justify`})}></forge-rte-tool-button>
    `}async _toggle(e){try{let t=this._editorContext.isActive({textAlign:e}),n=this._editorContext.editor?.chain().focus().toggleTextAlign(e).run();n&&!t?this._editorContext.announce({left:`Left aligned`,center:`Center aligned`,right:`Right aligned`,justify:`Justified`}[e]):n||console.warn(`[RTE Align] Command execution failed for ${e}`)}catch(t){console.error(`[RTE Align] Error toggling ${e} alignment:`,t)}}};a([i({type:String,attribute:`left-label`})],V.prototype,`leftLabel`,void 0),a([i({type:String,attribute:`center-label`})],V.prototype,`centerLabel`,void 0),a([i({type:String,attribute:`right-label`})],V.prototype,`rightLabel`,void 0),a([i({type:String,attribute:`justify-label`})],V.prototype,`justifyLabel`,void 0),a([s(),d({context:x,subscribe:!0})],V.prototype,`_editorContext`,void 0),V=a([f(B)],V);var H,_e=`forge-rte-bold`,U=class extends u{constructor(){super(...arguments),this.label=`Bold`,this.extensions=j.bold}static{H=o}static{this[H]=_e}static{y.define(le)}static{this.styles=F}connectedCallback(){T(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return l`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${le.name}
        keyboard-shortcut="Control+B"
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(A.name)}></forge-rte-tool-button>
    `}async _toggle(e){try{let e=this._editorContext.isActive(A.name);if(this._editorContext.editor?.chain().focus().toggleBold().run()){let t=e?`Bold removed`:`Bold applied`;this._editorContext.announce(t)}else console.warn(`[RTE Bold] Command execution failed`)}catch(e){console.error(`[RTE Bold] Error toggling bold:`,e)}}};a([i({type:String})],U.prototype,`label`,void 0),a([s(),d({context:x,subscribe:!0})],U.prototype,`_editorContext`,void 0),U=a([f(_e)],U);var ve,W=`forge-rte-bullet-list`,G=class extends u{constructor(){super(...arguments),this.label=`Bullet List`,this.extensions=j[`bullet-list`]}static{ve=o}static{this[ve]=W}static{y.define(de)}static{this.styles=F}connectedCallback(){T(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return l`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${de.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(M.name)}></forge-rte-tool-button>
    `}_toggle(e){try{let e=this._editorContext.isActive(M.name);if(this._editorContext.editor?.chain().focus().toggleBulletList().run()){let t=e?`List removed`:`Bullet list`;this._editorContext.announce(t)}else console.warn(`[RTE BulletList] Command execution failed`)}catch(e){console.error(`[RTE BulletList] Error toggling bullet list:`,e)}}};a([i({type:String})],G.prototype,`label`,void 0),a([s(),d({context:x,subscribe:!0})],G.prototype,`_editorContext`,void 0),G=a([f(W)],G);var ye,be=`forge-rte-code`,K=class extends u{constructor(){super(...arguments),this.label=D.name,this.extensions=j.code}static{ye=o}static{this[ye]=be}static{y.define(h)}static{this.styles=F}connectedCallback(){T(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return l`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${h.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(D.name)}></forge-rte-tool-button>
    `}async _toggle(e){try{let e=this._editorContext.isActive(D.name);if(this._editorContext.editor?.chain().focus().toggleCode().run()){let t=e?`Code removed`:`Code applied`;this._editorContext.announce(t)}else console.warn(`[RTE Code] Command execution failed`)}catch(e){console.error(`[RTE Code] Error toggling code:`,e)}}};a([i({type:String})],K.prototype,`label`,void 0),a([s(),d({context:x,subscribe:!0})],K.prototype,`_editorContext`,void 0),K=a([f(be)],K);var xe,Se=`forge-rte-divider`,Ce=class extends u{static{xe=o}static{this[xe]=Se}static{n()}static{this.styles=[F,c`
      forge-divider {
        height: 24px;
      }
    `]}render(){return l`<forge-divider vertical part="forge-divider" exportparts="root:forge-divider-root"></forge-divider>`}};Ce=a([f(Se)],Ce);var we,Te=`forge-rte-heading`,q=class extends u{constructor(){super(...arguments),this.h1Label=`Heading 1`,this.h2Label=`Heading 2`,this.h3Label=`Heading 3`,this.extensions=j.heading}static{we=o}static{this[we]=Te}static{y.define([ce,v,_])}static{this.styles=F}connectedCallback(){T(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return l`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(1)}
        label=${this.h1Label}
        icon=${ce.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(`heading`,{level:1})}></forge-rte-tool-button>
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(2)}
        label=${this.h2Label}
        icon=${v.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(`heading`,{level:2})}></forge-rte-tool-button>
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(3)}
        label=${this.h3Label}
        icon=${_.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(`heading`,{level:3})}></forge-rte-tool-button>
    `}async _toggle(e){try{let t=this._editorContext.isActive(`heading`,{level:e});if(this._editorContext.editor?.chain().focus().toggleHeading({level:e}).run()){let n=t?`Paragraph style`:`Heading ${e}`;this._editorContext.announce(n)}else console.warn(`[RTE Heading] Command execution failed for level ${e}`)}catch(t){console.error(`[RTE Heading] Error toggling heading ${e}:`,t)}}};a([i({type:String,attribute:`h1-label`})],q.prototype,`h1Label`,void 0),a([i({type:String,attribute:`h2-label`})],q.prototype,`h2Label`,void 0),a([i({type:String,attribute:`h3-label`})],q.prototype,`h3Label`,void 0),a([s(),d({context:x,subscribe:!0})],q.prototype,`_editorContext`,void 0),q=a([f(Te)],q);var Ee,De=`forge-rte-italic`,J=class extends u{constructor(){super(...arguments),this.label=`Italic`,this.extensions=j.italic}static{Ee=o}static{this[Ee]=De}static{y.define(g)}static{this.styles=F}connectedCallback(){T(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return l`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${g.name}
        keyboard-shortcut="Control+I"
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(w.name)}></forge-rte-tool-button>
    `}_toggle(e){try{let e=this._editorContext.isActive(w.name);if(this._editorContext.editor?.chain().focus().toggleItalic().run()){let t=e?`Italic removed`:`Italic applied`;this._editorContext.announce(t)}else console.warn(`[RTE Italic] Command execution failed`)}catch(e){console.error(`[RTE Italic] Error toggling italic:`,e)}}};a([i({type:String})],J.prototype,`label`,void 0),a([s(),d({context:x,subscribe:!0})],J.prototype,`_editorContext`,void 0),J=a([f(De)],J);var Oe,ke=`forge-rte-link`,Y=class extends u{constructor(){super(...arguments),this.label=`Link`,this.autoProtocol=!0,this.extensions=j.link,this._linkUrl=``,this._validationError=``,this._validationWarning=``,this._linkText=``,this._urlTouched=!1,this.#e=``,this.#t=``}static{Oe=o}static{this[Oe]=ke}static{y.define(p),re()}static{this.styles=[F,c`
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
    `]}#e;#t;connectedCallback(){T(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}updated(e){e.has(`_popoverAnchor`)&&this._popoverAnchor&&this.updateComplete.then(()=>{requestAnimationFrame(()=>{let e=this._linkText?this._linkUrlInput:this._linkTextInput;e?.focus(),e?.select()})})}render(){let t=!!this._popoverAnchor&&this._editorContext.isActive(k.name);return l`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this.#p}
        label=${this.label}
        icon=${p.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(k.name)}></forge-rte-tool-button>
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
              aria-describedby=${e(this._validationError?`link-error`:void 0)}
              aria-invalid=${!!this._validationError} />
            ${this._validationError?l`<div id="link-error" slot="support-text">${this._validationError}</div>`:this._validationWarning?l`<div id="link-error" class="warning-message" slot="support-text">${this._validationWarning}</div>`:``}
          </forge-text-field>
          <!-- Kept permanently mounted so screen readers reliably announce content changes -->
          <div class="sr-only" role="alert" aria-atomic="true">${this._validationError}</div>
          <div class="sr-only" role="status" aria-atomic="true">${this._validationWarning}</div>
          <div class="button-group">
            <forge-button variant="tonal" @click=${this.#l} ?disabled=${!!this._validationError}>
              ${t?`Update`:`Apply`}
            </forge-button>
            ${t?l`<forge-button variant="outlined" @click=${this.#u}>Remove Link</forge-button>`:``}
            <forge-button variant="text" @click=${this.#d}>Cancel</forge-button>
          </div>
        </div>
      </forge-popover>
    `}#n(e){e.detail.newState===`closed`&&this.#f()}#r(e){this._linkUrl=e.target.value.trim(),this.#s()}#i(e){this._linkText=e.target.value}#a(e){e.key===`Enter`?(e.preventDefault(),this._validationError||this.#l()):e.key===`Escape`&&(e.preventDefault(),this.#d())}#o(){this._urlTouched=!0,this.#s()}#s(){if(!this._urlTouched||(this._validationError=``,!this._linkUrl))return;let e=2048;if(this._linkUrl.length>e){this._validationError=`URL too long (maximum ${e} characters)`;return}let t=this._linkUrl.toLowerCase().trim();for(let e of O)if(t.startsWith(e)){this._validationError=`Invalid protocol. Only http and https URLs are allowed.`;return}try{let e=decodeURIComponent(t);for(let t of O)if(e.startsWith(t)){this._validationError=`Invalid protocol detected. Only http and https URLs are allowed.`;return}}catch{this._validationError=`Invalid URL encoding`;return}let n=/[^\x00-\x7F]/.test(this._linkUrl),r=this._linkUrl.includes(`xn--`);if(n||r)this._validationWarning=`Warning: This URL contains international characters. Verify carefully to avoid phishing.`;else if(this._validationWarning=``,!/^(https?:\/\/)?([\w-]+(\.[\w-]+)+)(:\d+)?(\/[^\s]*|[?#][^\s]*)?$/.test(this._linkUrl)){this._validationError=`Please enter a valid URL (e.g., https://example.com)`;return}try{let e=this.#c(this._linkUrl),t=new URL(e);if(t.protocol!==`http:`&&t.protocol!==`https:`){this._validationError=`Invalid protocol. Only http and https URLs are allowed.`;return}}catch{this._validationError=`Please enter a valid URL (e.g., https://example.com)`}}#c(e){if(!e)return``;let t=e.trim();return this.autoProtocol&&!t.match(/^[a-zA-Z][a-zA-Z0-9+.-]*:/)?`https://${t}`:t}#l(){if(this._urlTouched=!0,this.#s(),!this._validationError)try{let e=this._editorContext.editor;if(!e)return;if(this._linkUrl){let t=this.#c(this._linkUrl),n=e.isActive(`link`),r=this._linkText!==this.#e,i=e.chain().focus(),a=!1;if(n){let{$head:n}=e.state.selection,a=e.schema.marks[k.name],o=E(n,a,{href:this.#t});if(r&&o){let e=this._linkText||t;i=i.insertContentAt(o,e,{updateSelection:!0}).setTextSelection({from:o.from,to:o.from+e.length})}}else{let{from:n,to:a}=e.state.selection;r&&(i=i.insertContentAt({from:n,to:a},this._linkText||t,{updateSelection:!0}).setTextSelection({from:n,to:n+(this._linkText||t).length}))}a=i.setLink({href:t}).run(),a?this._editorContext.announce(n?`Link updated`:`Link added`):console.warn(`[RTE Link] Failed to apply link`)}else e.chain().focus().unsetLink().run()?this._editorContext.announce(`Link removed`):console.warn(`[RTE Link] Failed to remove link`);this.#f()}catch(e){console.error(`[RTE Link] Error applying link:`,e),this.#f()}}#u(){try{this._editorContext.editor?.chain().focus().unsetLink().run()?this._editorContext.announce(`Link removed`):console.warn(`[RTE Link] Failed to remove link`),this.#f()}catch(e){console.error(`[RTE Link] Error removing link:`,e),this.#f()}}#d(){this.#f()}#f(){this._popoverAnchor=void 0,this._linkUrl=``,this._validationError=``,this._validationWarning=``,this._urlTouched=!1}async#p(e){let{x:t,y:n,height:r,width:i}=this.#m();this._popoverAnchor=new te(t,n,i,r);let a=this._editorContext.editor;if(!a)return;let{href:o}=a?.getAttributes(`link`)??{};this._linkUrl=o??``,this.#t=this._linkUrl;let{from:s,to:c,$head:l}=a.state.selection;if(this._editorContext.isActive(`link`)){let e=a.schema.marks[k.name],t=E(l,e,{href:this.#t});this._linkText=t?a.state.doc.textBetween(t.from,t.to,` `):``}else this._linkText=a.state.doc.textBetween(s,c,` `);this.#e=this._linkText}#m(){let e=this._editorContext.editor?.state.selection;if(e&&e.$from&&e.$to){let t=this._editorContext.editor.view.coordsAtPos(e.$from.pos),n=this._editorContext.editor.view.coordsAtPos(e.$to.pos);return{x:t.left,y:t.top,width:n.left-t.left,height:t.bottom-t.top}}return{x:0,y:0,width:0,height:0}}};a([i({type:String})],Y.prototype,`label`,void 0),a([i({type:Boolean,attribute:`auto-protocol`})],Y.prototype,`autoProtocol`,void 0),a([s(),d({context:x,subscribe:!0})],Y.prototype,`_editorContext`,void 0),a([s()],Y.prototype,`_popoverAnchor`,void 0),a([s()],Y.prototype,`_linkUrl`,void 0),a([s()],Y.prototype,`_validationError`,void 0),a([s()],Y.prototype,`_validationWarning`,void 0),a([s()],Y.prototype,`_linkText`,void 0),a([s()],Y.prototype,`_urlTouched`,void 0),a([r(`#link-text`,!0)],Y.prototype,`_linkTextInput`,void 0),a([r(`#link-url`,!0)],Y.prototype,`_linkUrlInput`,void 0),Y=a([f(ke)],Y);var Ae,je=`forge-rte-ordered-list`,X=class extends u{constructor(){super(...arguments),this.label=`Ordered List`,this.extensions=j[`ordered-list`]}static{Ae=o}static{this[Ae]=je}static{y.define(pe)}static{this.styles=F}connectedCallback(){T(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return l`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${pe.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(S.name)}></forge-rte-tool-button>
    `}_toggle(e){try{let e=this._editorContext.isActive(S.name);if(this._editorContext.editor?.chain().focus().toggleOrderedList().run()){let t=e?`List removed`:`Numbered list`;this._editorContext.announce(t)}else console.warn(`[RTE OrderedList] Command execution failed`)}catch(e){console.error(`[RTE OrderedList] Error toggling ordered list:`,e)}}};a([i({type:String})],X.prototype,`label`,void 0),a([s(),d({context:x,subscribe:!0})],X.prototype,`_editorContext`,void 0),X=a([f(je)],X);var Me,Ne=`forge-rte-underline`,Z=class extends u{constructor(){super(...arguments),this.label=`Underline`,this.extensions=j.underline}static{Me=o}static{this[Me]=Ne}static{y.define(fe)}static{this.styles=F}connectedCallback(){T(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return l`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${fe.name}
        keyboard-shortcut="Control+U"
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(C.name)}></forge-rte-tool-button>
    `}_toggle(e){try{let e=this._editorContext.isActive(C.name);if(this._editorContext.editor?.chain().focus().toggleUnderline().run()){let t=e?`Underline removed`:`Underline applied`;this._editorContext.announce(t)}else console.warn(`[RTE Underline] Command execution failed`)}catch(e){console.error(`[RTE Underline] Error toggling underline:`,e)}}};a([i({type:String})],Z.prototype,`label`,void 0),a([s(),d({context:x,subscribe:!0})],Z.prototype,`_editorContext`,void 0),Z=a([f(Ne)],Z);var Pe,Fe=`forge-rte-strike`,Q=class extends u{constructor(){super(...arguments),this.label=`Strikethrough`,this.extensions=j.strike}static{Pe=o}static{this[Pe]=Fe}static{y.define(ae)}static{this.styles=F}connectedCallback(){T(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return l`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${ae.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(N.name)}></forge-rte-tool-button>
    `}async _toggle(e){try{let e=this._editorContext.isActive(N.name);if(this._editorContext.editor?.chain().focus().toggleStrike().run()){let t=e?`Strikethrough removed`:`Strikethrough applied`;this._editorContext.announce(t)}else console.warn(`[RTE Strike] Command execution failed`)}catch(e){console.error(`[RTE Strike] Error toggling strike:`,e)}}};a([i({type:String})],Q.prototype,`label`,void 0),a([s(),d({context:x,subscribe:!0})],Q.prototype,`_editorContext`,void 0),Q=a([f(Fe)],Q);var Ie,Le=`forge-rte-undo-redo`,$=class extends u{constructor(){super(...arguments),this.undoLabel=`Undo`,this.redoLabel=`Redo`,this.extensions=j[`undo-redo`]}static{Ie=o}static{this[Ie]=Le}static{y.define([m,ie])}static{this.styles=F}connectedCallback(){T(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return l`
      <forge-rte-tool-button
        no-toggle
        @forge-rte-tool-toggle=${this.#n}
        label=${this.undoLabel}
        icon=${m.name}
        keyboard-shortcut="Control+Z"
        .controlsElement=${this._editorContext.controlsElement}
        ?disabled=${!this._editorContext.isEditable()||!this.#e()}></forge-rte-tool-button>
      <forge-rte-tool-button
        no-toggle
        @forge-rte-tool-toggle=${this.#r}
        label=${this.redoLabel}
        icon=${ie.name}
        keyboard-shortcut="Control+Shift+Z"
        .controlsElement=${this._editorContext.controlsElement}
        ?disabled=${!this._editorContext.isEditable()||!this.#t()}></forge-rte-tool-button>
    `}#e(){let e=this._editorContext.editor;return!!e&&!e.isDestroyed&&!!e.can().undo()}#t(){let e=this._editorContext.editor;return!!e&&!e.isDestroyed&&!!e.can().redo()}#n(){try{this._editorContext.editor?.chain().focus().undo().run()?this._editorContext.announce(`Undo`):console.warn(`[RTE UndoRedo] Undo command execution failed`)}catch(e){console.error(`[RTE UndoRedo] Error executing undo:`,e)}}#r(){try{this._editorContext.editor?.chain().focus().redo().run()?this._editorContext.announce(`Redo`):console.warn(`[RTE UndoRedo] Redo command execution failed`)}catch(e){console.error(`[RTE UndoRedo] Error executing redo:`,e)}}};a([i({type:String,attribute:`undo-label`})],$.prototype,`undoLabel`,void 0),a([i({type:String,attribute:`redo-label`})],$.prototype,`redoLabel`,void 0),a([s(),d({context:x,subscribe:!0})],$.prototype,`_editorContext`,void 0),$=a([f(Le)],$);var Re,ze=`forge-rte-standard-tools`,Be=e=>{let t=ge(`forge-rte-${e}`);return P`<${t}></${t}>`},Ve=class extends u{static{Re=o}static{this[Re]=ze}static{this.styles=F}render(){return P`${me.map((e,t)=>P`${t?P`<forge-rte-divider></forge-rte-divider>`:``}${e.map(Be)}`)}`}};Ve=a([f(ze)],Ve);