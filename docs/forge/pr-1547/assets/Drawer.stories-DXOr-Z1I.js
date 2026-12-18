import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./runtime-N9L0juVZ.js";import{a as r,t as i}from"./lit-html-SpIZ5SkX.js";import{O as a}from"./iframe-BeSzd9NE.js";import{m as o,s}from"./utils-Cw-eyNoR.js";import{i as c}from"./icon-eVSt4NqN.js";import{N as l,R as u,ft as d,t as f,zt as p}from"./tyler-icons-DG82bFJD.js";import{t as m}from"./icon-BogTOaVs.js";import{t as h}from"./menu-button-nQGyZ4HR.js";import{t as g}from"./app-bar-Bfu3VnV1.js";import{t as _}from"./list-DDSuBvUV.js";import{t as v}from"./toolbar-BKwPjOgT.js";import{t as y}from"./card-Bj1NZ1Za.js";import{t as b}from"./drawer-CAO5zO7l.js";import{t as x}from"./scaffold-Ap1RSeaY.js";import{i as S,n as C,t as w}from"./ref-oscOM08a.js";var T,E,D,O,k,A,j;function M(){return(M=e((()=>{n(),a(),o(),f(),m(),w(),b(),_(),v(),x(),y(),g(),h(),t(),{action:T}=__STORYBOOK_MODULE_ACTIONS__,E=`forge-drawer`,D=T(`forge-drawer-after-open`),O=T(`forge-drawer-after-close`),c.define([d,p,l,u]),k={title:`Components/Drawer`,render:e=>{let t=C();function n(){let e=t.value;e.open=!e.open}let a=e.showHeader?r`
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