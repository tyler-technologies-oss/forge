import {
  SelectComponentDelegate,
  TextFieldComponentDelegate
} from "@tylertech/forge";
const ALL_VALUE = "";
const TEXT_FILTER_DEBOUNCE_MS = 300;
const SELECT_FILTER_DEBOUNCE_MS = 0;
const table = document.getElementById("filterable-table");
const data = [
  { item: "Longsword", material: "Steel", status: "In stock" },
  { item: "Battle axe", material: "Iron", status: "In stock" },
  { item: "Chain mail", material: "Steel", status: "Low stock" },
  { item: "Shield", material: "Oak", status: "In stock" },
  { item: "Helmet", material: "Steel", status: "Low stock" },
  { item: "Anvil", material: "Cast iron", status: "Special order" }
];
const toOptions = (property) => [
  { label: "All", value: ALL_VALUE },
  ...[...new Set(data.map((row) => String(row[property])))].map((value) => ({ label: value, value }))
];
const columnConfigurations = [
  {
    property: "item",
    header: "Item",
    filter: true,
    filterDebounceTime: TEXT_FILTER_DEBOUNCE_MS,
    filterDelegate: () => new TextFieldComponentDelegate({ options: { label: "Filter items" }, props: { showClear: true } })
  },
  {
    property: "material",
    header: "Material",
    filter: true,
    filterDebounceTime: SELECT_FILTER_DEBOUNCE_MS,
    filterDelegate: () => new SelectComponentDelegate({ props: { label: "Material", options: toOptions("material") } })
  },
  {
    property: "status",
    header: "Status",
    filter: true,
    filterDebounceTime: SELECT_FILTER_DEBOUNCE_MS,
    filterDelegate: () => new SelectComponentDelegate({ props: { label: "Status", options: toOptions("status") } })
  }
];
const activeFilters = /* @__PURE__ */ new Map();
const matchesFilters = (row) => [...activeFilters].every(
  ([property, filterValue]) => property === "item" ? row.item.toLowerCase().includes(filterValue.toLowerCase()) : String(row[property]) === filterValue
);
table.addEventListener("forge-table-filter", ({ detail }) => {
  const property = columnConfigurations[detail.columnIndex].property;
  if (detail.value) {
    activeFilters.set(property, detail.value);
  } else {
    activeFilters.delete(property);
  }
  table.data = data.filter(matchesFilters);
});
table.columnConfigurations = columnConfigurations;
table.data = data;
