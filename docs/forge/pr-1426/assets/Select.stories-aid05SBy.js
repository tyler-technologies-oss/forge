import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{v as r}from"./iframe-s2FRB1hL.js";import{n as i,t as a}from"./decorators-C-VT-UaQ.js";import{l as o,m as s,n as c,s as l}from"./utils-C1s5Js0N.js";import{r as u,t as d}from"./style-map-C_WKUe4Y.js";import{t as f}from"./select-CTsKHgbZ.js";var p;function m(){return(m=e((()=>{p=`forge-select{max-width:256px}`})))()}var h,g,_,v,y,b,x;function S(){return(S=e((()=>{r(),s(),d(),a(),f(),m(),{action:h}=__STORYBOOK_MODULE_ACTIONS__,g=`forge-select`,_=h(`change`),v=h(`forge-select-all`),y={title:`Components/Select`,component:g,subcomponents:{"Forge Option":`forge-option`,"Forge Option Group":`forge-option-group`},render:e=>{let r=o(e),i=r?u(r):n;return t`
      <forge-select
        label=${e.label??n}
        label-position=${e.labelPosition??n}
        label-alignment=${e.labelAlignment??n}
        variant=${e.variant??n}
        theme=${e.theme??``}
        shape=${e.shape??n}
        density=${e.density??n}
        placeholder=${e.placeholder??n}
        ?dense=${e.dense}
        ?support-text-inset=${e.supportTextInset}
        ?float-label=${e.floatLabel}
        ?multiple=${e.multiple}
        ?show-select-all=${e.showSelectAll}
        select-all-label=${e.selectAllLabel??n}
        ?open=${e.open}
        ?optional=${e.optional}
        ?disabled=${e.disabled}
        ?readonly=${e.readonly}
        ?required=${e.required}
        ?invalid=${e.invalid}
        style=${i}
        @change=${_}
        @forge-select-all=${v}>
        <forge-option value="1">Option 1</forge-option>
        <forge-option value="2">Option 2</forge-option>
        <forge-option value="3">Option 3</forge-option>
        ${e.supportText.length?t`<span slot="support-text">${e.supportText}</span>`:n}
        ${e.supportTextEnd.length?t`<span slot="support-text-end">${e.supportTextEnd}</span>`:n}
      </forge-select>
    `},decorators:[i(p)],argTypes:{...l({tagName:g,exclude:[`popoverTargetElement`,`popoverIcon`,`popoverExpanded`,`value`,`selectedIndex`,`options`,`optionBuilder`,`selectedTextBuilder`,`popupElement`,`beforeValueChange`,`showSelectAll`],controls:{labelPosition:{control:`select`,options:[`inline-start`,`inline-end`,`block-start`,`inset`,`none`]},labelAlignment:{control:`select`,options:[`default`,`center`,`baseline`,`start`,`end`]},variant:{control:`select`,options:[`plain`,`outlined`,`tonal`,`filled`,`raised`]},theme:{control:`select`,options:[...c,`default`]},shape:{control:`select`,options:[`default`,`rounded`,`squared`]},density:{control:`select`,options:[`default`,`extra-small`,`small`,`medium`,`large`,`extra-large`]},supportTextInset:{control:`select`,options:[`start`,`end`,`both`,`none`]}}}),supportText:{control:{type:`text`}},supportTextEnd:{control:{type:`text`}},showSelectAll:{control:{type:`boolean`}},selectAllLabel:{control:{type:`text`}}},args:{label:`Label`,placeholder:``,multiple:!1,labelPosition:`inset`,labelAlignment:`default`,variant:`outlined`,theme:`default`,shape:`default`,density:`default`,dense:!1,supportText:``,supportTextEnd:``,invalid:!1,required:!1,optional:!1,disabled:!1,readonly:!1,floatLabel:!1,supportTextInset:`none`,open:!1,showSelectAll:!1,selectAllLabel:`Select all`}},b={},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{}`,...b.parameters?.docs?.source}}},x=[`Demo`]})))()}S();export{b as Demo,x as __namedExportsOrder,y as default};