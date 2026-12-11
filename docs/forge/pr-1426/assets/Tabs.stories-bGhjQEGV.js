import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{v as r}from"./iframe-s2FRB1hL.js";import{c as i,i as a,rt as o,ut as s}from"./icon-DG1rrujG.js";import{t as c}from"./icon-CDMLJ8zR.js";import{l,m as u,s as d}from"./utils-C1s5Js0N.js";import{r as f,t as p}from"./style-map-C_WKUe4Y.js";import{n as m,t as h}from"./tab-panel-BAumMsoW.js";var g,_,v,y,b,x,S;function C(){return(C=e((()=>{r(),u(),p(),i(),c(),m(),h(),{action:g}=__STORYBOOK_MODULE_ACTIONS__,_=`forge-tab-bar`,v=g(`forge-tab-bar-change`),y=g(`forge-tab-activate`),a.define([o,s]),b={title:`Components/Tabs`,render:e=>{let r={...l(e)};e.vertical?r[`max-width`]=`200px`:e.scrollButtons&&(r[`max-width`]=`500px`);let i=Object.entries(r).length?f(r):n,a=Array.from({length:e.scrollButtons?20:3}).map((r,i)=>t`<forge-tab>
          ${e.startIcon?t`<forge-icon slot="start" name="favorite"></forge-icon>`:n} Tab ${i+1}
          ${e.endIcon?t`<forge-icon slot="end" name="forge_logo"></forge-icon>`:n}
        </forge-tab>`);return t`
      <forge-tab-bar
        data-aria-label="Demo tabs"
        .disabled=${e.disabled}
        .activeTab=${e.activeTab}
        .vertical=${e.vertical}
        .clustered=${e.clustered}
        .stacked=${e.stacked}
        .inverted=${e.inverted}
        .autoActivate=${e.autoActivate}
        .scrollButtons=${e.scrollButtons}
        style=${i}
        @forge-tab-bar-change=${v}
        @forge-tab-activate=${y}>
        ${a}
      </forge-tab-bar>
    `},component:_,subcomponents:{Tab:`forge-tab`,TabPanel:`forge-tab-panel`},argTypes:{...d({tagName:_,controls:{activeTab:{control:{type:`inline-radio`},options:[0,1,2]}}}),startIcon:{control:{type:`boolean`}},endIcon:{control:{type:`boolean`}}},args:{startIcon:!1,endIcon:!1,disabled:!1,activeTab:0,activeTabName:``,vertical:!1,clustered:!1,stacked:!1,inverted:!1,autoActivate:!1,scrollButtons:!1}},x={},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{}`,...x.parameters?.docs?.source}}},S=[`Demo`]})))()}C();export{x as Demo,S as __namedExportsOrder,b as default};