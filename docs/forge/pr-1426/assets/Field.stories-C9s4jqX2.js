import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{v as r}from"./iframe-BntbI3mZ.js";import{t as i}from"./field-qOqYa_nH.js";import{n as a,t as o}from"./decorators-D4QEA2fr.js";import{l as s,m as c,n as l,s as u}from"./utils-s65WPOkA.js";import{r as d,t as f}from"./style-map-C_WKUe4Y.js";import{i as p,n as m,t as h}from"./ref-cl0nH7QB.js";var g,_,v,y;function b(){return(b=e((()=>{r(),c(),f(),h(),o(),i(),g=`forge-field`,_={title:`Components/Field`,component:g,render:e=>{let r=s(e),i=r?d(r):n,a=m();function o({target:e}){a.value&&(a.value.floatLabel=!!e.value)}return t`
      <forge-field
        ${p(a)}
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
        .floatLabel=${e.floatLabel||!!e.value}
        .multiline=${e.multiline}
        ?optional=${e.optional}
        ?disabled=${e.disabled}
        ?required=${e.required}
        ?invalid=${e.invalid}
        style=${i}>
        ${e.label.length?t`<label for="my-input">${e.label}</label>`:n}
        ${e.multiline?t`<textarea .value=${e.value} @input=${o}></textarea>`:t`<input id="my-input" type="text" .value=${e.value} @input=${o} />`}
        ${e.supportText.length?t`<span slot="support-text">${e.supportText}</span>`:n}
        ${e.supportTextEnd.length?t`<span slot="support-text-end">${e.supportTextEnd}</span>`:n}
      </forge-field>
    `},parameters:{actions:{disable:!0}},argTypes:{...u({tagName:g,exclude:[`popoverTargetElement`,`focusIndicatorTargetElement`,`forgeIndicatorFocusMode`,`focusIndicatorAllowFocus`],controls:{labelPosition:{control:`select`,options:[`inline-start`,`inline-end`,`block-start`,`inset`,`none`]},labelAlignment:{control:`select`,options:[`default`,`center`,`baseline`,`start`,`end`]},variant:{control:`select`,options:[`plain`,`outlined`,`tonal`,`filled`,`raised`]},theme:{control:`select`,options:[...l,`default`]},shape:{control:`select`,options:[`default`,`rounded`,`squared`]},density:{control:`select`,options:[`default`,`extra-small`,`small`,`medium`,`large`,`extra-large`]},supportTextInset:{control:`select`,options:[`start`,`end`,`both`,`none`]}}}),label:{control:{type:`text`}},value:{control:{type:`text`}},supportText:{control:{type:`text`}},supportTextEnd:{control:{type:`text`}},multiline:{control:{type:`boolean`}}},args:{label:`Label`,value:``,supportText:``,supportTextEnd:``,multiline:!1,labelPosition:`inset`,labelAlignment:`default`,invalid:!1,required:!1,optional:!1,disabled:!1,floatLabel:!1,variant:`outlined`,theme:`default`,shape:`default`,density:`default`,dense:!1,popoverIcon:!1,popoverExpanded:!1,supportTextInset:`none`}},v={decorators:[a(`
    forge-field {
      max-width: 320px;
    }
  `)]},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  decorators: [storyStyles(\`
    forge-field {
      max-width: 320px;
    }
  \`)]
}`,...v.parameters?.docs?.source}}},y=[`Demo`]})))()}b();export{v as Demo,y as __namedExportsOrder,_ as default};