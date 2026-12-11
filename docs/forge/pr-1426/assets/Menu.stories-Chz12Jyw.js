import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{v as r}from"./iframe-B4taU1pq.js";import{n as i}from"./button-H5qFuA2W.js";import{i as a,l as o,m as s,s as c}from"./utils-C6TPR3zS.js";import{t as l}from"./menu-Dn79p3FC.js";import{r as u,t as d}from"./style-map-C_WKUe4Y.js";var f,p,m,h;function g(){return(g=e((()=>{r(),s(),d(),l(),i(),f=`forge-menu`,p={title:`Components/Menu`,render:e=>{let r=o(e),i=r?u(r):n,a=[{label:`Save`,value:`save`},{label:`Edit`,value:`edit`},{label:`Delete`,value:`delete`}];return e.mode===`cascade`&&(a[1]={...a[1],options:[{label:`As New`,value:`asNew`},{label:`Overwrite`,value:`overwrite`},{label:`More`,value:`more`,options:[{label:`Option 1`,value:`option1`},{label:`Option 2`,value:`option2`},{label:`Option 3`,value:`option3`}]}]}),t`
      <forge-menu
        .open=${e.open}
        .placement=${e.placement}
        .persistSelection=${e.persistSelection}
        .mode=${e.mode}
        .options=${a}
        style=${i}>
        <forge-button type="button" variant="raised">Menu</forge-button>
      </forge-menu>
    `},component:f,parameters:{actions:{disable:!0}},argTypes:{...c({tagName:f,include:[`open`,`placement`,`persistSelection`,`mode`],controls:{placement:{control:`select`,options:[...a]},persistSelection:{type:`boolean`},mode:{control:`select`,options:[`click`,`cascade`]}}})},args:{open:!1,placement:`bottom-start`,persistSelection:!1,mode:`click`}},m={},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{}`,...m.parameters?.docs?.source}}},h=[`Demo`]})))()}g();export{m as Demo,h as __namedExportsOrder,p as default};