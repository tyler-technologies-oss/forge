import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./runtime-N9L0juVZ.js";import{a as r,t as i}from"./lit-html-SpIZ5SkX.js";import{O as a}from"./iframe-CQNJA3-s.js";import{l as o,m as s,n as c,s as l}from"./utils-Bdwn64TO.js";import{r as u,t as d}from"./style-map-C_WKUe4Y.js";import{i as f,t as p}from"./button-toggle-group-DcPbJKQ-.js";function m(){return(m=e((()=>{f(),p()})))()}var h,g,_,v,y,b,x,S;function C(){return(C=e((()=>{n(),a(),s(),d(),m(),t(),{action:h}=__STORYBOOK_MODULE_ACTIONS__,g=`forge-button-toggle-group`,_=`forge-button-toggle`,v=h(`forge-button-toggle-group-change`),y=h(`forge-button-toggle-select`),b={title:`Components/Button Toggle`,render:e=>{let t=o(e),n=t?u(t):i;return r`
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
        @forge-button-toggle-group-change=${v}
        style=${n}>
        <forge-button-toggle .required=${e.selected} .selected=${e.selected} value="email" @forge-button-toggle-select=${y}
          >By email</forge-button-toggle
        >
        <forge-button-toggle value="mail" @forge-button-toggle-select=${y}>By mail</forge-button-toggle>
        <forge-button-toggle value="phone" @forge-button-toggle-select=${y}>By phone</forge-button-toggle>
      </forge-button-toggle-group>
    `},component:g,subcomponents:{"Button Toggle":_},argTypes:{...l({tagName:`${g}`,exclude:[`value`,`required`],controls:{theme:{control:`select`,options:[`default`,...c]}}}),...l({tagName:`${_}`,exclude:[`value`,`required`]})},args:{outlined:!0,multiple:!1,stretch:!1,mandatory:!1,vertical:!1,disabled:!1,readonly:!1,dense:!1,selected:!1,theme:`tertiary`}},x={},S=[`Demo`],x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{}`,...x.parameters?.docs?.source}}}})))()}C();export{x as Demo,S as __namedExportsOrder,b as default};