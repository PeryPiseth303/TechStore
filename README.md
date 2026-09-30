# TechStore — Enterprise E-Commerce Platform

TechStore is a production-grade, high-security e-commerce platform built specifically for high-end technology products (smartphones, laptops, audio gear, wearables, and accessories).

## 🚀 Key Highlights
- **Performance First**: Next.js App Router (SSR/ISR), Turbo build pipeline, Redis caching, Meilisearch full-text typo-tolerant search.
- **Enterprise Security**: Defense-in-depth architecture, Argon2id, rotating JWTs, mandatory admin TOTP 2FA, STRIDE threat modeled, OWASP ASVS aligned.
- **Modern Design**: Apple/Nothing/Framer inspired dark-first aesthetic, electric violet/blue accents, glassmorphic cards, smooth Framer Motion micro-interactions, WCAG AA compliant.
- **Microservices & Isolation**: Separate public customer storefront and privileged admin dashboard isolated by subdomain and strict RBAC.

---

## 🏗️ Architecture & Monorepo Structure

```
tech-store/
├── apps/
│   ├── web/                      # Customer storefront (Next.js 14 App Router)
│   ├── admin/                    # Admin dashboard (Next.js 14 App Router, separate app)
│   └── api/                      # High-throughput backend (NestJS + Fastify adapter)
├── packages/
│   ├── ui/                       # Shared design system (Radix + Tailwind + Framer Motion)
│   ├── types/                    # Shared TypeScript types & Zod validation schemas
│   └── config/                   # Shared ESLint, TSConfig, and Tailwind design tokens
├── infra/
│   ├── docker/                   # Hardened multi-stage non-root Dockerfiles
│   ├── nginx/                    # Reverse proxy with security headers and caching
│   └── docker-compose.yml        # Orchestration (Postgres, Redis, Meilisearch, Apps)
├── SECURITY.md                   # Threat model (STRIDE) & Pre-launch audit checklist
├── .env.example                  # Environment configuration template
└── turbo.json                    # Turborepo orchestration pipeline
```

---

## 🛠️ Tech Stack

| Domain | Technology |
| :--- | :--- |
| **Monorepo** | Turborepo, pnpm workspaces |
| **Storefront** | Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, TanStack Query |
| **Admin Dashboard** | Next.js, Radix UI, Recharts, TanStack Table |
| **Backend API** | NestJS (Fastify engine), TypeScript, OpenAPI / Swagger |
| **Database** | PostgreSQL 16 + Prisma ORM |
| **Cache & Queues** | Redis + BullMQ |
| **Search Engine** | Meilisearch |
| **Payments** | Stripe Checkout + Idempotent HMAC Webhooks |
| **Storage** | Cloudflare R2 / AWS S3 + CDN |
| **Protection** | Helmet, Argon2id, TOTP 2FA, Cloudflare WAF & Turnstile |

---

## ⚡ Quickstart

### Prerequisites
- Node.js >= 20.x
- pnpm >= 9.x
- Docker & Docker Compose

### 1. Setup Environment
```bash
cp .env.example .env
```

### 2. Install Dependencies
```bash
pnpm install
```

### 3. Spin Up Local Infrastructure
```bash
docker compose -f infra/docker-compose.yml up -d postgres redis meilisearch
```

### 4. Run Development Servers
```bash
pnpm dev
```
- Storefront: `http://localhost:3000`
- Admin Dashboard: `http://localhost:3001`
- Backend API: `http://localhost:4000`
- API Documentation: `http://localhost:4000/docs`
