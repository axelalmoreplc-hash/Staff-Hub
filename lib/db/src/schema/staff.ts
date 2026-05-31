import { pgTable, text, serial, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const staffTable = pgTable("staff", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  department: text("department"),
  departmentRole: text("department_role"),
  bio: text("bio"),
  avatarUrl: text("avatar_url"),
  discordUsername: text("discord_username"),
  discordUrl: text("discord_url"),
  robloxUsername: text("roblox_username"),
  robloxUrl: text("roblox_url"),
  twitterUrl: text("twitter_url"),
  youtubeUrl: text("youtube_url"),
  twitchUrl: text("twitch_url"),
  githubUrl: text("github_url"),
  websiteUrl: text("website_url"),
  sortOrder: integer("sort_order").notNull().default(0),
  isSpotlight: boolean("is_spotlight").notNull().default(false),
  portalUsername: text("portal_username").unique(),
  passwordHash: text("password_hash"),
  portalEnabled: boolean("portal_enabled").notNull().default(false),
  // Stats
  shiftsCompleted: integer("shifts_completed").notNull().default(0),
  trainingsCompleted: integer("trainings_completed").notNull().default(0),
  awardsEarned: integer("awards_earned").notNull().default(0),
  warningCount: integer("warning_count").notNull().default(0),
  // Profile extras
  timezone: text("timezone"),
  favoriteRole: text("favorite_role"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertStaffSchema = createInsertSchema(staffTable).omit({ id: true, createdAt: true });
export const updateStaffSchema = insertStaffSchema.partial();

export type InsertStaff = z.infer<typeof insertStaffSchema>;
export type UpdateStaff = z.infer<typeof updateStaffSchema>;
export type Staff = typeof staffTable.$inferSelect;
