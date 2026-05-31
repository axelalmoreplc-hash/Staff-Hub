import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const adminAllowlistTable = pgTable("admin_allowlist", {
  discordId: text("discord_id").primaryKey(),
  discordUsername: text("discord_username").notNull(),
  discordAvatar: text("discord_avatar"),
  addedAt: timestamp("added_at").notNull().defaultNow(),
});

export type AdminAllowlistEntry = typeof adminAllowlistTable.$inferSelect;
