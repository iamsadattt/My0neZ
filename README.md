# MyOneZ

**A private, privacy-first Personal Relationship Management (PRM) platform** that helps you remember the people who matter, track when you last connected, generate context-aware message drafts from opted-in memories, and reach out across WhatsApp, Telegram, Gmail, Messenger, and SMS — with you always in control before anything is sent.

![Python](https://img.shields.io/badge/Python-3.13-3776AB?logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-5.2.7-092E20?logo=django&logoColor=white)
![DRF](https://img.shields.io/badge/DRF-3.16.1-A30000)
![Expo](https://img.shields.io/badge/Expo-SDK_58-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![Celery](https://img.shields.io/badge/Celery-5.5-37814A?logo=celery&logoColor=white)
![CI](https://img.shields.io/badge/CI-GitHub_Actions-2088FF?logo=githubactions&logoColor=white)

> **Naming note:** The repository is named `My0neZ`, the mobile app is branded **MyOneZ**, and the Django API/web templates display **MyoneZ**. A few internal identifiers (e.g., JWT cookie names `pocketcrm_access` / `pocketcrm_refresh`, default sender `noreply@pocketcrm.local`, and Celery app name `pocket_crm`) retain legacy naming.

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Option 1: Local Backend + Built-in Web App](#option-1-local-backend--built-in-web-app)
  - [Option 2: Mobile & Expo Web App](#option-2-mobile--expo-web-app)
  - [Option 3: Docker Compose (API + Redis + Celery)](#option-3-docker-compose-api--redis--celery)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
  - [Authentication Modes](#authentication-modes)
  - [Conventions, Pagination & Error Envelope](#conventions-pagination--error-envelope)
  - [Endpoints](#endpoints)
- [Core Workflows & Mechanics](#core-workflows--mechanics)
  - [Email OTP Authentication & Password Reset](#email-otp-authentication--password-reset)
  - [Message Lifecycle & Human-in-the-Loop Delivery](#message-lifecycle--human-in-the-loop-delivery)
  - [Multi-Channel Deep-Link Handoffs](#multi-channel-deep-link-handoffs)
  - [AI Drafting & Template Fallback](#ai-drafting--template-fallback)
  - [Outreach Rhythm, Touchpoints & Relationship Health](#outreach-rhythm-touchpoints--relationship-health)
  - [Notifications & Push Delivery](#notifications--push-delivery)
- [Testing, Linting & CI](#testing-linting--ci)
- [Deployment](#deployment)
  - [Vercel (Serverless Backend)](#vercel-serverless-backend)
  - [Expo EAS (Android APK Builds)](#expo-eas-android-apk-builds)
- [Notes, Caveats & Known Design Choices](#notes-caveats--known-design-choices)
- [Additional Documentation](#additional-documentation)
- [License](#license)

---

## Overview

MyOneZ brings together a **Django REST API** (with an integrated zero-build web client served at `/`) and a cross-platform **Expo / React Native** mobile and web app (`Frontend/`).

Unlike marketing CRMs or automated spam tools, MyOneZ is built around three core principles:

1. **Strict per-user privacy & isolation** — Every contact, tag, memory, interaction, schedule, touchpoint, message, and notification is scoped strictly to the owning user.
2. **Opt-in AI context** — AI drafting only ever sees memories marked `allow_drafting=True` and interactions marked `use_for_drafting=True`. Every generated draft records an immutable `context_snapshot` and the `generator` used, and gracefully falls back to deterministic templates if no LLM API key is configured.
3. **Human-in-the-loop sending** — Messages are never silently sent behind your back. When a message is due or ready, MyOneZ prepares a platform handoff link (or copies text for Messenger), opens the messaging app, and waits for your explicit confirmation before marking the message as sent and logging the interaction.

---

## Key Features

### Authentication & Account Security
- **Email + password + 6-digit email OTP** required for registration, login, and password resets.
- OTP codes are generated with `secrets.randbelow`, stored as **HMAC-SHA256** hashes (`SECRET_KEY`), expire after **10 minutes**, allow at most **5 attempts**, and run inside row-locked atomic transactions (`select_for_update`).
- Distinct OTP purposes (`register`, `login`, `reset_password`) ensure a password-reset code can never be used to log in.
- **Dual JWT transport**:
  - Web browsers use `HttpOnly`, `SameSite=Lax` cookies with **CSRF enforcement** on unsafe requests.
  - Mobile clients send `X-Client: mobile` and receive JWT access/refresh tokens in the response body (stored in `expo-secure-store` on iOS/Android).
- Short-lived **15-minute access tokens** and **14-day rotating refresh tokens** with automatic blacklisting; password resets revoke all outstanding refresh tokens.
- Per-user **profile photo upload** (JPEG/PNG/WebP, max 5 MB) and **custom SMTP email account** configuration with live connection testing.

### Contacts, Memories & Interaction History
- Full CRUD for **contacts** with relationships (`friend`, `family`, `colleague`, `mentor`, `other`), custom **per-user tags**, birthday, IANA timezone, preferred channel, profile photo, and contact handles (`email`, `phone`, `whatsapp`, `telegram`, `messenger`).
- Soft-archiving on `DELETE` by default (automatically pauses active schedules), with optional `?permanent=true` hard delete.
- Structured **memories** (`interest`, `life_event`, `shared_experience`, `discussion`, `plan`, `preference`, `other`) with per-memory `sensitivity` and `allow_drafting` opt-in.
- **Interaction logs** (`call`, `message`, `in_person`, `video`, `occasion`, `custom`) with `use_for_drafting` opt-in. Logging an interaction automatically recomputes `last_contacted_at`, completes linked touchpoints, or restarts the contact's check-in rhythm.
- Unified chronological **timeline** per contact merging memories, interactions, and touchpoints.

### Smart Scheduling & Relationship Health
- One check-in **schedule** per contact supporting:
  - **Fixed** cadence (exact interval in days)
  - **Randomized** cadence (uniform random interval between `interval_min_days` and `interval_max_days` via `secrets.SystemRandom`)
- **DST-safe timezone arithmetic** using Python `zoneinfo.ZoneInfo` on the backend and a Hermes-safe `Intl.DateTimeFormat` + lookup-table implementation in the mobile app (no broken `dayjs/plugin/timezone`).
- Database-level partial unique constraint (`one_active_touchpoint_per_schedule`) guarantees at most one active (`upcoming`, `overdue`, or `snoozed`) touchpoint per schedule.
- Touchpoints expose `reasons` derived from opted-in drafting memories and support `upcoming`, `overdue`, `reschedule`, and `transition` (`completed`, `skipped`, `snoozed`).
- Real-time **0–100 relationship health score** (`Healthy` ≥ 70, `Fair` 40–69, `Low` < 40) computed client-side across Home, Contacts, Contact Details, Drafts, and Sent screens.

### AI Drafting & Manual Composition
- Generates tailored drafts via any **OpenAI-compatible Chat Completions API** (default model `gpt-4.1-mini`) using contact info, opted-in memories, up to 10 recent opted-in interactions, `purpose`, `tone`, `length`, and optional `custom_instruction`.
- Built-in **deterministic template fallback** (`template` when no API key is set; `template-fallback` on API error or empty output).
- Supports **Regenerate** with updated tone, length, and direction, plus a **Write my own** flow (no AI) with memory-backed idea chips and local draft preservation.
- Auto-saving editor on mobile (`800ms` debounce) backed by an offline edit cache so unsaved changes survive app switches or connectivity drops.
- Conflict detection on confirmation: warns if another message is already scheduled for the same contact within 7 days.

### Multi-Channel Handoff Delivery
- Supports **5 channels**: **WhatsApp**, **Telegram**, **Gmail (Email)**, **Messenger**, and **SMS (`phone`)**.
- Generates validated handoff links with `phonenumbers` E.164 normalization (backend) and flexible handle/URL parsing (both backend and frontend).
- Messenger automatically copies the message body to the clipboard and opens the chat via `fb-messenger://user-thread/<id>`, `https://m.me/<handle>`, or `https://www.messenger.com/t/<handle>` fallback.
- Tracks idempotent `DeliveryAttempt` records keyed by `(message, idempotency_key)`.

### Notifications & Offline-First Mobile App
- **In-app notifications inbox** for due scheduled messages, due/overdue check-in touchpoints, and 24-hour unsent-message reminders.
- **Triple delivery layer** for reminders:
  1. **Expo Push API** remote pushes triggered via Django `post_save` signal + `transaction.on_commit()` (auto-cleans `DeviceNotRegistered` tokens).
  2. **Local OS scheduled alarms** (`scheduleFutureLocalNotification`) so standalone Android APKs without FCM still fire reminders when closed.
  3. **Foreground polling** (every 20s and on `AppState` resume) that surfaces immediate system-tray alerts (`presentLocalNotification`).
- **Offline-first UX**: TanStack Query v5 persisted to `AsyncStorage` for 24 hours, paired with `NetInfo` connectivity tracking, an offline banner, and automatic mutation/query resumption on reconnect.
- **Deep-link notification routing** straight to `ReviewDraft`, `ContactDetails`, `Drafts` (`failed` tab), or `Home` — including cold starts from a closed app.

### Integrated Web App
- A complete single-page web client served directly by Django at `/` (`backend/templates/app.html`, `backend/static/app.js`, `backend/static/app.css`) covering authentication (including OTP), overview dashboard, contacts CRUD + photos + memories + interactions, drafts (`To review`, `Scheduled`, `Sent`, `Failed`), schedule/rhythm editing, send handoff modal, and SMTP settings — matching the mobile app's visual design (`Plus Jakarta Sans`, navy hero card, tab bar).

---

## Architecture

```mermaid
flowchart TB
    subgraph Clients["Clients"]
        Mobile["Expo Mobile / Web App<br/>(Frontend/ · React Native 0.88)"]
        WebUI["Built-in Django Web UI<br/>(backend/templates/app.html)"]
    end

    subgraph Backend["Django 5.2 + DRF Backend (backend/)"]
        API["REST API (/api/v1/) &<br/>Swagger UI (/api/docs/)"]
        Auth["CookieJWT / Bearer JWT<br/>+ Email OTP + CSRF"]
        Apps["Domain Apps:<br/>accounts · contacts · memories · interactions<br/>schedules · messaging · integrations · analytics"]
        DevSched["Dev Daemon Thread<br/>(scheduler.py · 10s loop)"]
    end

    subgraph Async["Async Workers (Docker / Self-Hosted)"]
        CeleryW["Celery Worker"]
        CeleryB["Celery Beat<br/>(15s dispatch · 300s touchpoints)"]
        Redis[("Redis 8")]
    end

    subgraph Storage["Database & Files"]
        DB[("PostgreSQL (DATABASE_URL)<br/>or SQLite")]
        Media[("Media Files<br/>(profile & contact photos)")]
    end

    subgraph External["External Services"]
        LLM["OpenAI-compatible API<br/>(optional · template fallback)"]
        SMTP["SMTP Server<br/>(OTP & email test)"]
        ExpoPush["Expo Push Service<br/>(exp.host)"]
        AppsHandoff["User Messaging Apps<br/>(WhatsApp · Telegram · Mail · Messenger · SMS)"]
    end

    Mobile -->|"X-Client: mobile<br/>Authorization: Bearer JWT"| API
    WebUI -->|"HttpOnly Cookies<br/>+ X-CSRFToken"| API
    Mobile -.->|"Deep links / Clipboard"| AppsHandoff
    WebUI -.->|"Deep links / Copy"| AppsHandoff

    API --> Auth --> Apps
    Apps --> DB
    Apps --> Media
    Apps --> LLM
    Apps --> SMTP
    Apps --> ExpoPush
    DevSched -.->|"runserver only"| Apps

    CeleryB --> Redis --> CeleryW --> Apps
    CeleryW --> DB
    CeleryW --> ExpoPush
```

### How background work runs in each environment

| Environment | How due messages & touchpoints are processed |
| --- | --- |
| **Local `runserver`** | `MessagingConfig.ready()` starts an in-process daemon thread (`apps/messaging/scheduler.py`) calling `dispatch_due_messages()` every 10 seconds. |
| **Docker / Self-hosted with `REDIS_URL`** | Celery Beat schedules `dispatch_scheduled_messages` every **15s** and `materialize_due_touchpoints` every **300s** via Redis to Celery Worker. |
| **Vercel / No `REDIS_URL`** | `CELERY_TASK_ALWAYS_EAGER = True` in `production.py`. The app also triggers `POST /api/v1/messages/dispatch-due/` on Home/Drafts/Schedule/Notifications loads and 20s polling, and schedules local OS alarms on device. |

---

## Tech Stack

### Backend (`backend/`)
- **Runtime:** Python 3.13 (Docker & CI) / Python 3.12 (`vercel.json`)
- **Framework:** Django `5.2.7`, Django REST Framework `3.16.1`
- **Auth & Docs:** `djangorestframework-simplejwt` `5.5.1` (with `token_blacklist`), `drf-spectacular` `0.28.0`, `django-cors-headers` `4.9.0`, `django-filter` `25.1`
- **Async / Queue:** Celery `5.5.3` (`[redis]`), `django-redis` `6.0.0`, Redis 8 (Docker)
- **Database:** PostgreSQL (`psycopg[binary]` `3.3.6` + `dj-database-url`) or SQLite
- **AI & Utilities:** `openai` (`2.3.0`), `phonenumbers` (`9.0.16`)
- **Serving:** Gunicorn `23.0.0`, WhiteNoise `6.8.2`
- **Testing & Linting:** `pytest` `8.4.2`, `pytest-django` `4.11.1`, `pytest-cov` `7.0.0`, `ruff` `0.14.0`

### Mobile & Expo Web Frontend (`Frontend/`)
- **Framework:** Expo SDK `~58.0.14`, React Native `0.88.0`, React `19.3.0`, TypeScript `~6.0.3` (strict mode, React Compiler enabled)
- **Navigation:** React Navigation v7 (`@react-navigation/native`, `native-stack`, `bottom-tabs`)
- **State & Caching:** Zustand `5.0.15`, TanStack Query `5.104.4` + `query-persist-client` + `AsyncStorage` (24h persistence) + `@react-native-community/netinfo`
- **Networking & Storage:** Axios `1.20.0`, `expo-secure-store`
- **UI & Media:** `@expo-google-fonts/plus-jakarta-sans`, `lucide-react-native`, `@expo/vector-icons`, `react-native-svg`, `@react-native-community/datetimepicker`, `expo-image-picker`, `expo-clipboard`, `expo-splash-screen`
- **Notifications & Device:** `expo-notifications`, `expo-device`, `expo-constants`
- **Dates:** `dayjs` (with custom Hermes-safe timezone helpers in `src/utils/time.ts`)

### Built-in Web Client (`backend/templates/`, `backend/static/`)
- Zero-build vanilla HTML5, CSS3, and ES modules JS served by Django at `/` with cookie JWT auth and automatic silent refresh.

---

## Project Structure

```text
My0neZ/
├── .github/workflows/ci.yml      # GitHub Actions: ruff, pytest + coverage, OpenAPI validation
├── .env.example                  # Root backend environment variable template
├── Dockerfile                    # Python 3.13-slim production image (non-root `app` user)
├── docker-compose.yml            # Services: redis, api, worker, beat (SQLite volume)
├── docker-entrypoint.sh          # Fixes /data ownership and drops privileges to `app`
├── vercel.json                   # Vercel Python serverless deployment routing to WSGI
├── requirements.txt              # Backend Python dependencies (mirrored in backend/requirements.txt)
├── pyproject.toml.bak            # Archived pytest, coverage, and ruff configuration
├── CHANGES_MyOneZ.md             # Mobile UI v2 changelog
├── RUN_ON_PHONE.md               # Step-by-step Expo Go phone setup guide (Bengali)
│
├── backend/
│   ├── manage.py
│   ├── openapi.yml               # Generated OpenAPI 3.0.3 schema (validated in CI)
│   ├── requirements.txt
│   ├── config/
│   │   ├── settings/
│   │   │   ├── base.py           # Shared Django, DRF, JWT, Celery, Email, OpenAI, CORS, Push settings
│   │   │   ├── development.py    # Loads root .env, SQLite, DEBUG=True, CORS_ALLOW_ALL_ORIGINS
│   │   │   ├── production.py     # Postgres via DATABASE_URL (or SQLite fallback), WhiteNoise, HTTPS, /tmp/media
│   │   │   └── test.py           # In-memory SQLite, eager Celery, MD5 hasher, locmem mail
│   │   ├── urls.py               # /health/, /api/schema/, /api/docs/, /api/v1/, /media/, /admin/, /
│   │   ├── wsgi.py               # Exposes `application` and `app` (Vercel)
│   │   ├── asgi.py
│   │   ├── celery.py
│   │   └── exceptions.py         # Wraps DRF errors in { "error": { code, detail, status } }
│   ├── apps/
│   │   ├── photos.py             # Shared photo validation (5 MB, JPG/PNG/WebP) & serializer mixin
│   │   ├── accounts/             # User, EmailOTP, EmailAccount, Device, CookieJWTAuthentication, auth views
│   │   ├── contacts/             # Contact, Tag, ContactViewSet (+ timeline action), seed_demo command
│   │   ├── memories/             # Memory model & nested contact viewset
│   │   ├── interactions/         # Interaction model, recompute_last_contacted, touchpoint/rhythm reset
│   │   ├── schedules/            # Schedule, Touchpoint, DST-safe services, Beat repair/overdue task
│   │   ├── messaging/            # Message, DeliveryAttempt, SendNotification, AI services, delivery, push, signals, dev scheduler
│   │   ├── integrations/         # whatsapp, telegram, email (SMTP), SMS, messenger deep-link builders
│   │   └── analytics/            # Overview metrics & integrations metadata views
│   ├── templates/app.html        # Built-in web SPA markup
│   ├── static/                   # Built-in web SPA styles (app.css) & logic (app.js)
│   └── tests/                    # 49 pytest tests across 4 files
│       ├── test_api.py           # 35 core API, OTP, scheduling, handoff, photo & E2E tests
│       ├── test_mobile_auth.py   # 2 mobile vs. web JWT transport tests
│       ├── test_mobile_connect.py# 7 logout, password reset, device push & rhythm tests
│       └── test_mobile_flow.py   # 5 mobile draft-to-sent, handoff & notification flow tests
│
└── Frontend/
    ├── app.json                  # Expo config (name: MyOneZ, scheme: myonez, package: com.myonez.app)
    ├── eas.json                  # EAS preview & production Android APK build profiles
    ├── .env.example              # EXPO_PUBLIC_API_URL template
    ├── package.json
    ├── tsconfig.json             # Strict TypeScript extending expo/tsconfig.base
    ├── index.js
    ├── LICENSE                   # MIT (Expo template)
    ├── AGENTS.md                 # Expo SDK agent notes
    ├── assets/                   # Icons, adaptive icons, splash screen, favicon
    └── src/
        ├── App.tsx               # Font loading, PersistQueryClient, NavigationContainer, push & polling
        ├── api/                  # 14 API modules (client, tokenStorage, auth, contacts, drafts, home, schedule, messages, notifications, email, device, photo, queryClient) + mocks/
        ├── pages/                # 17 screens (Login, Signup, ForgotPassword, VerifyOtp, Home, Contacts, ContactDetails, AddContact, EditContact, Drafts, ReviewDraft, WriteOwn, Sent, Schedule, Settings, EmailSettings, Notifications)
        ├── components/           # 44 reusable UI components (Avatar, BottomSheet, BottomTabBar, CalendarStrip, HealthRing, Logo, MessageCard, QuickDraftSheet, ScheduleSheet, SentCheckSheet, SentSheet, TopicSheet, etc.)
        ├── hooks/                # useDraftsWaiting, useExternalAppReturn, useIsOffline, useRefreshOnFocus
        ├── navigation/           # navigationRef.ts, types.ts
        ├── notifications/        # notificationsModule.ts (Android Expo Go guard), push.ts, useNotificationNavigation.ts, usePushPermission.ts
        ├── store/auth.ts         # Zustand auth store & OTP challenge state
        ├── theme/tokens.ts       # Palette, Plus Jakarta Sans font map, spacing, radii, health helpers
        ├── types/                # api.ts, draft.ts, navigation.ts
        └── utils/                # alert, draftEditsCache, errors, health, labels, messaging, time, validation
```

---

## Getting Started

### Prerequisites

- **Python** 3.12 or 3.13
- **Node.js** 20+ and **npm** (for `Frontend/`)
- **Docker** and **Docker Compose** (optional, for containerized API + Redis + Celery)
- **Expo Go (SDK 58)** on a physical phone, or an Android/iOS emulator/simulator
- Optional: an **OpenAI-compatible API key** (for LLM drafts) and **SMTP credentials** (for real OTP emails; console backend works locally)

---

### Option 1: Local Backend + Built-in Web App

1. **Create a virtual environment and install dependencies** (from the repo root):

   ```bash
   python -m venv .venv
   # macOS / Linux:
   source .venv/bin/activate
   # Windows PowerShell:
   # .\.venv\Scripts\Activate.ps1

   python -m pip install -r requirements.txt
   ```

2. **Create `.env` from the example:**

   ```bash
   cp .env.example .env
   ```

   For quick local testing **without configuring SMTP**, set the console email backend in `.env`. OTP codes will be printed to the Django terminal **and** returned as `debug_code` in the API response (and displayed directly in the app's Verify screen):

   ```env
   EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend
   ```

3. **Run migrations, optionally seed demo data, and start the server:**

   ```bash
   cd backend
   python manage.py migrate
   python manage.py seed_demo    # Optional: creates demo@example.com / Demo-password-123
   python manage.py runserver 0.0.0.0:8000
   ```

   Binding to `0.0.0.0:8000` is required if a physical phone on the same Wi-Fi will connect to your machine.

4. **Verify it is running:**
   - Built-in web app: `http://localhost:8000/`
   - Health check: `http://localhost:8000/health/` → `{"status": "ok"}`
   - Swagger API docs: `http://localhost:8000/api/docs/`
   - OpenAPI schema: `http://localhost:8000/api/schema/`
   - Django admin: `http://localhost:8000/admin/`

> **Seeded demo account:** `seed_demo` is idempotent and creates user `demo@example.com` (password `Demo-password-123`), tag `Close friends`, contact `Maya Chen` (`maya@example.com`, `+14155552671`), a drafting-enabled memory, an interaction, and a 30-day fixed check-in schedule with an active touchpoint.

---

### Option 2: Mobile & Expo Web App

1. **Ensure the backend is running** on `0.0.0.0:8000`.
2. **Find your machine's LAN IP** (when testing on a physical phone on the same Wi-Fi):
   - Windows: `ipconfig` → IPv4 Address (e.g., `192.168.0.105`)
   - macOS: `ipconfig getifaddr en0`
   - Linux: `hostname -I`
   - Confirm from your phone browser that `http://<YOUR_LAN_IP>:8000/health/` returns `{"status": "ok"}`.
3. **Configure and launch the Expo app:**

   ```bash
   cd Frontend
   cp .env.example .env
   # Set EXPO_PUBLIC_API_URL=http://<YOUR_LAN_IP>:8000 in Frontend/.env
   # (Or http://localhost:8000 for Expo Web)

   npm install
   npx expo start -c
   ```

   > Always pass `-c` after changing `Frontend/.env` so Metro clears its cached environment values.

4. **Open the app:**
   - **Expo Web:** press `w` (or run `npm run web`)
   - **Android / iOS Simulator:** press `a` / `i`
   - **Physical Phone:** scan the QR code with **Expo Go (SDK 58)** on Android or the Camera app on iOS. *(Note: Expo Go on Android does not support remote push notifications — see `notificationsModule.ts` and `RUN_ON_PHONE.md`.)*

---

### Option 3: Docker Compose (API + Redis + Celery)

This launches four services: `redis` (`redis:8-alpine`), `api` (Gunicorn serving on port `8000`), `worker` (`celery -A config worker`), and `beat` (`celery -A config beat`), sharing a persistent SQLite volume (`/data/db.sqlite3`).

```bash
cp .env.example .env
# Edit .env with a real DJANGO_SECRET_KEY (and optional OPENAI_API_KEY / SMTP settings)
docker compose up --build
```

Check health:

```bash
curl http://localhost:8000/health/
```

To create a demo user inside the container:

```bash
docker compose exec api python manage.py seed_demo
```

---

## Environment Variables

### Backend (`.env` at repository root — auto-loaded in `development.py`)

| Variable | Default | Purpose |
| --- | --- | --- |
| `DJANGO_SETTINGS_MODULE` | `config.settings.development` (`manage.py`) / `production` (`wsgi.py`) | Selects Django settings module. |
| `DJANGO_SECRET_KEY` | dev-only static key in dev; required in prod | Signing key for Django sessions, CSRF, and HMAC-hashed OTPs. |
| `DJANGO_ALLOWED_HOSTS` | `localhost` (`*` in dev; `.vercel.app` auto-added in prod) | Comma-separated allowed hostnames. |
| `CSRF_TRUSTED_ORIGINS` | `""` (`https://*.vercel.app` auto-added in prod) | Comma-separated trusted origins for CSRF in production. |
| `CORS_ALLOWED_ORIGINS` | `""` (allow-all in dev) | Comma-separated browser origins allowed to call the API. |
| `DATABASE_URL` | unset | PostgreSQL connection URL in production (`ssl_require=True`, `conn_max_age=600`). |
| `SQLITE_PATH` | `backend/db.sqlite3` (`/data/db.sqlite3` in Docker) | SQLite path used when `DATABASE_URL` is unset in production. |
| `REDIS_URL` | `redis://localhost:6379/0` | Celery broker/result backend. When unset in production, Celery runs eagerly in-request. |
| `JWT_COOKIE_SECURE` | `true` (`false` in dev/test/Compose) | Marks JWT cookies `Secure` (HTTPS-only). |
| `SECURE_SSL_REDIRECT` | `true` (`false` in `.env.example`/Compose) | Redirects HTTP to HTTPS in production. |
| `SECURE_HSTS_SECONDS` | `31536000` (`0` in `.env.example`/Compose) | HTTP Strict Transport Security max-age in seconds. |
| `OPENAI_API_KEY` | `""` | API key for any OpenAI-compatible Chat Completions provider. Leave blank to use templates. |
| `OPENAI_BASE_URL` | `https://api.openai.com/v1` | Custom endpoint base URL (works with OpenAI-compatible APIs). |
| `OPENAI_MODEL` | `gpt-4.1-mini` | Model identifier sent to `chat.completions.create()`. |
| `EMAIL_BACKEND` | `django.core.mail.backends.console.EmailBackend` | Set to `django.core.mail.backends.smtp.EmailBackend` for real OTP emails. |
| `EMAIL_HOST` | `""` (e.g., `smtp.gmail.com`) | SMTP hostname for OTP & system emails. |
| `EMAIL_PORT` | `587` | SMTP port. |
| `EMAIL_USE_TLS` | `false` | Enable STARTTLS (`true`/`1`/`yes`). |
| `EMAIL_USE_SSL` | `false` | Enable implicit SSL (`true`/`1`/`yes`). |
| `EMAIL_HOST_USER` | `""` | SMTP username. |
| `EMAIL_HOST_PASSWORD` | `""` | SMTP password (e.g., Gmail App Password). |
| `DEFAULT_FROM_EMAIL` | `noreply@pocketcrm.local` | Default `From` address for system OTP emails. |
| `EXPO_PUSH_ENABLED` | `true` (`false` in test) | Toggles server-side push delivery to Expo's push service. |
| `EXPO_PUSH_URL` | `https://exp.host/--/api/v2/push/send` | Expo push gateway URL. |

### Frontend (`Frontend/.env`)

| Variable | Example | Purpose |
| --- | --- | --- |
| `EXPO_PUBLIC_API_URL` | `http://192.168.0.10:8000` | Base URL of the backend **without** `/api/v1` (the client appends `/api/v1`). |

---

## API Reference

All REST endpoints are mounted under `/api/v1/`. Interactive documentation is available at `/api/docs/` (Swagger UI) and `/api/schema/` (OpenAPI 3.0.3).

### Authentication Modes

| Client | Header / Transport | Token Refresh & Logout |
| --- | --- | --- |
| **Web browser** (built-in UI / SPA) | `HttpOnly` cookies (`pocketcrm_access`, `pocketcrm_refresh`) + `X-CSRFToken` on unsafe methods (`POST`/`PATCH`/`DELETE`) | Cookies sent automatically; `refresh/` and `logout/` enforce CSRF. |
| **Mobile app** (iOS/Android/Expo Web) | `X-Client: mobile` on auth calls; `Authorization: Bearer <access>` on API calls | Send `{ "refresh": "..." }` in the JSON body to `auth/refresh/` and `{ "refresh": "...", "device_token": "..." }` to `auth/logout/`. |

### Conventions, Pagination & Error Envelope

- **Pagination:** DRF `PageNumberPagination`, `PAGE_SIZE = 25` (`?page=N`).
- **Rate Limits (`ScopedRateThrottle`):**
  - `auth`: `10/min` (register, login, verify-otp, password reset)
  - `generation`: `20/hour` (message `generate`, `regenerate`)
- **Error Envelope:** DRF exceptions are formatted by `config/exceptions.py`:
  ```json
  {
    "error": {
      "code": "invalid",
      "detail": { "...": ["..."] },
      "status": 400
    }
  }
  ```
  *(Note: some custom auth validation responses return top-level `{"detail": "..."}`.)*
- **Photo Uploads:** `multipart/form-data` with field name `photo`. Accepts JPEG, PNG, or WebP up to **5 MB**.

### Endpoints

#### System
| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/` | Public | Serves the built-in Django web application. |
| `GET` | `/health/` | Public | Liveness probe returning `{"status": "ok"}`. |
| `GET` | `/api/schema/` | Public | Raw OpenAPI 3.0.3 schema. |
| `GET` | `/api/docs/` | Public | Interactive Swagger UI. |
| `GET` | `/admin/` | Staff | Django admin console. |

#### Auth, Account & Devices
| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register/` | Public | Validates registration fields (min 10-char password), emails a 6-digit OTP challenge. |
| `POST` | `/api/v1/auth/login/` | Public | Verifies credentials, emails a 6-digit OTP challenge. |
| `POST` | `/api/v1/auth/verify-otp/` | Public | Verifies `challenge_id` + 6-digit `code`; creates user (if registering) and issues JWTs. |
| `POST` | `/api/v1/auth/refresh/` | Public | Rotates refresh token (blacklists old token) and issues new pair. |
| `POST` | `/api/v1/auth/logout/` | Public | Blacklists refresh token, clears cookies, and unregisters mobile `device_token` if provided. |
| `POST` | `/api/v1/auth/password-reset/` | Public | Sends a 6-digit reset OTP (identical response shape for unknown emails). |
| `POST` | `/api/v1/auth/password-reset/confirm/` | Public | Validates reset OTP + `new_password`, updates password, blacklists all outstanding tokens. |
| `GET` / `PATCH` / `DELETE` | `/api/v1/users/me/` | Auth | Read, update (`name`, `timezone`, `photo`), or permanently delete the current user. |
| `GET` / `PATCH` / `POST` | `/api/v1/users/me/email/` | Auth | Read/update SMTP settings (`password` is write-only; returns `password_set`), or `POST` to send a test email. |
| `POST` / `DELETE` | `/api/v1/devices/` | Auth | Register (`token`, `platform`: `ios` \| `android`) or remove an Expo push token. |

#### Contacts, Tags, Memories & Interactions
| Method | Path | Description |
| --- | --- | --- |
| `GET` / `POST` | `/api/v1/contacts/` | List/create contacts. Filters: `relationship`, `status`, `tags`, `activity` (`contacted` \| `never`), `q`. Search: name, email, phone, whatsapp, telegram, messenger. Ordering: `name`, `created_at`, `updated_at`, `last_contacted_at`, `birthday`. Requires at least one contact method. |
| `GET` / `PATCH` / `DELETE` | `/api/v1/contacts/{id}/` | Retrieve, update (non-active status pauses schedule), or soft-archive (`?permanent=true` to hard delete). |
| `GET` | `/api/v1/contacts/{id}/timeline/` | Merged reverse-chronological timeline of memories, interactions, and touchpoints. |
| `GET` / `POST` | `/api/v1/tags/` | List or create per-user tags (case-insensitive unique per user). |
| `GET` / `PATCH` / `DELETE` | `/api/v1/tags/{id}/` | Retrieve, rename, or delete a tag. |
| `GET` / `POST` | `/api/v1/contacts/{contact_pk}/memories/` | List or add contact memories (filters: `category`, `allow_drafting`; search: `content`, `category`). |
| `GET` / `PATCH` / `DELETE` | `/api/v1/contacts/{contact_pk}/memories/{id}/` | Read, update, or delete a memory. |
| `GET` / `POST` | `/api/v1/contacts/{contact_pk}/interactions/` | List or log interactions. Auto-updates `last_contacted_at` and completes linked touchpoint or restarts rhythm. |
| `GET` / `PATCH` / `DELETE` | `/api/v1/contacts/{contact_pk}/interactions/{id}/` | Read, edit, or delete an interaction (recomputes `last_contacted_at`). |

#### Schedules & Touchpoints
| Method | Path | Description |
| --- | --- | --- |
| `GET` / `POST` | `/api/v1/contacts/{contact_pk}/schedules/` | List or create a contact's cadence (`fixed` or `randomized`). First touchpoint counts from `last_contacted_at` if present. |
| `GET` / `PATCH` / `DELETE` | `/api/v1/contacts/{contact_pk}/schedules/{id}/` | Update cadence/status (`active` / `paused`; pausing cancels active touchpoints & clears their notifications). |
| `GET` | `/api/v1/touchpoints/` | List touchpoints (filters: `status`, `schedule`, `schedule__contact`). |
| `GET` | `/api/v1/touchpoints/upcoming/` | Active touchpoints (`upcoming`, `overdue`, `snoozed`) with drafting `reasons`. |
| `GET` | `/api/v1/touchpoints/overdue/` | Active touchpoints whose `due_at` is in the past. |
| `GET` / `PATCH` / `DELETE` | `/api/v1/touchpoints/{id}/` | Read, transition (`PATCH` delegates to `transition`), or delete (deleting an active touchpoint deletes its schedule). |
| `PATCH` | `/api/v1/touchpoints/{id}/reschedule/` | Move an active touchpoint to a future `due_at` and clear pending notification. |
| `PATCH` | `/api/v1/touchpoints/{id}/transition/` | Transition active touchpoint to `completed`, `skipped` (auto-creates next touchpoint), or `snoozed` (requires future `due_at`). |

#### Messages, Notifications & Analytics
| Method | Path | Description |
| --- | --- | --- |
| `GET` / `POST` | `/api/v1/messages/` | List or manually create messages (new messages must start as `draft`). Filters: `status`, `contact`, `purpose`. |
| `GET` / `PATCH` / `DELETE` | `/api/v1/messages/{id}/` | Read, edit (`draft`/`approved`/`failed`), approve+schedule (`status: "approved"`, optional `send_in` + `send_unit` in `minutes`/`hours`/`days`), cancel, or delete. |
| `POST` | `/api/v1/messages/generate/` | Generate a new draft via AI (or template fallback) from opted-in context. Throttled at `20/hour`. |
| `POST` | `/api/v1/messages/{id}/regenerate/` | Regenerate body and `context_snapshot` for an editable message. Throttled at `20/hour`. |
| `POST` | `/api/v1/messages/{id}/send/` | Requires **`Idempotency-Key`** header. Creates/updates `DeliveryAttempt`, returns `{ handoff_url, attempt }`, moves message to `queued`. |
| `GET` | `/api/v1/messages/{id}/send-sheet/` | Returns formatted channel metadata, `recipient`, `subject`, `body`, `deep_link`, `link_prefilled`, `copy_text`, and `hint`. |
| `POST` | `/api/v1/messages/{id}/mark-sent/` | Marks an `approved` or `queued` message (and its latest delivery attempt) as `sent` and closes its unread notification. |
| `POST` | `/api/v1/messages/dispatch-due/` | Immediately releases due approved messages, notifies overdue touchpoints, sends 24h unsent reminders, and returns unread notifications. |
| `GET` | `/api/v1/notifications/` | Returns unopened `SendNotification` items with `push` payload metadata. |
| `POST` | `/api/v1/notifications/{id}/open/` | Marks a notification as opened (`opened_at`). |
| `GET` | `/api/v1/analytics/overview/` | Counts (`active_contacts`, `upcoming_touchpoints`, `overdue_touchpoints`, `contacted_last_30_days`), 30-day `activity_trend`, `delivery_status`, and 10 most recent interactions. |
| `GET` | `/api/v1/integrations/` | Lists supported handoff channels (`whatsapp_handoff`, `telegram_handoff`, `email_handoff`, `messenger_handoff`). |

---

## Core Workflows & Mechanics

### Email OTP Authentication & Password Reset

1. **Register / Login:** `POST /api/v1/auth/register/` (or `login/`) creates an `EmailOTP` row with a hashed 6-digit code (10-min TTL, invalidates previous unused codes for the same email & purpose) and sends it via `EMAIL_BACKEND`.
2. **Verify:** `POST /api/v1/auth/verify-otp/` checks the code under a database row lock (max 5 wrong attempts before invalidation). On registration, the `User` is created **only after** OTP verification.
3. **Tokens:** Issues a 15-min access token and 14-day rotating refresh token via cookies (web) or cookies + JSON body (mobile when `X-Client: mobile` is set).
4. **Password Reset:** `POST /api/v1/auth/password-reset/` → `password-reset/confirm/` verifies a `reset_password`-scoped OTP, validates password strength (rolling back the transaction so the OTP remains usable if the new password fails validation), sets the new password, and blacklists every `OutstandingToken` for the user.

### Message Lifecycle & Human-in-the-Loop Delivery

```text
draft ──(approve + schedule)──► approved ──(due / dispatch)──► queued ──(mark-sent)──► sent
  │                                │                             │
  ├──(edit / regenerate)           ├──(invalid handle)──► failed ├──(24h unsent)──► reminder notification
  └──(cancel / delete)──► cancelled└──(cancel / archive)──► cancelled
```

- **Backend statuses:** `draft`, `approved`, `queued`, `sent`, `delivered`, `failed`, `cancelled`.
- **Mobile Drafts tabs:** `To review` (`draft`, `queued`), `Scheduled` (`approved`), `Sent` (`sent`, `delivered`), `Failed` (`failed`).
- When returning from WhatsApp, Telegram, Gmail, SMS, or Messenger, the mobile app uses `useExternalAppReturn` to ask *"Did you send it?"* — never assuming delivery. Confirming calls `POST /messages/{id}/mark-sent/` and logs an `Interaction` (which resets the check-in rhythm and boosts health to `100`).

### Multi-Channel Deep-Link Handoffs

Implemented identically on the backend (`backend/apps/integrations/handoff.py`) and frontend (`Frontend/src/utils/messaging.ts`):

| Channel | API value | Pre-filled? | Generated Target |
| --- | --- | --- | --- |
| **WhatsApp** | `whatsapp` | Yes | `https://wa.me/<E164_digits>?text=<encoded>` |
| **Telegram** | `telegram` | Yes | `https://t.me/<username>?text=<encoded>` or `https://t.me/+<E164_digits>?text=<encoded>` |
| **Gmail / Email** | `email` | Yes | `mailto:<email>?subject=<encoded>&body=<encoded>` |
| **SMS** | `phone` | Yes | `sms:<E164>?body=<encoded>` (`&body=` on iOS) |
| **Messenger** | `messenger` | No *(auto-copied)* | Accepts username, `@username`, `m.me`, `messenger.com`, `facebook.com`, `fb.com`, `fb.me`, or `profile.php?id=<digits>`. Mobile tries `fb-messenger://user-thread/<id>` (numeric IDs), then `https://m.me/<handle>`, then `https://www.messenger.com/t/<handle>`. |

### AI Drafting & Template Fallback

`apps/messaging/services.py` collects only:
- Contact `id`, `name`, and `relationship`
- Memories where `allow_drafting=True` (ordered oldest first)
- Up to 10 most recent interactions where `use_for_drafting=True` (when `include_history=True`)

The system prompt instructs the model to use **only facts present in the supplied context**, never invent personal details, honor `tone` and `length`, and prioritize any non-empty `custom_instruction`. If `OPENAI_API_KEY` is blank (`generator="template"`) or the request fails/returns empty (`generator="template-fallback"`), a clean template message is returned immediately with an 8-second timeout and zero retries.

### Outreach Rhythm, Touchpoints & Relationship Health

- **Next check-in calculation (`backend/apps/schedules/services.py`):**
  `due_at = (base_at.astimezone(zone) + timedelta(days=interval)).astimezone(UTC)`
  where `zone` uses `contact.timezone` or falls back to `user.timezone`, preserving local clock hours across DST transitions.
- **Health score (`Frontend/src/utils/health.ts`):**
  Computed client-side from days since last contact (`d`) and schedule interval (`i`, default `30` days):

  $$\text{health}(d, i) = \text{clamp}_{[0,100]}\!\left(\operatorname{round}\!\left(100 \cdot \left(1 - \frac{d}{2i}\right)\right)\right)$$

  - **100** right after contacting someone
  - **50** when the check-in is due (`d = i`)
  - **0** when twice as late as the rhythm (`d ≥ 2i`)
  - Labels: **Healthy** (`≥ 70`), **Fair** (`40–69`), **Low** (`< 40`)

### Notifications & Push Delivery

- When `dispatch_due_messages()` releases an approved message, finds an overdue touchpoint, or flags a message unsent for 24+ hours, it creates/updates a `SendNotification`.
- A `post_save` signal (`apps/messaging/signals.py`) queues `deliver_push()` via `transaction.on_commit()`, posting to `EXPO_PUSH_URL` for every registered `Device` token owned by that user.
- Notification payloads route taps to:
  - `draft_ready` / `reminder` → `ReviewDraft { draftId }`
  - `heads_up` / `check_in` → `ContactDetails { contactId }`
  - `delivery_failed` → `Drafts` tab (`failed` filter)
  - default / `daily_summary` → `Home`

---

## Testing, Linting & CI

GitHub Actions (`.github/workflows/ci.yml`) runs on every `push` and `pull_request` using Python 3.13:

```bash
# 1. Lint backend
ruff check backend

# 2. Run backend test suite with coverage (49 tests across 4 files)
cd backend
pytest --cov --cov-report=term-missing

# 3. Validate OpenAPI schema matches backend/openapi.yml
DJANGO_SETTINGS_MODULE=config.settings.test python manage.py spectacular --validate --file openapi.yml
```

### Test Suite Breakdown (`backend/tests/`)
- `test_api.py` (**35 tests**) — web app availability, OTP register/login, CSRF on cookie refresh, user isolation across contacts/nested resources/tags, interaction & rhythm recalculation, DST preservation, opted-in AI context isolation, idempotent handoffs, approval gating, due message dispatch, touchpoint notifications, 24h unsent reminders, minute/hour/day scheduling, editing/deleting drafts & scheduled messages, profile & contact photos, and end-to-end workflow.
- `test_mobile_connect.py` (**7 tests**) — login errors, mobile logout revoking refresh token & deleting device push token, OTP password reset & token revocation, purpose isolation, idempotent device registration & validation, push payload delivery format, and first check-in/log-a-talk rhythm rules.
- `test_mobile_flow.py` (**5 tests**) — schedule info on contacts, full mobile draft-to-sent flow, SMS & Telegram username handoffs, wrapped error format, and notifications after overdue release.
- `test_mobile_auth.py` (**2 tests**) — mobile register/login/refresh body tokens vs. web cookie-only responses.

### Frontend Typecheck

```bash
cd Frontend
npx tsc --noEmit
```

---

## Deployment

### Vercel (Serverless Backend)

The repository includes `vercel.json` targeting `backend/config/wsgi.py` (`python3.12`, `maxLambdaSize: 50mb`, all routes routed to WSGI).

Recommended Vercel environment variables:
- `DJANGO_SETTINGS_MODULE=config.settings.production`
- `DJANGO_SECRET_KEY=<strong-random-secret>`
- `DATABASE_URL=<postgres-connection-uri>` (Neon, Supabase, Railway, etc. — `ssl_require=True` is enforced automatically)
- `CORS_ALLOWED_ORIGINS=https://your-frontend.example.com` (if calling from a separate browser origin)
- `EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend` + `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USE_TLS`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `DEFAULT_FROM_EMAIL`
- `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL` (optional)
- `EXPO_PUSH_ENABLED=true`

### Expo EAS (Android APK Builds)

`Frontend/eas.json` defines `preview` and `production` profiles configured to build standalone Android **APKs** (`com.myonez.app`) pointing to `EXPO_PUBLIC_API_URL=https://myonez.vercel.app/`:

```bash
cd Frontend
npx eas-cli@latest build --platform android --profile preview
# or
npx eas-cli@latest build --platform android --profile production
```

---

## Notes, Caveats & Known Design Choices

- **SQLite vs. PostgreSQL in production:** `production.py` automatically uses PostgreSQL when `DATABASE_URL` is set, and falls back to SQLite otherwise. `docker-compose.yml` currently runs with a persistent SQLite volume (`sqlite_data:/data`).
- **Ephemeral media on Vercel:** `production.py` sets `MEDIA_ROOT = Path("/tmp/media")` for serverless compatibility. Uploaded profile/contact photos are not durable on Vercel unless external object storage is added.
- **Plaintext SMTP password storage:** `EmailAccount.password` is stored in the database without application-level encryption and is write-only via the API (`password_set` boolean returned). Use an app-specific password if configuring personal SMTP.
- **Client-side Settings preferences:** In the mobile app (`Frontend/src/pages/Settings.tsx`), default channel, default tone, default check-in rhythm, and notification toggles are stored locally in `AsyncStorage` (`prm.settings.v1`) rather than synced to the backend.
- **Phone number default country code:** In `Frontend/src/api/contactsApi.ts`, bare phone numbers without a `+`, `00`, or `880` prefix default to `+880` (Bangladesh). Numbers starting with `+` always preserve their own country code.
- **Web token persistence in Expo Web:** Because `expo-secure-store` is unavailable in browsers, `Frontend/src/api/tokenStorage.ts` keeps mobile-client JWTs in memory only on Expo Web (reloading the page signs out). The built-in Django web client at `/` uses persistent `HttpOnly` cookies instead.
- **Frontend mock flags:** `Frontend/src/api/authApi.ts`, `homeApi.ts`, and `drafts.ts` expose `USE_MOCK_AUTH`, `USE_MOCK_HOME`, and `USE_MOCK_DRAFTS` (all set to `false` by default) backed by `Frontend/src/api/mocks/` for isolated UI work.
- **Frontend navigation vs. `AGENTS.md`:** `Frontend/AGENTS.md` contains generic Expo guidance referencing Expo Router, while the actual app uses **React Navigation v7** (`src/App.tsx`).
- **Archived config file:** `pyproject.toml.bak` contains the project's `pytest`, `coverage`, and `ruff` configuration.
- **Duplicate `openai` entry:** Both `requirements.txt` and `backend/requirements.txt` pin `openai==2.3.0` and also include `openai>=1.0.0`.
- **Android Expo Go push limitation:** Remote push notifications do not work in Android Expo Go (SDK 53+); `notificationsModule.ts` skips loading `expo-notifications` there to avoid SDK 58 crashes. Standalone builds and iOS Expo Go load the module normally.

---

## Additional Documentation

- [`RUN_ON_PHONE.md`](./RUN_ON_PHONE.md) — Step-by-step guide (in Bengali) for running MyOneZ on a physical phone with Expo Go.
- [`CHANGES_MyOneZ.md`](./CHANGES_MyOneZ.md) — Summary of the MyOneZ mobile UI v2 update, Messenger deep-link parsing improvements, and branding updates.
- [`backend/openapi.yml`](./backend/openapi.yml) — Checked-in OpenAPI 3.0.3 API specification.

---

## License

There is currently no root-level `LICENSE` file in this repository. The `Frontend/` directory includes [`Frontend/LICENSE`](./Frontend/LICENSE) (MIT License, from the Expo template).
