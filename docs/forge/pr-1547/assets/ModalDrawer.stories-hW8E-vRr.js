import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./runtime-N9L0juVZ.js";import{a as r,t as i}from"./lit-html-SpIZ5SkX.js";import{O as a}from"./iframe-CEaSvdsW.js";import{m as o,s}from"./utils-BEgywGaa.js";import{at as c,p as l,t as u,u as d,v as ee}from"./dist-BowM7DYC.js";import{i as te}from"./icon-BJzgrh1p.js";import{N as ne,R as f,ft as p,t as m,zt as re}from"./tyler-icons-DG82bFJD.js";import{n as ie,p as h}from"./constants-BmKBQmDZ.js";import{t as g}from"./decorate-2OK4V6AF.js";import{t as _}from"./icon-BHizeizR.js";import{t as v}from"./menu-button-CnzD_sQ1.js";import{t as y}from"./app-bar-C-sfCaQ_.js";import{t as b}from"./list-DTwoE84S.js";import{t as x}from"./toolbar-CXpxmDUO.js";import{t as S}from"./card-CwhEvsce.js";import{i as C,n as w,t as T}from"./backdrop-CvedOqJV.js";import{i as ae,n as oe,o as se,t as E}from"./base-CsVEvWca.js";import{t as ce}from"./scaffold-BCgJT-My.js";import{i as le,n as D,t as O}from"./ref-B2GZRFuL.js";var k;function A(){return(A=e((()=>{u(),T(),E(),k=class extends se{constructor(e){super(e),this._component=e,this._backdropElement=ee(this._component,C.elementName)}setBackdropCloseListener(e){this._backdropElement.addEventListener(`click`,e)}setBackdropVisibility(e,{immediate:t}){return this._backdropElement.toggleAttribute(`hidden`,!e),!this._backdropElement.fadeIn||!this._backdropElement.fadeOut?(t&&this._backdropElement.toggleAttribute(C.attributes.VISIBLE,e),Promise.resolve()):t?Promise.resolve(e?this._backdropElement.show():this._backdropElement.hide()):e?this._backdropElement.fadeIn():this._backdropElement.fadeOut()}toggleBackdropClass(e,t){c(this._backdropElement,e,t)}}})))()}var j,M,N,P;function F(){return(F=e((()=>{h(),j=`${ie}modal-drawer`,M={DISPLAY_NONE:`display-none`,SCRIM_CLOSED:`closed`},N={CLOSE:`${j}-close`},P={elementName:j,classes:M,events:N}})))()}var I;function L(){return(L=e((()=>{E(),F(),I=class extends ae{constructor(e){super(e),this._adapter=e,this._open=!1,this._backdropClickListener=this._onBackdropClick.bind(this)}initialize(){super.initialize(),this._adapter.setBackdropCloseListener(this._backdropClickListener),this._setBackdrop(this._open,{immediate:!0})}async _triggerDrawerOpen(){super._triggerDrawerOpen(),this._setBackdrop(!0)}async _triggerDrawerClose(){super._triggerDrawerClose(),this._setBackdrop(!1)}_onBackdropClick(e){this._adapter.emitHostEvent(P.events.CLOSE,void 0,!0,!0)&&(this.open=!1)}async _setBackdrop(e,{immediate:t=!1}={}){e?(this._adapter.toggleBackdropClass(!1,P.classes.SCRIM_CLOSED),this._adapter.setBackdropVisibility(!0,{immediate:t})):this._adapter.isConnected&&(await this._adapter.setBackdropVisibility(!1,{immediate:t}),this._open||this._adapter.toggleBackdropClass(!0,P.classes.SCRIM_CLOSED))}}})))()}var R;function z(){return(z=e((()=>{R=`<template>
  <forge-backdrop class="scrim" hidden exportparts="root:backdrop"></forge-backdrop>
  <div class="forge-drawer modal" part="root">
    <slot name="header"></slot>
    <div class="content" part="content">
      <slot></slot>
    </div>
    <slot name="footer"></slot>
  </div>
</template>
`})))()}var B;function V(){return(V=e((()=>{B=`:host{--forge-divider-margin:4px 0}.forge-drawer{--_drawer-background:var(--forge-drawer-background,var(--forge-theme-surface,#fff));--_drawer-border-color:var(--forge-drawer-border-color,var(--forge-theme-outline,#e0e0e0));--_drawer-width:var(--forge-drawer-width,256px);--_drawer-border-width:var(--forge-drawer-border-width,var(--forge-border-thin,1px));--_drawer-transition-duration:var(--forge-drawer-transition-duration,var(--forge-animation-duration-long2,.5s));--_drawer-transition-easing:var(--forge-drawer-transition-easing,var(--forge-animation-easing-drawer,cubic-bezier(.32, .72, 0, 1)));--_drawer-transition-duration-close:var(--forge-drawer-transition-duration-close,var(--forge-animation-duration-medium4,.4s));width:var(--_drawer-width);box-sizing:border-box;background-color:var(--_drawer-background);border-color:var(--_drawer-border-color);height:100%;transition-property:transform;transition-duration:var(--_drawer-transition-duration);transition-timing-function:var(--_drawer-transition-easing);grid-template-rows:auto 1fr auto;grid-template-columns:1fr;display:grid;overflow:hidden}.forge-drawer ::slotted([slot=header]){grid-row:1}.forge-drawer ::slotted([slot=footer]){grid-row:3}.forge-drawer .content::-webkit-scrollbar{height:var(--forge-scrollbar-height,16px);width:var(--forge-scrollbar-width,16px)}.forge-drawer .content::-webkit-scrollbar-track{background-color:var(--forge-scrollbar-track-container,var(--forge-theme-surface-container-low,#ebebeb))}.forge-drawer .content::-webkit-scrollbar-track:hover{background-color:var(--forge-scrollbar-track-container-hover,var(--forge-theme-surface-container-low,#ebebeb))}.forge-drawer .content::-webkit-scrollbar-corner{background-color:var(--forge-scrollbar-track-container,var(--forge-theme-surface-container-low,#ebebeb))}.forge-drawer .content::-webkit-scrollbar-thumb{height:var(--forge-scrollbar-thumb-min-height,32px);width:var(--forge-scrollbar-thumb-min-width,32px);border-radius:var(--forge-scrollbar-border-radius,calc(var(--forge-shape-full,9999px) * var(--forge-shape-factor,1)));border-width:var(--forge-scrollbar-border-width,3px);background-color:var(--forge-scrollbar-thumb-container,var(--forge-theme-surface-container-medium,#c2c2c2));background-clip:content-box;border-style:solid;border-color:#0000}.forge-drawer .content::-webkit-scrollbar-thumb:hover{background-color:var(--forge-scrollbar-thumb-container-hover,var(--forge-theme-surface-container-high,#9e9e9e))}.forge-drawer .content{-webkit-overflow-scrolling:"touch";flex-direction:column;grid-row:2;display:flex;overflow-x:auto}.forge-drawer.left{border-right-width:var(--_drawer-border-width);border-right-style:solid}.forge-drawer.right{border-left-width:var(--_drawer-border-width);border-left-style:solid}.forge-drawer.right.closing{z-index:var(--forge-z-index-surface,1);transition-duration:var(--_drawer-transition-duration-close);position:absolute;top:0;left:auto;right:0;transform:translate(100%)}.forge-drawer.right.closed{border:none;width:0;left:auto;right:0;transform:translate(100%)}.forge-drawer.closing{z-index:var(--forge-z-index-surface,1);transition-duration:var(--_drawer-transition-duration-close);position:absolute;top:0;left:0;right:0;transform:translate(-100%)}.forge-drawer.closed{border:none;width:0;left:0;transform:translate(-100%)}.forge-drawer.no-transition{transition:none!important}@media (prefers-reduced-motion:reduce){:host .forge-drawer{transition-property:opacity}:host .forge-drawer:is(.closing,.closed){opacity:0;transform:none}}.forge-drawer.modal{z-index:var(--forge-z-index-dialog,8);box-shadow:var(--forge-modal-drawer-elevation,0 0 0 var(--forge-border-thin,1px) color-mix(in srgb, var(--forge-theme-outline-low,#9e9e9e) 20%, transparent), 0px 11px 15px -7px #0003, 0px 24px 38px 3px #00000024, 0px 9px 46px 8px #0000001f);max-width:80%;position:absolute;top:0}.forge-drawer.modal.closing,.forge-drawer.modal.closed{box-shadow:none}.forge-drawer.modal.closing.right{transform:translate(100%)}.forge-drawer.right{right:0}.forge-drawer.display-none{display:none!important}.scrim{z-index:var(--forge-z-index-dialog,8)}.scrim.closed{display:none}@media (prefers-reduced-motion:reduce){:host .forge-drawer.modal{transition-property:opacity}:host .forge-drawer.modal:is(.closing,.closed){opacity:0;transform:none}}`})))()}var H;function U(){return(U=e((()=>{u(),T(),E(),A(),F(),L(),z(),V(),H=class extends oe{constructor(){super(),l(this,R,B),this._core=new I(new k(this))}},H=g([d({name:P.elementName,dependencies:[w]})],H)})))()}function W(){return(W=e((()=>{u(),U(),A(),F(),L()})))()}var G,K,q,J,Y,X,Z,Q;function $(){return($=e((()=>{n(),a(),o(),m(),_(),O(),W(),b(),x(),ce(),S(),y(),v(),t(),{action:G}=__STORYBOOK_MODULE_ACTIONS__,K=`forge-modal-drawer`,q=G(`forge-modal-drawer-close`),J=G(`forge-drawer-after-open`),Y=G(`forge-drawer-after-close`),te.define([p,re,ne,f]),X={title:`Components/Drawer/Modal Drawer`,render:e=>{let t=D();function n(){let e=t.value;e.open=!e.open}let a=e.showHeader?r`
          <forge-toolbar slot="header">
            <div>Header</div>
          </forge-toolbar>
        `:i,o=e.showFooter?r`
          <forge-toolbar inverted slot="footer">
            <div>Footer</div>
          </forge-toolbar>
        `:i;return r`
      <forge-scaffold style="--forge-scaffold-height: 300px;">
        <forge-app-bar slot="header" title-text="Modal Drawer Demo">
          <forge-app-bar-menu-button slot="start" @click=${n}></forge-app-bar-menu-button>
        </forge-app-bar>
        <forge-modal-drawer
          ${le(t)}
          slot=${e.direction}
          .open=${e.open}
          .direction=${e.direction}
          @forge-modal-drawer-close=${q}
          @forge-drawer-after-open=${J}
          @forge-drawer-after-close=${Y}>
          ${a}
          <aside>
            <forge-list navlist>
              <forge-list-item selected>
                <forge-icon slot="start" name="inbox"></forge-icon>
                <a href="javascript: void(0)">Inbox</a>
              </forge-list-item>
              <forge-list-item>
                <forge-icon slot="start" name="send"></forge-icon>
                <a href="javascript: void(0)">Outgoing</a>
              </forge-list-item>
              <forge-list-item indented>
                <a href="javascript: void(0)">Pending</a>
              </forge-list-item>
              <forge-list-item>
                <forge-icon slot="start" name="drafts"></forge-icon>
                <a href="javascript: void(0)">Drafts</a>
              </forge-list-item>
              <forge-list-item>
                <forge-icon slot="start" name="send"></forge-icon>
                <a href="javascript: void(0)">Sent</a>
              </forge-list-item>
            </forge-list>
          </aside>
          ${o}
        </forge-modal-drawer>

        <main slot="body">
          <forge-card>
            <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
          </forge-card>
        </main>
      </forge-scaffold>
    `},component:K,argTypes:{...s({tagName:K,controls:{direction:{control:`select`,options:[`left`,`right`]}}}),showHeader:{control:{type:`boolean`}},showFooter:{control:{type:`boolean`}}},args:{showHeader:!1,showFooter:!1,open:!0,direction:`left`}},Z={},Q=[`Demo`],Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{}`,...Z.parameters?.docs?.source}}}})))()}$();export{Z as Demo,Q as __namedExportsOrder,X as default};