import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,o as n,t as r}from"./lit-html-SpIZ5SkX.js";import{E as i,c as a,i as o,nn as s}from"./icon-C1aNHOi-.js";import{t as c}from"./icon-j9YwU6hE.js";import{l,m as u,n as d,s as f}from"./utils-C6TPR3zS.js";import{t as p}from"./menu-Dn79p3FC.js";import{r as m,t as h}from"./style-map-C_WKUe4Y.js";import{n as g,t as _}from"./split-button-CaCeLMh9.js";var v,y,b,x;function S(){return(S=e((()=>{c(),_(),a(),n(),h(),u(),p(),o.define([s,i]),v=`forge-split-button`,y={title:`Components/Split Button`,render:e=>{let n=[{label:`Schedule send`,value:`schedule`,leadingIcon:s.name,leadingIconType:`component`},{label:`Save draft`,value:`draft`,leadingIcon:i.name,leadingIconType:`component`}],a=l(e);return t`
      <forge-split-button
        variant=${e.variant}
        theme=${e.theme}
        ?disabled=${e.disabled}
        ?dense=${e.dense}
        ?pill=${e.pill}
        style=${a?m(a):r}>
        <forge-button style="min-width: 100px;">Send</forge-button>
        <forge-menu .options=${n}>
          <forge-button aria-label="Show menu" popover-icon></forge-button>
        </forge-menu>
      </forge-split-button>
    `},component:v,parameters:{actions:{disable:!0}},argTypes:{...f({tagName:v,controls:{variant:{control:{type:`select`},options:[`text`,`outlined`,`filled`,`raised`]},theme:{control:{type:`select`},options:d}}})},args:{variant:`raised`,theme:g.defaults.DEFAULT_THEME,disabled:!1,dense:!1,pill:!1}},b={},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{}`,...b.parameters?.docs?.source}}},x=[`Demo`]})))()}S();export{b as Demo,x as __namedExportsOrder,y as default};