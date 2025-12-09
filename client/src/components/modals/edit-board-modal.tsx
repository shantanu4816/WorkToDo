import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect } from "react";
import { Trash2, Plus, X } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useBoard } from "@/lib/board-store";
import { useToast } from "@/hooks/use-toast";
import type { Board, Column } from "@shared/schema";

const columnSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Column name is required"),
  color: z.string(),
});

const formSchema = z.object({
  name: z.string().min(1, "Board name is required").max(50, "Board name is too long"),
  columns: z.array(columnSchema),
});

type FormData = z.infer<typeof formSchema>;

const COLUMN_COLORS = [
  "#6366f1", // Indigo
  "#f59e0b", // Amber
  "#22c55e", // Green
  "#ef4444", // Red
  "#8b5cf6", // Violet
  "#06b6d4", // Cyan
  "#ec4899", // Pink
  "#84cc16", // Lime
];

interface EditBoardModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  board: Board;
  columns: Column[];
}

export function EditBoardModal({ open, onOpenChange, board, columns }: EditBoardModalProps) {
  const { updateBoard, addColumn, updateColumn, deleteColumn, deleteBoard } = useBoard();
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: board.name,
      columns: columns.map((c) => ({ id: c.id, name: c.name, color: c.color })),
    },
  });

  useEffect(() => {
    form.reset({
      name: board.name,
      columns: columns.map((c) => ({ id: c.id, name: c.name, color: c.color })),
    });
  }, [board, columns, form]);

  const watchedColumns = form.watch("columns");

  const addNewColumn = () => {
    const currentColumns = form.getValues("columns");
    const colorIndex = currentColumns.length % COLUMN_COLORS.length;
    form.setValue("columns", [
      ...currentColumns,
      { id: `new-${Date.now()}`, name: "", color: COLUMN_COLORS[colorIndex] },
    ]);
  };

  const removeColumn = (index: number) => {
    const currentColumns = form.getValues("columns");
    form.setValue(
      "columns",
      currentColumns.filter((_, i) => i !== index)
    );
  };

  const onSubmit = (data: FormData) => {
    updateBoard(board.id, data.name);

    // Handle column updates
    const existingColumnIds = columns.map((c) => c.id);
    const formColumnIds = data.columns.map((c) => c.id);

    // Delete removed columns
    existingColumnIds.forEach((id) => {
      if (!formColumnIds.includes(id)) {
        deleteColumn(id);
      }
    });

    // Update or add columns
    data.columns.forEach((col, index) => {
      if (col.id.startsWith("new-")) {
        addColumn(col.name, col.color, board.id);
      } else {
        updateColumn(col.id, col.name, col.color);
      }
    });

    toast({
      title: "Board updated",
      description: `"${data.name}" has been updated.`,
    });

    onOpenChange(false);
  };

  const handleDeleteBoard = () => {
    deleteBoard(board.id);
    toast({
      title: "Board deleted",
      description: `"${board.name}" has been deleted.`,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg" data-testid="modal-edit-board">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Edit Board</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium">Board Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. Platform Launch"
                      {...field}
                      data-testid="input-edit-board-name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-3">
              <FormLabel className="text-sm font-medium">Board Columns</FormLabel>
              <div className="space-y-2">
                {watchedColumns.map((column, index) => (
                  <div key={column.id} className="flex items-center gap-2">
                    <div
                      className="w-4 h-4 rounded-full flex-shrink-0"
                      style={{ backgroundColor: column.color }}
                    />
                    <FormField
                      control={form.control}
                      name={`columns.${index}.name`}
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormControl>
                            <Input
                              placeholder="Column name"
                              {...field}
                              data-testid={`input-column-name-${index}`}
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
                      onClick={() => removeColumn(index)}
                      data-testid={`button-remove-column-${index}`}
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
                onClick={addNewColumn}
                data-testid="button-add-column"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add New Column
              </Button>
            </div>

            <div className="flex justify-between gap-3">
              <Button
                type="button"
                variant="destructive"
                onClick={handleDeleteBoard}
                data-testid="button-delete-board"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Board
              </Button>
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  data-testid="button-cancel-edit-board"
                >
                  Cancel
                </Button>
                <Button type="submit" data-testid="button-submit-edit-board">
                  Save Changes
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
