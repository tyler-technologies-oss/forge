import{t as e}from"./query-C1Y03zGv.js";import{M as t,_ as n,l as r}from"./toast-CydaFXl_.js";import{B as i,C as a,T as o,b as s,m as c,p as l,v as u,x as d}from"./create-context-DD901hkn.js";import{g as ee,n as te,p as ne}from"./esm-nbeV52Ue.js";import{i as f,s as p}from"./when-DtKhhdBs.js";import{In as m,Tt as h,Ur as g,an as _,cn as re,dn as ie,dr as ae,fn as oe,i as v,in as se,ln as y,mn as b,nn as ce,on as le,pn as ue,rn as de,sn as fe,un as pe}from"./icon-BnVhfiiF.js";import{_ as x,a as me,c as S,d as C,f as w,g as T,h as E,l as D,m as O,n as he,o as k,p as A,r as j,s as M,u as N}from"./esm-DwhSrDkm.js";var P=a`
  :host {
    display: contents;
  }
`,F,I=`forge-rte-tool-button`,L=class extends l{constructor(){super(...arguments),this.label=`Tool`,this.disabled=!1,this.active=!1,this.noToggle=!1,this.controlsElement=null}static{F=i}static{this[F]=I}static{n()}static{this.styles=P}connectedCallback(){super.connectedCallback(),this._toolbarFocus?.requestSync()}disconnectedCallback(){let e=this._toolbarFocus;super.disconnectedCallback(),e?.requestSync()}updated(e){super.updated(e),e.has(`disabled`)&&this._toolbarFocus?.requestSync(),e.has(`controlsElement`)&&this._iconButton&&`ariaControlsElements`in this._iconButton&&(this._iconButton.ariaControlsElements=this.controlsElement?[this.controlsElement]:null)}render(){return u`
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
        tabindex=${this.disabled?c:te(this.#e)}
        aria-label=${this.label}
        aria-keyshortcuts=${this.keyboardShortcut||``}>
        <forge-icon .name=${this.icon}></forge-icon>
        <forge-icon slot="on" .name=${this.icon}></forge-icon>
      </forge-icon-button>
    `}get#e(){return!this._toolbarFocus||this._toolbarFocus.isTabStop(this)?`0`:`-1`}focus(e){this._iconButton?.focus(e)}async _toggle(e){e.preventDefault(),this.dispatchEvent(new CustomEvent(`forge-rte-tool-toggle`,{detail:e.detail}))}#t(){this.noToggle&&this.dispatchEvent(new CustomEvent(`forge-rte-tool-toggle`,{detail:!1}))}#n(e){e.preventDefault()}#r(e){(e.key===` `||e.key===`Enter`)&&(e.preventDefault(),e.target.click())}};o([d()],L.prototype,`label`,void 0),o([d()],L.prototype,`icon`,void 0),o([d({type:Boolean})],L.prototype,`disabled`,void 0),o([d({type:Boolean})],L.prototype,`active`,void 0),o([d({attribute:`keyboard-shortcut`})],L.prototype,`keyboardShortcut`,void 0),o([d({type:Boolean,attribute:`no-toggle`})],L.prototype,`noToggle`,void 0),o([d({attribute:!1})],L.prototype,`controlsElement`,void 0),o([e(`forge-icon-button`)],L.prototype,`_iconButton`,void 0),o([s(),f({context:he,subscribe:!0})],L.prototype,`_toolbarFocus`,void 0),L=o([p(I)],L);var R,z=`forge-rte-align`,B=class extends l{constructor(){super(...arguments),this.leftLabel=`Align Left`,this.centerLabel=`Align Center`,this.rightLabel=`Align Right`,this.justifyLabel=`Justify`,this.extensions=j.align}static{R=i}static{this[R]=z}static{v.define([se,ce,_,de])}static{this.styles=P}connectedCallback(){T(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return u`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(`left`)}
        label=${this.leftLabel}
        icon=${se.name}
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
        icon=${_.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive({textAlign:`right`})}></forge-rte-tool-button>
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(`justify`)}
        label=${this.justifyLabel}
        icon=${de.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive({textAlign:`justify`})}></forge-rte-tool-button>
    `}async _toggle(e){try{let t=this._editorContext.isActive({textAlign:e}),n=this._editorContext.editor?.chain().focus().toggleTextAlign(e).run();n&&!t?this._editorContext.announce({left:`Left aligned`,center:`Center aligned`,right:`Right aligned`,justify:`Justified`}[e]):n||console.warn(`[RTE Align] Command execution failed for ${e}`)}catch(t){console.error(`[RTE Align] Error toggling ${e} alignment:`,t)}}};o([d({type:String,attribute:`left-label`})],B.prototype,`leftLabel`,void 0),o([d({type:String,attribute:`center-label`})],B.prototype,`centerLabel`,void 0),o([d({type:String,attribute:`right-label`})],B.prototype,`rightLabel`,void 0),o([d({type:String,attribute:`justify-label`})],B.prototype,`justifyLabel`,void 0),o([s(),f({context:x,subscribe:!0})],B.prototype,`_editorContext`,void 0),B=o([p(z)],B);var ge,_e=`forge-rte-bold`,V=class extends l{constructor(){super(...arguments),this.label=`Bold`,this.extensions=j.bold}static{ge=i}static{this[ge]=_e}static{v.define(le)}static{this.styles=P}connectedCallback(){T(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return u`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${le.name}
        keyboard-shortcut="Control+B"
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(A.name)}></forge-rte-tool-button>
    `}async _toggle(e){try{let e=this._editorContext.isActive(A.name);if(this._editorContext.editor?.chain().focus().toggleBold().run()){let t=e?`Bold removed`:`Bold applied`;this._editorContext.announce(t)}else console.warn(`[RTE Bold] Command execution failed`)}catch(e){console.error(`[RTE Bold] Error toggling bold:`,e)}}};o([d({type:String})],V.prototype,`label`,void 0),o([s(),f({context:x,subscribe:!0})],V.prototype,`_editorContext`,void 0),V=o([p(_e)],V);var ve,ye=`forge-rte-bullet-list`,H=class extends l{constructor(){super(...arguments),this.label=`Bullet List`,this.extensions=j[`bullet-list`]}static{ve=i}static{this[ve]=ye}static{v.define(ie)}static{this.styles=P}connectedCallback(){T(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return u`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${ie.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(M.name)}></forge-rte-tool-button>
    `}_toggle(e){try{let e=this._editorContext.isActive(M.name);if(this._editorContext.editor?.chain().focus().toggleBulletList().run()){let t=e?`List removed`:`Bullet list`;this._editorContext.announce(t)}else console.warn(`[RTE BulletList] Command execution failed`)}catch(e){console.error(`[RTE BulletList] Error toggling bullet list:`,e)}}};o([d({type:String})],H.prototype,`label`,void 0),o([s(),f({context:x,subscribe:!0})],H.prototype,`_editorContext`,void 0),H=o([p(ye)],H);var be,xe=`forge-rte-code`,U=class extends l{constructor(){super(...arguments),this.label=D.name,this.extensions=j.code}static{be=i}static{this[be]=xe}static{v.define(h)}static{this.styles=P}connectedCallback(){T(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return u`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${h.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(D.name)}></forge-rte-tool-button>
    `}async _toggle(e){try{let e=this._editorContext.isActive(D.name);if(this._editorContext.editor?.chain().focus().toggleCode().run()){let t=e?`Code removed`:`Code applied`;this._editorContext.announce(t)}else console.warn(`[RTE Code] Command execution failed`)}catch(e){console.error(`[RTE Code] Error toggling code:`,e)}}};o([d({type:String})],U.prototype,`label`,void 0),o([s(),f({context:x,subscribe:!0})],U.prototype,`_editorContext`,void 0),U=o([p(xe)],U);var Se,Ce=`forge-rte-divider`,W=class extends l{static{Se=i}static{this[Se]=Ce}static{ee()}static{this.styles=[P,a`
      forge-divider {
        height: 24px;
      }
    `]}render(){return u`<forge-divider vertical part="forge-divider" exportparts="root:forge-divider-root"></forge-divider>`}};W=o([p(Ce)],W);var we,Te=`forge-rte-heading`,G=class extends l{constructor(){super(...arguments),this.h1Label=`Heading 1`,this.h2Label=`Heading 2`,this.h3Label=`Heading 3`,this.extensions=j.heading}static{we=i}static{this[we]=Te}static{v.define([fe,re,y])}static{this.styles=P}connectedCallback(){T(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return u`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(1)}
        label=${this.h1Label}
        icon=${fe.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(`heading`,{level:1})}></forge-rte-tool-button>
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(2)}
        label=${this.h2Label}
        icon=${re.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(`heading`,{level:2})}></forge-rte-tool-button>
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(3)}
        label=${this.h3Label}
        icon=${y.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(`heading`,{level:3})}></forge-rte-tool-button>
    `}async _toggle(e){try{let t=this._editorContext.isActive(`heading`,{level:e});if(this._editorContext.editor?.chain().focus().toggleHeading({level:e}).run()){let n=t?`Paragraph style`:`Heading ${e}`;this._editorContext.announce(n)}else console.warn(`[RTE Heading] Command execution failed for level ${e}`)}catch(t){console.error(`[RTE Heading] Error toggling heading ${e}:`,t)}}};o([d({type:String,attribute:`h1-label`})],G.prototype,`h1Label`,void 0),o([d({type:String,attribute:`h2-label`})],G.prototype,`h2Label`,void 0),o([d({type:String,attribute:`h3-label`})],G.prototype,`h3Label`,void 0),o([s(),f({context:x,subscribe:!0})],G.prototype,`_editorContext`,void 0),G=o([p(Te)],G);var Ee,De=`forge-rte-italic`,K=class extends l{constructor(){super(...arguments),this.label=`Italic`,this.extensions=j.italic}static{Ee=i}static{this[Ee]=De}static{v.define(pe)}static{this.styles=P}connectedCallback(){T(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return u`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${pe.name}
        keyboard-shortcut="Control+I"
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(w.name)}></forge-rte-tool-button>
    `}_toggle(e){try{let e=this._editorContext.isActive(w.name);if(this._editorContext.editor?.chain().focus().toggleItalic().run()){let t=e?`Italic removed`:`Italic applied`;this._editorContext.announce(t)}else console.warn(`[RTE Italic] Command execution failed`)}catch(e){console.error(`[RTE Italic] Error toggling italic:`,e)}}};o([d({type:String})],K.prototype,`label`,void 0),o([s(),f({context:x,subscribe:!0})],K.prototype,`_editorContext`,void 0),K=o([p(De)],K);var Oe,ke=`forge-rte-link`,q=class extends l{constructor(){super(...arguments),this.label=`Link`,this.autoProtocol=!0,this.extensions=j.link,this._linkUrl=``,this._validationError=``,this._validationWarning=``,this._linkText=``,this._urlTouched=!1,this.#e=``,this.#t=``}static{Oe=i}static{this[Oe]=ke}static{v.define(m),r()}static{this.styles=[P,a`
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
    `]}#e;#t;connectedCallback(){T(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}updated(e){e.has(`_popoverAnchor`)&&this._popoverAnchor&&this.updateComplete.then(()=>{requestAnimationFrame(()=>{let e=this._linkText?this._linkUrlInput:this._linkTextInput;e?.focus(),e?.select()})})}render(){let e=!!this._popoverAnchor&&this._editorContext.isActive(k.name);return u`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this.#p}
        label=${this.label}
        icon=${m.name}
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
              aria-describedby=${ne(this._validationError?`link-error`:void 0)}
              aria-invalid=${!!this._validationError} />
            ${this._validationError?u`<div id="link-error" slot="support-text">${this._validationError}</div>`:this._validationWarning?u`<div id="link-error" class="warning-message" slot="support-text">${this._validationWarning}</div>`:``}
          </forge-text-field>
          <!-- Kept permanently mounted so screen readers reliably announce content changes -->
          <div class="sr-only" role="alert" aria-atomic="true">${this._validationError}</div>
          <div class="sr-only" role="status" aria-atomic="true">${this._validationWarning}</div>
          <div class="button-group">
            <forge-button variant="tonal" @click=${this.#l} ?disabled=${!!this._validationError}>
              ${e?`Update`:`Apply`}
            </forge-button>
            ${e?u`<forge-button variant="outlined" @click=${this.#u}>Remove Link</forge-button>`:``}
            <forge-button variant="text" @click=${this.#d}>Cancel</forge-button>
          </div>
        </div>
      </forge-popover>
    `}#n(e){e.detail.newState===`closed`&&this.#f()}#r(e){this._linkUrl=e.target.value.trim(),this.#s()}#i(e){this._linkText=e.target.value}#a(e){e.key===`Enter`?(e.preventDefault(),this._validationError||this.#l()):e.key===`Escape`&&(e.preventDefault(),this.#d())}#o(){this._urlTouched=!0,this.#s()}#s(){if(!this._urlTouched||(this._validationError=``,!this._linkUrl))return;let e=2048;if(this._linkUrl.length>e){this._validationError=`URL too long (maximum ${e} characters)`;return}let t=this._linkUrl.toLowerCase().trim();for(let e of O)if(t.startsWith(e)){this._validationError=`Invalid protocol. Only http and https URLs are allowed.`;return}try{let e=decodeURIComponent(t);for(let t of O)if(e.startsWith(t)){this._validationError=`Invalid protocol detected. Only http and https URLs are allowed.`;return}}catch{this._validationError=`Invalid URL encoding`;return}let n=/[^\x00-\x7F]/.test(this._linkUrl),r=this._linkUrl.includes(`xn--`);if(n||r)this._validationWarning=`Warning: This URL contains international characters. Verify carefully to avoid phishing.`;else if(this._validationWarning=``,!/^(https?:\/\/)?([\w-]+(\.[\w-]+)+)(:\d+)?(\/[^\s]*|[?#][^\s]*)?$/.test(this._linkUrl)){this._validationError=`Please enter a valid URL (e.g., https://example.com)`;return}try{let e=this.#c(this._linkUrl),t=new URL(e);if(t.protocol!==`http:`&&t.protocol!==`https:`){this._validationError=`Invalid protocol. Only http and https URLs are allowed.`;return}}catch{this._validationError=`Please enter a valid URL (e.g., https://example.com)`}}#c(e){if(!e)return``;let t=e.trim();return this.autoProtocol&&!t.match(/^[a-zA-Z][a-zA-Z0-9+.-]*:/)?`https://${t}`:t}#l(){if(this._urlTouched=!0,this.#s(),!this._validationError)try{let e=this._editorContext.editor;if(!e)return;if(this._linkUrl){let t=this.#c(this._linkUrl),n=e.isActive(`link`),r=this._linkText!==this.#e,i=e.chain().focus(),a=!1;if(n){let{$head:n}=e.state.selection,a=e.schema.marks[k.name],o=E(n,a,{href:this.#t});if(r&&o){let e=this._linkText||t;i=i.insertContentAt(o,e,{updateSelection:!0}).setTextSelection({from:o.from,to:o.from+e.length})}}else{let{from:n,to:a}=e.state.selection;r&&(i=i.insertContentAt({from:n,to:a},this._linkText||t,{updateSelection:!0}).setTextSelection({from:n,to:n+(this._linkText||t).length}))}a=i.setLink({href:t}).run(),a?this._editorContext.announce(n?`Link updated`:`Link added`):console.warn(`[RTE Link] Failed to apply link`)}else e.chain().focus().unsetLink().run()?this._editorContext.announce(`Link removed`):console.warn(`[RTE Link] Failed to remove link`);this.#f()}catch(e){console.error(`[RTE Link] Error applying link:`,e),this.#f()}}#u(){try{this._editorContext.editor?.chain().focus().unsetLink().run()?this._editorContext.announce(`Link removed`):console.warn(`[RTE Link] Failed to remove link`),this.#f()}catch(e){console.error(`[RTE Link] Error removing link:`,e),this.#f()}}#d(){this.#f()}#f(){this._popoverAnchor=void 0,this._linkUrl=``,this._validationError=``,this._validationWarning=``,this._urlTouched=!1}async#p(e){let{x:n,y:r,height:i,width:a}=this.#m();this._popoverAnchor=new t(n,r,a,i);let o=this._editorContext.editor;if(!o)return;let{href:s}=o?.getAttributes(`link`)??{};this._linkUrl=s??``,this.#t=this._linkUrl;let{from:c,to:l,$head:u}=o.state.selection;if(this._editorContext.isActive(`link`)){let e=o.schema.marks[k.name],t=E(u,e,{href:this.#t});this._linkText=t?o.state.doc.textBetween(t.from,t.to,` `):``}else this._linkText=o.state.doc.textBetween(c,l,` `);this.#e=this._linkText}#m(){let e=this._editorContext.editor?.state.selection;if(e&&e.$from&&e.$to){let t=this._editorContext.editor.view.coordsAtPos(e.$from.pos),n=this._editorContext.editor.view.coordsAtPos(e.$to.pos);return{x:t.left,y:t.top,width:n.left-t.left,height:t.bottom-t.top}}return{x:0,y:0,width:0,height:0}}};o([d({type:String})],q.prototype,`label`,void 0),o([d({type:Boolean,attribute:`auto-protocol`})],q.prototype,`autoProtocol`,void 0),o([s(),f({context:x,subscribe:!0})],q.prototype,`_editorContext`,void 0),o([s()],q.prototype,`_popoverAnchor`,void 0),o([s()],q.prototype,`_linkUrl`,void 0),o([s()],q.prototype,`_validationError`,void 0),o([s()],q.prototype,`_validationWarning`,void 0),o([s()],q.prototype,`_linkText`,void 0),o([s()],q.prototype,`_urlTouched`,void 0),o([e(`#link-text`,!0)],q.prototype,`_linkTextInput`,void 0),o([e(`#link-url`,!0)],q.prototype,`_linkUrlInput`,void 0),q=o([p(ke)],q);var Ae,je=`forge-rte-ordered-list`,J=class extends l{constructor(){super(...arguments),this.label=`Ordered List`,this.extensions=j[`ordered-list`]}static{Ae=i}static{this[Ae]=je}static{v.define(oe)}static{this.styles=P}connectedCallback(){T(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return u`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${oe.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(S.name)}></forge-rte-tool-button>
    `}_toggle(e){try{let e=this._editorContext.isActive(S.name);if(this._editorContext.editor?.chain().focus().toggleOrderedList().run()){let t=e?`List removed`:`Numbered list`;this._editorContext.announce(t)}else console.warn(`[RTE OrderedList] Command execution failed`)}catch(e){console.error(`[RTE OrderedList] Error toggling ordered list:`,e)}}};o([d({type:String})],J.prototype,`label`,void 0),o([s(),f({context:x,subscribe:!0})],J.prototype,`_editorContext`,void 0),J=o([p(je)],J);var Me=Symbol.for(``),Ne=e=>{if(e?.r===Me)return e?._$litStatic$},Pe=e=>({_$litStatic$:e,r:Me}),Fe=new Map,Y=(e=>(t,...n)=>{let r=n.length,i,a,o=[],s=[],c,l=0,u=!1;for(;l<r;){for(c=t[l];l<r&&(a=n[l],(i=Ne(a))!==void 0);)c+=i+t[++l],u=!0;l!==r&&s.push(a),o.push(c),l++}if(l===r&&o.push(t[r]),u){let e=o.join(`$$lit$$`);(t=Fe.get(e))===void 0&&(o.raw=o,Fe.set(e,t=o)),n=s}return e(t,...n)})(u),Ie,Le=`forge-rte-underline`,X=class extends l{constructor(){super(...arguments),this.label=`Underline`,this.extensions=j.underline}static{Ie=i}static{this[Ie]=Le}static{v.define(b)}static{this.styles=P}connectedCallback(){T(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return u`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${b.name}
        keyboard-shortcut="Control+U"
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(C.name)}></forge-rte-tool-button>
    `}_toggle(e){try{let e=this._editorContext.isActive(C.name);if(this._editorContext.editor?.chain().focus().toggleUnderline().run()){let t=e?`Underline removed`:`Underline applied`;this._editorContext.announce(t)}else console.warn(`[RTE Underline] Command execution failed`)}catch(e){console.error(`[RTE Underline] Error toggling underline:`,e)}}};o([d({type:String})],X.prototype,`label`,void 0),o([s(),f({context:x,subscribe:!0})],X.prototype,`_editorContext`,void 0),X=o([p(Le)],X);var Re,ze=`forge-rte-strike`,Z=class extends l{constructor(){super(...arguments),this.label=`Strikethrough`,this.extensions=j.strike}static{Re=i}static{this[Re]=ze}static{v.define(ue)}static{this.styles=P}connectedCallback(){T(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return u`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${ue.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(N.name)}></forge-rte-tool-button>
    `}async _toggle(e){try{let e=this._editorContext.isActive(N.name);if(this._editorContext.editor?.chain().focus().toggleStrike().run()){let t=e?`Strikethrough removed`:`Strikethrough applied`;this._editorContext.announce(t)}else console.warn(`[RTE Strike] Command execution failed`)}catch(e){console.error(`[RTE Strike] Error toggling strike:`,e)}}};o([d({type:String})],Z.prototype,`label`,void 0),o([s(),f({context:x,subscribe:!0})],Z.prototype,`_editorContext`,void 0),Z=o([p(ze)],Z);var Be,Ve=`forge-rte-undo-redo`,Q=class extends l{constructor(){super(...arguments),this.undoLabel=`Undo`,this.redoLabel=`Redo`,this.extensions=j[`undo-redo`]}static{Be=i}static{this[Be]=Ve}static{v.define([g,ae])}static{this.styles=P}connectedCallback(){T(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return u`
      <forge-rte-tool-button
        no-toggle
        @forge-rte-tool-toggle=${this.#n}
        label=${this.undoLabel}
        icon=${g.name}
        keyboard-shortcut="Control+Z"
        .controlsElement=${this._editorContext.controlsElement}
        ?disabled=${!this._editorContext.isEditable()||!this.#e()}></forge-rte-tool-button>
      <forge-rte-tool-button
        no-toggle
        @forge-rte-tool-toggle=${this.#r}
        label=${this.redoLabel}
        icon=${ae.name}
        keyboard-shortcut="Control+Shift+Z"
        .controlsElement=${this._editorContext.controlsElement}
        ?disabled=${!this._editorContext.isEditable()||!this.#t()}></forge-rte-tool-button>
    `}#e(){let e=this._editorContext.editor;return!!e&&!e.isDestroyed&&!!e.can().undo()}#t(){let e=this._editorContext.editor;return!!e&&!e.isDestroyed&&!!e.can().redo()}#n(){try{this._editorContext.editor?.chain().focus().undo().run()?this._editorContext.announce(`Undo`):console.warn(`[RTE UndoRedo] Undo command execution failed`)}catch(e){console.error(`[RTE UndoRedo] Error executing undo:`,e)}}#r(){try{this._editorContext.editor?.chain().focus().redo().run()?this._editorContext.announce(`Redo`):console.warn(`[RTE UndoRedo] Redo command execution failed`)}catch(e){console.error(`[RTE UndoRedo] Error executing redo:`,e)}}};o([d({type:String,attribute:`undo-label`})],Q.prototype,`undoLabel`,void 0),o([d({type:String,attribute:`redo-label`})],Q.prototype,`redoLabel`,void 0),o([s(),f({context:x,subscribe:!0})],Q.prototype,`_editorContext`,void 0),Q=o([p(Ve)],Q);var He,Ue=`forge-rte-standard-tools`,We=e=>{let t=Pe(`forge-rte-${e}`);return Y`<${t}></${t}>`},$=class extends l{static{He=i}static{this[He]=Ue}static{this.styles=P}render(){return Y`${me.map((e,t)=>Y`${t?Y`<forge-rte-divider></forge-rte-divider>`:``}${e.map(We)}`)}`}};$=o([p(Ue)],$);