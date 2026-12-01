import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t}from"./lit-html-SpIZ5SkX.js";import{g as n}from"./iframe-CcfR2DR3.js";import{m as r,s as i}from"./utils-DwxxaRaA.js";import{t as a}from"./app-bar-CVslhJty.js";var o,s,c,l,u,d,f;function p(){return(p=e((()=>{n(),r(),a(),{action:o}=__STORYBOOK_MODULE_ACTIONS__,s=`forge-app-bar-profile-button`,c=o(`forge-profile-card-profile`),l=o(`forge-profile-card-sign-out`),u={title:`Components/App Bar/Profile`,render:({profileButton:e,profileButtonText:n,signOutButton:r,signOutButtonText:i,open:a,fullName:o,email:s,avatarLetterCount:u=2})=>t`
    <forge-app-bar title-text="Profile">
      <forge-app-bar-profile-button
        slot="end"
        @forge-profile-card-profile=${c}
        @forge-profile-card-sign-out=${l}
        .avatarLetterCount=${u}
        .profileButton=${e}
        .profileButtonText=${n}
        .signOutButton=${r}
        .signOutButtonText=${i}
        .fullName=${o}
        .email=${s}
        .open=${a}>
      </forge-app-bar-profile-button>
    </forge-app-bar>
  `,component:s,argTypes:{...i({tagName:s,exclude:[`avatarIcon`,`avatarImageUrl`,`avatarText`,`popupElement`,`profileCardBuilder`]})},args:{email:`first.last@tylertech.com`,fullName:`First Last`,open:!1,profileButton:!1,signOutButton:!0}},d={},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{}`,...d.parameters?.docs?.source}}},f=[`Demo`]})))()}p();export{d as Demo,f as __namedExportsOrder,u as default};