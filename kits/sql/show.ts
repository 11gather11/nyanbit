import { open, table, type Row } from "./db.ts";

const db = await open();
for (const name of ["customers", "products", "orders", "order_lines"]) {
  console.log(name);
  console.table(table((await db.query<Row>(`select * from ${name}`)).rows));
}
await db.close();
