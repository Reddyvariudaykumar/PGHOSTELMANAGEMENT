# PG Manager - Multi-Tenant Hostel Management System

## Overview

PG Manager is a production-ready, multi-tenant web application for managing paying guest (PG) accommodations and hostels. The system supports four distinct user roles: Admin, PG Owner, Guest, and Visitor, with strict data isolation per PG property. The application provides comprehensive features including PG listings, room management, booking workflows, payment processing, complaint management, and washing slot reservations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: Next.js 14 with React 18 and TypeScript
- Uses App Router architecture with server and client components
- Mobile-first responsive design implemented with Tailwind CSS
- Client-side state management using React hooks and localStorage for auth tokens
- API routes (`/app/api`) act as a proxy layer to the backend API
- Standalone build output for optimized deployment

**Key Design Patterns**:
- Component-based architecture with page-level routing
- Client-side authentication flow with JWT tokens stored in localStorage
- Fetch-based API communication through Next.js API routes
- Role-based UI rendering based on user context

### Backend Architecture

**Framework**: FastAPI (Python) with async capabilities
- RESTful API architecture following OpenAPI standards
- Version-prefixed API endpoints (`/api/v1`)
- Modular router structure organized by domain (auth, owners, guests, visitors, payments, admin)
- Dependency injection pattern for database sessions and authentication

**Authentication & Authorization**:
- JWT-based authentication with separate access and refresh tokens
- Access tokens expire in 30 minutes, refresh tokens in 7 days
- Bcrypt password hashing via passlib
- Role-based access control (RBAC) implemented through decorator functions
- Bearer token scheme for API authentication

**Database Layer**:
- SQLAlchemy ORM with declarative base models
- Multi-tenant data isolation enforced at the ORM query level via `pg_id` filtering
- Alembic for database migrations with version control
- Connection pooling configured (pool_size=10, max_overflow=20)

**Data Model Design**:
- Four user roles: Admin, Owner, Guest, Visitor
- PG (property) entity as the central tenant boundary
- Guest applications workflow with approval status tracking
- Payment tracking with multiple provider support
- Complaint and booking management with status workflows
- Room inventory and washing slot scheduling

### External Dependencies

**Database**: PostgreSQL (managed service recommended)
- Connection via psycopg2-binary adapter
- Environment-based configuration with DATABASE_URL
- Designed for Supabase, Neon, or similar managed Postgres providers

**Payment Gateway**: Stripe
- Stripe Checkout Sessions for payment processing
- Webhook support for payment status updates (webhook secret verification)
- Test mode by default with production-ready configuration
- Designed for extensibility with Razorpay plugin support

**Authentication Libraries**:
- python-jose for JWT encoding/decoding with cryptography support
- passlib for password hashing with bcrypt backend

**Frontend API Communication**:
- axios for HTTP requests from client components
- Native fetch API in Next.js API routes and server components

**Development Tools**:
- ESLint for code linting
- Environment variables for configuration management (.env pattern)
- CORS middleware configured for cross-origin requests

**Notable Architectural Decisions**:

1. **Multi-tenancy Strategy**: Implemented through application-level filtering using `pg_id` rather than database-level schemas, providing flexibility while maintaining data isolation

2. **Token Strategy**: Dual-token approach (access + refresh) balances security with user experience, minimizing re-authentication while limiting token lifetime

3. **Frontend-Backend Separation**: Complete separation allows independent scaling and deployment, with Next.js API routes providing a thin proxy layer for security

4. **Payment Provider Abstraction**: Database schema supports multiple payment providers with a provider field, enabling future integration of regional payment gateways

5. **Stateless Backend**: No server-side session storage; all auth state carried in JWT tokens, enabling horizontal scaling

6. **Migration-Based Schema Management**: Alembic migrations provide versioned database schema evolution with rollback capability

## Recent Changes (October 2, 2025)

### Implementation Status

**Backend API (FastAPI)** - ✅ Complete
- All database models implemented with multi-tenant isolation (pg_id filtering)
- Authentication system with JWT access/refresh tokens functional
- All API endpoints implemented:
  - `/api/v1/auth/*` - Registration, login, token refresh
  - `/api/v1/owners/*` - PG CRUD, room management, guest approvals
  - `/api/v1/guests/*` - Guest application, stay details, complaints, washing slot booking
  - `/api/v1/pgs/*` - Visitor PG search and filtering
  - `/api/v1/payments/*` - Stripe checkout integration with webhook support
  - `/api/v1/admin/*` - PG approvals, user management
- Database migrations applied successfully with seed data (4 roles)
- Backend API running on port 8000

**Frontend (Next.js 14)** - ✅ Complete
- Responsive UI with Tailwind CSS mobile-first design
- Complete authentication flow (login/register)
- Role-based dashboards for all 4 user types:
  - **Admin**: PG approval management
  - **Owner**: PG/room management, guest approvals, analytics view
  - **Guest**: Stay details, complaint system, washing slot booking, payment processing
  - **Visitor**: PG search with filters, guest application
- API proxy routes for secure backend communication
- Frontend running on port 5000

**Core Features Implemented**:
- ✅ Multi-tenant data isolation with pg_id scoping
- ✅ JWT-based authentication with role-based access control
- ✅ Owner approval workflow for guest applications
- ✅ PG search and filtering by city/state/rent range
- ✅ Payment processing with Stripe (test mode)
- ✅ Guest complaint management system
- ✅ Washing machine slot booking infrastructure
- ✅ Admin PG approval workflow

**Environment Configuration**:
- Database: PostgreSQL (configured via DATABASE_URL)
- Payment: Stripe (requires STRIPE_SECRET_KEY for payments)
- Both workflows running successfully