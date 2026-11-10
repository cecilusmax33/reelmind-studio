import {
  pgTable,
  serial,
  text,
  varchar,
  timestamp,
  integer,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const accessGroups = pgTable("access_groups", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 64 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  description: text("description").notNull().default(""),
  tierLevel: integer("tier_level").notNull().default(0),
  priceLabel: varchar("price_label", { length: 40 }).notNull().default("Free"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 200 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 200 }).notNull(),
  role: varchar("role", { length: 20 }).notNull().default("member"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  token: varchar("token", { length: 255 }).notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const memberships = pgTable(
  "memberships",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    accessGroupId: integer("access_group_id")
      .notNull()
      .references(() => accessGroups.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => ({
    uniq: uniqueIndex("memberships_user_group_idx").on(t.userId, t.accessGroupId),
  }),
);

export const agents = pgTable("agents", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  tagline: varchar("tagline", { length: 220 }).notNull(),
  description: text("description").notNull(),
  category: varchar("category", { length: 60 }).notNull(),
  icon: varchar("icon", { length: 10 }).notNull().default("🤖"),
  accentFrom: varchar("accent_from", { length: 20 }).notNull().default("#6366f1"),
  accentTo: varchar("accent_to", { length: 20 }).notNull().default("#8b5cf6"),
  systemPrompt: text("system_prompt").notNull(),
  suggestedPrompts: text("suggested_prompts").notNull().default("[]"),
  requiredTier: integer("required_tier").notNull().default(0),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 140 }).notNull().unique(),
  title: varchar("title", { length: 220 }).notNull(),
  sourceType: varchar("source_type", { length: 20 }).notNull().default("seed"),
  filename: varchar("filename", { length: 255 }),
  description: text("description").notNull().default(""),
  agentId: integer("agent_id").references(() => agents.id, { onDelete: "set null" }),
  uploadedByUserId: integer("uploaded_by_user_id").references(() => users.id, {
    onDelete: "set null",
  }),
  content: text("content").notNull(),
  pages: integer("pages").notNull().default(1),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const documentChunks = pgTable("document_chunks", {
  id: serial("id").primaryKey(),
  documentId: integer("document_id")
    .notNull()
    .references(() => documents.id, { onDelete: "cascade" }),
  chunkIndex: integer("chunk_index").notNull(),
  content: text("content").notNull(),
});

export const conversations = pgTable("conversations", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }),
  agentId: integer("agent_id")
    .notNull()
    .references(() => agents.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 220 }).notNull().default("New conversation"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id")
    .notNull()
    .references(() => conversations.id, { onDelete: "cascade" }),
  role: varchar("role", { length: 20 }).notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const coverageReports = pgTable("coverage_reports", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 220 }).notNull(),
  logline: text("logline"),
  scriptExcerpt: text("script_excerpt").notNull(),
  report: text("report").notNull(),
  rating: varchar("rating", { length: 30 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
