import { CellAlign, SortDirection } from "@tylertech/forge";
const table = document.getElementById("sortable-table");
const columnConfigurations = [
  { property: "item", header: "Item", sortable: true, initialSort: true, sortDirection: SortDirection.Ascending },
  { property: "material", header: "Material", sortable: true },
  { property: "quantity", header: "Quantity", sortable: true, align: CellAlign.Right },
  { property: "price", header: "Price (gold)", sortable: true, align: CellAlign.Right }
];
const data = [
  { item: "Longsword", material: "Steel", quantity: 12, price: 45 },
  { item: "Battle axe", material: "Iron", quantity: 8, price: 35 },
  { item: "Chain mail", material: "Steel", quantity: 3, price: 150 },
  { item: "Shield", material: "Oak", quantity: 6, price: 40 },
  { item: "Horseshoes", material: "Iron", quantity: 48, price: 2 },
  { item: "Dagger", material: "Steel", quantity: 24, price: 12 }
];
const compareValues = (a, b) => typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b));
const sortData = (property, direction) => {
  if (direction === SortDirection.Unset) {
    return [...data];
  }
  const modifier = direction === SortDirection.Ascending ? 1 : -1;
  return [...data].sort((a, b) => compareValues(a[property], b[property]) * modifier);
};
table.addEventListener("forge-table-sort", ({ detail }) => {
  if (Array.isArray(detail)) {
    return;
  }
  const property = columnConfigurations[detail.columnIndex].property;
  table.data = sortData(property, detail.direction);
});
table.columnConfigurations = columnConfigurations;
table.data = sortData("item", SortDirection.Ascending);
