import{n as e}from"./rolldown-runtime-sJBDdmOt.js";import{a as t}from"./lit-html-SpIZ5SkX.js";import{v as n}from"./iframe-DD8oUMV-.js";import{H as r,Q as i,Z as a,c as o,gn as s,i as c}from"./icon-CwMxlaAP.js";import{t as l}from"./icon-D-YTQSM0.js";import{n as u}from"./button--hCE091D.js";import{t as d}from"./paginator-BtSnveEb.js";import{_ as f,a as p,c as m,d as h,i as g,m as _,o as v,r as y,s as b,t as x}from"./features-BD7UU1wr.js";var S,C,w,T,E,D,O,k,A,j,M,N,P,F,I,L,R,z,B,V,H,U,W,G,K,q,J;function Y(){return(Y=e((()=>{n(),l(),o(),m(),p(),u(),d(),x(),c.define([r,a,i,s]),S=0,C=()=>`rfc-table-${S++}`,w={title:`Data Table RFC/Compositions`,tags:[`autodocs`],parameters:{controls:{disable:!0},actions:{disable:!0},docs:{codePanel:!0},layout:`padded`}},T=(e,t,n,r,i=`html`)=>({name:e,render:r,parameters:{docs:{description:{story:t},source:{code:n,language:i}}}}),E=b,D=T(`Basic Table`,`Columns and rows are assigned as properties. With no features imported, the table is just the rows, with nothing optional switched on.`,`<forge-data-table id="people"></forge-data-table>

<script type="module">
  import '@tylertech/forge-table';

  const table = document.querySelector('#people');
  table.columns = [
    { header: 'ID', accessor: 'id' },
    { header: 'Name', accessor: 'name' },
    { header: 'Age', accessor: 'age' },
    { header: 'Email', accessor: 'email', width: 256 },
    { header: 'Status', accessor: 'status' }
  ];
  table.data = people;
<\/script>`,()=>t`<forge-data-table .columns=${E} .data=${v}></forge-data-table>`),O=T(`Sorting And Filtering`,"Sorting and column filters are separate features. `sortable` makes the headers sortable, and `filterable` adds a filter field to each header that follows the column’s `dataType`.",`<forge-data-table id="people" sortable filterable></forge-data-table>

<script type="module">
  import '@tylertech/forge-table';
  import '@tylertech/forge-table/features/sorting';
  import '@tylertech/forge-table/features/filtering';

  const table = document.querySelector('#people');
  table.columns = [
    { header: 'Name', accessor: 'name' },
    { header: 'Age', accessor: 'age', dataType: 'number' },
    { header: 'Status', accessor: 'status' },
    { header: 'Created', accessor: 'createdAt', dataType: 'date' }
  ];
  table.data = people;
<\/script>`,()=>t`<forge-data-table sortable filterable .columns=${E} .data=${v}></forge-data-table>`),k=T(`Search And Toolbar`,`Companion elements connect to the table by its id. The toolbar adds column visibility, CSV export and toggles for filters and row selection, the search field filters every column at once, and the caption becomes the table’s accessible description.`,`<forge-data-table-toolbar table="people" features="columns,export,filter,select">
  <span slot="title">People</span>
</forge-data-table-toolbar>
<forge-data-table-search table="people"></forge-data-table-search>
<forge-data-table id="people" sortable hideable></forge-data-table>
<forge-data-table-caption table="people">Search matches every column.</forge-data-table-caption>`,()=>{let e=C();return t`
      <forge-data-table-toolbar table=${e} features="columns,export,filter,select">
        <span slot="title">People</span>
      </forge-data-table-toolbar>
      <forge-data-table-search table=${e}></forge-data-table-search>
      <forge-data-table id=${e} sortable hideable .columns=${E} .data=${v}></forge-data-table>
      <forge-data-table-caption table=${e}>Search matches every column.</forge-data-table-caption>
    `}),A=T(`Pagination`,"Pagination is the TanStack pagination feature plus a `forge-paginator` that you place in the table’s `paginator` slot. The table adopts the paginator’s page size and keeps its total and page in sync. Without a paginator, the table shows the first 25 rows.",`<forge-data-table id="people" paginate>
  <forge-paginator slot="paginator" page-size="5" page-size-options="5,10,25" first-last></forge-paginator>
</forge-data-table>

<script type="module">
  import '@tylertech/forge-table';
  import '@tylertech/forge-table/features/pagination';
  import '@tylertech/forge/paginator';
<\/script>`,()=>t`
    <forge-data-table paginate .columns=${E} .data=${v}>
      <forge-paginator slot="paginator" page-size="5" page-size-options="5,10,25" first-last></forge-paginator>
    </forge-data-table>
  `),j=e=>{let t=e.currentTarget.parentElement?.querySelector(`output`);if(t){let n=Object.keys(e.detail).filter(t=>e.detail[t]);t.textContent=n.length?`Selected ids: ${n.join(`, `)}`:`No rows selected`}},M=T(`Selectable Rows`,"Set `row-selection` to `single` or `multiple` for a checkbox column, and `allow-row-click` so a click anywhere on a row selects it. Give rows a stable id with `getRowId`, because the selection is kept by id. The selection is reported by `forge-data-table-row-select`.",`<forge-data-table id="people" row-selection="multiple" allow-row-click></forge-data-table>

<script type="module">
  import '@tylertech/forge-table';
  import '@tylertech/forge-table/features/row-selection';

  const table = document.querySelector('#people');
  table.getRowId = person => String(person.id);
  table.getRowName = person => person.name;
  table.addEventListener('forge-data-table-row-select', ({ detail }) => {
    const selectedIds = Object.keys(detail).filter(id => detail[id]);
    console.log(selectedIds);
  });
<\/script>`,()=>t`
    <div>
      <forge-data-table
        row-selection="multiple"
        allow-row-click
        .columns=${E}
        .data=${v}
        .getRowId=${e=>String(e.id)}
        .getRowName=${e=>e.name}
        @forge-data-table-row-select=${j}></forge-data-table>
      <output aria-live="polite">No rows selected</output>
    </div>
  `),N={Active:{text:`Active`,icon:`check_circle`,theme:`success`},"On leave":{text:`On leave`,icon:`pause_circle`,theme:`warning`},Terminated:{text:`Terminated`,icon:`block`,theme:`danger`}},P=[{header:`Name`,accessor:`name`},{header:`Department`,accessor:`department`,cell:h()},{header:`Status`,accessor:`status`,cell:h({badges:({cell:e})=>N[e.getValue()]})},{header:`Email`,accessor:`email`,width:256,cell:_({type:`email`})},{id:`actions`,header:`Actions`,width:120,align:`end`,cell:f([{text:e=>`View ${e.original.name}`,icon:`visibility`,onClick:({row:e})=>console.log(`view`,e.original)},{text:e=>`Edit ${e.original.name}`,icon:`edit`,onClick:({row:e})=>console.log(`edit`,e.original)}])}],F=T(`Custom Cells`,"A column’s `cell` decides what its cells render. The helper cells (`badgeCell`, `linkCell`, `actionCell`, plus `meterCell` and `ratingCell`) render Forge components, and a `cell` function can return any string, element or Lit template.",`import { actionCell, badgeCell, linkCell } from '@tylertech/forge-table';

const columns = [
  { header: 'Name', accessor: 'name' },
  { header: 'Department', accessor: 'department', cell: badgeCell() },
  {
    header: 'Status',
    accessor: 'status',
    cell: badgeCell({
      badges: ({ cell }) => (cell.getValue() === 'Active' ? { text: 'Active', theme: 'success' } : { text: 'Inactive', theme: 'danger' })
    })
  },
  { header: 'Email', accessor: 'email', cell: linkCell({ type: 'email' }) },
  {
    id: 'actions',
    header: 'Actions',
    align: 'end',
    cell: actionCell([
      { text: row => \`View \${row.original.name}\`, icon: 'visibility', onClick: ({ row }) => view(row.original) },
      { text: row => \`Edit \${row.original.name}\`, icon: 'edit', onClick: ({ row }) => edit(row.original) }
    ])
  }
];`,()=>t`<forge-data-table .columns=${P} .data=${y}></forge-data-table>`,`ts`),I=[{header:`Name`,accessor:`name`,width:160,pin:`start`,hideable:!1},{header:`Age`,accessor:`age`,width:120},{header:`Email`,accessor:`email`,width:280},{header:`Status`,accessor:`status`,width:140},{header:`Created`,accessor:`createdAt`,width:160,hidden:!0},{header:`ID`,accessor:`id`,width:100,pin:`end`}],L=T(`Column Visibility And Pinning`,"Columns can start hidden (`hidden`), be kept visible (`hideable: false`), and be pinned to either edge (`pin`). `hideable` and `pinnable` also add Hide and Pin items to each header’s column menu. Pinned columns need a fixed width, and this table is narrow so it scrolls horizontally.",`table.hideable = true;
table.pinnable = true;

table.columns = [
  { header: 'Name', accessor: 'name', width: 160, pin: 'start', hideable: false },
  { header: 'Email', accessor: 'email', width: 280 },
  { header: 'Status', accessor: 'status', width: 140 },
  { header: 'Created', accessor: 'createdAt', width: 160, hidden: true },
  { header: 'ID', accessor: 'id', width: 120, pin: 'end' }
];`,()=>{let e=C();return t`
      <div style="max-width: 560px;">
        <forge-data-table-toolbar table=${e} features="columns">
          <span slot="title">People</span>
        </forge-data-table-toolbar>
        <forge-data-table id=${e} hideable pinnable .columns=${I} .data=${v}></forge-data-table>
      </div>
    `},`ts`),R=g(120),z=400,B=10,V=300,H=async({sorting:e,globalFilter:t,pagination:n,signal:r})=>{await new Promise(e=>setTimeout(e,z)),r.throwIfAborted();let i=t.toLowerCase(),a=R.filter(e=>!i||[e.name,e.email,e.status].some(e=>e.toLowerCase().includes(i))),o=[...a].sort((t,n)=>{for(let{id:r,desc:i}of e){let e=t[r],a=n[r],o=typeof e==`number`&&typeof a==`number`?e-a:String(e).localeCompare(String(a),void 0,{numeric:!0});if(o!==0)return i?-o:o}return 0}),s=n.pageIndex*n.pageSize;return{data:o.slice(s,s+n.pageSize),rowCount:a.length}},U=T(`Server Side Data`,"Set `loadData` and the table asks for its rows whenever the sort, filter or page changes, and shows a loading state while it waits. It returns the processed page as `data` and the total as `rowCount`. Give rows a stable id with `getRowId`, and a `debounce` on the search so it does not load on every keystroke.",`<forge-data-table-search table="people" debounce="300"></forge-data-table-search>
<forge-data-table id="people" sortable paginate>
  <forge-paginator slot="paginator" page-size="10"></forge-paginator>
</forge-data-table>

<script type="module">
  const table = document.querySelector('#people');
  table.getRowId = row => String(row.id);
  table.loadData = async ({ sorting, columnFilters, globalFilter, pagination, signal }) => {
    const response = await fetch(\`/api/people?\${toQueryString({ sorting, columnFilters, globalFilter, pagination })}\`, { signal });
    const { rows, total } = await response.json();
    return { data: rows, rowCount: total };
  };
<\/script>`,()=>{let e=C();return t`
      <forge-data-table-search table=${e} debounce=${V}></forge-data-table-search>
      <forge-data-table id=${e} sortable paginate .columns=${E} .loadData=${H} .getRowId=${e=>String(e.id)}>
        <forge-paginator slot="paginator" page-size=${B}></forge-paginator>
      </forge-data-table>
    `}),W=g(1e4),G=T(`Large Datasets`,"With `virtualized`, the table renders only the rows in view, so ten thousand rows stay responsive. The table fills its container, so give the container a height.",`<div style="height: 400px;">
  <forge-data-table id="people" sortable virtualized></forge-data-table>
</div>`,()=>t`
    <div style="height: 400px;">
      <forge-data-table sortable virtualized .columns=${E} .data=${W}></forge-data-table>
    </div>
  `),K=T(`Appearance`,"Presentation options are properties on the table: `dense` for shorter rows, `hover` to highlight rows, and `sticky-header` and `sticky-footer` to keep the header and footer in view while the rows scroll. A column’s `footer` is the footer text.",`<forge-data-table dense hover sticky-header sticky-footer></forge-data-table>

<script type="module">
  table.columns = [
    { header: 'Name', accessor: 'name', footer: 'End of list' },
    { header: 'Age', accessor: 'age' },
    { header: 'Status', accessor: 'status' }
  ];
<\/script>`,()=>t`
    <div style="height: 260px;">
      <forge-data-table
        dense
        hover
        sticky-header
        sticky-footer
        .columns=${E.map((e,t)=>t===0?{...e,footer:`End of list`}:e)}
        .data=${v}></forge-data-table>
    </div>
  `),q=T(`Empty And Loading States`,"A table with no rows shows an empty state. When a filter removed the rows, the message says so and offers a button that clears the filters. Set `busy` while rows load and the rows are replaced with skeleton rows.",`// Empty state
table.data = [];

// Loading state
table.busy = true;
table.data = await fetchRows();
table.busy = false;`,()=>t`
    <div style="display: flex; flex-direction: column; gap: 24px;">
      <forge-data-table .columns=${E} .data=${[]}></forge-data-table>
      <forge-data-table busy .columns=${E} .data=${v}></forge-data-table>
    </div>
  `,`ts`),D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`story('Basic Table', 'Columns and rows are assigned as properties. With no features imported, the table is just the rows, with nothing optional switched on.', \`<forge-data-table id="people"></forge-data-table>

<script type="module">
  import '@tylertech/forge-table';

  const table = document.querySelector('#people');
  table.columns = [
    { header: 'ID', accessor: 'id' },
    { header: 'Name', accessor: 'name' },
    { header: 'Age', accessor: 'age' },
    { header: 'Email', accessor: 'email', width: 256 },
    { header: 'Status', accessor: 'status' }
  ];
  table.data = people;
<\/script>\`, () => html\`<forge-data-table .columns=\${columns} .data=\${sampleData}></forge-data-table>\`)`,...D.parameters?.docs?.source}}},O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`story('Sorting And Filtering', 'Sorting and column filters are separate features. \`sortable\` makes the headers sortable, and \`filterable\` adds a filter field to each header that follows the column’s \`dataType\`.', \`<forge-data-table id="people" sortable filterable></forge-data-table>

<script type="module">
  import '@tylertech/forge-table';
  import '@tylertech/forge-table/features/sorting';
  import '@tylertech/forge-table/features/filtering';

  const table = document.querySelector('#people');
  table.columns = [
    { header: 'Name', accessor: 'name' },
    { header: 'Age', accessor: 'age', dataType: 'number' },
    { header: 'Status', accessor: 'status' },
    { header: 'Created', accessor: 'createdAt', dataType: 'date' }
  ];
  table.data = people;
<\/script>\`, () => html\`<forge-data-table sortable filterable .columns=\${columns} .data=\${sampleData}></forge-data-table>\`)`,...O.parameters?.docs?.source}}},k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`story('Search And Toolbar', 'Companion elements connect to the table by its id. The toolbar adds column visibility, CSV export and toggles for filters and row selection, the search field filters every column at once, and the caption becomes the table’s accessible description.', \`<forge-data-table-toolbar table="people" features="columns,export,filter,select">
  <span slot="title">People</span>
</forge-data-table-toolbar>
<forge-data-table-search table="people"></forge-data-table-search>
<forge-data-table id="people" sortable hideable></forge-data-table>
<forge-data-table-caption table="people">Search matches every column.</forge-data-table-caption>\`, () => {
  const tableId = nextTableId();
  return html\`
      <forge-data-table-toolbar table=\${tableId} features="columns,export,filter,select">
        <span slot="title">People</span>
      </forge-data-table-toolbar>
      <forge-data-table-search table=\${tableId}></forge-data-table-search>
      <forge-data-table id=\${tableId} sortable hideable .columns=\${columns} .data=\${sampleData}></forge-data-table>
      <forge-data-table-caption table=\${tableId}>Search matches every column.</forge-data-table-caption>
    \`;
})`,...k.parameters?.docs?.source}}},A.parameters={...A.parameters,docs:{...A.parameters?.docs,source:{originalSource:`story('Pagination', 'Pagination is the TanStack pagination feature plus a \`forge-paginator\` that you place in the table’s \`paginator\` slot. The table adopts the paginator’s page size and keeps its total and page in sync. Without a paginator, the table shows the first 25 rows.', \`<forge-data-table id="people" paginate>
  <forge-paginator slot="paginator" page-size="5" page-size-options="5,10,25" first-last></forge-paginator>
</forge-data-table>

<script type="module">
  import '@tylertech/forge-table';
  import '@tylertech/forge-table/features/pagination';
  import '@tylertech/forge/paginator';
<\/script>\`, () => html\`
    <forge-data-table paginate .columns=\${columns} .data=\${sampleData}>
      <forge-paginator slot="paginator" page-size="5" page-size-options="5,10,25" first-last></forge-paginator>
    </forge-data-table>
  \`)`,...A.parameters?.docs?.source}}},M.parameters={...M.parameters,docs:{...M.parameters?.docs,source:{originalSource:`story('Selectable Rows', 'Set \`row-selection\` to \`single\` or \`multiple\` for a checkbox column, and \`allow-row-click\` so a click anywhere on a row selects it. Give rows a stable id with \`getRowId\`, because the selection is kept by id. The selection is reported by \`forge-data-table-row-select\`.', \`<forge-data-table id="people" row-selection="multiple" allow-row-click></forge-data-table>

<script type="module">
  import '@tylertech/forge-table';
  import '@tylertech/forge-table/features/row-selection';

  const table = document.querySelector('#people');
  table.getRowId = person => String(person.id);
  table.getRowName = person => person.name;
  table.addEventListener('forge-data-table-row-select', ({ detail }) => {
    const selectedIds = Object.keys(detail).filter(id => detail[id]);
    console.log(selectedIds);
  });
<\/script>\`, () => html\`
    <div>
      <forge-data-table
        row-selection="multiple"
        allow-row-click
        .columns=\${columns}
        .data=\${sampleData}
        .getRowId=\${(person: Person) => String(person.id)}
        .getRowName=\${(person: Person) => person.name}
        @forge-data-table-row-select=\${showSelection}></forge-data-table>
      <output aria-live="polite">No rows selected</output>
    </div>
  \`)`,...M.parameters?.docs?.source}}},F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:"story('Custom Cells', 'A column’s `cell` decides what its cells render. The helper cells (`badgeCell`, `linkCell`, `actionCell`, plus `meterCell` and `ratingCell`) render Forge components, and a `cell` function can return any string, element or Lit template.', `import { actionCell, badgeCell, linkCell } from '@tylertech/forge-table';\n\nconst columns = [\n  { header: 'Name', accessor: 'name' },\n  { header: 'Department', accessor: 'department', cell: badgeCell() },\n  {\n    header: 'Status',\n    accessor: 'status',\n    cell: badgeCell({\n      badges: ({ cell }) => (cell.getValue() === 'Active' ? { text: 'Active', theme: 'success' } : { text: 'Inactive', theme: 'danger' })\n    })\n  },\n  { header: 'Email', accessor: 'email', cell: linkCell({ type: 'email' }) },\n  {\n    id: 'actions',\n    header: 'Actions',\n    align: 'end',\n    cell: actionCell([\n      { text: row => \\`View \\${row.original.name}\\`, icon: 'visibility', onClick: ({ row }) => view(row.original) },\n      { text: row => \\`Edit \\${row.original.name}\\`, icon: 'edit', onClick: ({ row }) => edit(row.original) }\n    ])\n  }\n];`, () => html`<forge-data-table .columns=${employeeColumns} .data=${employeeData}></forge-data-table>`, 'ts')",...F.parameters?.docs?.source}}},L.parameters={...L.parameters,docs:{...L.parameters?.docs,source:{originalSource:`story('Column Visibility And Pinning', 'Columns can start hidden (\`hidden\`), be kept visible (\`hideable: false\`), and be pinned to either edge (\`pin\`). \`hideable\` and \`pinnable\` also add Hide and Pin items to each header’s column menu. Pinned columns need a fixed width, and this table is narrow so it scrolls horizontally.', \`table.hideable = true;
table.pinnable = true;

table.columns = [
  { header: 'Name', accessor: 'name', width: 160, pin: 'start', hideable: false },
  { header: 'Email', accessor: 'email', width: 280 },
  { header: 'Status', accessor: 'status', width: 140 },
  { header: 'Created', accessor: 'createdAt', width: 160, hidden: true },
  { header: 'ID', accessor: 'id', width: 120, pin: 'end' }
];\`, () => {
  const tableId = nextTableId();
  return html\`
      <div style="max-width: 560px;">
        <forge-data-table-toolbar table=\${tableId} features="columns">
          <span slot="title">People</span>
        </forge-data-table-toolbar>
        <forge-data-table id=\${tableId} hideable pinnable .columns=\${pinnedColumns} .data=\${sampleData}></forge-data-table>
      </div>
    \`;
}, 'ts')`,...L.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`story('Server Side Data', 'Set \`loadData\` and the table asks for its rows whenever the sort, filter or page changes, and shows a loading state while it waits. It returns the processed page as \`data\` and the total as \`rowCount\`. Give rows a stable id with \`getRowId\`, and a \`debounce\` on the search so it does not load on every keystroke.', \`<forge-data-table-search table="people" debounce="300"></forge-data-table-search>
<forge-data-table id="people" sortable paginate>
  <forge-paginator slot="paginator" page-size="10"></forge-paginator>
</forge-data-table>

<script type="module">
  const table = document.querySelector('#people');
  table.getRowId = row => String(row.id);
  table.loadData = async ({ sorting, columnFilters, globalFilter, pagination, signal }) => {
    const response = await fetch(\\\`/api/people?\\\${toQueryString({ sorting, columnFilters, globalFilter, pagination })}\\\`, { signal });
    const { rows, total } = await response.json();
    return { data: rows, rowCount: total };
  };
<\/script>\`, () => {
  const tableId = nextTableId();
  return html\`
      <forge-data-table-search table=\${tableId} debounce=\${SERVER_SEARCH_DEBOUNCE_MS}></forge-data-table-search>
      <forge-data-table id=\${tableId} sortable paginate .columns=\${columns} .loadData=\${loadServerData} .getRowId=\${(row: ServerRow) => String(row.id)}>
        <forge-paginator slot="paginator" page-size=\${SERVER_PAGE_SIZE}></forge-paginator>
      </forge-data-table>
    \`;
})`,...U.parameters?.docs?.source}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`story('Large Datasets', 'With \`virtualized\`, the table renders only the rows in view, so ten thousand rows stay responsive. The table fills its container, so give the container a height.', \`<div style="height: 400px;">
  <forge-data-table id="people" sortable virtualized></forge-data-table>
</div>\`, () => html\`
    <div style="height: 400px;">
      <forge-data-table sortable virtualized .columns=\${columns} .data=\${LARGE_DATASET}></forge-data-table>
    </div>
  \`)`,...G.parameters?.docs?.source}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`story('Appearance', 'Presentation options are properties on the table: \`dense\` for shorter rows, \`hover\` to highlight rows, and \`sticky-header\` and \`sticky-footer\` to keep the header and footer in view while the rows scroll. A column’s \`footer\` is the footer text.', \`<forge-data-table dense hover sticky-header sticky-footer></forge-data-table>

<script type="module">
  table.columns = [
    { header: 'Name', accessor: 'name', footer: 'End of list' },
    { header: 'Age', accessor: 'age' },
    { header: 'Status', accessor: 'status' }
  ];
<\/script>\`, () => html\`
    <div style="height: 260px;">
      <forge-data-table
        dense
        hover
        sticky-header
        sticky-footer
        .columns=\${columns.map((column, index) => index === 0 ? {
  ...column,
  footer: 'End of list'
} : column)}
        .data=\${sampleData}></forge-data-table>
    </div>
  \`)`,...K.parameters?.docs?.source}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`story('Empty And Loading States', 'A table with no rows shows an empty state. When a filter removed the rows, the message says so and offers a button that clears the filters. Set \`busy\` while rows load and the rows are replaced with skeleton rows.', \`// Empty state
table.data = [];

// Loading state
table.busy = true;
table.data = await fetchRows();
table.busy = false;\`, () => html\`
    <div style="display: flex; flex-direction: column; gap: 24px;">
      <forge-data-table .columns=\${columns} .data=\${[]}></forge-data-table>
      <forge-data-table busy .columns=\${columns} .data=\${sampleData}></forge-data-table>
    </div>
  \`, 'ts')`,...q.parameters?.docs?.source}}},J=[`BasicTable`,`SortingAndFiltering`,`SearchAndToolbar`,`Pagination`,`SelectableRows`,`CustomCells`,`ColumnVisibilityAndPinning`,`ServerSideData`,`LargeDatasets`,`Appearance`,`EmptyAndLoadingStates`]})))()}Y();export{K as Appearance,D as BasicTable,L as ColumnVisibilityAndPinning,F as CustomCells,q as EmptyAndLoadingStates,G as LargeDatasets,A as Pagination,k as SearchAndToolbar,M as SelectableRows,U as ServerSideData,O as SortingAndFiltering,J as __namedExportsOrder,w as default};