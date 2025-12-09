import { LayoutGrid, Plus, Settings, ExternalLink } from "lucide-react";
import { SiLinkedin, SiGithub } from "react-icons/si";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useBoard } from "@/lib/board-store";
import { ThemeToggle } from "@/components/theme-toggle";
import { useState } from "react";
import { CreateBoardModal } from "@/components/modals/create-board-modal";

export function AppSidebar() {
  const { boards, activeBoard, setActiveBoard } = useBoard();
  const [showCreateBoard, setShowCreateBoard] = useState(false);

  return (
    <>
      <Sidebar>
        <SidebarHeader className="h-16 flex items-center justify-center border-b border-sidebar-border px-4">
          <div className="flex items-center gap-3 w-full">
            <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
              <LayoutGrid className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-xl font-semibold tracking-tight" data-testid="text-app-title">
              WorkTodo
            </span>
          </div>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel className="text-xs uppercase tracking-wider font-semibold text-muted-foreground px-2">
              All Boards ({boards.length})
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {boards.map((board) => (
                  <SidebarMenuItem key={board.id}>
                    <SidebarMenuButton
                      onClick={() => setActiveBoard(board)}
                      isActive={activeBoard?.id === board.id}
                      data-testid={`button-board-${board.id}`}
                      className="gap-3"
                    >
                      <LayoutGrid className="w-4 h-4" />
                      <span className="truncate">{board.name}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupContent>
              <Button
                variant="ghost"
                className="w-full justify-start gap-3 text-primary"
                onClick={() => setShowCreateBoard(true)}
                data-testid="button-create-board"
              >
                <Plus className="w-4 h-4" />
                <span>Create New Board</span>
              </Button>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="border-t border-sidebar-border">
          <div className="p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Theme</span>
              <ThemeToggle />
            </div>

            <SidebarSeparator />

            <div className="space-y-2">
              <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
                Connect
              </p>
              <div className="flex flex-col gap-2">
                <a
                  href="https://www.linkedin.com/in/shantanu-lande"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-muted-foreground hover-elevate active-elevate-2 rounded-md p-2 transition-colors"
                  data-testid="link-linkedin"
                >
                  <SiLinkedin className="w-4 h-4" />
                  <span>LinkedIn</span>
                  <ExternalLink className="w-3 h-3 ml-auto" />
                </a>
                <a
                  href="https://github.com/shantanu4816"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-muted-foreground hover-elevate active-elevate-2 rounded-md p-2 transition-colors"
                  data-testid="link-github"
                >
                  <SiGithub className="w-4 h-4" />
                  <span>GitHub</span>
                  <ExternalLink className="w-3 h-3 ml-auto" />
                </a>
              </div>
            </div>
          </div>
        </SidebarFooter>
      </Sidebar>

      <CreateBoardModal open={showCreateBoard} onOpenChange={setShowCreateBoard} />
    </>
  );
}
