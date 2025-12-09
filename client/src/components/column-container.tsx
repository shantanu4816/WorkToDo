import { useState } from "react";
import { Plus, MoreVertical, Trash2, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { TaskCard } from "@/components/task-card";
import { CreateTaskModal } from "@/components/modals/create-task-modal";
import { useBoard } from "@/lib/board-store";
import { useToast } from "@/hooks/use-toast";
import type { Column, Task } from "@shared/schema";

interface ColumnContainerProps {
  column: Column;
  tasks: Task[];
  allColumns: Column[];
  onDragStart: (taskId: string, sourceColumnId: string) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (targetColumnId: string, targetIndex: number) => void;
  draggedTaskId: string | null;
}

export function ColumnContainer({
  column,
  tasks,
  allColumns,
  onDragStart,
  onDragOver,
  onDrop,
  draggedTaskId,
}: ColumnContainerProps) {
  const { deleteColumn } = useBoard();
  const { toast } = useToast();
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [dropIndicatorIndex, setDropIndicatorIndex] = useState<number | null>(null);

  const handleDeleteColumn = () => {
    deleteColumn(column.id);
    toast({
      title: "Column deleted",
      description: `"${column.name}" has been deleted.`,
    });
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDropIndicatorIndex(index);
    onDragOver(e);
  };

  const handleDragLeave = () => {
    setDropIndicatorIndex(null);
  };

  const handleDrop = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDropIndicatorIndex(null);
    onDrop(column.id, index);
  };

  const handleColumnDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDropIndicatorIndex(null);
    onDrop(column.id, tasks.length);
  };

  return (
    <>
      <div
        className="flex flex-col min-w-[280px] max-w-[320px] h-full"
        onDragOver={(e) => {
          e.preventDefault();
          onDragOver(e);
        }}
        onDrop={handleColumnDrop}
        data-testid={`column-${column.id}`}
      >
        <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-border">
          <div className="flex items-center gap-3">
            <div
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: column.color }}
            />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {column.name}
            </h3>
            <Badge variant="secondary" className="text-xs">
              {tasks.length}
            </Badge>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" data-testid={`button-column-menu-${column.id}`}>
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={handleDeleteColumn}
                className="text-destructive focus:text-destructive"
                data-testid={`menu-delete-column-${column.id}`}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Column
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <ScrollArea className="flex-1 -mx-1 px-1">
          <div className="space-y-3 pb-3" onDragLeave={handleDragLeave}>
            {tasks.map((task, index) => (
              <div
                key={task.id}
                draggable
                onDragStart={() => onDragStart(task.id, column.id)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDrop={(e) => handleDrop(e, index)}
                className="relative"
              >
                {dropIndicatorIndex === index && draggedTaskId && (
                  <div className="absolute -top-1.5 left-0 right-0 h-0.5 bg-primary rounded-full" />
                )}
                <TaskCard
                  task={task}
                  columns={allColumns}
                  isDragging={draggedTaskId === task.id}
                />
              </div>
            ))}
            {dropIndicatorIndex === tasks.length && draggedTaskId && (
              <div className="h-0.5 bg-primary rounded-full" />
            )}
          </div>
        </ScrollArea>

        <Button
          variant="ghost"
          className="mt-3 w-full justify-start gap-2 text-muted-foreground"
          onClick={() => setShowCreateTask(true)}
          data-testid={`button-add-task-${column.id}`}
        >
          <Plus className="w-4 h-4" />
          Add Task
        </Button>
      </div>

      <CreateTaskModal
        open={showCreateTask}
        onOpenChange={setShowCreateTask}
        columns={allColumns}
        defaultColumnId={column.id}
      />
    </>
  );
}
