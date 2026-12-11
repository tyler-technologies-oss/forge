import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{v as r}from"./iframe-DD8oUMV-.js";import{t as i}from"./text-field-LsJOL3HM.js";import{n as a,t as o}from"./decorators-CGDg1cXz.js";import{l as s,m as c,n as l,s as u}from"./utils-C6TPR3zS.js";import{r as d,t as f}from"./style-map-C_WKUe4Y.js";var p;function m(){return(m=e((()=>{p=`forge-text-field{max-width:500px}`})))()}var h,g,_,v;function y(){return(y=e((()=>{r(),f(),o(),c(),i(),m(),h=`forge-text-field`,g={title:`Components/Text Field`,component:h,render:e=>{let r=s(e),i=r?d(r):n;return t`
      <forge-text-field
        .labelPosition=${e.labelPosition}
        .labelAlignment=${e.labelAlignment}
        .variant=${e.variant}
        .theme=${e.theme}
        .shape=${e.shape}
        .density=${e.density}
        .dense=${e.dense}
        .popoverIcon=${e.popoverIcon}
        .popoverExpanded=${e.popoverExpanded}
        .supportTextInset=${e.supportTextInset}
        .showClear=${e.showClear}
        .floatLabel=${e.floatLabel}
        ?optional=${e.optional}
        ?disabled=${e.disabled}
        ?required=${e.required}
        ?invalid=${e.invalid}
        style=${i}>
        ${e.label.length?t`<label>${e.label}</label>`:n}
        ${e.textarea?t`<textarea placeholder=${e.placeholder??n} .value=${e.value}></textarea>`:t`<input .type=${e.type||`text`} placeholder=${e.placeholder??n} .value=${e.value} />`}
        ${e.supportText.length?t`<span slot="support-text">${e.supportText}</span>`:n}
        ${e.supportTextEnd.length?t`<span slot="support-text-end">${e.supportTextEnd}</span>`:n}
      </forge-text-field>
    `},decorators:[a(p)],parameters:{actions:{disable:!0}},argTypes:{...u({tagName:h,exclude:[`popoverTargetElement`],controls:{labelPosition:{control:`select`,options:[`inline-start`,`inline-end`,`block-start`,`inset`,`none`]},labelAlignment:{control:`select`,options:[`default`,`center`,`baseline`,`start`,`end`]},variant:{control:`select`,options:[`plain`,`outlined`,`tonal`,`filled`,`raised`]},theme:{control:`select`,options:[...l,`default`]},shape:{control:`select`,options:[`default`,`rounded`,`squared`]},density:{control:`select`,options:[`default`,`extra-small`,`small`,`medium`,`large`,`extra-large`]},supportTextInset:{control:`select`,options:[`start`,`end`,`both`,`none`]}}}),label:{control:{type:`text`}},value:{control:{type:`text`}},placeholder:{control:{type:`text`}},type:{control:`select`,options:[`text`,`password`,`email`,`number`,`tel`,`url`]},supportText:{control:{type:`text`}},supportTextEnd:{control:{type:`text`}},textarea:{control:{type:`boolean`}}},args:{label:`Label`,value:``,type:`text`,supportText:``,supportTextEnd:``,textarea:!1,showClear:!1,labelPosition:`inset`,labelAlignment:`default`,invalid:!1,required:!1,optional:!1,disabled:!1,floatLabel:!1,variant:`outlined`,theme:`default`,shape:`default`,density:`default`,dense:!1,popoverIcon:!1,popoverExpanded:!1,supportTextInset:`none`}},_={},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{}`,..._.parameters?.docs?.source}}},v=[`Demo`]})))()}y();export{_ as Demo,v as __namedExportsOrder,g as default};