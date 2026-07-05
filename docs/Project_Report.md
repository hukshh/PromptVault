# DBMS COURSE PROJECT REPORT

---

## 1. COVER PAGE

### **PROMPTHUB AI**
#### **A Production-Quality Full-Stack AI Prompt Marketplace**

* **Course**: Database Management Systems (DBMS)
* **Semester**: Summer 2026
* **Submitted By**: PromptHub Developer
* **Project Repository**: [hukshh/PromptVault](https://github.com/hukshh/PromptVault)
* **Technology Stack**: React, Tailwind CSS, Express.js, PostgreSQL, Prisma ORM
* **Normalization Level**: Third Normal Form (3NF)

---

## 2. CERTIFICATE OF ORIGINALITY

This is to certify that the project report entitled **"PromptHub AI - AI Prompt Marketplace"** submitted to the Department of Computer Science & Engineering in partial fulfillment of the requirements for the degree of Bachelor of Technology in Computer Science is a record of original work carried out under course guidelines.

The database implementation, normalization mappings, SQL queries, and full-stack integration presented in this report have been executed and tested.

---

## 3. ACKNOWLEDGEMENT

I express my gratitude to the Course Instructor and Project Evaluators for their guidance and technical constraints, which pushed this project to follow robust database design principles.

I also extend my thanks to the open-source community for providing high-quality tools like React, Tailwind CSS, PostgreSQL, and Prisma ORM, which made the full-stack construction of this portfolio project possible.

---

## 4. TABLE OF CONTENTS
1. Cover Page
2. Certificate of Originality
3. Acknowledgement
4. Table of Contents
5. Project Overview
6. Problem Statement
7. Objectives
8. Technology Stack
9. Database Design & 3NF Normalization
10. Entity Relationship (ER) Diagram
11. Relational Schema Design
12. CRUD Operations Mapping
13. Advanced SQL Queries & Performance
14. Screenshots Checklist
15. Challenges Faced & Mitigations
16. Learning Outcomes
17. Future Scope
18. Conclusion

---

## 5. PROJECT OVERVIEW

**PromptHub AI** is an AI Prompt Marketplace designed for users to discover, publish, search, bookmark, and review prompt templates for Large Language Models (LLMs) like ChatGPT, Claude, and Midjourney. The application solves the problem of organizing prompts by categorizing them, tagging them, and allowing community discussion and bookmark saving. 

---

## 6. PROBLEM STATEMENT

Generative AI prompts are highly sensitive to parameter tweaks, phrasing, and templates structure. Developers and creators lack a centralized, structured database hub where prompts can be:
- Shared alongside their metadata (categories, tags, target model).
- Searched dynamically using keywords or domain tags.
- Bookmarked securely inside creator dashboards.
- Peer-reviewed through interactive comments threads.

PromptHub AI implements a normalized relational database design to solve these organization and performance bottlenecks.

---

## 7. OBJECTIVES
- **RIGOROUS NORMALIZATION**: Design the database schema up to Third Normal Form (3NF) to eliminate anomalies.
- **RESTFUL INTEGRATION**: Build a layered REST API server separating route validation, controllers, services, and Prisma query layers.
- **PORTFOLIO-GRADE UI**: Build a responsive frontend dashboard incorporating visual loading states, empty search panels, and alerts.
- **ADVANCED DBMS INSIGHTS**: Implement complex SQL queries to calculate metrics like trending metrics, category breakdowns, and tag co-occurrence recommendation systems.

---

## 8. TECHNOLOGY STACK
- **Database**: PostgreSQL (v15+)
- **ORM & Migrations**: Prisma ORM
- **Backend API**: Node.js & Express.js
- **Frontend SPA**: React (Vite)
- **Styling Layouts**: Tailwind CSS
- **Network Client**: Axios
- **State & Guards**: React Router v6 & Context API

---

## 9. DATABASE DESIGN & 3NF NORMALIZATION

The schema is normalized to **Third Normal Form (3NF)**:
1. **First Normal Form (1NF)**: All column values are atomic (e.g. tag connections are factored out into a separate `prompt_tags` table instead of using comma-separated strings inside `prompts`).
2. **Second Normal Form (2NF)**: Every table has a Primary Key, and all non-key columns depend entirely on the primary key (no partial dependencies).
3. **Third Normal Form (3NF)**: No transitive dependencies. Columns like category name or tag name are moved to dedicated tables (`categories`, `tags`) rather than stored inside `prompts`, preventing redundancy anomalies.

---

## 10. ENTITY RELATIONSHIP (ER) DIAGRAM

```mermaid
erDiagram
    users {
        int id PK
        varchar name
        varchar email UNIQUE
        varchar password
        text bio
        timestamp created_at
    }
    categories {
        int id PK
        varchar name UNIQUE
        text description
    }
    prompts {
        int id PK
        varchar title
        text description
        text content
        int category_id FK
        int user_id FK
        timestamp created_at
        timestamp updated_at
    }
    likes {
        int id PK
        int user_id FK
        int prompt_id FK
    }
    bookmarks {
        int id PK
        int user_id FK
        int prompt_id FK
    }
    tags {
        int id PK
        varchar name UNIQUE
    }
    prompt_tags {
        int id PK
        int prompt_id FK
        int tag_id FK
    }
    comments {
        int id PK
        text comment
        int user_id FK
        int prompt_id FK
        timestamp created_at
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

---

## 11. RELATIONAL SCHEMA DESIGN

### **Table Definitions & Constraints**

1. **`users`**:
   - `id` (PK, SERIAL, NOT NULL)
   - `name` (VARCHAR(100), NOT NULL)
   - `email` (VARCHAR(255), UNIQUE, NOT NULL)
   - `password` (VARCHAR(255), NOT NULL)
   - `bio` (TEXT, NULL)
   - `created_at` (TIMESTAMP, DEFAULT NOW())

2. **`categories`**:
   - `id` (PK, SERIAL, NOT NULL)
   - `name` (VARCHAR(100), UNIQUE, NOT NULL)
   - `description` (TEXT, NOT NULL)

3. **`prompts`**:
   - `id` (PK, SERIAL, NOT NULL)
   - `title` (VARCHAR(255), NOT NULL)
   - `description` (TEXT, NOT NULL)
   - `content` (TEXT, NOT NULL)
   - `category_id` (FK to `categories(id)`, ON DELETE RESTRICT)
   - `user_id` (FK to `users(id)`, ON DELETE CASCADE)
   - `created_at`, `updated_at` (TIMESTAMP)

4. **`likes`** & **`bookmarks`**:
   - Enforce composite unique key constraints `(user_id, prompt_id)` to prevent double submissions.

5. **`comments`**:
   - Enforce `ON DELETE CASCADE` so comments drop when prompt or author account is deleted.

---

## 12. CRUD OPERATIONS MAPPING

The Express backend implements robust RESTful CRUD mappings:
- **CREATE**:
  - `POST /api/auth/register` (Creates user account)
  - `POST /api/prompts` (Creates prompt and inserts tag associations inside database transaction)
  - `POST /api/prompts/:id/comments` (Creates comment)
- **READ**:
  - `GET /api/prompts` (Query marketplace prompts matching pagination and filter logic)
  - `GET /api/prompts/:id` (Lookup details)
  - `GET /api/auth/profile` (Load session statistics dashboard)
- **UPDATE**:
  - `PUT /api/prompts/:id` (Updates prompt details - Creator ownership check enforced)
  - `PUT /api/auth/profile` (Updates name/bio settings)
- **DELETE**:
  - `DELETE /api/prompts/:id` (Removes prompt - cascades likes, comments, tag references)
  - `DELETE /api/comments/:id` (Commenter validation checked)

---

## 13. ADVANCED SQL QUERIES & PERFORMANCE

Five evaluation-level SQL queries are configured under `server/database/queries.sql` to execute advanced analytics calculations:

### Query 1: Trending Prompts (Likes Join & Aggregation)
* **Goal**: Ranks prompts by popular engagement likes, returning creator names and category details.
* **SQL Query**:
```sql
SELECT p.id AS prompt_id, p.title, c.name AS category_name, u.name AS author_name, COUNT(l.id) AS likes_count
FROM prompts p
JOIN users u ON p.user_id = u.id
JOIN categories c ON p.category_id = c.id
LEFT JOIN likes l ON p.id = l.prompt_id
GROUP BY p.id, p.title, c.name, u.name
ORDER BY likes_count DESC, p.title ASC
LIMIT 5;
```

### Query 2: Category Metrics (Aggregate Functions & Grouping)
* **Goal**: Returns prompts counts, total likes, and rounded likes averages per category.
* **SQL Query**:
```sql
SELECT c.name AS category_name, COUNT(p.id) AS total_prompts, COALESCE(SUM(l_count.likes_total), 0) AS total_likes,
  ROUND(COALESCE(AVG(l_count.likes_total), 0), 2) AS avg_likes_per_prompt
FROM categories c
LEFT JOIN prompts p ON c.id = p.category_id
LEFT JOIN (
  SELECT prompt_id, COUNT(id) AS likes_total FROM likes GROUP BY prompt_id
) l_count ON p.id = l_count.prompt_id
GROUP BY c.id, c.name
ORDER BY total_prompts DESC;
```

### Query 3: User Engagement (Multiple Subqueries & Counts)
* **Goal**: Evaluates user portfolio creations, likes, and saved bookmarks numbers.
* **SQL Query**:
```sql
SELECT u.name AS user_name,
  (SELECT COUNT(*) FROM prompts WHERE user_id = u.id) AS prompts_created,
  (SELECT COUNT(*) FROM likes WHERE user_id = u.id) AS prompts_liked,
  (SELECT COUNT(*) FROM bookmarks WHERE user_id = u.id) AS prompts_bookmarked
FROM users u
ORDER BY prompts_created DESC;
```

### Query 4: Tag Co-occurrence (Self-Join Recommendation System)
* **Goal**: Finds tags that co-occur together with a target tag (e.g. tag ID 1 'React') and orders by frequency.
* **SQL Query**:
```sql
SELECT t_related.name AS related_tag, COUNT(*) AS co_occurrence_count
FROM prompt_tags pt1
JOIN prompt_tags pt2 ON pt1.prompt_id = pt2.prompt_id AND pt1.tag_id <> pt2.tag_id
JOIN tags t_related ON pt2.tag_id = t_related.id
WHERE pt1.tag_id = 1
GROUP BY t_related.id, t_related.name
ORDER BY co_occurrence_count DESC, related_tag ASC;
```

### Query 5: Tag Intersection Rank (Multi-tag Search Filter)
* **Goal**: Computes tag intersection scores to order prompts matching multiple tag parameters (e.g. tags list [1, 2]).
* **SQL Query**:
```sql
SELECT p.title, c.name AS category_name, COUNT(pt.tag_id) AS matching_tags_count
FROM prompts p
JOIN categories c ON p.category_id = c.id
JOIN prompt_tags pt ON p.id = pt.prompt_id
WHERE pt.tag_id IN (1, 2)
GROUP BY p.id, p.title, c.name
HAVING COUNT(pt.tag_id) >= 1
ORDER BY matching_tags_count DESC, p.title ASC;
```

---

## 14. SCREENSHOTS CHECKLIST
To finalize the report visual aids, capture the following pages inside the client browser and database terminal:
- [ ] **Landing Page**: Main hero banner view.
- [ ] **Marketplace Directory**: Search inputs showing category tags filtering in grid layout.
- [ ] **Login Screen**: Client-side validation warnings test layout.
- [ ] **Register Screen**: Creation inputs panels view.
- [ ] **Creator Dashboard**: Metric statistics cards showing created prompts and bookmarked tabs.
- [ ] **Settings Screen**: Updated biographical text fields view.
- [ ] **Prompt Details**:Monospace prompt template view with copy alert and comments list.
- [ ] **SQL Query Outputs**: Raw terminal query outputs running the 5 DBMS queries.

---

## 15. CHALLENGES FACED & MITIGATIONS

1. **Transaction Mapping Integrity during Prompt Actions**: Adding prompts requires inserting tag connections inside a secondary table. If tag mappings fail, the prompt should rollback.
   - *Mitigation*: Used Prisma Client transaction logic (`prisma.$transaction`) to write prompts and tags mapping in a single atomic database event.
2. **Referential Integrity Constraints vs Cascades**: Deleting categories with active prompts could break relational layouts.
   - *Mitigation*: Added Prisma validation checks and Express schema checks returning a `400 Bad Request` block instead of raw backend crashes when active prompts depend on target category IDs.

---

## 16. LEARNING OUTCOMES
- **Structured Database Normalization (3NF)**: Understood how structuring relational schemas decreases data redundancy and prevents delete/update anomalies.
- **Full-Stack REST Pipelines**: Implemented token-based session parameters and layered validation check interceptors.
- **Relational Performance Optimization**: Utilized indexes, composite unique keys, and aggregated queries.

---

## 17. FUTURE SCOPE
- **Dynamic Prompt Execution**: Connect templates directly with third-party LLM providers (e.g. OpenAI APIs) to run test generation directly on-screen.
- **Creator Tier Subscriptions**: Integrate Stripe payments billing to build premium, private prompt vaults.

---

## 18. CONCLUSION

PromptHub AI successfully integrates DBMS normalized models with modern React layouts. The project serves as an ideal portfolio showcase of clean layered architecture, secure auth, and optimized database management.
