# WorkTodo - Kanban Board Design Guidelines

## Design Approach

**Selected Approach:** Design System + Reference-Based Hybrid
- **Primary System:** Chakra UI (already integrated)
- **Reference Inspiration:** Linear's clean typography + Trello's card-based clarity + Notion's sidebar navigation
- **Rationale:** Productivity-focused Kanban board requiring clear information hierarchy, efficient workflows, and minimal visual distraction

## Core Design Principles

1. **Clarity Over Decoration** - Every element serves task management
2. **Scannable Hierarchy** - Quick visual parsing of boards, columns, and tasks
3. **Spacious Breathing Room** - Prevent visual overwhelm in dense task views
4. **Consistent Interactions** - Predictable drag-drop and click behaviors

---

## Typography System

### Font Families
- **Primary:** Inter or System UI stack (`-apple-system, BlinkMacSystemFont, 'Segoe UI'`)
- **Monospace:** For task IDs/metadata (Fira Code, Consolas)

### Scale
- **App Title/Logo:** 24px, semibold (WorkTodo branding)
- **Board Name:** 20px, semibold
- **Column Headers:** 14px, uppercase, semibold, tracking-wide
- **Task Titles:** 15px, medium weight
- **Task Descriptions:** 14px, regular
- **Subtasks/Metadata:** 13px, regular
- **Microcopy:** 12px, medium

---

## Layout System

### Spacing Primitives
**Primary Units:** Tailwind `2, 3, 4, 6, 8` for consistency
- Tight spacing: `p-2`, `gap-2` (within cards)
- Standard spacing: `p-4`, `gap-4` (between elements)
- Section spacing: `p-6`, `p-8` (major containers)

### Application Structure

**Sidebar Navigation** (Fixed left, 240px-280px width)
- Board list with icons
- "Create Board" button at bottom
- Theme toggle
- Social links footer (LinkedIn, GitHub icons + text)
- Collapsible functionality

**Main Content Area** (Fluid, fills remaining width)
- Top bar: Board name, actions (edit/delete board, add column)
- Kanban columns: Horizontal scroll, min-width 280px per column
- Empty states with clear CTAs

**Column Layout**
- Header: Title + task count badge + column menu (⋮)
- Task cards: Stacked vertically with `gap-3`
- "Add Task" button at column bottom

---

## Component Library

### Navigation Components
**Sidebar**
- Logo area: WorkTodo branding, height `h-16`
- Board items: `p-3`, hover background, active state indicator
- Section dividers between board groups
- Footer: Social links with icons, subtle borders above

**Top Bar**
- Height: `h-16`, subtle bottom border
- Left: Board name + breadcrumb
- Right: Action buttons (icon + text, `px-4 py-2`)

### Cards & Content

**Task Card**
- Padding: `p-4`
- Border radius: `rounded-lg`
- Subtle border
- Hover: Slight elevation (shadow increase)
- Active drag state: Higher elevation, slight opacity
- Content structure:
  - Task title (truncate if >2 lines)
  - Subtask progress indicator (e.g., "2/5 completed")
  - Tags/labels as small chips
  - Priority indicator (subtle left border accent)

**Column Container**
- Width: `min-w-[280px] max-w-[320px]`
- Padding: `p-3`
- Subtle border or background differentiation
- Header: `pb-3`, bottom border
- Max height with scroll for overflow

**Empty States**
- Centered icon + message
- Clear CTA button
- `py-12` vertical spacing

### Forms & Inputs

**Modal Dialogs** (Create/Edit Board, Task)
- Max width: `max-w-lg`
- Padding: `p-6`
- Header with close button
- Form fields: `space-y-4`
- Action buttons: Right-aligned, primary + cancel

**Input Fields**
- Height: `h-10` for text inputs
- Textarea: `min-h-[100px]`
- Label: `mb-2`, 13px, medium weight
- Focus states: Ring treatment (Chakra default)

**Buttons**
- Primary action: `px-4 py-2`, medium weight text
- Secondary: Border variant, same sizing
- Icon buttons: `w-10 h-10`, centered icon
- Destructive actions: Clear visual differentiation

**Dropdowns/Selects**
- Chakra Menu components
- Consistent `p-2` for items
- Icons left-aligned, text 14px

### Data Display

**Badges/Chips** (Tags, Status)
- `px-2 py-1`, `rounded-full`
- 12px text, medium weight
- Minimal padding for compact display

**Progress Indicators** (Subtasks)
- Horizontal bar or circular (for compact views)
- Percentage text, 12px
- `h-2` for bar thickness

**Drag Indicators**
- Subtle grip icon (⋮⋮) on card hover
- Visual feedback: Cursor changes, drop zones highlighted

### Overlays

**Modals**
- Backdrop: Semi-transparent overlay
- Modal: Centered, smooth fade-in
- No nested modals

**Tooltips**
- 12px text
- `px-2 py-1` padding
- Appear on icon button hover (300ms delay)

**Dropdown Menus**
- Right-aligned to trigger
- `p-2` container, `p-2` items
- Dividers between logical groups

---

## Interaction Patterns

### Drag & Drop
- **Grabbable cursor** on task hover
- **Placeholder** when dragging (dashed border)
- **Drop zones** highlight subtly when valid
- **Snap animations** on drop

### Theme Toggle
- Icon-based switch (sun/moon)
- Instant transition
- Persists via localStorage

### Responsive Behavior
- **Desktop (≥1024px):** Full sidebar visible
- **Tablet (768-1023px):** Collapsible sidebar, overlay on open
- **Mobile (<768px):** Bottom sheet sidebar, single column view with horizontal swipe

---

## Accessibility Standards

- Keyboard navigation: Tab order through boards → columns → tasks
- Focus indicators on all interactive elements
- ARIA labels for icon buttons
- Screen reader announcements for drag-drop actions
- Color contrast minimum WCAG AA

---

## Images

**No hero images required** - This is a productivity dashboard, not a marketing page.

**Icon Usage:**
- Use Heroicons via CDN (outline style for subtle elements, solid for emphasis)
- Board icons: Folder, grid, or custom board representations
- Action icons: Plus, edit (pencil), delete (trash), menu (⋮), close (×)

---

## Special Considerations

**Empty Board State:** Illustration or icon + "Create your first board" CTA centered in main area

**Social Links (Footer):** 
- LinkedIn and GitHub icons with text labels
- External link indicators
- Open in new tab

**Branding:** "WorkTodo" logo/text in sidebar top, consistent across all views

This design creates a focused, efficient Kanban experience that prioritizes task management clarity while maintaining visual polish through consistent spacing, typography, and component patterns.