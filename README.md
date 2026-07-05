# PromptHub AI - AI Prompt Marketplace

PromptHub AI is a full-stack, database-driven web application where users can discover, create, organize, bookmark, and manage AI prompts. It is designed to demonstrate rigorous database normalization (Third Normal Form - 3NF), complex SQL querying, secure authentication, and a clean, layered software architecture.

---

## 🛠️ Tech Stack

- **Frontend**: React (Vite), Tailwind CSS, React Router v6, Axios, Lucide Icons
- **Backend**: Node.js, Express.js
- **Database & ORM**: PostgreSQL, Prisma ORM
- **Security & Validation**: JWT (JSON Web Tokens), `bcrypt` password salting, `express-validator`

---

## 📂 Project Folder Structure

The project follows a standard workspace structure separating client and server code:

```text
PromptHub/
├── client/                 # React Frontend App
│   ├── src/
│   │   ├── assets/         # Static visual resources
│   │   ├── components/     # Reusable UI modules (cards, layout blocks)
│   │   ├── context/        # React auth and global states
│   │   ├── hooks/          # Custom utility hooks
│   │   ├── layouts/        # Page shell designs (Sidebar, Navbar)
│   │   ├── pages/          # Full page views (Home, Profile, Dashboard)
│   │   ├── services/       # Axios API client handlers
│   │   ├── App.jsx         # App entry and system check panel
│   │   └── main.jsx
│   ├── tailwind.config.js  # Color schemes & Dark mode parameters
│   └── vite.config.js      # Proxy settings for backend routing
│
├── server/                 # Express Backend API
│   ├── config/             # DB singletons and connection setups
│   ├── controllers/        # Request/Response route parameters extraction
│   ├── database/           # DDL setup scripts, SQL dumps, and queries
│   ├── middlewares/        # Authentication, Error handling, and validator filters
│   ├── prisma/             # Prisma schema migrations and DB seed scripts
│   ├── routes/             # REST resource definitions
│   ├── services/           # DB operations and core business logic
│   ├── tests/              # Automated endpoint integration validation suites
│   ├── index.js            # Server entrypoint
│   └── package.json
│
├── LICENSE                 # MIT License file
├── README.md               # Documentation guide
└── package.json            # Root workspace orchestrator settings
```

---

## 🗄️ Database Design (Third Normal Form - 3NF)

The database schema is fully normalized to **Third Normal Form (3NF)** to minimize redundancy and prevent anomalies:
1. **1NF**: Atomic column attributes.
2. **2NF**: No partial dependencies (all non-key columns depend on the entire primary key).
3. **3NF**: No transitive dependencies (non-key columns depend solely on the primary key, and not on other non-key columns).

### Entity Relationship (ER) Diagram

```mermaid
erDiagram
    users {
        int id PK "SERIAL"
        varchar name "VARCHAR(100)"
        varchar email "VARCHAR(255) UNIQUE"
        varchar password "VARCHAR(255)"
        text bio "TEXT"
        timestamp created_at "TIMESTAMP"
    }
    categories {
        int id PK "SERIAL"
        varchar name "VARCHAR(100) UNIQUE"
        text description "TEXT"
    }
    prompts {
        int id PK "SERIAL"
        varchar title "VARCHAR(255)"
        text description "TEXT"
        text content "TEXT"
        int category_id FK "INT"
        int user_id FK "INT"
        timestamp created_at "TIMESTAMP"
        timestamp updated_at "TIMESTAMP"
    }
    likes {
        int id PK "SERIAL"
        int user_id FK "INT"
        int prompt_id FK "INT"
    }
    bookmarks {
        int id PK "SERIAL"
        int user_id FK "INT"
        int prompt_id FK "INT"
    }
    tags {
        int id PK "SERIAL"
        varchar name "VARCHAR(50) UNIQUE"
    }
    prompt_tags {
        int id PK "SERIAL"
        int prompt_id FK "INT"
        int tag_id FK "INT"
    }
    comments {
        int id PK "SERIAL"
        text comment "TEXT"
        int user_id FK "INT"
        int prompt_id FK "INT"
        timestamp created_at "TIMESTAMP"
    }

    users ||--o{ prompts : "creates"
    users ||--o{ likes : "likes"
    users ||--o{ bookmarks : "bookmarks"
    users ||--o{ comments : "writes"
    categories ||--o{ prompts : "categorizes"
    prompts ||--o{ likes : "liked by"
    prompts ||--o{ bookmarks : "saved by"
    prompts ||--o{ prompt_tags : "has tags"
    prompts ||--o{ comments : "comments list"
    tags ||--o{ prompt_tags : "labels"
```

### Relational Schema Mappings & Constraints
- **Uniqueness**: `users(email)`, `categories(name)`, `tags(name)` are marked `UNIQUE` to prevent duplicated namespace parameters.
- **Composite Unique Keys**: Enforced on `likes(user_id, prompt_id)`, `bookmarks(user_id, prompt_id)`, and `prompt_tags(prompt_id, tag_id)` to prevent redundant relationships.
- **Referential Integrity**:
  - `ON DELETE CASCADE` is applied to comments, likes, bookmarks, and tag connections so when a prompt or user is deleted, their associations drop.
  - `ON DELETE RESTRICT` is applied to categories so you cannot delete a category if active prompts are grouped under it.

---

## ⚡ API Endpoints Map

| Path Namespace | Method | Path Route | Description | Protected |
|---|---|---|---|---|
| `/api/auth` | `POST` | `/register` | Account registration | No |
| | `POST` | `/login` | Access token generation | No |
| | `GET` | `/profile` | Retrieve active profile stats | **Yes** |
| `/api/categories` | `GET` | `/` | Fetch all categories | No |
| | `GET` | `/:id` | Fetch category by ID | No |
| | `POST` | `/` | Create category | **Yes** |
| | `PUT` | `/:id` | Update category details | **Yes** |
| | `DELETE` | `/:id` | Delete category (restricted if prompts exist) | **Yes** |
| `/api/tags` | `GET` | `/` | List all tags | No |
| | `GET` | `/:id` | Lookup tag details | No |
| | `POST` | `/` | Create tag | **Yes** |
| | `PUT` | `/:id` | Update tag name | **Yes** |
| | `DELETE` | `/:id` | Delete tag (cascades) | **Yes** |
| `/api/prompts` | `GET` | `/` | Get prompts (supports search, tags, page parameters) | No |
| | `GET` | `/:id` | Fetch details & comments | No |
| | `POST` | `/` | Create prompt + tag mapping | **Yes** |
| | `PUT` | `/:id` | Update prompt (Owner validation) | **Yes** |
| | `DELETE` | `/:id` | Remove prompt (Owner validation) | **Yes** |
| | `POST` | `/:id/like` | Toggle like prompt | **Yes** |
| | `POST` | `/:id/bookmark` | Toggle save/bookmark prompt | **Yes** |
| | `POST` | `/:promptId/comments` | Post comment on prompt | **Yes** |
| | `GET` | `/:promptId/comments` | Fetch comments for prompt | No |
| `/api/comments` | `DELETE` | `/:id` | Delete comment (Commenter validation) | **Yes** |

---

## 📝 Advanced SQL Queries (DBMS Portfolio Deliverables)

All DDL queries, seed inserts, and queries are documented inside `/server/database/`. They execute the following logical flows:

1. **Trending Prompts (Likes count)**: Joins prompts, users, and likes to fetch popular templates ranked by likes.
2. **Category Market Metrics**: Returns categories alongside total prompt count, total likes, and rounding averages.
3. **User Engagement Statistics**: Summarizes creation, likes, and bookmarks count per user.
4. **Tag Co-occurrence Suggestion**: Identifies and ranks tags that co-occur together with a target tag (e.g. `React`).
5. **Multi-Tag Relevance Rank Search**: Computes tag intersection scores to order prompt search results by tag overlap.

---

## ⚙️ Installation & Running Guide

### Prerequisites
- Install **Node.js** (v18+)
- Install and start **PostgreSQL** locally (or on a cloud instance)

### 1. Repository Setup & Packages Installation
In the project root directory, install all client and server dependencies concurrently:
```bash
npm run install:all
```

### 2. Environment Variables Configuration
Configure connection keys in `server/.env` (use `server/.env.example` as a template):
```env
PORT=5001
DATABASE_URL="postgresql://<username>:<password>@localhost:5432/prompthub_db?schema=public"
JWT_SECRET="supersecretjwtkeyforprompthubai"
NODE_ENV="development"
```

### 3. Database Migration & Programmatic Seeding
Initialize the PostgreSQL tables and seed the database (inserts **128 mock rows** across all tables):
```bash
# Run migrations
npm run prisma:migrate

# Seed data
npx prisma db seed --schema=server/prisma/schema.prisma
```

### 4. Running the Development Servers
Start both the React development server (port 3000) and the Express API server (port 5001) concurrently with one command:
```bash
npm run dev
```

### 5. Running Automated Audit Tests
Ensure all integrations are active:
```bash
# Run complete DB schema validation tests
node server/tests/db_audit.js

# Run full REST API endpoint integration tests
node server/tests/test_auth_endpoints.js
node server/tests/test_category_endpoints.js
node server/tests/test_prompt_endpoints.js
node server/tests/test_social_endpoints.js
```
