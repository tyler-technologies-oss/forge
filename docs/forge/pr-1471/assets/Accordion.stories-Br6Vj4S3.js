import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t}from"./lit-html-SpIZ5SkX.js";import{g as n}from"./iframe-TSx7HShO.js";import{n as r,t as i}from"./decorators--HV-0cFr.js";import{m as a,o,s}from"./utils-DBTrq9gq.js";import{C as c,S as l,U as u,t as d,x as f}from"./dist-CPhmYI86.js";import{p,r as m}from"./async-directive-BsnLHOb_.js";import{n as h,t as g}from"./base-lit-element-Bvzwc9pr.js";import{n as _,p as v}from"./constants-jVWZdget.js";import{t as y}from"./decorate-2OK4V6AF.js";import{t as b}from"./open-icon-TxKRb692.js";import{a as x,n as S,o as C,r as w,t as T}from"./expansion-panel-RdYIcR4P.js";import{t as E}from"./divider-CpnwU9Ze.js";var D,O;function k(){return(k=e((()=>{d(),m(),h(),w(),C(),D=`forge-accordion`,O=class extends g{static{this[c]=D}static{this[l]=[S]}#e=e=>this.#t(e);connectedCallback(){super.connectedCallback(),this.addEventListener(`forge-expansion-panel-toggle`,this.#e)}createRenderRoot(){return this}#t(e){!e.detail||this.panelSelector&&!e.target.matches(this.panelSelector)||(e.stopPropagation(),!this.#n(e.target)&&(this.#r().forEach(t=>{e.target!==t&&!this.#n(t)&&t.open&&t[x](!1)}),this.dispatchEvent(new CustomEvent(`forge-accordion-toggle`,{detail:e.target,bubbles:!0,composed:!0}))))}#n(e){return!e||!this.contains(e)?!1:u(e,this).some(e=>e.tagName.toLocaleLowerCase()===`forge-expansion-panel`)}#r(){return this.panelSelector?Array.from(this.querySelectorAll(this.panelSelector)).filter(e=>e.tagName.toLocaleLowerCase()===`forge-expansion-panel`):Array.from(this.children).filter(e=>e.tagName.toLocaleLowerCase()===`forge-expansion-panel`)}},y([p({type:String,attribute:`panel-selector`,reflect:!0})],O.prototype,`panelSelector`,void 0),f(D,O)})))()}var A;function j(){return(j=e((()=>{v(),A=`${_}accordion`,`${A}`})))()}function M(){return(M=e((()=>{d(),k(),j()})))()}var N;function P(){return(P=e((()=>{N=`forge-accordion{width:200px;display:inline-block}forge-accordion forge-expansion-panel>div{justify-content:space-between;align-items:center;display:flex}`})))()}var F,I,L,R;function z(){return(z=e((()=>{n(),i(),a(),M(),E(),T(),b(),P(),F=`forge-accordion`,I={title:`Components/Accordion`,render:e=>o(F,e),component:F,decorators:[r(N)],parameters:{actions:{disable:!0}},argTypes:{...s({tagName:F,exclude:[`panelSelector`]})}},L={render:()=>t`
    <forge-accordion>
      <forge-expansion-panel>
        <div slot="header">
          Panel One
          <forge-open-icon></forge-open-icon>
        </div>
        <div>Panel One Content</div>
      </forge-expansion-panel>
      <forge-divider></forge-divider>
      <forge-expansion-panel>
        <div slot="header">
          Panel Two
          <forge-open-icon></forge-open-icon>
        </div>
        <div>Panel Two Content</div>
      </forge-expansion-panel>
      <forge-divider></forge-divider>
      <forge-expansion-panel>
        <div slot="header">
          Panel Three
          <forge-open-icon></forge-open-icon>
        </div>
        <div>Panel Three Content</div>
      </forge-expansion-panel>
    </forge-accordion>
  `},L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
  render: () => html\`
    <forge-accordion>
      <forge-expansion-panel>
        <div slot="header">
          Panel One
          <forge-open-icon></forge-open-icon>
        </div>
        <div>Panel One Content</div>
      </forge-expansion-panel>
      <forge-divider></forge-divider>
      <forge-expansion-panel>
        <div slot="header">
          Panel Two
          <forge-open-icon></forge-open-icon>
        </div>
        <div>Panel Two Content</div>
      </forge-expansion-panel>
      <forge-divider></forge-divider>
      <forge-expansion-panel>
        <div slot="header">
          Panel Three
          <forge-open-icon></forge-open-icon>
        </div>
        <div>Panel Three Content</div>
      </forge-expansion-panel>
    </forge-accordion>
  \`
}`,...L.parameters?.docs?.source}}},R=[`Demo`]})))()}z();export{L as Demo,R as __namedExportsOrder,I as default};