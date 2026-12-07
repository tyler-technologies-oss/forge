import "@tylertech/forge-table";
import "@tylertech/forge-table/features/pagination";
import "@tylertech/forge/paginator";
const ASSIGNEES = ["Priya Natarajan", "Marcus Webb", "Elena Rossi", "Aisha Khan", "Jonas Lindqvist"];
const PRIORITIES = ["Low", "Medium", "High"];
const TICKET_COUNT = 47;
const columns = [
  { header: "Ticket", accessor: "id", dataType: "number" },
  { header: "Title", accessor: "title" },
  { header: "Assignee", accessor: "assignee" },
  { header: "Priority", accessor: "priority" }
];
const data = Array.from({ length: TICKET_COUNT }, (_, index) => ({
  id: 1001 + index,
  title: `Support request ${index + 1}`,
  assignee: ASSIGNEES[index % ASSIGNEES.length],
  priority: PRIORITIES[index % PRIORITIES.length]
}));
const table = document.querySelector("#pagination-table");
table.columns = columns;
table.data = data;
