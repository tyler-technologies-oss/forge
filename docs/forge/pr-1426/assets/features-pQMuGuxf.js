import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{T as r,v as i,y as a}from"./iframe-BntbI3mZ.js";import{N as o,t as s}from"./dist-CFa9tBi6.js";import{B as ee,Ct as c,Lt as te,St as ne,_t as re,bt as ie,c as l,dt as ae,en as oe,ft as se,gt as ce,ht as le,i as u,mt as ue,pn as de,pt as fe,vt as pe,xt as me,yt as he}from"./icon-GFl3SLq2.js";import{y as ge}from"./core-CRldM-sz.js";import{n as d,t as f}from"./consume-BHg1TYBx.js";import{c as p,d as m,h,p as g,r as _}from"./async-directive-C7V7Sz5z.js";import{t as _e}from"./button-DiAvQ5ba.js";import{t as ve}from"./icon-button-CNTiJlKZ.js";import{t as ye}from"./divider-CFdaCFfF.js";import{r as be,t as xe}from"./if-defined-B1ve8lTA.js";import{n as v,t as y}from"./tslib.es6-2OK4V6AF.js";import{a as b,i as Se,o as x,t as Ce}from"./static-html-q9_7cuWl.js";import{r as we,t as Te}from"./live-kQOM6I6W.js";import{C as Ee,D as S,E as C,O as w,S as De,T as Oe,_ as ke,a as Ae,b as je,c as Me,d as Ne,f as T,g as Pe,h as Fe,i as E,l as Ie,m as Le,n as Re,o as D,p as ze,r as Be,s as O,u as Ve,v as He,w as Ue,x as We,y as Ge}from"./esm-CsCSNJAG.js";var k;function A(){return(A=e((()=>{i(),k=r`
  :host {
    display: contents;
  }
`})))()}var Ke,j,M;function N(){return(N=e((()=>{v(),d(),x(),i(),_(),Te(),A(),Re(),s(),j=`forge-rte-tool-button`,M=class extends a{constructor(){super(...arguments),this.label=`Tool`,this.disabled=!1,this.active=!1,this.noToggle=!1,this.controlsElement=null}static{Ke=o}static{this[Ke]=j}static{ve()}static{this.styles=k}connectedCallback(){super.connectedCallback(),this._toolbarFocus?.requestSync()}disconnectedCallback(){let e=this._toolbarFocus;super.disconnectedCallback(),e?.requestSync()}updated(e){super.updated(e),e.has(`disabled`)&&this._toolbarFocus?.requestSync(),e.has(`controlsElement`)&&this._iconButton&&`ariaControlsElements`in this._iconButton&&(this._iconButton.ariaControlsElements=this.controlsElement?[this.controlsElement]:null)}render(){return t`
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
        tabindex=${this.disabled?n:we(this.#e)}
        aria-label=${this.label}
        aria-keyshortcuts=${this.keyboardShortcut||``}>
        <forge-icon .name=${this.icon}></forge-icon>
        <forge-icon slot="on" .name=${this.icon}></forge-icon>
      </forge-icon-button>
    `}get#e(){return!this._toolbarFocus||this._toolbarFocus.isTabStop(this)?`0`:`-1`}focus(e){this._iconButton?.focus(e)}async _toggle(e){e.preventDefault(),this.dispatchEvent(new CustomEvent(`forge-rte-tool-toggle`,{detail:e.detail}))}#t(){this.noToggle&&this.dispatchEvent(new CustomEvent(`forge-rte-tool-toggle`,{detail:!1}))}#n(e){e.preventDefault()}#r(e){(e.key===` `||e.key===`Enter`)&&(e.preventDefault(),e.target.click())}},y([g()],M.prototype,`label`,void 0),y([g()],M.prototype,`icon`,void 0),y([g({type:Boolean})],M.prototype,`disabled`,void 0),y([g({type:Boolean})],M.prototype,`active`,void 0),y([g({attribute:`keyboard-shortcut`})],M.prototype,`keyboardShortcut`,void 0),y([g({type:Boolean,attribute:`no-toggle`})],M.prototype,`noToggle`,void 0),y([g({attribute:!1})],M.prototype,`controlsElement`,void 0),y([p(`forge-icon-button`)],M.prototype,`_iconButton`,void 0),y([m(),f({context:Be,subscribe:!0})],M.prototype,`_toolbarFocus`,void 0),M=y([h(j)],M)})))()}var qe,P,F;function I(){return(I=e((()=>{v(),d(),x(),l(),i(),_(),s(),w(),D(),A(),N(),P=`forge-rte-align`,F=class extends a{constructor(){super(...arguments),this.leftLabel=`Align Left`,this.centerLabel=`Align Center`,this.rightLabel=`Align Right`,this.justifyLabel=`Justify`,this.extensions=E.align}static{qe=o}static{this[qe]=P}static{u.define([fe,ae,ue,se])}static{this.styles=k}connectedCallback(){C(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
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
        icon=${ae.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive({textAlign:`center`})}></forge-rte-tool-button>
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(`right`)}
        label=${this.rightLabel}
        icon=${ue.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive({textAlign:`right`})}></forge-rte-tool-button>
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(`justify`)}
        label=${this.justifyLabel}
        icon=${se.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive({textAlign:`justify`})}></forge-rte-tool-button>
    `}async _toggle(e){try{let t=this._editorContext.isActive({textAlign:e}),n=this._editorContext.editor?.chain().focus().toggleTextAlign(e).run();n&&!t?this._editorContext.announce({left:`Left aligned`,center:`Center aligned`,right:`Right aligned`,justify:`Justified`}[e]):n||console.warn(`[RTE Align] Command execution failed for ${e}`)}catch(t){console.error(`[RTE Align] Error toggling ${e} alignment:`,t)}}},y([g({type:String,attribute:`left-label`})],F.prototype,`leftLabel`,void 0),y([g({type:String,attribute:`center-label`})],F.prototype,`centerLabel`,void 0),y([g({type:String,attribute:`right-label`})],F.prototype,`rightLabel`,void 0),y([g({type:String,attribute:`justify-label`})],F.prototype,`justifyLabel`,void 0),y([m(),f({context:S,subscribe:!0})],F.prototype,`_editorContext`,void 0),F=y([h(P)],F)})))()}var Je,L,R;function z(){return(z=e((()=>{v(),d(),We(),x(),l(),i(),_(),s(),w(),D(),A(),N(),L=`forge-rte-bold`,R=class extends a{constructor(){super(...arguments),this.label=`Bold`,this.extensions=E.bold}static{Je=o}static{this[Je]=L}static{u.define(le)}static{this.styles=k}connectedCallback(){C(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${le.name}
        keyboard-shortcut="Control+B"
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(je.name)}></forge-rte-tool-button>
    `}async _toggle(e){try{let e=this._editorContext.isActive(je.name);if(this._editorContext.editor?.chain().focus().toggleBold().run()){let t=e?`Bold removed`:`Bold applied`;this._editorContext.announce(t)}else console.warn(`[RTE Bold] Command execution failed`)}catch(e){console.error(`[RTE Bold] Error toggling bold:`,e)}}},y([g({type:String})],R.prototype,`label`,void 0),y([m(),f({context:S,subscribe:!0})],R.prototype,`_editorContext`,void 0),R=y([h(L)],R)})))()}var Ye,B,V;function H(){return(H=e((()=>{v(),d(),Ne(),x(),l(),i(),_(),s(),w(),D(),A(),N(),B=`forge-rte-bullet-list`,V=class extends a{constructor(){super(...arguments),this.label=`Bullet List`,this.extensions=E[`bullet-list`]}static{Ye=o}static{this[Ye]=B}static{u.define(ie)}static{this.styles=k}connectedCallback(){C(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${ie.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(Ie.name)}></forge-rte-tool-button>
    `}_toggle(e){try{let e=this._editorContext.isActive(Ie.name);if(this._editorContext.editor?.chain().focus().toggleBulletList().run()){let t=e?`List removed`:`Bullet list`;this._editorContext.announce(t)}else console.warn(`[RTE BulletList] Command execution failed`)}catch(e){console.error(`[RTE BulletList] Error toggling bullet list:`,e)}}},y([g({type:String})],V.prototype,`label`,void 0),y([m(),f({context:S,subscribe:!0})],V.prototype,`_editorContext`,void 0),V=y([h(B)],V)})))()}var Xe,U,W;function Ze(){return(Ze=e((()=>{v(),d(),ze(),x(),l(),i(),_(),s(),w(),D(),A(),N(),U=`forge-rte-code`,W=class extends a{constructor(){super(...arguments),this.label=T.name,this.extensions=E.code}static{Xe=o}static{this[Xe]=U}static{u.define(ee)}static{this.styles=k}connectedCallback(){C(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${ee.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(T.name)}></forge-rte-tool-button>
    `}async _toggle(e){try{let e=this._editorContext.isActive(T.name);if(this._editorContext.editor?.chain().focus().toggleCode().run()){let t=e?`Code removed`:`Code applied`;this._editorContext.announce(t)}else console.warn(`[RTE Code] Command execution failed`)}catch(e){console.error(`[RTE Code] Error toggling code:`,e)}}},y([g({type:String})],W.prototype,`label`,void 0),y([m(),f({context:S,subscribe:!0})],W.prototype,`_editorContext`,void 0),W=y([h(U)],W)})))()}var Qe,$e,et;function tt(){return(tt=e((()=>{v(),x(),i(),_(),A(),s(),$e=`forge-rte-divider`,et=class extends a{static{Qe=o}static{this[Qe]=$e}static{ye()}static{this.styles=[k,r`
      forge-divider {
        height: 24px;
      }
    `]}render(){return t`<forge-divider vertical part="forge-divider" exportparts="root:forge-divider-root"></forge-divider>`}},et=y([h($e)],et)})))()}var nt,rt,G;function it(){return(it=e((()=>{v(),d(),x(),l(),i(),_(),s(),w(),D(),A(),N(),rt=`forge-rte-heading`,G=class extends a{constructor(){super(...arguments),this.h1Label=`Heading 1`,this.h2Label=`Heading 2`,this.h3Label=`Heading 3`,this.extensions=E.heading}static{nt=o}static{this[nt]=rt}static{u.define([ce,re,pe])}static{this.styles=k}connectedCallback(){C(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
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
        icon=${re.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(`heading`,{level:2})}></forge-rte-tool-button>
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${()=>this._toggle(3)}
        label=${this.h3Label}
        icon=${pe.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(`heading`,{level:3})}></forge-rte-tool-button>
    `}async _toggle(e){try{let t=this._editorContext.isActive(`heading`,{level:e});if(this._editorContext.editor?.chain().focus().toggleHeading({level:e}).run()){let n=t?`Paragraph style`:`Heading ${e}`;this._editorContext.announce(n)}else console.warn(`[RTE Heading] Command execution failed for level ${e}`)}catch(t){console.error(`[RTE Heading] Error toggling heading ${e}:`,t)}}},y([g({type:String,attribute:`h1-label`})],G.prototype,`h1Label`,void 0),y([g({type:String,attribute:`h2-label`})],G.prototype,`h2Label`,void 0),y([g({type:String,attribute:`h3-label`})],G.prototype,`h3Label`,void 0),y([m(),f({context:S,subscribe:!0})],G.prototype,`_editorContext`,void 0),G=y([h(rt)],G)})))()}var at,ot,K;function st(){return(st=e((()=>{v(),d(),He(),x(),l(),i(),_(),s(),w(),D(),A(),N(),ot=`forge-rte-italic`,K=class extends a{constructor(){super(...arguments),this.label=`Italic`,this.extensions=E.italic}static{at=o}static{this[at]=ot}static{u.define(he)}static{this.styles=k}connectedCallback(){C(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${he.name}
        keyboard-shortcut="Control+I"
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(Ge.name)}></forge-rte-tool-button>
    `}_toggle(e){try{let e=this._editorContext.isActive(Ge.name);if(this._editorContext.editor?.chain().focus().toggleItalic().run()){let t=e?`Italic removed`:`Italic applied`;this._editorContext.announce(t)}else console.warn(`[RTE Italic] Command execution failed`)}catch(e){console.error(`[RTE Italic] Error toggling italic:`,e)}}},y([g({type:String})],K.prototype,`label`,void 0),y([m(),f({context:S,subscribe:!0})],K.prototype,`_editorContext`,void 0),K=y([h(ot)],K)})))()}var ct,lt,q;function ut(){return(ut=e((()=>{v(),d(),Oe(),Me(),x(),l(),i(),_(),xe(),w(),D(),A(),Ee(),s(),N(),lt=`forge-rte-link`,q=class extends a{constructor(){super(...arguments),this.label=`Link`,this.autoProtocol=!0,this.extensions=E.link,this._linkUrl=``,this._validationError=``,this._validationWarning=``,this._linkText=``,this._urlTouched=!1,this.#e=``,this.#t=``}static{ct=o}static{this[ct]=lt}static{u.define(te),_e()}static{this.styles=[k,r`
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
    `]}#e;#t;connectedCallback(){C(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}updated(e){e.has(`_popoverAnchor`)&&this._popoverAnchor&&this.updateComplete.then(()=>{requestAnimationFrame(()=>{let e=this._linkText?this._linkUrlInput:this._linkTextInput;e?.focus(),e?.select()})})}render(){let e=!!this._popoverAnchor&&this._editorContext.isActive(O.name);return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this.#p}
        label=${this.label}
        icon=${te.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(O.name)}></forge-rte-tool-button>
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
              aria-describedby=${be(this._validationError?`link-error`:void 0)}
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
    `}#n(e){e.detail.newState===`closed`&&this.#f()}#r(e){this._linkUrl=e.target.value.trim(),this.#s()}#i(e){this._linkText=e.target.value}#a(e){e.key===`Enter`?(e.preventDefault(),this._validationError||this.#l()):e.key===`Escape`&&(e.preventDefault(),this.#d())}#o(){this._urlTouched=!0,this.#s()}#s(){if(!this._urlTouched||(this._validationError=``,!this._linkUrl))return;let e=2048;if(this._linkUrl.length>e){this._validationError=`URL too long (maximum ${e} characters)`;return}let t=this._linkUrl.toLowerCase().trim();for(let e of De)if(t.startsWith(e)){this._validationError=`Invalid protocol. Only http and https URLs are allowed.`;return}try{let e=decodeURIComponent(t);for(let t of De)if(e.startsWith(t)){this._validationError=`Invalid protocol detected. Only http and https URLs are allowed.`;return}}catch{this._validationError=`Invalid URL encoding`;return}let n=/[^\x00-\x7F]/.test(this._linkUrl),r=this._linkUrl.includes(`xn--`);if(n||r)this._validationWarning=`Warning: This URL contains international characters. Verify carefully to avoid phishing.`;else if(this._validationWarning=``,!/^(https?:\/\/)?([\w-]+(\.[\w-]+)+)(:\d+)?(\/[^\s]*|[?#][^\s]*)?$/.test(this._linkUrl)){this._validationError=`Please enter a valid URL (e.g., https://example.com)`;return}try{let e=this.#c(this._linkUrl),t=new URL(e);if(t.protocol!==`http:`&&t.protocol!==`https:`){this._validationError=`Invalid protocol. Only http and https URLs are allowed.`;return}}catch{this._validationError=`Please enter a valid URL (e.g., https://example.com)`}}#c(e){if(!e)return``;let t=e.trim();return this.autoProtocol&&!t.match(/^[a-zA-Z][a-zA-Z0-9+.-]*:/)?`https://${t}`:t}#l(){if(this._urlTouched=!0,this.#s(),!this._validationError)try{let e=this._editorContext.editor;if(!e)return;if(this._linkUrl){let t=this.#c(this._linkUrl),n=e.isActive(`link`),r=this._linkText!==this.#e,i=e.chain().focus(),a=!1;if(n){let{$head:n}=e.state.selection,a=e.schema.marks[O.name],o=Ue(n,a,{href:this.#t});if(r&&o){let e=this._linkText||t;i=i.insertContentAt(o,e,{updateSelection:!0}).setTextSelection({from:o.from,to:o.from+e.length})}}else{let{from:n,to:a}=e.state.selection;r&&(i=i.insertContentAt({from:n,to:a},this._linkText||t,{updateSelection:!0}).setTextSelection({from:n,to:n+(this._linkText||t).length}))}a=i.setLink({href:t}).run(),a?this._editorContext.announce(n?`Link updated`:`Link added`):console.warn(`[RTE Link] Failed to apply link`)}else e.chain().focus().unsetLink().run()?this._editorContext.announce(`Link removed`):console.warn(`[RTE Link] Failed to remove link`);this.#f()}catch(e){console.error(`[RTE Link] Error applying link:`,e),this.#f()}}#u(){try{this._editorContext.editor?.chain().focus().unsetLink().run()?this._editorContext.announce(`Link removed`):console.warn(`[RTE Link] Failed to remove link`),this.#f()}catch(e){console.error(`[RTE Link] Error removing link:`,e),this.#f()}}#d(){this.#f()}#f(){this._popoverAnchor=void 0,this._linkUrl=``,this._validationError=``,this._validationWarning=``,this._urlTouched=!1}async#p(e){let{x:t,y:n,height:r,width:i}=this.#m();this._popoverAnchor=new ge(t,n,i,r);let a=this._editorContext.editor;if(!a)return;let{href:o}=a?.getAttributes(`link`)??{};this._linkUrl=o??``,this.#t=this._linkUrl;let{from:s,to:ee,$head:c}=a.state.selection;if(this._editorContext.isActive(`link`)){let e=a.schema.marks[O.name],t=Ue(c,e,{href:this.#t});this._linkText=t?a.state.doc.textBetween(t.from,t.to,` `):``}else this._linkText=a.state.doc.textBetween(s,ee,` `);this.#e=this._linkText}#m(){let e=this._editorContext.editor?.state.selection;if(e&&e.$from&&e.$to){let t=this._editorContext.editor.view.coordsAtPos(e.$from.pos),n=this._editorContext.editor.view.coordsAtPos(e.$to.pos);return{x:t.left,y:t.top,width:n.left-t.left,height:t.bottom-t.top}}return{x:0,y:0,width:0,height:0}}},y([g({type:String})],q.prototype,`label`,void 0),y([g({type:Boolean,attribute:`auto-protocol`})],q.prototype,`autoProtocol`,void 0),y([m(),f({context:S,subscribe:!0})],q.prototype,`_editorContext`,void 0),y([m()],q.prototype,`_popoverAnchor`,void 0),y([m()],q.prototype,`_linkUrl`,void 0),y([m()],q.prototype,`_validationError`,void 0),y([m()],q.prototype,`_validationWarning`,void 0),y([m()],q.prototype,`_linkText`,void 0),y([m()],q.prototype,`_urlTouched`,void 0),y([p(`#link-text`,!0)],q.prototype,`_linkTextInput`,void 0),y([p(`#link-url`,!0)],q.prototype,`_linkUrlInput`,void 0),q=y([h(lt)],q)})))()}var dt,ft,J;function pt(){return(pt=e((()=>{v(),d(),Ne(),x(),l(),i(),_(),s(),w(),D(),A(),N(),ft=`forge-rte-ordered-list`,J=class extends a{constructor(){super(...arguments),this.label=`Ordered List`,this.extensions=E[`ordered-list`]}static{dt=o}static{this[dt]=ft}static{u.define(me)}static{this.styles=k}connectedCallback(){C(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${me.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(Ve.name)}></forge-rte-tool-button>
    `}_toggle(e){try{let e=this._editorContext.isActive(Ve.name);if(this._editorContext.editor?.chain().focus().toggleOrderedList().run()){let t=e?`List removed`:`Numbered list`;this._editorContext.announce(t)}else console.warn(`[RTE OrderedList] Command execution failed`)}catch(e){console.error(`[RTE OrderedList] Error toggling ordered list:`,e)}}},y([g({type:String})],J.prototype,`label`,void 0),y([m(),f({context:S,subscribe:!0})],J.prototype,`_editorContext`,void 0),J=y([h(ft)],J)})))()}var mt,ht,Y;function X(){return(X=e((()=>{v(),d(),Pe(),x(),l(),i(),_(),s(),w(),D(),A(),N(),ht=`forge-rte-underline`,Y=class extends a{constructor(){super(...arguments),this.label=`Underline`,this.extensions=E.underline}static{mt=o}static{this[mt]=ht}static{u.define(c)}static{this.styles=k}connectedCallback(){C(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${c.name}
        keyboard-shortcut="Control+U"
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(ke.name)}></forge-rte-tool-button>
    `}_toggle(e){try{let e=this._editorContext.isActive(ke.name);if(this._editorContext.editor?.chain().focus().toggleUnderline().run()){let t=e?`Underline removed`:`Underline applied`;this._editorContext.announce(t)}else console.warn(`[RTE Underline] Command execution failed`)}catch(e){console.error(`[RTE Underline] Error toggling underline:`,e)}}},y([g({type:String})],Y.prototype,`label`,void 0),y([m(),f({context:S,subscribe:!0})],Y.prototype,`_editorContext`,void 0),Y=y([h(ht)],Y)})))()}var gt,_t,Z;function vt(){return(vt=e((()=>{v(),d(),Fe(),x(),l(),i(),_(),s(),w(),D(),A(),N(),_t=`forge-rte-strike`,Z=class extends a{constructor(){super(...arguments),this.label=`Strikethrough`,this.extensions=E.strike}static{gt=o}static{this[gt]=_t}static{u.define(ne)}static{this.styles=k}connectedCallback(){C(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
      <forge-rte-tool-button
        .controlsElement=${this._editorContext.controlsElement}
        @forge-rte-tool-toggle=${this._toggle}
        label=${this.label}
        icon=${ne.name}
        ?disabled=${!this._editorContext.isEditable()}
        ?active=${this._editorContext.isActive(Le.name)}></forge-rte-tool-button>
    `}async _toggle(e){try{let e=this._editorContext.isActive(Le.name);if(this._editorContext.editor?.chain().focus().toggleStrike().run()){let t=e?`Strikethrough removed`:`Strikethrough applied`;this._editorContext.announce(t)}else console.warn(`[RTE Strike] Command execution failed`)}catch(e){console.error(`[RTE Strike] Error toggling strike:`,e)}}},y([g({type:String})],Z.prototype,`label`,void 0),y([m(),f({context:S,subscribe:!0})],Z.prototype,`_editorContext`,void 0),Z=y([h(_t)],Z)})))()}var yt,bt,Q;function xt(){return(xt=e((()=>{v(),d(),x(),l(),i(),_(),w(),D(),A(),s(),N(),bt=`forge-rte-undo-redo`,Q=class extends a{constructor(){super(...arguments),this.undoLabel=`Undo`,this.redoLabel=`Redo`,this.extensions=E[`undo-redo`]}static{yt=o}static{this[yt]=bt}static{u.define([de,oe])}static{this.styles=k}connectedCallback(){C(this),super.connectedCallback()}firstUpdated(e){this._editorContext?.registerFeature(this)}render(){return t`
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
        icon=${oe.name}
        keyboard-shortcut="Control+Shift+Z"
        .controlsElement=${this._editorContext.controlsElement}
        ?disabled=${!this._editorContext.isEditable()||!this.#t()}></forge-rte-tool-button>
    `}#e(){let e=this._editorContext.editor;return!!e&&!e.isDestroyed&&!!e.can().undo()}#t(){let e=this._editorContext.editor;return!!e&&!e.isDestroyed&&!!e.can().redo()}#n(){try{this._editorContext.editor?.chain().focus().undo().run()?this._editorContext.announce(`Undo`):console.warn(`[RTE UndoRedo] Undo command execution failed`)}catch(e){console.error(`[RTE UndoRedo] Error executing undo:`,e)}}#r(){try{this._editorContext.editor?.chain().focus().redo().run()?this._editorContext.announce(`Redo`):console.warn(`[RTE UndoRedo] Redo command execution failed`)}catch(e){console.error(`[RTE UndoRedo] Error executing redo:`,e)}}},y([g({type:String,attribute:`undo-label`})],Q.prototype,`undoLabel`,void 0),y([g({type:String,attribute:`redo-label`})],Q.prototype,`redoLabel`,void 0),y([m(),f({context:S,subscribe:!0})],Q.prototype,`_editorContext`,void 0),Q=y([h(bt)],Q)})))()}var St,Ct,wt,$;function Tt(){return(Tt=e((()=>{v(),i(),Ce(),_(),s(),A(),D(),z(),st(),X(),vt(),H(),pt(),it(),I(),xt(),tt(),Ct=`forge-rte-standard-tools`,wt=e=>{let t=Se(`forge-rte-${e}`);return b`<${t}></${t}>`},$=class extends a{static{St=o}static{this[St]=Ct}static{this.styles=k}render(){return b`${Ae.map((e,t)=>b`${t?b`<forge-rte-divider></forge-rte-divider>`:``}${e.map(wt)}`)}`}},$=y([h(Ct)],$)})))()}function Et(){return(Et=e((()=>{s(),I(),z(),H(),Ze(),tt(),it(),st(),ut(),pt(),Tt(),vt(),N(),X(),xt()})))()}export{Et as t};