import { useState } from "react";
import { GripVertical } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TaskDetailModal } from "@/components/modals/task-detail-modal";
import type { Task, Column } from "@shared/schema";

interface TaskCardProps {
  task: Task;
  columns: Column[];
  isDragging?: boolean;
}

export function TaskCard({ task, columns, isDragging }: TaskCardProps) {
  const [showDetail, setShowDetail] = useState(false);

  const completedSubtasks = task.subtasks.filter((s) => s.isCompleted).length;
  const totalSubtasks = task.subtasks.length;

  return (
    <>
      <Card
        className={`group p-4 cursor-pointer hover-elevate active-elevate-2 transition-shadow ${
          isDragging ? "shadow-lg opacity-90" : ""
        }`}
        onClick={() => setShowDetail(true)}
        data-testid={`task-card-${task.id}`}
      >
        <div className="flex items-start gap-2">
          <div className="invisible group-hover:visible flex-shrink-0 cursor-grab mt-0.5">
            <GripVertical className="w-4 h-4 text-muted-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-[15px] font-medium leading-snug line-clamp-2" data-testid={`text-task-title-${task.id}`}>
              {task.title}
            </h4>
            {totalSubtasks > 0 && (
              <p className="text-[13px] text-muted-foreground mt-2" data-testid={`text-subtask-count-${task.id}`}>
                {completedSubtasks} of {totalSubtasks} subtasks
              </p>
            )}
          </div>
        </div>
      </Card>

      <TaskDetailModal
        open={showDetail}
        onOpenChange={setShowDetail}
        task={task}
        columns={columns}
      />
    </>
  );
}
