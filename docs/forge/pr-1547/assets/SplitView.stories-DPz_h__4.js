import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./runtime-N9L0juVZ.js";import{a as r}from"./lit-html-SpIZ5SkX.js";import{O as i}from"./iframe-BxBwuizV.js";import{n as a,t as o}from"./decorators-n90Mot0H.js";import{m as s,s as c}from"./utils-BUSYl7mI.js";import{n as l,t as u}from"./split-view-ChPqJzfj.js";var d;function f(){return(f=e((()=>{d=`forge-split-view{height:300px}forge-split-view forge-split-view-panel div{justify-content:center;align-items:center;height:100%;display:flex}forge-split-view forge-split-view-panel:first-child{background-color:#e6e6fa}forge-split-view forge-split-view-panel:last-child{background-color:#fa8070}`})))()}var p,m,h,g,_,v,y,b,x,S,C,w,T;function E(){return(E=e((()=>{n(),i(),s(),o(),l(),u(),f(),t(),{action:p}=__STORYBOOK_MODULE_ACTIONS__,m=`forge-split-view`,h=p(`forge-split-view-panel-will-resize`),g=p(`forge-split-view-panel-resize-start`),_=p(`forge-split-view-panel-resize-end`),v=p(`forge-split-view-panel-resize`),y=p(`forge-split-view-panel-will-open`),b=p(`forge-split-view-panel-will-close`),x=p(`forge-split-view-panel-did-open`),S=p(`forge-split-view-panel-did-close`),C={title:`Components/Split View`,render:e=>r`
    <forge-split-view
      .orientation=${e.orientation}
      .disabled=${e.disabled}
      .allowClose=${e.allowClose}
      .autoClose=${e.autoClose}
      .autoCloseThreshold=${e.autoCloseThreshold}
      @forge-split-view-panel-will-resize=${h}
      @forge-split-view-panel-resize-start=${g}
      @forge-split-view-panel-resize-end=${_}
      @forge-split-view-panel-resize=${v}
      @forge-split-view-panel-will-open=${y}
      @forge-split-view-panel-will-close=${b}
      @forge-split-view-panel-did-open=${x}
      @forge-split-view-panel-did-close=${S}>
      <forge-split-view-panel>
        <div>Panel 1</div>
      </forge-split-view-panel>
      <forge-split-view-panel size="200">
        <div>Panel 2</div>
      </forge-split-view-panel>
    </forge-split-view>
  `,component:m,subcomponents:{"Split View Panel":`forge-split-view-panel`},decorators:[a(d)],parameters:{actions:{disable:!0}},argTypes:{...c({tagName:m,category:`Split View`,controls:{orientation:{control:`select`,options:[`horizontal`,`vertical`]}}}),...c({tagName:`forge-split-view-panel`,category:`Split View Panel`,exclude:[`accessibleLabel`]})},args:{autoCloseThreshold:120,disabled:!1,allowClose:!1,autoClose:!1,orientation:`horizontal`,resizable:`off`,size:200,min:0,open:!0}},w={},T=[`Demo`],w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{}`,...w.parameters?.docs?.source}}}})))()}E();export{w as Demo,T as __namedExportsOrder,C as default};