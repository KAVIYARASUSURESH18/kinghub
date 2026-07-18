import { pgTable, serial, text, real, integer, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const animeTable = pgTable("anime", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  genre: text("genre").notNull(),
  rating: real("rating").notNull().default(0),
  episodes: integer("episodes"),
  status: text("status").notNull().default("ongoing"), // ongoing | completed | upcoming
  posterUrl: text("poster_url"),
  bannerUrl: text("banner_url"),
  description: text("description"),
  trailerUrl: text("trailer_url"),
  studio: text("studio"),
  releaseYear: integer("release_year"),
  type: text("type").notNull().default("series"), // series | movie
  language: text("language").notNull().default("Japanese"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const animeWatchlistTable = pgTable("anime_watchlist", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  animeId: integer("anime_id").notNull().references(() => animeTable.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const animeRatingsTable = pgTable("anime_ratings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  animeId: integer("anime_id").notNull().references(() => animeTable.id, { onDelete: "cascade" }),
  rating: real("rating").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
