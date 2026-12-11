import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{v as r}from"./iframe-BntbI3mZ.js";import{l as i,m as a,s as o}from"./utils-s65WPOkA.js";import{r as s,t as c}from"./style-map-C_WKUe4Y.js";import{n as l,t as u}from"./option-Djg4NjyD.js";var d,f,p,m;function h(){return(h=e((()=>{r(),a(),c(),l(),u(),d=`forge-option`,f={title:`Components/Option`,render:e=>{let r=i(e),a=r?s(r):n;return t`
      <forge-listbox style=${a}>
        <forge-option value="1" ?disabled=${e.disabled} ?two-line=${e.twoLine} ?three-line=${e.threeLine}>
          Option 1 ${e.twoLine||e.threeLine?t`<span slot="secondary">Secondary text</span>`:n}
          ${e.threeLine?t`<span slot="tertiary">Tertiary text</span>`:n}
        </forge-option>
        <forge-option value="2" ?disabled=${e.disabled} ?two-line=${e.twoLine} ?three-line=${e.threeLine}>
          Option 2 ${e.twoLine||e.threeLine?t`<span slot="secondary">Secondary text</span>`:n}
          ${e.threeLine?t`<span slot="tertiary">Tertiary text</span>`:n}
        </forge-option>
        <forge-option value="3" ?disabled=${e.disabled} ?two-line=${e.twoLine} ?three-line=${e.threeLine}>
          Option 3 ${e.twoLine||e.threeLine?t`<span slot="secondary">Secondary text</span>`:n}
          ${e.threeLine?t`<span slot="tertiary">Tertiary text</span>`:n}
        </forge-option>
      </forge-listbox>
    `},component:d,subcomponents:{"Forge Option Group":`forge-option-group`},argTypes:{...o({tagName:d,exclude:[`value`,`label`,`secondaryLabel`,`optionClass`]})},args:{disabled:!1,twoLine:!1,threeLine:!1}},p={},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{}`,...p.parameters?.docs?.source}}},m=[`Demo`]})))()}h();export{p as Demo,m as __namedExportsOrder,f as default};