import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./runtime-N9L0juVZ.js";import{a as r,t as i}from"./lit-html-SpIZ5SkX.js";import{O as a}from"./iframe-DNXcsiiH.js";import{n as o,t as s}from"./decorators-DGjU_ro_.js";import{i as c,l,m as u,s as d}from"./utils-Cw-eyNoR.js";import{t as f}from"./class-map-DEew1OiS.js";import{t as p}from"./class-map-8zp5OV2u.js";import{t as m}from"./overlay-B-rWFc8r.js";import{t as h}from"./button-n2wE1DNS.js";import{r as g,t as _}from"./style-map-C_WKUe4Y.js";import{i as v,n as y,t as b}from"./ref-CR7N26z6.js";var x;function S(){return(S=e((()=>{x=`.clipping-container{border:1px solid var(--forge-theme-outline);height:500px;overflow:auto}.clipping-container.force-containment{border:2px dashed var(--forge-theme-error);transform:translate(0,0)}.clipping-container.use-small-container{height:150px}.overlay-content{border:1px dashed var(--forge-theme-primary);background-color:var(--forge-theme-surface);width:300px;padding:8px}.scroll-container{justify-content:center;align-items:center;width:250%;height:250%;display:flex}`})))()}var C,w,T,E,D,O;function k(){return(k=e((()=>{n(),a(),_(),b(),p(),u(),s(),h(),m(),S(),t(),{action:C}=__STORYBOOK_MODULE_ACTIONS__,w=`forge-overlay`,T=C(`forge-overlay-light-dismiss`),E={title:`Components/Overlay`,render:e=>{let t=l(e),n=t?g(t):i,a=y(),o=y(),s={"clipping-container":!0,"force-containment":e.forceContainment,"use-small-container":e.useSmallContainer};window.requestAnimationFrame(()=>{a.value?.scrollIntoView({block:`center`,inline:`center`})});function c(){o.value&&(o.value.open=!o.value.open)}return r`
      <div class=${f(s)} id="clipping-container">
        <div class="scroll-container">
          <forge-button ${v(a)} @click=${c} id="overlay-trigger" variant="raised">Toggle Overlay</forge-button>
          <forge-overlay
            ${v(o)}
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
            style=${n}
            @forge-overlay-light-dismiss=${T}>
            <div class="overlay-content">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam in dui auctor, ultricies nunc nec, ultricies nunc. Nullam in dui auctor, ultricies
              nunc nec, ultricies nunc.
            </div>
          </forge-overlay>
        </div>
      </div>
    `},component:w,argTypes:{...d({tagName:w,exclude:[`arrowElement`,`arrowElementOffset`,`anchorElement`,`noAnchor`,`anchor`,`boundary`,`boundaryElement`,`positionStrategy`,`inline`],controls:{placement:{control:`select`,options:c},offset:{control:`object`},hide:{control:`select`,options:[`anchor-hidden`,`never`]},flip:{control:`select`,options:[`auto`,`main`,`cross`,`never`]},fallbackPlacements:{control:`multi-select`,options:c}}}),useSmallContainer:{control:`boolean`},forceContainment:{control:`boolean`}},args:{useSmallContainer:!1,forceContainment:!1,open:!1,placement:`bottom`,offset:{mainAxis:0,crossAxis:0,alignmentAxis:0},shift:!1,hide:`anchor-hidden`,persistent:!1,flip:`auto`}},D={decorators:[o(x)]},O=[`Demo`],D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`{
  decorators: [storyStyles(styles)]
}`,...D.parameters?.docs?.source}}}})))()}k();export{D as Demo,O as __namedExportsOrder,E as default};