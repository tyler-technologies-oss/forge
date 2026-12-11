import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t}from"./lit-html-SpIZ5SkX.js";import{v as n}from"./iframe-s2FRB1hL.js";import{n as r,t as i}from"./decorators-C-VT-UaQ.js";import{m as a,s as o}from"./utils-C1s5Js0N.js";import{n as s,t as c}from"./split-view-CqDwOR58.js";var l;function u(){return(u=e((()=>{l=`forge-split-view{height:300px}forge-split-view forge-split-view-panel div{justify-content:center;align-items:center;height:100%;display:flex}forge-split-view forge-split-view-panel:first-child{background-color:#e6e6fa}forge-split-view forge-split-view-panel:last-child{background-color:#fa8070}`})))()}var d,f,p,m,h,g,_,v,y,b,x,S,C;function w(){return(w=e((()=>{n(),a(),i(),s(),c(),u(),{action:d}=__STORYBOOK_MODULE_ACTIONS__,f=`forge-split-view`,p=d(`forge-split-view-panel-will-resize`),m=d(`forge-split-view-panel-resize-start`),h=d(`forge-split-view-panel-resize-end`),g=d(`forge-split-view-panel-resize`),_=d(`forge-split-view-panel-will-open`),v=d(`forge-split-view-panel-will-close`),y=d(`forge-split-view-panel-did-open`),b=d(`forge-split-view-panel-did-close`),x={title:`Components/Split View`,render:e=>t`
    <forge-split-view
      .orientation=${e.orientation}
      .disabled=${e.disabled}
      .allowClose=${e.allowClose}
      .autoClose=${e.autoClose}
      .autoCloseThreshold=${e.autoCloseThreshold}
      @forge-split-view-panel-will-resize=${p}
      @forge-split-view-panel-resize-start=${m}
      @forge-split-view-panel-resize-end=${h}
      @forge-split-view-panel-resize=${g}
      @forge-split-view-panel-will-open=${_}
      @forge-split-view-panel-will-close=${v}
      @forge-split-view-panel-did-open=${y}
      @forge-split-view-panel-did-close=${b}>
      <forge-split-view-panel>
        <div>Panel 1</div>
      </forge-split-view-panel>
      <forge-split-view-panel size="200">
        <div>Panel 2</div>
      </forge-split-view-panel>
    </forge-split-view>
  `,component:f,subcomponents:{"Split View Panel":`forge-split-view-panel`},decorators:[r(l)],parameters:{actions:{disable:!0}},argTypes:{...o({tagName:f,category:`Split View`,controls:{orientation:{control:`select`,options:[`horizontal`,`vertical`]}}}),...o({tagName:`forge-split-view-panel`,category:`Split View Panel`,exclude:[`accessibleLabel`]})},args:{autoCloseThreshold:120,disabled:!1,allowClose:!1,autoClose:!1,orientation:`horizontal`,resizable:`off`,size:200,min:0,open:!0}},S={},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{}`,...S.parameters?.docs?.source}}},C=[`Demo`]})))()}w();export{S as Demo,C as __namedExportsOrder,x as default};