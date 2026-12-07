import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{g as r}from"./iframe-CHAYp_SU.js";import{m as i,s as a}from"./utils-EvrN8oEH.js";import{i as o}from"./icon-CB-q6omr.js";import{Ft as s,I as c,j as l,lt as u,t as d}from"./tyler-icons-CVLe9PRD.js";import{t as f}from"./icon-D-rJpmd5.js";import{t as p}from"./menu-button-C08G6JtU.js";import{t as m}from"./app-bar-DH35OjdJ.js";import{t as h}from"./tooltip-C7QTQN0n.js";import{t as g}from"./list-Cz8m8oJP.js";import{t as _}from"./toolbar-DdNbvNib.js";import{t as v}from"./card-ISEdx3fO.js";import{t as y}from"./mini-drawer-d6fQ0JP-.js";import{t as b}from"./scaffold-NUY7AQ8t.js";import{i as x,n as S,t as C}from"./ref-CyplTOnU.js";var w,T,E,D,O,k,A;function j(){return(j=e((()=>{r(),i(),d(),f(),C(),y(),g(),_(),b(),v(),m(),p(),h(),{action:w}=__STORYBOOK_MODULE_ACTIONS__,T=`forge-mini-drawer`,E=w(`forge-drawer-after-open`),D=w(`forge-drawer-after-close`),o.define([u,s,l,c]),O={title:`Components/Drawer/Mini Drawer`,render:e=>{let r=S();function i(){let e=r.value;e.open=!e.open}return t`
      <forge-scaffold style="--forge-scaffold-height: 300px;">
        <forge-app-bar slot="header" title-text="Drawer Demo">
          <forge-app-bar-menu-button slot="start" @click=${i}></forge-app-bar-menu-button>
        </forge-app-bar>
        <forge-mini-drawer
          ${x(r)}
          slot=${`body-${e.direction}`}
          .open=${e.open}
          .direction=${e.direction}
          ?hover=${e.hover}
          @forge-drawer-after-open=${E}
          @forge-drawer-after-close=${D}>
          <aside>
            <forge-list navlist>
              <forge-list-item selected id="tooltip-host-1">
                ${e.hover?n:t`<forge-tooltip anchor="tooltip-host-1">Inbox</forge-tooltip>`}
                <forge-icon slot="start" name="inbox"></forge-icon>
                <a href="javascript: void(0)">Inbox</a>
              </forge-list-item>
              <forge-list-item id="tooltip-host-2">
                ${e.hover?n:t`<forge-tooltip anchor="tooltip-host-2">Sent</forge-tooltip>`}
                <forge-icon slot="start" name="send"></forge-icon>
                <a href="javascript: void(0)">Sent</a>
              </forge-list-item>
              <forge-list-item id="tooltip-host-3">
                ${e.hover?n:t`<forge-tooltip anchor="tooltip-host-3">Drafts</forge-tooltip>`}
                <forge-icon slot="start" name="drafts"></forge-icon>
                <a href="javascript: void(0)">Drafts</a>
              </forge-list-item>
            </forge-list>
          </aside>
        </forge-mini-drawer>

        <main slot="body" style="padding: 16px; background-color: var(--forge-theme-surface-dim);">
          <forge-card>
            <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
          </forge-card>
        </main>
      </forge-scaffold>
    `},component:T,argTypes:{...a({tagName:T,controls:{direction:{control:`select`,options:[`left`,`right`]}}})},args:{open:!0,hover:!1,direction:`left`}},k={},k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{}`,...k.parameters?.docs?.source}}},A=[`Demo`]})))()}j();export{k as Demo,A as __namedExportsOrder,O as default};