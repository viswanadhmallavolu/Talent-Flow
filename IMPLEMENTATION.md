# TalentFlow - Mini Hiring Platform

A comprehensive React-based hiring management platform that enables HR teams to manage jobs, track candidates through hiring stages, and deliver assessments.

## Features

### ✨ Core Functionality

#### 1. Jobs Management
- **CRUD Operations**: Create, edit, and archive job postings
- **Pagination & Filtering**: Server-like pagination with search and status filters
- **Unique Validation**: Slug uniqueness validation with helpful error messages
- **Tag System**: Flexible tagging system for categorization

#### 2. Candidates Tracking
- **Virtualized List**: High-performance rendering of 1000+ candidates using `@tanstack/react-virtual`
- **Real-time Search**: Instant client-side filtering by name and email
- **Kanban Board**: Drag-and-drop interface for moving candidates between stages using `@dnd-kit`
- **Stage Management**: Track candidates through: Applied → Screening → Technical → Offer → Hired/Rejected
- **Timeline View**: Complete history of stage transitions for each candidate

#### 3. Assessments
- **Per-Job Assessments**: Create custom assessments for each job posting
- **Multiple Question Types**: Support for 6 question types:
  - Single choice (radio buttons)
  - Multiple choice (checkboxes)
  - Short text input
  - Long text (textarea)
  - Numeric input with range validation
  - File upload placeholder
- **Validation Rules**: Required fields, min/max values, maxLength constraints
- **Conditional Logic**: Show/hide questions based on previous answers

### 🏗️ Architecture

#### Technology Stack
- **Frontend**: React 19 + TypeScript
- **UI Components**: shadcn/ui v4 with Radix UI primitives
- **Styling**: Tailwind CSS v4
- **State Management**: TanStack Query (React Query) v5
- **Data Persistence**: Dexie.js (IndexedDB wrapper)
- **Drag & Drop**: @dnd-kit
- **Virtualization**: @tanstack/react-virtual
- **Icons**: Phosphor Icons

#### Data Flow
```
User Action → React Query Mutation → API Layer (with artificial delays) → Dexie/IndexedDB → UI Update
                                              ↓
                                    Optimistic Updates (instant feedback)
                                              ↓
                                    Rollback on Error (with toast notifications)
```

#### Persistence Strategy
- **Local-First**: All data stored in IndexedDB using Dexie
- **Survives Refresh**: Data persists across browser sessions
- **No Backend Required**: Fully client-side application
- **Realistic Latency**: Artificial delays (200-1200ms) simulate network conditions
- **Error Simulation**: ~8% failure rate on write operations for testing rollback logic

### 🎨 Design Philosophy

The UI follows enterprise software design principles:

- **Professional**: Clean layouts with clear visual hierarchy
- **Responsive**: Optimistic updates with immediate feedback
- **Efficient**: High information density balanced with whitespace

**Color Palette**: 
- Primary: Professional blue (`oklch(0.45 0.15 250)`) - Trust and stability
- Accent: Warm teal (`oklch(0.65 0.14 200)`) - Energy and progress
- Semantic colors for stages (blue → purple → orange → green → emerald/red)

**Typography**: Inter font family with clear hierarchical scale

### 📊 Seed Data

The application seeds realistic sample data on first load:

- **25 Jobs**: Mix of active and archived positions across various roles
- **1,000 Candidates**: Randomly distributed across jobs and stages
- **Stage Transitions**: Historical progression data for each candidate
- **3 Assessments**: Complete assessments with 12+ questions each

### 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

The application will:
1. Initialize IndexedDB
2. Seed data (if database is empty)
3. Start the application

### 💡 Technical Highlights

#### Performance Optimizations
- **Virtualized Scrolling**: Renders only visible candidates (handles 10,000+ items smoothly)
- **Debounced Search**: Prevents unnecessary re-renders during typing
- **Optimistic Updates**: UI updates instantly, rolls back on error
- **Query Caching**: React Query caches data and manages invalidation

#### State Management Patterns
- **Server State**: TanStack Query handles all API data fetching and caching
- **UI State**: Local React state for forms, modals, and transient UI
- **Persistence**: IndexedDB for durable storage

#### Error Handling
- **Graceful Failures**: User-friendly error messages via toast notifications
- **Rollback Logic**: Optimistic updates revert on failure
- **Retry Logic**: Failed queries automatically retry once
- **Validation**: Client-side validation with specific error messages

### 🔧 Code Organization

```
src/
├── components/
│   ├── jobs/              # Jobs management components
│   ├── candidates/        # Candidate tracking (list & kanban)
│   ├── assessments/       # Assessment builder components
│   └── ui/                # shadcn component library
├── hooks/
│   ├── use-api.ts         # React Query hooks for data operations
│   └── use-mobile.ts      # Responsive breakpoint detection
├── lib/
│   ├── api.ts             # API interface
│   ├── api-simple.ts      # Actual implementation with delays/errors
│   ├── db.ts              # Dexie database schema
│   ├── seed.ts            # Seed data generator
│   └── utils.ts           # Utility functions
└── types/
    └── index.ts           # TypeScript type definitions
```

### 🎯 Key Implementation Decisions

#### Why IndexedDB over localStorage?
- **Capacity**: Can store GBs vs localStorage's ~5-10MB
- **Structured Queries**: Built-in indexing and query capabilities
- **Async**: Non-blocking operations
- **Type Safety**: Works seamlessly with TypeScript

#### Why React Query?
- **Caching**: Automatic caching and invalidation
- **Optimistic Updates**: First-class support with rollback
- **DevTools**: Excellent debugging experience
- **Standard Pattern**: Industry-standard approach

#### Why @dnd-kit over react-beautiful-dnd?
- **Modern**: Active development and React 18+ support
- **Flexible**: More customizable and performant
- **Accessibility**: Built-in keyboard navigation

#### Why Direct API over MSW?
- **Simplicity**: Easier to set up and maintain
- **Reliability**: No service worker registration issues
- **Control**: Direct control over delays and errors
- **Development Speed**: Faster iteration

### 🐛 Known Limitations

- **No Authentication**: This is a front-end only demo
- **No Real Networking**: API is simulated locally
- **Basic Assessment Runtime**: Full form builder would be significantly more complex
- **No File Uploads**: File upload is stubbed (would require backend)
- **Single User**: No multi-user collaboration features

### 🚢 Production Considerations

To make this production-ready, you would need:

1. **Backend API**: Replace api-simple.ts with real REST/GraphQL endpoints
2. **Authentication**: Add user auth with protected routes
3. **Authorization**: Role-based permissions (HR, Hiring Manager, Recruiter)
4. **Real-time Updates**: WebSocket connections for collaborative features
5. **File Storage**: S3 or similar for resume/document uploads
6. **Email Integration**: Notifications and candidate communication
7. **Analytics**: Tracking and reporting on hiring metrics
8. **Testing**: Comprehensive unit, integration, and E2E tests

### 📄 License

This project is a technical demonstration and is not intended for production use.
