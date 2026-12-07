import "@tylertech/forge-table";
const columns = [
  { header: "Project", accessor: "name" },
  { header: "Owner", accessor: "owner" },
  { header: "Status", accessor: "status" },
  { header: "Budget", accessor: "budget", dataType: "number", align: "end", cell: ({ row }) => `$${row.original.budget.toLocaleString()}` }
];
const data = [
  { name: "Water main replacement", owner: "Public Works", status: "In progress", budget: 125e4 },
  { name: "Library renovation", owner: "Facilities", status: "Planning", budget: 48e4 },
  { name: "Bus shelter upgrades", owner: "Transit", status: "Complete", budget: 215e3 },
  { name: "Park lighting", owner: "Parks and Recreation", status: "In progress", budget: 96e3 },
  { name: "Permit portal", owner: "Information Technology", status: "Planning", budget: 33e4 }
];
const table = document.querySelector("#basic-table");
table.columns = columns;
table.data = data;
