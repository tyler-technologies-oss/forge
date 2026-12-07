import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{v as r}from"./iframe-D248Av3Q.js";import{i,l as a,m as o,s}from"./utils-Ch5ZwFLm.js";import{t as c}from"./menu-Dced2ko9.js";import{t as l}from"./button-XlJ9QE2Q.js";import{r as u,t as d}from"./style-map-C_WKUe4Y.js";var f,p,m,h;function g(){return(g=e((()=>{r(),o(),d(),c(),l(),f=`forge-menu`,p={title:`Components/Menu`,render:e=>{let r=a(e),i=r?u(r):n,o=[{label:`Save`,value:`save`},{label:`Edit`,value:`edit`},{label:`Delete`,value:`delete`}];return e.mode===`cascade`&&(o[1]={...o[1],options:[{label:`As New`,value:`asNew`},{label:`Overwrite`,value:`overwrite`},{label:`More`,value:`more`,options:[{label:`Option 1`,value:`option1`},{label:`Option 2`,value:`option2`},{label:`Option 3`,value:`option3`}]}]}),t`
      <forge-menu
        .open=${e.open}
        .placement=${e.placement}
        .persistSelection=${e.persistSelection}
        .mode=${e.mode}
        .options=${o}
        style=${i}>
        <forge-button type="button" variant="raised">Menu</forge-button>
      </forge-menu>
    `},component:f,parameters:{actions:{disable:!0}},argTypes:{...s({tagName:f,include:[`open`,`placement`,`persistSelection`,`mode`],controls:{placement:{control:`select`,options:[...i]},persistSelection:{type:`boolean`},mode:{control:`select`,options:[`click`,`cascade`]}}})},args:{open:!1,placement:`bottom-start`,persistSelection:!1,mode:`click`}},m={},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{}`,...m.parameters?.docs?.source}}},h=[`Demo`]})))()}g();export{m as Demo,h as __namedExportsOrder,p as default};