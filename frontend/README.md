## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **UI Components**: Radix UI + shadcn/ui
- **Form Management**: React Hook Form + Zod validation
- **HTTP Client**: Axios
- **Data Tables**: TanStack Table
- **Icons**: Lucide React
- **Notifications**: SweetAlert2

## Features

- 🔐 Authentication (Login/Register)
- 👤 User profile management
- 👥 User management with role-based permissions
- 🛡️ Protected routes
- 📊 Data tables with sorting and filtering
- 🎨 Modern UI with shadcn components
- 📱 Responsive design with mobile support

## Folder Structure

```
frontend/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Authentication routes (public)
│   │   ├── _components/          # Auth-specific components
│   │   │   ├── login-form.tsx
│   │   │   └── register-form.tsx
│   │   ├── login/
│   │   ├── register/
│   │   └── schema.ts             # Auth validation schemas
│   │
│   ├── (protected)/              # Protected routes (requires auth)
│   │   ├── _components/          # Layout components
│   │   │   ├── sidebar.tsx
│   │   │   ├── breadcrum.tsx
│   │   │   └── nav-*.tsx
│   │   ├── profile/              # User profile pages
│   │   ├── users/                # User management
│   │   │   ├── _components/      # Data table components
│   │   │   └── [id]/             # User detail page
│   │   ├── unauthorized/
│   │   ├── layout.tsx            # Protected layout wrapper
│   │   ├── constant.ts
│   │   └── schame.ts
│   │
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Home page
│
├── components/                   # Reusable components
│   ├── ui/                       # shadcn UI components
│   ├── auth-layer.tsx            # Auth wrapper
│   ├── protected-route.tsx       # Route protection
│   └── loading.tsx
│
├── contexts/                     # React contexts
│   └── auth-context.tsx          # Authentication state
│
├── hooks/                        # Custom React hooks
│   ├── use-fetch.ts              # Data fetching
│   ├── use-mutate.ts             # Data mutations
│   ├── use-debounce.ts
│   ├── use-mobile.ts
│   └── use-toast.ts
│
├── lib/                          # Utility functions
│   ├── api.ts                    # API wrapper functions
│   ├── axios.ts                  # Axios instance config
│   └── utils.ts                  # Helper functions
│
├── types/                        # TypeScript type definitions
│   └── api.ts                    # API response types
│
└── public/                       # Static assets
    └── images/
```

## Setup Instructions

### Prerequisites

- Node.js 20+ installed
- npm, yarn, pnpm, or bun package manager

### Installation

1. **Clone the repository** (if not already cloned)

   ```bash
   git clone <repository-url>
   cd genapatih/frontend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   Create a `.env.local` file in the root directory:

   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000/api
   ```

4. **Run the development server**

   ```bash
   npm run dev
   ```

5. **Open your browser**

   Navigate to [http://localhost:3000](http://localhost:3000)

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Project Architecture

### Route Groups

- **(auth)**: Public authentication pages (login, register)
- **(protected)**: Pages requiring authentication with shared layout

### Authentication Flow

1. User logs in via `LoginForm`
2. Token stored in `AuthContext`
3. `ProtectedRoute` component checks authentication
4. Unauthorized users redirected to `/login`

### API Integration

- Centralized API calls through `lib/api.ts`
- Axios instance configured in `lib/axios.ts`
- Custom hooks (`use-fetch`, `use-mutate`) for data operations
- Type-safe responses with TypeScript

### State Management

- Authentication: React Context (`auth-context.tsx`)
- Server state: Custom hooks with SWR-like patterns
- Form state: React Hook Form

## Development Tips

- All UI components follow shadcn/ui patterns
- Forms use Zod schemas for validation
- API responses follow a standard `ApiResponse<T>` format
- Protected routes automatically check authentication
- Mobile responsiveness handled via `use-mobile` hook
