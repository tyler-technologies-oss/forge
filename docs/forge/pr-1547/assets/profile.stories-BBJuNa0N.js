import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{n as t,t as n}from"./runtime-N9L0juVZ.js";import{a as r}from"./lit-html-SpIZ5SkX.js";import{O as i}from"./iframe-BxBwuizV.js";import{m as a,s as o}from"./utils-BUSYl7mI.js";import{t as s}from"./app-bar-wWsVFPpb.js";var c,l,u,d,f,p,m;function h(){return(h=e((()=>{n(),i(),a(),s(),t(),{action:c}=__STORYBOOK_MODULE_ACTIONS__,l=`forge-app-bar-profile-button`,u=c(`forge-profile-card-profile`),d=c(`forge-profile-card-sign-out`),f={title:`Components/App Bar/Profile`,render:({profileButton:e,profileButtonText:t,signOutButton:n,signOutButtonText:i,open:a,fullName:o,email:s,avatarLetterCount:c=2})=>r`
    <forge-app-bar title-text="Profile">
      <forge-app-bar-profile-button
        slot="end"
        @forge-profile-card-profile=${u}
        @forge-profile-card-sign-out=${d}
        .avatarLetterCount=${c}
        .profileButton=${e}
        .profileButtonText=${t}
        .signOutButton=${n}
        .signOutButtonText=${i}
        .fullName=${o}
        .email=${s}
        .open=${a}>
      </forge-app-bar-profile-button>
    </forge-app-bar>
  `,component:l,argTypes:{...o({tagName:l,exclude:[`avatarIcon`,`avatarImageUrl`,`avatarText`,`popupElement`,`profileCardBuilder`]})},args:{email:`first.last@tylertech.com`,fullName:`First Last`,open:!1,profileButton:!1,signOutButton:!0}},p={},m=[`Demo`],p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{}`,...p.parameters?.docs?.source}}}})))()}h();export{p as Demo,m as __namedExportsOrder,f as default};