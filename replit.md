# Overview

LDP Track is a modern container tracking and logistics dashboard application. The application provides real-time monitoring of shipments, container tracking, and cargo transportation management. It features a clean, modern UI with container/logistics theme and orange/red color scheme for optimal user experience.

**Current Domains:**
- Production: voyagerldp.replit.app (primary domain for all OAuth operations)
- Development: Dynamic Replit domains (authentication redirects to production)
- Legacy: ldplogistic.com

**Webhook Configuration:**
- Terminal49 Webhook URL: https://c4f8d9e1-e631-49e6-ab7a-9b75811c7450-00-38juuonkcbjm2.pike.replit.dev/api/webhook/terminal49

**Recent Updates (Aug 21, 2025):**
- Enhanced security for Terminal 49 user-specific dashboard URLs
- Implemented secure proxy route `/api/proxy/terminal49` for Terminal 49 access
- Added `terminal49Url` field to users table for storing secure user-specific URLs
- Admin interface now includes Terminal 49 URL management for each user
- Terminal 49 URLs are validated to ensure HTTPS and correct domain
- User dashboard hides actual Terminal 49 URLs and uses secure proxy instead
- Access attempts are logged for security auditing without exposing full URLs
- Removed all demo functionality for production deployment
- Fixed session persistence issue by adjusting cookie configuration
- Updated role assignment: kundan@ldplogistic.com gets admin role automatically

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Radix UI primitives with shadcn/ui component library
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Authentication**: Hook-based authentication with persistent sessions

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Authentication**: Passport.js with Google OAuth 2.0 strategy
- **Session Management**: Express sessions with PostgreSQL session store
- **API Design**: RESTful API structure with role-based access control
- **Middleware**: Custom logging, error handling, and authentication middleware

## Data Layer
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema Design**: 
  - Users table with Google OAuth integration and role-based permissions
  - Portals table for managing external application links
  - User-portal access mapping for granular permissions
  - Sessions table for secure session management
- **Migrations**: Drizzle Kit for database schema management

## Authentication & Authorization
- **OAuth Provider**: Google OAuth 2.0 with Passport.js integration
- **Role System**: Two-tier role system (admin/user) with different access levels
- **Session Security**: Secure session storage with PostgreSQL backend
- **Access Control**: Route-level and component-level permission checks

## Design System
- **Theme**: Logistics/shipping theme with transparent glass morphism effects
- **Color Palette**: Ocean blues, shipping oranges, container reds, and maritime cyans
- **Visual Effects**: Animated shipping containers, route lines, and logistics iconography
- **Component Design**: Transparent glass cards with backdrop blur and gradient overlays
- **Typography**: Inter font family for UI text, emphasis on logistics terminology
- **Responsive Design**: Mobile-first approach with Tailwind CSS breakpoints
- **Landing Page**: Completely redesigned with shipping/trucking theme, transparent backgrounds, and animated logistics elements

# External Dependencies

## Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connection for serverless environments
- **drizzle-orm**: Type-safe ORM for database operations with PostgreSQL dialect
- **@tanstack/react-query**: Server state management and data fetching
- **passport-google-oauth20**: Google OAuth authentication strategy

## UI Dependencies
- **@radix-ui/react-***: Accessible UI primitive components for complex interactions
- **tailwindcss**: Utility-first CSS framework for styling
- **class-variance-authority**: Type-safe component variant management
- **lucide-react**: Icon library for consistent iconography

## Development Tools
- **vite**: Fast development server and build tool for React applications
- **typescript**: Static type checking for improved code quality
- **drizzle-kit**: Database migration and schema management tooling

## Authentication Services
- **Google OAuth 2.0**: Primary authentication provider requiring client ID and secret configuration
- **Session Management**: PostgreSQL-backed session storage for security and scalability