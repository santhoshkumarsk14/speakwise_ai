import { sql } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  integer,
  text,
  real,
  boolean,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  subscriptionTier: varchar("subscription_tier").notNull().default("free"), // free, pro, team
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  monthlyMinutesUsed: integer("monthly_minutes_used").notNull().default(0),
  lastResetDate: timestamp("last_reset_date").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Practice sessions table
export const practiceSessions = pgTable("practice_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: varchar("type").notNull(), // 'solo' or 'meeting'
  roomId: varchar("room_id"), // for meeting rooms
  duration: integer("duration").notNull().default(0), // in seconds
  fluencyScore: real("fluency_score"), // 1-10 scale
  grammarAccuracy: real("grammar_accuracy"), // percentage
  status: varchar("status").notNull().default("active"), // active, completed
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPracticeSessionSchema = createInsertSchema(practiceSessions).omit({
  id: true,
  createdAt: true,
});

export type InsertPracticeSession = z.infer<typeof insertPracticeSessionSchema>;
export type PracticeSession = typeof practiceSessions.$inferSelect;

// Transcripts table - stores original speech
export const transcripts = pgTable("transcripts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull().references(() => practiceSessions.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  originalText: text("original_text").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
  speakerLabel: varchar("speaker_label"), // for multi-speaker sessions
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTranscriptSchema = createInsertSchema(transcripts).omit({
  id: true,
  createdAt: true,
});

export type InsertTranscript = z.infer<typeof insertTranscriptSchema>;
export type Transcript = typeof transcripts.$inferSelect;

// Corrections table - stores AI corrections and suggestions
export const corrections = pgTable("corrections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  transcriptId: varchar("transcript_id").notNull().references(() => transcripts.id, { onDelete: "cascade" }),
  correctedText: text("corrected_text").notNull(),
  professionalText: text("professional_text"),
  grammarIssues: jsonb("grammar_issues").$type<Array<{
    type: string;
    original: string;
    suggestion: string;
    explanation: string;
  }>>(),
  vocabularySuggestions: jsonb("vocabulary_suggestions").$type<Array<{
    original: string;
    suggestion: string;
    context: string;
  }>>(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCorrectionSchema = createInsertSchema(corrections).omit({
  id: true,
  createdAt: true,
});

export type InsertCorrection = z.infer<typeof insertCorrectionSchema>;
export type Correction = typeof corrections.$inferSelect;

// Session reports table - aggregated analytics per session
export const sessionReports = pgTable("session_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull().references(() => practiceSessions.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  topMistakes: jsonb("top_mistakes").$type<Array<{
    type: string;
    count: number;
    examples: string[];
  }>>(),
  vocabularyToImprove: jsonb("vocabulary_to_improve").$type<Array<{
    word: string;
    betterAlternatives: string[];
  }>>(),
  fluencyScore: real("fluency_score").notNull(),
  grammarAccuracy: real("grammar_accuracy").notNull(),
  totalWords: integer("total_words").notNull(),
  correctWords: integer("correct_words").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSessionReportSchema = createInsertSchema(sessionReports).omit({
  id: true,
  createdAt: true,
});

export type InsertSessionReport = z.infer<typeof insertSessionReportSchema>;
export type SessionReport = typeof sessionReports.$inferSelect;

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  practiceSessions: many(practiceSessions),
  transcripts: many(transcripts),
  sessionReports: many(sessionReports),
}));

export const practiceSessionsRelations = relations(practiceSessions, ({ one, many }) => ({
  user: one(users, {
    fields: [practiceSessions.userId],
    references: [users.id],
  }),
  transcripts: many(transcripts),
  sessionReports: many(sessionReports),
}));

export const transcriptsRelations = relations(transcripts, ({ one, many }) => ({
  session: one(practiceSessions, {
    fields: [transcripts.sessionId],
    references: [practiceSessions.id],
  }),
  user: one(users, {
    fields: [transcripts.userId],
    references: [users.id],
  }),
  corrections: many(corrections),
}));

export const correctionsRelations = relations(corrections, ({ one }) => ({
  transcript: one(transcripts, {
    fields: [corrections.transcriptId],
    references: [transcripts.id],
  }),
}));

export const sessionReportsRelations = relations(sessionReports, ({ one }) => ({
  session: one(practiceSessions, {
    fields: [sessionReports.sessionId],
    references: [practiceSessions.id],
  }),
  user: one(users, {
    fields: [sessionReports.userId],
    references: [users.id],
  }),
}));
