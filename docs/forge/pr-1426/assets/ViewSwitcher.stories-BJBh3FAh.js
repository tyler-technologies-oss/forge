import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t}from"./lit-html-SpIZ5SkX.js";import{v as n}from"./iframe-C72ZtMbV.js";import{n as r,t as i}from"./decorators-BTVm-GSf.js";import{m as a,s as o}from"./utils-RzEXKAUH.js";import{i as s,n as c,t as l}from"./ref-D7J-Q547.js";import{n as u,r as d,t as f}from"./view-switcher-BKC4vgWH.js";var p;function m(){return(m=e((()=>{p=`forge-view{border:2px dashed gray;justify-content:center;align-items:center;width:100%;height:200px;display:flex}forge-tab-bar{margin-bottom:12px}`})))()}var h,g,_,v;function y(){return(y=e((()=>{n(),a(),f(),u(),d(),l(),m(),i(),h=`forge-view-switcher`,g={title:`Components/View Switcher`,render:e=>{let n=c();function r(e){n.value!==void 0&&(n.value.index=e.detail.index)}return t`
      <forge-tab-bar active-tab="0" @forge-tab-bar-change=${r}>
        <forge-tab>Tab 1</forge-tab>
        <forge-tab>Tab 2</forge-tab>
        <forge-tab>Tab 3</forge-tab>
      </forge-tab-bar>
      <forge-view-switcher ${s(n)} .animationType=${e.animationType} style=${p}>
        <forge-view name="view1" .selected=${!0}>View 1</forge-view>
        <forge-view name="view2">View 2</forge-view>
        <forge-view name="view3">View 3</forge-view>
      </forge-view-switcher>
    `},component:h,subcomponents:{View:`forge-view`},parameters:{actions:{disable:!0}},decorators:[r(p)],argTypes:{...o({tagName:h,exclude:[`index`],controls:{animationType:{control:`select`,options:[`none`,`slide`,`fade`]}}})},args:{animationType:`none`}},_={},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{}`,..._.parameters?.docs?.source}}},v=[`Demo`]})))()}y();export{_ as Demo,v as __namedExportsOrder,g as default};