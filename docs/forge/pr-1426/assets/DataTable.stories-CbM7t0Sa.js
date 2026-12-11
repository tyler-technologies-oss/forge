import{n as e,r as t}from"./rolldown-runtime-sJBDdmOt.js";import{a as n,t as r}from"./lit-html-SpIZ5SkX.js";import{v as i}from"./iframe-B4taU1pq.js";import{f as a,m as o,t as s,u as c}from"./dist-CFa9tBi6.js";import{H as l,Q as u,T as d,Z as f,c as p,gn as m,i as h,j as g,qt as _}from"./icon-C1aNHOi-.js";import{t as v}from"./icon-j9YwU6hE.js";import{n as ee}from"./button-H5qFuA2W.js";import{i as te,n as ne,t as re}from"./ref-DdtDEeYm.js";import{t as ie}from"./paginator-BFdlGCjT.js";import{A as ae,B as oe,C as se,D as ce,E as le,F as ue,G as de,H as fe,I as y,J as pe,K as me,L as b,M as he,N as ge,O as _e,R as x,S as ve,T as ye,U as S,V as C,W as be,_ as xe,a as Se,b as w,c as Ce,d as we,g as Te,i as Ee,j as De,k as Oe,m as ke,n as Ae,o as je,q as Me,r as T,s as Ne,t as Pe,u as Fe,w as Ie,x as Le,y as E,z as Re}from"./features-CCl9f06S.js";function ze(e,t){return e.minRowIndex-t.minRowIndex||e.minColumnIndex-t.minColumnIndex||e.maxRowIndex-t.maxRowIndex||e.maxColumnIndex-t.maxColumnIndex}function Be(e,t){let n={minRowIndex:Math.max(e.minRowIndex,t.minRowIndex),maxRowIndex:Math.min(e.maxRowIndex,t.maxRowIndex),minColumnIndex:Math.max(e.minColumnIndex,t.minColumnIndex),maxColumnIndex:Math.min(e.maxColumnIndex,t.maxColumnIndex)};return n.minRowIndex<=n.maxRowIndex&&n.minColumnIndex<=n.maxColumnIndex?n:void 0}function Ve(e,t){let n=Be(e,t);if(!n)return[e];let r=[];return e.minRowIndex<n.minRowIndex&&r.push({...e,maxRowIndex:n.minRowIndex-1}),n.maxRowIndex<e.maxRowIndex&&r.push({...e,minRowIndex:n.maxRowIndex+1}),e.minColumnIndex<n.minColumnIndex&&r.push({minRowIndex:n.minRowIndex,maxRowIndex:n.maxRowIndex,minColumnIndex:e.minColumnIndex,maxColumnIndex:n.minColumnIndex-1}),n.maxColumnIndex<e.maxColumnIndex&&r.push({minRowIndex:n.minRowIndex,maxRowIndex:n.maxRowIndex,minColumnIndex:n.maxColumnIndex+1,maxColumnIndex:e.maxColumnIndex}),r}function He(e,t){if(e.minRowIndex===t.minRowIndex&&e.maxRowIndex===t.maxRowIndex&&(e.maxColumnIndex+1===t.minColumnIndex||t.maxColumnIndex+1===e.minColumnIndex))return{minRowIndex:e.minRowIndex,maxRowIndex:e.maxRowIndex,minColumnIndex:Math.min(e.minColumnIndex,t.minColumnIndex),maxColumnIndex:Math.max(e.maxColumnIndex,t.maxColumnIndex)};if(e.minColumnIndex===t.minColumnIndex&&e.maxColumnIndex===t.maxColumnIndex&&(e.maxRowIndex+1===t.minRowIndex||t.maxRowIndex+1===e.minRowIndex))return{minRowIndex:Math.min(e.minRowIndex,t.minRowIndex),maxRowIndex:Math.max(e.maxRowIndex,t.maxRowIndex),minColumnIndex:e.minColumnIndex,maxColumnIndex:e.maxColumnIndex}}function Ue(e){let t=e.slice();for(let e=0;e<t.length;e++)for(let n=e+1;n<t.length;n++){let r=He(t[e],t[n]);if(r){t.splice(n,1),t[e]=r,e=-1;break}}return t.sort(ze)}function We(e,t){let n=[t];for(let t of e)if(n=n.flatMap(e=>Ve(e,t)),!n.length)return e.slice();return Ue([...e,...n])}function Ge(e,t){let n=e,r=!0;for(;r;){r=!1;for(let e of t){if(!Be(n,e))continue;let t={minRowIndex:Math.min(n.minRowIndex,e.minRowIndex),maxRowIndex:Math.max(n.maxRowIndex,e.maxRowIndex),minColumnIndex:Math.min(n.minColumnIndex,e.minColumnIndex),maxColumnIndex:Math.max(n.maxColumnIndex,e.maxColumnIndex)};(t.minRowIndex!==n.minRowIndex||t.maxRowIndex!==n.maxRowIndex||t.minColumnIndex!==n.minColumnIndex||t.maxColumnIndex!==n.maxColumnIndex)&&(n=t,r=!0)}}return n}function Ke(e){let t=[];for(let n of e){let e={minRowIndex:n.minRowIndex,maxRowIndex:n.maxRowIndex,minColumnIndex:n.minColumnIndex,maxColumnIndex:n.maxColumnIndex};t=n.operation===`exclude`?Ue(t.flatMap(t=>Ve(t,e))):We(t,e)}return t.sort(ze)}function qe(){return[]}function Je(e,t){e.options.onCellSelectionChange?.(t)}function Ye(e,t){de(e,`cellSelection`,t?qe():Re(e.initialState.cellSelection)??qe())}function Xe(e){e.atoms.cellSelection&&(e.options.autoResetAll??e.options.autoResetCellSelection??!0)&&e._reactivity.schedule(()=>Ye(e))}function Ze(e){return ue(e,ge(e),e=>e.id)}function Qe(e){let t=Ze(e),n=S();for(let e=0;e<t.length;e++)n[t[e].id]=e;return n}function $e(e){return e.getCellSpanIndex?.()}function D(e){let t=$e(e);if(!t)return Et;let n=x(e,`getCellSelectionColumnIndexes`,Qe),r=[];for(let e in t.rowSpans){let i=n[e];if(i===void 0)continue;let a=t.rowSpans[e],o=t.columnIndexes[e];for(let e=0;e<a.length;e++){let n=a[e];if(n<=1)continue;let s=t.rows[e].getDisplayIndex(),c=t.rows[e+n-1].getDisplayIndex();if(s<0||c-s!==n-1)continue;let l=o===void 0?1:Math.max(t.colSpans[e]?.[o]??1,1);r.push({minRowIndex:s,maxRowIndex:c,minColumnIndex:i,maxColumnIndex:i+l-1})}}if(t.colSpans.length){let e=[];for(let n in t.columnIndexes)e[t.columnIndexes[n]]=n;for(let i=0;i<t.colSpans.length;i++){let a=t.colSpans[i];if(!a)continue;let o=t.rows[i]?.getDisplayIndex()??-1;if(!(o<0))for(let s=0;s<a.length;s++){let c=a[s];if(c<=1)continue;let l=e[s];if(l===void 0)continue;let u=t.rowSpans[l];if(u&&u[i]!==1)continue;let d=n[l];d!==void 0&&r.push({minRowIndex:o,maxRowIndex:o,minColumnIndex:d,maxColumnIndex:d+c-1})}}}return r}function et(e,t,n){for(let r=0;r<e.length;r++){let i=e[r];if(t>=i.minRowIndex&&t<=i.maxRowIndex&&n>=i.minColumnIndex&&n<=i.maxColumnIndex)return i}}function tt(e,t,n){let r=e.getPrePaginatedRowModel().rowsById[n]??e.getCoreRowModel().rowsById[n];if(!r)return-1;let i=r.getDisplayIndex();return i<0||i>=t.length||t[i]?.id!==n?-1:i}function O(e){let t=e.atoms.cellSelection?.get();if(!t?.length)return[];let n=e.getRowsInDisplayOrder(),r=x(e,`getCellSelectionColumnIndexes`,Qe),i=[];for(let a=0;a<t.length;a++){let o=t[a],s=tt(e,n,o.anchorRowId),c=tt(e,n,o.focusRowId),l=r[o.anchorColumnId]??-1,u=r[o.focusColumnId]??-1;s<0||c<0||l<0||u<0||i.push({minRowIndex:Math.min(s,c),maxRowIndex:Math.max(s,c),minColumnIndex:Math.min(l,u),maxColumnIndex:Math.max(l,u),operation:o.operation??`include`})}let a=x(e,`getCellSelectionMergeBounds`,D);if(a.length)for(let e=0;e<i.length;e++){let t=i[e],n=Ge(t,a);t.minRowIndex=n.minRowIndex,t.maxRowIndex=n.maxRowIndex,t.minColumnIndex=n.minColumnIndex,t.maxColumnIndex=n.maxColumnIndex}return Ke(i)}function k(e,t,n){for(let r=0;r<e.length;r++){let i=e[r];if(t>=i.minRowIndex&&t<=i.maxRowIndex&&n>=i.minColumnIndex&&n<=i.maxColumnIndex)return!0}return!1}function nt(e){if(e.column.columnDef.enableCellSelection===!1)return!1;let t=e.table.options.enableCellSelection;return typeof t==`function`?t(e):t??!0}function rt(e){let t=e.table,n=x(t,`getCellSelectionBounds`,O);if(!n.length||!x(e,`getCanSelect`,nt))return null;let r=e.row.getDisplayIndex();if(r<0)return null;let i=x(t,`getCellSelectionColumnIndexes`,Qe)[e.column.id]??-1;return i<0?null:{bounds:n,rowIndex:r,columnIndex:i}}function it(e){let t=rt(e);return t?k(t.bounds,t.rowIndex,t.columnIndex):!1}function at(e){let t=e.table.atoms.cellSelection?.get(),n=t?.[t.length-1];return n?n.anchorRowId===e.row.id&&n.anchorColumnId===e.column.id:!1}function ot(e){return x(e,`getIsFocused`,at)?0:-1}function st(e){let t={top:!1,right:!1,bottom:!1,left:!1},n=rt(e);if(!n)return t;let{bounds:r,rowIndex:i,columnIndex:a}=n;if(!k(r,i,a))return t;let o=x(e.table,`getCellSelectionMergeBounds`,D),s=o.length?et(o,i,a):void 0;return s?{top:ct(r,s.minRowIndex-1,s.minColumnIndex,s.maxColumnIndex,!0),right:ct(r,s.maxColumnIndex+1,s.minRowIndex,s.maxRowIndex,!1),bottom:ct(r,s.maxRowIndex+1,s.minColumnIndex,s.maxColumnIndex,!0),left:ct(r,s.minColumnIndex-1,s.minRowIndex,s.maxRowIndex,!1)}:{top:!k(r,i-1,a),right:!k(r,i,a+1),bottom:!k(r,i+1,a),left:!k(r,i,a-1)}}function ct(e,t,n,r,i){for(let a=n;a<=r;a++)if(!k(e,i?t:a,i?a:t))return!0;return!1}function lt(e){let t=e.atoms.cellSelection?.get(),n=t?.[t.length-1];if(n)return(e.getPrePaginatedRowModel().rowsById[n.anchorRowId]??e.getCoreRowModel().rowsById[n.anchorRowId])?.getAllCellsByColumnId()[n.anchorColumnId]}function ut(e,t,n){dt(e,{anchorRowId:t,anchorColumnId:n,focusRowId:t,focusColumnId:n})}function dt(e,t,n){let r=n?.mode??(n?.additive?`include`:`replace`),{operation:i,...a}=t,o=r===`exclude`?{...a,operation:`exclude`}:a;Je(e,e=>r===`replace`?[o]:[...e,o])}function ft(e){let t=Ze(e);return e.options.enableCellSelection===!1?[]:t.filter(e=>e.columnDef.enableCellSelection!==!1)}function pt(e){let t=e.getRowsInDisplayOrder(),n=ft(e);t.length&&n.length&&dt(e,{anchorRowId:t[0].id,anchorColumnId:n[0].id,focusRowId:t[t.length-1].id,focusColumnId:n[n.length-1].id})}function mt(e){switch(e){case`up`:return{rowDelta:-1,columnDelta:0};case`down`:return{rowDelta:1,columnDelta:0};case`left`:return{rowDelta:0,columnDelta:-1};default:return{rowDelta:0,columnDelta:1}}}function ht(e,t,n,r){let i=e.getRowModel().rows,a=Ze(e);if(!i.length||!a.length)return null;let{rowDelta:o,columnDelta:s}=mt(r),c=i.findIndex(e=>e.id===t),l=a.findIndex(e=>e.id===n);if(c<0||l<0)return null;let u=x(e,`getCellSelectionMergeBounds`,D),d=i[c].getDisplayIndex(),f=l;if(u.length){let e=et(u,c,l);e&&(o>0&&(d=e.maxRowIndex),o<0&&(d=e.minRowIndex),s>0&&(f=e.maxColumnIndex),s<0&&(f=e.minColumnIndex))}let p=c+o;if(o&&d!==i[c].getDisplayIndex()){let e=i.findIndex(e=>e.getDisplayIndex()===d);if(e<0)return null;p=e+o}if(p<0||p>=i.length)return null;let m=new Set(ft(e).map(e=>e.id));if(!m.size)return null;let h=f;if(s)do h+=s;while(h>=0&&h<a.length&&!m.has(a[h].id));else if(!m.has(n))for(let e=1;e<a.length;e++){let t=a[l-e],n=a[l+e];if(t&&m.has(t.id)){h=l-e;break}if(n&&m.has(n.id)){h=l+e;break}}if(h<0||h>=a.length||!m.has(a[h].id))return null;let g=p,_=h;if(u.length){let e=et(u,i[p].getDisplayIndex(),h);if(e){if(g=i.findIndex(t=>t.getDisplayIndex()===e.minRowIndex),g<0)return null;_=e.minColumnIndex}}let v=i[g],ee=a[_];return!v||!ee?null:{rowId:v.id,columnId:ee.id}}function gt(e,t){let n=e.atoms.cellSelection?.get(),r=n?.[n.length-1];if(!r){let t=e.getRowModel().rows,n=ft(e);if(!t.length||!n.length)return;ut(e,t[0].id,n[0].id);return}let i=ht(e,r.anchorRowId,r.anchorColumnId,t);i&&ut(e,i.rowId,i.columnId)}function _t(e,t){let n=e.atoms.cellSelection?.get(),r=n?.[n.length-1];if(!r){gt(e,t);return}let i=ht(e,r.focusRowId,r.focusColumnId,t);i&&Je(e,e=>{if(!e.length)return e;let t=e.slice(0,-1);return t.push({...e[e.length-1],focusRowId:i.rowId,focusColumnId:i.columnId}),t})}function vt(e,t,n=!1){let r=x(e,`getCellSelectionBounds`,O);if(!r.length)return;let i=e.getRowsInDisplayOrder(),a=Ze(e);for(let e=0;e<r.length;e++){let o=r[e];for(let r=o.minRowIndex;r<=o.maxRowIndex;r++){let s=i[r];if(!s)continue;let c=s.getAllCellsByColumnId();for(let i=o.minColumnIndex;i<=o.maxColumnIndex;i++){let s=a[i];if(!s)continue;let l=c[s.id];l&&x(l,`getCanSelect`,nt)&&(n&&l.getIsCovered?.()||t(l,e,r-o.minRowIndex,i-o.minColumnIndex))}}}}function yt(e){let t=[],n=new Set;return vt(e,e=>{n.has(e.id)||(n.add(e.id),t.push(e.id))},!0),t}function bt(e){let t=[];return vt(e,(e,n,r)=>{let i=t[n]??=[];(i[r]??=[]).push(e.getValue())}),t}function xt(e){if(e.options.enableCellSelection===!1)return 0;let t=x(e,`getCellSelectionBounds`,O);if(!t.length)return 0;let n=x(e,`getCellSelectionMergeBounds`,D);if(typeof e.options.enableCellSelection==`function`||n.length){let t=new Set;return vt(e,e=>t.add(e.id),!0),t.size}let r=Ze(e),i=0;for(let e of t){let t=0;for(let n=e.minColumnIndex;n<=e.maxColumnIndex;n++){let e=r[n];e&&e.columnDef.enableCellSelection!==!1&&t++}i+=(e.maxRowIndex-e.minRowIndex+1)*t}return i}function St(e){let t=x(e,`getCellSelectionBounds`,O);if(!t.length)return[];let n=e.getRowsInDisplayOrder(),r=new Set,i=[];for(let e=0;e<t.length;e++){let a=t[e];for(let e=a.minRowIndex;e<=a.maxRowIndex;e++){let t=n[e];t&&!r.has(t.id)&&(r.add(t.id),i.push(t.id))}}return i}function Ct(e){let t=x(e,`getCellSelectionBounds`,O);if(!t.length)return[];let n=Ze(e),r=new Set,i=[];for(let e=0;e<t.length;e++){let a=t[e];for(let e=a.minColumnIndex;e<=a.maxColumnIndex;e++){let t=n[e];t&&!r.has(t.id)&&t.columnDef.enableCellSelection!==!1&&(r.add(t.id),i.push(t.id))}}return i}function wt(e,t){let n=nt(e);return r=>{if(!n)return;let i=e.table,a=i.options,o=t??(typeof document<`u`?document:null),s=a.enableCellRangeSelection!==!1&&(a.isCellRangeSelectionEvent?.(r)??!1),c=a.enableMultiCellRangeSelection!==!1&&(a.isMultiCellRangeSelectionEvent?.(r)??!1);if(a.enableCellSelectionDrag!==!1&&a.enableCellRangeSelection!==!1&&o){i._isSelectingCells=!0;let e=()=>{o.removeEventListener(`mouseup`,e),i._isSelectingCells=!1};o.addEventListener(`mouseup`,e)}let l=e.row.id,u=e.column.id,d=c&&x(e,`getIsSelected`,it);Je(i,e=>{let t=e[e.length-1];if(s&&t){let n=e.slice(0,-1);return n.push({...t,focusRowId:l,focusColumnId:u}),n}let n={anchorRowId:l,anchorColumnId:u,focusRowId:l,focusColumnId:u,...d?{operation:`exclude`}:{}};return c?[...e,n]:[n]})}}function Tt(e){let t=nt(e);return n=>{if(!t)return;let r=e.table;if(!r._isSelectingCells)return;let i=r.atoms.cellSelection?.get(),a=i?.[i.length-1];if(!a)return;let o=e.row.id,s=e.column.id;(a.focusRowId!==o||a.focusColumnId!==s)&&Je(r,e=>{if(!e.length)return e;let t=e.slice(0,-1);return t.push({...e[e.length-1],focusRowId:o,focusColumnId:s}),t})}}var Et;function Dt(){return(Dt=e((()=>{C(),Et=[]})))()}var Ot;function kt(){return(kt=e((()=>{C(),Dt(),Ot={initTableInstanceData:e=>{e._isSelectingCells=!1},resetTableInstanceData:e=>{e._isSelectingCells=!1},getInitialState:e=>({cellSelection:qe(),...e}),getDefaultTableOptions:e=>({onCellSelectionChange:be(`cellSelection`,e),autoResetCellSelection:!0,enableCellSelection:!0,enableCellRangeSelection:!0,enableMultiCellRangeSelection:!0,enableCellSelectionDrag:!0,isCellRangeSelectionEvent:e=>{let t=e;return!!(t.shiftKey||t.nativeEvent?.shiftKey)},isMultiCellRangeSelectionEvent:e=>{let t=e;return!!(t.ctrlKey||t.metaKey||t.nativeEvent?.ctrlKey||t.nativeEvent?.metaKey)}}),assignCellPrototype:(e,t)=>{y(`cellSelectionFeature`,e,t,{cell_getCanSelect:{fn:e=>nt(e)},cell_getIsSelected:{fn:e=>it(e)},cell_getIsFocused:{fn:e=>at(e)},cell_getTabIndex:{fn:e=>ot(e)},cell_getSelectionEdges:{fn:e=>st(e)},cell_getSelectionStartHandler:{fn:(e,t)=>wt(e,t)},cell_getSelectionExtendHandler:{fn:e=>Tt(e)}})},constructTableAPIs:e=>{b(`cellSelectionFeature`,e,{table_setCellSelection:{fn:t=>Je(e,t)},table_resetCellSelection:{fn:t=>Ye(e,t)},table_autoResetCellSelection:{fn:()=>Xe(e)},table_getCellSelectionColumnIndexes:{fn:()=>Qe(e),memoDeps:()=>[e.atoms.columnVisibility?.get(),e.atoms.columnOrder?.get(),e.atoms.columnPinning?.get(),e.atoms.grouping?.get(),e.options.columns,e.options.groupedColumnMode]},table_getCellSelectionMergeBounds:{fn:()=>D(e),memoDeps:()=>[e.getCellSpanIndex?.(),e.getRowsInDisplayOrder(),x(e,`getCellSelectionColumnIndexes`,Qe)]},table_getCellSelectionBounds:{fn:()=>O(e),memoDeps:()=>[e.atoms.cellSelection?.get(),e.getRowsInDisplayOrder(),x(e,`getCellSelectionColumnIndexes`,Qe),x(e,`getCellSelectionMergeBounds`,D)]},table_selectCellRange:{fn:(t,n)=>dt(e,t,n)},table_selectAllCells:{fn:()=>pt(e)},table_setFocusedCell:{fn:(t,n)=>ut(e,t,n)},table_getFocusedCell:{fn:()=>lt(e)},table_moveCellSelection:{fn:t=>gt(e,t)},table_extendCellSelection:{fn:t=>_t(e,t)},table_getSelectedCellIds:{fn:()=>yt(e),memoDeps:()=>[x(e,`getCellSelectionBounds`,O),x(e,`getCellSelectionMergeBounds`,D),e.getRowsInDisplayOrder(),e.options.enableCellSelection]},table_getSelectedCellRangesData:{fn:()=>bt(e),memoDeps:()=>[x(e,`getCellSelectionBounds`,O),e.getRowsInDisplayOrder(),e.options.enableCellSelection]},table_getSelectedCellCount:{fn:()=>xt(e),memoDeps:()=>[x(e,`getCellSelectionBounds`,O),x(e,`getCellSelectionMergeBounds`,D),e.getRowsInDisplayOrder(),e.options.enableCellSelection]},table_getCellSelectionRowIds:{fn:()=>St(e),memoDeps:()=>[x(e,`getCellSelectionBounds`,O),e.getRowsInDisplayOrder()]},table_getCellSelectionColumnIds:{fn:()=>Ct(e),memoDeps:()=>[x(e,`getCellSelectionBounds`,O)]}})}}})))()}function At(e){let t=e.getRowModel().rows,n=e.atoms.rowPinning?.get();if(!n||!n.top.length&&!n.bottom.length)return{rows:t,sectionStarts:Vt};let r=e,i=r.getTopRows?.()??[],a=r.getCenterRows?.()??t,o=r.getBottomRows?.()??[];return{rows:[...i,...a,...o],sectionStarts:[i.length,i.length+a.length]}}function jt(e,t){let n=t.getVisibleCells?.()??t.getAllCells(),r=Array(n.length);for(let e=0;e<n.length;e++)r[e]=n[e].column;let i=e.atoms.columnPinning?.get(),a=0,o=r.length;if(i){for(;a<o&&i.start.includes(r[a].id);)a++;for(;o>a&&i.end.includes(r[o-1].id);)o--}return{columns:r,centerStart:a,centerEnd:o}}function Mt(e){return e.columnDef.enableCellSpanning===!1?!1:e.table.options.enableCellSpanning??!0}function Nt(e){let{rows:t,sectionStarts:n}=At(e),r=t.length,i={colSpans:Bt,columnIndexes:zt,rowSpans:Rt,rows:t};if(!r||e.options.enableCellSpanning===!1)return i;let{columns:a,centerStart:o,centerEnd:s}=jt(e,t[0]),c=a.length;if(!c)return i;let l=S();for(let e=0;e<c;e++)l[a[e].id]=e;let u=new Uint8Array(r);for(let e=0;e<n.length;e++){let t=n[e];t<r&&(u[t]=1)}for(let e=0;e<r;e++){let n=t[e];n._cellSpanRowIndex=e;let r=e>0?t[e-1]:void 0;(r&&(n.depth!==r.depth||n.parentId!==r.parentId)||n.getIsGrouped?.()===!0)&&(u[e]=1)}let d=[],f=!1;for(let n=0;n<c;n++){let i=a[n],l=i.columnDef.spanColumns;if(l===void 0||!Mt(i))continue;let u=n<o?o:n<s?s:c;for(let a=0;a<r;a++){let r=d[a];if(r&&r[n]===0)continue;let o=fe(l)?l({column:i,row:t[a],table:e}):l;if(!(o>1))continue;let s=Math.min(o,u-n);if(s<2)continue;let p=r??(d[a]=new Int32Array(c).fill(1));p[n]=s;for(let e=n+1;e<n+s;e++)p[e]=0;f=!0}}let p=S();for(let n=0;n<c;n++){let i=a[n],o=i.columnDef.spanRows;if(!o||!Mt(i)||i.getIsGrouped?.()===!0)continue;let s=i.id,c=fe(o)?o:void 0,l=new Int32Array(r).fill(1),m=!1,h=-1,g,_=1;for(let a=0;a<r;a++){let r=t[a],o=f?d[a]:void 0,p=o?o[n]:1;if(p===0){h=-1;continue}let v=r.getValue(s);h!==-1&&!u[a]&&p===_&&(c?c({anchorRow:t[h],anchorValue:g,column:i,previousRow:t[a-1],row:r,table:e,value:v}):v!=null&&Object.is(v,g))?(l[a]=0,l[h]=l[h]+1,m=!0):(h=a,g=v,_=p)}m&&(p[s]=l)}return{colSpans:d,columnIndexes:l,rowSpans:p,rows:t}}function Pt(e,t){let n=t.row._cellSpanRowIndex;return n===void 0||e.rows[n]!==t.row?-1:n}function Ft(e){let t=e.row.table,n=x(t,`getCellSpanIndex`,Nt),r=n.rowSpans[e.column.id];if(!r)return 1;let i=Pt(n,e);return i===-1?1:r[i]}function It(e){let t=e.row.table,n=x(t,`getCellSpanIndex`,Nt),r=Pt(n,e);if(r===-1)return 1;let i=n.colSpans[r];if(!i)return 1;let a=n.columnIndexes[e.column.id];return a===void 0?1:i[a]}function Lt(e){return Ft(e)===0||It(e)===0}var Rt,zt,Bt,Vt;function Ht(){return(Ht=e((()=>{C(),Rt=S(),zt=S(),Bt=[],Vt=[]})))()}var Ut;function Wt(){return(Wt=e((()=>{C(),Ht(),Ut={getDefaultTableOptions:()=>({enableCellSpanning:!0}),initRowInstanceData:e=>{e._cellSpanRowIndex=-1},assignCellPrototype:(e,t)=>{y(`cellSpanningFeature`,e,t,{cell_getColSpan:{fn:e=>It(e)},cell_getIsCovered:{fn:e=>Lt(e)},cell_getRowSpan:{fn:e=>Ft(e)}})},constructTableAPIs:e=>{b(`cellSpanningFeature`,e,{table_getCellSpanIndex:{fn:()=>Nt(e),memoDeps:()=>[e.getRowModel().rows,e.atoms.rowPinning?.get(),e.options.keepPinnedRows,e.atoms.columnVisibility?.get(),e.atoms.columnOrder?.get(),e.atoms.columnPinning?.get(),e.atoms.grouping?.get(),e.options.columns,e.options.groupedColumnMode,e.options.enableCellSpanning]}})}}})))()}function Gt(e){return!!e&&typeof e==`object`&&`aggregate`in e}function Kt(e){return!!e&&typeof e==`object`&&`id`in e&&`aggregationFn`in e}function qt(e){return e===void 0||Number.isNaN(e)?0:Math.max(0,Math.floor(e))}function Jt(e,t,n,r,i){if(e.subRows.length&&t<n)for(let a=0;a<e.subRows.length;a++)Jt(e.subRows[a],t+1,n,r,i);else r.has(e.id)||(r.add(e.id),i.push(e))}function Yt(e,t,n,r){if(e.subRows.length&&t<n)for(let i=0;i<e.subRows.length;i++)Yt(e.subRows[i],t+1,n,r);else r.push(e)}function Xt(e,t=0){let n=[],r=new Set,i=qt(t);for(let t=0;t<e.length;t++)Jt(e[t],0,i,r,n);return n}function Zt(e,t=0){let n=qt(t),r=!1;if(n>0){for(let t=0;t<e.length;t++)if(e[t].subRows.length){r=!0;break}}if(!r)return e;let i=[];for(let t=0;t<e.length;t++)Yt(e[t],0,n,i);return i}function Qt(e){if(typeof e==`number`)return`sum`;if(e instanceof Date&&!Number.isNaN(e.getTime()))return`extent`}function $t(e){let t=e.table.getCoreRowModel().flatRows[0]?.getValue(e.id),n=Qt(t);if(n)return e.table._rowModelFns.aggregationFns?.[n]}function en(e,t){return Gt(t)?t:t===`auto`?$t(e):e.table._rowModelFns.aggregationFns?.[t]}function tn(e){let t=e.columnDef.aggregationFn,n=e.table._rowModelFns.aggregationFns,r=e.table.getCoreRowModel(),i=e._resolvedAggregationFnsCache;if(i&&i.option===t&&i.registry===n&&i.coreRowModel===r)return i.value;let a=i=>(e._resolvedAggregationFnsCache={coreRowModel:r,option:t,registry:n,value:i},i);if(t==null)return a([]);if(!Array.isArray(t))return a([{aggregationFn:en(e,t),id:typeof t==`string`?t:void 0}]);let o=S();for(let e=0;e<t.length;e++){let n=t[e],r=typeof n==`string`?n:Kt(n)?n.id:void 0;r!==void 0&&(o[r]=(o[r]??0)+1)}let s=[];for(let n=0;n<t.length;n++){let r=t[n],i=typeof r==`string`?r:Kt(r)?r.id:void 0;if(i===void 0){s.push({aggregationFn:void 0,id:void 0});continue}if(o[i]>1){s.push({aggregationFn:void 0,id:i});continue}let a=Kt(r)?r.aggregationFn:r;s.push({aggregationFn:en(e,a),id:i})}return a(s)}function nn(e,t,n){if(!t)return e;if(n&&e&&typeof e==`object`)return oe(e,n)?e[n]:void 0}function rn(e){let{subRows:t,column:n,groupingRow:r,rows:i,uniqueRows:a}=e,o=n,s=qt(e.maxDepth??o.columnDef.maxAggregationDepth),c=a?Zt(i,s):Xt(i,s),l=tn(o),u=Array.isArray(o.columnDef.aggregationFn),d=!!t?.length&&t.every(e=>!!e.groupingColumnId&&e.groupingColumnId!==n.id),f=e=>e.getValue(n.id),p=e=>{let i=e.aggregationFn;if(!i)return;let a={...t?{subRows:t}:{},column:n,columnId:n.id,getValue:f,...r?{groupingRow:r}:{},maxDepth:s,rows:c,table:n.table};return d&&i.merge?i.merge({...a,subRowResults:t.map(t=>nn(t.getValue(n.id),u,e.id)),subRows:t}):i.aggregate(a)};if(!u)return l[0]?p(l[0]):void 0;let m=S();for(let e=0;e<l.length;e++){let t=l[e];t.id!==void 0&&(m[t.id]=p(t))}return m}function an(e,t){let n=t?.rows,r=qt(t?.maxDepth??e.columnDef.maxAggregationDepth),i=e.columnDef.getAggregationValue?.({column:e,maxDepth:r,rows:n,table:e.table});if(i)return i.value;if(e.table.options.manualAggregation)return;if(n!==void 0)return rn({column:e,maxDepth:r,rows:n});let a=e.table.getPreGroupedRowModel(),o=e._aggregationValueCache,s=e.table._rowModelFns.aggregationFns,c=e.columnDef.aggregationFn;if(o&&o.dependency===a&&o.maxDepth===r&&o.registry===s&&o.aggregationFnOption===c)return o.value;let l=rn({column:e,maxDepth:r,rows:a.rows,uniqueRows:!0});return e._aggregationValueCache={aggregationFnOption:c,dependency:a,maxDepth:r,registry:s,value:l},l}function on(e){let t=e.row.groupingColumnId;return!t||t===e.column.id||(e.column.table.atoms.grouping?.get?.())?.includes(e.column.id)?!1:tn(e.column).some(e=>!!e.aggregationFn)}function sn(e,t){return e==null?null:Array.isArray(t)&&typeof e==`object`?Object.keys(e).map(t=>`${t}: ${String(e[t])}`).join(`, `):String(e)}function cn(){return(cn=e((()=>{C()})))()}var ln;function un(){return(un=e((()=>{C(),cn(),ln={getDefaultColumnDef:()=>({aggregatedCell:({column:e,getValue:t})=>sn(t(),e.columnDef.aggregationFn),aggregationFn:`auto`,maxAggregationDepth:0}),getDefaultTableOptions:()=>({manualAggregation:!1}),assignCellPrototype:(e,t)=>{y(`rowAggregationFeature`,e,t,{cell_getIsAggregated:{fn:e=>on(e)}})},assignColumnPrototype:(e,t)=>{y(`rowAggregationFeature`,e,t,{column_getAggregationFns:{fn:e=>tn(e)},column_getAggregationValue:{fn:(e,t)=>an(e,t)},column_getAutoAggregationFn:{fn:e=>$t(e),memoDeps:e=>[e.table.getCoreRowModel(),e.table._rowModelFns.aggregationFns]}})},initColumnInstanceData:e=>{e._aggregationValueCache=void 0,e._resolvedAggregationFnsCache=void 0},constructTableAPIs:e=>{b(`rowAggregationFeature`,e,{table__aggregateColumnValue:{fn:rn}})}}})))()}function dn(){return[]}function fn(e){let t=e=>{let t=S();for(let n=0;n<e.length;n++)t[e[n].id]=n;return t};return{all:t(he(e)),center:t(he(e,`center`)),start:t(he(e,`start`)),end:t(he(e,`end`))}}function pn(e,t){return x(e.table,`getColumnIndexes`,fn)[t===`start`?`start`:t===`end`?`end`:t===`center`?`center`:`all`][e.id]??-1}function mn(e,t){return he(e.table,t)[0]?.id===e.id}function hn(e,t){let n=he(e.table,t);return n[n.length-1]?.id===e.id}function gn(e,t){de(e,`columnOrder`,t)}function _n(e,t){gn(e,t?[]:Re(e.initialState.columnOrder??[]))}function vn(e){let t=e.atoms.columnOrder?.get();return n=>{let r=[];if(!t?.length)r=n;else{let e=new Map;for(let t=0;t<n.length;t++){let r=n[t];e.set(r.id,r)}for(let n=0;n<t.length;n++){let i=t[n],a=e.get(i);a&&(r.push(a),e.delete(i))}for(let t=0;t<n.length;t++){let i=n[t];e.has(i.id)&&r.push(i)}}return yn(e,r)}}function yn(e,t){let n=e.atoms.grouping?.get()??[],{groupedColumnMode:r}=e.options;if(!n.length||!r)return t;let i=t.filter(e=>!n.includes(e.id));if(r===`remove`)return i;let a=new Map;for(let e=0;e<t.length;e++){let n=t[e];a.set(n.id,n)}let o=[];for(let e=0;e<n.length;e++){let t=a.get(n[e]);t&&o.push(t)}return[...o,...i]}function bn(){return(bn=e((()=>{C()})))()}function xn(){return[]}function Sn(e){Dn(e.table,t=>t.includes(e.id)?t.filter(t=>t!==e.id):[...t,e.id])}function Cn(e){return(e.columnDef.enableGrouping??!0)&&(e.table.options.enableGrouping??!0)&&(!!e.accessorFn||!!e.columnDef.getGroupingValue)}function wn(e){return!!e.table.atoms.grouping?.get()?.includes(e.id)}function Tn(e){return e.table.atoms.grouping?.get()?.indexOf(e.id)??-1}function En(e){let t=Cn(e);return()=>{t&&Sn(e)}}function Dn(e,t){de(e,`grouping`,t)}function On(e,t){Dn(e,t?[]:Re(e.initialState.grouping??[]))}function kn(e){return!!e.groupingColumnId}function An(e,t){if(e._groupingValuesCache&&oe(e._groupingValuesCache,t))return e._groupingValuesCache[t];let n=e.table.getColumn(t);return n.columnDef.getGroupingValue?(e._groupingValuesCache&&(e._groupingValuesCache[t]=n.columnDef.getGroupingValue(e.original,e.index,e)),e._groupingValuesCache?.[t]):e.getValue(t)}function jn(e){let t=e.row;return wn(e.column)&&e.column.id===t.groupingColumnId}function Mn(e){return!jn(e)&&wn(e.column)}function Nn(){return(Nn=e((()=>{C()})))()}var Pn;function Fn(){return(Fn=e((()=>{C(),bn(),Nn(),Pn={getInitialState:e=>({grouping:xn(),...e}),getDefaultTableOptions:e=>({onGroupingChange:be(`grouping`,e),groupedColumnMode:`reorder`}),assignCellPrototype:(e,t)=>{y(`columnGroupingFeature`,e,t,{cell_getIsGrouped:{fn:e=>jn(e)},cell_getIsPlaceholder:{fn:e=>Mn(e)}})},assignColumnPrototype:(e,t)=>{y(`columnGroupingFeature`,e,t,{column_toggleGrouping:{fn:e=>Sn(e)},column_getCanGroup:{fn:e=>Cn(e)},column_getIsGrouped:{fn:e=>wn(e)},column_getGroupedIndex:{fn:e=>Tn(e)},column_getToggleGroupingHandler:{fn:e=>En(e)}})},assignRowPrototype:(e,t)=>{y(`columnGroupingFeature`,e,t,{row_getIsGrouped:{fn:e=>kn(e)},row_getGroupingValue:{fn:(e,t)=>An(e,t)}})},initRowInstanceData:e=>{e._groupingValuesCache=S()},constructTableAPIs:e=>{b(`columnGroupingFeature`,e,{table_setGrouping:{fn:t=>Dn(e,t)},table_resetGrouping:{fn:t=>On(e,t)},table__orderGroupedColumns:{fn:t=>yn(e,t)}})}}})))()}var In;function Ln(){return(Ln=e((()=>{C(),bn(),In={getInitialState:e=>({columnOrder:dn(),...e}),getDefaultTableOptions:e=>({onColumnOrderChange:be(`columnOrder`,e)}),assignColumnPrototype:(e,t)=>{y(`columnOrderingFeature`,e,t,{column_getIndex:{fn:(e,t)=>pn(e,t)},column_getIsFirstColumn:{fn:(e,t)=>mn(e,t)},column_getIsLastColumn:{fn:(e,t)=>hn(e,t)}})},constructTableAPIs:e=>{b(`columnOrderingFeature`,e,{table_getColumnIndexes:{fn:()=>fn(e),memoDeps:()=>[e.options.columns,e.atoms.columnOrder?.get(),e.atoms.columnPinning?.get(),e.atoms.columnVisibility?.get(),e.atoms.grouping?.get(),e.options.groupedColumnMode]},table_setColumnOrder:{fn:t=>gn(e,t)},table_resetColumnOrder:{fn:t=>_n(e,t)},table_getOrderColumnsFn:{fn:()=>vn(e),memoDeps:()=>[e.atoms.columnOrder?.get(),e.atoms.grouping?.get(),e.options.groupedColumnMode]}})}}})))()}function Rn(){return{startOffset:null,startSize:null,deltaOffset:null,deltaPercentage:null,isResizingColumn:!1,columnSizingStart:[]}}function zn(e){return(e.columnDef.enableResizing??!0)&&(e.table.options.enableColumnResizing??!0)}function Bn(e){return e.table.atoms.columnResizing?.get()?.isResizingColumn===e.id}function Vn(e,t){let n=e.table.getColumn(e.column.id),r=zn(n);return i=>{if(!r||Gn(i)&&i.touches.length>1)return;let a=ve(e),o=e.getLeafHeaders().map(e=>[e.column.id,Le(e.column)]),s=Gn(i)?Math.round(i.touches[0].clientX):i.clientX,c=S(),l=(e,t)=>{if(typeof t!=`number`)return;let r=n.table,i=r.options.columnResizeMode===`onChange`||e===`end`;r._reactivity.batch(()=>{Hn(r,e=>{let n=r.options.columnResizeDirection===`rtl`?-1:1,a=(t-(e.startOffset??0))*n,o=e.startSize??0,s=Math.max(o>0?a/o:0,-.999999);if(i){let t=e.columnSizingStart;for(let e=0;e<t.length;e++){let n=t[e],r=n[1];c[n[0]]=Math.round(Math.max(r>0?r+r*s:a/t.length,0)*100)/100}}return{...e,deltaOffset:a,deltaPercentage:s}}),i&&Ie(r,e=>Object.assign(S(),e,c))})},u=null,d=!1,f,p=()=>{d?(d=!1,l(`move`,f),u=requestAnimationFrame(p)):u=null},m=e=>{f=e,typeof requestAnimationFrame==`function`?u===null?(l(`move`,e),u=requestAnimationFrame(p)):d=!0:l(`move`,e)},h=e=>{u!==null&&(cancelAnimationFrame(u),u=null,d=!1),n.table._reactivity.batch(()=>{l(`end`,e??f),Hn(n.table,e=>({...e,isResizingColumn:!1,startOffset:null,startSize:null,deltaOffset:null,deltaPercentage:null,columnSizingStart:[]}))})},g=t||(typeof document<`u`?document:null),_={moveHandler:e=>m(e.clientX),upHandler:e=>{g?.removeEventListener(`mousemove`,_.moveHandler),g?.removeEventListener(`mouseup`,_.upHandler),h(e.clientX)}},v={moveHandler:e=>(e.cancelable&&(e.preventDefault(),e.stopPropagation()),m(e.touches[0].clientX),!1),upHandler:e=>{ee(),e.cancelable&&(e.preventDefault(),e.stopPropagation()),h(e.touches[0]?.clientX)},cancelHandler:()=>{ee(),h()}},ee=()=>{g?.removeEventListener(`touchmove`,v.moveHandler),g?.removeEventListener(`touchend`,v.upHandler),g?.removeEventListener(`touchcancel`,v.cancelHandler)},te=Wn()?{passive:!1}:!1;Gn(i)?(g?.addEventListener(`touchmove`,v.moveHandler,te),g?.addEventListener(`touchend`,v.upHandler,te),g?.addEventListener(`touchcancel`,v.cancelHandler,te)):(g?.addEventListener(`mousemove`,_.moveHandler,te),g?.addEventListener(`mouseup`,_.upHandler,te)),Hn(n.table,e=>({...e,startOffset:s,startSize:a,deltaOffset:0,deltaPercentage:0,columnSizingStart:o,isResizingColumn:n.id}))}}function Hn(e,t){e.options.onColumnResizingChange?.(t)}function Un(e,t){Hn(e,t?Rn():Re(e.initialState.columnResizing??Rn()))}function Wn(){if(typeof Kn==`boolean`)return Kn;let e=!1;try{let t={get passive(){return e=!0,!1}},n=()=>{};window.addEventListener(`test`,n,t),window.removeEventListener(`test`,n)}catch{e=!1}return Kn=e,Kn}function Gn(e){return e.type===`touchstart`}var Kn;function qn(){return(qn=e((()=>{C(),se(),Kn=null})))()}var Jn;function Yn(){return(Yn=e((()=>{C(),qn(),Jn={getInitialState:e=>({columnResizing:Rn(),...e}),getDefaultTableOptions:e=>({columnResizeMode:`onEnd`,columnResizeDirection:`ltr`,onColumnResizingChange:be(`columnResizing`,e)}),assignColumnPrototype:(e,t)=>{y(`columnResizingFeature`,e,t,{column_getCanResize:{fn:e=>zn(e)},column_getIsResizing:{fn:e=>Bn(e)}})},assignHeaderPrototype:(e,t)=>{y(`columnResizingFeature`,e,t,{header_getResizeHandler:{fn:(e,t)=>Vn(e,t)}})},constructTableAPIs:e=>{b(`columnResizingFeature`,e,{table_setColumnResizing:{fn:t=>Hn(e,t)},table_resetHeaderSizeInfo:{fn:t=>Un(e,t)}})}}})))()}function Xn(){return S()}function Zn(e){e.atoms.expanded&&(e.options.autoResetAll??e.options.autoResetExpanded??!e.options.manualExpanding)&&e._reactivity.schedule(()=>er(e))}function Qn(e,t){e.options.onExpandedChange?.(t)}function $n(e,t){let n=e.atoms.expanded?.get()??{};if(t??!ir(e)){if(n===!0||!tr(e))return;Qn(e,!0)}else{if(n!==!0&&!Object.keys(n).length)return;Qn(e,S())}}function er(e,t){let n=e.initialState.expanded;de(e,`expanded`,t?S():n===!0||Object.assign(S(),Re(n??{})))}function tr(e){return e.getPrePaginatedRowModel().flatRows.some(e=>A(e))}function nr(e){return t=>{$n(e)}}function rr(e){let t=e.atoms.expanded?.get()??{};return t===!0||Object.values(t).some(Boolean)}function ir(e){let t=e.atoms.expanded?.get()??{};if(t===!0)return!0;if(!Object.keys(t).length)return!1;let n=e.getRowModel().flatRows.filter(e=>A(e));return!(!n.length||n.some(e=>!sr(e)))}function ar(e){let t=0,n=e.atoms.expanded?.get();return(n===!0?Object.values(e.getRowModel().rowsById).filter(e=>A(e)).map(e=>e.id):Object.keys(n??{})).forEach(e=>{let n=e.split(`.`);t=Math.max(t,n.length)}),t}function or(e,t){let n=e.table.atoms.expanded?.get()??{},r=n===!0||cr(n,e.id),i=t??!r;i!==r&&(!i||A(e))&&Qn(e.table,t=>{let n=t===!0||cr(t,e.id),r=S();if(t===!0?Object.values(e.table.getRowModel().rowsById).forEach(e=>{A(e)&&(r[e.id]=!0)}):r=Object.assign(S(),t),!n&&i)return r[e.id]=!0,r;if(n&&!i){let t=S(),n=Object.keys(r);for(let i=0;i<n.length;i++){let a=n[i];a!==e.id&&r[a]&&(t[a]=!0)}return t}return t})}function sr(e){let t=e.table.atoms.expanded?.get()??{};return!!(e.table.options.getIsRowExpanded?.(e)??(t===!0||cr(t,e.id)))}function cr(e,t){return!!(e&&e!==!0&&oe(e,t)&&e[t])}function A(e){return e.table.options.getRowCanExpand?.(e)??((e.table.options.enableExpanding??!0)&&!!e.subRows.length)}function lr(e){let t=!0,n=e;for(;t&&n.parentId;)n=e.table.getRow(n.parentId,!0),t=sr(n);return t}function ur(e){let t=A(e);return()=>{t&&or(e)}}function dr(){return(dr=e((()=>{C()})))()}function fr(){return e=>{let t=e;return me({feature:`rowExpandingFeature`,table:t,fnName:`table.getExpandedRowModel`,memoDeps:()=>[t.atoms.expanded?.get(),t.getPreExpandedRowModel(),t.options.paginateExpandedRows,t.options.manualPagination],fn:()=>pr(t)})}}function pr(e){let t=e.getPreExpandedRowModel(),n=e.atoms.expanded?.get();return!t.rows.length||n!==!0&&!Object.keys(n??{}).length||!e.options.paginateExpandedRows&&!e.options.manualPagination?t:mr(t)}function mr(e){let t=[],n=e=>{t.push(e),e.subRows.length&&sr(e)&&e.subRows.forEach(n)};return e.rows.forEach(n),{rows:t,flatRows:e.flatRows,rowsById:e.rowsById}}function hr(){return(hr=e((()=>{C(),dr()})))()}var gr;function _r(){return(_r=e((()=>{C(),dr(),hr(),gr={getInitialState:e=>({expanded:Xn(),...e}),getDefaultTableOptions:e=>({onExpandedChange:be(`expanded`,e),paginateExpandedRows:!0}),assignRowPrototype:(e,t)=>{y(`rowExpandingFeature`,e,t,{row_toggleExpanded:{fn:(e,t)=>or(e,t)},row_getIsExpanded:{fn:e=>sr(e)},row_getCanExpand:{fn:e=>A(e)},row_getIsAllParentsExpanded:{fn:e=>lr(e)},row_getToggleExpandedHandler:{fn:e=>ur(e)}})},constructTableAPIs:e=>{b(`rowExpandingFeature`,e,{table_autoResetExpanded:{fn:()=>Zn(e)},table_setExpanded:{fn:t=>Qn(e,t)},table_toggleAllRowsExpanded:{fn:t=>$n(e,t)},table_resetExpanded:{fn:t=>er(e,t)},table_getCanSomeRowsExpand:{fn:()=>tr(e)},table_getToggleAllRowsExpandedHandler:{fn:()=>nr(e)},table_getIsSomeRowsExpanded:{fn:()=>rr(e)},table_getIsAllRowsExpanded:{fn:()=>ir(e)},table_getExpandedDepth:{fn:()=>ar(e)},table__expandRows:{fn:mr}})}}})))()}function j(e){return e}function vr(e){return typeof e==`number`}function yr(e){return e instanceof Date&&!Number.isNaN(e.getTime())}function br(e){if(vr(e))return`number`;if(yr(e))return`date`}function xr(e,t){return(e instanceof Date?e.getTime():e)-(t instanceof Date?t.getTime():t)}function Sr(e){return e instanceof Date?e.getTime():e}var Cr,wr,Tr,Er,Dr,Or,kr,Ar,jr,Mr,Nr;function Pr(){return(Pr=e((()=>{Cr=j({aggregate:e=>{let t=e.rows,n=0;for(let r=0;r<t.length;r++){let i=e.getValue(t[r]);n+=typeof i==`number`?i:0}return n},merge:({subRowResults:e})=>{let t=0;for(let n=0;n<e.length;n++){let r=e[n];vr(r)&&(t+=r)}return t}}),wr=j({aggregate:e=>{let t=e.rows,n,r,i=0;for(let a=0;a<t.length;a++){let o=e.getValue(t[a]),s=br(o);if(!s||n!==void 0&&s!==n)continue;let c=Sr(o);n===void 0?(n=s,r=o,i=c):c-i<0&&(r=o,i=c)}return r},merge:({subRowResults:e})=>{let t,n;for(let r=0;r<e.length;r++){let i=e[r],a=br(i);a&&i!==void 0&&(n??=a,n===a&&(t===void 0||xr(i,t)<0)&&(t=i))}return t}}),Tr=j({aggregate:e=>{let t=e.rows,n,r,i=0;for(let a=0;a<t.length;a++){let o=e.getValue(t[a]),s=br(o);if(!s||n!==void 0&&s!==n)continue;let c=Sr(o);n===void 0?(n=s,r=o,i=c):c-i>0&&(r=o,i=c)}return r},merge:({subRowResults:e})=>{let t,n;for(let r=0;r<e.length;r++){let i=e[r],a=br(i);a&&i!==void 0&&(n??=a,n===a&&(t===void 0||xr(i,t)>0)&&(t=i))}return t}}),Er=j({aggregate:e=>{let t=e.rows,n,r,i,a=0,o=0;for(let s=0;s<t.length;s++){let c=e.getValue(t[s]),l=br(c);if(!l||n!==void 0&&l!==n)continue;let u=Sr(c);n===void 0?(n=l,r=i=c,a=o=u):(u-a<0&&(r=c,a=u),u-o>0&&(i=c,o=u))}return n===void 0?[void 0,void 0]:[r,i]},merge:({subRowResults:e})=>{let t=[void 0,void 0],n;for(let r=0;r<e.length;r++){let i=e[r],a=i[0],o=i[1],s=br(a);if(s&&a!==void 0&&o!==void 0&&(n??=s,n===s)){if(t[0]===void 0)t=[a,o];else{xr(a,t[0])<0&&(t[0]=a);let e=t[1];(e===void 0||xr(o,e)>0)&&(t[1]=o)}}}return t}}),Dr=j({aggregate:e=>{let t=e.rows,n=0,r=0;for(let i=0;i<t.length;i++){let a=e.getValue(t[i]);if(a==null)continue;let o=typeof a==`number`?a:+a;Number.isNaN(o)||(n++,r+=o)}return n?r/n:void 0}}),Or=j({aggregate:e=>{let t=e.rows,n=[];for(let r=0;r<t.length;r++){let i=e.getValue(t[r]);typeof i==`number`&&n.push(i)}if(!n.length)return;n.sort((e,t)=>e-t);let r=Math.floor(n.length/2);return n.length%2?n[r]:(n[r-1]+n[r])/2}}),kr=j({aggregate:e=>{let t=e.rows,n=new Set;for(let r=0;r<t.length;r++)n.add(e.getValue(t[r]));return Array.from(n)}}),Ar=j({aggregate:e=>{let t=e.rows,n=new Set;for(let r=0;r<t.length;r++)n.add(e.getValue(t[r]));return n.size}}),jr=j({aggregate:({rows:e})=>e.length,merge:({subRowResults:e})=>{let t=0;for(let n=0;n<e.length;n++){let r=e[n];vr(r)&&(t+=r)}return t}}),Mr=j({aggregate:e=>e.rows[0]?e.getValue(e.rows[0]):void 0,merge:({subRowResults:e})=>e[0]}),Nr=j({aggregate:e=>{let t=e.rows[e.rows.length-1];return t?e.getValue(t):void 0},merge:({subRowResults:e})=>e[e.length-1]})})))()}function Fr(){return e=>{let t=e,n=!1,r,i;return me({feature:`columnGroupingFeature`,table:t,fnName:`table.getGroupedRowModel`,memoDeps:()=>[t.atoms.grouping?.get(),t.getPreGroupedRowModel(),t.options.columns],fn:()=>Ir(t),onAfterUpdate:()=>{let e=t.atoms.grouping?.get(),a=t.getPreGroupedRowModel(),o=n&&(e!==r||a!==i);r=e,i=a,n=!0,o&&(Oe(t),ae(t))}})}}function Ir(e){let t=e.getPreGroupedRowModel(),n=e.atoms.grouping?.get();if(!t.rows.length||!n?.length)return Lr(t.rows,0,void 0),t;let r=n.filter(t=>_e(e,t)),i=[],a=S(),o=(t,n=0,s)=>{if(n>=r.length)return t.map(e=>(e.depth=n,i.push(e),a[e.id]=e,e.subRows.length&&(e.subRows=o(e.subRows,n+1,e.id)),e));let c=r[n],l=Rr(e,t,c);return Array.from(l.entries()).map(([t,l],u)=>{let d=`${c}:${t}`;d=s?`${s}>${d}`:d;let f=i.length;i.push(void 0);let p=o(l,n+1,d);p.forEach(e=>{e.parentId=d});let m=Zt(l,1/0),h=ye(e,d,m[0].original,u,n,void 0,s);return Object.assign(h,{groupingColumnId:c,groupingValue:t,subRows:p,leafRows:m,getValue:t=>{let i=r.indexOf(t);if(i!==-1&&i<=n)return oe(h._valuesCache,t)||l[0]&&(h._valuesCache[t]=l[0].getValue(t)??void 0),h._valuesCache[t];let a=h._aggregationValuesCache;if(a&&oe(a,t))return a[t];let o=De(e),s=e.getColumn(t);if(!o||typeof s.getAggregationFns!=`function`)return;let c=h._aggregationValuesCache??=S();return c[t]=o({subRows:p,column:s,groupingRow:h,rows:l,uniqueRows:!0}),c[t]}}),i[f]=h,a[d]=h,h})};return{rows:o(t.rows,0),flatRows:i,rowsById:a}}function Lr(e,t,n){for(let r=0;r<e.length;r++){let i=e[r];i.depth=t,i.parentId=n,i.subRows.length&&Lr(i.subRows,t+1,i.id)}}function Rr(e,t,n){let r=new Map,i=_e(e,n)?.columnDef.getGroupingValue;for(let e=0;e<t.length;e++){let a=t[e],o;if(i){let e=a._groupingValuesCache;e&&oe(e,n)?o=e[n]:e&&(o=e[n]=i(a.original,a.index,a))}else o=a.getValue(n);let s=`${o}`,c=r.get(s);c?c.push(a):r.set(s,[a])}return r}function zr(){return(zr=e((()=>{C(),ce(),le(),cn()})))()}function Br(){return(Br=e((()=>{Pr(),un(),pe(),E(),Object.assign(Me,{count:jr,extent:Er,first:Mr,last:Nr,max:Tr,mean:Dr,median:Or,min:wr,sum:Cr,unique:kr,uniqueCount:Ar}),w(`aggregation`,()=>({rowAggregationFeature:ln,aggregationFns:Me}))})))()}function Vr(){return(Vr=e((()=>{kt(),E(),w(`cellSelection`,()=>({cellSelectionFeature:Ot}))})))()}function Hr(){return(Hr=e((()=>{Wt(),E(),w(`cellSpanning`,()=>({cellSpanningFeature:Ut}))})))()}function Ur(){return(Ur=e((()=>{_r(),hr(),E(),w(`expanding`,()=>({rowExpandingFeature:gr,expandedRowModel:fr()}))})))()}function Wr(){return(Wr=e((()=>{Fn(),zr(),E(),Ur(),w(`grouping`,()=>({columnGroupingFeature:Pn,groupedRowModel:Fr()}))})))()}function Gr(){return(Gr=e((()=>{Ln(),E(),w(`ordering`,()=>({columnOrderingFeature:In}))})))()}function Kr(){return(Kr=e((()=>{Yn(),E(),Ae(),w(`resizing`,()=>({columnResizingFeature:Jn}))})))()}var qr=t({ActionCell:()=>Q,ActionCellDefaultAction:()=>$,Aggregation:()=>vi,BadgeCell:()=>J,Basic:()=>F,CellSelection:()=>ui,ColumnRenaming:()=>Ci,ColumnVisibility:()=>V,CustomTemplate:()=>mi,Dense:()=>H,DetailRows:()=>Ai,DetailRowsMixed:()=>Mi,DetailRowsSlots:()=>ji,EditableCell:()=>pi,EmptyState:()=>gi,EmptyStateFiltered:()=>_i,ExpandableRows:()=>di,Formatters:()=>hi,GroupAggregation:()=>Si,Interactive:()=>I,LinkCell:()=>Y,MeterCell:()=>X,NestedRowGrouping:()=>bi,RatingCell:()=>Z,RowClickExpansion:()=>li,RowClickSelection:()=>B,RowGrouping:()=>yi,RowSelection:()=>z,ServerSide:()=>Vi,SingleGroupColumn:()=>xi,Sortable:()=>R,StickyFooter:()=>G,StickyHeader:()=>W,SubRows:()=>ki,Toolbar:()=>L,Virtualization:()=>U,__namedExportsOrder:()=>Hi,default:()=>ci}),M,Jr,Yr,Xr,Zr,Qr,$r,ei,ti,ni,ri,ii,ai,oi,N,si,P,ci,F,I,L,R,z,B,li,ui,V,H,di,U,W,G,K,fi,q,J,Y,X,Z,Q,$,pi,mi,hi,gi,_i,vi,yi,bi,xi,Si,Ci,wi,Ti,Ei,Di,Oi,ki,Ai,ji,Mi,Ni,Pi,Fi,Ii,Li,Ri,zi,Bi,Vi,Hi;function Ui(){return(Ui=e((()=>{i(),re(),s(),v(),p(),Ce(),Se(),ee(),ie(),Pe(),Br(),Vr(),Hr(),Ur(),Wr(),Gr(),Kr(),{action:M}=__STORYBOOK_MODULE_ACTIONS__,h.define([d,g,l,f,u,_,m]),Jr=`forge-data-table`,Yr=Ee(),Xr=M(`forge-data-table-sort`),Zr=M(`forge-data-table-filter`),Qr=M(`forge-data-table-row-select`),$r=M(`forge-data-table-cell-select`),ei=M(`forge-data-table-row-click`),ti=M(`forge-data-table-column-order`),ni=M(`forge-data-table-column-visibility`),ri=M(`forge-data-table-column-rename`),ii=M(`forge-data-table-grouping`),ai=M(`action-cell-click`),oi=[`columns`,`export`,`filter`,`select`],N=[`!dev`,`!autodocs`],si=0,P={control:!1,table:{disable:!0}},ci={title:`Components/Data Table`,component:Jr,render:e=>{let t=ne(),i=`data-table-${si++}`;return n`
      <div class="forge-data-table-container">
        ${e.toolbar?n`
              <forge-data-table-toolbar table=${i} features=${e.toolbarFeatures.join(`,`)}>
                <span slot="title">Users</span>
              </forge-data-table-toolbar>
            `:r}
        <forge-data-table
          ${te(t)}
          id=${i}
          .data=${e.data}
          .columns=${e.columns}
          ?sortable=${e.sortable}
          ?filterable=${e.filterable}
          ?resizable=${e.resizable}
          ?hideable=${e.hideable}
          ?pinnable=${e.pinnable}
          ?groupable=${e.groupable}
          ?renamable=${e.renamable}
          ?striped=${e.striped}
          ?hover=${e.hover}
          ?dense=${e.dense}
          ?bordered=${e.bordered}
          ?reorderable=${e.reorderable}
          ?always-show-expander-column=${e.alwaysShowExpanderColumn}
          .getSubRows=${e.getSubRows}
          .getRowHasDetail=${e.getRowHasDetail}
          .getRowDetail=${e.getRowDetail}
          .grouping=${e.grouping}
          ?single-group-column=${e.singleGroupColumn}
          ?virtualized=${e.virtualized}
          ?sticky-header=${e.stickyHeader}
          ?sticky-footer=${e.stickyFooter}
          row-selection=${e.rowSelection}
          ?cell-selection=${e.cellSelection}
          ?allow-row-click=${e.allowRowClick}
          ?manual=${e.manual}
          @forge-data-table-sort=${Xr}
          @forge-data-table-filter=${Zr}
          @forge-data-table-row-select=${Qr}
          @forge-data-table-cell-select=${$r}
          @forge-data-table-row-click=${ei}
          @forge-data-table-column-order=${ti}
          @forge-data-table-column-visibility=${ni}
          @forge-data-table-column-rename=${ri}
          @forge-data-table-grouping=${ii}>
          ${Object.entries(e.expandedSlots).map(([e,t])=>n`<div slot=${`expanded:row-${e}`}>${t}</div>`)}
        </forge-data-table>
      </div>
    `},argTypes:{data:{control:`object`},columns:{control:`object`},sortable:{control:`boolean`},filterable:{control:`boolean`},resizable:P,hideable:{control:`boolean`},pinnable:{control:`boolean`},groupable:P,renamable:P,striped:P,hover:{control:`boolean`},dense:{control:`boolean`},bordered:P,reorderable:P,alwaysShowExpanderColumn:P,getSubRows:P,getRowHasDetail:P,getRowDetail:P,expandedSlots:P,grouping:P,singleGroupColumn:P,virtualized:{control:`boolean`},stickyHeader:{control:`boolean`},stickyFooter:{control:`boolean`},rowSelection:{control:`select`,options:[`off`,`single`,`multiple`]},cellSelection:P,allowRowClick:{control:`boolean`},manual:{control:`boolean`},toolbar:{control:`boolean`},toolbarFeatures:{control:`multi-select`,options:oi,if:{arg:`toolbar`}}},args:{data:je,columns:Ne,sortable:!1,filterable:!1,resizable:!1,hideable:!1,pinnable:!1,groupable:!1,renamable:!1,striped:!1,hover:!1,dense:!1,bordered:!1,reorderable:!1,alwaysShowExpanderColumn:!1,getSubRows:void 0,getRowHasDetail:void 0,getRowDetail:void 0,expandedSlots:{},grouping:[],singleGroupColumn:!1,virtualized:!1,stickyHeader:!1,stickyFooter:!1,rowSelection:`off`,cellSelection:!1,allowRowClick:!1,manual:!1,toolbar:!1,toolbarFeatures:oi}},F={args:{}},I={args:{sortable:!0,filterable:!0,hideable:!0,pinnable:!0,hover:!0,rowSelection:`multiple`,allowRowClick:!0}},L={args:{toolbar:!0,sortable:!0}},R={args:{sortable:!0}},z={args:{rowSelection:`multiple`}},B={args:{allowRowClick:!0,rowSelection:`multiple`},parameters:{docs:{description:{story:`Rows that can be selected are clickable: clicking anywhere on the row selects or deselects it, the same as its checkbox. Hover or press a row to see the state layer.`}}}},li={tags:N,args:{allowRowClick:!0,getRowHasDetail:()=>!0},parameters:{docs:{description:{story:"Rows that can expand but not be selected are clickable too: clicking anywhere on the row expands or collapses it, the same as its toggle button. When the table also has `rowSelection`, selecting wins."}}}},ui={tags:N,args:{cellSelection:!0}},V={args:{columns:[{header:`ID`,accessor:`id`},{header:`Name`,accessor:`name`,hidden:!0},{header:`Email`,accessor:`email`},{header:`Status`,accessor:`status`,hideable:!1},{header:`Created Date`,accessor:`createdAt`}]}},H={args:{columns:Ne,dense:!0}},di={tags:N,args:{getRowHasDetail:()=>!0}},U={args:{data:Yr,virtualized:!0},render:e=>n`
    <div style="height: 400px;">
      <forge-data-table
        .data=${e.data}
        .columns=${e.columns}
        ?virtualized=${e.virtualized}
        ?sortable=${e.sortable}
        ?striped=${e.striped}
        ?hover=${e.hover}>
      </forge-data-table>
    </div>
  `},W={args:{stickyHeader:!0}},G={args:{stickyFooter:!0,columns:Ne.map((e,t)=>t===0?{...e,footer:`Footer`}:e)}},K=({args:e,code:t,description:n,language:r=`ts`})=>({args:{data:T,...e},argTypes:{data:{control:!1},columns:{control:!1}},parameters:{docs:{description:{story:n},source:{code:t,language:r}}}}),fi={Active:{text:`Active`,icon:`check_circle`,theme:`success`},"On leave":{text:`On leave`,icon:`pause_circle`,theme:`warning`},Terminated:{text:`Terminated`,icon:`block`,theme:`danger`}},q=(e,t,n={})=>({header:t,accessor:e,...n}),J=K({description:"Use `badgeCell()` to render the value as a `forge-badge`. Pass `badges` to return a config (or an array of them) with `text`, `theme`, `icon` and `strong` for each cell.",args:{columns:[q(`name`,`Name`),q(`department`,`Department`,{cell:we()}),q(`status`,`Status`,{cell:we({badges:({cell:e})=>fi[e.getValue()]})}),q(`rating`,`Highlights`,{id:`highlights`,cell:we({badges:({cell:e})=>{let{rating:t,utilization:n}=e.row.original;return[...t>=4.5?[{text:`Top rated`,theme:`primary`,strong:!0}]:[],...n>=85?[{text:`High utilization`,theme:`tertiary`}]:[]]}})})]},code:`import { badgeCell } from '@tylertech/forge-table';

const columns: ColumnDef<Employee>[] = [
  { header: 'Department', accessor: 'department', cell: badgeCell() },
  {
    header: 'Status',
    accessor: 'status',
    cell: badgeCell({
      badges: ({ cell }) => {
        switch (cell.getValue()) {
          case 'Active':
            return { text: 'Active', icon: 'check_circle', theme: 'success' };
          case 'On leave':
            return { text: 'On leave', icon: 'pause_circle', theme: 'warning' };
          default:
            return { text: 'Terminated', icon: 'block', theme: 'danger' };
        }
      }
    })
  },
  {
    header: 'Highlights',
    accessor: 'rating',
    cell: badgeCell({
      // Return an array to render several badges in one cell
      badges: ({ cell }) => {
        const { rating, utilization } = cell.row.original;
        return [
          ...(rating >= 4.5 ? [{ text: 'Top rated', theme: 'primary', strong: true }] : []),
          ...(utilization >= 85 ? [{ text: 'High utilization', theme: 'tertiary' }] : [])
        ];
      }
    })
  }
];`}),Y=K({description:"Use `linkCell()` to render the value as an anchor. The `type` option adds the `mailto:` or `tel:` prefix, and `text` replaces the visible text with a string or a function of the value.",args:{columns:[q(`name`,`Name`),q(`email`,`Email`,{width:256,cell:ke({type:`email`})}),q(`phone`,`Phone`,{cell:ke({type:`phone`})}),q(`website`,`Website`,{width:256,cell:ke({text:e=>e.replace(/^https?:\/\//,``),target:`_blank`,rel:`noopener noreferrer`})})]},code:`import { linkCell } from '@tylertech/forge-table';

const columns: ColumnDef<Employee>[] = [
  { header: 'Email', accessor: 'email', cell: linkCell({ type: 'email' }) },
  { header: 'Phone', accessor: 'phone', cell: linkCell({ type: 'phone' }) },
  {
    header: 'Website',
    accessor: 'website',
    cell: linkCell({
      text: value => value.replace(/^https?:\\/\\//, ''),
      target: '_blank',
      rel: 'noopener noreferrer'
    })
  }
];`}),X=K({description:"Use `meterCell()` to render the value as a small `forge-meter` with a tooltip. It accepts the meter `min`, `max`, `low`, `high`, `optimum`, `valueMode` and styling properties.",args:{columns:[q(`name`,`Name`),q(`utilization`,`Utilization`,{width:160,cell:Fe({min:0,max:100,low:40,high:75,optimum:100,valueMode:`percentage`})}),q(`salary`,`Salary`,{width:160,cell:Fe({min:0,max:16e4})})]},code:`import { meterCell } from '@tylertech/forge-table';

const columns: ColumnDef<Employee>[] = [
  {
    header: 'Utilization',
    accessor: 'utilization',
    cell: meterCell({ min: 0, max: 100, low: 40, high: 75, optimum: 100, valueMode: 'percentage' })
  },
  { header: 'Salary', accessor: 'salary', cell: meterCell({ min: 0, max: 160000 }) }
];`}),Z=K({description:"Use `ratingCell()` to map the value from the `min`/`max` range onto a row of `steps` stars. In-between values partially fill a star, and a tooltip shows the value.",args:{columns:[q(`name`,`Name`),q(`rating`,`Rating`,{cell:Te({min:0,max:5,steps:5})}),q(`utilization`,`Utilization`,{cell:Te({min:0,max:100,steps:10})})]},code:`import { ratingCell } from '@tylertech/forge-table';

const columns: ColumnDef<Employee>[] = [
  { header: 'Rating', accessor: 'rating', cell: ratingCell({ min: 0, max: 5, steps: 5 }) },
  { header: 'Utilization', accessor: 'utilization', cell: ratingCell({ min: 0, max: 100, steps: 10 }) }
];`}),Q=K({description:"Use `actionCell()` to render buttons in a cell. Each config is an icon button (with a tooltip) by default, or a text button when `type` is `button`. `text` can be a function of the row, and `onClick` receives the TanStack row, the clicked element and the click event.",args:{columns:[q(`name`,`Name`),q(`department`,`Department`),{id:`actions`,header:`Actions`,width:200,align:`end`,cell:xe([{text:e=>`View ${e.original.name}`,icon:`visibility`,onClick:({row:e})=>ai(`view`,e.original)},{text:e=>`Email ${e.original.name}`,icon:`email`,onClick:({row:e})=>ai(`email`,e.original)},{text:`Edit`,icon:`edit`,type:`button`,onClick:({row:e})=>ai(`edit`,e.original)}])}]},code:`import { actionCell } from '@tylertech/forge-table';

const columns: ColumnDef<Employee>[] = [
  {
    id: 'actions',
    header: 'Actions',
    align: 'end',
    cell: actionCell([
      // Icon buttons use \`text\` as their tooltip and accessible label
      { text: row => \`View \${row.original.name}\`, icon: 'visibility', onClick: ({ row }) => view(row.original) },
      { text: row => \`Email \${row.original.name}\`, icon: 'email', onClick: ({ row }) => email(row.original) },
      // Text buttons use \`text\` as their label
      { text: 'Edit', icon: 'edit', type: 'button', onClick: ({ row }) => edit(row.original) }
    ])
  }
];`}),$=K({description:"Set `defaultAction` on a button config to make it the default action of the row. With `allowRowClick` on, clicking anywhere else on the row clicks that button, and the row gets the clickable styles. Only the first button with `defaultAction` is used. Keyboard and screen reader users reach the same action by tabbing to the button.",args:{allowRowClick:!0,columns:[q(`name`,`Name`),q(`department`,`Department`),{id:`actions`,header:`Actions`,width:120,align:`end`,cell:xe([{text:e=>`Edit ${e.original.name}`,icon:`edit`,defaultAction:!0,onClick:({row:e})=>ai(`edit`,e.original)},{text:e=>`Delete ${e.original.name}`,icon:`delete`,onClick:({row:e})=>ai(`delete`,e.original)}])}]},code:`import { actionCell } from '@tylertech/forge-table';

const columns: ColumnDef<Employee>[] = [
  {
    id: 'actions',
    header: 'Actions',
    align: 'end',
    cell: actionCell([
      // Clicking the row clicks this button. Only the first button with \`defaultAction\` is used
      { text: row => \`Edit \${row.original.name}\`, icon: 'edit', defaultAction: true, onClick: ({ row }) => edit(row.original) },
      { text: row => \`Delete \${row.original.name}\`, icon: 'delete', onClick: ({ row }) => remove(row.original) }
    ])
  }
];

table.allowRowClick = true;`}),pi={...K({description:"Set `editable` on a column to render a text input that fills each cell. Editable cells are not selectable and do not trigger row clicks.",args:{columns:[q(`id`,`ID`),q(`name`,`Name`,{editable:!0}),q(`department`,`Department`,{editable:!0})]},code:`const columns: ColumnDef<Employee>[] = [
  { header: 'ID', accessor: 'id' },
  { header: 'Name', accessor: 'name', editable: true },
  { header: 'Department', accessor: 'department', editable: true }
];`}),tags:N},mi=K({description:"A `cell` function receives the TanStack cell context (`table`, `column`, `row`, `cell`, `getValue()` and `renderValue()`) and returns a string, an element or a Lit template. Set `useTemplateSlot` to render the result in the light DOM of the table instead of its shadow DOM, which lets document styles reach it.",args:{columns:[q(`name`,`Name`,{cell:({getValue:e})=>{let t=document.createElement(`strong`);return t.textContent=String(e()),t}}),q(`salary`,`Salary tier`,{id:`tier`,cell:({getValue:e})=>e()>=12e4?`Senior`:`Standard`}),q(`department`,`Department`,{useTemplateSlot:!0,stopRowClickPropagation:!0,cell:({getValue:e})=>{let t=document.createElement(`forge-button`);return t.variant=`outlined`,t.textContent=String(e()),t.addEventListener(`click`,()=>ai(`department`,e())),t}})]},code:`const columns: ColumnDef<Employee>[] = [
  {
    header: 'Name',
    accessor: 'name',
    cell: ({ getValue }) => {
      const strong = document.createElement('strong');
      strong.textContent = String(getValue());
      return strong;
    }
  },
  {
    id: 'tier',
    header: 'Salary tier',
    accessor: 'salary',
    cell: ({ getValue }) => (getValue() >= 120000 ? 'Senior' : 'Standard')
  },
  {
    // Rendered into the light DOM of the table
    header: 'Department',
    accessor: 'department',
    useTemplateSlot: true,
    stopRowClickPropagation: true,
    cell: ({ getValue }) => {
      const button = document.createElement('forge-button');
      button.variant = 'outlined';
      button.textContent = String(getValue());
      return button;
    }
  }
];`}),hi=K({description:"Set `format` to a `NumberFormatter`, `CurrencyFormatter` or `DateFormatter` from `@tylertech/forge-core`. Sorting and filtering use the formatted text. To build a value from the whole row, give the column a function `accessor`. Columns that use a number or currency formatter are right-aligned unless `align` is set, and the formatted text is what the CSV export and print use.",args:{columns:[q(`name`,`Name`,{accessor:e=>`${e.name} (${e.department})`,id:`name`,width:256}),q(`salary`,`Salary`,{format:new o}),q(`salary`,`Salary (EUR)`,{id:`salary-eur`,format:new o({locale:`de-DE`,currency:`EUR`})}),q(`salary`,`Salary (compact)`,{id:`salary-compact`,format:new c({notation:`compact`,maximumFractionDigits:1})}),q(`bonusRate`,`Bonus`,{format:new c({percentage:!0,minimumFractionDigits:1})}),q(`hireDate`,`Hire date`,{format:new a({pattern:`MMM d, yyyy`,timeZone:`UTC`})})]},code:`import { CurrencyFormatter, DateFormatter, NumberFormatter } from '@tylertech/forge-core';

const columns: ColumnDef<Employee>[] = [
  // A function accessor receives the whole row
  { id: 'name', header: 'Name', accessor: row => \`\${row.name} (\${row.department})\` },
  { header: 'Salary', accessor: 'salary', format: new CurrencyFormatter() },
  {
    id: 'salary-eur',
    header: 'Salary (EUR)',
    accessor: 'salary',
    format: new CurrencyFormatter({ locale: 'de-DE', currency: 'EUR' })
  },
  {
    id: 'salary-compact',
    header: 'Salary (compact)',
    accessor: 'salary',
    format: new NumberFormatter({ notation: 'compact', maximumFractionDigits: 1 })
  },
  { header: 'Bonus', accessor: 'bonusRate', format: new NumberFormatter({ percentage: true, minimumFractionDigits: 1 }) },
  { header: 'Hire date', accessor: 'hireDate', format: new DateFormatter({ pattern: 'MMM d, yyyy', timeZone: 'UTC' }) }
];`}),gi=K({description:`A table without rows shows an empty state message.`,args:{data:[],columns:[q(`name`,`Name`),q(`department`,`Department`),q(`status`,`Status`)]},code:`const columns: ColumnDef<Employee>[] = [
  { header: 'Name', accessor: 'name' },
  { header: 'Department', accessor: 'department' },
  { header: 'Status', accessor: 'status' }
];

table.data = [];
table.columns = columns;`}),_i={...K({description:`When a filter removes every row, the empty state says so and offers a **Clear filters** button that restores the rows. This story types a filter that matches nothing.`,args:{filterable:!0,columns:[q(`name`,`Name`),q(`department`,`Department`),q(`status`,`Status`)]},code:`const columns: ColumnDef<Employee>[] = [
  { header: 'Name', accessor: 'name' },
  { header: 'Department', accessor: 'department' },
  { header: 'Status', accessor: 'status' }
];

table.filterable = true;
table.columns = columns;`}),play:async({canvasElement:e})=>{let t=e.querySelector(`forge-data-table`);await t?.updateComplete;let n=t?.shadowRoot?.querySelector(`.filter-container input`);n&&(n.value=`no matching name`,n.dispatchEvent(new Event(`input`,{bubbles:!0,composed:!0})))}},vi={...K({description:"Set `aggregate` on a column to show the result in the footer. These columns use the numeric aggregations: `sum`, `mean`, `median`, `min`, `max` and `extent`. Aggregates are calculated over the filtered rows, so filter the table to see them update. A column with a `Formatter` aggregates the raw value, then formats the result.",args:{filterable:!0,columns:[q(`name`,`Name`,{footer:`Totals`}),q(`salary`,`Salary (sum)`,{id:`salary-sum`,aggregate:`sum`,format:new o}),q(`salary`,`Salary (mean)`,{id:`salary-mean`,aggregate:`mean`,format:new o}),q(`salary`,`Salary (median)`,{id:`salary-median`,aggregate:`median`,format:new o}),q(`rating`,`Rating (min)`,{id:`rating-min`,aggregate:`min`}),q(`rating`,`Rating (max)`,{id:`rating-max`,aggregate:`max`}),q(`utilization`,`Utilization (extent)`,{aggregate:`extent`,format:new c({maximumFractionDigits:0})})]},code:`import { CurrencyFormatter, NumberFormatter } from '@tylertech/forge-core';

const columns: ColumnDef<Employee>[] = [
  // A string footer is shown as-is
  { header: 'Name', accessor: 'name', footer: 'Totals' },
  { id: 'salary-sum', header: 'Salary (sum)', accessor: 'salary', aggregate: 'sum', format: new CurrencyFormatter() },
  { id: 'salary-mean', header: 'Salary (mean)', accessor: 'salary', aggregate: 'mean', format: new CurrencyFormatter() },
  { id: 'salary-median', header: 'Salary (median)', accessor: 'salary', aggregate: 'median', format: new CurrencyFormatter() },
  { id: 'rating-min', header: 'Rating (min)', accessor: 'rating', aggregate: 'min' },
  { id: 'rating-max', header: 'Rating (max)', accessor: 'rating', aggregate: 'max' },
  // \`extent\` shows the range from the lowest to the highest value
  { header: 'Utilization (extent)', accessor: 'utilization', aggregate: 'extent', format: new NumberFormatter({ maximumFractionDigits: 0 }) }
];`}),tags:N},yi={...K({description:"Set `grouping` to the ids of the columns to group the rows by. Each group is a collapsed row with a toggle, the group name and the number of rows in it. The grouped column moves to the start of the table, and its cells are empty in the rows of the group. Set `groupable` on a column definition to add a **Group** action to its column menu, which groups or ungroups by that column and fires `forge-data-table-grouping`.",args:{sortable:!0,grouping:[`department`],columns:[q(`name`,`Name`,{groupable:!0}),q(`department`,`Department`,{groupable:!0}),q(`status`,`Status`,{groupable:!0}),q(`salary`,`Salary`,{format:new o}),q(`hireDate`,`Hire date`,{format:new a,groupable:!0})]},code:`const columns: ColumnDef<Employee>[] = [
  { header: 'Name', accessor: 'name', groupable: true },
  { header: 'Department', accessor: 'department', groupable: true },
  { header: 'Status', accessor: 'status', groupable: true },
  { header: 'Salary', accessor: 'salary', format: new CurrencyFormatter() },
  { header: 'Hire date', accessor: 'hireDate', format: new DateFormatter(), groupable: true }
];

// Group by the id of a column. A column without an \`id\` uses its \`accessor\`.
table.grouping = ['department'];

table.addEventListener('forge-data-table-grouping', ({ detail }) => {
  console.log(detail); // ['department']
});`}),tags:N},bi={...K({description:"Group by more than one column to nest the groups, in the order of the ids. With multiple row selection, a group row has a checkbox that selects every row in the group, including the rows of nested groups. It is indeterminate when only some of them are selected. Only columns that set `groupable` get the **Group** action.",args:{rowSelection:`multiple`,grouping:[`department`,`status`],columns:[q(`name`,`Name`,{groupable:!0}),q(`department`,`Department`,{groupable:!0}),q(`status`,`Status`,{groupable:!0}),q(`salary`,`Salary`,{format:new o})]},code:`const columns: ColumnDef<Employee>[] = [
  { header: 'Name', accessor: 'name', groupable: true },
  { header: 'Department', accessor: 'department', groupable: true },
  { header: 'Status', accessor: 'status', groupable: true },
  { header: 'Salary', accessor: 'salary', format: new CurrencyFormatter() }
];

table.rowSelection = 'multiple';
table.grouping = ['department', 'status'];`}),tags:N},xi={...K({description:"Set `singleGroupColumn` to show the grouped columns in one column labelled **Groups** instead of in their own columns. Each group row shows its toggle, label and row count there, nested groups are indented by depth, and the cells in data rows are empty. The column is not shown while nothing is grouped, and the export and print still include the grouped columns.",args:{singleGroupColumn:!0,rowSelection:`multiple`,grouping:[`department`,`status`],columns:[q(`name`,`Name`,{groupable:!0}),q(`department`,`Department`,{groupable:!0}),q(`status`,`Status`,{groupable:!0}),q(`salary`,`Salary`,{format:new o})]},code:`table.singleGroupColumn = true;
table.grouping = ['department', 'status'];`}),tags:N},Si={...K({description:"A group row shows the aggregate of its rows in each column that sets `aggregate`, calculated with the same function as the footer, which still totals every row. Aggregates of nested groups combine their rows. A column with a `Formatter` aggregates the raw value, then formats the result.",args:{grouping:[`department`],columns:[q(`name`,`Name`,{groupable:!0}),q(`department`,`Department`,{footer:`All employees`,groupable:!0}),q(`salary`,`Salary (sum)`,{id:`salary-sum`,aggregate:`sum`,format:new o}),q(`salary`,`Salary (mean)`,{id:`salary-mean`,aggregate:`mean`,format:new o}),q(`rating`,`Rating (mean)`,{aggregate:`mean`}),q(`utilization`,`Utilization (extent)`,{aggregate:`extent`,format:new c({maximumFractionDigits:0})}),q(`status`,`Status`,{aggregate:`uniqueCount`,groupable:!0})]},code:`import { CurrencyFormatter, NumberFormatter } from '@tylertech/forge-core';

const columns: ColumnDef<Employee>[] = [
  { header: 'Name', accessor: 'name', groupable: true },
  // A string footer is shown as-is. The grouped column is first, so its footer is too.
  { header: 'Department', accessor: 'department', footer: 'All employees', groupable: true },
  { id: 'salary-sum', header: 'Salary (sum)', accessor: 'salary', aggregate: 'sum', format: new CurrencyFormatter() },
  { id: 'salary-mean', header: 'Salary (mean)', accessor: 'salary', aggregate: 'mean', format: new CurrencyFormatter() },
  { header: 'Rating (mean)', accessor: 'rating', aggregate: 'mean' },
  { header: 'Utilization (extent)', accessor: 'utilization', aggregate: 'extent', format: new NumberFormatter({ maximumFractionDigits: 0 }) },
  // The number of different statuses in each group
  { header: 'Status', accessor: 'status', aggregate: 'uniqueCount', groupable: true }
];

table.grouping = ['department'];`}),tags:N},Ci={...K({description:"Set `renamable` on a column to let users rename its header. Choose **Rename** from the column menu, or double-click the header text. Press Enter or move focus away to save, or Escape to cancel. Renames do not change the `columns` you provide, and the table fires `forge-data-table-column-rename` for each one.",args:{columns:[q(`id`,`ID`),q(`name`,`Name`,{renamable:!0}),q(`department`,`Department`,{renamable:!0}),q(`status`,`Status`,{renamable:!0}),q(`salary`,`Salary`,{format:new o})]},code:`const columns: ColumnDef<Employee>[] = [
  { header: 'ID', accessor: 'id' },
  { header: 'Name', accessor: 'name', renamable: true },
  { header: 'Department', accessor: 'department', renamable: true },
  { header: 'Status', accessor: 'status', renamable: true },
  { header: 'Salary', accessor: 'salary' }
];

table.addEventListener('forge-data-table-column-rename', ({ detail }) => {
  console.log(detail.columnId, detail.header);
});`}),tags:N},wi=(e,t)=>({...e,reports:t}),Ti=[wi(T[0],[T[3]]),T[1],wi(T[2],[T[6]]),wi(T[4],[T[7]]),T[5]],Ei=[q(`name`,`Name`),q(`department`,`Department`),q(`status`,`Status`),q(`hireDate`,`Hire date`,{format:new a})],Di=e=>{let t=document.createElement(`p`);return t.textContent=`${e.name} joined ${e.department} on ${e.hireDate} and can be reached at ${e.email}.`,t},Oi=e=>n`
  <p style="margin: 0;">${e.name} joined ${e.department} on ${e.hireDate} and can be reached at ${e.email}.</p>
`,ki={...K({description:"Set `getSubRows` to return the child rows of a row, or `undefined` when it has none. A row that has sub rows gets a toggle, and expanding it shows its sub rows as ordinary rows right after it. Rows without sub rows get no toggle.",args:{data:Ti,columns:Ei,getSubRows:e=>e.reports},code:`interface Employee {
  name: string;
  // ...
  reports?: Employee[];
}

table.getSubRows = (row: Employee) => row.reports;`}),tags:N},Ai={...K({description:"Set `getRowHasDetail` to choose which rows have a detail row, and `getRowDetail` to create its content. The detail is a single full-width row below the expanded row. `getRowDetail` is called once when the row is expanded, and the element it returns is kept until the row is collapsed. Here, terminated employees have no detail and no toggle.",args:{columns:Ei,getRowHasDetail:e=>e.status!==`Terminated`,getRowDetail:Di},code:`table.getRowHasDetail = (row: Employee) => row.status !== 'Terminated';
table.getRowDetail = (row: Employee) => {
  const detail = document.createElement('p');
  detail.textContent = \`\${row.name} joined \${row.department} on \${row.hireDate}.\`;
  return detail;
};`}),tags:N},ji={...K({description:"Detail content can also be written as markup. Put an element in the `expanded:row-<id>` slot of the table, where `<id>` is the id of the row (the index of the row in the data, unless the table uses another row id). The element stays in your own DOM, so your styles, templates and event handlers apply to it. A row without slotted content does not expand unless `getRowHasDetail` returns `true` for it.",args:{columns:Ei,expandedSlots:Object.fromEntries(T.map((e,t)=>[String(t),Oi(e)]))},language:`html`,code:`<forge-data-table>
  <p slot="expanded:row-0">John Doe joined Engineering on 2019-03-11.</p>
  <p slot="expanded:row-1">Jane Smith joined Design on 2020-07-27.</p>
  <p slot="expanded:row-2">Bob Johnson joined Sales on 2017-11-02.</p>
</forge-data-table>`}),tags:N},Mi={...K({description:"A row with content in its `expanded:row-<id>` slot can always expand, whatever `getRowHasDetail` returns for it, so the two ways of providing detail content can be combined. Here, `getRowHasDetail` and `getRowDetail` provide the detail of Engineering employees, and Jane Smith and Charlie Wilson have slotted content. Every other row has neither, so it does not expand. When a row has both, `getRowDetail` is used. The table notices slotted content being added or removed, so toggles appear and disappear with it.",args:{columns:Ei,getRowHasDetail:e=>e.department===`Engineering`,getRowDetail:Di,expandedSlots:{1:Oi(T[1]),4:Oi(T[4])}},language:`html`,code:`<forge-data-table>
  <p slot="expanded:row-1">Jane Smith joined Design on 2020-07-27.</p>
  <p slot="expanded:row-4">Charlie Wilson joined Support on 2022-05-09.</p>
</forge-data-table>

<script>
  // Programmatic detail for Engineering. Rows with slotted content expand too.
  table.getRowHasDetail = (row) => row.department === 'Engineering';
  table.getRowDetail = (row) => {
    const detail = document.createElement('p');
    detail.textContent = \`\${row.name} joined \${row.department} on \${row.hireDate}.\`;
    return detail;
  };
<\/script>`}),tags:N},Ni=250,Pi=600,Fi=10,Ii=300,Li=Ee(Ni),Ri=Ne,zi=async({sorting:e,globalFilter:t,pageIndex:n,pageSize:r})=>{await new Promise(e=>setTimeout(e,Pi));let i=t.toLowerCase(),a=Li.filter(e=>!i||[e.name,e.email,e.status].some(e=>e.toLowerCase().includes(i))),o=[...a].sort((t,n)=>{for(let{id:r,desc:i}of e){let e=t[r],a=n[r],o=typeof e==`number`&&typeof a==`number`?e-a:String(e).localeCompare(String(a),void 0,{numeric:!0});if(o!==0)return i?-o:o}return 0}),s=n*r;return{rows:o.slice(s,s+r),total:a.length}},Bi=async({sorting:e,globalFilter:t,pagination:n,signal:r})=>{let{rows:i,total:a}=await zi({sorting:e,globalFilter:t,...n});return r.throwIfAborted(),{data:i,rowCount:a}},Vi={argTypes:Object.fromEntries(Object.keys(ci.argTypes??{}).map(e=>[e,{control:!1}])),render:()=>{let e=`data-table-${si++}`;return n`
      <div class="forge-data-table-container">
        <forge-data-table-search table=${e} debounce=${Ii}></forge-data-table-search>
        <forge-data-table id=${e} sortable paginate .loadData=${Bi} .columns=${Ri} .getRowId=${e=>String(e.id)}>
          <forge-paginator slot="paginator" page-size=${Fi}></forge-paginator>
        </forge-data-table>
      </div>
    `},parameters:{docs:{description:{story:"Set `loadData` to let the table ask for its rows. It is called when the table first has it and whenever the sorting, filters or page change, with the `sorting`, `columnFilters`, `globalFilter` and `pagination` the user chose, and returns (or resolves with) the rows as `data`, and optionally `rowCount`. The table becomes manual, sets `busy` while it waits, ignores a result that a newer call replaced (and aborts that call's `signal`), and dispatches `forge-data-table-load-error` and keeps its rows when it fails. Changes made in the same task, such as a sort and the return to the first page, are one call. Set `getRowId` so selection and expansion survive a new page, and `debounce` on the search so it does not load on every keystroke. Call `reload()` to load again. The sort, filter and pagination events are still dispatched, for apps that prefer to fetch themselves."},source:{language:`ts`,code:`table.getRowId = (row: User) => String(row.id);
table.loadData = async ({ sorting, columnFilters, globalFilter, pagination, signal }) => {
  const response = await fetch(\`/api/users?\${toQueryString({ sorting, columnFilters, globalFilter, pagination })}\`, { signal });
  const { rows, total } = await response.json();
  return { data: rows, rowCount: total };
};`}}}},F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
  args: {}
}`,...F.parameters?.docs?.source}}},I.parameters={...I.parameters,docs:{...I.parameters?.docs,source:{originalSource:`{
  args: {
    sortable: true,
    filterable: true,
    hideable: true,
    pinnable: true,
    hover: true,
    rowSelection: 'multiple',
    allowRowClick: true
  }
}`,...I.parameters?.docs?.source}}},L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`{
  args: {
    toolbar: true,
    sortable: true
  }
}`,...L.parameters?.docs?.source}}},R.parameters={...R.parameters,docs:{...R.parameters?.docs,source:{originalSource:`{
  args: {
    sortable: true
  }
}`,...R.parameters?.docs?.source}}},z.parameters={...z.parameters,docs:{...z.parameters?.docs,source:{originalSource:`{
  args: {
    rowSelection: 'multiple'
  }
}`,...z.parameters?.docs?.source}}},B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{
  args: {
    allowRowClick: true,
    rowSelection: 'multiple'
  },
  parameters: {
    docs: {
      description: {
        story: 'Rows that can be selected are clickable: clicking anywhere on the row selects or deselects it, the same as its checkbox. Hover or press a row to see the state layer.'
      }
    }
  }
}`,...B.parameters?.docs?.source}}},li.parameters={...li.parameters,docs:{...li.parameters?.docs,source:{originalSource:`{
  tags: UNRELEASED_STORY_TAGS,
  args: {
    allowRowClick: true,
    getRowHasDetail: () => true
  },
  parameters: {
    docs: {
      description: {
        story: 'Rows that can expand but not be selected are clickable too: clicking anywhere on the row expands or collapses it, the same as its toggle button. When the table also has \`rowSelection\`, selecting wins.'
      }
    }
  }
}`,...li.parameters?.docs?.source}}},ui.parameters={...ui.parameters,docs:{...ui.parameters?.docs,source:{originalSource:`{
  tags: UNRELEASED_STORY_TAGS,
  args: {
    cellSelection: true
  }
}`,...ui.parameters?.docs?.source}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  args: {
    columns: [{
      header: 'ID',
      accessor: 'id'
    }, {
      header: 'Name',
      accessor: 'name',
      hidden: true
    }, {
      header: 'Email',
      accessor: 'email'
    }, {
      header: 'Status',
      accessor: 'status',
      hideable: false
    }, {
      header: 'Created Date',
      accessor: 'createdAt'
    }]
  }
}`,...V.parameters?.docs?.source}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
  args: {
    columns: sampleDataColumns,
    dense: true
  }
}`,...H.parameters?.docs?.source}}},di.parameters={...di.parameters,docs:{...di.parameters?.docs,source:{originalSource:`{
  tags: UNRELEASED_STORY_TAGS,
  args: {
    getRowHasDetail: () => true
  }
}`,...di.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
  args: {
    data: largeDataset,
    virtualized: true
  },
  render: args => html\`
    <div style="height: 400px;">
      <forge-data-table
        .data=\${args.data}
        .columns=\${args.columns}
        ?virtualized=\${args.virtualized}
        ?sortable=\${args.sortable}
        ?striped=\${args.striped}
        ?hover=\${args.hover}>
      </forge-data-table>
    </div>
  \`
}`,...U.parameters?.docs?.source}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  args: {
    stickyHeader: true
  }
}`,...W.parameters?.docs?.source}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  args: {
    stickyFooter: true,
    columns: sampleDataColumns.map((column, index) => index === 0 ? {
      ...column,
      footer: 'Footer'
    } : column)
  }
}`,...G.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`exampleStory({
  description: 'Use \`badgeCell()\` to render the value as a \`forge-badge\`. Pass \`badges\` to return a config (or an array of them) with \`text\`, \`theme\`, \`icon\` and \`strong\` for each cell.',
  args: {
    columns: [employeeColumn('name', 'Name'), employeeColumn('department', 'Department', {
      cell: badgeCell()
    }), employeeColumn('status', 'Status', {
      cell: badgeCell({
        badges: ({
          cell
        }) => STATUS_BADGES[cell.getValue() as EmployeeStatus]
      })
    }), employeeColumn('rating', 'Highlights', {
      id: 'highlights',
      cell: badgeCell({
        badges: ({
          cell
        }) => {
          const {
            rating,
            utilization
          } = cell.row.original as EmployeeData;
          return [...(rating >= 4.5 ? [{
            text: 'Top rated',
            theme: 'primary' as const,
            strong: true
          }] : []), ...(utilization >= 85 ? [{
            text: 'High utilization',
            theme: 'tertiary' as const
          }] : [])];
        }
      })
    })]
  },
  code: \`import { badgeCell } from '@tylertech/forge-table';

const columns: ColumnDef<Employee>[] = [
  { header: 'Department', accessor: 'department', cell: badgeCell() },
  {
    header: 'Status',
    accessor: 'status',
    cell: badgeCell({
      badges: ({ cell }) => {
        switch (cell.getValue()) {
          case 'Active':
            return { text: 'Active', icon: 'check_circle', theme: 'success' };
          case 'On leave':
            return { text: 'On leave', icon: 'pause_circle', theme: 'warning' };
          default:
            return { text: 'Terminated', icon: 'block', theme: 'danger' };
        }
      }
    })
  },
  {
    header: 'Highlights',
    accessor: 'rating',
    cell: badgeCell({
      // Return an array to render several badges in one cell
      badges: ({ cell }) => {
        const { rating, utilization } = cell.row.original;
        return [
          ...(rating >= 4.5 ? [{ text: 'Top rated', theme: 'primary', strong: true }] : []),
          ...(utilization >= 85 ? [{ text: 'High utilization', theme: 'tertiary' }] : [])
        ];
      }
    })
  }
];\`
})`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`exampleStory({
  description: 'Use \`linkCell()\` to render the value as an anchor. The \`type\` option adds the \`mailto:\` or \`tel:\` prefix, and \`text\` replaces the visible text with a string or a function of the value.',
  args: {
    columns: [employeeColumn('name', 'Name'), employeeColumn('email', 'Email', {
      width: 256,
      cell: linkCell({
        type: 'email'
      })
    }), employeeColumn('phone', 'Phone', {
      cell: linkCell({
        type: 'phone'
      })
    }), employeeColumn('website', 'Website', {
      width: 256,
      cell: linkCell({
        text: value => value.replace(/^https?:\\/\\//, ''),
        target: '_blank',
        rel: 'noopener noreferrer'
      })
    })]
  },
  code: \`import { linkCell } from '@tylertech/forge-table';

const columns: ColumnDef<Employee>[] = [
  { header: 'Email', accessor: 'email', cell: linkCell({ type: 'email' }) },
  { header: 'Phone', accessor: 'phone', cell: linkCell({ type: 'phone' }) },
  {
    header: 'Website',
    accessor: 'website',
    cell: linkCell({
      text: value => value.replace(/^https?:\\\\/\\\\//, ''),
      target: '_blank',
      rel: 'noopener noreferrer'
    })
  }
];\`
})`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`exampleStory({
  description: 'Use \`meterCell()\` to render the value as a small \`forge-meter\` with a tooltip. It accepts the meter \`min\`, \`max\`, \`low\`, \`high\`, \`optimum\`, \`valueMode\` and styling properties.',
  args: {
    columns: [employeeColumn('name', 'Name'), employeeColumn('utilization', 'Utilization', {
      width: 160,
      cell: meterCell({
        min: 0,
        max: 100,
        low: 40,
        high: 75,
        optimum: 100,
        valueMode: 'percentage'
      })
    }), employeeColumn('salary', 'Salary', {
      width: 160,
      cell: meterCell({
        min: 0,
        max: 160000
      })
    })]
  },
  code: \`import { meterCell } from '@tylertech/forge-table';

const columns: ColumnDef<Employee>[] = [
  {
    header: 'Utilization',
    accessor: 'utilization',
    cell: meterCell({ min: 0, max: 100, low: 40, high: 75, optimum: 100, valueMode: 'percentage' })
  },
  { header: 'Salary', accessor: 'salary', cell: meterCell({ min: 0, max: 160000 }) }
];\`
})`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`exampleStory({
  description: 'Use \`ratingCell()\` to map the value from the \`min\`/\`max\` range onto a row of \`steps\` stars. In-between values partially fill a star, and a tooltip shows the value.',
  args: {
    columns: [employeeColumn('name', 'Name'), employeeColumn('rating', 'Rating', {
      cell: ratingCell({
        min: 0,
        max: 5,
        steps: 5
      })
    }), employeeColumn('utilization', 'Utilization', {
      cell: ratingCell({
        min: 0,
        max: 100,
        steps: 10
      })
    })]
  },
  code: \`import { ratingCell } from '@tylertech/forge-table';

const columns: ColumnDef<Employee>[] = [
  { header: 'Rating', accessor: 'rating', cell: ratingCell({ min: 0, max: 5, steps: 5 }) },
  { header: 'Utilization', accessor: 'utilization', cell: ratingCell({ min: 0, max: 100, steps: 10 }) }
];\`
})`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`exampleStory({
  description: 'Use \`actionCell()\` to render buttons in a cell. Each config is an icon button (with a tooltip) by default, or a text button when \`type\` is \`button\`. \`text\` can be a function of the row, and \`onClick\` receives the TanStack row, the clicked element and the click event.',
  args: {
    columns: [employeeColumn('name', 'Name'), employeeColumn('department', 'Department'), {
      id: 'actions',
      header: 'Actions',
      width: 200,
      align: 'end',
      cell: actionCell([{
        text: row => \`View \${row.original.name}\`,
        icon: 'visibility',
        onClick: ({
          row
        }) => actionCellClickAction('view', row.original)
      }, {
        text: row => \`Email \${row.original.name}\`,
        icon: 'email',
        onClick: ({
          row
        }) => actionCellClickAction('email', row.original)
      }, {
        text: 'Edit',
        icon: 'edit',
        type: 'button',
        onClick: ({
          row
        }) => actionCellClickAction('edit', row.original)
      }])
    }]
  },
  code: \`import { actionCell } from '@tylertech/forge-table';

const columns: ColumnDef<Employee>[] = [
  {
    id: 'actions',
    header: 'Actions',
    align: 'end',
    cell: actionCell([
      // Icon buttons use \\\`text\\\` as their tooltip and accessible label
      { text: row => \\\`View \\\${row.original.name}\\\`, icon: 'visibility', onClick: ({ row }) => view(row.original) },
      { text: row => \\\`Email \\\${row.original.name}\\\`, icon: 'email', onClick: ({ row }) => email(row.original) },
      // Text buttons use \\\`text\\\` as their label
      { text: 'Edit', icon: 'edit', type: 'button', onClick: ({ row }) => edit(row.original) }
    ])
  }
];\`
})`,...Q.parameters?.docs?.source}}},$.parameters={...$.parameters,docs:{...$.parameters?.docs,source:{originalSource:`exampleStory({
  description: 'Set \`defaultAction\` on a button config to make it the default action of the row. With \`allowRowClick\` on, clicking anywhere else on the row clicks that button, and the row gets the clickable styles. Only the first button with \`defaultAction\` is used. Keyboard and screen reader users reach the same action by tabbing to the button.',
  args: {
    allowRowClick: true,
    columns: [employeeColumn('name', 'Name'), employeeColumn('department', 'Department'), {
      id: 'actions',
      header: 'Actions',
      width: 120,
      align: 'end',
      cell: actionCell([{
        text: row => \`Edit \${row.original.name}\`,
        icon: 'edit',
        defaultAction: true,
        onClick: ({
          row
        }) => actionCellClickAction('edit', row.original)
      }, {
        text: row => \`Delete \${row.original.name}\`,
        icon: 'delete',
        onClick: ({
          row
        }) => actionCellClickAction('delete', row.original)
      }])
    }]
  },
  code: \`import { actionCell } from '@tylertech/forge-table';

const columns: ColumnDef<Employee>[] = [
  {
    id: 'actions',
    header: 'Actions',
    align: 'end',
    cell: actionCell([
      // Clicking the row clicks this button. Only the first button with \\\`defaultAction\\\` is used
      { text: row => \\\`Edit \\\${row.original.name}\\\`, icon: 'edit', defaultAction: true, onClick: ({ row }) => edit(row.original) },
      { text: row => \\\`Delete \\\${row.original.name}\\\`, icon: 'delete', onClick: ({ row }) => remove(row.original) }
    ])
  }
];

table.allowRowClick = true;\`
})`,...$.parameters?.docs?.source}}},pi.parameters={...pi.parameters,docs:{...pi.parameters?.docs,source:{originalSource:`{
  ...exampleStory({
    description: 'Set \`editable\` on a column to render a text input that fills each cell. Editable cells are not selectable and do not trigger row clicks.',
    args: {
      columns: [employeeColumn('id', 'ID'), employeeColumn('name', 'Name', {
        editable: true
      }), employeeColumn('department', 'Department', {
        editable: true
      })]
    },
    code: \`const columns: ColumnDef<Employee>[] = [
  { header: 'ID', accessor: 'id' },
  { header: 'Name', accessor: 'name', editable: true },
  { header: 'Department', accessor: 'department', editable: true }
];\`
  }),
  tags: UNRELEASED_STORY_TAGS
}`,...pi.parameters?.docs?.source}}},mi.parameters={...mi.parameters,docs:{...mi.parameters?.docs,source:{originalSource:`exampleStory({
  description: 'A \`cell\` function receives the TanStack cell context (\`table\`, \`column\`, \`row\`, \`cell\`, \`getValue()\` and \`renderValue()\`) and returns a string, an element or a Lit template. Set \`useTemplateSlot\` to render the result in the light DOM of the table instead of its shadow DOM, which lets document styles reach it.',
  args: {
    columns: [employeeColumn('name', 'Name', {
      cell: ({
        getValue
      }) => {
        const strong = document.createElement('strong');
        strong.textContent = String(getValue());
        return strong;
      }
    }), employeeColumn('salary', 'Salary tier', {
      id: 'tier',
      cell: ({
        getValue
      }) => getValue() as number >= 120000 ? 'Senior' : 'Standard'
    }), employeeColumn('department', 'Department', {
      useTemplateSlot: true,
      stopRowClickPropagation: true,
      cell: ({
        getValue
      }) => {
        const button = document.createElement('forge-button');
        button.variant = 'outlined';
        button.textContent = String(getValue());
        button.addEventListener('click', () => actionCellClickAction('department', getValue()));
        return button;
      }
    })]
  },
  code: \`const columns: ColumnDef<Employee>[] = [
  {
    header: 'Name',
    accessor: 'name',
    cell: ({ getValue }) => {
      const strong = document.createElement('strong');
      strong.textContent = String(getValue());
      return strong;
    }
  },
  {
    id: 'tier',
    header: 'Salary tier',
    accessor: 'salary',
    cell: ({ getValue }) => (getValue() >= 120000 ? 'Senior' : 'Standard')
  },
  {
    // Rendered into the light DOM of the table
    header: 'Department',
    accessor: 'department',
    useTemplateSlot: true,
    stopRowClickPropagation: true,
    cell: ({ getValue }) => {
      const button = document.createElement('forge-button');
      button.variant = 'outlined';
      button.textContent = String(getValue());
      return button;
    }
  }
];\`
})`,...mi.parameters?.docs?.source}}},hi.parameters={...hi.parameters,docs:{...hi.parameters?.docs,source:{originalSource:`exampleStory({
  description: 'Set \`format\` to a \`NumberFormatter\`, \`CurrencyFormatter\` or \`DateFormatter\` from \`@tylertech/forge-core\`. Sorting and filtering use the formatted text. To build a value from the whole row, give the column a function \`accessor\`. Columns that use a number or currency formatter are right-aligned unless \`align\` is set, and the formatted text is what the CSV export and print use.',
  args: {
    columns: [employeeColumn('name', 'Name', {
      accessor: row => \`\${row.name} (\${row.department})\`,
      id: 'name',
      width: 256
    }), employeeColumn('salary', 'Salary', {
      format: new CurrencyFormatter()
    }), employeeColumn('salary', 'Salary (EUR)', {
      id: 'salary-eur',
      format: new CurrencyFormatter({
        locale: 'de-DE',
        currency: 'EUR'
      })
    }), employeeColumn('salary', 'Salary (compact)', {
      id: 'salary-compact',
      format: new NumberFormatter({
        notation: 'compact',
        maximumFractionDigits: 1
      })
    }), employeeColumn('bonusRate', 'Bonus', {
      format: new NumberFormatter({
        percentage: true,
        minimumFractionDigits: 1
      })
    }), employeeColumn('hireDate', 'Hire date', {
      format: new DateFormatter({
        pattern: 'MMM d, yyyy',
        timeZone: 'UTC'
      })
    })]
  },
  code: \`import { CurrencyFormatter, DateFormatter, NumberFormatter } from '@tylertech/forge-core';

const columns: ColumnDef<Employee>[] = [
  // A function accessor receives the whole row
  { id: 'name', header: 'Name', accessor: row => \\\`\\\${row.name} (\\\${row.department})\\\` },
  { header: 'Salary', accessor: 'salary', format: new CurrencyFormatter() },
  {
    id: 'salary-eur',
    header: 'Salary (EUR)',
    accessor: 'salary',
    format: new CurrencyFormatter({ locale: 'de-DE', currency: 'EUR' })
  },
  {
    id: 'salary-compact',
    header: 'Salary (compact)',
    accessor: 'salary',
    format: new NumberFormatter({ notation: 'compact', maximumFractionDigits: 1 })
  },
  { header: 'Bonus', accessor: 'bonusRate', format: new NumberFormatter({ percentage: true, minimumFractionDigits: 1 }) },
  { header: 'Hire date', accessor: 'hireDate', format: new DateFormatter({ pattern: 'MMM d, yyyy', timeZone: 'UTC' }) }
];\`
})`,...hi.parameters?.docs?.source}}},gi.parameters={...gi.parameters,docs:{...gi.parameters?.docs,source:{originalSource:`exampleStory({
  description: 'A table without rows shows an empty state message.',
  args: {
    data: [],
    columns: [employeeColumn('name', 'Name'), employeeColumn('department', 'Department'), employeeColumn('status', 'Status')]
  },
  code: \`const columns: ColumnDef<Employee>[] = [
  { header: 'Name', accessor: 'name' },
  { header: 'Department', accessor: 'department' },
  { header: 'Status', accessor: 'status' }
];

table.data = [];
table.columns = columns;\`
})`,...gi.parameters?.docs?.source}}},_i.parameters={..._i.parameters,docs:{..._i.parameters?.docs,source:{originalSource:`{
  ...exampleStory({
    description: 'When a filter removes every row, the empty state says so and offers a **Clear filters** button that restores the rows. This story types a filter that matches nothing.',
    args: {
      filterable: true,
      columns: [employeeColumn('name', 'Name'), employeeColumn('department', 'Department'), employeeColumn('status', 'Status')]
    },
    code: \`const columns: ColumnDef<Employee>[] = [
  { header: 'Name', accessor: 'name' },
  { header: 'Department', accessor: 'department' },
  { header: 'Status', accessor: 'status' }
];

table.filterable = true;
table.columns = columns;\`
  }),
  play: async ({
    canvasElement
  }) => {
    const table = canvasElement.querySelector('forge-data-table');
    await table?.updateComplete;
    const input = table?.shadowRoot?.querySelector<HTMLInputElement>('.filter-container input');
    if (input) {
      input.value = 'no matching name';
      input.dispatchEvent(new Event('input', {
        bubbles: true,
        composed: true
      }));
    }
  }
}`,..._i.parameters?.docs?.source}}},vi.parameters={...vi.parameters,docs:{...vi.parameters?.docs,source:{originalSource:`{
  ...exampleStory({
    description: 'Set \`aggregate\` on a column to show the result in the footer. These columns use the numeric aggregations: \`sum\`, \`mean\`, \`median\`, \`min\`, \`max\` and \`extent\`. Aggregates are calculated over the filtered rows, so filter the table to see them update. A column with a \`Formatter\` aggregates the raw value, then formats the result.',
    args: {
      filterable: true,
      columns: [employeeColumn('name', 'Name', {
        footer: 'Totals'
      }), employeeColumn('salary', 'Salary (sum)', {
        id: 'salary-sum',
        aggregate: 'sum',
        format: new CurrencyFormatter()
      }), employeeColumn('salary', 'Salary (mean)', {
        id: 'salary-mean',
        aggregate: 'mean',
        format: new CurrencyFormatter()
      }), employeeColumn('salary', 'Salary (median)', {
        id: 'salary-median',
        aggregate: 'median',
        format: new CurrencyFormatter()
      }), employeeColumn('rating', 'Rating (min)', {
        id: 'rating-min',
        aggregate: 'min'
      }), employeeColumn('rating', 'Rating (max)', {
        id: 'rating-max',
        aggregate: 'max'
      }), employeeColumn('utilization', 'Utilization (extent)', {
        aggregate: 'extent',
        format: new NumberFormatter({
          maximumFractionDigits: 0
        })
      })]
    },
    code: \`import { CurrencyFormatter, NumberFormatter } from '@tylertech/forge-core';

const columns: ColumnDef<Employee>[] = [
  // A string footer is shown as-is
  { header: 'Name', accessor: 'name', footer: 'Totals' },
  { id: 'salary-sum', header: 'Salary (sum)', accessor: 'salary', aggregate: 'sum', format: new CurrencyFormatter() },
  { id: 'salary-mean', header: 'Salary (mean)', accessor: 'salary', aggregate: 'mean', format: new CurrencyFormatter() },
  { id: 'salary-median', header: 'Salary (median)', accessor: 'salary', aggregate: 'median', format: new CurrencyFormatter() },
  { id: 'rating-min', header: 'Rating (min)', accessor: 'rating', aggregate: 'min' },
  { id: 'rating-max', header: 'Rating (max)', accessor: 'rating', aggregate: 'max' },
  // \\\`extent\\\` shows the range from the lowest to the highest value
  { header: 'Utilization (extent)', accessor: 'utilization', aggregate: 'extent', format: new NumberFormatter({ maximumFractionDigits: 0 }) }
];\`
  }),
  tags: UNRELEASED_STORY_TAGS
}`,...vi.parameters?.docs?.source}}},yi.parameters={...yi.parameters,docs:{...yi.parameters?.docs,source:{originalSource:`{
  ...exampleStory({
    description: 'Set \`grouping\` to the ids of the columns to group the rows by. Each group is a collapsed row with a toggle, the group name and the number of rows in it. The grouped column moves to the start of the table, and its cells are empty in the rows of the group. Set \`groupable\` on a column definition to add a **Group** action to its column menu, which groups or ungroups by that column and fires \`forge-data-table-grouping\`.',
    args: {
      sortable: true,
      grouping: ['department'],
      columns: [employeeColumn('name', 'Name', {
        groupable: true
      }), employeeColumn('department', 'Department', {
        groupable: true
      }), employeeColumn('status', 'Status', {
        groupable: true
      }), employeeColumn('salary', 'Salary', {
        format: new CurrencyFormatter()
      }), employeeColumn('hireDate', 'Hire date', {
        format: new DateFormatter(),
        groupable: true
      })]
    },
    code: \`const columns: ColumnDef<Employee>[] = [
  { header: 'Name', accessor: 'name', groupable: true },
  { header: 'Department', accessor: 'department', groupable: true },
  { header: 'Status', accessor: 'status', groupable: true },
  { header: 'Salary', accessor: 'salary', format: new CurrencyFormatter() },
  { header: 'Hire date', accessor: 'hireDate', format: new DateFormatter(), groupable: true }
];

// Group by the id of a column. A column without an \\\`id\\\` uses its \\\`accessor\\\`.
table.grouping = ['department'];

table.addEventListener('forge-data-table-grouping', ({ detail }) => {
  console.log(detail); // ['department']
});\`
  }),
  tags: UNRELEASED_STORY_TAGS
}`,...yi.parameters?.docs?.source}}},bi.parameters={...bi.parameters,docs:{...bi.parameters?.docs,source:{originalSource:`{
  ...exampleStory({
    description: 'Group by more than one column to nest the groups, in the order of the ids. With multiple row selection, a group row has a checkbox that selects every row in the group, including the rows of nested groups. It is indeterminate when only some of them are selected. Only columns that set \`groupable\` get the **Group** action.',
    args: {
      rowSelection: 'multiple',
      grouping: ['department', 'status'],
      columns: [employeeColumn('name', 'Name', {
        groupable: true
      }), employeeColumn('department', 'Department', {
        groupable: true
      }), employeeColumn('status', 'Status', {
        groupable: true
      }), employeeColumn('salary', 'Salary', {
        format: new CurrencyFormatter()
      })]
    },
    code: \`const columns: ColumnDef<Employee>[] = [
  { header: 'Name', accessor: 'name', groupable: true },
  { header: 'Department', accessor: 'department', groupable: true },
  { header: 'Status', accessor: 'status', groupable: true },
  { header: 'Salary', accessor: 'salary', format: new CurrencyFormatter() }
];

table.rowSelection = 'multiple';
table.grouping = ['department', 'status'];\`
  }),
  tags: UNRELEASED_STORY_TAGS
}`,...bi.parameters?.docs?.source}}},xi.parameters={...xi.parameters,docs:{...xi.parameters?.docs,source:{originalSource:`{
  ...exampleStory({
    description: 'Set \`singleGroupColumn\` to show the grouped columns in one column labelled **Groups** instead of in their own columns. Each group row shows its toggle, label and row count there, nested groups are indented by depth, and the cells in data rows are empty. The column is not shown while nothing is grouped, and the export and print still include the grouped columns.',
    args: {
      singleGroupColumn: true,
      rowSelection: 'multiple',
      grouping: ['department', 'status'],
      columns: [employeeColumn('name', 'Name', {
        groupable: true
      }), employeeColumn('department', 'Department', {
        groupable: true
      }), employeeColumn('status', 'Status', {
        groupable: true
      }), employeeColumn('salary', 'Salary', {
        format: new CurrencyFormatter()
      })]
    },
    code: \`table.singleGroupColumn = true;
table.grouping = ['department', 'status'];\`
  }),
  tags: UNRELEASED_STORY_TAGS
}`,...xi.parameters?.docs?.source}}},Si.parameters={...Si.parameters,docs:{...Si.parameters?.docs,source:{originalSource:`{
  ...exampleStory({
    description: 'A group row shows the aggregate of its rows in each column that sets \`aggregate\`, calculated with the same function as the footer, which still totals every row. Aggregates of nested groups combine their rows. A column with a \`Formatter\` aggregates the raw value, then formats the result.',
    args: {
      grouping: ['department'],
      columns: [employeeColumn('name', 'Name', {
        groupable: true
      }), employeeColumn('department', 'Department', {
        footer: 'All employees',
        groupable: true
      }), employeeColumn('salary', 'Salary (sum)', {
        id: 'salary-sum',
        aggregate: 'sum',
        format: new CurrencyFormatter()
      }), employeeColumn('salary', 'Salary (mean)', {
        id: 'salary-mean',
        aggregate: 'mean',
        format: new CurrencyFormatter()
      }), employeeColumn('rating', 'Rating (mean)', {
        aggregate: 'mean'
      }), employeeColumn('utilization', 'Utilization (extent)', {
        aggregate: 'extent',
        format: new NumberFormatter({
          maximumFractionDigits: 0
        })
      }), employeeColumn('status', 'Status', {
        aggregate: 'uniqueCount',
        groupable: true
      })]
    },
    code: \`import { CurrencyFormatter, NumberFormatter } from '@tylertech/forge-core';

const columns: ColumnDef<Employee>[] = [
  { header: 'Name', accessor: 'name', groupable: true },
  // A string footer is shown as-is. The grouped column is first, so its footer is too.
  { header: 'Department', accessor: 'department', footer: 'All employees', groupable: true },
  { id: 'salary-sum', header: 'Salary (sum)', accessor: 'salary', aggregate: 'sum', format: new CurrencyFormatter() },
  { id: 'salary-mean', header: 'Salary (mean)', accessor: 'salary', aggregate: 'mean', format: new CurrencyFormatter() },
  { header: 'Rating (mean)', accessor: 'rating', aggregate: 'mean' },
  { header: 'Utilization (extent)', accessor: 'utilization', aggregate: 'extent', format: new NumberFormatter({ maximumFractionDigits: 0 }) },
  // The number of different statuses in each group
  { header: 'Status', accessor: 'status', aggregate: 'uniqueCount', groupable: true }
];

table.grouping = ['department'];\`
  }),
  tags: UNRELEASED_STORY_TAGS
}`,...Si.parameters?.docs?.source}}},Ci.parameters={...Ci.parameters,docs:{...Ci.parameters?.docs,source:{originalSource:`{
  ...exampleStory({
    description: 'Set \`renamable\` on a column to let users rename its header. Choose **Rename** from the column menu, or double-click the header text. Press Enter or move focus away to save, or Escape to cancel. Renames do not change the \`columns\` you provide, and the table fires \`forge-data-table-column-rename\` for each one.',
    args: {
      columns: [employeeColumn('id', 'ID'), employeeColumn('name', 'Name', {
        renamable: true
      }), employeeColumn('department', 'Department', {
        renamable: true
      }), employeeColumn('status', 'Status', {
        renamable: true
      }), employeeColumn('salary', 'Salary', {
        format: new CurrencyFormatter()
      })]
    },
    code: \`const columns: ColumnDef<Employee>[] = [
  { header: 'ID', accessor: 'id' },
  { header: 'Name', accessor: 'name', renamable: true },
  { header: 'Department', accessor: 'department', renamable: true },
  { header: 'Status', accessor: 'status', renamable: true },
  { header: 'Salary', accessor: 'salary' }
];

table.addEventListener('forge-data-table-column-rename', ({ detail }) => {
  console.log(detail.columnId, detail.header);
});\`
  }),
  tags: UNRELEASED_STORY_TAGS
}`,...Ci.parameters?.docs?.source}}},ki.parameters={...ki.parameters,docs:{...ki.parameters?.docs,source:{originalSource:`{
  ...exampleStory({
    description: 'Set \`getSubRows\` to return the child rows of a row, or \`undefined\` when it has none. A row that has sub rows gets a toggle, and expanding it shows its sub rows as ordinary rows right after it. Rows without sub rows get no toggle.',
    args: {
      data: employeeHierarchy,
      columns: expandableColumns,
      getSubRows: (row: EmployeeWithReports) => row.reports
    },
    code: \`interface Employee {
  name: string;
  // ...
  reports?: Employee[];
}

table.getSubRows = (row: Employee) => row.reports;\`
  }),
  tags: UNRELEASED_STORY_TAGS
}`,...ki.parameters?.docs?.source}}},Ai.parameters={...Ai.parameters,docs:{...Ai.parameters?.docs,source:{originalSource:`{
  ...exampleStory({
    description: 'Set \`getRowHasDetail\` to choose which rows have a detail row, and \`getRowDetail\` to create its content. The detail is a single full-width row below the expanded row. \`getRowDetail\` is called once when the row is expanded, and the element it returns is kept until the row is collapsed. Here, terminated employees have no detail and no toggle.',
    args: {
      columns: expandableColumns,
      getRowHasDetail: (row: EmployeeData) => row.status !== 'Terminated',
      getRowDetail: createEmployeeDetail
    },
    code: \`table.getRowHasDetail = (row: Employee) => row.status !== 'Terminated';
table.getRowDetail = (row: Employee) => {
  const detail = document.createElement('p');
  detail.textContent = \\\`\\\${row.name} joined \\\${row.department} on \\\${row.hireDate}.\\\`;
  return detail;
};\`
  }),
  tags: UNRELEASED_STORY_TAGS
}`,...Ai.parameters?.docs?.source}}},ji.parameters={...ji.parameters,docs:{...ji.parameters?.docs,source:{originalSource:`{
  ...exampleStory({
    description: 'Detail content can also be written as markup. Put an element in the \`expanded:row-<id>\` slot of the table, where \`<id>\` is the id of the row (the index of the row in the data, unless the table uses another row id). The element stays in your own DOM, so your styles, templates and event handlers apply to it. A row without slotted content does not expand unless \`getRowHasDetail\` returns \`true\` for it.',
    args: {
      columns: expandableColumns,
      expandedSlots: Object.fromEntries(employeeData.map((employee, index) => [String(index), renderEmployeeDetail(employee)]))
    },
    language: 'html',
    code: \`<forge-data-table>
  <p slot="expanded:row-0">John Doe joined Engineering on 2019-03-11.</p>
  <p slot="expanded:row-1">Jane Smith joined Design on 2020-07-27.</p>
  <p slot="expanded:row-2">Bob Johnson joined Sales on 2017-11-02.</p>
</forge-data-table>\`
  }),
  tags: UNRELEASED_STORY_TAGS
}`,...ji.parameters?.docs?.source}}},Mi.parameters={...Mi.parameters,docs:{...Mi.parameters?.docs,source:{originalSource:`{
  ...exampleStory({
    description: 'A row with content in its \`expanded:row-<id>\` slot can always expand, whatever \`getRowHasDetail\` returns for it, so the two ways of providing detail content can be combined. Here, \`getRowHasDetail\` and \`getRowDetail\` provide the detail of Engineering employees, and Jane Smith and Charlie Wilson have slotted content. Every other row has neither, so it does not expand. When a row has both, \`getRowDetail\` is used. The table notices slotted content being added or removed, so toggles appear and disappear with it.',
    args: {
      columns: expandableColumns,
      getRowHasDetail: (row: EmployeeData) => row.department === 'Engineering',
      getRowDetail: createEmployeeDetail,
      expandedSlots: {
        '1': renderEmployeeDetail(employeeData[1]),
        '4': renderEmployeeDetail(employeeData[4])
      }
    },
    language: 'html',
    code: \`<forge-data-table>
  <p slot="expanded:row-1">Jane Smith joined Design on 2020-07-27.</p>
  <p slot="expanded:row-4">Charlie Wilson joined Support on 2022-05-09.</p>
</forge-data-table>

<script>
  // Programmatic detail for Engineering. Rows with slotted content expand too.
  table.getRowHasDetail = (row) => row.department === 'Engineering';
  table.getRowDetail = (row) => {
    const detail = document.createElement('p');
    detail.textContent = \\\`\\\${row.name} joined \\\${row.department} on \\\${row.hireDate}.\\\`;
    return detail;
  };
<\/script>\`
  }),
  tags: UNRELEASED_STORY_TAGS
}`,...Mi.parameters?.docs?.source}}},Vi.parameters={...Vi.parameters,docs:{...Vi.parameters?.docs,source:{originalSource:'{\n  argTypes: Object.fromEntries(Object.keys(meta.argTypes ?? {}).map(name => [name, {\n    control: false\n  }])),\n  render: () => {\n    const tableId = `data-table-${tableCount++}`;\n    return html`\n      <div class="forge-data-table-container">\n        <forge-data-table-search table=${tableId} debounce=${SERVER_SEARCH_DEBOUNCE_MS}></forge-data-table-search>\n        <forge-data-table id=${tableId} sortable paginate .loadData=${loadServerData} .columns=${serverColumns} .getRowId=${(row: ServerRow) => String(row.id)}>\n          <forge-paginator slot="paginator" page-size=${SERVER_PAGE_SIZE}></forge-paginator>\n        </forge-data-table>\n      </div>\n    `;\n  },\n  parameters: {\n    docs: {\n      description: {\n        story: "Set `loadData` to let the table ask for its rows. It is called when the table first has it and whenever the sorting, filters or page change, with the `sorting`, `columnFilters`, `globalFilter` and `pagination` the user chose, and returns (or resolves with) the rows as `data`, and optionally `rowCount`. The table becomes manual, sets `busy` while it waits, ignores a result that a newer call replaced (and aborts that call\'s `signal`), and dispatches `forge-data-table-load-error` and keeps its rows when it fails. Changes made in the same task, such as a sort and the return to the first page, are one call. Set `getRowId` so selection and expansion survive a new page, and `debounce` on the search so it does not load on every keystroke. Call `reload()` to load again. The sort, filter and pagination events are still dispatched, for apps that prefer to fetch themselves."\n      },\n      source: {\n        language: \'ts\',\n        code: `table.getRowId = (row: User) => String(row.id);\ntable.loadData = async ({ sorting, columnFilters, globalFilter, pagination, signal }) => {\n  const response = await fetch(\\`/api/users?\\${toQueryString({ sorting, columnFilters, globalFilter, pagination })}\\`, { signal });\n  const { rows, total } = await response.json();\n  return { data: rows, rowCount: total };\n};`\n      }\n    }\n  }\n}',...Vi.parameters?.docs?.source}}},Hi=`Basic.Interactive.Toolbar.Sortable.RowSelection.RowClickSelection.RowClickExpansion.CellSelection.ColumnVisibility.Dense.ExpandableRows.Virtualization.StickyHeader.StickyFooter.BadgeCell.LinkCell.MeterCell.RatingCell.ActionCell.ActionCellDefaultAction.EditableCell.CustomTemplate.Formatters.EmptyState.EmptyStateFiltered.Aggregation.RowGrouping.NestedRowGrouping.SingleGroupColumn.GroupAggregation.ColumnRenaming.SubRows.DetailRows.DetailRowsSlots.DetailRowsMixed.ServerSide`.split(`.`)})))()}export{U as C,L as S,z as _,V as a,G as b,H as c,hi as d,I as f,B as g,Z as h,F as i,gi as l,X as m,$ as n,mi as o,Y as p,J as r,qr as s,Q as t,_i as u,Vi as v,Ui as w,W as x,R as y};