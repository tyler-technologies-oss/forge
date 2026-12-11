const table = document.getElementById("inventory-table");
const columnConfigurations = [
  { property: "item", header: "Item" },
  { property: "material", header: "Material" },
  { property: "quantity", header: "Quantity" },
  { property: "price", header: "Price (gold)" }
];
const data = [
  { item: "Longsword", material: "Steel", quantity: 12, price: 45 },
  { item: "Battle axe", material: "Iron", quantity: 8, price: 35 },
  { item: "Chain mail", material: "Steel", quantity: 3, price: 150 },
  { item: "Shield", material: "Oak", quantity: 6, price: 40 },
  { item: "Horseshoes", material: "Iron", quantity: 48, price: 2 }
];
table.columnConfigurations = columnConfigurations;
table.data = data;
