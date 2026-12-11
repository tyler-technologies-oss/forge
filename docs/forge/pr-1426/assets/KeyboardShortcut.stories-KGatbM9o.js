import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t}from"./lit-html-SpIZ5SkX.js";import{v as n}from"./iframe-BntbI3mZ.js";import{n as r}from"./button-DiAvQ5ba.js";import{m as i,s as a}from"./utils-s65WPOkA.js";import{t as o}from"./keyboard-shortcut-sTEc3f8V.js";var s,c,l,u,d,f,p;function m(){return(m=e((()=>{n(),i(),r(),o(),{action:s}=__STORYBOOK_MODULE_ACTIONS__,c=`forge-keyboard-shortcut`,l=s(`forge-keyboard-shortcut-activate`),u=s(`activateCallback`),d={title:`Components/Keyboard Shortcut`,render:e=>t`
      <div forge-keyboard-shortcut-scope @forge-keyboard-shortcut-activate=${e=>{l(e),alert(`Keyboard shortcut activated`)}}>
        <forge-button id="demo-shortcut-target" variant="raised">Shortcut target (${e.key})</forge-button>
        <forge-keyboard-shortcut
          anchor="demo-shortcut-target"
          .activateCallback=${u}
          .key=${e.key}
          .global=${e.global}
          .allowWhileTyping=${e.allowWhileTyping}
          .allowRepeat=${e.allowRepeat}
          .fallthrough=${e.fallthrough}
          .preventDefault=${e.preventDefault}
          .capture=${e.capture}
          .useCode=${e.useCode}
          .disabled=${e.disabled}
          .action=${e.action}
          .anchorAccessibility=${e.anchorAccessibility}>
        </forge-keyboard-shortcut>
      </div>
    `,component:c,argTypes:{...a({tagName:c,exclude:[`activateCallback`,`keyBinding`,`target`,`anchor`,`anchorElement`,`scope`,`scopeElement`],controls:{action:{control:`select`,options:[`default`,`click`]},anchorAccessibility:{control:`select`,options:[`auto`,`none`]}}})},args:{key:`a`,global:!1,allowWhileTyping:!1,allowRepeat:!1,fallthrough:!1,preventDefault:!0,capture:!1,useCode:!1,disabled:!1,action:`click`,anchorAccessibility:`auto`}},f={},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{}`,...f.parameters?.docs?.source}}},p=[`Demo`]})))()}m();export{f as Demo,p as __namedExportsOrder,d as default};