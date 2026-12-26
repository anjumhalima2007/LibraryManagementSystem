# THE LIBRARY — Library Management System

Full-stack **Library Management System** built with:
- **Backend:** Spring Boot 3.4 (Java 21), Spring Data JPA, Spring Validation
- **Frontend:** React 19, Vite, Lucide Icons
- **Database:** MySQL 8.0

## Project Structure

```text
library-management-system/
├── backend/       # Spring Boot REST API (port 8080)
├── frontend/      # React + Vite web application (port 5173)
└── database/      # MySQL schema.sql & optional seed.sql
```

## Features

1. **Dashboard**
   - Total number of books (copies and unique titles)
   - Total registered students
   - Currently borrowed books
   - Overdue books
   - Recently borrowed books table + collected fines summary
2. **Book Management**
   - Add, view, update, and delete books
   - Search books by title, author, ISBN, or category
   - Filter by category and availability
   - Check real-time book availability and view active borrowers
3. **Student Management**
   - Register, view details, update, and delete student records
   - Search students by name, 11-digit registration number (e.g. `23110010001`), numeric ID, or `@snuchennai.edu.in` email
   - View active borrowed books, borrowing history, and total fines
4. **Book Issue Management**
   - Issue books to registered students with live availability check
   - Store issue date and set expected return (due) date with quick presets
   - Filter issued books (Active, Overdue, Returned, All)
   - Prevents issuing unavailable books (enforced in both UI and backend with pessimistic locking)
5. **Book Return Management**
   - Return borrowed books and restore book availability atomically
   - Store actual return date (validated against issue date)
   - Automatically calculate late return fines (configurable per-day rate)
   - Dedicated **Pending Returns** view (overdue highlighted first) and **Returned History**

## Prerequisites

- **Java 21 (JDK 21)**
- **Node.js 18+** & **npm**
- **MySQL Server 8.0**

## Setup & Run Instructions

### 1. Prepare MySQL Database

The backend automatically creates the `library_db` database, tables (via Hibernate), and sample records on first startup when `library.seed.enabled=true`.

If you prefer to create the schema and load sample data manually in MySQL:

```powershell
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

### 2. Configure & Run Backend (Spring Boot)

Open a terminal inside `backend/`:

```powershell
cd backend
```

Set your MySQL password (default is `root` if unset):

```powershell
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
```

Optional settings:
- `$env:DB_URL` — JDBC URL (default: `jdbc:mysql://localhost:3306/library_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC`)
- `$env:FINE_PER_DAY` — Late fine per day (default: `5.00`)
- `$env:CURRENCY_SYMBOL` — Currency symbol (default: `₹`)
- `$env:SEED_ENABLED` — Auto-seed sample data when empty (default: `true`)

Run the server:

```powershell
.\mvnw.cmd spring-boot:run
```

Or if Maven is installed globally:

```powershell
mvn spring-boot:run
```

Backend runs at: `http://localhost:8080`

### 3. Run Backend Integration Tests (uses in-memory H2)

```powershell
cd backend
.\mvnw.cmd test
```

### 4. Run Frontend (React + Vite)

Open a second terminal inside `frontend/`:

```powershell
cd frontend
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173` (proxies `/api` requests automatically to `http://localhost:8080`).

## REST API Overview

| Area | Method & Endpoint | Purpose |
| --- | --- | --- |
| Dashboard | `GET /api/dashboard` | Summary metrics & recently borrowed books |
| Books | `GET /api/books?q=&category=&availableOnly=` | List/search books |
| Books | `GET /api/books/{id}/availability` | Check availability & active borrowers |
| Books | `POST /api/books` | Add a new book |
| Books | `PUT /api/books/{id}` | Update book details |
| Books | `DELETE /api/books/{id}` | Delete a book (blocked if borrowed/referenced) |
| Students | `GET /api/students?q=` | List/search students by name or ID |
| Students | `GET /api/students/{id}` | Student details + borrowing history |
| Students | `POST /api/students` | Register a student |
| Students | `PUT /api/students/{id}` | Update student info |
| Students | `DELETE /api/students/{id}` | Delete student (blocked if borrowed/referenced) |
| Issues | `GET /api/issues?status=ALL\|ISSUED\|OVERDUE\|RETURNED&q=` | List issued books |
| Issues | `GET /api/issues/pending` | Pending returns |
| Issues | `POST /api/issues` | Issue a book (blocks unavailable copies) |
| Returns | `POST /api/issues/{id}/return` | Return a book & calculate late fine |
