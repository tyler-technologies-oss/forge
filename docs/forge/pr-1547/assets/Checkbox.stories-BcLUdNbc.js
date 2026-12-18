import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./runtime-N9L0juVZ.js";import{a as r,t as i}from"./lit-html-SpIZ5SkX.js";import{O as a}from"./iframe-IJ60_PDK.js";import{l as o,m as s,s as c}from"./utils-Cw-eyNoR.js";import{r as l,t as u}from"./style-map-C_WKUe4Y.js";import{t as d}from"./checkbox-BZR22m_L.js";var f,p,m,h,g,_;function v(){return(v=e((()=>{n(),a(),u(),s(),d(),t(),{action:f}=__STORYBOOK_MODULE_ACTIONS__,p=`forge-checkbox`,m=f(`forge-checkbox-change`),h={title:`Components/Checkbox`,render:e=>{let t=o(e),n=t?l(t):i;return r`
      <forge-checkbox
        .checked=${e.checked}
        .indeterminate=${e.indeterminate}
        .disabled=${e.disabled}
        .required=${e.required}
        .readonly=${e.readonly}
        .dense=${e.dense}
        .labelPosition=${e.labelPosition}
        @change=${m}
        style=${n}>
        ${e.label}
      </forge-checkbox>
    `},component:p,argTypes:{...c({tagName:p,exclude:[`defaultChecked`,`value`,`form`,`labels`,`name`],controls:{labelPosition:{control:`select`,options:[`start`,`end`]}}}),label:{control:`text`}},args:{label:`Label`,checked:!1,indeterminate:!1,disabled:!1,required:!1,readonly:!1,dense:!1,labelPosition:`end`}},g={},_=[`Demo`],g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{}`,...g.parameters?.docs?.source}}}})))()}v();export{g as Demo,_ as __namedExportsOrder,h as default};