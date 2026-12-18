import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./runtime-N9L0juVZ.js";import{a as r,t as i}from"./lit-html-SpIZ5SkX.js";import{O as a}from"./iframe-CiBSjKxm.js";import{l as o,m as s,s as c}from"./utils-CJ50QJTC.js";import{t as l}from"./expansion-panel-_AWeXCOI.js";import{r as u,t as d}from"./style-map-C_WKUe4Y.js";import{i as f,n as p,t as m}from"./ref-DU6LkB51.js";var h,g,_,v,y,b,x;function S(){return(S=e((()=>{n(),a(),s(),d(),m(),l(),t(),{action:h}=__STORYBOOK_MODULE_ACTIONS__,g=`forge-expansion-panel`,_=h(`forge-expansion-panel-toggle`),v=h(`forge-expansion-panel-animation-complete`),y={title:`Components/Expansion Panel`,component:g,render:e=>{let t=o(e),n=t?u(t):i,a=p();function s(e){_(),a.value?.setAttribute(`aria-expanded`,e.detail.toString())}return r`
      <forge-expansion-panel
        .open=${e.open}
        .animationType=${e.animationType}
        .orientation=${e.orientation}
        style=${n}
        @forge-expansion-panel-toggle=${s}
        @forge-expansion-panel-animation-complete=${v}>
        <button ${f(a)} slot="header" type="button" aria-expanded=${e.open} aria-controls="content">Toggle</button>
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
    `},argTypes:{...c({tagName:g,controls:{orientation:{control:`select`,options:[`horizontal`,`vertical`]},animationType:{control:`select`,options:[`default`,`none`]}}})},args:{open:!1,orientation:`vertical`,animationType:`default`}},b={},x=[`Demo`],b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{}`,...b.parameters?.docs?.source}}}})))()}S();export{b as Demo,x as __namedExportsOrder,y as default};