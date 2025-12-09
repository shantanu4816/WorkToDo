import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect } from "react";
import { Plus, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useBoard } from "@/lib/board-store";
import { useToast } from "@/hooks/use-toast";
import type { Task, Column } from "@shared/schema";

const subtaskSchema = z.object({
  id: z.string(),
  title: z.string().min(1, "Subtask title is required"),
  isCompleted: z.boolean(),
});

const formSchema = z.object({
  title: z.string().min(1, "Task title is required").max(100, "Task title is too long"),
  description: z.string().max(500, "Description is too long"),
  subtasks: z.array(subtaskSchema),
  columnId: z.string().min(1, "Please select a column"),
});

type FormData = z.infer<typeof formSchema>;

interface EditTaskModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: Task;
  columns: Column[];
}

export function EditTaskModal({
  open,
  onOpenChange,
  task,
  columns,
}: EditTaskModalProps) {
  const { updateTask } = useBoard();
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: task.title,
      description: task.description,
      subtasks: task.subtasks,
      columnId: task.columnId,
    },
  });

  useEffect(() => {
    form.reset({
      title: task.title,
      description: task.description,
      subtasks: task.subtasks,
      columnId: task.columnId,
    });
  }, [task, form]);

  const watchedSubtasks = form.watch("subtasks");

  const addSubtask = () => {
    const currentSubtasks = form.getValues("subtasks");
    form.setValue("subtasks", [
      ...currentSubtasks,
      { id: `subtask-${Date.now()}`, title: "", isCompleted: false },
    ]);
  };

  const removeSubtask = (index: number) => {
    const currentSubtasks = form.getValues("subtasks");
    form.setValue(
      "subtasks",
      currentSubtasks.filter((_, i) => i !== index)
    );
  };

  const onSubmit = (data: FormData) => {
    updateTask(task.id, {
      title: data.title,
      description: data.description,
      subtasks: data.subtasks,
      columnId: data.columnId,
    });

    toast({
      title: "Task updated",
      description: `"${data.title}" has been updated.`,
    });

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg" data-testid="modal-edit-task">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Edit Task</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium">Title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. Build login page"
                      {...field}
                      data-testid="input-edit-task-title"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium">Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g. It's always good to take a break..."
                      className="min-h-[100px] resize-none"
                      {...field}
                      data-testid="input-edit-task-description"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-3">
              <FormLabel className="text-sm font-medium">Subtasks</FormLabel>
              <div className="space-y-2">
                {watchedSubtasks.map((subtask, index) => (
                  <div key={subtask.id} className="flex items-center gap-2">
                    <FormField
                      control={form.control}
                      name={`subtasks.${index}.title`}
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormControl>
                            <Input
                              placeholder="e.g. Make coffee"
                              {...field}
                              data-testid={`input-edit-subtask-${index}`}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeSubtask(index)}
                      data-testid={`button-remove-edit-subtask-${index}`}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
              <Button
                type="button"
                variant="secondary"
                className="w-full"
                onClick={addSubtask}
                data-testid="button-add-edit-subtask"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add New Subtask
              </Button>
            </div>

            <FormField
              control={form.control}
              name="columnId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium">Status</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-edit-task-column">
                        <SelectValue placeholder="Select a column" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {columns.map((column) => (
                        <SelectItem
                          key={column.id}
                          value={column.id}
                          data-testid={`option-edit-column-${column.id}`}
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
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel-edit-task"
              >
                Cancel
              </Button>
              <Button type="submit" data-testid="button-submit-edit-task">
                Save Changes
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
