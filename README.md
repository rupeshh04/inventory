# Inventory Management System with GST Billing

A full-stack Inventory Management System built with **Next.js 15**, **TypeScript**, **Tailwind CSS**, **MongoDB (Mongoose)**, and **JWT authentication**. Supports GST billing with CGST/SGST split, print/PDF invoice export, purchase tracking, dark mode, and role-based access.

---

## Features

- **Authentication** — JWT in httpOnly cookies; first registered user becomes admin
- **Dashboard** — Live stats (sales, purchases, inventory value), monthly sales chart, low-stock alerts
- **Products** — CRUD with search, category/supplier filters, low-stock threshold
- **Categories & Suppliers** — Full CRUD management
- **Purchases** — Record stock-IN from suppliers; auto-increments product quantity
- **GST Invoicing** — Create invoices with auto CGST/SGST split; stock is decremented on invoice creation
- **Print & PDF** — Print invoices via browser, or download as PDF (jsPDF)
- **Dark Mode** — Toggle in header; persisted to localStorage
- **Role-Based Access** — Admin-only delete operations enforced at API layer

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 3 |
| Database | MongoDB + Mongoose 8 |
| Auth | JWT (`jsonwebtoken`) in httpOnly cookies |
| Charts | Recharts |
| PDF | jsPDF + jspdf-autotable |
| Icons | lucide-react |
| Toasts | react-hot-toast |

---

## Getting Started

### 1. Prerequisites

- Node.js 18+
- MongoDB Atlas account (free tier works)

### 2. Clone & Install

```bash
git clone <repo-url>
cd Inventory
npm install
```

### 3. Environment Variables

Copy `.env.local.example` to `.env.local` and fill in the values:

```bash
cp .env.local.example .env.local
```

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Long random string for JWT signing |
| `NEXT_PUBLIC_COMPANY_NAME` | Your company name (shown on invoices) |
| `NEXT_PUBLIC_COMPANY_ADDRESS` | Company address |
| `NEXT_PUBLIC_COMPANY_GSTIN` | Company GSTIN |
| `NEXT_PUBLIC_COMPANY_PHONE` | Company phone |
| `NEXT_PUBLIC_COMPANY_EMAIL` | Company email |

Generate a secure JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You will be redirected to `/login`.

### 5. First User

Register at `/register` — the **first registered account automatically becomes admin**. Subsequent accounts are `staff` role.

---

## Project Structure

```
app/
  (auth)/           # Login & Register pages
  (dashboard)/      # Protected dashboard pages
    dashboard/      # Overview with charts
    products/       # Product management
    categories/     # Category management
    suppliers/      # Supplier management
    purchase/       # Purchase list + new purchase
    billing/        # Invoice list + invoice detail/print
  api/              # API routes (REST-style)
components/
  ui/               # Reusable UI primitives
  layout/           # Sidebar & Header
  dashboard/        # Stats cards, chart, alerts
  products/         # ProductForm
  categories/       # CategoryForm
  suppliers/        # SupplierForm
  purchase/         # PurchaseForm
  billing/          # InvoiceForm, InvoicePrint
lib/                # db, auth, gst, utils, invoiceNumber helpers
models/             # Mongoose schemas
types/              # TypeScript interfaces
middleware.ts       # JWT route protection
```

---

## Scripts

```bash
npm run dev      # Start dev server (http://localhost:3000)
npm run build    # Production build
npm run start    # Start production server
npm run lint     # ESLint check
```

---

## GST Calculation

Invoices automatically split GST into **CGST + SGST** (50/50). Supported rates: 0%, 5%, 12%, 18%, 28%. The invoice detail page shows full tax breakdowns and includes an "Amount in Words" line (Indian numbering format).

---

## Deployment

Deploy to [Vercel](https://vercel.com):

```bash
npm i -g vercel
vercel
```

Set all environment variables in the Vercel dashboard under **Settings → Environment Variables**.
