import "@tylertech/forge/button";
import "@tylertech/forge-table";
import "@tylertech/forge-table/features/filtering";
import "@tylertech/forge-table/features/sorting";
const columns = [
  { header: "Name", accessor: "name" },
  { header: "Department", accessor: "department" },
  { header: "Salary", accessor: "salary", dataType: "number", align: "end", cell: ({ row }) => `$${row.original.salary.toLocaleString()}` },
  { header: "Start date", accessor: "startDate", dataType: "date", cell: ({ row }) => row.original.startDate.toLocaleDateString() }
];
const data = [
  { name: "Ada Lovelace", department: "Engineering", salary: 128e3, startDate: new Date(2019, 2, 11) },
  { name: "Grace Hopper", department: "Engineering", salary: 142e3, startDate: new Date(2016, 8, 5) },
  { name: "Katherine Johnson", department: "Research", salary: 118e3, startDate: new Date(2018, 0, 22) },
  { name: "Margaret Hamilton", department: "Research", salary: 136e3, startDate: new Date(2015, 5, 30) },
  { name: "Alan Turing", department: "Research", salary: 124e3, startDate: new Date(2020, 10, 2) },
  { name: "Barbara Liskov", department: "Engineering", salary: 131e3, startDate: new Date(2017, 3, 17) }
];
const table = document.querySelector("#export-table");
table.columns = columns;
table.data = data;
document.querySelector("#export-button")?.addEventListener("click", () => table.exportToCsv("employees.csv"));
document.querySelector("#print-button")?.addEventListener("click", () => table.print("Employees"));
