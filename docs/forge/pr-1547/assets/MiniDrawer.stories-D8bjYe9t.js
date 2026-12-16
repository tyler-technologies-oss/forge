import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{v as r}from"./iframe-D6Owa74k.js";import{m as i,s as a}from"./utils-CaKsSgu0.js";import{i as o}from"./icon-oCyUuyVL.js";import{N as s,R as c,ft as l,t as u,zt as d}from"./tyler-icons-DG82bFJD.js";import{t as f}from"./icon-CNXCdE-F.js";import{t as p}from"./menu-button-C0fP_LIP.js";import{t as m}from"./app-bar-B7_xEsnv.js";import{t as h}from"./tooltip-BdNXBowD.js";import{t as g}from"./list-BiPnoZw7.js";import{t as _}from"./toolbar-BPcPBYuv.js";import{t as v}from"./card-Qp2Io_9Z.js";import{t as y}from"./mini-drawer-zfCYwWdy.js";import{t as b}from"./scaffold-BCgJT-My.js";import{i as x,n as S,t as C}from"./ref-Hyh9e2kY.js";var w,T,E,D,O,k,A;function j(){return(j=e((()=>{r(),i(),u(),f(),C(),y(),g(),_(),b(),v(),m(),p(),h(),{action:w}=__STORYBOOK_MODULE_ACTIONS__,T=`forge-mini-drawer`,E=w(`forge-drawer-after-open`),D=w(`forge-drawer-after-close`),o.define([l,d,s,c]),O={title:`Components/Drawer/Mini Drawer`,render:e=>{let r=S();function i(){let e=r.value;e.open=!e.open}return t`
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