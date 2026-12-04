# **App Name**: SafeMailo

> **Tagline:** "Your Email. Your Space."

SafeMailo is a complete web-based email client and email management platform inspired by Gmail, combined with custom domain email management and a developer REST API ecosystem.

---

## Architecture & Data Ownership

SafeMailo separates identity/user profiles from operational email & infrastructure storage:

- **Firebase Auth & Cloud Firestore (Users Only):**
  - Authentication (Email/Password, Google Sign-In) via Firebase Auth.
  - **Only user profile data** is stored in Cloud Firestore at `/users/{userId}` (`email`, `displayName`, `photoURL`, `role` (`user` / `dev`), `createdAt`, `preferences`).
- **Cloudflare Workers + PostgreSQL (Neon):**
  - All core platform data lives in **PostgreSQL (Neon)** and is accessed exclusively through **Cloudflare Workers** (never directly from the browser):
    - Custom domains & DNS configuration (`domains`, `domain_dns_records`)
    - Mailboxes & sender identities (`mailboxes`)
    - Email messages, headers, and RFC 5322 conversation threads (`threads`, `emails`, `folders`, `labels`, `email_labels`)
    - Attachment metadata (`attachments`) with binary files stored in **Cloudflare R2** (S3-compatible object storage)
    - Contacts & contact groups (`contacts`, `contact_groups`)
    - Developer API keys (hashed secrets), webhooks, email events, request logs, and admin audit logs (`api_keys`, `webhooks`, `email_events`, `api_request_logs`, `audit_logs`)
- **Email Infrastructure (Modular Adapters):**
  - **Inbound:** Compatible inbound email receiving provider (e.g., Cloudflare Email Routing → Email Worker with MIME parsing, or external inbound webhook adapters) feeding directly into user mailboxes and inbound webhooks.
  - **Outbound:** Modular outbound email provider adapter (e.g., SES, Postmark, Resend, Mailgun) behind a provider interface so delivery providers can be swapped without rewriting core logic.
  - **DNS:** Cloudflare DNS API integration and server-side DNS verification (TXT, MX, SPF, DKIM, DMARC).
  - **Async Processing:** Cloudflare Queues for email delivery, inbound event fan-out, webhook retries, and request logging.

---

## Core Modules

1. **Webmail Application (`/app`)**
   - Standard mailboxes (`Inbox`, `Sent`, `Drafts`, `Starred`, `Important`, `Spam`, `Trash`, `All Mail`), custom folders, and custom labels.
   - Email management: compose, read, reply, reply all, forward, delete, archive, mark read/unread, star/unstar, move, label, bulk selection & actions.
   - Rich HTML composer with To/CC/BCC, formatting, alignment, hyperlinks, inline images, file attachments, and draft autosave.
   - RFC 5322 conversation threading (`Message-ID`, `In-Reply-To`, `References`) with expandable message history.
   - Full-text & metadata search (sender, recipient, subject, body, date, attachment, labels, read status).

2. **Email Accounts & Custom Domains (`/app`, `/app/domains/[id]`)**
   - Connect custom domains, verify ownership, and configure TXT, MX, SPF, DKIM, and DMARC records.
   - Manage sender identities per domain (e.g., `admin@domain.com`, `support@domain.com`, `hello@domain.com`) and set default identities.
   - Real inbound and outbound provider integration (never simulated client-side).

3. **SafeMailo Email REST API (`/v1/*`) & Inbound API**
   - Programmatic sending, replying, forwarding, reading, deleting, mailbox/contact listing, domain management & verification, webhooks, and API key management via a dedicated configurable API hostname.
   - Inbound email webhooks & event delivery preserving headers, Message-IDs, thread references, and attachments.

4. **Developer Dashboard (`/developer`) & API Key Management**
   - API overview, hashed API key generation (secret shown once), key permissions, rate limits, revocation/deletion, webhook management, request logs, email events, usage analytics, and multi-language API documentation (JS, Node.js, Python, cURL).

5. **Contacts & Notifications**
   - Contact CRUD, groups, search, autocomplete in composer, and import/export.
   - In-app notifications for incoming mail, send status, failed deliveries, and live unread counters.

6. **Administrator Panel (`/dashboard`)**
   - Role-gated (`role === 'dev'`) management for users, mailboxes, and domains, plus email delivery monitoring, API usage monitoring, provider configuration, system logs, abuse detection, and system health.

---

## Design System & Guidelines

- **Palette & Modes:** Light and Dark mode support with clean neutral surfaces, primary accent blue, and accessible contrast.
- **Typography:** `Space Grotesk` for headlines (`font-headline`), `Inter` for body and dense email lists (`font-body`), and `Fira Code` for technical/DNS/API values (`font-code`).
- **Visual Style:** Minimalist, professional SaaS email interface with rounded components, subtle shadows, and smooth transitions—avoiding excessive gradients, neon glow effects, or oversized decorative elements.
- **Security & Reliability:** Zero hardcoded fake metrics or simulated delivery statuses in production flows; all external credentials (Neon `DATABASE_URL`, Cloudflare API tokens, outbound provider keys, R2 secrets) reside strictly in server/Worker secrets.
