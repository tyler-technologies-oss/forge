import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t}from"./lit-html-SpIZ5SkX.js";import{v as n}from"./iframe-B4taU1pq.js";import{m as r,s as i}from"./utils-C6TPR3zS.js";import{t as a}from"./color-picker-Bdi-Uaqe.js";var o,s,c,l,u,d;function f(){return(f=e((()=>{n(),r(),a(),{action:o}=__STORYBOOK_MODULE_ACTIONS__,s=`forge-color-picker`,c=o(`forge-color-picker-change`),l={title:`Components/Color Picker`,render:e=>t`
    <forge-color-picker
      .value=${e.value}
      .allowOpacity=${e.allowOpacity}
      .opacity=${e.opacity}
      @forge-color-picker-change=${c}></forge-color-picker>
  `,component:s,argTypes:{...i({tagName:s,exclude:[`rgba`,`hsva`],controls:{opacity:{control:`number`,min:0,max:1,step:.01}}})},args:{value:`#000000`,opacity:1,allowOpacity:!1,debounceChangeEvent:!1}},u={},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{}`,...u.parameters?.docs?.source}}},d=[`Demo`]})))()}f();export{u as Demo,d as __namedExportsOrder,l as default};