import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{v as r}from"./iframe-Cy5qYV_B.js";import{Dt as i,K as a,Q as o,c as s,i as c,in as l}from"./icon-d9otTT4_.js";import{t as u}from"./icon-CWuuvNJ1.js";import{m as d,s as f}from"./utils-C6TPR3zS.js";import{t as p}from"./menu-button-BmEVHC6n.js";import{t as m}from"./app-bar-C9aJGuuq.js";import{t as h}from"./list-CWAnerK-.js";import{t as g}from"./toolbar-BZBn8sB-.js";import{t as _}from"./card-D4--GFvn.js";import{t as v}from"./scaffold-CG4zmYr2.js";import{i as y,n as b,t as x}from"./ref-CCzMm7iU.js";import{t as S}from"./modal-drawer-kuLbR-n_.js";var C,w,T,E,D,O,k,A;function j(){return(j=e((()=>{r(),d(),s(),u(),x(),S(),h(),g(),v(),_(),m(),p(),{action:C}=__STORYBOOK_MODULE_ACTIONS__,w=`forge-modal-drawer`,T=C(`forge-modal-drawer-close`),E=C(`forge-drawer-after-open`),D=C(`forge-drawer-after-close`),c.define([i,l,a,o]),O={title:`Components/Drawer/Modal Drawer`,render:e=>{let r=b();function i(){let e=r.value;e.open=!e.open}let a=e.showHeader?t`
          <forge-toolbar slot="header">
            <div>Header</div>
          </forge-toolbar>
        `:n,o=e.showFooter?t`
          <forge-toolbar inverted slot="footer">
            <div>Footer</div>
          </forge-toolbar>
        `:n;return t`
      <forge-scaffold style="--forge-scaffold-height: 300px;">
        <forge-app-bar slot="header" title-text="Modal Drawer Demo">
          <forge-app-bar-menu-button slot="start" @click=${i}></forge-app-bar-menu-button>
        </forge-app-bar>
        <forge-modal-drawer
          ${y(r)}
          slot=${e.direction}
          .open=${e.open}
          .direction=${e.direction}
          @forge-modal-drawer-close=${T}
          @forge-drawer-after-open=${E}
          @forge-drawer-after-close=${D}>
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
        </forge-modal-drawer>

        <main slot="body">
          <forge-card>
            <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
          </forge-card>
        </main>
      </forge-scaffold>
    `},component:w,argTypes:{...f({tagName:w,controls:{direction:{control:`select`,options:[`left`,`right`]}}}),showHeader:{control:{type:`boolean`}},showFooter:{control:{type:`boolean`}}},args:{showHeader:!1,showFooter:!1,open:!0,direction:`left`}},k={},k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{}`,...k.parameters?.docs?.source}}},A=[`Demo`]})))()}j();export{k as Demo,A as __namedExportsOrder,O as default};