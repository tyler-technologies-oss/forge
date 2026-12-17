import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./runtime-N9L0juVZ.js";import{a as r,t as i}from"./lit-html-SpIZ5SkX.js";import{E as a}from"./iframe-DnyHkEGH.js";import{m as o,s}from"./utils-aiBF1OFr.js";import{i as c}from"./icon-B0VG7iXC.js";import{Ft as l,I as u,j as d,lt as f,t as p}from"./tyler-icons-CVLe9PRD.js";import{t as m}from"./icon-D_lNf1bi.js";import{t as h}from"./menu-button-yzL5mQX1.js";import{t as g}from"./app-bar-BmuO2Nof.js";import{t as _}from"./tooltip-Drfbgbr7.js";import{t as v}from"./list-H9UrwufN.js";import{t as y}from"./toolbar-CklEits1.js";import{t as b}from"./card-ChquEpov.js";import{t as x}from"./mini-drawer-DzKJR7TD.js";import{t as S}from"./scaffold-NUY7AQ8t.js";import{i as C,n as w,t as T}from"./ref-DxQt9h_e.js";var E,D,O,k,A,j,M;function N(){return(N=e((()=>{n(),a(),o(),p(),m(),T(),x(),v(),y(),S(),b(),g(),h(),_(),t(),{action:E}=__STORYBOOK_MODULE_ACTIONS__,D=`forge-mini-drawer`,O=E(`forge-drawer-after-open`),k=E(`forge-drawer-after-close`),c.define([f,l,d,u]),A={title:`Components/Drawer/Mini Drawer`,render:e=>{let t=w();function n(){let e=t.value;e.open=!e.open}return r`
      <forge-scaffold style="--forge-scaffold-height: 300px;">
        <forge-app-bar slot="header" title-text="Drawer Demo">
          <forge-app-bar-menu-button slot="start" @click=${n}></forge-app-bar-menu-button>
        </forge-app-bar>
        <forge-mini-drawer
          ${C(t)}
          slot=${`body-${e.direction}`}
          .open=${e.open}
          .direction=${e.direction}
          ?hover=${e.hover}
          @forge-drawer-after-open=${O}
          @forge-drawer-after-close=${k}>
          <aside>
            <forge-list navlist>
              <forge-list-item selected id="tooltip-host-1">
                ${e.hover?i:r`<forge-tooltip anchor="tooltip-host-1">Inbox</forge-tooltip>`}
                <forge-icon slot="start" name="inbox"></forge-icon>
                <a href="javascript: void(0)">Inbox</a>
              </forge-list-item>
              <forge-list-item id="tooltip-host-2">
                ${e.hover?i:r`<forge-tooltip anchor="tooltip-host-2">Sent</forge-tooltip>`}
                <forge-icon slot="start" name="send"></forge-icon>
                <a href="javascript: void(0)">Sent</a>
              </forge-list-item>
              <forge-list-item id="tooltip-host-3">
                ${e.hover?i:r`<forge-tooltip anchor="tooltip-host-3">Drafts</forge-tooltip>`}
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
    `},component:D,argTypes:{...s({tagName:D,controls:{direction:{control:`select`,options:[`left`,`right`]}}})},args:{open:!0,hover:!1,direction:`left`}},j={},M=[`Demo`],j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{}`,...j.parameters?.docs?.source}}}})))()}N();export{j as Demo,M as __namedExportsOrder,A as default};