import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{v as r}from"./iframe-D248Av3Q.js";import{Ht as i,Vt as a,a as o,t as s}from"./tyler-icons-mvbLgpyE.js";import{l as c,m as l,n as u,s as d}from"./utils-Ch5ZwFLm.js";import{i as f}from"./icon-qDSjxijf.js";import{t as p}from"./icon-Dbw961xJ.js";import{r as m,t as h}from"./style-map-C_WKUe4Y.js";import{n as g,t as _}from"./chip-set-B-jOFfYU.js";var v,y,b,x,S,C,w,T;function E(){return(E=e((()=>{p(),s(),r(),h(),l(),g(),_(),{action:v}=__STORYBOOK_MODULE_ACTIONS__,f.define([a,i,o]),y=`forge-chip-set`,b=`forge-chip`,x=v(`forge-chip-select`),S=v(`forge-chip-delete`),C={title:`Components/Chips`,render:e=>{let r=c(e),i=r?m(r):n;return t`
      <forge-chip-set
        .vertical=${e.vertical}
        .type=${e.type}
        .dense=${e.dense}
        .disabled=${e.disabled}
        .invalid=${e.invalid}
        .theme=${e.theme}
        style=${i}
        @forge-chip-select=${x}
        @forge-chip-delete=${S}>
        <forge-chip value="payments"> Payments ${e.withIcon?t`<forge-icon name="payment" slot=${e.iconSlot}></forge-icon>`:n} </forge-chip>
        <forge-chip value="bills"> Bills ${e.withIcon?t`<forge-icon name="payments" slot=${e.iconSlot}></forge-icon>`:n} </forge-chip>
        <forge-chip value="adjustments">
          Adjustments ${e.withIcon?t`<forge-icon name="adjust" slot=${e.iconSlot}></forge-icon>`:n}
        </forge-chip>
      </forge-chip-set>
    `},component:y,subcomponents:{Chip:b},argTypes:{...d({tagName:y,controls:{theme:{control:`select`,options:u},type:{control:`select`,options:[`choice`,`filter`,`action`,`input`,`field`]}}}),...d({tagName:b,include:/^--forge-chip/}),withIcon:{control:`boolean`},iconSlot:{control:`select`,options:[`start`,`end`],if:{arg:`icon`,eq:!0}}},args:{withIcon:!1,iconSlot:`end`,vertical:!1,type:`action`,dense:!1,disabled:!1,invalid:!1,theme:`primary`}},w={},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{}`,...w.parameters?.docs?.source}}},T=[`Demo`]})))()}E();export{w as Demo,T as __namedExportsOrder,C as default};