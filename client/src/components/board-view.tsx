import { useState } from "react";
import { Plus, Settings, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { ColumnContainer } from "@/components/column-container";
import { CreateTaskModal } from "@/components/modals/create-task-modal";
import { EditBoardModal } from "@/components/modals/edit-board-modal";
import { CreateBoardModal } from "@/components/modals/create-board-modal";
import { useBoard } from "@/lib/board-store";
import type { Board, Column, Task } from "@shared/schema";

interface BoardViewProps {
  board: Board;
  columns: Column[];
  tasks: Task[];
}

export function BoardView({ board, columns, tasks }: BoardViewProps) {
  const { moveTask, getTasksByColumn, addColumn } = useBoard();
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [showEditBoard, setShowEditBoard] = useState(false);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [sourceColumnId, setSourceColumnId] = useState<string | null>(null);

  const handleDragStart = (taskId: string, columnId: string) => {
    setDraggedTaskId(taskId);
    setSourceColumnId(columnId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (targetColumnId: string, targetIndex: number) => {
    if (draggedTaskId) {
      moveTask(draggedTaskId, targetColumnId, targetIndex);
    }
    setDraggedTaskId(null);
    setSourceColumnId(null);
  };

  const handleAddColumn = () => {
    const colors = ["#6366f1", "#f59e0b", "#22c55e", "#ef4444", "#8b5cf6", "#06b6d4"];
    const colorIndex = columns.length % colors.length;
    addColumn(`Column ${columns.length + 1}`, colors[colorIndex], board.id);
  };

  if (columns.length === 0) {
    return (
      <div className="flex flex-col h-full">
        <header className="flex items-center justify-between gap-4 h-16 px-4 md:px-6 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex items-center gap-4">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <h1 className="text-xl font-semibold" data-testid="text-board-name">
              {board.name}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowEditBoard(true)}
              data-testid="button-edit-board"
            >
              <Settings className="w-5 h-5" />
            </Button>
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center max-w-md space-y-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center">
              <LayoutGrid className="w-8 h-8 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold">This board is empty</h2>
            <p className="text-muted-foreground">
              Create a new column to get started with organizing your tasks.
            </p>
            <Button onClick={handleAddColumn} data-testid="button-create-column-empty">
              <Plus className="w-4 h-4 mr-2" />
              Add New Column
            </Button>
          </div>
        </div>

        <EditBoardModal
          open={showEditBoard}
          onOpenChange={setShowEditBoard}
          board={board}
          columns={columns}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center justify-between gap-4 h-16 px-4 md:px-6 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <SidebarTrigger data-testid="button-sidebar-toggle" />
          <h1 className="text-xl font-semibold" data-testid="text-board-name">
            {board.name}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Button
            onClick={() => setShowCreateTask(true)}
            data-testid="button-add-task-header"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add New Task
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowEditBoard(true)}
            data-testid="button-edit-board"
          >
            <Settings className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <ScrollArea className="flex-1">
        <div className="flex gap-6 p-6 h-full min-h-[calc(100vh-4rem)]">
          {columns.map((column) => (
            <ColumnContainer
              key={column.id}
              column={column}
              tasks={getTasksByColumn(column.id)}
              allColumns={columns}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              draggedTaskId={draggedTaskId}
            />
          ))}

          <div className="min-w-[280px]">
            <Button
              variant="outline"
              className="w-full h-full min-h-[200px] border-dashed text-muted-foreground"
              onClick={handleAddColumn}
              data-testid="button-add-column"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add New Column
            </Button>
          </div>
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>

      <CreateTaskModal
        open={showCreateTask}
        onOpenChange={setShowCreateTask}
        columns={columns}
        defaultColumnId={columns[0]?.id}
      />

      <EditBoardModal
        open={showEditBoard}
        onOpenChange={setShowEditBoard}
        board={board}
        columns={columns}
      />
    </div>
  );
}
