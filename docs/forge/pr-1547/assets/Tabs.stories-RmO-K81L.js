import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./runtime-N9L0juVZ.js";import{a as r,t as i}from"./lit-html-SpIZ5SkX.js";import{O as a}from"./iframe-B-8bEsZH.js";import{l as o,m as s,s as c}from"./utils-CEQw0O_2.js";import{i as l}from"./icon-DyVO0nwX.js";import{H as u,Y as d,t as f}from"./tyler-icons-DG82bFJD.js";import{t as p}from"./icon-VJASeP1_.js";import{r as m,t as h}from"./style-map-C_WKUe4Y.js";import{n as g,t as _}from"./tab-panel-CpW_vs2o.js";var v,y,b,x,S,C,w;function T(){return(T=e((()=>{n(),a(),s(),h(),f(),p(),g(),_(),t(),{action:v}=__STORYBOOK_MODULE_ACTIONS__,y=`forge-tab-bar`,b=v(`forge-tab-bar-change`),x=v(`forge-tab-activate`),l.define([u,d]),S={title:`Components/Tabs`,render:e=>{let t={...o(e)};e.vertical?t[`max-width`]=`200px`:e.scrollButtons&&(t[`max-width`]=`500px`);let n=Object.entries(t).length?m(t):i,a=Array.from({length:e.scrollButtons?20:3}).map((t,n)=>r`<forge-tab>
          ${e.startIcon?r`<forge-icon slot="start" name="favorite"></forge-icon>`:i} Tab ${n+1}
          ${e.endIcon?r`<forge-icon slot="end" name="forge_logo"></forge-icon>`:i}
        </forge-tab>`);return r`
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
        style=${n}
        @forge-tab-bar-change=${b}
        @forge-tab-activate=${x}>
        ${a}
      </forge-tab-bar>
    `},component:y,subcomponents:{Tab:`forge-tab`,TabPanel:`forge-tab-panel`},argTypes:{...c({tagName:y,controls:{activeTab:{control:{type:`inline-radio`},options:[0,1,2]}}}),startIcon:{control:{type:`boolean`}},endIcon:{control:{type:`boolean`}}},args:{startIcon:!1,endIcon:!1,disabled:!1,activeTab:0,activeTabName:``,vertical:!1,clustered:!1,stacked:!1,inverted:!1,autoActivate:!1,scrollButtons:!1}},C={},w=[`Demo`],C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{}`,...C.parameters?.docs?.source}}}})))()}T();export{C as Demo,w as __namedExportsOrder,S as default};