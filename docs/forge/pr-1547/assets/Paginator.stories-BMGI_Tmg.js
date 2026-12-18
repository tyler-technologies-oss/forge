import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./runtime-N9L0juVZ.js";import{a as r,t as i}from"./lit-html-SpIZ5SkX.js";import{L as a,O as o}from"./iframe-DRH6r7kQ.js";import{m as s,o as c,s as l}from"./utils-CwzHQbfz.js";import{C as u,Mt as ee,S as te,gt as d,ht as f,t as p,x as m,yt as h}from"./dist-BowM7DYC.js";import{c as g,p as _,r as v}from"./async-directive--fV5TfBw.js";import{l as y,n as b,s as x,t as S}from"./base-lit-element-C_c8XFlM.js";import{a as C,i as w}from"./icon-CedUwj05.js";import{K as ne,_t as re,bt as ie,t as ae,vt as oe}from"./tyler-icons-DG82bFJD.js";import{n as se,p as T}from"./constants-BmKBQmDZ.js";import{t as E}from"./decorate-2OK4V6AF.js";import{n as D,t as O}from"./icon-button-UBZnvf51.js";import{n as k,t as A}from"./tooltip-BVLISWeQ.js";import{n as j,t as M}from"./select-Dy-1hGtO.js";var N,P,F,I,L,R,z,B;function V(){return(V=e((()=>{T(),N=`${se}paginator`,P={PAGE_INDEX:`page-index`,PAGE_SIZE:`page-size`,OFFSET:`offset`,TOTAL:`total`,PAGE_SIZE_OPTIONS:`page-size-options`,LABEL:`label`,FIRST_LAST:`first-last`,FIRST:`first`,DISABLED:`disabled`,ALTERNATIVE:`alternative`},F={...P},I={LABEL:`.label > slot[name=label]`,PAGE_SIZE_SELECT:`.page-size-options`,RANGE_LABEL:`.range-label > slot[name=range-label]`,FIRST_PAGE_BUTTON:`.first-page`,FIRST_PAGE_CONTAINER:`#first-page-container`,PREVIOUS_PAGE_BUTTON:`.previous-page`,PREVIOUS_PAGE_CONTAINER:`#previous-page-container`,NEXT_PAGE_BUTTON:`.next-page`,NEXT_PAGE_CONTAINER:`#next-page-container`,LAST_PAGE_BUTTON:`.last-page`,LAST_PAGE_CONTAINER:`#last-page-container`,RANGE_LABEL_ALTERNATIVE:`.alternative-range-label > slot[name=alternative-range-label]`},L={CHANGE:`${N}-change`},R={DEFAULT_PAGE_INDEX:0,DEFAULT_TOTAL:0,DEFAULT_PAGE_SIZE:25,DEFAULT_PAGE_SIZE_OPTIONS:[5,15,25,50,100]},z={DEFAULT_LABEL:`Rows per page:`,RANGE_SEPARATOR_LABEL:`of`},B={elementName:N,observedAttributes:P,attributes:F,selectors:I,events:L,numbers:R,strings:z}})))()}var H;function U(){return(U=e((()=>{H=`:host{display:block}:host([hidden]){display:none}.forge-paginator{gap:var(--forge-spacing-xsmall,8px);display:flex}.container{gap:var(--forge-spacing-medium,16px);align-items:center;display:flex}.label,.range-label,.alternative-range-label{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-label1-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-label1-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-label-font-size-scale,.75)));font-weight:var(--forge-typography-label1-font-weight,400);line-height:var(--forge-typography-label1-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-label-line-height-scale,1.25)));letter-spacing:var(--forge-typography-label1-letter-spacing,.0357143em);text-transform:var(--forge-typography-label1-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-label1-text-decoration,inherit);text-decoration:var(--forge-typography-label1-text-decoration,inherit)}.actions{align-items:center;display:flex}.alternative-range-label{display:none}:host([alternative]) .alternative-range-label{-moz-osx-font-smoothing:grayscale;-webkit-font-smoothing:antialiased;font-family:var(--forge-typography-body1-font-family,var(--forge-typography-font-family,"Roboto", sans-serif));font-size:var(--forge-typography-body1-font-size,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-body-font-size-scale,.875)));font-weight:var(--forge-typography-body1-font-weight,400);line-height:var(--forge-typography-body1-line-height,calc(var(--forge-typography-font-size,1rem) * var(--forge-typography-body-line-height-scale,1.125)));letter-spacing:var(--forge-typography-body1-letter-spacing,.0357143em);text-transform:var(--forge-typography-body1-text-transform,inherit);-webkit-text-decoration:var(--forge-typography-body1-text-decoration,inherit);text-decoration:var(--forge-typography-body1-text-decoration,inherit);display:inline-block}:host([alternative]) .container{display:none}:host([alternative]) .actions{justify-content:var(--forge-paginator-alternative-alignment,start);width:100%}`})))()}var W;function G(){return(G=e((()=>{p(),ae(),o(),v(),b(),x(),D(),C(),M(),k(),V(),U(),W=class extends S{constructor(...e){super(...e),this.#e=B.numbers.DEFAULT_PAGE_INDEX,this.#t=B.numbers.DEFAULT_PAGE_SIZE,this.#n=B.numbers.DEFAULT_TOTAL,this.#r=0,this.#a=``,this.#o=!1,this.pageSizeOptions=B.numbers.DEFAULT_PAGE_SIZE_OPTIONS,this.label=B.strings.DEFAULT_LABEL,this.firstLast=!1,this.first=!1,this.disabled=!1,this.alternative=!1,this.#u=e=>{e.stopPropagation(),this.goToFirstPage()},this.#d=e=>{e.stopPropagation(),this.goToPreviousPage()},this.#f=e=>{e.stopPropagation(),this.goToNextPage()},this.#p=e=>{e.stopPropagation(),this.goToLastPage()},this.#m=e=>{e.stopPropagation();let t=Number(e.detail);this.#h(`page-size`,{pageIndex:0,pageSize:t})?(this.pageIndex=0,this.pageSize=t):e.preventDefault()}}static{this.styles=a(H)}static{this[u]=B.elementName}static{this[te]=[O,j,A]}static{w.define([ne,re,oe,ie])}#e;#t;#n;#r;#i;#a;#o;set pageIndex(e){let t=Number.isFinite(e)?e:B.numbers.DEFAULT_PAGE_INDEX;this.#e!==t&&(this.#e=t,this.#y(),this.#x())}get pageIndex(){return this.#e}set pageSize(e){let t=Number.isFinite(e)?e:B.numbers.DEFAULT_PAGE_SIZE;this.#t!==t&&(this.#t=t,this.#y(),this.#x())}get pageSize(){return this.#t}set offset(e){this.#r!==e&&(this.#r=e,this.#b(e))}get offset(){return this.#r}set total(e){let t=Number.isFinite(e)?e:B.numbers.DEFAULT_TOTAL;this.#n!==t&&(this.#n=t,this.#x(),this.#r>0&&this.#n>0&&this.#b(this.#r))}get total(){return this.#n}set rangeLabelCallback(e){this.#i=e,this.#x()}get rangeLabelCallback(){return this.#i}connectedCallback(){super.connectedCallback(),this.#o=!0}updated(e){e.has(`pageSizeOptions`)&&this.#C()}focus(e){this.#w([this._pageSizeSelect,this._firstPageButton,this._previousPageButton,this._nextPageButton,this._lastPageButton],e)}goToFirstPage(){this.canGoToFirstPage()&&this.#h(`first-page`,{pageIndex:0})&&(this.pageIndex=0)}goToPreviousPage(){if(!this.canGoToPreviousPage())return;let e=this.pageIndex-1;this.#h(`previous-page`,{pageIndex:e})&&(this.pageIndex=e)}goToNextPage(){if(!this.canGoToNextPage())return;let e=this.pageIndex+1;this.#h(`next-page`,{pageIndex:e})&&(this.pageIndex=e)}goToLastPage(){if(!this.canGoToLastPage())return;let e=this.#g();this.#h(`last-page`,{pageIndex:e})&&(this.pageIndex=e)}canGoToFirstPage(){return this.#_()}canGoToPreviousPage(){return this.#_()}canGoToNextPage(){return this.#v()}canGoToLastPage(){return this.#v()}render(){return r`
      <div class="forge-paginator" part="root" forge-popover-host>
        <div class="container" part="container">
          <div class="label" part="label" id="label">
            <slot name="label">${this.label}</slot>
          </div>
          ${this.#s()}
          <div class="range-label" part="range-label">
            <slot name="range-label">${this.#a}</slot>
          </div>
        </div>

        <div class="actions" part="actions">
          ${this.first||this.firstLast?this.#c():i}

          <div id="previous-page-container">
            <forge-icon-button
              class="previous-page"
              part="previous-page-button"
              aria-labelledby="previous-page-tooltip"
              ?disabled=${this.disabled||!this.canGoToPreviousPage()}
              @click=${this.#d}>
              <forge-icon name="keyboard_arrow_left" part="previous-page-button-icon"></forge-icon>
            </forge-icon-button>
            <forge-tooltip placement="top">
              <slot name="previous-page-tooltip" id="previous-page-tooltip">Go to the previous page</slot>
            </forge-tooltip>
          </div>

          <div class="alternative-range-label" part="alternative-range-label">
            <slot name="alternative-range-label">${this.#a}</slot>
          </div>

          <div id="next-page-container">
            <forge-icon-button
              class="next-page"
              part="next-page-button"
              aria-labelledby="next-page-tooltip"
              ?disabled=${this.disabled||!this.canGoToNextPage()}
              @click=${this.#f}>
              <forge-icon name="keyboard_arrow_right" part="next-page-icon"></forge-icon>
            </forge-icon-button>
            <forge-tooltip placement="top">
              <slot name="next-page-tooltip" id="next-page-tooltip">Go to the next page</slot>
            </forge-tooltip>
          </div>

          ${this.firstLast?this.#l():i}
        </div>
      </div>
    `}#s(){return!h(this.pageSizeOptions)||!this.pageSizeOptions.length?i:r`
      <forge-select
        class="page-size-options"
        aria-labelledby="label"
        label-position="none"
        density="extra-small"
        part="page-size-options"
        ?disabled=${this.disabled}
        .value=${String(this.pageSize)}
        @change=${this.#m}></forge-select>
    `}#c(){return r`
      <div id="first-page-container">
        <forge-icon-button
          class="first-page"
          part="first-page-button"
          aria-labelledby="first-page-tooltip"
          ?disabled=${this.disabled||!this.canGoToFirstPage()}
          @click=${this.#u}>
          <forge-icon name="first_page" part="first-page-icon"></forge-icon>
        </forge-icon-button>
        <forge-tooltip placement="top">
          <slot name="first-page-tooltip" id="first-page-tooltip">Go to the first page</slot>
        </forge-tooltip>
      </div>
    `}#l(){return r`
      <div id="last-page-container">
        <forge-icon-button
          class="last-page"
          part="last-page-button"
          aria-labelledby="last-page-tooltip"
          ?disabled=${this.disabled||!this.canGoToLastPage()}
          @click=${this.#p}>
          <forge-icon name="last_page" part="last-page-icon"></forge-icon>
        </forge-icon-button>
        <forge-tooltip placement="top">
          <slot name="last-page-tooltip" id="last-page-tooltip">Go to the last page</slot>
        </forge-tooltip>
      </div>
    `}#u;#d;#f;#p;#m;#h(e,{pageSize:t=this.pageSize,pageIndex:n=this.pageIndex}={}){let r={type:e,pageSize:t,pageIndex:n,offset:n*t},i=new CustomEvent(B.events.CHANGE,{detail:r,bubbles:!0,cancelable:!0});return this.dispatchEvent(i),!i.defaultPrevented}#g(){return Math.ceil(this.total/this.pageSize)-1}#_(){return this.pageIndex>0&&this.pageSize>0}#v(){return this.pageIndex<this.#g()&&this.pageSize>0}#y(){this.#n>0&&(this.#r=this.#e*this.#t)}#b(e){let t=e;t>=this.#n&&(t=this.#n>=this.#t?this.#n-this.#t:0),t=Math.min(Math.max(t,0),this.#n),this.pageIndex=Math.floor(t/this.#t)}#x(){this.#a=this.#S(),this.#o&&ee.instance.announce(this.#a,`polite`)}#S(){if(typeof this.#i==`function`){let e={pageSize:this.#t,pageIndex:this.#e,offset:this.#r,pageStart:this.#e*this.#t+1,pageEnd:Math.min((this.#e+1)*this.#t,this.#n),total:this.#n};return this.#i.call(null,e)}if(this.#t>1){let e=this.#e*this.#t;return`${e+1}-${e<this.#n?Math.min(e+this.#t,this.#n):e+this.#t} ${B.strings.RANGE_SEPARATOR_LABEL} ${this.#n}`}return`${this.#e+1} ${B.strings.RANGE_SEPARATOR_LABEL} ${this.#n}`}#C(){if(!h(this.pageSizeOptions)||!this.pageSizeOptions.length)return;let e=this.pageSizeOptions.map(e=>({label:`${e}`,value:`${e}`})).sort((e,t)=>f(e.value)-f(t.value));this._pageSizeSelect.options=e}#w(e,t){let n=typeof t?.preventScroll!=`boolean`||t.preventScroll;for(let r of e)if(r&&r.isConnected&&!r.disabled&&r.style.display!==`none`){r.focus({...t,preventScroll:n});return}}},E([_({type:Number,reflect:!0,attribute:`page-index`})],W.prototype,`pageIndex`,null),E([_({type:Number,reflect:!0,attribute:`page-size`})],W.prototype,`pageSize`,null),E([_({type:Number,reflect:!0})],W.prototype,`offset`,null),E([_({type:Number,reflect:!0})],W.prototype,`total`,null),E([_({attribute:`page-size-options`,converter:{fromAttribute:e=>e?d(e):B.numbers.DEFAULT_PAGE_SIZE_OPTIONS}})],W.prototype,`pageSizeOptions`,void 0),E([_({reflect:!0,converter:{toAttribute:y}})],W.prototype,`label`,void 0),E([_({type:Boolean,reflect:!0,attribute:`first-last`})],W.prototype,`firstLast`,void 0),E([_({type:Boolean,reflect:!0})],W.prototype,`first`,void 0),E([_({type:Boolean,reflect:!0})],W.prototype,`disabled`,void 0),E([_({type:Boolean,reflect:!0})],W.prototype,`alternative`,void 0),E([_({attribute:!1})],W.prototype,`rangeLabelCallback`,null),E([g(`.first-page`)],W.prototype,`_firstPageButton`,void 0),E([g(`.previous-page`,!0)],W.prototype,`_previousPageButton`,void 0),E([g(`.next-page`,!0)],W.prototype,`_nextPageButton`,void 0),E([g(`.last-page`)],W.prototype,`_lastPageButton`,void 0),E([g(`.page-size-options`,!0)],W.prototype,`_pageSizeSelect`,void 0),m(B.elementName,W)})))()}function K(){return(K=e((()=>{p(),G(),V()})))()}var q,J,Y,X,Z,Q;function $(){return($=e((()=>{n(),s(),K(),t(),{action:q}=__STORYBOOK_MODULE_ACTIONS__,J=`forge-paginator`,Y=q(`forge-paginator-change`),X={title:`Components/Paginator`,render:e=>{let t=c(J,e);return t.addEventListener(`forge-paginator-change`,Y),t},component:J,argTypes:{...l({tagName:J,exclude:[`rangeLabelCallback`],controls:{pageSizeOptions:{control:`object`}}})},args:{pageIndex:0,pageSize:25,pageSizeOptions:[5,15,25,50,100],offset:0,total:100,label:`Rows per page:`,firstLast:!1,first:!1,disabled:!1,alternative:!1}},Z={},Q=[`Demo`],Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{}`,...Z.parameters?.docs?.source}}}})))()}$();export{Z as Demo,Q as __namedExportsOrder,X as default};