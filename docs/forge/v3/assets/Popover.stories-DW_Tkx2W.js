import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./runtime-N9L0juVZ.js";import{a as r,t as i}from"./lit-html-SpIZ5SkX.js";import{E as a}from"./iframe-DnyHkEGH.js";import{i as o,l as s,m as c,s as l}from"./utils-aiBF1OFr.js";import{t as u}from"./popover-BYgxpA8O.js";import{t as d}from"./button-Ce0foshy.js";import{r as f,t as p}from"./style-map-C_WKUe4Y.js";import{t as m}from"./toolbar-CklEits1.js";import{t as h}from"./scaffold-NUY7AQ8t.js";import{i as g,n as _,t as v}from"./ref-DxQt9h_e.js";var y,b,x,S,C,w,T;function E(){return(E=e((()=>{n(),a(),c(),p(),v(),d(),u(),h(),m(),t(),{action:y}=__STORYBOOK_MODULE_ACTIONS__,b=`forge-popover`,x=y(`forge-popover-toggle`),S=y(`forge-popover-beforetoggle`),C={title:`Components/Popover`,render:e=>{let t=s(e),n=t?f(t):i,a=_();function o(){a.value&&(a.value.open=!1)}return r`
      <forge-button id="popover-trigger" variant="raised">Show Popover</forge-button>
      <forge-popover
        ${g(a)}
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
        style=${n}
        @forge-popover-toggle=${x}
        @forge-popover-beforetoggle=${S}>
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
    `},component:b,parameters:{layout:`centered`},argTypes:{...l({tagName:b,exclude:[`overlay`,`anchorElement`,`anchor`,`noAnchor`,`boundary`,`boundaryElement`],controls:{animationType:{control:`select`,options:[`none`,`zoom`,`fade`,`slide`]},triggerType:{control:`multi-select`,options:[`click`,`hover`,`focus`,`longpress`,`doubleclick`,`contextmenu`,`manual`]},preset:{control:`select`,options:[`popover`,`dropdown`,`list`]},positionStrategy:{control:`select`,options:[`absolute`,`fixed`]},placement:{control:`select`,options:o},offset:{control:`object`},hide:{control:`select`,options:[`anchor-hidden`,`never`]},flip:{control:`select`,options:[`auto`,`main`,`cross`,`never`]},fallbackPlacements:{control:`multi-select`,options:o}}})},args:{open:!1,animationType:`zoom`,triggerType:[`click`],arrow:!1,longpressDelay:500,persistentHover:!1,hoverDelay:0,hoverDismissDelay:500,preset:`popover`,inline:!1,placement:`bottom`,positionStrategy:`fixed`,offset:{mainAxis:0,crossAxis:0,alignmentAxis:0},shift:!1,hide:`anchor-hidden`,persistent:!1,flip:`auto`}},w={},T=[`Demo`],w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{}`,...w.parameters?.docs?.source}}}})))()}E();export{w as Demo,T as __namedExportsOrder,C as default};