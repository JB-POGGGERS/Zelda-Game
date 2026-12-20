import { pgTable, uuid, jsonb } from "drizzle-orm/pg-core";
export const journeys = pgTable("journeys", {
  id: uuid("id").primaryKey(),
  data: jsonb("data").notNull(),
});
