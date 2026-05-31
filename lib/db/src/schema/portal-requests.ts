import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";

export const portalRequestsTable = pgTable("portal_requests", {
  id: serial("id").primaryKey(),
  staffId: integer("staff_id").notNull(),
  type: text("type").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type PortalRequest = typeof portalRequestsTable.$inferSelect;
