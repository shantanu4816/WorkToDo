import {
  type User,
  type InsertUser,
  type Board,
  type InsertBoard,
  type UpdateBoard,
  type Column,
  type InsertColumn,
  type UpdateColumn,
  type Task,
  type InsertTask,
  type UpdateTask,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Board operations
  getBoards(): Promise<Board[]>;
  getBoard(id: string): Promise<Board | undefined>;
  createBoard(board: InsertBoard): Promise<Board>;
  updateBoard(id: string, board: UpdateBoard): Promise<Board | undefined>;
  deleteBoard(id: string): Promise<boolean>;

  // Column operations
  getColumnsByBoard(boardId: string): Promise<Column[]>;
  getColumn(id: string): Promise<Column | undefined>;
  createColumn(column: InsertColumn): Promise<Column>;
  updateColumn(id: string, column: UpdateColumn): Promise<Column | undefined>;
  deleteColumn(id: string): Promise<boolean>;

  // Task operations
  getTasksByColumn(columnId: string): Promise<Task[]>;
  getTask(id: string): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, task: UpdateTask): Promise<Task | undefined>;
  deleteTask(id: string): Promise<boolean>;
  moveTask(taskId: string, targetColumnId: string, newOrder: number): Promise<Task | undefined>;
  reorderTasks(columnId: string, taskIds: string[]): Promise<boolean>;

  // Combined operations
  getBoardData(boardId: string): Promise<{ board: Board; columns: Column[]; tasks: Task[] } | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private boards: Map<string, Board>;
  private columns: Map<string, Column>;
  private tasks: Map<string, Task>;

  constructor() {
    this.users = new Map();
    this.boards = new Map();
    this.columns = new Map();
    this.tasks = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Board operations
  async getBoards(): Promise<Board[]> {
    return Array.from(this.boards.values());
  }

  async getBoard(id: string): Promise<Board | undefined> {
    return this.boards.get(id);
  }

  async createBoard(insertBoard: InsertBoard): Promise<Board> {
    const id = randomUUID();
    const board: Board = { id, name: insertBoard.name };
    this.boards.set(id, board);
    return board;
  }

  async updateBoard(id: string, updates: UpdateBoard): Promise<Board | undefined> {
    const board = this.boards.get(id);
    if (!board) return undefined;
    const updated = { ...board, ...updates };
    this.boards.set(id, updated);
    return updated;
  }

  async deleteBoard(id: string): Promise<boolean> {
    if (!this.boards.has(id)) return false;

    // Delete all columns and tasks for this board
    const columns = Array.from(this.columns.values()).filter(
      (c) => c.boardId === id
    );
    for (const column of columns) {
      await this.deleteColumn(column.id);
    }

    this.boards.delete(id);
    return true;
  }

  // Column operations
  async getColumnsByBoard(boardId: string): Promise<Column[]> {
    return Array.from(this.columns.values())
      .filter((c) => c.boardId === boardId)
      .sort((a, b) => a.order - b.order);
  }

  async getColumn(id: string): Promise<Column | undefined> {
    return this.columns.get(id);
  }

  async createColumn(insertColumn: InsertColumn): Promise<Column> {
    const id = randomUUID();
    const existingColumns = await this.getColumnsByBoard(insertColumn.boardId);
    const order = insertColumn.order ?? existingColumns.length;
    const column: Column = {
      id,
      name: insertColumn.name,
      color: insertColumn.color,
      boardId: insertColumn.boardId,
      order,
    };
    this.columns.set(id, column);
    return column;
  }

  async updateColumn(id: string, updates: UpdateColumn): Promise<Column | undefined> {
    const column = this.columns.get(id);
    if (!column) return undefined;
    const updated = { ...column, ...updates };
    this.columns.set(id, updated);
    return updated;
  }

  async deleteColumn(id: string): Promise<boolean> {
    if (!this.columns.has(id)) return false;

    // Delete all tasks in this column
    const tasks = Array.from(this.tasks.values()).filter(
      (t) => t.columnId === id
    );
    for (const task of tasks) {
      this.tasks.delete(task.id);
    }

    this.columns.delete(id);
    return true;
  }

  // Task operations
  async getTasksByColumn(columnId: string): Promise<Task[]> {
    return Array.from(this.tasks.values())
      .filter((t) => t.columnId === columnId)
      .sort((a, b) => a.order - b.order);
  }

  async getTask(id: string): Promise<Task | undefined> {
    return this.tasks.get(id);
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const id = randomUUID();
    const existingTasks = await this.getTasksByColumn(insertTask.columnId);
    const order = insertTask.order ?? existingTasks.length;
    const task: Task = {
      id,
      title: insertTask.title,
      description: insertTask.description,
      subtasks: insertTask.subtasks,
      columnId: insertTask.columnId,
      order,
    };
    this.tasks.set(id, task);
    return task;
  }

  async updateTask(id: string, updates: UpdateTask): Promise<Task | undefined> {
    const task = this.tasks.get(id);
    if (!task) return undefined;
    const updated = { ...task, ...updates };
    this.tasks.set(id, updated);
    return updated;
  }

  async deleteTask(id: string): Promise<boolean> {
    return this.tasks.delete(id);
  }

  async moveTask(taskId: string, targetColumnId: string, newOrder: number): Promise<Task | undefined> {
    const task = this.tasks.get(taskId);
    if (!task) return undefined;

    const sourceColumnId = task.columnId;

    // Get all tasks in target column (excluding the moved task if same column)
    const targetTasks = Array.from(this.tasks.values())
      .filter((t) => t.columnId === targetColumnId && t.id !== taskId)
      .sort((a, b) => a.order - b.order);

    // Clamp newOrder to valid range
    const clampedOrder = Math.max(0, Math.min(newOrder, targetTasks.length));

    // Insert at new position and reorder
    targetTasks.splice(clampedOrder, 0, { ...task, columnId: targetColumnId });
    targetTasks.forEach((t, i) => {
      this.tasks.set(t.id, { ...this.tasks.get(t.id)!, columnId: targetColumnId, order: i });
    });

    // If moving between columns, reorder source column
    if (sourceColumnId !== targetColumnId) {
      const sourceTasks = Array.from(this.tasks.values())
        .filter((t) => t.columnId === sourceColumnId)
        .sort((a, b) => a.order - b.order);
      sourceTasks.forEach((t, i) => {
        this.tasks.set(t.id, { ...t, order: i });
      });
    }

    return this.tasks.get(taskId);
  }

  async reorderTasks(columnId: string, taskIds: string[]): Promise<boolean> {
    // Get all tasks in the column
    const columnTasks = Array.from(this.tasks.values()).filter(t => t.columnId === columnId);
    const columnTaskIds = new Set(columnTasks.map(t => t.id));
    
    // Remove duplicates from provided IDs while preserving order
    const seenIds = new Set<string>();
    const uniqueProvidedIds: string[] = [];
    for (const id of taskIds) {
      if (!seenIds.has(id) && columnTaskIds.has(id)) {
        seenIds.add(id);
        uniqueProvidedIds.push(id);
      }
    }
    
    // Find any tasks in the column that weren't in the provided list
    const missingIds = columnTasks
      .filter(t => !seenIds.has(t.id))
      .sort((a, b) => a.order - b.order)
      .map(t => t.id);
    
    // Combine: provided order first, then append missing tasks at the end
    const finalOrder = [...uniqueProvidedIds, ...missingIds];
    
    // Reorder all tasks with unique sequential indices
    finalOrder.forEach((id, index) => {
      const task = this.tasks.get(id);
      if (task) {
        this.tasks.set(id, { ...task, order: index });
      }
    });
    return true;
  }

  // Combined method to get board with all columns and tasks
  async getBoardData(boardId: string): Promise<{ board: Board; columns: Column[]; tasks: Task[] } | undefined> {
    const board = this.boards.get(boardId);
    if (!board) return undefined;
    
    const columns = await this.getColumnsByBoard(boardId);
    const tasks: Task[] = [];
    for (const column of columns) {
      const columnTasks = await this.getTasksByColumn(column.id);
      tasks.push(...columnTasks);
    }
    return { board, columns, tasks };
  }
}

export const storage = new MemStorage();
