import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{v as r}from"./iframe-DXu4RZ3g.js";import{l as i,m as a,n as o,s}from"./utils-c5C_ybm0.js";import{i as c}from"./icon-BC37_Ier.js";import{Mt as l,Nt as u,a as d,t as f}from"./tyler-icons-DG82bFJD.js";import{t as p}from"./icon-CKZGKxEp.js";import{r as m,t as h}from"./style-map-C_WKUe4Y.js";import{n as g,t as _}from"./chip-set-C1DtwtTh.js";var v,y,b,x,S,C,w,T;function E(){return(E=e((()=>{p(),f(),r(),h(),a(),g(),_(),{action:v}=__STORYBOOK_MODULE_ACTIONS__,c.define([l,u,d]),y=`forge-chip-set`,b=`forge-chip`,x=v(`forge-chip-select`),S=v(`forge-chip-delete`),C={title:`Components/Chips`,render:e=>{let r=i(e),a=r?m(r):n;return t`
      <forge-chip-set
        .vertical=${e.vertical}
        .type=${e.type}
        .dense=${e.dense}
        .disabled=${e.disabled}
        .invalid=${e.invalid}
        .theme=${e.theme}
        style=${a}
        @forge-chip-select=${x}
        @forge-chip-delete=${S}>
        <forge-chip value="payments"> Payments ${e.withIcon?t`<forge-icon name="payment" slot=${e.iconSlot}></forge-icon>`:n} </forge-chip>
        <forge-chip value="bills"> Bills ${e.withIcon?t`<forge-icon name="payments" slot=${e.iconSlot}></forge-icon>`:n} </forge-chip>
        <forge-chip value="adjustments">
          Adjustments ${e.withIcon?t`<forge-icon name="adjust" slot=${e.iconSlot}></forge-icon>`:n}
        </forge-chip>
      </forge-chip-set>
    `},component:y,subcomponents:{Chip:b},argTypes:{...s({tagName:y,controls:{theme:{control:`select`,options:o},type:{control:`select`,options:[`choice`,`filter`,`action`,`input`,`field`]}}}),...s({tagName:b,include:/^--forge-chip/}),withIcon:{control:`boolean`},iconSlot:{control:`select`,options:[`start`,`end`],if:{arg:`icon`,eq:!0}}},args:{withIcon:!1,iconSlot:`end`,vertical:!1,type:`action`,dense:!1,disabled:!1,invalid:!1,theme:`primary`}},w={},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{}`,...w.parameters?.docs?.source}}},T=[`Demo`]})))()}E();export{w as Demo,T as __namedExportsOrder,C as default};