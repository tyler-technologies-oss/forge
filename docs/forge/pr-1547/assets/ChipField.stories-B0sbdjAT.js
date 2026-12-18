import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./runtime-N9L0juVZ.js";import{a as r,t as i}from"./lit-html-SpIZ5SkX.js";import{O as a}from"./iframe-C40aqPbl.js";import{l as o,m as s,n as c,s as l}from"./utils-DmzXJEZs.js";import{r as u,t as d}from"./style-map-C_WKUe4Y.js";import{t as f}from"./chip-field-Vy7iFzkF.js";var p,m,h,g,_,v,y;function b(){return(b=e((()=>{n(),a(),d(),s(),f(),t(),{action:p}=__STORYBOOK_MODULE_ACTIONS__,m=`forge-chip-field`,h=p(`forge-chip-field-member-added`),g=p(`forge-chip-field-member-removed`),_={title:`Components/Chip Field`,render:e=>{let t=o(e),n=t?u(t):i,a=e=>{if(e.target){let t=e.target,n=e.detail,r=document.createElement(`forge-chip`);r.setAttribute(`slot`,`member`),r.setAttribute(`type`,`field`),r.setAttribute(`dense`,``),r.addEventListener(`forge-chip-delete`,c),r.value=n,r.textContent=n,t.appendChild(r)}h(e)},s=e=>{e.detail.remove(),g(e)},c=e=>{e.target&&e.target.remove()};return r`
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
        @forge-chip-field-member-added=${a}
        @forge-chip-field-member-removed=${s}
        style=${n}>
        <label slot="label" for="tag-input">Tags</label>
        <input type="text" id="tag-input" />
        <div slot="support-text">Press enter to create a tag</div>
      </forge-chip-field>
    `},component:m,subcomponents:{Chip:`forge-chip`},argTypes:{...l({tagName:m,exclude:[`value`,`popoverTargetElement`,`supportTextInset`],controls:{labelPosition:{control:`select`,options:[`inline-start`,`inline-end`,`block-start`,`inset`,`none`]},labelAlignment:{control:`select`,options:[`default`,`center`,`baseline`,`start`,`end`]},variant:{control:`select`,options:[`plain`,`outlined`,`tonal`,`filled`,`raised`]},shape:{control:`select`,options:[`default`,`rounded`,`square`]},density:{control:`select`,options:[`default`,`extra-small`,`small`,`medium`,`large`,`extra-large`]},theme:{control:`select`,options:[`default`,...c]}}})},args:{addOnBlur:!1,floatLabel:!1,labelPosition:`inset`,labelAlignment:`default`,invalid:!1,required:!1,optional:!1,disabled:!1,density:`default`,dense:!1,popoverIcon:!1,popoverExpanded:!1}},v={},y=[`Demo`],v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{}`,...v.parameters?.docs?.source}}}})))()}b();export{v as Demo,y as __namedExportsOrder,_ as default};