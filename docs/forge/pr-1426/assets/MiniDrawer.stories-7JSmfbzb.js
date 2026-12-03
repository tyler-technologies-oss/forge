import{n as e,r as t}from"./rolldown-runtime-sJBDdmOt.js";import{a as n,t as r}from"./lit-html-SpIZ5SkX.js";import{v as i}from"./iframe-DcieFa4R.js";import{Tt as a,U as o,Y as s,sn as c,t as l}from"./tyler-icons-ClJZKc2U.js";import{m as u,s as d}from"./utils-CGTo0rly.js";import{o as f,t as p}from"./icon-BYuyON_s.js";import{t as m}from"./menu-button-bvLRAqnm.js";import{t as h}from"./app-bar-DAlEdzyQ.js";import{t as g}from"./tooltip-CoCS7tSd.js";import{t as _}from"./list-TwIYxq7E.js";import{t as v}from"./toolbar-4QBWI6V5.js";import{i as y,n as b,t as x}from"./ref-eP75NNyl.js";import{t as S}from"./card-BjvlA3Uf.js";import{t as C}from"./mini-drawer-Dq7USR51.js";import{t as w}from"./scaffold-CG4zmYr2.js";var T=t({Demo:()=>j,Hover:()=>M,__namedExportsOrder:()=>N,default:()=>A}),E,D,O,k,A,j,M,N;function P(){return(P=e((()=>{i(),u(),l(),p(),x(),C(),_(),v(),w(),S(),h(),m(),g(),{action:E}=__STORYBOOK_MODULE_ACTIONS__,D=`forge-mini-drawer`,O=E(`forge-drawer-after-open`),k=E(`forge-drawer-after-close`),f.define([a,c,o,s]),A={title:`Components/Drawer/Mini Drawer`,render:e=>{let t=b();function i(){let e=t.value;e.open=!e.open}return n`
      <forge-scaffold style="--forge-scaffold-height: 300px;">
        <forge-app-bar slot="header" title-text="Drawer Demo">
          <forge-app-bar-menu-button slot="start" @click=${i}></forge-app-bar-menu-button>
        </forge-app-bar>
        <forge-mini-drawer
          ${y(t)}
          slot=${`body-${e.direction}`}
          .open=${e.open}
          .direction=${e.direction}
          ?hover=${e.hover}
          @forge-drawer-after-open=${O}
          @forge-drawer-after-close=${k}>
          <aside>
            <forge-list navlist>
              <forge-list-item selected id="tooltip-host-1">
                ${e.hover?r:n`<forge-tooltip anchor="tooltip-host-1">Inbox</forge-tooltip>`}
                <forge-icon slot="start" name="inbox"></forge-icon>
                <a href="javascript: void(0)">Inbox</a>
              </forge-list-item>
              <forge-list-item id="tooltip-host-2">
                ${e.hover?r:n`<forge-tooltip anchor="tooltip-host-2">Sent</forge-tooltip>`}
                <forge-icon slot="start" name="send"></forge-icon>
                <a href="javascript: void(0)">Sent</a>
              </forge-list-item>
              <forge-list-item id="tooltip-host-3">
                ${e.hover?r:n`<forge-tooltip anchor="tooltip-host-3">Drafts</forge-tooltip>`}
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
    `},component:D,argTypes:{...d({tagName:D,controls:{direction:{control:`select`,options:[`left`,`right`]}}})},args:{open:!0,hover:!1,direction:`left`}},j={},M={args:{hover:!0}},j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{}`,...j.parameters?.docs?.source}}},M.parameters={...M.parameters,docs:{...M.parameters?.docs,source:{originalSource:`{
  args: {
    hover: true
  }
}`,...M.parameters?.docs?.source}}},N=[`Demo`,`Hover`]})))()}export{P as i,M as n,T as r,j as t};