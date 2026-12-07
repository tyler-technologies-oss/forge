import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{v as r}from"./iframe-D248Av3Q.js";import{X as i,rt as a,t as o}from"./tyler-icons-mvbLgpyE.js";import{l as s,m as c,s as l}from"./utils-Ch5ZwFLm.js";import{i as u}from"./icon-qDSjxijf.js";import{t as d}from"./icon-Dbw961xJ.js";import{r as f,t as p}from"./style-map-C_WKUe4Y.js";import{n as m,t as h}from"./tab-panel-R8tC-FBA.js";var g,_,v,y,b,x,S;function C(){return(C=e((()=>{r(),c(),p(),o(),d(),m(),h(),{action:g}=__STORYBOOK_MODULE_ACTIONS__,_=`forge-tab-bar`,v=g(`forge-tab-bar-change`),y=g(`forge-tab-activate`),u.define([i,a]),b={title:`Components/Tabs`,render:e=>{let r={...s(e)};e.vertical?r[`max-width`]=`200px`:e.scrollButtons&&(r[`max-width`]=`500px`);let i=Object.entries(r).length?f(r):n,a=Array.from({length:e.scrollButtons?20:3}).map((r,i)=>t`<forge-tab>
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
    `},component:_,subcomponents:{Tab:`forge-tab`,TabPanel:`forge-tab-panel`},argTypes:{...l({tagName:_,controls:{activeTab:{control:{type:`inline-radio`},options:[0,1,2]}}}),startIcon:{control:{type:`boolean`}},endIcon:{control:{type:`boolean`}}},args:{startIcon:!1,endIcon:!1,disabled:!1,activeTab:0,activeTabName:``,vertical:!1,clustered:!1,stacked:!1,inverted:!1,autoActivate:!1,scrollButtons:!1}},x={},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{}`,...x.parameters?.docs?.source}}},S=[`Demo`]})))()}C();export{x as Demo,S as __namedExportsOrder,b as default};