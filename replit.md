# Ironheart Forge - Weapon Crafting Game

## Overview

Ironheart Forge is an interactive weapon crafting game where players forge weapons through a multi-stage mini-game process. Players select blueprints, consume materials, and complete heating, hammering, and quenching stages to create weapons with varying quality scores. The application features a medieval blacksmith theme with a dark, fiery aesthetic.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Animations**: Framer Motion for game interactions (sparks, hammer strikes, progress bars)
- **Build Tool**: Vite with HMR support

The frontend follows a page-based structure:
- `Workshop` - Main hub for selecting blueprints and viewing materials
- `ForgeSession` - Interactive mini-game for crafting weapons (heating, hammering, quenching stages)

Custom components include themed cards (`ForgeCard`), material displays (`MaterialBadge`), and a branded header (`ForgeHeader`).

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Pattern**: RESTful endpoints defined in `shared/routes.ts` with Zod validation
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Session Management**: express-session with connect-pg-simple for PostgreSQL session storage

The server uses a storage layer abstraction (`IStorage` interface in `server/storage.ts`) that enables switching between database implementations.

### Data Model
Four main entities defined in `shared/schema.ts`:
- **materials**: Craftable resources (metals, wood, gems) with quantity and rarity
- **blueprints**: Weapon recipes defining type, difficulty, and material requirements
- **weapons**: Crafted items tracking quality, status (heating/hammering/quenching/finished), and value
- **player**: Currency (coins) for game economy

### API Structure
Endpoints organized by domain:
- `GET /api/workshop` - Fetch complete workshop state (materials, blueprints, active weapon, recent weapons)
- `POST /api/weapons` - Start forging a new weapon
- `PATCH /api/weapons/:id/progress` - Update weapon crafting progress
- `DELETE /api/weapons/:id` - Abandon/delete a weapon

All API routes use Zod schemas for input validation and response typing, shared between client and server.

### Build System
- Development: Vite dev server with Express backend proxy
- Production: esbuild bundles server code, Vite builds client to `dist/public`
- Database migrations: Drizzle Kit with `db:push` command

## External Dependencies

### Database
- **PostgreSQL**: Primary database (required `DATABASE_URL` environment variable)
- **Drizzle ORM**: Type-safe database queries and schema management
- **connect-pg-simple**: Session storage in PostgreSQL

### UI Components
- **shadcn/ui**: Full component library (buttons, cards, dialogs, forms, etc.)
- **Radix UI**: Underlying primitives for accessible components
- **Lucide React**: Icon library

### Fonts (Google Fonts)
- Cinzel (display/headings)
- Lato (body text)
- Space Mono (monospace/technical text)

### Development Tools
- **Replit plugins**: vite-plugin-runtime-error-modal, vite-plugin-cartographer, vite-plugin-dev-banner