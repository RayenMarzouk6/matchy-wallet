# Matchy+ Wallet
<img src="screenshots/logo.png" alt="Matchy+ Logo" style="width: 100px; height: auto;">
A full-stack wallet management application developed as part of the **Matchy+ PFE Technical Test — PFE-TECH-07**.

The application allows users to manage a virtual wallet, recharge their cash balance, convert cash into reward points, perform purchases using either currency, and track their transaction history.

---

## 1. Project Overview
<img src="screenshots/interface.png" alt="Matchy+ Logo">
Matchy+ Wallet provides a simple interface for managing two types of balances:

- **Cash Balance:** A wallet balance represented in millimes.
- **Points Balance:** A reward points balance that can be used to purchase services.

### Main Features

- View cash and points balances.
- Recharge the wallet using millimes.
- Convert cash into reward points.
- Purchase services using cash or points.
- Support three purchase actions:
  - `BOOST`
  - `UNLOCK`
  - `SUPER_CONNECT`
- View recent wallet transactions.
- Maintain a transaction ledger.
- Prevent duplicate purchase processing through idempotency keys.
- Validate requests and prevent insufficient-balance transactions.

---

## 2. Technology Stack

The project follows a frontend/backend architecture using REST APIs.

### Frontend

| Technology | Purpose |
|---|---|
| Next.js | React framework and application structure |
| React | Building reusable UI components |
| TypeScript | Static typing and improved maintainability |
| Tailwind CSS | Responsive styling and UI design |
| Fetch API | Communicating with the backend REST API |

**Why these technologies?**

- Next.js provides a structured React application with routing and modern development features.
- React makes it easier to separate the interface into reusable components.
- TypeScript helps catch type-related errors during development.
- Tailwind CSS allows fast, consistent, and responsive styling.

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API and HTTP request handling |
| TypeScript | Type safety and maintainable backend code |
| Prisma ORM | Database access and transaction management |
| SQLite | Lightweight relational database |

**Why these technologies?**

- Node.js and Express provide a lightweight environment for developing REST APIs.
- TypeScript improves code reliability and makes the application easier to maintain.
- Prisma simplifies database queries and supports database transactions.
- SQLite is suitable for a lightweight technical test and local development without requiring a separate database server.

### Development Tools

- **Visual Studio Code:** Main development environment.
- **Git:** Source code version control.
- **GitHub:** Private repository and code sharing.
- **Insomnia:** Manual REST API testing.
- **ChatGPT:** AI assistance during asset creation and development.

---

## 3. Project Architecture

The application is divided into two independent parts:

```text
matchy-wallet/
│
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   │
│   └── src/
│       ├── lib/
│       │   ├── prisma.ts
│       │   └── wallet.ts
│       │
│       ├── routes/
│       │   ├── wallet.routes.ts
│       │   └── actions.routes.ts
│       │
│       ├── app.ts
│       └── index.ts
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── lib/
│   │   └── api.ts
│   └── public/
│       └── images/
│
└── .gitignore
```

### Architecture Explanation

**Frontend:** Responsible for displaying wallet information, collecting user input, and sending HTTP requests to the backend.

**Backend:** Responsible for validating requests, applying wallet business rules, processing transactions, and returning API responses.

**Database:** Stores wallet information, transaction history, and idempotency records.

The frontend communicates with the backend through REST API endpoints.

---

## 4. Business Logic

### Wallet Initialization

A single wallet is initialized when the backend starts.

The wallet is created if it does not already exist, using an initialization function and Prisma.

### Cash Recharge

The user provides an amount in millimes.

- The amount must be a positive safe integer.
- The cash balance is increased.
- A recharge transaction is recorded in the ledger.

### Cash-to-Points Conversion

The conversion rule is:

**1,000 Millimes = 10 Points**

For example:

| Cash Amount | Points Received |
|---:|---:|
| 1,000 | 10 |
| 2,000 | 20 |
| 5,000 | 50 |
| 10,000 | 100 |

Conversion requirements:

- The amount must be positive.
- The amount must be a multiple of 1,000.
- The wallet must have sufficient cash.
- Both balance updates and ledger entries are processed in a database transaction.

### Purchase Actions

The application supports three purchase actions:

| Action | Cash Cost | Points Cost |
|---|---:|---:|
| BOOST | 2,000 | 20 |
| UNLOCK | 3,000 | 30 |
| SUPER_CONNECT | 1,000 | 10 |

The user can choose to pay using either cash or points.

`SUPER_CONNECT` also requires a target ID.

### Idempotency

The purchase endpoint requires an `Idempotency-Key` header.

The backend stores the key and a hash of the request.

This provides two important behaviors:

- Repeating the same request with the same key returns the previously stored response instead of processing the purchase again.
- Reusing the same key with a different request returns a conflict response (`409`).

This helps prevent duplicate processing when a client retries a purchase request with the same key.

### Transaction Safety

Database transactions are used for operations that update wallet balances and create ledger entries together.

This ensures that balance changes and their corresponding transaction records are committed together or rolled back together.

---

## 5. Database Design

The application uses SQLite with Prisma ORM.

Three main models are implemented:

### Wallet

Stores the current wallet balances.

- `id`
- `cashBalance`
- `pointsBalance`
- `createdAt`
- `updatedAt`

### Ledger

Stores wallet financial activities.

- `id`
- `type`
- `amount`
- `currency`
- `balanceAfter`
- `description`
- `createdAt`
- `walletId`

### IdempotencyRecord

Stores processed purchase requests.

- `id`
- `key`
- `requestHash`
- `responseBody`
- `statusCode`
- `createdAt`
- `walletId`

The ledger provides a history of wallet operations, while the wallet model stores the current balances.

---

## 6. API Endpoints

Base URL:

`http://localhost:4000`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/wallet` | Retrieve wallet balances |
| POST | `/wallet/recharge` | Recharge cash balance |
| POST | `/wallet/convert` | Convert cash into points |
| GET | `/wallet/ledger` | Retrieve transaction history |
| POST | `/actions/purchase` | Purchase a service |

### Example Requests

**Recharge**

`POST /wallet/recharge`

```json
{
  "amountMillimes": 5000
}
```

**Convert**

`POST /wallet/convert`

```json
{
  "amountMillimes": 2000
}
```

**Purchase**

`POST /actions/purchase`

Required header:

```text
Idempotency-Key: unique-request-key
```

Request body:

```json
{
  "actionCode": "BOOST",
  "payWith": "cash"
}
```

For `SUPER_CONNECT`, provide a `targetId`:

```json
{
  "actionCode": "SUPER_CONNECT",
  "payWith": "points",
  "targetId": "user-123"
}
```

---

## 7. Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js (v24 used during development)
- npm
- Git

### Step 1 — Clone the Repository

```bash
git clone https://github.com/RayenMarzouk6/matchy-wallet.git
cd matchy-wallet
```

### Step 2 — Configure the Backend

Open a terminal:

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:

```env
PORT=4000
DATABASE_URL="file:./dev.db"
```

Generate the Prisma client and apply the database migrations:

```bash
npx prisma generate
npx prisma migrate deploy
```

Start the backend:

```bash
npm run dev
```

The backend should be available at:

`http://localhost:4000`

### Step 3 — Configure the Frontend

Open a second terminal from the project root:

```bash
cd frontend
npm install
```

Create a `.env.local` file in the `frontend/` directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

Start the frontend:

```bash
npm run dev
```

The application should be available at:

`http://localhost:3000`

**Important:** Start the backend before using the frontend.

---

## 8. Testing

The REST API was manually tested using Insomnia.

The main scenarios covered during development include:

- Retrieving wallet balances.
- Recharging with valid and invalid amounts.
- Converting cash into points.
- Rejecting conversions with insufficient balance.
- Checking the transaction ledger.
- Testing purchase actions and payment methods.
- Checking idempotency behavior for repeated requests.

Automated test coverage was not implemented within the available development time.

<img src="screenshots/insomnia.png" alt="Matchy+ Logo">

---

## 9. UI Design and AI Usage Disclosure

AI tools were permitted during this technical test and were used as development assistance.

### AI Tools Used

I used two separate ChatGPT Free accounts:

**Account 1 — Visual Assets**

Used to help generate visual assets and logo-related elements for the wallet interface.

**Account 2 — Development Assistance**

Used as a coding assistant for:

- Understanding technical concepts.
- Exploring implementation approaches.
- Debugging and troubleshooting.
- Reviewing code structure.
- Improving code readability.

The generated suggestions and assets were reviewed and integrated into the project.

### Design Inspiration

The visual direction and assets were inspired by a Figma Community resource:

**Figma Community Reference:** https://www.figma.com/files/team/1357067038390871659/resources/community/file/1137269902610269548?fuid=1357067036410706439&q_id=d7e89c05-3a92-480d-9b4e-e9e1687fafc0

The final interface was integrated and adapted to the Matchy+ Wallet application.

### Development Environment

Visual Studio Code was used as the main development environment.

**Note:** AI tools were used for assistance, not as a replacement for understanding the implementation. I remain responsible for the code and can explain the architecture, business logic, and implementation decisions.

---

## 10. Development Time and Future Improvements

### Development Time

| Date | Time | Activity |
|---|---|---|
| December 21, 2026 | 10:30 – 15:30 | Development and implementation |

**Total development time: 2 hours.**

### What I Would Improve With More Time

Although the main wallet functionalities are implemented, several improvements could make the application more robust and production-ready.

**Backend**

- Add automated unit and integration tests using Vitest and Supertest.
- Improve centralized error handling and request validation.
- Add authentication and authorization.
- Add stronger handling of purchase retries and idempotency.
- Introduce PostgreSQL for a production database.
- Add API documentation using Swagger / OpenAPI.

**Frontend**

- Improve loading, error, and success states.
- Add form validation and clearer feedback.
- Add pagination and filtering to transaction history.
- Improve accessibility and responsive behavior.
- Add automated frontend tests.

**DevOps and Deployment**

- Dockerize the frontend and backend.
- Create a Docker Compose configuration.
- Implement CI/CD using GitHub Actions.
- Add application logging and monitoring.
- Deploy the application to a cloud platform.



**Developed by Rayen Marzouk**  
Cloud Computing & DevOps Student | Software Developer  
LinkedIn: https://www.linkedin.com/in/rayen-marzouk-109a3226a/
Youtube: https://www.youtube.com/@MarzoukRayen

<img src="screenshots/assets.png" alt="Matchy+ Logo">

Thank you for reviewing Matchy+ Wallet.
