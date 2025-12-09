import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertBoardSchema,
  updateBoardSchema,
  insertColumnSchema,
  updateColumnSchema,
  insertTaskSchema,
  updateTaskSchema,
  type Task,
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Board routes
  app.get("/api/boards", async (_req, res) => {
    const boards = await storage.getBoards();
    res.json(boards);
  });

  app.get("/api/boards/:id", async (req, res) => {
    const board = await storage.getBoard(req.params.id);
    if (!board) {
      return res.status(404).json({ message: "Board not found" });
    }
    res.json(board);
  });

  app.post("/api/boards", async (req, res) => {
    const result = insertBoardSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid board data", errors: result.error.errors });
    }
    const board = await storage.createBoard(result.data);
    res.status(201).json(board);
  });

  app.patch("/api/boards/:id", async (req, res) => {
    const result = updateBoardSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid board data", errors: result.error.errors });
    }
    const board = await storage.updateBoard(req.params.id, result.data);
    if (!board) {
      return res.status(404).json({ message: "Board not found" });
    }
    res.json(board);
  });

  app.delete("/api/boards/:id", async (req, res) => {
    const deleted = await storage.deleteBoard(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Board not found" });
    }
    res.status(204).send();
  });

  // Get board with all columns and tasks in one request
  app.get("/api/boards/:boardId/data", async (req, res) => {
    const data = await storage.getBoardData(req.params.boardId);
    if (!data) {
      return res.status(404).json({ message: "Board not found" });
    }
    res.json(data);
  });

  // Column routes
  app.get("/api/boards/:boardId/columns", async (req, res) => {
    const columns = await storage.getColumnsByBoard(req.params.boardId);
    res.json(columns);
  });

  app.post("/api/columns", async (req, res) => {
    const result = insertColumnSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid column data", errors: result.error.errors });
    }
    const column = await storage.createColumn(result.data);
    res.status(201).json(column);
  });

  app.patch("/api/columns/:id", async (req, res) => {
    const result = updateColumnSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid column data", errors: result.error.errors });
    }
    const column = await storage.updateColumn(req.params.id, result.data);
    if (!column) {
      return res.status(404).json({ message: "Column not found" });
    }
    res.json(column);
  });

  app.delete("/api/columns/:id", async (req, res) => {
    const deleted = await storage.deleteColumn(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Column not found" });
    }
    res.status(204).send();
  });

  // Task routes
  app.get("/api/columns/:columnId/tasks", async (req, res) => {
    const tasks = await storage.getTasksByColumn(req.params.columnId);
    res.json(tasks);
  });

  app.get("/api/tasks/:id", async (req, res) => {
    const task = await storage.getTask(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    res.json(task);
  });

  app.post("/api/tasks", async (req, res) => {
    const result = insertTaskSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid task data", errors: result.error.errors });
    }
    const task = await storage.createTask(result.data);
    res.status(201).json(task);
  });

  app.patch("/api/tasks/:id", async (req, res) => {
    const result = updateTaskSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid task data", errors: result.error.errors });
    }
    const task = await storage.updateTask(req.params.id, result.data);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    res.json(task);
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    const deleted = await storage.deleteTask(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Task not found" });
    }
    res.status(204).send();
  });

  // Task movement
  app.post("/api/tasks/:id/move", async (req, res) => {
    const moveSchema = z.object({
      targetColumnId: z.string(),
      newOrder: z.number(),
    });
    const result = moveSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid move data", errors: result.error.errors });
    }
    const task = await storage.moveTask(req.params.id, result.data.targetColumnId, result.data.newOrder);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    res.json(task);
  });

  // Task reordering
  app.post("/api/columns/:columnId/reorder", async (req, res) => {
    const reorderSchema = z.object({
      taskIds: z.array(z.string()),
    });
    const result = reorderSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ message: "Invalid reorder data", errors: result.error.errors });
    }
    await storage.reorderTasks(req.params.columnId, result.data.taskIds);
    res.json({ success: true });
  });

  return httpServer;
}
