import{n as e,r as t}from"./rolldown-runtime-sJBDdmOt.js";import{a as n}from"./lit-html-SpIZ5SkX.js";import{v as r}from"./iframe-DcieFa4R.js";import{C as i,P as a,t as o}from"./tyler-icons-ClJZKc2U.js";import{t as s}from"./class-map-DEew1OiS.js";import{t as c}from"./class-map-8zp5OV2u.js";import{m as l,o as u,s as d}from"./utils-CGTo0rly.js";import{o as f,t as p}from"./icon-BYuyON_s.js";import{t as m}from"./switch-CDzFHQBz.js";var h=t({CSSOnly:()=>y,Demo:()=>v,__namedExportsOrder:()=>b,default:()=>_}),g,_,v,y,b;function x(){return(x=e((()=>{p(),o(),r(),c(),l(),m(),f.define([i,a]),g=`forge-switch`,_={title:`Components/Switch`,render:e=>{let t=u(g,e);return t.textContent=`off/on`,t},component:g,parameters:{actions:{disable:!0}},argTypes:{...d({tagName:g,exclude:[`icon`,`form`,`labels`,`name`,`on`,`defaultOn`,`selected`],controls:{labelPosition:{control:`select`,options:[`start`,`end`]}}})}},v={},y={parameters:{controls:{include:[`on`,`dense`,`disabled`]}},args:{checked:!1,dense:!1,disabled:!1},render:({checked:e,dense:t,disabled:r})=>n`
      <label class="forge-typography--label2" style="display: flex; align-items: center;">
        <div class=${s({"forge-switch":!0,"forge-switch--dense":t})}>
          <input type="checkbox" switch .checked=${e} ?disabled=${r} />
          <div class="forge-switch__thumb">
            <forge-icon name="close" class="forge-switch__icon forge-switch__icon--off"></forge-icon>
            <forge-icon name="check" class="forge-switch__icon forge-switch__icon--on"></forge-icon>
          </div>
        </div>
        <span>Toggle me</span>
      </label>
    `},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{}`,...v.parameters?.docs?.source}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  parameters: {
    controls: {
      include: ['on', 'dense', 'disabled']
    }
  },
  args: {
    checked: false,
    dense: false,
    disabled: false
  },
  render: ({
    checked,
    dense,
    disabled
  }) => {
    const classes = {
      'forge-switch': true,
      'forge-switch--dense': dense
    };
    return html\`
      <label class="forge-typography--label2" style="display: flex; align-items: center;">
        <div class=\${classMap(classes)}>
          <input type="checkbox" switch .checked=\${checked} ?disabled=\${disabled} />
          <div class="forge-switch__thumb">
            <forge-icon name="close" class="forge-switch__icon forge-switch__icon--off"></forge-icon>
            <forge-icon name="check" class="forge-switch__icon forge-switch__icon--on"></forge-icon>
          </div>
        </div>
        <span>Toggle me</span>
      </label>
    \`;
  }
}`,...y.parameters?.docs?.source}}},b=[`Demo`,`CSSOnly`]})))()}export{x as i,v as n,h as r,y as t};