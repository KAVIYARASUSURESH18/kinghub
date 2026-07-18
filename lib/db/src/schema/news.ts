import { pgTable, serial, text, timestamp, boolean } from "drizzle-orm/pg-core";

export const newsTable = pgTable("news", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  content: text("content"),
  category: text("category").notNull(), // movies | anime | gaming | technology | education
  imageUrl: text("image_url"),
  sourceUrl: text("source_url"),
  sourceName: text("source_name"),
  isFeatured: boolean("is_featured").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
