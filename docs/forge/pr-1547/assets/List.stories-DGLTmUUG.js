import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./runtime-N9L0juVZ.js";import{a as r,t as i}from"./lit-html-SpIZ5SkX.js";import{O as a}from"./iframe-C40aqPbl.js";import{n as o,t as s}from"./decorators-Drgg1yW2.js";import{l as c,m as l,s as u}from"./utils-DmzXJEZs.js";import{i as d}from"./icon-CsHwSBkg.js";import{Y as f,mt as p,q as m,t as h}from"./tyler-icons-DG82bFJD.js";import{t as g}from"./icon-BaEMSZYx.js";import{t as _}from"./list-DrIOdk2Q.js";import{r as v,t as y}from"./style-map-C_WKUe4Y.js";import{n as b}from"./avatar-CU_SpFOt.js";import{t as x}from"./checkbox-BqwBQj5N.js";import{t as S}from"./radio-CmS0OuT9.js";import{t as C}from"./switch-CferOByW.js";var w,T,E,D,O,k,A,j;function M(){return(M=e((()=>{n(),a(),l(),g(),h(),y(),s(),_(),b(),x(),S(),C(),t(),{action:w}=__STORYBOOK_MODULE_ACTIONS__,d.define([f,p,m]),T=`forge-list`,E=`forge-list-item`,D=`with a long title that spans the seven seas and beyond. It is said it would take a 100 lifetimes to read if you dared to set wrap to true. But only time will tell if this is a talltale or truth be told. May the brave have the courage to toggle such a powerful control.`,O=w(`forge-list-item-select`),k={title:`Components/List`,render:e=>{let t=c(e),n=t?v(t):i,a=[];for(let t=0;t<4;t++){let n=e.wrap?`List item ${t+1} ${D}`:`List item ${t+1}`,o=e.variant===`button`?r`<button type="button" .disabled=${e.disabled}>${n}</button>`:e.variant===`anchor`?r`<a href="javascript: void(0);">${n}</a>`:r`<span>${n}</span>`;a.push(r`
        <forge-list-item value="list-item-${t+1}" ?selected=${t===0&&e.selected}>
          ${e.withAvatar?r`<forge-avatar slot="start" style="--forge-avatar-background: var(--forge-theme-text-medium);"
                ><forge-icon name="folder"></forge-icon
              ></forge-avatar>`:i}
          ${e.withStartIcon?r`<forge-icon slot="start" name="forge_logo"></forge-icon>`:i}
          ${e.withStartCheckbox?r`<forge-checkbox slot="start" aria-label=${`List Item ${t+1} Start Checkbox`}></forge-checkbox>`:i}
          ${e.withStartRadio?r`<forge-radio name="radios" slot="start" aria-label=${`List Item ${t+1} Start Radio`}></forge-radio>`:i}
          ${e.withStartSwitch?r`<forge-switch slot="start" aria-label=${`List Item ${t+1} Start Switch`}></forge-switch>`:i} ${o}
          ${e.twoLine||e.threeLine?r`<span slot="secondary-text">Secondary text</span>`:i}
          ${e.threeLine?r`<span slot="tertiary-text">Tertiary text</span>`:i}
          ${e.withEndIcon?r`<forge-icon slot="end" name="info"></forge-icon>`:i}
          ${e.withEndCheckbox?r`<forge-checkbox slot="end" aria-label=${`List Item ${t+1} End Checkbox`}></forge-checkbox>`:i}
          ${e.withEndRadio?r`<forge-radio name="radios" slot="end" aria-label=${`List Item ${t+1} End Radio`}></forge-radio>`:i}
          ${e.withEndSwitch?r`<forge-switch slot="end" aria-label=${`List Item ${t+1} End Switch`}></forge-switch>`:i}
        </forge-list-item>
      `)}return r`
      <forge-list
        .dense=${e.dense}
        .indented=${e.indented}
        .selectedValue=${e.selectedValue}
        .twoLine=${e.twoLine}
        .threeLine=${e.threeLine}
        .wrap=${e.wrap}
        .multicolumn=${e.multicolumn}
        style=${n}
        @forge-list-item-select=${O}>
        ${a}
      </forge-list>
    `},component:T,subcomponents:{"List Item":E},decorators:[o(`
    forge-list:not([multicolumn]) {
      max-width: 500px;
    }
  `)],argTypes:{...u({tagName:T,exclude:[`active`,`noninteractive`]}),variant:{control:{type:`select`},options:[`anchor`,`button`,`static`]},...u({tagName:E,exclude:[`active`,`value`,`noninteractive`]}),selectedValue:{control:{type:`select`},options:[`list-item-1`,`list-item-2`,`list-item-3`,`list-item-4`]},disabled:{control:{type:`boolean`},if:{arg:`variant`,eq:`button`}}},args:{variant:`static`,withStartIcon:!1,withEndIcon:!1,withAvatar:!1,withStartCheckbox:!1,withEndCheckbox:!1,withStartRadio:!1,withEndRadio:!1,withStartSwitch:!1,withEndSwitch:!1,disabled:!1,dense:!1,indented:!1,twoLine:!1,threeLine:!1,wrap:!1,selected:!1,multicolumn:!1}},A={},j=[`Demo`],A.parameters={...A.parameters,docs:{...A.parameters?.docs,source:{originalSource:`{}`,...A.parameters?.docs?.source}}}})))()}M();export{A as Demo,j as __namedExportsOrder,k as default};