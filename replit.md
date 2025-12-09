# WorkTodo - Kanban Project Management

## Overview
WorkTodo is a Kanban board web application for managing and tracking project development progress. It provides an intuitive drag-and-drop interface for organizing tasks across customizable columns.

## Project Structure
```
client/
  src/
    components/
      modals/           # Modal dialogs for CRUD operations
      ui/               # Shadcn UI components
      app-sidebar.tsx   # Main sidebar with boards list
      board-view.tsx    # Kanban board layout
      column-container.tsx  # Column with tasks
      task-card.tsx     # Individual task cards
      theme-toggle.tsx  # Dark/light mode toggle
    hooks/              # Custom React hooks
    lib/
      board-store.tsx   # State management with localStorage
      theme-provider.tsx  # Theme context provider
      queryClient.ts    # TanStack Query client
    pages/
      home.tsx          # Main home page
      not-found.tsx     # 404 page
    App.tsx             # Root component
    index.css           # Global styles with CSS variables
shared/
  schema.ts             # TypeScript interfaces for Board, Column, Task
server/                 # Express server (minimal - uses localStorage)
```

## Features
- Create, read, update, delete boards
- Create, read, update, delete columns per board
- Create, read, update, delete tasks with subtasks
- Drag and drop tasks between columns
- Mark subtasks as complete
- Dark/light theme toggle (persisted)
- Responsive sidebar navigation
- Data persistence via localStorage

## Branding
- App Name: **WorkTodo**
- Social Links:
  - LinkedIn: https://www.linkedin.com/in/shantanu-lande
  - GitHub: https://github.com/shantanu4816

## Tech Stack
- Frontend: React 18, TypeScript, Vite
- Styling: TailwindCSS, Shadcn UI components
- State: React Context + localStorage persistence
- Routing: Wouter

## Running the App
The app runs via the "Start application" workflow which executes `npm run dev`.
Frontend and backend are served on port 5000.

## Recent Changes
- December 2024: Initial build with full Kanban functionality
  - Created data models for boards, columns, tasks, subtasks
  - Built complete UI with sidebar, board view, modals
  - Implemented drag-drop for task reordering
  - Added localStorage persistence
  - Configured WorkTodo branding with social links
