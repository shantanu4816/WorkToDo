import { useState } from "react";
import { Plus, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { BoardView } from "@/components/board-view";
import { CreateBoardModal } from "@/components/modals/create-board-modal";
import { useBoard } from "@/lib/board-store";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { activeBoard, getColumnsByBoard, tasks, isLoading } = useBoard();
  const [showCreateBoard, setShowCreateBoard] = useState(false);

  if (isLoading) {
    return (
      <div className="flex flex-col h-full">
        <header className="flex items-center justify-between gap-4 h-16 px-4 md:px-6 border-b border-border">
          <div className="flex items-center gap-4">
            <Skeleton className="h-8 w-8" />
            <Skeleton className="h-6 w-40" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-32" />
            <Skeleton className="h-9 w-9" />
          </div>
        </header>
        <div className="flex-1 flex gap-6 p-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="min-w-[280px] space-y-4">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!activeBoard) {
    return (
      <div className="flex flex-col h-full">
        <header className="flex items-center justify-between gap-4 h-16 px-4 md:px-6 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex items-center gap-4">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <h1 className="text-xl font-semibold">WorkTodo</h1>
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center max-w-md space-y-4">
            <div className="mx-auto w-20 h-20 rounded-full bg-muted flex items-center justify-center">
              <LayoutGrid className="w-10 h-10 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-semibold">Welcome to WorkTodo</h2>
            <p className="text-muted-foreground text-lg">
              Create your first board to start managing your projects with an intuitive Kanban workflow.
            </p>
            <Button size="lg" onClick={() => setShowCreateBoard(true)} data-testid="button-create-first-board">
              <Plus className="w-5 h-5 mr-2" />
              Create Your First Board
            </Button>
          </div>
        </div>

        <CreateBoardModal open={showCreateBoard} onOpenChange={setShowCreateBoard} />
      </div>
    );
  }

  const columns = getColumnsByBoard(activeBoard.id);

  return (
    <BoardView
      board={activeBoard}
      columns={columns}
      tasks={tasks.filter((t) => columns.some((c) => c.id === t.columnId))}
    />
  );
}
