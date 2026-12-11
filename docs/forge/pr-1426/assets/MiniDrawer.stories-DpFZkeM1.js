import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{v as r}from"./iframe-B4taU1pq.js";import{Dt as i,K as a,Q as o,c as s,i as c,in as l}from"./icon-C1aNHOi-.js";import{t as u}from"./icon-j9YwU6hE.js";import{t as d}from"./tooltip-BXJ1T10s.js";import{m as f,s as p}from"./utils-C6TPR3zS.js";import{t as m}from"./menu-button-De10ELDu.js";import{t as h}from"./app-bar-8HYjuz8g.js";import{t as g}from"./list-BLJZ1B1k.js";import{t as _}from"./toolbar-BR7TjaMO.js";import{t as v}from"./card-BEAdok0T.js";import{t as y}from"./mini-drawer-CEgFPDtL.js";import{t as b}from"./scaffold-CG4zmYr2.js";import{i as x,n as S,t as C}from"./ref-DdtDEeYm.js";var w,T,E,D,O,k,A;function j(){return(j=e((()=>{r(),f(),s(),u(),C(),y(),g(),_(),b(),v(),h(),m(),d(),{action:w}=__STORYBOOK_MODULE_ACTIONS__,T=`forge-mini-drawer`,E=w(`forge-drawer-after-open`),D=w(`forge-drawer-after-close`),c.define([i,l,a,o]),O={title:`Components/Drawer/Mini Drawer`,render:e=>{let r=S();function i(){let e=r.value;e.open=!e.open}return t`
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
    `},component:T,argTypes:{...p({tagName:T,controls:{direction:{control:`select`,options:[`left`,`right`]}}})},args:{open:!0,hover:!1,direction:`left`}},k={},k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{}`,...k.parameters?.docs?.source}}},A=[`Demo`]})))()}j();export{k as Demo,A as __namedExportsOrder,O as default};