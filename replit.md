# Overview

AniStream is a comprehensive secure anime streaming platform built with modern web technologies. The application provides a complete solution for anime content delivery with advanced security features, user authentication, administrative content management, and automated Telegram bot integration. The platform is designed to prevent video piracy through various security measures while maintaining a smooth user experience.

The application features a React-based frontend with Tailwind CSS for styling, a Node.js/Express backend with PostgreSQL database integration, an admin panel for content management, and a fully functional Telegram bot for remote content uploads. The system is built with security as a primary concern, implementing various anti-piracy measures and user access controls.

## Recent Changes (January 2025)
- ✅ Complete Telegram bot integration with interactive commands
- ✅ Admin-only access control for bot operations  
- ✅ Content upload workflow supporting anime series and episodes
- ✅ Large file support (2GB video uploads via Telegram)
- ✅ Comprehensive deployment documentation for Render/Heroku
- ✅ Production-ready configuration with environment variable setup
- ✅ Full integration with existing database and API endpoints

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client-side application is built using React with TypeScript, utilizing Vite as the build tool and development server. The frontend follows a component-based architecture with:

- **UI Framework**: React with TypeScript for type safety and better development experience
- **Styling**: Tailwind CSS with custom anime-themed color variables and shadcn/ui component library for consistent design
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

The application implements a responsive design with mobile-first approach and includes specialized components for anime content display, video playback, and administrative interfaces.

## Backend Architecture
The server-side follows a RESTful API architecture built with Node.js and Express:

- **Runtime**: Node.js with Express framework for HTTP server functionality
- **Database ORM**: Drizzle ORM for type-safe database operations with PostgreSQL
- **Authentication**: Replit Auth integration with session-based authentication using express-session
- **File Handling**: Multer middleware for video file uploads with size and type restrictions
- **Security**: CORS protection, input validation, and authentication middleware

The backend implements a layered architecture with separate concerns for routing, business logic, and data access through the storage interface pattern.

## Database Design
PostgreSQL database with Drizzle ORM provides the following schema structure:

- **Users Table**: Stores user authentication data, profile information, and admin privileges
- **Anime Table**: Contains anime metadata including title, description, year, status, rating, and media URLs
- **Episodes Table**: Stores individual episode information linked to anime series with video file paths
- **Watchlist Table**: User-specific anime tracking and favorites
- **Watch History Table**: Progress tracking for episode viewing
- **Sessions Table**: Required for Replit Auth session management

The schema uses UUID primary keys for security and includes proper foreign key relationships with cascade operations.

## Authentication & Authorization
The application uses Replit's OpenID Connect (OIDC) authentication system:

- **Session Management**: PostgreSQL-backed session storage with configurable TTL
- **User Roles**: Admin flag system for content management access
- **Route Protection**: Middleware-based authentication checks for protected endpoints
- **Security Features**: CSRF protection, secure cookie configuration, and session validation

## Security Architecture
Multiple layers of security implement anti-piracy measures:

- **Video Protection**: Planned implementation of blob URLs, HLS streaming, and signed URL tokens
- **Access Control**: Authentication-required video access with progress tracking
- **Developer Tool Protection**: Frontend measures to prevent inspection (disabled by default)
- **File Security**: Server-side video file access control with proper authorization checks
- **Input Validation**: Zod schema validation for all API endpoints and file uploads

## Content Management System
Multiple interfaces for content upload and management:

- **Web Admin Panel**: Browser-based interface for content management with forms and validation
- **Telegram Bot Integration**: Remote content management through interactive bot commands
- **File Upload**: Multer-based video file handling with type and size restrictions (2GB limit)
- **Metadata Management**: Forms for anime and episode information with validation
- **Bulk Operations**: Support for series and episode management
- **Interactive Workflows**: Step-by-step guided upload process via Telegram bot
- **Admin Access Control**: Telegram bot restricted to authorized admin user IDs

# External Dependencies

## Database Services
- **Neon Database**: PostgreSQL hosting with @neondatabase/serverless for connection pooling
- **Connection Management**: WebSocket support for serverless database connections

## Authentication Provider
- **Replit Auth**: OIDC-based authentication service integrated with passport.js strategy
- **Session Storage**: PostgreSQL-backed session management with connect-pg-simple

## UI Component Libraries
- **Radix UI**: Comprehensive set of accessible, unstyled UI primitives for React
- **shadcn/ui**: Pre-styled component library built on top of Radix UI with Tailwind CSS
- **Lucide React**: Icon library for consistent iconography

## Development Tools
- **Vite**: Fast build tool and development server with hot module replacement
- **TypeScript**: Type safety across the entire application stack
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **ESBuild**: Fast JavaScript bundler for production builds

## Runtime Dependencies
- **TanStack Query**: Server state management and caching for React
- **Zod**: Schema validation for TypeScript with runtime type checking
- **Date-fns**: Date manipulation and formatting utilities
- **Wouter**: Lightweight routing solution for React applications