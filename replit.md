# Võ Lâm Truyền Kỳ Script Validator & Bug Fixing Tool

## Overview

This is a professional web application designed for validating and debugging Lua scripts used in the Võ Lâm Truyền Kỳ (VLT) game server environment. The tool provides comprehensive script analysis, error detection, and automated bug fixing capabilities specifically tailored for VLT's unique Lua scripting patterns and conventions.

The application features a split-screen interface with a code editor on one side and a validation panel on the other, allowing developers to upload, edit, and analyze VLT Lua scripts in real-time. It identifies common issues like missing function definitions, inconsistent naming conventions, and missing validation checks that are crucial for game server stability.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite for build tooling
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management
- **Design System**: Custom dark/light theme system optimized for code editing with JetBrains Mono font
- **Component Structure**: Modular components including CodeEditor, ValidationPanel, FileUploader, and StatsCards

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ESM modules
- **File Processing**: Multer for handling Lua script uploads
- **Script Analysis**: Custom VLTLuaAnalyzer class for parsing and validating VLT-specific Lua patterns
- **API Design**: RESTful endpoints for script analysis and validation

### Code Analysis Engine
- **Parser**: Custom Lua parser specifically designed for VLT game scripts
- **Validation Rules**: VLT-specific validation including function naming conventions, menu option patterns, and item validation checks
- **Issue Classification**: Three-tier system (errors, warnings, suggestions) with severity levels
- **Pattern Detection**: Identifies common VLT patterns like menu creation, item consumption, and validation functions

### Data Storage Solutions
- **Primary Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema**: Script analysis results stored with JSONB for flexible issue data
- **Development Storage**: In-memory storage implementation for development/testing
- **Database Provider**: Neon PostgreSQL for production deployment

### Theme and Design System
- **Color Scheme**: Dark mode primary with developer-focused color palette optimized for code editing
- **Typography**: JetBrains Mono for code, Inter for UI elements
- **Layout**: Responsive grid system with 60/40 split for editor and validation panels
- **Accessibility**: Full ARIA compliance and keyboard navigation support

## External Dependencies

### UI and Component Libraries
- **Radix UI**: Comprehensive set of unstyled, accessible UI primitives
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Shadcn/ui**: Pre-built component library built on Radix UI
- **Lucide React**: Icon library for consistent iconography

### Development and Build Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Type safety across frontend and backend
- **Replit Integration**: Cartographer plugin for Replit environment support

### Database and ORM
- **Drizzle ORM**: Type-safe SQL toolkit and ORM
- **Neon Database**: Serverless PostgreSQL provider
- **Drizzle Kit**: Database migrations and schema management

### File Processing
- **Multer**: Middleware for handling multipart/form-data file uploads
- **File Validation**: Custom filters for .lua and .txt file types with size limits

### State Management and HTTP
- **TanStack Query**: Server state management and caching
- **Wouter**: Lightweight routing library
- **Native Fetch API**: HTTP client for API communication

### Fonts and Assets
- **Google Fonts**: JetBrains Mono and Inter font families
- **Font Display**: Optimized loading with font-display: swap