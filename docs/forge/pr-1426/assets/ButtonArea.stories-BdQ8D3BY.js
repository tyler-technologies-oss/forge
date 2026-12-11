import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{v as r}from"./iframe-s2FRB1hL.js";import{P as i,c as a,i as o,rt as s}from"./icon-DG1rrujG.js";import{t as c}from"./icon-CDMLJ8zR.js";import{n as l}from"./icon-button-BCc3tOdB.js";import{t as u}from"./tooltip-Bw10ue9L.js";import{n as d,t as f}from"./decorators-C-VT-UaQ.js";import{l as p,m,s as h}from"./utils-C1s5Js0N.js";import{r as g,t as _}from"./style-map-C_WKUe4Y.js";import{t as v}from"./card-MFw-tCAS.js";import{t as y}from"./button-area-CHr6EDO2.js";var b;function x(){return(x=e((()=>{b=`forge-card{--forge-card-padding:0;width:320px;max-width:100%}.content{align-items:center;gap:8px;padding:16px;display:flex}.content>:first-child{margin-inline-end:auto}`})))()}var S,C,w,T,E,D;function O(){return(O=e((()=>{r(),_(),m(),c(),a(),v(),y(),l(),u(),x(),f(),{action:S}=__STORYBOOK_MODULE_ACTIONS__,C=`forge-button-area`,o.define([s,i]),w=S(`click`),T={title:`Components/Button Area`,render:e=>{let r=p(e),i=r?g(r):n;return t`
      <forge-card>
        <forge-button-area ?disabled=${e.disabled} @click=${w} style=${i}>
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
    `},component:C,decorators:[d(b)],parameters:{actions:{disable:!0}},argTypes:{...h({tagName:C})},args:{}},E={},E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{}`,...E.parameters?.docs?.source}}},D=[`Demo`]})))()}O();export{E as Demo,D as __namedExportsOrder,T as default};