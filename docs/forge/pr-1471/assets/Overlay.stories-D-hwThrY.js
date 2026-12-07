import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{g as r}from"./iframe-CHAYp_SU.js";import{n as i,t as a}from"./decorators-Z8l6PA2o.js";import{i as o,l as s,m as c,s as l}from"./utils-EvrN8oEH.js";import{t as u}from"./class-map-DEew1OiS.js";import{t as d}from"./class-map-8zp5OV2u.js";import{t as f}from"./overlay-DLRm83jc.js";import{t as p}from"./button-DDgYwQD4.js";import{r as m,t as h}from"./style-map-C_WKUe4Y.js";import{i as g,n as _,t as v}from"./ref-CyplTOnU.js";var y;function b(){return(b=e((()=>{y=`.clipping-container{border:1px solid var(--forge-theme-outline);height:500px;overflow:auto}.clipping-container.force-containment{border:2px dashed var(--forge-theme-error);transform:translate(0,0)}.clipping-container.use-small-container{height:150px}.overlay-content{border:1px dashed var(--forge-theme-primary);background-color:var(--forge-theme-surface);width:300px;padding:8px}.scroll-container{justify-content:center;align-items:center;width:250%;height:250%;display:flex}`})))()}var x,S,C,w,T,E;function D(){return(D=e((()=>{r(),h(),v(),d(),c(),a(),p(),f(),b(),{action:x}=__STORYBOOK_MODULE_ACTIONS__,S=`forge-overlay`,C=x(`forge-overlay-light-dismiss`),w={title:`Components/Overlay`,render:e=>{let r=s(e),i=r?m(r):n,a=_(),o=_(),c={"clipping-container":!0,"force-containment":e.forceContainment,"use-small-container":e.useSmallContainer};window.requestAnimationFrame(()=>{a.value?.scrollIntoView({block:`center`,inline:`center`})});function l(){o.value&&(o.value.open=!o.value.open)}return t`
      <div class=${u(c)} id="clipping-container">
        <div class="scroll-container">
          <forge-button ${g(a)} @click=${l} id="overlay-trigger" variant="raised">Toggle Overlay</forge-button>
          <forge-overlay
            ${g(o)}
            anchor="overlay-trigger"
            .open=${e.open}
            .animationType=${e.animationType}
            .triggerType=${e.triggerType}
            .arrow=${e.arrow}
            .inline=${e.inline}
            .placement=${e.placement}
            .positionStrategy=${e.positionStrategy}
            .offset=${e.offset}
            .shift=${e.shift}
            .hide=${e.hide}
            .persistent=${e.persistent}
            .flip=${e.flip}
            style=${i}
            @forge-overlay-light-dismiss=${C}>
            <div class="overlay-content">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam in dui auctor, ultricies nunc nec, ultricies nunc. Nullam in dui auctor, ultricies
              nunc nec, ultricies nunc.
            </div>
          </forge-overlay>
        </div>
      </div>
    `},component:S,argTypes:{...l({tagName:S,exclude:[`arrowElement`,`arrowElementOffset`,`anchorElement`,`noAnchor`,`anchor`,`boundary`,`boundaryElement`,`positionStrategy`,`inline`],controls:{placement:{control:`select`,options:o},offset:{control:`object`},hide:{control:`select`,options:[`anchor-hidden`,`never`]},flip:{control:`select`,options:[`auto`,`main`,`cross`,`never`]},fallbackPlacements:{control:`multi-select`,options:o}}}),useSmallContainer:{control:`boolean`},forceContainment:{control:`boolean`}},args:{useSmallContainer:!1,forceContainment:!1,open:!1,placement:`bottom`,offset:{mainAxis:0,crossAxis:0,alignmentAxis:0},shift:!1,hide:`anchor-hidden`,persistent:!1,flip:`auto`}},T={decorators:[i(y)]},T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  decorators: [storyStyles(styles)]
}`,...T.parameters?.docs?.source}}},E=[`Demo`]})))()}D();export{T as Demo,E as __namedExportsOrder,w as default};