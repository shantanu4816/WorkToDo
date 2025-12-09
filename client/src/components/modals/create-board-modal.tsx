import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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

const formSchema = z.object({
  name: z.string().min(1, "Board name is required").max(50, "Board name is too long"),
});

type FormData = z.infer<typeof formSchema>;

interface CreateBoardModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateBoardModal({ open, onOpenChange }: CreateBoardModalProps) {
  const { addBoard, addColumn } = useBoard();
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
    },
  });

  const onSubmit = async (data: FormData) => {
    try {
      const board = await addBoard(data.name);

      // Add default columns
      await addColumn("Todo", "#6366f1", board.id);
      await addColumn("In Progress", "#f59e0b", board.id);
      await addColumn("Done", "#22c55e", board.id);

      toast({
        title: "Board created",
        description: `"${data.name}" has been created with default columns.`,
      });

      form.reset();
      onOpenChange(false);
    } catch (err: any) {
      toast({
        title: "Failed to create board",
        description: err?.message || String(err),
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg" data-testid="modal-create-board">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Create New Board</DialogTitle>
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
                      data-testid="input-board-name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel-create-board"
              >
                Cancel
              </Button>
              <Button type="submit" data-testid="button-submit-create-board">
                Create Board
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
