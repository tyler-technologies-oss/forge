import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./runtime-N9L0juVZ.js";import{a as r,t as i}from"./lit-html-SpIZ5SkX.js";import{O as a}from"./iframe-BICCRZI0.js";import{m as o,s}from"./utils-BEgywGaa.js";import{i as c}from"./icon-hVtPt5Be.js";import{N as l,R as u,ft as d,t as f,zt as p}from"./tyler-icons-DG82bFJD.js";import{t as m}from"./icon-StEt4x6m.js";import{t as h}from"./menu-button-BqOZ-Fpx.js";import{t as g}from"./app-bar-CFliJgUs.js";import{t as _}from"./list-yrhWtmDr.js";import{t as v}from"./toolbar-BFAEH30t.js";import{t as y}from"./card-DJD4xboz.js";import{t as b}from"./drawer-De7f6JUx.js";import{t as x}from"./scaffold-BCgJT-My.js";import{i as S,n as C,t as w}from"./ref-44jjh3E7.js";var T,E,D,O,k,A,j;function M(){return(M=e((()=>{n(),a(),o(),f(),m(),w(),b(),_(),v(),x(),y(),g(),h(),t(),{action:T}=__STORYBOOK_MODULE_ACTIONS__,E=`forge-drawer`,D=T(`forge-drawer-after-open`),O=T(`forge-drawer-after-close`),c.define([d,p,l,u]),k={title:`Components/Drawer`,render:e=>{let t=C();function n(){let e=t.value;e.open=!e.open}let a=e.showHeader?r`
          <forge-toolbar slot="header">
            <div>Header</div>
          </forge-toolbar>
        `:i,o=e.showFooter?r`
          <forge-toolbar inverted slot="footer">
            <div>Footer</div>
          </forge-toolbar>
        `:i;return r`
      <forge-scaffold style="--forge-scaffold-height: 300px;">
        <forge-app-bar slot="header" title-text="Drawer Demo">
          <forge-app-bar-menu-button slot="start" @click=${n}></forge-app-bar-menu-button>
        </forge-app-bar>
        <forge-drawer
          ${S(t)}
          slot=${`body-${e.direction}`}
          .open=${e.open}
          .direction=${e.direction}
          @forge-drawer-after-open=${D}
          @forge-drawer-after-close=${O}>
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
    `},component:E,argTypes:{...s({tagName:E,controls:{direction:{control:`select`,options:[`left`,`right`]}}}),showHeader:{control:{type:`boolean`}},showFooter:{control:{type:`boolean`}}},args:{showHeader:!1,showFooter:!1,open:!0,direction:`left`}},A={},j=[`Demo`],A.parameters={...A.parameters,docs:{...A.parameters?.docs,source:{originalSource:`{}`,...A.parameters?.docs?.source}}}})))()}M();export{A as Demo,j as __namedExportsOrder,k as default};