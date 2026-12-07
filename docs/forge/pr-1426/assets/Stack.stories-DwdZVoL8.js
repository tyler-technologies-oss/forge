import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{v as r}from"./iframe-D248Av3Q.js";import{n as i,t as a}from"./decorators-C6QnIPxM.js";import{l as o,m as s,s as c}from"./utils-Ch5ZwFLm.js";import{r as l,t as u}from"./style-map-C_WKUe4Y.js";import{t as d}from"./stack-D1CkIF4m.js";var f;function p(){return(p=e((()=>{f=`.box{border:var(--forge-border-thick) dotted var(--forge-theme-outline-medium);background-color:var(--forge-theme-surface-container-low);border-radius:var(--forge-shape-large)}.small{width:25px;height:25px}.medium{width:75px;height:75px}.large{width:100px;height:100px}.xlarge{width:125px;height:125px}`})))()}var m,h,g,_;function v(){return(v=e((()=>{r(),u(),s(),a(),d(),p(),m=`forge-stack`,h={title:`Components/Stack`,component:m,render:e=>{let r=o(e),i=r?l(r):n;return t`
      <div class="stack-container">
        <forge-stack
          .inline=${e.inline}
          .wrap=${e.wrap}
          .stretch=${e.stretch}
          .gap=${e.gap}
          .alignment=${e.alignment}
          .justify=${e.justify}
          style=${i}>
          <div class="box small"></div>
          <div class="box medium"></div>
          <div class="box large"></div>
          <div class="box xlarge"></div>
        </forge-stack>
      </div>
    `},parameters:{actions:{disable:!0}},argTypes:{...c({tagName:m,controls:{alignment:{control:`select`,options:[`start`,`center`,`end`]},justify:{control:`select`,options:[`start`,`center`,`end`]},gap:{control:{type:`range`,min:0,max:100,step:1}}}})},args:{inline:!1,wrap:!1,stretch:!1,gap:16,alignment:`start`,justify:`start`}},g={decorators:[i(f)]},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  decorators: [storyStyles(styles)]
}`,...g.parameters?.docs?.source}}},_=[`Demo`]})))()}v();export{g as Demo,_ as __namedExportsOrder,h as default};