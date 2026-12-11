import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{v as r}from"./iframe-s2FRB1hL.js";import{l as i,m as a,s as o}from"./utils-C1s5Js0N.js";import{r as s,t as c}from"./style-map-C_WKUe4Y.js";import{t as l}from"./stepper-DMoP8sXB.js";var u,d,f,p,m,h;function g(){return(g=e((()=>{r(),a(),c(),l(),{action:u}=__STORYBOOK_MODULE_ACTIONS__,d=`forge-stepper`,f=u(`forge-step-select`),p={title:`Components/Stepper`,render:e=>{let r=i(e),a=r?s(r):n;return t`
      <forge-stepper
        .alternative=${e.alternative}
        .layoutMode=${e.layoutMode}
        .layoutAlign=${e.layoutAlign}
        .disabled=${e.disabled}
        .vertical=${e.vertical}
        .linear=${e.linear}
        style=${a}
        @forge-step-select=${f}>
        <forge-step>Step 1</forge-step>
        <forge-step>
          Step 2
          <span slot="optional">Optional</span>
        </forge-step>
        <forge-step>
          <div slot="expansion-content">Expansion Content</div>
          ${e.vertical?`Expand me`:`Step 3`}
        </forge-step>
        <forge-step>Step 4</forge-step>
      </forge-stepper>
    `},component:d,subcomponents:{Step:`forge-step`},argTypes:{...o({tagName:d,exclude:[`steps`,`selectedIndex`],controls:{layoutMode:{control:`select`,options:[`fixed`,`clustered`]},layoutAlign:{control:`select`,options:[`left`,`center`,`right`]}}})},args:{layoutMode:`fixed`}},m={},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{}`,...m.parameters?.docs?.source}}},h=[`Demo`]})))()}g();export{m as Demo,h as __namedExportsOrder,p as default};