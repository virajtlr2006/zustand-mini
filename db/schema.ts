import { bigint, pgTable, varchar } from "drizzle-orm/pg-core";

export const TodoTable = pgTable("todos", {
  id: bigint({mode:"number"}).primaryKey(),
  title: varchar({ length: 255 }).notNull(),
});
