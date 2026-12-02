import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{g as r}from"./iframe-DSRxB-5B.js";import{l as i,m as a,n as o,s}from"./utils-BxKvhlbn.js";import{r as c,t as l}from"./style-map-C_WKUe4Y.js";import{t as u}from"./chip-field-wg4XycCI.js";var d,f,p,m,h,g,_;function v(){return(v=e((()=>{r(),l(),a(),u(),{action:d}=__STORYBOOK_MODULE_ACTIONS__,f=`forge-chip-field`,p=d(`forge-chip-field-member-added`),m=d(`forge-chip-field-member-removed`),h={title:`Components/Chip Field`,render:e=>{let r=i(e),a=r?c(r):n,o=e=>{if(e.target){let t=e.target,n=e.detail,r=document.createElement(`forge-chip`);r.setAttribute(`slot`,`member`),r.setAttribute(`type`,`field`),r.setAttribute(`dense`,``),r.addEventListener(`forge-chip-delete`,l),r.value=n,r.textContent=n,t.appendChild(r)}p(e)},s=e=>{e.detail.remove(),m(e)},l=e=>{e.target&&e.target.remove()};return t`
      <forge-chip-field
        .addOnBlur=${e.addOnBlur}
        .floatLabel=${e.floatLabel}
        .labelPosition=${e.labelPosition}
        .labelAlignment=${e.labelAlignment}
        .invalid=${e.invalid}
        .required=${e.required}
        .optional=${e.optional}
        .disabled=${e.disabled}
        .dense=${e.dense}
        .popoverIcon=${e.popoverIcon}
        .popoverExpanded=${e.popoverExpanded}
        .variant=${e.variant}
        .theme=${e.theme}
        .shape=${e.shape}
        .density=${e.density}
        @forge-chip-field-member-added=${o}
        @forge-chip-field-member-removed=${s}
        style=${a}>
        <label slot="label" for="tag-input">Tags</label>
        <input type="text" id="tag-input" />
        <div slot="support-text">Press enter to create a tag</div>
      </forge-chip-field>
    `},component:f,subcomponents:{Chip:`forge-chip`},argTypes:{...s({tagName:f,exclude:[`value`,`popoverTargetElement`,`supportTextInset`],controls:{labelPosition:{control:`select`,options:[`inline-start`,`inline-end`,`block-start`,`inset`,`none`]},labelAlignment:{control:`select`,options:[`default`,`center`,`baseline`,`start`,`end`]},variant:{control:`select`,options:[`plain`,`outlined`,`tonal`,`filled`,`raised`]},shape:{control:`select`,options:[`default`,`rounded`,`square`]},density:{control:`select`,options:[`default`,`extra-small`,`small`,`medium`,`large`,`extra-large`]},theme:{control:`select`,options:[`default`,...o]}}})},args:{addOnBlur:!1,floatLabel:!1,labelPosition:`inset`,labelAlignment:`default`,invalid:!1,required:!1,optional:!1,disabled:!1,density:`default`,dense:!1,popoverIcon:!1,popoverExpanded:!1}},g={},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{}`,...g.parameters?.docs?.source}}},_=[`Demo`]})))()}v();export{g as Demo,_ as __namedExportsOrder,h as default};