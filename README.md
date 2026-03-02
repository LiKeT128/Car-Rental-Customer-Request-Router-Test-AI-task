# AI Customer Request Router | AI Router požiadaviek zákazníkov

> AI-powered workflow for classifying and routing car rental customer requests using Google Gemini.
> AI workflow pre klasifikáciu a smerovanie požiadaviek zákazníkov požičovne áut pomocou Google Gemini.

---

## 🌍 Language / Jazyk
- [English](#-overview)
- [Slovenčina](#-prehľad)

---

## 🎯 Overview

This application receives unstructured customer messages (via webhook/API), classifies them using Google Gemini AI into categories (EXTENSION, CANCELLATION, DAMAGE_REPORT, PRICE_INQUIRY, OTHER), routes them to appropriate actions, and logs everything to a SQLite database.

## 🛠 Tech Stack

- **Next.js 15** (App Router) — fullstack framework
- **Google Gemini 2.5 Pro** — AI classification
- **Prisma + SQLite** — database & ORM
- **Zod** — runtime validation
- **TypeScript** — type safety

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
```
Edit `.env` and add your Gemini API key:
```
GEMINI_API_KEY=your_api_key_here
DATABASE_URL="file:./dev.db"
```

### 3. Initialize database
```bash
npx prisma migrate dev --name init
```

### 4. Start development server
```bash
npm run dev
```

---

## 🎯 Prehľad

Táto aplikácia prijíma neštruktúrované správy od zákazníkov (cez webhook/API), klasifikuje ich pomocou Google Gemini AI do kategórií (EXTENSION, CANCELLATION, DAMAGE_REPORT, PRICE_INQUIRY, OTHER), smeruje ich na príslušné akcie a všetko loguje do SQLite databázy.

## 🛠 Technológie

- **Next.js 15** (App Router) — fullstack framework
- **Google Gemini 2.5 Pro** — AI klasifikácia
- **Prisma + SQLite** — databáza & ORM
- **Zod** — validácia
- **TypeScript** — typová bezpečnosť

## 🚀 Rýchly štart

### 1. Inštalácia závislostí
```bash
npm install
```

### 2. Konfigurácia prostredia
```bash
cp .env.example .env
```
Upravte `.env` a pridajte váš Gemini API kľúč:
```
GEMINI_API_KEY=vás_api_klúč
DATABASE_URL="file:./dev.db"
```

### 3. Inicializácia databázy
```bash
npx prisma migrate dev --name init
```

### 4. Spustenie servera
```bash
npm run dev
```

---

## 📡 API Endpoints

### POST /api/process
**Request:**
```json
{
  "message": "Hi, I want to extend my booking by 2 days",
  "customerId": "123",
  "bookingId": "B-456"
}
```

---

## 🏗 Project Structure / Štruktúra projektu

See [DECISIONS.md](./DECISIONS.md) for detailed architecture decisions.
Viac informácií o architektonických rozhodnutiach nájdete v [DECISIONS.md](./DECISIONS.md).
