import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{g as r}from"./iframe-gD9KWI4s.js";import{l as i,m as a,s as o}from"./utils-DZgG-jG2.js";import{i as s}from"./icon-B6nf-nfo.js";import{B as c,K as l,t as u}from"./tyler-icons-CVLe9PRD.js";import{t as d}from"./icon-gPkFdS09.js";import{r as f,t as p}from"./style-map-C_WKUe4Y.js";import{n as m,t as h}from"./tab-panel-Kb2ECXau.js";var g,_,v,y,b,x,S;function C(){return(C=e((()=>{r(),a(),p(),u(),d(),m(),h(),{action:g}=__STORYBOOK_MODULE_ACTIONS__,_=`forge-tab-bar`,v=g(`forge-tab-bar-change`),y=g(`forge-tab-activate`),s.define([c,l]),b={title:`Components/Tabs`,render:e=>{let r={...i(e)};e.vertical?r[`max-width`]=`200px`:e.scrollButtons&&(r[`max-width`]=`500px`);let a=Object.entries(r).length?f(r):n,o=Array.from({length:e.scrollButtons?20:3}).map((r,i)=>t`<forge-tab>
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
        style=${a}
        @forge-tab-bar-change=${v}
        @forge-tab-activate=${y}>
        ${o}
      </forge-tab-bar>
    `},component:_,subcomponents:{Tab:`forge-tab`,TabPanel:`forge-tab-panel`},argTypes:{...o({tagName:_,controls:{activeTab:{control:{type:`inline-radio`},options:[0,1,2]}}}),startIcon:{control:{type:`boolean`}},endIcon:{control:{type:`boolean`}}},args:{startIcon:!1,endIcon:!1,disabled:!1,activeTab:0,activeTabName:``,vertical:!1,clustered:!1,stacked:!1,inverted:!1,autoActivate:!1,scrollButtons:!1}},x={},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{}`,...x.parameters?.docs?.source}}},S=[`Demo`]})))()}C();export{x as Demo,S as __namedExportsOrder,b as default};