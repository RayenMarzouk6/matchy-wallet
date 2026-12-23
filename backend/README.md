# Matchy+ Wallet – Backend

## 1. Project Overview

This project is a wallet management system developed as part of the **Matchy+ Full-Stack Developer Technical Test**.

It provides REST API endpoints to manage wallet balances, convert cash into points, view transaction history, and purchase actions.

## 2. Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API framework |
| TypeScript | Type-safe development |
| Prisma ORM | Database access and management |
| SQLite | Relational database |
| Vitest / Supertest | Testing tools |

## 3. Backend Architecture

The backend follows a modular structure, separating routes, database access, and business logic.

```text
backend/
├── docs/
│   └── uml/
│       ├── UseCaseDiagram.png
│       └── UMLClassDiagram.png
├── prisma/
│   └── schema.prisma
├── src/
│   ├── lib/
│   │   ├── prisma.ts
│   │   └── wallet.ts
│   ├── routes/
│   │   ├── wallet.routes.ts
│   │   └── actions.routes.ts
│   ├── app.ts
│   └── index.ts
├── .env
├── package.json
└── README.md
```

### Request Flow

```text
Frontend (Next.js)
       |
       | HTTP Request
       v
Express.js API
       |
       v
Routes & Business Logic
       |
       v
Prisma ORM
       |
       v
SQLite Database
```

## 4. UML Diagrams

### Use Case Diagram

![UML Use Case Diagram](../screenshots/UseCaseDiagram.png)

### Database Class Diagram

![UML Class Diagram](../screenshots/UMLClassDiagram.png)

## 5. Database Design

The database contains three main models:

| Model | Responsibility |
|---|---|
| Wallet | Stores cash and points balances |
| Ledger | Records wallet transactions |
| IdempotencyRecord | Stores purchase request results to handle retries |

**Relationships:**
- One Wallet has multiple Ledger records.
- One Wallet has multiple IdempotencyRecord records.

## 6. Main API Endpoints

### Wallet Routes – `/wallet`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/wallet` | Retrieve wallet information |
| POST | `/wallet/recharge` | Add cash to the wallet |
| POST | `/wallet/convert` | Convert cash into points |
| GET | `/wallet/ledger` | Retrieve transaction history |

### Action Routes – `/actions`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/actions/purchase` | Purchase an action using cash or points |

## 7. Important Implementation Details

- **Prisma Transactions:** Keep balance updates and ledger records consistent.
- **Balance Validation:** Prevent transactions when the wallet has insufficient funds.
- **Idempotency:** Reusing the same idempotency key prevents a purchase request from being processed twice.
- **Input Validation:** Validate request data before processing operations.

## 8. Dependencies

### Production Dependencies

| Package | Purpose |
|---|---|
| `express` | API development |
| `cors` | Cross-origin requests |
| `dotenv` | Environment variables |
| `@prisma/client` | Database operations |
| `zod` | Schema validation library |

### Development Dependencies

| Package | Purpose |
|---|---|
| `typescript` | TypeScript compiler |
| `tsx` | Run TypeScript during development |
| `prisma` | Prisma CLI |
| `@types/node` | Node.js type definitions |
| `@types/express` | Express type definitions |
| `@types/cors` | CORS type definitions |
| `vitest` | Testing framework |
| `supertest` | HTTP testing library |
| `@types/supertest` | Supertest type definitions |

**Versioning:** Dependencies use semantic versioning. The `^` symbol in `package.json` allows compatible updates within the same major version. `package-lock.json` records the resolved versions.

## 9. Installation and Execution

### Requirements

- Node.js
- npm

### Install dependencies

```bash
npm install
```

### Configure environment variables

Create a `.env` file:

```env
PORT=4000
DATABASE_URL="file:./dev.db"
```

### Generate Prisma Client

```bash
npx prisma generate
```

### Apply database migrations

```bash
npx prisma migrate dev
```

### Start the development server

```bash
npm run dev
```

The backend API will be available at:

```text
http://localhost:4000
```

## 10. Project Information

**Project:** Matchy+ Wallet  
**Assessment:** PFE-TECH-07 – Full-Stack Developer  
**Backend:** Node.js, Express.js, TypeScript  
**Database:** SQLite with Prisma ORM
