# BC First-Time Home Buyers Guide

## Overview
This is a comprehensive web application designed to assist first-time home buyers in British Columbia. The application provides resources, calculators, and lead generation tools for individuals looking to purchase their first home in the BC market. Built as a full-stack TypeScript application with React frontend and Express backend.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **UI Components**: Shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom theme variables
- **State Management**: React Query (@tanstack/react-query) for server state
- **Forms**: React Hook Form with Zod validation
- **Build Tool**: Vite for development and production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM
- **Database Provider**: Neon Database (@neondatabase/serverless)
- **Session Management**: Connect-pg-simple for PostgreSQL session storage
- **Development**: TSX for TypeScript execution in development

### Data Storage Solutions
- **Primary Database**: PostgreSQL hosted on Neon
- **ORM**: Drizzle ORM with schema-first approach
- **Schema Location**: `./shared/schema.ts` for type sharing between frontend and backend
- **Migrations**: Drizzle Kit for schema migrations in `./migrations` directory

## Key Components

### Database Schema
The application uses three main tables:
1. **leads**: Captures potential customers with contact info and source tracking
2. **webinar_signups**: Manages webinar registrations with date selection
3. **users**: Basic user authentication system

### Page Structure
- **Home**: Landing page with hero section and quick links
- **Landing**: Lead capture form with value proposition
- **Incentives**: Government incentive information with savings calculator
- **Mortgage**: Mortgage calculator and pre-approval guidance
- **Pricing**: Interactive neighborhood map and pricing comparison
- **Blog**: Market insights with newsletter subscription
- **Dashboard**: Admin interface for lead management and analytics

### Core Features
1. **Lead Generation**: Multi-source lead capture with form validation
2. **Interactive Calculators**: Mortgage payments and government savings
3. **Neighborhood Guide**: Interactive map with pricing and lifestyle data
4. **Webinar Registration**: Event management with date selection
5. **Analytics Dashboard**: Lead tracking and source analysis

## Data Flow

### Lead Capture Flow
1. User fills out form on any page (landing, incentives, mortgage, etc.)
2. Form data validated with Zod schemas
3. Data sent to `/api/leads` endpoint
4. Stored in PostgreSQL with source tracking
5. Success confirmation displayed to user

### Calculator Flow
1. User inputs data in interactive calculators
2. Real-time calculations performed client-side
3. Results displayed immediately without server interaction
4. Optional lead capture after calculation use

### Dashboard Flow
1. Admin accesses dashboard route
2. React Query fetches leads and analytics data
3. Data displayed in sortable tables with filtering
4. CRUD operations available for lead management

## External Dependencies

### Database
- **Neon Database**: Serverless PostgreSQL hosting
- **Connection**: Via `DATABASE_URL` environment variable
- **Pooling**: Built-in connection pooling through Neon

### Third-party Services
- **Tidio**: Live chat widget integration
- **Font Awesome**: Icon library via CDN
- **Google Fonts**: Inter font family
- **Unsplash**: Stock photography for visual content

### Development Tools
- **Replit**: Development environment with PostgreSQL module
- **Vite Plugins**: Runtime error overlay and cartographer for Replit
- **TypeScript**: Strict type checking with path mapping

## Deployment Strategy

### Build Process
1. **Frontend**: Vite builds React app to `dist/public`
2. **Backend**: ESBuild bundles server code to `dist/index.js`
3. **Database**: Drizzle migrations applied via `npm run db:push`

### Environment Configuration
- **Development**: `npm run dev` with TSX for hot reloading
- **Production**: `npm run start` with compiled JavaScript
- **Database**: Auto-provisioned PostgreSQL in Replit environment

### Scaling Strategy
- **Deployment Target**: Autoscale configuration in Replit
- **Port Configuration**: Internal port 5000, external port 80
- **Static Assets**: Served from `dist/public` directory

## Changelog
- June 16, 2025. Reorganized dashboard layout for improved lead generation focus
  - Recent Leads section now takes full width horizontally for better lead management visibility
  - Charts (pie chart and area chart) moved to dedicated row below with 50/50 split layout
  - Enhanced visual hierarchy with modern card design, shadows, and gradient headers
  - Improved responsive design maintaining professional CRM-style appearance
- June 16, 2025. Added automatic PDF download functionality to landing page lead capture form
  - Integrated "Must-Know Guide for First-Time Home Buyers in Surrey, BC" (2025 edition) as downloadable PDF asset
  - Form submission on landing page now automatically triggers PDF download with filename "BC-First-Time-Home-Buyers-Guide-2025.pdf"
  - Enhanced user experience with specific success messaging for guide downloads vs. general form submissions
  - PDF contains comprehensive 4-page guide covering financial planning, market insights, legal considerations, and post-purchase tips
  - Download functionality is specifically triggered only for landing page forms (source === "landing") to maintain lead generation focus
- June 16, 2025. Implemented secure dashboard authentication with password protection and password change functionality
  - Added PostgreSQL admin_users table with secure password hashing using bcrypt
  - Implemented session-based authentication with Express sessions for dashboard access
  - Created comprehensive login system with AdminLogin component and secure credential validation
  - Protected all dashboard API endpoints (/api/leads, /api/webinar, /api/analytics/stats) with authentication middleware
  - Added PasswordChangeModal component with current password verification and new password confirmation
  - Dashboard now requires login with username "rida" and password "123123" for secure access
  - Integrated logout functionality and session management with proper cleanup
  - Added authentication status checking and loading states for seamless user experience
  - All admin operations now secured behind authentication layer with proper error handling
- June 16, 2025. Fixed savings calculator button and added comprehensive newsletter subscription tracking
  - Fixed dashboard initialization error with formatSourceLabel function that was preventing dashboard access
  - Added newsletter_subscriptions database table with email, name, source tracking, and subscription status
  - Implemented full CRUD operations for newsletter subscriptions in storage layer and API endpoints
  - Enhanced dashboard KPI cards to include newsletter subscription count alongside leads, webinars, and blogs
  - Newsletter subscriptions from blog page now persist in database and display in analytics dashboard
  - Added duplicate email prevention and proper error handling for newsletter signups
- June 16, 2025. Transformed dashboard into modern CRM with comprehensive analytics and data visualization
  - Redesigned entire dashboard interface with modern card-based layout using slate color scheme
  - Added comprehensive KPI cards showing leads, webinars, published blogs, and conversion rates with trending indicators
  - Implemented interactive charts using Recharts library: pie chart for lead source distribution and area chart for monthly trends
  - Created analytics calculations with lead source tracking, monthly data trends, and conversion rate metrics
  - Enhanced lead management sidebar with search, filtering, and export functionality
  - Integrated content management section with streamlined blog post creation and editing
  - Added hover effects, shadow styling, and professional CRM-style visual hierarchy
  - Dashboard now provides real-time insights with authentic data visualization and modern UI components
- June 16, 2025. Completed comprehensive blog management system with database persistence
  - Added PostgreSQL blog schema with title, content, excerpt, image URL, and publish status
  - Implemented complete CRUD operations in storage layer and API endpoints
  - Enhanced dashboard with tabbed interface including blog management alongside existing functionality
  - Updated blog page to dynamically display published posts from database instead of hardcoded content
  - Added rich blog creation/editing form with text content and image URL support
  - All blog data persists across application restarts through PostgreSQL database
- June 16, 2025. Completed comprehensive BC-wide property market map with color-coded pricing
  - Replaced Google Maps API dependency with OpenStreetMap using Leaflet library
  - Added 35+ property markets across all BC regions (Metro Vancouver, Fraser Valley, Vancouver Island, Interior, Kootenays, Northern BC)
  - Implemented color-coded pricing markers (green <$400K, yellow $400K-$600K, orange $600K-$1M, red $1M+)
  - Added interactive legend and market details with representative pricing data
  - Covers major cities from Vancouver to Prince George, Victoria to Fort St. John
- June 16, 2025. Completed comprehensive property search system with individual property cards, detailed views, and image integration
  - Implemented property search section with advanced filtering (location, price range)
  - Enhanced property search API with multiple search strategies for BC properties
  - Created individual property cards displaying real MLS listings with images, stats, and pricing
  - Added comprehensive property detail modal with photos, features, location scores, and agent contact
  - Property data includes bedrooms, bathrooms, square footage, price per sqft, Zestimate, and rent estimates
  - Successfully tested with Surrey BC showing 41 authentic property listings
  - Integrated dedicated /images API endpoint to display authentic property photos when cards are clicked
  - Implemented zpid-based image fetching system for reliable photo display in property modals
  - All property information sourced exclusively from live MLS data with proper transformation and filtering
  - Removed all sample data fallbacks - system uses only authentic property listings
- June 15, 2025. Completed live-data-only neighborhood explorer with detailed property analytics
  - Implemented comprehensive city filtering function for all 17 Lower Mainland cities
  - Removed all sample data fallbacks - now uses exclusively live MLS data from Zillow API
  - Added detailed error logging and API endpoint debugging (fixed HTML vs JSON response issue)
  - Created detailed neighborhood modal with comprehensive property statistics, market analytics, and investment insights
  - All cities (Surrey, Burnaby, Langley, White Rock, etc.) now display authentic property data
  - Added live data indicator and removed sample data toggle - system is now 100% authentic data
- June 14, 2025. Initial setup

## User Preferences
Preferred communication style: Simple, everyday language.