# Architecture Decisions | Architektonické rozhodnutia

This document outlines the reasoning behind the technology choices and implementation strategies for this project.
Tento dokument popisuje dôvody výberu technológií a stratégie implementácie tohto projektu.

---

## 🌍 Language / Jazyk
- [English]
- [Slovenčina]

---

## AI Model Choice: Google Gemini 2.5 Pro

**Decision:** I am using `gemini-2.5-pro` via the official `@google/genai` SDK.

**Why:**
- **Intelligence:** Using the robust 2026-generation reasoning model for superior accuracy.
- **Native JSON Mode:** Guarantees structured output without fragile text parsing.
- **Reliability:** Consistent performance and availability compared to 3.x previews.

## Framework: Next.js 15 (App Router)

**Decision:** A unified framework for both API and frontend.

**Why:**
- **Integrated API Routes:** No need for a separate backend server.
- **Type Safety:** TypeScript works out of the box from DB to UI.
- **Efficiency:** Fast development cycle and easy deployment.

## Database: Prisma + SQLite

**Decision:** SQLite managed via Prisma ORM.

**Why:**
- **Zero Config:** No external database setup is needed to run the project.
- **Developer Experience:** Prisma provides amazing type safety and easy migrations.
- **Production Path:** If we need to scale, switching to PostgreSQL is just a connection string change.

---

## Výber AI modelu: Google Gemini 2.5 Pro

**Rozhodnutie:** Používam `gemini-2.5-pro` cez oficiálne `@google/genai` SDK.

**Prečo:**
- **Kvalita:** Používam inteligentný model generácie 2026 pre špičkovú presnosť.
- **Natívny JSON mód:** Zaručuje štruktúrovaný výstup bez nutnosti zložitého parsovania textu.
- **Dostupnosť:** Stabilný výkon v rámci zvolenej konfigurácie.

## Framework: Next.js 15 (App Router)

**Rozhodnutie:** Jednotný framework pre API aj frontend.

**Prečo:**
- **Integrované API:** Nepotrebujeme samostatný backend server.
- **Typová bezpečnosť:** TypeScript funguje automaticky od databázy až po UI.

## Databáza: Prisma + SQLite

**Rozhodnutie:** SQLite spravovaná cez Prisma ORM.

**Prečo:**
- **Nulová konfigurácia:** Na spustenie projektu nie je potrebný žiadny externý databázový server.
- **Práca pre vývojára:** Prisma poskytuje skvelú typovú bezpečnosť.

---

## What I would change in production / Čo by som zmenil v produkcii

1. **PostgreSQL** instead of SQLite for scalability. / **PostgreSQL** namiesto SQLite pre lepšiu škálovateľnosť.
2. **Redis** for distributed rate limiting. / **Redis** pre distribuovaný rate limiting.
3. **Secrets Manager:** Moving API keys out of `.env` files. / **Správa tajomstiev:** Presun API kľúčov z `.env` súborov do bezpečného úložiska.
