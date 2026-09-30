# TechStore Security Architecture & Policy

> **Compliance Standard**: OWASP ASVS (Application Security Verification Standard) Level 2  
> **Architecture Classification**: Zero-Trust Defense-in-Depth Hardware E-Commerce  
> **Last Security Audit**: September 2026

---

## 1. STRIDE Threat Model & Mitigations

| STRIDE Threat Category | Potential Attack Vectors | Implemented Security Controls | Verification Mechanism |
|---|---|---|---|
| **Spoofing** | Credential stuffing, session hijacking, JWT forgery, replay attacks. | • **Argon2id** password hashing (`m=65536, t=3, p=4`).<br>• 15-minute ephemeral JWT access tokens.<br>• Rotating refresh tokens stored in `httpOnly`, `Secure`, `SameSite=Strict` cookies.<br>• **Token Family Reuse Detection**: Replaying a retired token immediately invalidates the entire token family.<br>• Mandatory TOTP 2FA for administrative accounts. | • Automated unit test: [`auth.service.spec.ts`](file:///D:/Next/TechStore/apps/api/src/modules/auth/auth.service.spec.ts)<br>• [`JwtAuthGuard`](file:///D:/Next/TechStore/apps/api/src/common/guards/jwt-auth.guard.ts) |
| **Tampering** | Price manipulation, cart tampering, inventory override, webhook spoofing. | • **Zero Client Trust**: All catalog prices, discounts, shipping fees, and taxes are strictly recomputed on the server from PostgreSQL.<br>• Raw body preservation with **Stripe HMAC-SHA256 signature verification** on `/api/v1/payments/webhook`.<br>• Authenticated **AES-256-GCM** encryption with 128-bit authentication tags detecting any ciphertext bit manipulation.<br>• Strict Prisma ORM parameterized queries (zero raw SQL concatenation). | • Unit test: [`cart.service.spec.ts`](file:///D:/Next/TechStore/apps/api/src/modules/cart/cart.service.spec.ts)<br>• Unit test: [`encryption.service.spec.ts`](file:///D:/Next/TechStore/apps/api/src/modules/security/encryption.service.spec.ts)<br>• [`PaymentsService`](file:///D:/Next/TechStore/apps/api/src/modules/payments/payments.service.ts) |
| **Repudiation** | User denies placing an order; admin denies altering stock, deleting items, or issuing unauthorized refunds. | • Append-only, immutable **`AuditLog`** table recording: Actor ID, Email, Role, IP Address, User Agent, Action, Resource ID, and contextual JSON snapshot.<br>• Stripe Payment Intent IDs and webhook event IDs permanently recorded in database with unique constraints. | • Super Admin Audit Trail: [`apps/admin/src/app/audit-log/page.tsx`](file:///D:/Next/TechStore/apps/admin/src/app/audit-log/page.tsx)<br>• [`AuditService`](file:///D:/Next/TechStore/apps/api/src/modules/audit/audit.service.ts) |
| **Information Disclosure** | PII leakage, database credential leaks, stack trace exposure, cardholder data breaches. | • **Cardholder Data Isolation**: Zero card numbers or CVVs touch TechStore servers; Stripe Elements & Stripe Checkout handle PCI-DSS Level 1 compliance.<br>• Global exception filter sanitizes all backend errors, preventing database error messages or stack traces from reaching clients.<br>• Passwords and TOTP secrets stripped during JSON serialization.<br>• Strict Content-Security-Policy (CSP), HSTS, and X-Content-Type-Options via Fastify Helmet and Nginx. | • [`HttpExceptionFilter`](file:///D:/Next/TechStore/apps/api/src/common/filters/http-exception.filter.ts)<br>• [`infra/nginx/nginx.conf`](file:///D:/Next/TechStore/infra/nginx/nginx.conf) |
| **Denial of Service (DoS)** | Brute force login, inventory hoarding, API rate exhaustion, Slowloris attacks. | • **Progressive Login Delays**: Exponential delays on repeated failed attempts via Redis.<br>• Dual-tier rate limiting via `@nestjs/throttler` (20 req/s short window, 100 req/10s medium window).<br>• Nginx edge rate limiting (`general_rate: 30r/s`, `auth_rate: 5r/m`).<br>• Cloudflare Turnstile CAPTCHA integration on authentication and checkout forms. | • [`RedisService`](file:///D:/Next/TechStore/apps/api/src/modules/security/redis.service.ts)<br>• [`infra/nginx/conf.d/techstore.conf`](file:///D:/Next/TechStore/infra/nginx/conf.d/techstore.conf) |
| **Elevation of Privilege** | Horizontal IDOR (accessing other users' orders), vertical escalation (customer invoking admin APIs). | • Server-side **RBAC** enforced via `@Roles(...)` metadata and [`RolesGuard`](file:///D:/Next/TechStore/apps/api/src/common/guards/roles.guard.ts).<br>• Strict resource ownership validation: Orders and cart items verify `order.userId === currentUser.id` before dispatching details. | • Unit test: [`security-guards.spec.ts`](file:///D:/Next/TechStore/apps/api/test/security-guards.spec.ts)<br>• [`OrdersService.getOrderById`](file:///D:/Next/TechStore/apps/api/src/modules/orders/orders.service.ts) |

---

## 2. OWASP ASVS Level 2 Verification Matrix

```mermaid
flowchart TD
    Client["Client Browser"] -->|HTTPS / TLS 1.3| Edge["Cloudflare WAF / DDoS"]
    Edge -->|Reverse Proxy / Rate Limit| Nginx["Nginx Edge Gateway"]
    Nginx -->|Host: techstore.local| Web["Storefront (Next.js 14)"]
    Nginx -->|Host: admin.techstore.local| Admin["Admin Dashboard (Next.js 14)"]
    Nginx -->|Route: /api/*| API["Backend API (NestJS + Fastify)"]
    
    API -->|Argon2id / AES-256-GCM| SecurityKernel["Security Kernel"]
    API -->|Parameterized SQL| Postgres[("PostgreSQL 16")]
    API -->|Session Cache / Rate Limit| Redis[("Redis 7")]
    API -->|Typo-tolerant Search| Meili[("Meilisearch")]
    API -->|Signed Webhooks / Off-Premise| Stripe["Stripe Gateway"]
```

### ASVS Control Highlights
- **V1: Architecture, Design and Threat Modeling**: Domain boundary isolation (monorepo packages, isolated admin subdomain, segregated database users).
- **V2: Authentication Verification**:
  - Passwords hashed using Argon2id with 64 MB memory cost, 3 iterations, 4 parallelism lanes.
  - Mandatory TOTP 2FA for all staff roles (`SUPER_ADMIN`, `MANAGER`, `SUPPORT`, `CONTENT_EDITOR`).
- **V3: Session Management Verification**:
  - Access tokens have a maximum validity of 15 minutes.
  - Refresh tokens stored in `httpOnly`, `Secure`, `SameSite=Strict` cookies.
  - Compromised token families revoked automatically upon reuse detection.
- **V4: Access Control Verification**:
  - No client-side trust. Every API route verifies role permissions server-side.
  - IDOR protection on all user-scoped data (`/orders/mine`, `/cart`, `/account`).
- **V5: Malicious Input Handling**:
  - Global `ValidationPipe` with `whitelist: true` and `forbidNonWhitelisted: true` preventing mass assignment.
  - HTML tags and injection payloads sanitized; parameterized Prisma queries prevent SQLi.
- **V6: Stored Cryptography**:
  - Symmetric fields encrypted using AES-256-GCM with deterministic scrypt key derivation.
  - Every ciphertext block uses a freshly generated 96-bit IV.

---

## 3. Pre-Launch Production Security Checklist

Before deploying this application to production infrastructure, complete each checklist item:

### Secrets & Credentials
- [ ] Generate cryptographically strong random strings (minimum 64 characters) for:
  - `JWT_ACCESS_SECRET`
  - `JWT_REFRESH_SECRET`
  - `COOKIE_SECRET`
  - `ENCRYPTION_KEY`
  - `POSTGRES_PASSWORD`
  - `REDIS_PASSWORD`
  - `MEILISEARCH_MASTER_KEY`
- [ ] Confirm no `.env` or `.env.local` files containing secrets are tracked in git (`.gitignore` verified).
- [ ] Configure production Stripe Live API keys (`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`).

### Edge & Network Security
- [ ] Deploy Cloudflare in front of the application:
  - Enable Cloudflare Managed WAF ruleset (OWASP Core Ruleset).
  - Configure DDoS HTTP flood protection.
  - Configure Cloudflare Turnstile CAPTCHA keys (`TURNSTILE_SECRET_KEY`).
  - Enforce TLS 1.3 with HSTS enabled (max-age 31536000, includeSubDomains, preload).
- [ ] In `infra/nginx/conf.d/techstore.conf`, configure valid SSL certificates and update `server_name` to production domain names.
- [ ] Set `CORS_ALLOWED_ORIGINS` to exact production domain origins (no wildcards).

### Database & Backups
- [ ] Run `pnpm --filter @techstore/api prisma:migrate deploy` to apply all migrations.
- [ ] Ensure the application connects using a least-privilege PostgreSQL user (no superuser privileges).
- [ ] Configure daily automated encrypted database backups with WAL archiving.

### Container & OS Hardening
- [ ] Verify that Docker containers run as the non-root users (`nestjs:nodejs` UID 10001, `nextjs:nodejs` UID 10001).
- [ ] Ensure host system firewall blocks direct public access to ports `5432` (Postgres), `6379` (Redis), `7700` (Meilisearch), and `4000` (API internal). Only port `80` / `443` on Nginx should be exposed publicly.

---

## 4. Responsible Vulnerability Disclosure Policy

If you discover a security vulnerability in TechStore, please disclose it responsibly:

1. **Email**: Send vulnerability reports to `security@techstore.io`.
2. **PGP Key**: Encrypt communications using our security team PGP public key (Key ID: `0x7EC8510A`).
3. **Response SLA**:
   - Initial acknowledgement: **Within 24 hours**.
   - Triage and severity assessment: **Within 48 hours**.
   - Remediation patch release: **Within 7 business days** (or 24 hours for critical remote exploits).
4. **Safe Harbor**: Security researchers operating in good faith who avoid data destruction, privacy violations, or service disruption will not face legal action.
