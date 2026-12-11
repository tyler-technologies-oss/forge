import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t}from"./lit-html-SpIZ5SkX.js";import{v as n}from"./iframe-Cy5qYV_B.js";import{n as r,t as i}from"./decorators-DKz4olUS.js";import{m as a,s as o}from"./utils-C6TPR3zS.js";import{r as s,t as c}from"./if-defined-B1ve8lTA.js";import{t as l}from"./autocomplete-Cgw_EZl7.js";var u,d,f,p,m,h,g,_,v,y;function b(){return(b=e((()=>{n(),a(),i(),c(),l(),{action:u}=__STORYBOOK_MODULE_ACTIONS__,d=`forge-autocomplete`,f=u(`filter callback executed`),p=u(`forge-autocomplete-change`),m=u(`forge-autocomplete-select`),h=u(`forge-autocomplete-scrolled-bottom`),g=[{label:`Alabama`,value:`AL`},{label:`Alaska`,value:`AK`},{label:`Arizona`,value:`AZ`},{label:`Arkansas`,value:`AR`},{label:`California`,value:`CA`},{label:`Colorado`,value:`CO`},{label:`Connecticut`,value:`CT`},{label:`Delaware`,value:`DE`},{label:`Florida`,value:`FL`},{label:`Georgia`,value:`GA`},{label:`Hawaii`,value:`HI`},{label:`Idaho`,value:`ID`},{label:`Illinois`,value:`IL`},{label:`Indiana`,value:`IN`},{label:`Iowa`,value:`IA`},{label:`Kansas`,value:`KS`},{label:`Kentucky`,value:`KY`},{label:`Louisiana`,value:`LA`},{label:`Maine`,value:`ME`},{label:`Maryland`,value:`MD`},{label:`Massachusetts`,value:`MA`},{label:`Michigan`,value:`MI`},{label:`Minnesota`,value:`MN`},{label:`Mississippi`,value:`MS`},{label:`Missouri`,value:`MO`},{label:`Montana`,value:`MT`},{label:`Nebraska`,value:`NE`},{label:`Nevada`,value:`NV`},{label:`New Hampshire`,value:`H`},{label:`New Jersey`,value:`J`},{label:`New Mexico`,value:`NM`},{label:`New York`,value:`NY`},{label:`North Carolina`,value:`NC`},{label:`North Dakota`,value:`ND`},{label:`Ohio`,value:`OH`},{label:`Oklahoma`,value:`OK`},{label:`Oregon`,value:`OR`},{label:`Pennsylvania`,value:`PA`},{label:`Rhode Island`,value:`RI`},{label:`South Carolina`,value:`C`},{label:`South Dakota`,value:`SD`},{label:`Tennessee`,value:`TN`},{label:`Texas`,value:`TX`},{label:`Utah`,value:`UT`},{label:`Vermont`,value:`VT`},{label:`Virginia`,value:`VA`},{label:`Washington`,value:`WA`},{label:`West Virginia`,value:`WV`},{label:`Wisconsin`,value:`WI`},{label:`Wyoming`,value:`WY`}],_={title:`Components/Autocomplete`,decorators:[r(`
      forge-autocomplete {
        width: 256px;
      }
    `)],render:e=>t`
      <forge-autocomplete
        .debounce=${e.debounce}
        .filterOnFocus=${e.filterOnFocus}
        .filterFocusFirst=${e.filterFocusFirst}
        .mode=${e.mode}
        .multiple=${e.multiple}
        .observeScroll=${e.observeScroll}
        .observeScrollThreshold=${e.observeScrollThreshold}
        .optionLimit=${e.optionLimit}
        .filter=${(e,t)=>(f(e,t),g.filter(t=>t.label.toLowerCase().includes(e.toLowerCase())))}
        .allowUnmatched=${e.allowUnmatched}
        .popupClasses=${e.popupClasses}
        .syncPopupWidth=${e.syncPopupWidth}
        .constrainPopupWidth=${e.constrainPopupWidth}
        .wrapOptionText=${e.wrapOptionText}
        .selectFirstOptionOnBlur=${e.selectFirstOptionOnBlur}
        empty-message=${s(e.emptyMessage)}
        @forge-autocomplete-change=${p}
        @forge-autocomplete-select=${m}
        @forge-autocomplete-scrolled-bottom=${h}>
        <forge-text-field show-clear popover-icon>
          <input type="text" id="state" />
          <label for="state" aria-label="choose state">Choose state</label>
        </forge-text-field>
      </forge-autocomplete>
    `,component:d,argTypes:{...o({tagName:d,exclude:[`value`,`popupTarget`,`filterText`,`optionBuilder`,`filter`,`selectedTextBuilder`,`popupElement`,`beforeValueChange`,`isInitialized`,`popupHeaderBuilder`,`popupFooterBuilder`,`matchKey`,`open`,`emptyStateBuilder`],controls:{mode:{control:`select`,options:[`default`,`stateless`]}}})},args:{debounce:500,filterOnFocus:!0,filterFocusFirst:!0,selectFirstOptionOnBlur:!1,mode:`default`,optionLimit:10,observeScroll:!0,allowUnmatched:!1,multiple:!1,syncPopupWidth:!1,observeScrollThreshold:100,constrainPopupWidth:!0,wrapOptionText:!1}},v={},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{}`,...v.parameters?.docs?.source}}},y=[`Demo`]})))()}b();export{v as Demo,y as __namedExportsOrder,_ as default};