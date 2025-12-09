import { createContext, useContext, useState, useCallback, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Board, Column, Task, Subtask } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

interface BoardData {
  board: Board;
  columns: Column[];
  tasks: Task[];
}

interface BoardContextType {
  boards: Board[];
  columns: Column[];
  tasks: Task[];
  activeBoard: Board | null;
  setActiveBoard: (board: Board | null) => void;
  addBoard: (name: string) => Promise<Board>;
  updateBoard: (id: string, name: string) => Promise<void>;
  deleteBoard: (id: string) => Promise<void>;
  addColumn: (name: string, color: string, boardId: string) => Promise<Column>;
  updateColumn: (id: string, name: string, color: string) => Promise<void>;
  deleteColumn: (id: string) => Promise<void>;
  addTask: (title: string, description: string, subtasks: Subtask[], columnId: string) => Promise<Task>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  moveTask: (taskId: string, targetColumnId: string, newOrder: number) => Promise<void>;
  reorderTasks: (columnId: string, taskIds: string[]) => Promise<void>;
  toggleSubtask: (taskId: string, subtaskId: string) => Promise<void>;
  getColumnsByBoard: (boardId: string) => Column[];
  getTasksByColumn: (columnId: string) => Task[];
  isLoading: boolean;
  refetchData: () => void;
}

const BoardContext = createContext<BoardContextType | undefined>(undefined);

export function BoardProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [activeBoard, setActiveBoardState] = useState<Board | null>(null);

  // Fetch boards
  const { data: boards = [], isLoading: boardsLoading } = useQuery<Board[]>({
    queryKey: ["/api/boards"],
  });

  // Set first board as active when boards load (using useEffect to avoid render-time state update)
  useEffect(() => {
    if (boards.length > 0 && !activeBoard) {
      setActiveBoardState(boards[0]);
    }
  }, [boards, activeBoard]);

  // Fetch board data (columns and tasks) using combined endpoint
  const { data: boardData, isLoading: boardDataLoading } = useQuery<BoardData>({
    queryKey: ["/api/boards", activeBoard?.id, "data"],
    queryFn: async () => {
      if (!activeBoard) throw new Error("No active board");
      const res = await fetch(`/api/boards/${activeBoard.id}/data`);
      if (!res.ok) throw new Error("Failed to fetch board data");
      return res.json();
    },
    enabled: !!activeBoard,
  });

  const columns = boardData?.columns || [];
  const tasks = boardData?.tasks || [];

  const isLoading = boardsLoading || boardDataLoading;

  const setActiveBoard = useCallback((board: Board | null) => {
    setActiveBoardState(board);
  }, []);

  const refetchData = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["/api/boards"] });
    if (activeBoard) {
      queryClient.invalidateQueries({ queryKey: ["/api/boards", activeBoard.id, "data"] });
    }
  }, [queryClient, activeBoard]);

  // Board mutations
  const addBoard = useCallback(async (name: string): Promise<Board> => {
    const res = await apiRequest("POST", "/api/boards", { name });
    const newBoard = await res.json();
    queryClient.invalidateQueries({ queryKey: ["/api/boards"] });
    setActiveBoardState(newBoard);
    return newBoard;
  }, [queryClient]);

  const updateBoard = useCallback(async (id: string, name: string): Promise<void> => {
    await apiRequest("PATCH", `/api/boards/${id}`, { name });
    queryClient.invalidateQueries({ queryKey: ["/api/boards"] });
    queryClient.invalidateQueries({ queryKey: ["/api/boards", id, "data"] });
    if (activeBoard?.id === id) {
      setActiveBoardState({ ...activeBoard, name });
    }
  }, [queryClient, activeBoard]);

  const deleteBoard = useCallback(async (id: string): Promise<void> => {
    const wasActive = activeBoard?.id === id;
    await apiRequest("DELETE", `/api/boards/${id}`);
    
    // Refetch boards to get the updated list
    await queryClient.invalidateQueries({ queryKey: ["/api/boards"] });
    
    if (wasActive) {
      // Fetch the updated boards list
      const updatedBoards = await queryClient.fetchQuery<Board[]>({ queryKey: ["/api/boards"] });
      setActiveBoardState(updatedBoards?.[0] || null);
    }
  }, [queryClient, activeBoard]);

  // Column mutations
  const addColumn = useCallback(async (name: string, color: string, boardId: string): Promise<Column> => {
    const res = await apiRequest("POST", "/api/columns", { name, color, boardId });
    const newColumn = await res.json();
    queryClient.invalidateQueries({ queryKey: ["/api/boards", boardId, "data"] });
    return newColumn;
  }, [queryClient]);

  const updateColumn = useCallback(async (id: string, name: string, color: string): Promise<void> => {
    await apiRequest("PATCH", `/api/columns/${id}`, { name, color });
    if (activeBoard) {
      queryClient.invalidateQueries({ queryKey: ["/api/boards", activeBoard.id, "data"] });
    }
  }, [queryClient, activeBoard]);

  const deleteColumn = useCallback(async (id: string): Promise<void> => {
    await apiRequest("DELETE", `/api/columns/${id}`);
    if (activeBoard) {
      queryClient.invalidateQueries({ queryKey: ["/api/boards", activeBoard.id, "data"] });
    }
  }, [queryClient, activeBoard]);

  // Task mutations
  const addTask = useCallback(async (title: string, description: string, subtasks: Subtask[], columnId: string): Promise<Task> => {
    const res = await apiRequest("POST", "/api/tasks", { title, description, subtasks, columnId });
    const newTask = await res.json();
    if (activeBoard) {
      queryClient.invalidateQueries({ queryKey: ["/api/boards", activeBoard.id, "data"] });
    }
    return newTask;
  }, [queryClient, activeBoard]);

  const updateTask = useCallback(async (id: string, updates: Partial<Task>): Promise<void> => {
    await apiRequest("PATCH", `/api/tasks/${id}`, updates);
    if (activeBoard) {
      queryClient.invalidateQueries({ queryKey: ["/api/boards", activeBoard.id, "data"] });
    }
  }, [queryClient, activeBoard]);

  const deleteTask = useCallback(async (id: string): Promise<void> => {
    await apiRequest("DELETE", `/api/tasks/${id}`);
    if (activeBoard) {
      queryClient.invalidateQueries({ queryKey: ["/api/boards", activeBoard.id, "data"] });
    }
  }, [queryClient, activeBoard]);

  const moveTask = useCallback(async (taskId: string, targetColumnId: string, newOrder: number): Promise<void> => {
    await apiRequest("POST", `/api/tasks/${taskId}/move`, { targetColumnId, newOrder });
    if (activeBoard) {
      queryClient.invalidateQueries({ queryKey: ["/api/boards", activeBoard.id, "data"] });
    }
  }, [queryClient, activeBoard]);

  const reorderTasks = useCallback(async (columnId: string, taskIds: string[]): Promise<void> => {
    await apiRequest("POST", `/api/columns/${columnId}/reorder`, { taskIds });
    if (activeBoard) {
      queryClient.invalidateQueries({ queryKey: ["/api/boards", activeBoard.id, "data"] });
    }
  }, [queryClient, activeBoard]);

  const toggleSubtask = useCallback(async (taskId: string, subtaskId: string): Promise<void> => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    const updatedSubtasks = task.subtasks.map(s =>
      s.id === subtaskId ? { ...s, isCompleted: !s.isCompleted } : s
    );
    await updateTask(taskId, { subtasks: updatedSubtasks });
  }, [tasks, updateTask]);

  const getColumnsByBoard = useCallback((boardId: string): Column[] => {
    return columns.filter(c => c.boardId === boardId).sort((a, b) => a.order - b.order);
  }, [columns]);

  const getTasksByColumn = useCallback((columnId: string): Task[] => {
    return tasks.filter(t => t.columnId === columnId).sort((a, b) => a.order - b.order);
  }, [tasks]);

  return (
    <BoardContext.Provider
      value={{
        boards,
        columns,
        tasks,
        activeBoard,
        setActiveBoard,
        addBoard,
        updateBoard,
        deleteBoard,
        addColumn,
        updateColumn,
        deleteColumn,
        addTask,
        updateTask,
        deleteTask,
        moveTask,
        reorderTasks,
        toggleSubtask,
        getColumnsByBoard,
        getTasksByColumn,
        isLoading,
        refetchData,
      }}
    >
      {children}
    </BoardContext.Provider>
  );
}

export function useBoard() {
  const context = useContext(BoardContext);
  if (!context) {
    throw new Error("useBoard must be used within a BoardProvider");
  }
  return context;
}
