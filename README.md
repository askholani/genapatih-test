## 📋 Overview

This project consists of a **NestJS backend** API with JWT authentication and a **Next.js frontend** with a modern UI built using shadcn/ui components. The application provides comprehensive user management features with role-based permissions.

## 🏗️ Project Structure

```
genapatih/
├── backend/          # NestJS API server
└── frontend/         # Next.js web application
```

## ✨ Key Features

### Authentication & Authorization

- 🔐 JWT-based authentication with access & refresh tokens
- 👤 User registration and login
- 🛡️ Protected routes with role-based access control
- 🔄 Token refresh mechanism
- 📝 User profile management

### User Management

- 👥 Complete CRUD operations for users
- 🎭 Role-based user system
- 📊 Data tables with sorting and filtering
- 📱 Responsive design with mobile support

### Security

- 🔒 Password hashing with bcrypt
- 🎫 JWT token validation
- 🌐 CORS enabled
- 🍪 HTTP-only cookies for refresh tokens

## 🛠️ Tech Stack

### Backend

- **Framework**: NestJS 11.x
- **Language**: TypeScript 5.x
- **Database**: PostgreSQL
- **ORM**: Prisma 5.x
- **Authentication**: JWT with Passport
- **Validation**: class-validator & class-transformer
- **Password Hashing**: bcrypt

### Frontend

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **UI Components**: Radix UI + shadcn/ui
- **Form Management**: React Hook Form + Zod validation
- **HTTP Client**: Axios
- **Data Tables**: TanStack Table
- **Icons**: Lucide React
- **Notifications**: SweetAlert2

## 📦 Prerequisites

Before you begin, ensure you have installed:

- **Node.js** (v18 or higher)
- **npm**, **yarn**, **pnpm**, or **bun**
- **PostgreSQL** (v12 or higher)

## Architecture Highlights

### Backend

- Modular NestJS architecture with clear separation of concerns
- Prisma ORM for type-safe database access
- JWT authentication with Passport strategies
- Global validation pipes for data integrity
- Helper functions for consistent API responses

### Frontend

- Next.js App Router with route groups for authentication
- React Context for authentication state management
- Custom hooks for data fetching and mutations
- Type-safe API integration with TypeScript
- Reusable UI components following shadcn/ui patterns
- Form validation using Zod schemas

## Notes

- All backend API endpoints are prefixed with `/api`
- CORS is configured to allow requests from the frontend
- Passwords are automatically hashed before storing
- Refresh tokens are stored in HTTP-only cookies for security
- Frontend routes are protected based on authentication status
- Mobile-responsive design implemented throughout
