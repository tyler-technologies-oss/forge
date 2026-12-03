import{n as e,r as t}from"./rolldown-runtime-sJBDdmOt.js";import{a as n,t as r}from"./lit-html-SpIZ5SkX.js";import{v as i}from"./iframe-DcieFa4R.js";import{k as a,t as o,tt as s}from"./tyler-icons-ClJZKc2U.js";import{l as c,m as l,s as u}from"./utils-CGTo0rly.js";import{n as d,t as f}from"./decorators-CqB-AT9n.js";import{o as p,t as m}from"./icon-BYuyON_s.js";import{t as h}from"./icon-button-DvRJtJg1.js";import{t as g}from"./tooltip-CoCS7tSd.js";import{r as _,t as v}from"./style-map-C_WKUe4Y.js";import{t as y}from"./button-area-BJmiRJ3n.js";import{t as b}from"./card-BjvlA3Uf.js";var x;function S(){return(S=e((()=>{x=`forge-card{--forge-card-padding:0;width:320px;max-width:100%}.content{align-items:center;gap:8px;padding:16px;display:flex}.content>:first-child{margin-inline-end:auto}`})))()}var C=t({Demo:()=>O,__namedExportsOrder:()=>k,default:()=>D}),w,T,E,D,O,k;function A(){return(A=e((()=>{i(),v(),l(),m(),o(),b(),y(),h(),g(),S(),f(),{action:w}=__STORYBOOK_MODULE_ACTIONS__,T=`forge-button-area`,p.define([s,a]),E=w(`click`),D={title:`Components/Button Area`,render:e=>{let t=c(e),i=t?_(t):r;return n`
      <forge-card>
        <forge-button-area ?disabled=${e.disabled} @click=${E} style=${i}>
          <button slot="button" aria-labelledby="button-heading"></button>
          <div class="content">
            <div>
              <div id="button-heading">Heading</div>
              <div>Content</div>
            </div>
            <forge-icon-button forge-ignore>
              <forge-icon role="img" name="favorite" aria-label="A heart graphic"></forge-icon>
            </forge-icon-button>
            <forge-tooltip>Favorite</forge-tooltip>
            <forge-icon name="chevron_right"></forge-icon>
          </div>
        </forge-button-area>
      </forge-card>
    `},component:T,decorators:[d(x)],parameters:{actions:{disable:!0}},argTypes:{...u({tagName:T})},args:{}},O={},O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{}`,...O.parameters?.docs?.source}}},k=[`Demo`]})))()}export{O as n,A as r,C as t};