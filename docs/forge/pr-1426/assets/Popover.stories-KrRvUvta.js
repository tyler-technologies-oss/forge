import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{v as r}from"./iframe-BntbI3mZ.js";import{n as i}from"./button-DiAvQ5ba.js";import{t as a}from"./popover-5C8in2JF.js";import{i as o,l as s,m as c,s as l}from"./utils-s65WPOkA.js";import{r as u,t as d}from"./style-map-C_WKUe4Y.js";import{t as f}from"./toolbar-PurmNMy4.js";import{t as p}from"./scaffold-CG4zmYr2.js";import{i as m,n as h,t as g}from"./ref-cl0nH7QB.js";var _,v,y,b,x,S,C;function w(){return(w=e((()=>{r(),c(),d(),g(),i(),a(),p(),f(),{action:_}=__STORYBOOK_MODULE_ACTIONS__,v=`forge-popover`,y=_(`forge-popover-toggle`),b=_(`forge-popover-beforetoggle`),x={title:`Components/Popover`,render:e=>{let r=s(e),i=r?u(r):n,a=h();function o(){a.value&&(a.value.open=!1)}return t`
      <forge-button id="popover-trigger" variant="raised">Show Popover</forge-button>
      <forge-popover
        ${m(a)}
        anchor="popover-trigger"
        .open=${e.open}
        .animationType=${e.animationType}
        .triggerType=${e.triggerType}
        .arrow=${e.arrow}
        .longpressDelay=${e.longpressDelay}
        .persistentHover=${e.persistentHover}
        .hoverDelay=${e.hoverDelay}
        .hoverDismissDelay=${e.hoverDismissDelay}
        .preset=${e.preset}
        .inline=${e.inline}
        .placement=${e.placement}
        .positionStrategy=${e.positionStrategy}
        .offset=${e.offset}
        .shift=${e.shift}
        .hide=${e.hide}
        .persistent=${e.persistent}
        .flip=${e.flip}
        style=${i}
        @forge-popover-toggle=${y}
        @forge-popover-beforetoggle=${b}>
        <forge-scaffold>
          <forge-toolbar no-border slot="header">
            <h2 class="forge-typography--heading4" slot="start">Popover Title</h2>
          </forge-toolbar>
          <div slot="body" style="width: 300px; padding: var(--forge-spacing-medium);">Popover content</div>
          <forge-toolbar no-border slot="footer">
            <forge-button slot="end" variant="filled" @click=${o}>Close</forge-button>
          </forge-toolbar>
        </forge-scaffold>
      </forge-popover>
    `},component:v,parameters:{layout:`centered`},argTypes:{...l({tagName:v,exclude:[`overlay`,`anchorElement`,`anchor`,`noAnchor`,`boundary`,`boundaryElement`],controls:{animationType:{control:`select`,options:[`none`,`zoom`,`fade`,`slide`]},triggerType:{control:`multi-select`,options:[`click`,`hover`,`focus`,`longpress`,`doubleclick`,`contextmenu`,`manual`]},preset:{control:`select`,options:[`popover`,`dropdown`,`list`]},positionStrategy:{control:`select`,options:[`absolute`,`fixed`]},placement:{control:`select`,options:o},offset:{control:`object`},hide:{control:`select`,options:[`anchor-hidden`,`never`]},flip:{control:`select`,options:[`auto`,`main`,`cross`,`never`]},fallbackPlacements:{control:`multi-select`,options:o}}})},args:{open:!1,animationType:`zoom`,triggerType:[`click`],arrow:!1,longpressDelay:500,persistentHover:!1,hoverDelay:0,hoverDismissDelay:500,preset:`popover`,inline:!1,placement:`bottom`,positionStrategy:`fixed`,offset:{mainAxis:0,crossAxis:0,alignmentAxis:0},shift:!1,hide:`anchor-hidden`,persistent:!1,flip:`auto`}},S={},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{}`,...S.parameters?.docs?.source}}},C=[`Demo`]})))()}w();export{S as Demo,C as __namedExportsOrder,x as default};