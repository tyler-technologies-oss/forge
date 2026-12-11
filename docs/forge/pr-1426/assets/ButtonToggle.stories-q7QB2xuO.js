import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{v as r}from"./iframe-s2FRB1hL.js";import{l as i,m as a,n as o,s}from"./utils-C1s5Js0N.js";import{r as c,t as l}from"./style-map-C_WKUe4Y.js";import{t as u}from"./button-toggle-_zbv_pf_.js";var d,f,p,m,h,g,_,v;function y(){return(y=e((()=>{r(),a(),l(),u(),{action:d}=__STORYBOOK_MODULE_ACTIONS__,f=`forge-button-toggle-group`,p=`forge-button-toggle`,m=d(`forge-button-toggle-group-change`),h=d(`forge-button-toggle-select`),g={title:`Components/Button Toggle`,render:e=>{let r=i(e),a=r?c(r):n;return t`
      <forge-button-toggle-group
        .outlined=${e.outlined}
        .multiple=${e.multiple}
        .stretch=${e.stretch}
        .mandatory=${e.mandatory}
        .vertical=${e.vertical}
        .disabled=${e.disabled}
        .dense=${e.dense}
        .theme=${e.theme}
        ?readonly=${e.readonly}
        ?required=${e.required}
        aria-label="Choose communication type"
        @forge-button-toggle-group-change=${m}
        style=${a}>
        <forge-button-toggle .required=${e.selected} .selected=${e.selected} value="email" @forge-button-toggle-select=${h}
          >By email</forge-button-toggle
        >
        <forge-button-toggle value="mail" @forge-button-toggle-select=${h}>By mail</forge-button-toggle>
        <forge-button-toggle value="phone" @forge-button-toggle-select=${h}>By phone</forge-button-toggle>
      </forge-button-toggle-group>
    `},component:f,subcomponents:{"Button Toggle":p},argTypes:{...s({tagName:`${f}`,exclude:[`value`,`required`],controls:{theme:{control:`select`,options:[`default`,...o]}}}),...s({tagName:`${p}`,exclude:[`value`,`required`]})},args:{outlined:!0,multiple:!1,stretch:!1,mandatory:!1,vertical:!1,disabled:!1,readonly:!1,dense:!1,selected:!1,theme:`tertiary`}},_={},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{}`,..._.parameters?.docs?.source}}},v=[`Demo`]})))()}y();export{_ as Demo,v as __namedExportsOrder,g as default};