# SouzaVista Real Estate Platform

A scalable, high-performance real estate listing platform built as a Fullstack Technical Assignment. This platform is inspired by major real estate portals like 99acres and NoBroker, designed to handle 50,000+ property records efficiently with advanced filtering, keyset pagination, and full-text search.

![Sample Output](./sample-output.png)

## Tech Stack

**Frontend:**
- Next.js 14 (App Router)
- React & TypeScript
- Tailwind CSS
- Lucide React (Icons)
- Axios & Zod (Validation)

**Backend:**
- Node.js & Express.js
- TypeScript
- PostgreSQL (pg driver)
- JWT (Access & Refresh Tokens)
- Swagger / OpenAPI
- Helmet & Express Rate Limit (Security)

## Core Features Implemented

1. **Robust Authentication:**
   - User registration and login
   - Secure JWT-based authentication with automatic refresh token rotation
   - Protected API routes and ownership validation

2. **Property Listing Module:**
   - Create, Read, Update, and Delete (CRUD) properties
   - Local multi-part image uploads handled via Multer
   - Strict Zod validation on API endpoints
   - Ownership constraints (users can only edit/delete their own properties)

3. **High-Performance Search & Filtering (50,000+ Records):**
   - Implemented highly scalable **Cursor-based Keyset Pagination** (O(1) pagination performance, solving the traditional OFFSET limit bottlenecks).
   - Fast multi-criteria filtering: Budget, Property Type, Listing Type, Bedrooms, and City.
   - **PostgreSQL Indexing**: B-Tree indices for exact matches (price, city) and a **GIN index** (`to_tsvector`) for lightning-fast full-text keyword searches across 50k+ records.

4. **Similar Properties Algorithm:**
   - Custom SQL-driven recommendation engine that bounds price ranges and matches localities/property types to suggest similar listings on the detail page.

5. **Lead / Inquiry Module:**
   - Fully functional contact form for prospective buyers/renters.
   - Guarded by `express-rate-limit` to prevent spam submissions and throttling algorithms to prevent duplicate inquiries.
   - Owners cannot inquire about their own listings.

6. **SEO Optimization:**
   - Full Next.js Server-Side Rendering (SSR) for dynamic pages.
   - Implemented dynamic Next.js `generateMetadata` to render proper `<title>`, `<meta name="description">`, and OpenGraph images for search engine crawlers.

7. **API Documentation:**
   - Beautiful, auto-generated Swagger OpenAPI documentation available at `/api-docs`.

## Project Structure (Monorepo)

The project is structured as a Turborepo-managed monorepo for maximum code sharing and scalability:

```text
/
├── apps/
│   ├── api/        # Node.js/Express backend
│   └── web/        # Next.js frontend
├── packages/
│   └── shared/     # Shared TypeScript interfaces & Zod schemas
```

## Getting Started

### 1. Prerequisites
- Node.js (v18+)
- PostgreSQL (v14+) running locally or via Docker

### 2. Environment Variables
Copy the `.env.example` file to `.env` in the root directory and update your PostgreSQL credentials:

```bash
cp .env.example .env
```

Ensure your `DATABASE_URL` matches your local Postgres setup:
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/souzavista
```

### 3. Installation
Install all dependencies from the root directory:

```bash
npm install
```

### 4. Database Setup & Seeding (Crucial)
To demonstrate the platform's scalability, the backend includes scripts to initialize the database schema and seed it with 50,000 properties.

Run the initialization and seed scripts:

```bash
# 1. Create tables and indices
npm run init-db -w apps/api

# 2. Seed 50,000 properties (Takes ~10-15 seconds)
npm run seed -w apps/api
```

### 5. Start the Development Servers
Start both the frontend and backend concurrently:

```bash
npm run dev
```

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000/api
- **Swagger Docs:** http://localhost:5000/api-docs

## Architectural Decisions

- **Keyset Pagination vs. Offset Pagination:** To meet the strict requirement of handling 50,000+ records efficiently, standard `OFFSET` pagination was entirely avoided as it degrades linearly. Instead, a custom SQL Query Builder was developed to implement strictly monotonically bound Cursor/Keyset pagination. (A microsecond-precision DB matching bug between JS and Postgres was intentionally identified and solved using a dynamic subquery).
- **No ORM:** To maintain absolute control over complex queries (like full-text GIN searches, keyset pagination, and the similarity engine), raw `pg` queries were written with a custom lightweight QueryBuilder, keeping the API blazing fast.
- **Shared Types:** A `packages/shared` library was built to ensure 100% type safety between the Next.js frontend and the Express backend.

## API Documentation
Once the backend is running, navigate to [http://localhost:5000/api-docs](http://localhost:5000/api-docs) to view the complete, interactive OpenAPI specification for the platform.
