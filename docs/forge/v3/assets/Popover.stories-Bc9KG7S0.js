import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{g as r}from"./iframe-Cnmt8W6g.js";import{i,l as a,m as o,s}from"./utils-2iWbaMDm.js";import{t as c}from"./popover-Cety_j2x.js";import{t as l}from"./button-Bbfv_69r.js";import{r as u,t as d}from"./style-map-C_WKUe4Y.js";import{t as f}from"./toolbar-DacBQ3Qt.js";import{t as p}from"./scaffold-NUY7AQ8t.js";import{i as m,n as h,t as g}from"./ref-Dgtsfh3P.js";var _,v,y,b,x,S,C;function w(){return(w=e((()=>{r(),o(),d(),g(),l(),c(),p(),f(),{action:_}=__STORYBOOK_MODULE_ACTIONS__,v=`forge-popover`,y=_(`forge-popover-toggle`),b=_(`forge-popover-beforetoggle`),x={title:`Components/Popover`,render:e=>{let r=a(e),i=r?u(r):n,o=h();function s(){o.value&&(o.value.open=!1)}return t`
      <forge-button id="popover-trigger" variant="raised">Show Popover</forge-button>
      <forge-popover
        ${m(o)}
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
            <forge-button slot="end" variant="filled" @click=${s}>Close</forge-button>
          </forge-toolbar>
        </forge-scaffold>
      </forge-popover>
    `},component:v,parameters:{layout:`centered`},argTypes:{...s({tagName:v,exclude:[`overlay`,`anchorElement`,`anchor`,`noAnchor`,`boundary`,`boundaryElement`],controls:{animationType:{control:`select`,options:[`none`,`zoom`,`fade`,`slide`]},triggerType:{control:`multi-select`,options:[`click`,`hover`,`focus`,`longpress`,`doubleclick`,`contextmenu`,`manual`]},preset:{control:`select`,options:[`popover`,`dropdown`,`list`]},positionStrategy:{control:`select`,options:[`absolute`,`fixed`]},placement:{control:`select`,options:i},offset:{control:`object`},hide:{control:`select`,options:[`anchor-hidden`,`never`]},flip:{control:`select`,options:[`auto`,`main`,`cross`,`never`]},fallbackPlacements:{control:`multi-select`,options:i}}})},args:{open:!1,animationType:`zoom`,triggerType:[`click`],arrow:!1,longpressDelay:500,persistentHover:!1,hoverDelay:0,hoverDismissDelay:500,preset:`popover`,inline:!1,placement:`bottom`,positionStrategy:`fixed`,offset:{mainAxis:0,crossAxis:0,alignmentAxis:0},shift:!1,hide:`anchor-hidden`,persistent:!1,flip:`auto`}},S={},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{}`,...S.parameters?.docs?.source}}},C=[`Demo`]})))()}w();export{S as Demo,C as __namedExportsOrder,x as default};