# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

FlowFox is a Next.js 15 application built for expense tracking and reimbursement management. It uses Firebase for authentication and data storage, with Google's Genkit AI for invoice approval suggestions.

## Development Commands

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking
- `npm run genkit:dev` - Start Genkit development server
- `npm run genkit:watch` - Start Genkit with file watching

## Architecture

### Authentication & State Management
- Firebase Auth integration via `src/contexts/auth-context.tsx`
- Protected routes implemented through `src/components/auth/protected-route.tsx`
- Auth context provides login/signup/logout functions and user state

### Layout Structure
- Root layout (`src/app/layout.tsx`) includes theme provider and auth provider
- Main app layout (`src/app/(main)/layout.tsx`) wraps authenticated pages with sidebar
- Route-based organization with grouped routes in `(main)` and `(public)` folders

### Data Layer
- Firebase Admin SDK configuration in `src/lib/firebase-admin.ts`
- Server actions pattern for data operations (see `src/app/actions/`)
- Invoice operations centralized in `src/app/actions/invoices.ts`
- Firestore collections: `invoices` (user-scoped)

### AI Integration
- Google Genkit configured in `src/ai/genkit.ts` using Gemini 2.0 Flash
- AI flows for invoice approval suggestions
- Server actions expose AI functionality to client components

### UI Components
- shadcn/ui component library with Tailwind CSS
- Custom theme with CSS variables for dark/light mode
- Radix UI primitives for accessibility
- Component organization: `ui/` (base), domain-specific folders (`invoices/`, `dashboard/`)

### Key Patterns
- Server actions for all data mutations with user authentication checks
- Consistent error handling with success/error return objects
- Firebase timestamp handling with proper date conversion
- User permission checks on all data operations (invoices scoped by userId)

## Firebase Configuration

The app requires these environment variables:
- `SERVICE_ACCOUNT_JSON` - Firebase Admin service account (JSON string)
- Firebase client config is handled through standard Firebase initialization

## Testing & Quality

Always run both `npm run lint` and `npm run typecheck` before committing changes. The project uses:
- ESLint with Next.js config
- TypeScript with strict type checking
- Custom ESLint rules for React Query

## AI Features

Invoice approval suggestions are implemented using:
- Genkit flows in `src/ai/flows/`
- Server actions bridge (`src/app/actions/invoices.ts:getInvoiceApprovalSuggestion`)
- Gemini 2.0 Flash model for processing