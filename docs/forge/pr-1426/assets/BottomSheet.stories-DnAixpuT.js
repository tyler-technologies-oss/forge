import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{v as r}from"./iframe-C72ZtMbV.js";import{n as i}from"./button-ZdCFzVGS.js";import{n as a,t as o}from"./decorators-BTVm-GSf.js";import{l as s,m as c,s as l}from"./utils-RzEXKAUH.js";import{r as u,t as d}from"./style-map-C_WKUe4Y.js";import{t as f}from"./toolbar-Bvf1wP7S.js";import{i as p,n as m,t as h}from"./ref-D7J-Q547.js";import{t as g}from"./bottom-sheet-B5OrBZrU.js";var _,v,y,b;function x(){return(x=e((()=>{r(),c(),o(),d(),h(),g(),i(),f(),_=`forge-bottom-sheet`,v={title:`Components/Bottom Sheet`,render:e=>{let r=s(e),i=r?u(r):n,a=m();function o(){a.value&&(a.value.open=!a.value.open)}function c(){a.value&&(a.value.open=!1)}return t`
      <forge-button variant="raised" @click=${o}>Show Bottom Sheet</forge-button>
      <forge-bottom-sheet
        ${p(a)}
        aria-labelledby="title"
        aria-describedby="message"
        .open=${e.open}
        .mode=${e.mode}
        .persistent=${e.persistent}
        .fullscreen=${e.fullscreen}
        aria-labelledby="title"
        aria-describedby="message"
        style=${i}>
        <div class="content">
          <h2 id="title">Bottom Sheet Title</h2>
          <p id="message">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse nec urna et felis.</p>
        </div>
        <forge-toolbar>
          <forge-button slot="end" @click=${c}>Close</forge-button>
        </forge-toolbar>
      </forge-bottom-sheet>
    `},component:_,decorators:[a(`
    .content {
      padding: var(--forge-spacing-medium);
    }
  `)],argTypes:{...l({tagName:_,controls:{mode:{control:`select`,options:[`modal`,`inline-modal`,`nonmodal`]}}})},args:{open:!1,mode:`modal`,persistent:!1,fullscreen:!1}},y={},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{}`,...y.parameters?.docs?.source}}},b=[`Demo`]})))()}x();export{y as Demo,b as __namedExportsOrder,v as default};