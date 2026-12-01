import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t,t as n}from"./lit-html-SpIZ5SkX.js";import{g as r}from"./iframe-CcfR2DR3.js";import{l as i,m as a,s as o}from"./utils-DwxxaRaA.js";import{t as s}from"./expansion-panel-BrR1Men7.js";import{r as c,t as l}from"./style-map-C_WKUe4Y.js";import{i as u,n as d,t as f}from"./ref-DNyvapZO.js";var p,m,h,g,_,v,y;function b(){return(b=e((()=>{r(),a(),l(),f(),s(),{action:p}=__STORYBOOK_MODULE_ACTIONS__,m=`forge-expansion-panel`,h=p(`forge-expansion-panel-toggle`),g=p(`forge-expansion-panel-animation-complete`),_={title:`Components/Expansion Panel`,component:m,render:e=>{let r=i(e),a=r?c(r):n,o=d();function s(e){h(),o.value?.setAttribute(`aria-expanded`,e.detail.toString())}return t`
      <forge-expansion-panel
        .open=${e.open}
        .animationType=${e.animationType}
        .orientation=${e.orientation}
        style=${a}
        @forge-expansion-panel-toggle=${s}
        @forge-expansion-panel-animation-complete=${g}>
        <button ${u(o)} slot="header" type="button" aria-expanded=${e.open} aria-controls="content">Toggle</button>
        <div id="content" role="group">
          <p>
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Veritatis minus ut illum corporis incidunt quod temporibus consequatur rem! Libero rem
            nulla quod corporis similique consequuntur facere laborum veniam error eius.
          </p>
          <p>
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Veritatis minus ut illum corporis incidunt quod temporibus consequatur rem! Libero rem
            nulla quod corporis similique consequuntur facere laborum veniam error eius.
          </p>
          <p>
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Veritatis minus ut illum corporis incidunt quod temporibus consequatur rem! Libero rem
            nulla quod corporis similique consequuntur facere laborum veniam error eius.
          </p>
        </div>
      </forge-expansion-panel>
    `},argTypes:{...o({tagName:m,controls:{orientation:{control:`select`,options:[`horizontal`,`vertical`]},animationType:{control:`select`,options:[`default`,`none`]}}})},args:{open:!1,orientation:`vertical`,animationType:`default`}},v={},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{}`,...v.parameters?.docs?.source}}},y=[`Demo`]})))()}b();export{v as Demo,y as __namedExportsOrder,_ as default};