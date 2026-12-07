import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{g as r}from"./iframe-BstrYCjb.js";import{l as i,m as a,n as o,s}from"./utils-EvrN8oEH.js";import{r as c,t as l}from"./style-map-C_WKUe4Y.js";import{i as u,t as d}from"./button-toggle-group-PdU_UMr5.js";function f(){return(f=e((()=>{u(),d()})))()}var p,m,h,g,_,v,y,b;function x(){return(x=e((()=>{r(),a(),l(),f(),{action:p}=__STORYBOOK_MODULE_ACTIONS__,m=`forge-button-toggle-group`,h=`forge-button-toggle`,g=p(`forge-button-toggle-group-change`),_=p(`forge-button-toggle-select`),v={title:`Components/Button Toggle`,render:e=>{let r=i(e),a=r?c(r):n;return t`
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
        @forge-button-toggle-group-change=${g}
        style=${a}>
        <forge-button-toggle .required=${e.selected} .selected=${e.selected} value="email" @forge-button-toggle-select=${_}
          >By email</forge-button-toggle
        >
        <forge-button-toggle value="mail" @forge-button-toggle-select=${_}>By mail</forge-button-toggle>
        <forge-button-toggle value="phone" @forge-button-toggle-select=${_}>By phone</forge-button-toggle>
      </forge-button-toggle-group>
    `},component:m,subcomponents:{"Button Toggle":h},argTypes:{...s({tagName:`${m}`,exclude:[`value`,`required`],controls:{theme:{control:`select`,options:[`default`,...o]}}}),...s({tagName:`${h}`,exclude:[`value`,`required`]})},args:{outlined:!0,multiple:!1,stretch:!1,mandatory:!1,vertical:!1,disabled:!1,readonly:!1,dense:!1,selected:!1,theme:`tertiary`}},y={},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{}`,...y.parameters?.docs?.source}}},b=[`Demo`]})))()}x();export{y as Demo,b as __namedExportsOrder,v as default};