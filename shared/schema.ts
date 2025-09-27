import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table - both students and admins
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  role: text("role").notNull().default("student"), // "student" or "admin"
  createdAt: timestamp("created_at").defaultNow(),
});

// Academic years (Year 1, Year 2, etc.)
export const years = pgTable("years", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(), // "Year 1", "Year 2", etc.
  description: text("description"),
  order: integer("order").notNull().default(1),
});

// Modules within each year
export const modules = pgTable("modules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  yearId: varchar("year_id").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  order: integer("order").notNull().default(1),
});

// Quizzes (QCM)
export const quizzes = pgTable("quizzes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  moduleId: varchar("module_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  isPaid: boolean("is_paid").default(false),
  timeLimit: integer("time_limit"), // in minutes
  createdAt: timestamp("created_at").defaultNow(),
});

// Quiz questions
export const questions = pgTable("questions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  quizId: varchar("quiz_id").notNull(),
  questionText: text("question_text").notNull(),
  imageUrl: text("image_url"), // optional image
  choices: jsonb("choices").notNull(), // array of choices [{"id": "A", "text": "..."}]
  correctAnswers: jsonb("correct_answers").notNull(), // array of correct choice IDs ["A", "C"]
  explanation: text("explanation"),
  order: integer("order").notNull().default(1),
});

// Exams
export const exams = pgTable("exams", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  moduleId: varchar("module_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  isPaid: boolean("is_paid").default(false),
  timeLimit: integer("time_limit").notNull(), // in minutes
  examFileUrl: text("exam_file_url"), // PDF/Word file
  createdAt: timestamp("created_at").defaultNow(),
});

// Subscription offers
export const subscriptionOffers = pgTable("subscription_offers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(), // "Year 1 Only", "All Years", etc.
  description: text("description"),
  yearIds: jsonb("year_ids").notNull(), // array of year IDs
  price: text("price").notNull(),
  duration: text("duration").notNull(), // "1 year", "6 months", etc.
});

// Student subscriptions
export const subscriptions = pgTable("subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  offerId: varchar("offer_id").notNull(),
  status: text("status").notNull().default("pending"), // "pending", "approved", "rejected"
  paymentProofUrl: text("payment_proof_url"),
  createdAt: timestamp("created_at").defaultNow(),
  approvedAt: timestamp("approved_at"),
});

// Student favorites
export const favorites = pgTable("favorites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  itemType: text("item_type").notNull(), // "quiz" or "exam"
  itemId: varchar("item_id").notNull(), // quiz or exam ID
  createdAt: timestamp("created_at").defaultNow(),
});

// Quiz attempts and results
export const quizAttempts = pgTable("quiz_attempts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  quizId: varchar("quiz_id").notNull(),
  answers: jsonb("answers").notNull(), // {questionId: selectedChoiceIds[]}
  score: integer("score").notNull(), // percentage
  completedAt: timestamp("completed_at").defaultNow(),
});

// Exam attempts
export const examAttempts = pgTable("exam_attempts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  examId: varchar("exam_id").notNull(),
  answerFileUrl: text("answer_file_url"),
  score: integer("score"), // can be null if not graded yet
  status: text("status").default("submitted"), // "submitted", "graded"
  submittedAt: timestamp("submitted_at").defaultNow(),
  gradedAt: timestamp("graded_at"),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  role: true,
});

export const insertYearSchema = createInsertSchema(years).pick({
  name: true,
  description: true,
  order: true,
});

export const insertModuleSchema = createInsertSchema(modules).pick({
  yearId: true,
  name: true,
  description: true,
  order: true,
});

export const insertQuizSchema = createInsertSchema(quizzes).pick({
  moduleId: true,
  title: true,
  description: true,
  isPaid: true,
  timeLimit: true,
});

export const insertQuestionSchema = createInsertSchema(questions).pick({
  quizId: true,
  questionText: true,
  imageUrl: true,
  choices: true,
  correctAnswers: true,
  explanation: true,
  order: true,
});

export const insertExamSchema = createInsertSchema(exams).pick({
  moduleId: true,
  title: true,
  description: true,
  isPaid: true,
  timeLimit: true,
  examFileUrl: true,
});

export const insertSubscriptionOfferSchema = createInsertSchema(subscriptionOffers).pick({
  name: true,
  description: true,
  yearIds: true,
  price: true,
  duration: true,
});

export const insertSubscriptionSchema = createInsertSchema(subscriptions).pick({
  userId: true,
  offerId: true,
  paymentProofUrl: true,
});

export const insertFavoriteSchema = createInsertSchema(favorites).pick({
  userId: true,
  itemType: true,
  itemId: true,
});

export const insertQuizAttemptSchema = createInsertSchema(quizAttempts).pick({
  userId: true,
  quizId: true,
  answers: true,
  score: true,
});

export const insertExamAttemptSchema = createInsertSchema(examAttempts).pick({
  userId: true,
  examId: true,
  answerFileUrl: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Year = typeof years.$inferSelect;
export type Module = typeof modules.$inferSelect;
export type Quiz = typeof quizzes.$inferSelect;
export type Question = typeof questions.$inferSelect;
export type Exam = typeof exams.$inferSelect;
export type SubscriptionOffer = typeof subscriptionOffers.$inferSelect;
export type Subscription = typeof subscriptions.$inferSelect;
export type Favorite = typeof favorites.$inferSelect;
export type QuizAttempt = typeof quizAttempts.$inferSelect;
export type ExamAttempt = typeof examAttempts.$inferSelect;

// Choice interface for questions
export interface Choice {
  id: string;
  text: string;
}

// Stats interface for dashboard
export interface StudentStats {
  totalQuizzes: number;
  completedQuizzes: number;
  averageScore: number;
  totalExams: number;
  completedExams: number;
  favoriteItems: number;
}