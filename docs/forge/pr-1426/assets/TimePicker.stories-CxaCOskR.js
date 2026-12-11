import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t}from"./lit-html-SpIZ5SkX.js";import{v as n}from"./iframe-C72ZtMbV.js";import{t as r}from"./time-picker-yudEVlbZ.js";import{t as i}from"./text-field-BjKXnoqG.js";import{m as a,s as o}from"./utils-RzEXKAUH.js";var s,c,l,u;function d(){return(d=e((()=>{n(),a(),i(),r(),s=`forge-time-picker`,c={title:`Components/Time Picker`,render:e=>t`
    <forge-time-picker
      .allowSeconds=${e.allowSeconds}
      .masked=${e.masked}
      .showMaskFormat=${e.showMaskFormat}
      .use24HourTime=${e.use24HourTime}
      .allowInvalidTime=${e.allowInvalidTime}
      .step=${e.step}
      .allowInput=${e.allowInput}
      .allowDropdown=${e.allowDropdown}
      .showNow=${e.showNow}
      .showHourOptions=${e.showHourOptions}
      .disabled=${e.disabled}>
      <forge-text-field>
        <input id="time-picker" type="text" />
        <label for="time-picker">Time</label>
      </forge-text-field>
    </forge-time-picker>
  `,component:s,parameters:{actions:{disable:!0}},argTypes:{...o({tagName:s,include:[`allowSeconds`,`masked`,`showMaskFormat`,`use24HourTime`,`allowInvalidTime`,`step`,`allowInput`,`allowDropdown`,`showNow`,`showHourOptions`,`disabled`]})},args:{step:30,allowDropdown:!0,allowSeconds:!1,masked:!0,showHourOptions:!0,allowInput:!0}},l={},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{}`,...l.parameters?.docs?.source}}},u=[`Demo`]})))()}d();export{l as Demo,u as __namedExportsOrder,c as default};