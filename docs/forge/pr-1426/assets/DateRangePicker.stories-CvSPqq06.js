import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t}from"./lit-html-SpIZ5SkX.js";import{v as n}from"./iframe-B4taU1pq.js";import{m as r,s as i}from"./utils-C6TPR3zS.js";import{t as a}from"./date-range-picker-CVWTAchu.js";var o,s,c,l;function u(){return(u=e((()=>{n(),r(),a(),o=`forge-date-range-picker`,s={title:`Components/Date Range Picker`,render:e=>{let n=e.min?new Date(e.min):void 0,r=e.max?new Date(e.max):void 0;return t`
      <forge-date-range-picker
        .min=${n}
        .max=${r}
        .disabled=${e.disabled}
        .masked=${e.masked}
        .showMaskFormat=${e.showMaskFormat}
        .allowInvalidDate=${e.allowInvalidDate}
        .showToday=${e.showToday}
        .showClear=${e.showClear}
        .disabledDaysOfWeek=${e.disabledDaysOfWeek}
        .locale=${e.locale}
        style="width: 263px">
        <forge-text-field>
          <label for="input-date-range-picker-01">Date</label>
          <input type="text" id="input-date-range-picker-01" autocomplete="off" placeholder="mm/dd/yyyy" />
          <input type="text" id="input-date-range-picker-02" autocomplete="off" placeholder="mm/dd/yyyy" />
        </forge-text-field>
      </forge-date-range-picker>
    `},component:o,parameters:{actions:{disable:!0}},argTypes:{...i({tagName:o,include:[`min`,`max`,`disabled`,`masked`,`showMaskFormat`,`allowInvalidDate`,`showToday`,`showClear`,`disabledDaysOfWeek`],controls:{from:{control:`date`},min:{control:`date`},max:{control:`date`},disabledDaysOfWeek:{control:{type:`multi-select`,labels:{0:`Sun`,1:`Mon`,2:`Tue`,3:`Wed`,4:`Thu`,5:`Fri`,6:`Sat`}},options:[0,1,2,3,4,5,6]}}})},args:{maskFormat:"0`0{/}`0`0{/}`0`0`0`0",disabled:!1,showClear:!0,showToday:!0,showMaskFormat:!0,allowInvalidDate:!1,disabledDaysOfWeek:[0,6],masked:!1}},c={},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{}`,...c.parameters?.docs?.source}}},l=[`Demo`]})))()}u();export{c as Demo,l as __namedExportsOrder,s as default};