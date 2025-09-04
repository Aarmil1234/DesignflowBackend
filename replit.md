# Overview

This is a full-stack web application built with a modern TypeScript stack featuring a React frontend and Express.js backend. The application appears to be an admin dashboard for an e-commerce platform called "DesignFlow Emporium" that manages users, products, orders, and system operations. It provides comprehensive CRUD operations, analytics, API monitoring, system logging, and administrative controls through a polished user interface.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript in Vite development environment
- **UI Framework**: Radix UI components with shadcn/ui design system
- **Styling**: Tailwind CSS with CSS variables for theming and dark mode support
- **State Management**: TanStack Query (React Query) for server state management and API caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **Component Structure**: Modular component architecture with reusable UI components, modal dialogs, and layout components

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with structured route handlers
- **Development**: Hot reloading with Vite middleware integration for seamless development experience
- **Error Handling**: Centralized error handling middleware with proper HTTP status codes
- **Logging**: Built-in request/response logging with timing metrics

## Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema**: Well-structured relational schema with proper foreign key relationships
- **Connection**: Neon Database serverless PostgreSQL for cloud hosting
- **Migrations**: Drizzle Kit for database schema migrations and management
- **Validation**: Zod schemas for runtime type validation and database schema generation

## Authentication and Authorization
- **Session Management**: Cookie-based authentication with express-session
- **Password Storage**: Basic password comparison (production would require bcrypt hashing)
- **User Roles**: Role-based access control with admin/user distinctions
- **Client Storage**: localStorage for user session persistence across browser sessions

## External Dependencies
- **Database Provider**: Neon Database (@neondatabase/serverless) for managed PostgreSQL hosting
- **UI Components**: Extensive Radix UI ecosystem for accessible, unstyled components
- **Development Tools**: Replit-specific plugins for development environment integration
- **Build Tools**: Vite for fast development and optimized production builds
- **Form Validation**: Zod for schema validation with automatic TypeScript type inference
- **Data Fetching**: TanStack Query for declarative data fetching, caching, and synchronization