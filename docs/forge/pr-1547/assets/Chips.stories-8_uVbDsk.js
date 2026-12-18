import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./runtime-N9L0juVZ.js";import{a as r,t as i}from"./lit-html-SpIZ5SkX.js";import{O as a}from"./iframe-CiBSjKxm.js";import{l as o,m as s,n as c,s as l}from"./utils-CJ50QJTC.js";import{i as u}from"./icon-B8O33k9W.js";import{Nt as d,Pt as f,a as p,t as m}from"./tyler-icons-BuKUPUsy.js";import{t as h}from"./icon-H5he6QeY.js";import{r as g,t as _}from"./style-map-C_WKUe4Y.js";import{n as v,t as y}from"./chip-set-BsRjYHt-.js";var b,x,S,C,w,T,E,D;function O(){return(O=e((()=>{n(),h(),m(),a(),_(),s(),v(),y(),t(),{action:b}=__STORYBOOK_MODULE_ACTIONS__,u.define([d,f,p]),x=`forge-chip-set`,S=`forge-chip`,C=b(`forge-chip-select`),w=b(`forge-chip-delete`),T={title:`Components/Chips`,render:e=>{let t=o(e),n=t?g(t):i;return r`
      <forge-chip-set
        .vertical=${e.vertical}
        .type=${e.type}
        .dense=${e.dense}
        .disabled=${e.disabled}
        .invalid=${e.invalid}
        .theme=${e.theme}
        style=${n}
        @forge-chip-select=${C}
        @forge-chip-delete=${w}>
        <forge-chip value="payments"> Payments ${e.withIcon?r`<forge-icon name="payment" slot=${e.iconSlot}></forge-icon>`:i} </forge-chip>
        <forge-chip value="bills"> Bills ${e.withIcon?r`<forge-icon name="payments" slot=${e.iconSlot}></forge-icon>`:i} </forge-chip>
        <forge-chip value="adjustments">
          Adjustments ${e.withIcon?r`<forge-icon name="adjust" slot=${e.iconSlot}></forge-icon>`:i}
        </forge-chip>
      </forge-chip-set>
    `},component:x,subcomponents:{Chip:S},argTypes:{...l({tagName:x,controls:{theme:{control:`select`,options:c},type:{control:`select`,options:[`choice`,`filter`,`action`,`input`,`field`]}}}),...l({tagName:S,include:/^--forge-chip/}),withIcon:{control:`boolean`},iconSlot:{control:`select`,options:[`start`,`end`],if:{arg:`icon`,eq:!0}}},args:{withIcon:!1,iconSlot:`end`,vertical:!1,type:`action`,dense:!1,disabled:!1,invalid:!1,theme:`primary`}},E={},D=[`Demo`],E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{}`,...E.parameters?.docs?.source}}}})))()}O();export{E as Demo,D as __namedExportsOrder,T as default};