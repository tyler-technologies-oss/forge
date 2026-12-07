import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t}from"./lit-html-SpIZ5SkX.js";import{v as n}from"./iframe-D248Av3Q.js";import{$ as r,M as i,N as a,j as o,t as s}from"./dist-CFa9tBi6.js";import{p as c,r as l}from"./async-directive-CDibq2SV.js";import{n as u,t as d}from"./decorators-C6QnIPxM.js";import{m as f,o as p,s as m}from"./utils-Ch5ZwFLm.js";import{n as h,t as g}from"./base-lit-element--UZsWXSF.js";import{n as _,p as v}from"./constants-DvoRZrQD.js";import{t as y}from"./decorate-2OK4V6AF.js";import{t as b}from"./open-icon-CY8GKxR-.js";import{a as x,n as S,o as C,r as w,t as T}from"./expansion-panel-XU-sCt0W.js";import{t as E}from"./divider-DPPn5C-I.js";var D,O;function k(){return(k=e((()=>{s(),l(),h(),w(),C(),D=`forge-accordion`,O=class extends g{static{this[a]=D}static{this[i]=[S]}#e=e=>this.#t(e);connectedCallback(){super.connectedCallback(),this.addEventListener(`forge-expansion-panel-toggle`,this.#e)}createRenderRoot(){return this}#t(e){!e.detail||this.panelSelector&&!e.target.matches(this.panelSelector)||(e.stopPropagation(),!this.#n(e.target)&&(this.#r().forEach(t=>{e.target!==t&&!this.#n(t)&&t.open&&t[x](!1)}),this.dispatchEvent(new CustomEvent(`forge-accordion-toggle`,{detail:e.target,bubbles:!0,composed:!0}))))}#n(e){return!e||!this.contains(e)?!1:r(e,this).some(e=>e.tagName.toLocaleLowerCase()===`forge-expansion-panel`)}#r(){return this.panelSelector?Array.from(this.querySelectorAll(this.panelSelector)).filter(e=>e.tagName.toLocaleLowerCase()===`forge-expansion-panel`):Array.from(this.children).filter(e=>e.tagName.toLocaleLowerCase()===`forge-expansion-panel`)}},y([c({type:String,attribute:`panel-selector`,reflect:!0})],O.prototype,`panelSelector`,void 0),o(D,O)})))()}var A;function j(){return(j=e((()=>{v(),A=`${_}accordion`,`${A}`})))()}function M(){return(M=e((()=>{s(),k(),j()})))()}var N;function P(){return(P=e((()=>{N=`forge-accordion{width:200px;display:inline-block}forge-accordion forge-expansion-panel>div{justify-content:space-between;align-items:center;display:flex}`})))()}var F,I,L,R;function z(){return(z=e((()=>{n(),d(),f(),M(),E(),T(),b(),P(),F=`forge-accordion`,I={title:`Components/Accordion`,render:e=>p(F,e),component:F,decorators:[u(N)],parameters:{actions:{disable:!0}},argTypes:{...m({tagName:F,exclude:[`panelSelector`]})}},L={render:()=>t`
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