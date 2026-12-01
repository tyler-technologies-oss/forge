import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,o as n,t as r}from"./lit-html-SpIZ5SkX.js";import{l as i,m as a,s as o}from"./utils-DBTrq9gq.js";import{t as s}from"./focus-indicator-B7YPth08.js";import{r as c,t as l}from"./style-map-C_WKUe4Y.js";var u,d,f,p;function m(){return(m=e((()=>{n(),l(),a(),s(),u=`forge-focus-indicator`,d={title:`Components/Focus Indicator`,render:e=>{let n=i(e),a=n?c(n):r;return t`
      <div style="position: relative; display: inline flex;">
        <button id="target-btn" style="height: 100px; width: 100px; outline: none;">Focus me</button>
        <forge-focus-indicator
          target="target-btn"
          .active=${e.active}
          .inward=${e.inward}
          .circular=${e.circular}
          .allowFocus=${e.allowFocus}
          .focusMode=${e.focusMode}
          style=${a}>
        </forge-focus-indicator>
      </div>
    `},component:u,parameters:{actions:{disable:!0}},argTypes:{...o({tagName:u,exclude:[`targetElement`,`target`],controls:{focusMode:{control:{type:`select`},options:[`focusin`,`focus`]}}})},args:{active:!1,inward:!1,circular:!1,allowFocus:!1,focusMode:`focusin`}},f={},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{}`,...f.parameters?.docs?.source}}},p=[`Demo`]})))()}m();export{f as Demo,p as __namedExportsOrder,d as default};