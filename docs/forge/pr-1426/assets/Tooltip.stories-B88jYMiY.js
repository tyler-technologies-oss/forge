import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,o as n,t as r}from"./lit-html-SpIZ5SkX.js";import{a as i}from"./tooltip-CLThvPfd.js";import{n as a}from"./button-BwaBw_VF.js";import{t as o}from"./tooltip-Bw10ue9L.js";import{i as s,l as c,m as l,r as u,s as d}from"./utils-C1s5Js0N.js";import{r as f,t as p}from"./style-map-C_WKUe4Y.js";var m,h,g,_;function v(){return(v=e((()=>{n(),p(),l(),o(),a(),m=`forge-tooltip`,h={title:`Components/Tooltip`,render:e=>{let n=c(e),i=n?f(n):r;return t`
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
    `},component:m,parameters:{layout:`centered`,actions:{disable:!0}},argTypes:{...d({tagName:m,exclude:[`anchor`,`anchorElement`,`target`,`position`,`boundary`,`boundaryElement`],controls:{type:{control:`select`,options:[`presentation`,`label`,`description`]},placement:{control:`select`,options:s},flip:{control:`select`,options:u},triggerType:{control:`multi-select`,options:[`hover`,`longpress`,`focus`]},fallbackPlacements:{control:`multi-select`,options:s}}})},args:{open:!1,type:i.defaults.TYPE,placement:i.defaults.PLACEMENT,delay:i.defaults.DELAY,offset:i.defaults.OFFSET,flip:i.defaults.FLIP,triggerType:i.defaults.TRIGGER_TYPES}},g={},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{}`,...g.parameters?.docs?.source}}},_=[`Demo`]})))()}v();export{g as Demo,_ as __namedExportsOrder,h as default};