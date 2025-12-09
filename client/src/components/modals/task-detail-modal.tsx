import { useState } from "react";
import { MoreVertical, Trash2, Edit } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useBoard } from "@/lib/board-store";
import { useToast } from "@/hooks/use-toast";
import { EditTaskModal } from "./edit-task-modal";
import type { Task, Column } from "@shared/schema";

interface TaskDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: Task;
  columns: Column[];
}

export function TaskDetailModal({
  open,
  onOpenChange,
  task,
  columns,
}: TaskDetailModalProps) {
  const { updateTask, deleteTask, toggleSubtask } = useBoard();
  const { toast } = useToast();
  const [showEditModal, setShowEditModal] = useState(false);

  const completedSubtasks = task.subtasks.filter((s) => s.isCompleted).length;
  const totalSubtasks = task.subtasks.length;

  const handleColumnChange = (columnId: string) => {
    updateTask(task.id, { columnId });
    toast({
      title: "Task moved",
      description: `Task moved to ${columns.find((c) => c.id === columnId)?.name}`,
    });
  };

  const handleDelete = () => {
    deleteTask(task.id);
    toast({
      title: "Task deleted",
      description: `"${task.title}" has been deleted.`,
    });
    onOpenChange(false);
  };

  const handleSubtaskToggle = (subtaskId: string) => {
    toggleSubtask(task.id, subtaskId);
  };

  if (showEditModal) {
    return (
      <EditTaskModal
        open={showEditModal}
        onOpenChange={(open) => {
          setShowEditModal(open);
          if (!open) {
            onOpenChange(false);
          }
        }}
        task={task}
        columns={columns}
      />
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg" data-testid="modal-task-detail">
        <DialogHeader className="flex flex-row items-start justify-between gap-4">
          <DialogTitle className="text-xl font-semibold pr-8">{task.title}</DialogTitle>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-12 top-4"
                data-testid="button-task-menu"
              >
                <MoreVertical className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => setShowEditModal(true)}
                data-testid="menu-edit-task"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Task
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={handleDelete}
                className="text-destructive focus:text-destructive"
                data-testid="menu-delete-task"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Task
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </DialogHeader>

        <div className="space-y-6">
          {task.description && (
            <p className="text-sm text-muted-foreground" data-testid="text-task-description">
              {task.description}
            </p>
          )}

          {totalSubtasks > 0 && (
            <div className="space-y-3">
              <Label className="text-sm font-medium">
                Subtasks ({completedSubtasks} of {totalSubtasks})
              </Label>
              <div className="space-y-2">
                {task.subtasks.map((subtask) => (
                  <div
                    key={subtask.id}
                    className="flex items-center gap-3 p-3 bg-muted/50 rounded-md hover-elevate"
                    data-testid={`subtask-item-${subtask.id}`}
                  >
                    <Checkbox
                      id={subtask.id}
                      checked={subtask.isCompleted}
                      onCheckedChange={() => handleSubtaskToggle(subtask.id)}
                      data-testid={`checkbox-subtask-${subtask.id}`}
                    />
                    <label
                      htmlFor={subtask.id}
                      className={`text-sm flex-1 cursor-pointer ${
                        subtask.isCompleted
                          ? "line-through text-muted-foreground"
                          : ""
                      }`}
                    >
                      {subtask.title}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label className="text-sm font-medium">Current Status</Label>
            <Select value={task.columnId} onValueChange={handleColumnChange}>
              <SelectTrigger data-testid="select-task-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {columns.map((column) => (
                  <SelectItem
                    key={column.id}
                    value={column.id}
                    data-testid={`option-status-${column.id}`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: column.color }}
                      />
                      {column.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
