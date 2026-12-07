import "@tylertech/forge-table";
import "@tylertech/forge-table/features/filtering";
import "@tylertech/forge-table/features/pinning";
import "@tylertech/forge-table/features/row-selection";
import "@tylertech/forge-table/features/sorting";
import "@tylertech/forge-table/features/visibility";
const columns = [
  { header: "Name", accessor: "name", hideable: false },
  { header: "Department", accessor: "department" },
  { header: "Location", accessor: "location" },
  { header: "Salary", accessor: "salary", dataType: "number", align: "end", cell: ({ row }) => `$${row.original.salary.toLocaleString()}` }
];
const data = [
  { name: "Ada Lovelace", department: "Engineering", location: "Austin", salary: 128e3 },
  { name: "Grace Hopper", department: "Engineering", location: "Boston", salary: 142e3 },
  { name: "Katherine Johnson", department: "Research", location: "Austin", salary: 118e3 },
  { name: "Margaret Hamilton", department: "Research", location: "Boston", salary: 136e3 },
  { name: "Alan Turing", department: "Research", location: "Denver", salary: 124e3 },
  { name: "Barbara Liskov", department: "Engineering", location: "Denver", salary: 131e3 }
];
const table = document.querySelector("#tools-table");
table.sortable = true;
table.reorderable = true;
table.hideable = true;
table.pinnable = true;
table.columns = columns;
table.data = data;
