import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Subtask type
export interface Subtask {
  id: string;
  title: string;
  isCompleted: boolean;
}

// Task type
export interface Task {
  id: string;
  title: string;
  description: string;
  subtasks: Subtask[];
  columnId: string;
  order: number;
}

// Column type
export interface Column {
  id: string;
  name: string;
  color: string;
  boardId: string;
  order: number;
}

// Board type
export interface Board {
  id: string;
  name: string;
}

// Insert types
export interface InsertBoard {
  name: string;
}

export interface InsertColumn {
  name: string;
  color: string;
  boardId: string;
  order?: number;
}

export interface InsertTask {
  title: string;
  description: string;
  subtasks: Subtask[];
  columnId: string;
  order?: number;
}

// Update types
export interface UpdateBoard {
  name?: string;
}

export interface UpdateColumn {
  name?: string;
  color?: string;
  order?: number;
}

export interface UpdateTask {
  title?: string;
  description?: string;
  subtasks?: Subtask[];
  columnId?: string;
  order?: number;
}

// Zod schemas for validation
export const subtaskSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Subtask title is required"),
  isCompleted: z.boolean(),
});

export const insertTaskSchema = z.object({
  title: z.string().min(1, "Task title is required"),
  description: z.string(),
  subtasks: z.array(subtaskSchema),
  columnId: z.string().min(1, "Column is required"),
  order: z.number().optional(),
});

export const insertColumnSchema = z.object({
  name: z.string().min(1, "Column name is required"),
  color: z.string(),
  boardId: z.string().min(1, "Board ID is required"),
  order: z.number().optional(),
});

export const insertBoardSchema = z.object({
  name: z.string().min(1, "Board name is required"),
});

export const updateTaskSchema = insertTaskSchema.partial();
export const updateColumnSchema = insertColumnSchema.partial();
export const updateBoardSchema = insertBoardSchema.partial();
