import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{v as r}from"./iframe-D248Av3Q.js";import{G as i,Zt as a,bt as o,t as s,z as c}from"./tyler-icons-mvbLgpyE.js";import{m as l,s as u}from"./utils-Ch5ZwFLm.js";import{i as d}from"./icon-qDSjxijf.js";import{t as f}from"./icon-Dbw961xJ.js";import{t as p}from"./menu-button-DY6NO2sN.js";import{t as m}from"./app-bar-BqURkl8s.js";import{t as h}from"./tooltip-lhYIAXS0.js";import{t as g}from"./list-hHzIdNkv.js";import{t as _}from"./toolbar-JhFGi9Qk.js";import{t as v}from"./card-XGI9IMTH.js";import{t as y}from"./mini-drawer-Dq7USR51.js";import{t as b}from"./scaffold-CG4zmYr2.js";import{i as x,n as S,t as C}from"./ref-Bm-Yelnx.js";var w,T,E,D,O,k,A;function j(){return(j=e((()=>{r(),l(),s(),f(),C(),y(),g(),_(),b(),v(),m(),p(),h(),{action:w}=__STORYBOOK_MODULE_ACTIONS__,T=`forge-mini-drawer`,E=w(`forge-drawer-after-open`),D=w(`forge-drawer-after-close`),d.define([o,a,c,i]),O={title:`Components/Drawer/Mini Drawer`,render:e=>{let r=S();function i(){let e=r.value;e.open=!e.open}return t`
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
    `},component:T,argTypes:{...u({tagName:T,controls:{direction:{control:`select`,options:[`left`,`right`]}}})},args:{open:!0,hover:!1,direction:`left`}},k={},k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{}`,...k.parameters?.docs?.source}}},A=[`Demo`]})))()}j();export{k as Demo,A as __namedExportsOrder,O as default};