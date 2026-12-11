import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{v as r}from"./iframe-DMAqwQee.js";import{n as i}from"./button-2JtvS0Bs.js";import{i as a,l as o,m as s,n as c,s as l}from"./utils-DZKhKlzV.js";import{r as u,t as d}from"./style-map-C_WKUe4Y.js";import{i as f,n as p,t as m}from"./ref-K9gtUVI0.js";import{t as h}from"./toast-SzhWpGy1.js";var g,_,v,y,b,x,S;function C(){return(C=e((()=>{r(),m(),d(),s(),i(),h(),{action:g}=__STORYBOOK_MODULE_ACTIONS__,_=`forge-toast`,v=g(`forge-toast-action`),y=g(`forge-toast-close`),b={title:`Components/Toast`,render:e=>{let r=o(e),i=r?u(r):n,a=p();return t`
      <forge-button variant="raised" @click=${()=>a.value.open=!a.value.open}>Show Toast</forge-button>
      <forge-toast
        ${f(a)}
        .open=${e.open}
        .duration=${e.duration}
        .placement=${e.placement}
        .actionText=${e.actionText}
        .dismissible=${e.dismissible}
        .dismissLabel=${e.dismissLabel}
        .theme=${e.theme}
        style=${i}
        @forge-toast-action=${v}
        @forge-toast-close=${y}>
        ${e.text}
      </forge-toast>
    `},component:_,argTypes:{...l({tagName:_,controls:{placement:{control:`select`,options:a},theme:{control:`select`,options:[`default`,...c]}}}),text:{control:`text`}},args:{text:`Lorem ipsum dolor sit amet, consectetur adipiscing elit.`,open:!1,duration:2750,placement:`bottom`,actionText:``,dismissible:!1,dismissLabel:`Dismiss toast`,theme:`default`}},x={},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{}`,...x.parameters?.docs?.source}}},S=[`Demo`]})))()}C();export{x as Demo,S as __namedExportsOrder,b as default};