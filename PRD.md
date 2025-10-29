# TalentFlow – Mini Hiring Platform PRD

A comprehensive hiring management platform that empowers HR teams to manage jobs, track candidates through hiring stages, and deliver assessments - all with enterprise-grade interactions and local-first architecture.

**Experience Qualities**:
1. **Professional** - Enterprise software feel with clean, structured layouts that communicate competence and reliability
2. **Responsive** - Every interaction provides immediate feedback with optimistic updates and graceful error handling that builds trust
3. **Efficient** - Information density balanced with white space, virtualized lists, and keyboard shortcuts that respect the user's time

**Complexity Level**: Complex Application (advanced functionality, multiple interconnected features)
- This is a multi-feature application with sophisticated state management, drag-and-drop interactions, virtualized lists, form builders, API mocking, and local persistence. It requires coordinated updates across jobs, candidates, and assessments with rollback capabilities.

## Essential Features

### Jobs Board Management
- **Functionality**: Complete CRUD operations for job postings with pagination, filtering, and drag-to-reorder capabilities
- **Purpose**: Central hub for managing all open and archived positions with quick access and organization
- **Trigger**: Navigate to Jobs tab or root route
- **Progression**: View jobs list → Filter/search → Click job card → View details → Edit/Archive/Reorder
- **Success criteria**: 
  - Pagination works smoothly with 25 seeded jobs
  - Drag-drop reordering with optimistic updates
  - Filter by status/tags updates instantly
  - Deep links work (`/jobs/:jobId`)
  - Failed reorder operations rollback gracefully

### Candidate Tracking & Kanban
- **Functionality**: Virtualized list of 1000+ candidates with search, filtering, kanban-style stage progression, individual profile pages with timeline and notes
- **Purpose**: Track applicants through hiring pipeline from application to offer with detailed candidate history
- **Trigger**: Navigate to Candidates tab or specific candidate route `/candidates/:id`
- **Progression**: View candidates list → Search/filter → Click candidate or drag to new stage → View profile with timeline → Add notes with @mentions
- **Success criteria**:
  - Virtualized list renders smoothly with 1000+ records ✓
  - Client-side search (name/email) is instant ✓
  - Drag-drop between kanban columns updates optimistically ✓
  - Candidates clickable in both list and kanban views ✓
  - Individual candidate routes work (`/candidates/:id`) ✓
  - Timeline shows complete stage history with dates ✓
  - @mention autocomplete works in notes with team member suggestions ✓
  - Notes persist and display with highlighted mentions ✓

### Assessment Builder & Runtime
- **Functionality**: Visual builder for creating job-specific assessments with multiple question types, validation rules, and conditional logic; live preview pane and runtime form with persistence
- **Purpose**: Standardize candidate evaluation with customizable forms
- **Trigger**: Navigate to Assessments tab → Select job → Choose "Builder" or "Preview"
- **Progression**: Select job → Builder mode (add sections → add questions (6 types) → configure validation → set conditionals → preview) OR Preview mode (fill form → answers persist → submit)
- **Success criteria**:
  - All 6 question types render and validate correctly ✓
  - Builder supports adding/editing/deleting sections and questions ✓
  - Live preview shows assessment as fillable form ✓
  - Conditional questions show/hide based on rules (equals, not-equals, contains) ✓
  - Form validation (required, min/max, maxLength) prevents invalid submissions ✓
  - Builder state persists to IndexedDB ✓
  - Candidate responses persist locally using useKV ✓
  - Question types: single-choice, multi-choice, short-text, long-text, numeric (with range), file-upload (stub) ✓
  - Progress tracking per section ✓

### API Simulation Layer
- **Functionality**: MSW-based mock API with realistic latency, error rates, and pagination
- **Purpose**: Simulate production environment for testing state management and error handling
- **Trigger**: Any data operation
- **Progression**: Component action → API request → MSW intercept → IndexedDB read/write → Response with artificial delay
- **Success criteria**:
  - 200-1200ms latency range
  - 5-10% write error rate for testing rollbacks
  - All REST endpoints functional
  - IndexedDB persistence survives refresh

## Edge Case Handling
- **Network Failures**: Optimistic updates rollback with toast notifications, retry prompts for critical operations
- **Validation Errors**: Inline form errors with specific guidance, prevent invalid state transitions
- **Race Conditions**: Request deduplication, abort controllers for stale requests, optimistic UI locks during operations
- **Empty States**: Helpful onboarding messages with clear CTAs for jobs/candidates/assessments
- **Large Datasets**: Virtual scrolling for 1000+ items, debounced search, paginated server responses
- **Concurrent Edits**: Last-write-wins with conflict warnings, timestamped updates
- **Slug Conflicts**: Unique slug validation with suggestions, auto-generation from title

## Design Direction
The design should evoke professional enterprise software - trustworthy, efficient, and refined. It should feel like a tool that scales with a company's growth, balancing information density with clarity. The interface should be rich enough to surface key data at a glance (status badges, progress indicators, quick actions) while maintaining breathing room that prevents cognitive overload. Think modern SaaS platforms like Linear, Notion, or Lever.

## Color Selection
**Complementary** scheme with blue and warm accents - blue conveys trust and professionalism (perfect for HR software), while warm accents highlight important actions and states.

- **Primary Color**: Deep professional blue `oklch(0.45 0.15 250)` - Conveys trust, stability, and enterprise credibility for primary actions
- **Secondary Colors**: 
  - Slate gray `oklch(0.55 0.01 250)` for secondary actions and subdued backgrounds
  - Navy blue `oklch(0.25 0.1 250)` for headers and emphasis
- **Accent Color**: Warm teal `oklch(0.65 0.14 200)` - Energetic and modern for hover states, progress indicators, and success states
- **Foreground/Background Pairings**:
  - Background (White `oklch(0.99 0 0)`): Foreground dark slate `oklch(0.2 0.01 250)` - Ratio 15.8:1 ✓
  - Card (Light gray `oklch(0.98 0 0)`): Foreground dark slate `oklch(0.2 0.01 250)` - Ratio 15.2:1 ✓
  - Primary (Deep blue `oklch(0.45 0.15 250)`): White text `oklch(0.99 0 0)` - Ratio 7.2:1 ✓
  - Secondary (Slate `oklch(0.55 0.01 250)`): White text `oklch(0.99 0 0)` - Ratio 4.8:1 ✓
  - Accent (Warm teal `oklch(0.65 0.14 200)`): Dark slate `oklch(0.2 0.01 250)` - Ratio 9.1:1 ✓
  - Muted (Light slate `oklch(0.94 0.01 250)`): Muted text `oklch(0.5 0.01 250)` - Ratio 5.2:1 ✓
  - Destructive (Red `oklch(0.55 0.22 25)`): White text `oklch(0.99 0 0)` - Ratio 5.1:1 ✓

## Font Selection
Professional, highly legible sans-serif that works across data tables, forms, and body text. Inter is perfect for enterprise applications with its excellent readability at small sizes and comprehensive character set.

- **Typographic Hierarchy**:
  - H1 (Page Titles): Inter SemiBold / 32px / -0.02em tracking / 1.2 line-height
  - H2 (Section Headers): Inter SemiBold / 24px / -0.01em tracking / 1.3 line-height
  - H3 (Card Titles): Inter Medium / 18px / -0.01em tracking / 1.4 line-height
  - Body (Regular Text): Inter Regular / 15px / normal tracking / 1.5 line-height
  - Small (Meta/Labels): Inter Medium / 13px / normal tracking / 1.4 line-height
  - Tiny (Captions): Inter Regular / 12px / 0.01em tracking / 1.3 line-height

## Animations
Animations should be purposeful and efficient - this is enterprise software where speed matters. Focus on micro-interactions that confirm actions (button presses, drag feedback) and smooth transitions between states (kanban column changes, modal appearances). Avoid flourishes that delay task completion.

- **Purposeful Meaning**: Subtle scale-down on button press (0.98), smooth drag indicators with elevation changes, gentle toast slides
- **Hierarchy of Movement**: 
  1. Critical feedback (drag-drop, stage changes) - 200ms with spring physics
  2. Modal/dialog transitions - 150ms ease-out
  3. List updates and filters - 100ms ease-in-out
  4. Hover states - 80ms ease-out

## Component Selection
- **Components**:
  - **Tabs**: Main navigation between Jobs/Candidates/Assessments
  - **Card**: Job cards, candidate cards with hover actions
  - **Table**: Detailed candidate list view with sorting
  - **Dialog**: Create/edit job forms, assessment builder
  - **Sheet**: Candidate detail slide-over from kanban
  - **Badge**: Job status (active/archived), candidate stage, tags
  - **Button**: All actions with variants (default, outline, ghost, destructive)
  - **Input/Textarea**: Form fields with validation states
  - **Select**: Dropdowns for stage, status filters
  - **Checkbox/Radio**: Assessment question types
  - **Separator**: Visual breaks between sections
  - **Avatar**: Candidate avatars with fallback initials
  - **Popover**: Quick actions menu, @mention autocomplete
  - **Command**: Keyboard shortcuts palette (Cmd+K)
  - **Skeleton**: Loading states for lists and cards
  - **ScrollArea**: Virtualized candidate list container

- **Customizations**:
  - **Kanban Board**: Custom component with drag-drop zones using `@dnd-kit`
  - **Assessment Builder**: Custom split-pane layout with live preview
  - **Timeline Component**: Custom vertical timeline for candidate history
  - **Virtual List**: Custom virtualized list using `@tanstack/react-virtual`
  - **Mention Input**: Custom textarea with @mention detection and popover

- **States**:
  - Buttons: Subtle scale on press, loading spinner, disabled with reduced opacity
  - Inputs: Focus ring with accent color, error state with destructive border, success with subtle green tint
  - Cards: Hover lift (shadow-md → shadow-lg), dragging state with opacity and scale
  - Badges: Distinct colors per stage (applied=blue, screen=purple, tech=orange, offer=green, hired=emerald, rejected=red)

- **Icon Selection**:
  - Plus (add job/candidate)
  - MagnifyingGlass (search)
  - Funnel (filters)
  - Archive (archive jobs)
  - ArrowsDownUp (reorder)
  - Kanban (board view)
  - List (table view)
  - ClipboardText (assessments)
  - Timer (assessment time limits)
  - ChatCircle (notes/comments)
  - At (@mentions)
  - CaretDown/Up (dropdowns)
  - X (close/remove)
  - Check (complete/success)

- **Spacing**: 
  - Card padding: p-6
  - Section gaps: gap-6
  - Button groups: gap-2
  - Form fields: gap-4
  - Page margins: px-6 md:px-8 lg:px-12

- **Mobile**: 
  - Tabs collapse to bottom sheet navigation
  - Kanban becomes vertical scrolling list with stage badges
  - Table becomes stacked cards
  - Side sheet becomes full-screen modal
  - Assessment builder stacks preview below (not side-by-side)
  - Reduced padding (p-4) and smaller typography scale
