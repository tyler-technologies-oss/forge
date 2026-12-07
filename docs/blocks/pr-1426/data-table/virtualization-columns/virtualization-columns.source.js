import "@tylertech/forge-table";
import "@tylertech/forge-table/features/pinning";
import "@tylertech/forge-table/features/sizing";
const ROW_COUNT = 2e3;
const SENSOR_COUNT = 60;
const ID_COLUMN_WIDTH = 100;
const SENSOR_COLUMN_WIDTH = 120;
const READING_MODULUS = 997;
const READING_ROW_STEP = 31;
const READING_SENSOR_STEP = 17;
const sensorKeys = Array.from({ length: SENSOR_COUNT }, (_, index) => `sensor${index + 1}`);
const data = Array.from({ length: ROW_COUNT }, (_, row) => {
  const reading = { id: row + 1 };
  sensorKeys.forEach((key, column) => {
    reading[key] = (row * READING_ROW_STEP + column * READING_SENSOR_STEP) % READING_MODULUS;
  });
  return reading;
});
const columns = [
  { id: "id", header: "Reading", accessor: "id", dataType: "number", width: ID_COLUMN_WIDTH, pin: "start" },
  ...sensorKeys.map(
    (key, index) => ({
      id: key,
      header: `Sensor ${index + 1}`,
      accessor: key,
      dataType: "number",
      align: "end",
      width: SENSOR_COLUMN_WIDTH
    })
  )
];
const table = document.querySelector("#virtualization-columns-table");
table.getRowId = (row) => String(row.id);
table.columns = columns;
table.data = data;
