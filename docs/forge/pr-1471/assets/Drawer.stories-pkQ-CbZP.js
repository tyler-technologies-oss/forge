import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{g as r}from"./iframe-gD9KWI4s.js";import{m as i,s as a}from"./utils-DZgG-jG2.js";import{i as o}from"./icon-B6nf-nfo.js";import{Ft as s,I as c,j as l,lt as u,t as d}from"./tyler-icons-CVLe9PRD.js";import{t as f}from"./icon-gPkFdS09.js";import{t as p}from"./menu-button-Bik16rmA.js";import{t as m}from"./app-bar-B96LSN0B.js";import{t as h}from"./list-2k8T-EWs.js";import{t as g}from"./toolbar-Cwpt3iX2.js";import{t as _}from"./card-BzqO4OZg.js";import{t as v}from"./drawer-1BtL2FrW.js";import{t as y}from"./scaffold-NUY7AQ8t.js";import{i as b,n as x,t as S}from"./ref-CBfNsAUe.js";var C,w,T,E,D,O,k;function A(){return(A=e((()=>{r(),i(),d(),f(),S(),v(),h(),g(),y(),_(),m(),p(),{action:C}=__STORYBOOK_MODULE_ACTIONS__,w=`forge-drawer`,T=C(`forge-drawer-after-open`),E=C(`forge-drawer-after-close`),o.define([u,s,l,c]),D={title:`Components/Drawer`,render:e=>{let r=x();function i(){let e=r.value;e.open=!e.open}let a=e.showHeader?t`
          <forge-toolbar slot="header">
            <div>Header</div>
          </forge-toolbar>
        `:n,o=e.showFooter?t`
          <forge-toolbar inverted slot="footer">
            <div>Footer</div>
          </forge-toolbar>
        `:n;return t`
      <forge-scaffold style="--forge-scaffold-height: 300px;">
        <forge-app-bar slot="header" title-text="Drawer Demo">
          <forge-app-bar-menu-button slot="start" @click=${i}></forge-app-bar-menu-button>
        </forge-app-bar>
        <forge-drawer
          ${b(r)}
          slot=${`body-${e.direction}`}
          .open=${e.open}
          .direction=${e.direction}
          @forge-drawer-after-open=${T}
          @forge-drawer-after-close=${E}>
          ${a}
          <aside>
            <forge-list navlist>
              <forge-list-item selected>
                <forge-icon slot="start" name="inbox"></forge-icon>
                <a href="javascript: void(0)">Inbox</a>
              </forge-list-item>
              <forge-list-item>
                <forge-icon slot="start" name="send"></forge-icon>
                <a href="javascript: void(0)">Outgoing</a>
              </forge-list-item>
              <forge-list-item indented>
                <a href="javascript: void(0)">Pending</a>
              </forge-list-item>
              <forge-list-item>
                <forge-icon slot="start" name="drafts"></forge-icon>
                <a href="javascript: void(0)">Drafts</a>
              </forge-list-item>
              <forge-list-item>
                <forge-icon slot="start" name="send"></forge-icon>
                <a href="javascript: void(0)">Sent</a>
              </forge-list-item>
            </forge-list>
          </aside>
          ${o}
        </forge-drawer>

        <main slot="body" style="padding: 16px; background-color: var(--forge-theme-surface-dim);">
          <forge-card>
            <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
          </forge-card>
        </main>
      </forge-scaffold>
    `},component:w,argTypes:{...a({tagName:w,controls:{direction:{control:`select`,options:[`left`,`right`]}}}),showHeader:{control:{type:`boolean`}},showFooter:{control:{type:`boolean`}}},args:{showHeader:!1,showFooter:!1,open:!0,direction:`left`}},O={},O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{}`,...O.parameters?.docs?.source}}},k=[`Demo`]})))()}A();export{O as Demo,k as __namedExportsOrder,D as default};