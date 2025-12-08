# Backend Application

A NestJS backend application with JWT authentication, user management, and PostgreSQL database integration using Prisma ORM.

## Table of Contents

- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Setup Instructions](#setup-instructions)
- [Running the Application](#running-the-application)
- [Available Scripts](#available-scripts)
- [API Endpoints](#api-endpoints)
- [Environment Variables](#environment-variables)

## Tech Stack

- **Framework**: NestJS 11.x
- **Language**: TypeScript 5.x
- **Database**: PostgreSQL
- **ORM**: Prisma 5.x
- **Authentication**: JWT (JSON Web Token) with Passport
- **Validation**: class-validator & class-transformer
- **Password Hashing**: bcrypt
- **Testing**: Jest
- **Code Quality**: ESLint, Prettier

## Folder Structure

```
backend/
├── prisma/                      # Database schema and migrations
│   ├── schema.prisma           # Prisma schema definition
│   ├── seed.ts                 # Database seeding script
│   └── migrations/             # Migration history
│
├── src/                        # Source code
│   ├── main.ts                 # Application entry point
│   ├── app.module.ts           # Root module
│   ├── app.controller.ts       # Root controller
│   ├── app.service.ts          # Root service
│   │
│   ├── auth/                   # Authentication module
│   │   ├── auth.controller.ts  # Auth endpoints (login, register, etc.)
│   │   ├── auth.service.ts     # Auth business logic
│   │   ├── auth.module.ts      # Auth module definition
│   │   ├── decorators/         # Custom decorators
│   │   │   └── current-user.decorator.ts
│   │   ├── dto/                # Data Transfer Objects
│   │   │   ├── login.dto.ts
│   │   │   ├── register.dto.ts
│   │   │   ├── refresh-token.dto.ts
│   │   │   └── update-profile.dto.ts
│   │   ├── guards/             # Auth guards
│   │   │   └── jwt-auth.guard.ts
│   │   └── strategies/         # Passport strategies
│   │       └── jwt.strategy.ts
│   │
│   ├── users/                  # Users module
│   │   ├── users.controller.ts # User endpoints
│   │   ├── users.service.ts    # User business logic
│   │   ├── users.module.ts     # Users module definition
│   │   └── dto/                # DTOs for users
│   │       ├── create-user.dto.ts
│   │       └── update-user.dto.ts
│   │
│   ├── prisma/                 # Prisma module
│   │   ├── prisma.service.ts   # Prisma client service
│   │   └── prisma.module.ts    # Prisma module definition
│   │
│   └── helpers/                # Helper utilities
│       └── response.ts         # Response formatting helper
│
├── test/                       # E2E tests
│   ├── app.e2e-spec.ts
│   └── jest-e2e.json
│
├── nest-cli.json               # NestJS CLI configuration
├── tsconfig.json               # TypeScript configuration
├── tsconfig.build.json         # TypeScript build configuration
└── package.json                # Dependencies and scripts
```

## Features

- **User Authentication**
  - JWT-based authentication with access & refresh tokens
  - Register new users
  - Login with email and password
  - Token refresh mechanism
  - Profile management

- **User Management**
  - Create, read, update, and delete users (CRUD)
  - Role-based user system
  - User profile updates

- **Security**
  - Password hashing with bcrypt
  - JWT token validation
  - Session management
  - CORS enabled

- **Database**
  - PostgreSQL database
  - Prisma ORM for type-safe database access
  - Migration system
  - Database seeding

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **PostgreSQL** (v12 or higher)

## Setup Instructions

### 1. Clone the Repository

```bash
cd backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/database_name"

# JWT
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="15m"
REFRESH_TOKEN_EXPIRES_IN="7d"

# Application
PORT=3001
NODE_ENV=development

# CORS
FRONTEND_URL="http://localhost:3000"
```

**Important**: Replace the placeholders with your actual values:

- `username`: Your PostgreSQL username
- `password`: Your PostgreSQL password
- `database_name`: Your database name
- `JWT_SECRET`: A strong random string for JWT signing

### 4. Database Setup

Run Prisma migrations to create the database schema:

```bash
npm run prisma:migrate
```

Generate Prisma Client:

```bash
npm run prisma:generate
```

### 5. Seed Database (Optional)

Populate the database with sample data:

```bash
npm run seed
```

## Running the Application

### Development Mode

```bash
npm run start:dev
```

The application will start on `http://localhost:3001`

### Production Mode

```bash
# Build the application
npm run build

# Start production server
npm run start:prod
```

### Debug Mode

```bash
npm run start:debug
```

## Available Scripts

| Script                    | Description                            |
| ------------------------- | -------------------------------------- |
| `npm run start`           | Start the application                  |
| `npm run start:dev`       | Start in development mode (watch mode) |
| `npm run start:prod`      | Start in production mode               |
| `npm run build`           | Build the application                  |
| `npm run test`            | Run unit tests                         |
| `npm run test:watch`      | Run tests in watch mode                |
| `npm run test:cov`        | Run tests with coverage                |
| `npm run test:e2e`        | Run end-to-end tests                   |
| `npm run lint`            | Lint and fix code                      |
| `npm run format`          | Format code with Prettier              |
| `npm run prisma:generate` | Generate Prisma Client                 |
| `npm run prisma:migrate`  | Run database migrations                |
| `npm run prisma:studio`   | Open Prisma Studio (DB GUI)            |
| `npm run seed`            | Seed the database                      |

## API Endpoints

### Authentication

| Method | Endpoint             | Description              | Auth Required |
| ------ | -------------------- | ------------------------ | ------------- |
| POST   | `/api/auth/register` | Register new user        | No            |
| POST   | `/api/auth/login`    | Login user               | No            |
| POST   | `/api/auth/refresh`  | Refresh access token     | No            |
| POST   | `/api/auth/logout`   | Logout user              | Yes           |
| GET    | `/api/auth/profile`  | Get current user profile | Yes           |
| PUT    | `/api/auth/profile`  | Update user profile      | Yes           |

### Users

| Method | Endpoint         | Description     | Auth Required |
| ------ | ---------------- | --------------- | ------------- |
| GET    | `/api/users`     | Get all users   | Yes           |
| GET    | `/api/users/:id` | Get user by ID  | Yes           |
| POST   | `/api/users`     | Create new user | Yes           |
| PUT    | `/api/users/:id` | Update user     | Yes           |
| DELETE | `/api/users/:id` | Delete user     | Yes           |

## Environment Variables

| Variable                   | Description                          | Default                 |
| -------------------------- | ------------------------------------ | ----------------------- |
| `DATABASE_URL`             | PostgreSQL connection string         | Required                |
| `JWT_SECRET`               | Secret key for JWT signing           | Required                |
| `JWT_EXPIRES_IN`           | Access token expiration time         | `15m`                   |
| `REFRESH_TOKEN_EXPIRES_IN` | Refresh token expiration time        | `7d`                    |
| `PORT`                     | Application port                     | `3001`                  |
| `NODE_ENV`                 | Environment (development/production) | `development`           |
| `FRONTEND_URL`             | Frontend URL for CORS                | `http://localhost:3000` |

## Database Schema

### Users Table

- `id` (UUID): Primary key
- `email` (String): Unique email address
- `passwordHash` (String): Hashed password
- `name` (String?): User's full name
- `phone` (String?): Phone number
- `address` (String?): Physical address
- `role` (String): User role (default: "user")
- `birthDate` (DateTime?): Date of birth
- `isActive` (Boolean): Account status
- `createdAt` (DateTime): Creation timestamp
- `updatedAt` (DateTime): Last update timestamp

### Sessions Table

- `id` (UUID): Primary key
- `userId` (UUID): Foreign key to User
- `refreshToken` (String): Unique refresh token
- `userAgent` (String?): Client user agent
- `ipAddress` (String?): Client IP address
- `createdAt` (DateTime): Creation timestamp
- `expiresAt` (DateTime): Expiration timestamp

## Development Tools

### Prisma Studio

View and edit your database in a visual interface:

```bash
npm run prisma:studio
```

Access at `http://localhost:5555`

## Notes

- All API endpoints are prefixed with `/api`
- CORS is enabled for the configured frontend URL
- Passwords are automatically hashed before storing
- Refresh tokens are stored in HTTP-only cookies
- Global validation pipes ensure data integrity
