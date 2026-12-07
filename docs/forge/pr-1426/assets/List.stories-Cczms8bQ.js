import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{v as r}from"./iframe-D248Av3Q.js";import{St as i,nt as a,rt as o,t as s}from"./tyler-icons-mvbLgpyE.js";import{n as c,t as l}from"./decorators-C6QnIPxM.js";import{l as u,m as d,s as f}from"./utils-Ch5ZwFLm.js";import{i as p}from"./icon-qDSjxijf.js";import{t as m}from"./icon-Dbw961xJ.js";import{t as h}from"./list-hHzIdNkv.js";import{r as g,t as _}from"./style-map-C_WKUe4Y.js";import{n as v}from"./avatar-CTz8j44B.js";import{t as y}from"./checkbox-CnyrfjyW.js";import{t as b}from"./radio-BW4mHHCc.js";import{t as x}from"./switch-B7sGf7WO.js";var S,C,w,T,E,D,O,k;function A(){return(A=e((()=>{r(),d(),m(),s(),_(),l(),h(),v(),y(),b(),x(),{action:S}=__STORYBOOK_MODULE_ACTIONS__,p.define([o,i,a]),C=`forge-list`,w=`forge-list-item`,T=`with a long title that spans the seven seas and beyond. It is said it would take a 100 lifetimes to read if you dared to set wrap to true. But only time will tell if this is a talltale or truth be told. May the brave have the courage to toggle such a powerful control.`,E=S(`forge-list-item-select`),D={title:`Components/List`,render:e=>{let r=u(e),i=r?g(r):n,a=[];for(let r=0;r<4;r++){let i=e.wrap?`List item ${r+1} ${T}`:`List item ${r+1}`,o=e.variant===`button`?t`<button type="button" .disabled=${e.disabled}>${i}</button>`:e.variant===`anchor`?t`<a href="javascript: void(0);">${i}</a>`:t`<span>${i}</span>`;a.push(t`
        <forge-list-item value="list-item-${r+1}" ?selected=${r===0&&e.selected}>
          ${e.withAvatar?t`<forge-avatar slot="start" style="--forge-avatar-background: var(--forge-theme-text-medium);"
                ><forge-icon name="folder"></forge-icon
              ></forge-avatar>`:n}
          ${e.withStartIcon?t`<forge-icon slot="start" name="forge_logo"></forge-icon>`:n}
          ${e.withStartCheckbox?t`<forge-checkbox slot="start" aria-label=${`List Item ${r+1} Start Checkbox`}></forge-checkbox>`:n}
          ${e.withStartRadio?t`<forge-radio name="radios" slot="start" aria-label=${`List Item ${r+1} Start Radio`}></forge-radio>`:n}
          ${e.withStartSwitch?t`<forge-switch slot="start" aria-label=${`List Item ${r+1} Start Switch`}></forge-switch>`:n} ${o}
          ${e.twoLine||e.threeLine?t`<span slot="secondary-text">Secondary text</span>`:n}
          ${e.threeLine?t`<span slot="tertiary-text">Tertiary text</span>`:n}
          ${e.withEndIcon?t`<forge-icon slot="end" name="info"></forge-icon>`:n}
          ${e.withEndCheckbox?t`<forge-checkbox slot="end" aria-label=${`List Item ${r+1} End Checkbox`}></forge-checkbox>`:n}
          ${e.withEndRadio?t`<forge-radio name="radios" slot="end" aria-label=${`List Item ${r+1} End Radio`}></forge-radio>`:n}
          ${e.withEndSwitch?t`<forge-switch slot="end" aria-label=${`List Item ${r+1} End Switch`}></forge-switch>`:n}
        </forge-list-item>
      `)}return t`
      <forge-list
        .dense=${e.dense}
        .indented=${e.indented}
        .selectedValue=${e.selectedValue}
        .twoLine=${e.twoLine}
        .threeLine=${e.threeLine}
        .wrap=${e.wrap}
        .multicolumn=${e.multicolumn}
        style=${i}
        @forge-list-item-select=${E}>
        ${a}
      </forge-list>
    `},component:C,subcomponents:{"List Item":w},decorators:[c(`
    forge-list:not([multicolumn]) {
      max-width: 500px;
    }
  `)],argTypes:{...f({tagName:C,exclude:[`active`,`noninteractive`]}),variant:{control:{type:`select`},options:[`anchor`,`button`,`static`]},...f({tagName:w,exclude:[`active`,`value`,`noninteractive`]}),selectedValue:{control:{type:`select`},options:[`list-item-1`,`list-item-2`,`list-item-3`,`list-item-4`]},disabled:{control:{type:`boolean`},if:{arg:`variant`,eq:`button`}}},args:{variant:`static`,withStartIcon:!1,withEndIcon:!1,withAvatar:!1,withStartCheckbox:!1,withEndCheckbox:!1,withStartRadio:!1,withEndRadio:!1,withStartSwitch:!1,withEndSwitch:!1,disabled:!1,dense:!1,indented:!1,twoLine:!1,threeLine:!1,wrap:!1,selected:!1,multicolumn:!1}},O={},O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{}`,...O.parameters?.docs?.source}}},k=[`Demo`]})))()}A();export{O as Demo,k as __namedExportsOrder,D as default};