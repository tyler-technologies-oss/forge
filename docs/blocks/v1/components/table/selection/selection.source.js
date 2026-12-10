import { CellAlign } from "@tylertech/forge";
const table = document.getElementById("selectable-table");
const titleToolbar = document.getElementById("orders-title-toolbar");
const selectionHeader = document.getElementById("orders-selection-header");
const deleteButton = document.getElementById("delete-selected-btn");
const clearButton = document.getElementById("clear-selection-btn");
const columnConfigurations = [
  { property: "orderId", header: "Order" },
  { property: "customer", header: "Customer" },
  { property: "item", header: "Item" },
  { property: "total", header: "Total (gold)", align: CellAlign.Right }
];
let data = [
  { orderId: "ORD-001", customer: "Sir Galahad", item: "Longsword", total: 90 },
  { orderId: "ORD-002", customer: "Lady Morgana", item: "Dagger set", total: 72 },
  { orderId: "ORD-003", customer: "King Arthur", item: "Excalibur replica", total: 500 },
  { orderId: "ORD-004", customer: "Merlin", item: "Staff ferrule", total: 45 },
  { orderId: "ORD-005", customer: "Lancelot", item: "Chain mail", total: 150 },
  { orderId: "ORD-006", customer: "Guinevere", item: "Decorative brooch", total: 120 }
];
const updateHeader = () => {
  const count = table.getSelectedRows().length;
  const hasSelection = count > 0;
  selectionHeader.text = `${count} ${count === 1 ? "order" : "orders"} selected`;
  selectionHeader.classList.toggle("hidden", !hasSelection);
  titleToolbar.classList.toggle("hidden", hasSelection);
};
table.addEventListener("forge-table-select", updateHeader);
table.addEventListener("forge-table-select-all", updateHeader);
clearButton.addEventListener("click", () => {
  table.clearSelections();
  updateHeader();
});
deleteButton.addEventListener("click", () => {
  const selectedIds = new Set(table.getSelectedRows().map((row) => row.orderId));
  data = data.filter((row) => !selectedIds.has(row.orderId));
  table.clearSelections();
  table.data = data;
  updateHeader();
});
table.tooltipSelect = (_rowIndex, row) => `Select ${row.orderId}`;
table.columnConfigurations = columnConfigurations;
table.data = data;
table.selectRows([data[1], data[4]]);
updateHeader();
table.querySelector("table")?.setAttribute("aria-labelledby", "orders-title");
