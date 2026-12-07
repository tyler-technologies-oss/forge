import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,o as n,t as r}from"./lit-html-SpIZ5SkX.js";import{i,l as a,m as o,r as s,s as c}from"./utils-EvrN8oEH.js";import{a as l}from"./tooltip-CglOI0ua.js";import{t as u}from"./tooltip-C7QTQN0n.js";import{t as d}from"./button-DDgYwQD4.js";import{r as f,t as p}from"./style-map-C_WKUe4Y.js";var m,h,g,_;function v(){return(v=e((()=>{n(),p(),o(),u(),d(),m=`forge-tooltip`,h={title:`Components/Tooltip`,render:e=>{let n=a(e),i=n?f(n):r;return t`
      <forge-button id="my-button" variant="raised">Hover me</forge-button>
      <forge-tooltip
        anchor="my-button"
        .open=${e.open}
        .type=${e.type}
        .placement=${e.placement}
        .delay=${e.delay}
        .offset=${e.offset}
        .flip=${e.flip}
        .fallbackPlacements=${e.fallbackPlacements?.length?e.fallbackPlacements:[]}
        .triggerType=${e.triggerType}
        style=${i}>
        Lorem ipsum dolor sit amet, consectetur adipiscing elit.
      </forge-tooltip>
    `},component:m,parameters:{layout:`centered`,actions:{disable:!0}},argTypes:{...c({tagName:m,exclude:[`anchor`,`anchorElement`,`target`,`position`,`boundary`,`boundaryElement`],controls:{type:{control:`select`,options:[`presentation`,`label`,`description`]},placement:{control:`select`,options:i},flip:{control:`select`,options:s},triggerType:{control:`multi-select`,options:[`hover`,`longpress`,`focus`]},fallbackPlacements:{control:`multi-select`,options:i}}})},args:{open:!1,type:l.defaults.TYPE,placement:l.defaults.PLACEMENT,delay:l.defaults.DELAY,offset:l.defaults.OFFSET,flip:l.defaults.FLIP,triggerType:l.defaults.TRIGGER_TYPES}},g={},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{}`,...g.parameters?.docs?.source}}},_=[`Demo`]})))()}v();export{g as Demo,_ as __namedExportsOrder,h as default};