# 🧠 Multi-Tenant RAG Backend System

> A production-ready Retrieval-Augmented Generation (RAG) backend that enables multi-tenant PDF ingestion, local embedding generation, vector storage with pgvector, and semantic search — built entirely with Node.js, TypeScript, and PostgreSQL.

---

## 📌 Table of Contents

1. [Project Description](#-project-description)
2. [Key Features](#-key-features)
3. [Architecture Overview](#-architecture-overview)
4. [Tech Stack](#-tech-stack)
5. [Folder Structure](#-folder-structure)
6. [Installation](#-installation)
7. [Environment Variables](#-environment-variables)
8. [Database Setup](#-database-setup)
9. [pgvector Setup](#-pgvector-setup)
10. [Running the Project](#-running-the-project)
11. [⚙️ Project Setup From Scratch](#-project-setup-from-scratch)
12. [API Endpoints](#-api-endpoints)
13. [API Examples](#-api-examples)
14. [Semantic Search Explained](#-semantic-search-explained)
15. [How Embeddings Work](#-how-embeddings-work)
16. [How Chunking Works](#-how-chunking-works)
17. [Vector Similarity Search](#-vector-similarity-search)
18. [Multi-Tenant Architecture](#-multi-tenant-architecture)
19. [End-to-End Workflow](#-end-to-end-workflow)
20. [Future Improvements](#-future-improvements)
21. [Screenshots](#-screenshots)
22. [Conclusion](#-conclusion)

---

## 📖 Project Description

This project is a **Multi-Tenant RAG (Retrieval-Augmented Generation) Backend System** — a robust, scalable API service that allows multiple independent tenants to upload PDF documents, process them into semantically meaningful vector embeddings, and query them using natural language.

Rather than relying on paid third-party embedding services like OpenAI, this system uses **local embedding generation via Xenova Transformers**, making it fully self-contained, cost-free to run, and privacy-preserving. All vectors are stored and queried using **pgvector**, a PostgreSQL extension that brings native vector similarity search capabilities to the world's most trusted relational database.

This backend is designed to serve as the foundation layer for AI-powered document intelligence systems — from internal knowledge bases and enterprise search to AI assistants and semantic FAQ engines.

---

## ✨ Key Features

- **Multi-Tenant Architecture** — Isolated data and query contexts per tenant
- **PDF Upload & Text Extraction** — Accepts PDF files and extracts raw text using `pdf-parse`
- **Intelligent Chunking Pipeline** — Splits long documents into semantically manageable chunks
- **Local Embedding Generation** — Uses Xenova Transformers (no OpenAI API required)
- **pgvector Integration** — Stores float vectors natively in PostgreSQL
- **Cosine Similarity Search** — Finds the most semantically relevant document chunks per query
- **RESTful API** — Clean, well-structured endpoints built with Express.js
- **Prisma ORM** — Type-safe database access with migrations and schema management
- **TypeScript Throughout** — Fully typed codebase for reliability and maintainability

---

## 🏗 Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT / API CONSUMER                    │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTP Request
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      EXPRESS.JS REST API                        │
│                                                                 │
│   ┌──────────────┐   ┌──────────────┐   ┌──────────────────┐   │
│   │  Tenant API  │   │ Document API │   │   Search API     │   │
│   │  /tenant     │   │  /documents  │   │  /query/search   │   │
│   └──────────────┘   └──────┬───────┘   └────────┬─────────┘   │
└──────────────────────────── │ ──────────────────── │ ───────────┘
                              │                      │
              ┌───────────────▼──────┐    ┌──────────▼────────────┐
              │   INGESTION PIPELINE │    │   RETRIEVAL PIPELINE  │
              │                      │    │                       │
              │  1. Text Extraction  │    │  1. Query Embedding   │
              │  2. Chunking         │    │  2. Vector Search     │
              │  3. Embedding Gen    │    │  3. Ranked Results    │
              └───────────┬──────────┘    └──────────┬────────────┘
                          │                          │
                          ▼                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                   POSTGRESQL + PGVECTOR                         │
│                                                                 │
│   ┌────────────┐   ┌──────────────┐   ┌──────────────────────┐ │
│   │  tenants   │   │  documents   │   │   document_chunks    │ │
│   │  table     │   │  table       │   │   (embedding vector) │ │
│   └────────────┘   └──────────────┘   └──────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

The system is composed of two primary pipelines:

**Ingestion Pipeline** — Triggered when a tenant uploads a PDF. The file is extracted, chunked, embedded, and stored.

**Retrieval Pipeline** — Triggered when a tenant submits a search query. The query is embedded locally and matched against stored vectors using cosine similarity.

---

## 🛠 Tech Stack

| Technology              | Purpose                                                                                                         |
| ----------------------- | --------------------------------------------------------------------------------------------------------------- |
| **Node.js**             | JavaScript runtime for the backend server                                                                       |
| **TypeScript**          | Static typing for reliability and developer experience                                                          |
| **Express.js**          | Lightweight HTTP framework for building REST APIs                                                               |
| **PostgreSQL**          | Primary relational database for storing tenants, documents, and chunks                                          |
| **Prisma ORM**          | Type-safe database client with schema management and migrations                                                 |
| **pgvector**            | PostgreSQL extension enabling native vector storage and similarity search                                       |
| **Multer**              | Middleware for handling `multipart/form-data` (PDF file uploads)                                                |
| **pdf-parse**           | Node.js library for extracting raw text content from PDF files                                                  |
| **Xenova Transformers** | Local, browser/Node-compatible port of HuggingFace Transformers for generating embeddings without any API calls |

### Why Local Embeddings Instead of OpenAI?

Most RAG tutorials rely on OpenAI's `text-embedding-ada-002` or similar APIs. This project deliberately avoids that approach for the following reasons:

- **Cost** — Local embeddings are completely free. No per-token billing.
- **Privacy** — Document content never leaves your infrastructure.
- **Offline capability** — Works fully without internet access after the model is downloaded.
- **Control** — You can swap out embedding models without changing API dependencies.
- **Learning value** — Demonstrates understanding of the full embedding pipeline, not just API wrappers.

Xenova Transformers uses ONNX-optimized models that run efficiently in Node.js. The default model used is `Xenova/all-MiniLM-L6-v2`, which produces 384-dimensional embeddings and is well-suited for semantic similarity tasks.

---

## 📂 Folder Structure

```
multi-tenant-rag-backend/
│
├── prisma/
│   ├── schema.prisma            # Prisma data models for tenants, documents, chunks
│   └── migrations/              # Auto-generated database migration files
│
├── src/
│   ├── config/
│   │   └── database.ts          # Prisma client singleton
│   │
│   ├── controllers/
│   │   ├── tenantController.ts  # Tenant creation and retrieval logic
│   │   ├── documentController.ts# PDF upload, extraction, chunking, embedding
│   │   └── searchController.ts  # Semantic query handling and vector search
│   │
│   ├── routes/
│   │   ├── tenantRoutes.ts      # /tenant route definitions
│   │   ├── documentRoutes.ts    # /documents route definitions
│   │   └── searchRoutes.ts      # /query route definitions
│   │
│   ├── services/
│   │   ├── embeddingService.ts  # Xenova Transformers embedding generation
│   │   ├── chunkingService.ts   # Text splitting and chunking logic
│   │   └── pdfService.ts        # PDF text extraction using pdf-parse
│   │
│   ├── middlewares/
│   │   └── uploadMiddleware.ts  # Multer configuration for file uploads
│   │
│   ├── types/
│   │   └── index.ts             # Shared TypeScript type definitions
│   │
│   └── app.ts                   # Express app setup and route registration
│
├── uploads/                     # Temporary storage for uploaded PDF files
├── .env                         # Environment variables (not committed)
├── .env.example                 # Example environment file for reference
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🚀 Installation

### Prerequisites

Ensure you have the following installed on your system:

- **Node.js** v18+ ([Download](https://nodejs.org))
- **PostgreSQL** v14+ with the `pgvector` extension
- **npm** or **yarn**

### Step 1: Clone the Repository

```bash
git clone project
cd multi-tenant-rag-backend
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

```bash
cp .env.example .env
```

Edit the `.env` file with your PostgreSQL credentials (see [Environment Variables](#-environment-variables)).

### Step 4: Set Up the Database

```bash
# Run Prisma migrations to create tables
npx prisma migrate dev --name init

# (Optional) Open Prisma Studio to inspect your database
npx prisma studio
```

### Step 5: Enable pgvector in PostgreSQL

```sql
-- Connect to your database and run:
CREATE EXTENSION IF NOT EXISTS vector;
```

### Step 6: Start the Development Server

```bash
npm run dev
```

The server will start at `http://localhost:3000`.

---

### Fedora / Linux-Specific Setup

If you're on Fedora or a RHEL-based Linux distribution, follow these steps | else for other OS find the similar commands for windows/mac:

**Install PostgreSQL:**

```bash
sudo dnf install postgresql postgresql-server postgresql-contrib
sudo postgresql-setup --initdb
sudo systemctl enable --now postgresql
```

**Install pgvector:**

```bashg
sudo dnf install pgvector_14   # adjust version to match your PostgreSQL
```

Or build from source:

```bash
git clone https://github.com/pgvector/pgvector.git
cd pgvector
make
sudo make install
```

**Create Database and User:**

```bash
sudo -u postgres psql

CREATE USER raguser WITH PASSWORD 'yourpassword';
CREATE DATABASE ragdb OWNER raguser;
GRANT ALL PRIVILEGES ON DATABASE ragdb TO raguser;
\q
```

**Install Node.js via nvm (recommended):**

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.bashrc
nvm install 20
nvm use 20
```

---

## 🔐 Environment Variables

Create a `.env` file at the project root with the following variables:

```env
# PostgreSQL connection string for Prisma
DATABASE_URL="postgresql://raguser:yourpassword@localhost:5432/ragdb"

# Server port
PORT=3000

# Upload directory path
UPLOAD_DIR="./uploads"

# Embedding model (Xenova Transformers model name)
EMBEDDING_MODEL="Xenova/all-MiniLM-L6-v2"

# Maximum chunk size in characters
CHUNK_SIZE=500

# Overlap between consecutive chunks in characters
CHUNK_OVERLAP=50
```

> ⚠️ Never commit your `.env` file to version control. Always use `.env.example` to document required variables.

---

## 🗄 Database Setup

This project uses **Prisma ORM** for schema definition and database management.

### Prisma Schema Overview

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Tenant {
  id        String     @id @default(uuid())
  name      String
  createdAt DateTime   @default(now())
  documents Document[]
}

model Document {
  id        String          @id @default(uuid())
  tenantId  String
  filename  String
  createdAt DateTime        @default(now())
  tenant    Tenant          @relation(fields: [tenantId], references: [id])
  chunks    DocumentChunk[]
}

model DocumentChunk {
  id         String   @id @default(uuid())
  documentId String
  content    String
  embedding  Float[]  // pgvector stores this as vector type
  chunkIndex Int
  createdAt  DateTime @default(now())
  document   Document @relation(fields: [documentId], references: [id])
}
```

### Running Migrations

```bash
# Create and apply a new migration
npx prisma migrate dev --name init

# Apply migrations in production
npx prisma migrate deploy

# Reset the database (development only)
npx prisma migrate reset
```

---

## 🔷 pgvector Setup

**pgvector** is a PostgreSQL extension that adds a native `vector` data type and approximate nearest-neighbor (ANN) search operations. It allows you to store and query high-dimensional float arrays (embeddings) directly inside PostgreSQL — without needing a dedicated vector database like Pinecone or Weaviate.

### Why pgvector?

- **No extra infrastructure** — Vectors live in the same database as your application data
- **ACID transactions** — Vector operations respect the same guarantees as your relational queries
- **Cosine, L2, and inner product** operators are all supported
- **Indexing** via IVFFlat or HNSW for fast approximate search at scale
- **Open source and battle-tested**

### Enable the Extension

```sql
-- Connect to your database
psql -U raguser -d ragdb

-- Enable pgvector
CREATE EXTENSION IF NOT EXISTS vector;

-- Verify installation
SELECT * FROM pg_extension WHERE extname = 'vector';
```

### Creating a Vector Column (Raw SQL Reference)

```sql
-- Example: adding a vector column manually
ALTER TABLE "DocumentChunk" ADD COLUMN embedding vector(384);

-- Creating an IVFFlat index for faster search
CREATE INDEX ON "DocumentChunk" USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);
```

> Note: Prisma currently manages `Float[]` columns which are cast to the `vector` type at query time using raw SQL (`$queryRaw`). A hybrid approach with Prisma + raw SQL is used for vector search.

---

## ▶️ Running the Project

### Development Mode (with hot-reload)

```bash
npm run dev
```

### Production Build

```bash
npm run build
npm start
```

### Useful Scripts

```bash
npm run dev          # Start dev server with ts-node
npm run build        # Compile TypeScript to JavaScript
npm start            # Run compiled JavaScript
npm run lint         # Run ESLint
npx prisma studio    # Open Prisma GUI
npx prisma generate  # Regenerate Prisma client after schema changes
```

---

## ⚙️ Project Setup From Scratch

This section is a **complete, beginner-friendly walkthrough** for anyone cloning this repository for the first time. Follow every step in order and the project will be fully running on your machine.

> This guide is written for **Fedora / RHEL-based Linux** systems. Commands will be similar on Ubuntu/Debian (replace `dnf` with `apt`).

---

### Step 1 — Clone the Repository

Open your terminal and run:

```bash
git clone https://github.com/your-username/multi-tenant-rag-backend.git
cd multi-tenant-rag-backend
```

You are now inside the project folder.

---

### Step 2 — Install Node.js (if not already installed)

This project requires **Node.js v18 or higher**. The recommended way is to use `nvm` (Node Version Manager):

```bash
# Install nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash

# Reload shell config
source ~/.bashrc

# Install Node.js v20 (LTS)
nvm install 20
nvm use 20

# Verify installation
node -v
npm -v
```

---

### Step 3 — Install Project Dependencies

All required packages are listed in `package.json`. Install them with a single command:

```bash
npm install
```

This installs everything automatically, including Express, Prisma, Multer, pdf-parse, Xenova Transformers, and all TypeScript tooling.

> **For reference**, here is the full installation command that was used when building this project from scratch:

```bash
npm install express typescript ts-node-dev prisma @prisma/client multer pdf-parse dotenv cors @xenova/transformers
```

```bash
npm install --save-dev @types/express @types/multer @types/pdf-parse @types/cors @types/node
```

You do **not** need to run the above manually — `npm install` handles everything when you clone the repo.

---

### Step 4 — Install PostgreSQL on Fedora / Linux

If PostgreSQL is not installed on your system:

```bash
# Install PostgreSQL and its server
sudo dnf install postgresql postgresql-server postgresql-contrib -y

# Initialize the database cluster (first-time setup only)
sudo postgresql-setup --initdb

# Start the PostgreSQL service
sudo systemctl start postgresql

# Enable PostgreSQL to start automatically on boot
sudo systemctl enable postgresql

# Verify PostgreSQL is running
sudo systemctl status postgresql
```

You should see `active (running)` in the status output.

---

### Step 5 — Create the Database and User

Now connect to PostgreSQL as the default superuser and set up a dedicated database and user for this project:

```bash
sudo -u postgres psql
```

You are now inside the PostgreSQL interactive shell (`postgres=#`). Run the following SQL commands one by one:

```sql
-- Create the application database
CREATE DATABASE rag_system;

-- Create a dedicated user with a password
CREATE USER rag_user WITH PASSWORD 'password';

-- Grant full privileges on the database to the user
GRANT ALL PRIVILEGES ON DATABASE rag_system TO rag_user;

-- Transfer ownership of the database to the user
ALTER DATABASE rag_system OWNER TO rag_user;

-- Allow the user to create databases (needed for Prisma migrations)
ALTER USER rag_user CREATEDB;

-- Exit the PostgreSQL shell
\q
```

> **Security note:** In production, use a strong, randomly generated password and store it only in your `.env` file. Never commit it to version control.

---

### Step 6 — Fix PostgreSQL Authentication (pg_hba.conf)

By default, PostgreSQL on Fedora uses **`ident` authentication** for local connections, which means it tries to match your Linux username to a PostgreSQL username. Since our app connects as `rag_user` (not your Linux user), this will cause authentication errors.

We need to change the authentication method to **`md5`** (password-based) for localhost connections.

**Find the `pg_hba.conf` file:**

```bash
sudo find / -name "pg_hba.conf" 2>/dev/null
# Typically located at: /var/lib/pgsql/data/pg_hba.conf
```

**Open the file in a text editor:**

```bash
sudo nano /var/lib/pgsql/data/pg_hba.conf
```

**Find lines that look like this:**

```
# TYPE  DATABASE        USER            ADDRESS                 METHOD
local   all             all                                     ident
host    all             all             127.0.0.1/32            ident
host    all             all             ::1/128                 ident
```

**Change `ident` to `md5` on the `host` lines:**

```
# TYPE  DATABASE        USER            ADDRESS                 METHOD
local   all             all                                     peer
host    all             all             127.0.0.1/32            md5
host    all             all             ::1/128                 md5
```

Save the file (`Ctrl+O`, then `Enter`, then `Ctrl+X` in nano).

**Restart PostgreSQL to apply the changes:**

```bash
sudo systemctl restart postgresql
```

**Verify the connection works with your new user:**

```bash
psql -U rag_user -d rag_system -h 127.0.0.1 -W
# Enter the password when prompted: password
# You should see: rag_system=>
# Type \q to exit
```

---

### Step 7 — Install pgvector Extension

pgvector must be installed as a PostgreSQL extension to enable vector storage and similarity search.

**Install the pgvector package:**

```bash
# Fedora / RHEL (adjust version number to match your PostgreSQL version)
sudo dnf install pgvector_16   # for PostgreSQL 16
# or
sudo dnf install pgvector_15   # for PostgreSQL 15
# or
sudo dnf install pgvector_14   # for PostgreSQL 14
```

**Check your PostgreSQL version if unsure:**

```bash
psql --version
```

**If pgvector is not available via dnf, build it from source:**

```bash
# Install build dependencies
sudo dnf install git make gcc postgresql-devel -y

# Clone and build pgvector
git clone https://github.com/pgvector/pgvector.git
cd pgvector
make
sudo make install
cd ..
rm -rf pgvector
```

**Enable the vector extension inside your database:**

```bash
sudo -u postgres psql -d rag_system
```

```sql
-- Enable pgvector in the rag_system database
CREATE EXTENSION IF NOT EXISTS vector;

-- Verify it's installed
SELECT * FROM pg_extension WHERE extname = 'vector';

-- Exit
\q
```

You should see a row returned confirming `vector` is active.

---

### Step 8 — Configure Environment Variables

The project uses a `.env` file to store sensitive configuration. Never commit this file to Git.

**Create your `.env` file from the example:**

```bash
cp .env.example .env
```

**Open and edit it:**

```bash
nano .env
```

**Set the following values:**

```env
# PostgreSQL connection string
# Format: postgresql://USER:PASSWORD@HOST:PORT/DATABASE
DATABASE_URL="postgresql://rag_user:password@localhost:5432/rag_system"

# Express server port
PORT=3000

# Directory where uploaded PDFs are temporarily stored
UPLOAD_DIR="./uploads"

# Xenova Transformers embedding model
# This model will be downloaded automatically on first run (~25MB)
EMBEDDING_MODEL="Xenova/all-MiniLM-L6-v2"

# Chunk size in characters
CHUNK_SIZE=500

# Overlap between consecutive chunks in characters
CHUNK_OVERLAP=50
```

Save and close the file.

> ⚠️ Make sure `.env` is listed in your `.gitignore` file. It should already be there if you cloned this repository.

---

### Step 9 — Create the Uploads Directory

The project saves uploaded PDF files temporarily to an `uploads/` folder. Create it if it doesn't exist:

```bash
mkdir -p uploads
```

> This folder is excluded from Git via `.gitignore`. It only holds files temporarily during processing.

---

### Step 10 — Run Prisma Migrations

Prisma will create all required database tables (`Tenant`, `Document`, `DocumentChunk`) based on the schema defined in `prisma/schema.prisma`.

```bash
# Run migrations and create the tables
npx prisma migrate dev --name init

# Regenerate the Prisma client (run this after any schema change)
npx prisma generate
```

**Expected output:**

```
Applying migration `20240115_init`...
Your database is now in sync with your schema.
✔ Generated Prisma Client
```

**Optionally, open Prisma Studio to visually inspect your database:**

```bash
npx prisma studio
```

This opens a browser-based GUI at `http://localhost:5555` where you can browse tables and records.

---

### Step 11 — Start the Development Server

Everything is now configured. Start the server:

```bash
npm run dev
```

**Expected output:**

```
[ts-node-dev] Starting...
Server running on http://localhost:3000
Database connected successfully
```

The API is now live at `http://localhost:3000`.

---

### Step 12 — Test the APIs with Postman

Download [Postman](https://www.postman.com/downloads/) or use any HTTP client to test the endpoints.

#### Test 1: Create a Tenant

```
Method:  POST
URL:     http://localhost:3000/tenant
Headers: Content-Type: application/json
Body:
{
  "name": "My Company"
}
```

Copy the `id` from the response — you'll need it for the next steps.

---

#### Test 2: Upload a PDF

```
Method:  POST
URL:     http://localhost:3000/tenant/<tenantId>/documents
Headers: Content-Type: multipart/form-data
Body:    form-data → key: "file", value: [select a PDF file]
```

In Postman, go to **Body → form-data**, add a key named `file`, change type to **File**, and select any PDF from your computer.

The response will return `chunksCreated` — the number of vector chunks stored.

> **Note:** The **first time** you upload a document, the Xenova Transformer model (`all-MiniLM-L6-v2`) will be **automatically downloaded** from HuggingFace (~25MB). This may take 30–60 seconds depending on your internet speed. All subsequent requests will use the cached model and be fast.

---

#### Test 3: Semantic Search

```
Method:  POST
URL:     http://localhost:3000/query/<tenantId>/search
Headers: Content-Type: application/json
Body:
{
  "query": "What AI projects has he built?",
  "topK": 5
}
```

The response returns the top 5 most semantically relevant chunks from the uploaded PDF, ranked by cosine similarity score.

---

### Complete Setup Checklist

Use this checklist to confirm everything is working:

```
✅ Repository cloned
✅ Node.js v18+ installed
✅ npm install completed
✅ PostgreSQL installed and running
✅ Database rag_system created
✅ User rag_user created with privileges
✅ pg_hba.conf updated to md5 authentication
✅ PostgreSQL restarted
✅ pgvector extension installed and enabled
✅ .env file configured with correct DATABASE_URL
✅ uploads/ directory created
✅ npx prisma migrate dev --name init completed
✅ npm run dev starts without errors
✅ Tenant creation API returns 200 OK
✅ PDF upload API returns chunksCreated > 0
✅ Semantic search API returns ranked results
```

---

### Common Errors & Fixes

| Error                                                | Cause                             | Fix                                              |
| ---------------------------------------------------- | --------------------------------- | ------------------------------------------------ |
| `password authentication failed for user "rag_user"` | `pg_hba.conf` still using `ident` | Change `ident` → `md5`, restart PostgreSQL       |
| `relation "Tenant" does not exist`                   | Prisma migrations not run         | Run `npx prisma migrate dev --name init`         |
| `type "vector" does not exist`                       | pgvector extension not enabled    | Run `CREATE EXTENSION vector;` in psql           |
| `ENOENT: no such file or directory, 'uploads/'`      | uploads folder missing            | Run `mkdir -p uploads`                           |
| `Cannot find module '@xenova/transformers'`          | Dependencies not installed        | Run `npm install`                                |
| First upload is very slow                            | Transformer model downloading     | Wait 30–60 seconds; subsequent requests are fast |
| `P1001: Can't reach database server`                 | PostgreSQL not running            | Run `sudo systemctl start postgresql`            |

---

## 📡 API Endpoints

### Tenant Endpoints

| Method | Endpoint      | Description              |
| ------ | ------------- | ------------------------ |
| `POST` | `/tenant`     | Create a new tenant      |
| `GET`  | `/tenant/:id` | Get tenant details by ID |

### Document Endpoints

| Method | Endpoint                      | Description                        |
| ------ | ----------------------------- | ---------------------------------- |
| `POST` | `/tenant/:tenantId/documents` | Upload a PDF document for a tenant |

### Search Endpoints

| Method | Endpoint                  | Description                                         |
| ------ | ------------------------- | --------------------------------------------------- |
| `POST` | `/query/:tenantId/search` | Perform semantic search within a tenant's documents |

---

## 🧪 API Examples

### 1. Create a Tenant

**Request:**

```http
POST /tenant
Content-Type: application/json

{
  "name": "Acme Corp"
}
```

**Response:**

```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "name": "Acme Corp",
  "createdAt": "2024-01-15T10:30:00.000Z"
}
```

---

### 2. Get Tenant by ID

**Request:**

```http
GET /tenant/a1b2c3d4-e5f6-7890-abcd-ef1234567890
```

**Response:**

```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "name": "Acme Corp",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "documents": [
    {
      "id": "doc-uuid-here",
      "filename": "portfolio.pdf",
      "createdAt": "2024-01-15T11:00:00.000Z"
    }
  ]
}
```

---

### 3. Upload a PDF Document

**Request:**

```http
POST /tenant/a1b2c3d4-e5f6-7890-abcd-ef1234567890/documents
Content-Type: multipart/form-data

file: [portfolio.pdf]
```

**Response:**

```json
{
  "message": "Document uploaded and processed successfully",
  "documentId": "doc-uuid-here",
  "chunksCreated": 12,
  "filename": "portfolio.pdf"
}
```

**What happens internally:**

1. Multer receives and saves the PDF file
2. `pdf-parse` extracts raw text from the PDF
3. The text is split into overlapping chunks
4. Each chunk is passed through Xenova Transformers to generate a 384-dim embedding
5. Chunks and their vectors are stored in PostgreSQL via Prisma

---

### 4. Semantic Search

**Request:**

```http
POST /query/a1b2c3d4-e5f6-7890-abcd-ef1234567890/search
Content-Type: application/json

{
  "query": "What AI projects has he built?",
  "topK": 5
}
```

**Response:**

```json
{
  "query": "What AI projects has he built?",
  "results": [
    {
      "chunkId": "chunk-uuid-1",
      "content": "Built a multi-tenant RAG backend system using Node.js, TypeScript, PostgreSQL, and local embeddings...",
      "similarity": 0.9234,
      "documentId": "doc-uuid-here",
      "chunkIndex": 3
    },
    {
      "chunkId": "chunk-uuid-2",
      "content": "Developed a semantic search engine that converts natural language queries into vector embeddings...",
      "similarity": 0.8891,
      "documentId": "doc-uuid-here",
      "chunkIndex": 7
    }
  ]
}
```

---

## 🔍 Semantic Search Explained

Traditional keyword search (like SQL `LIKE` or `ILIKE`) works by matching exact words. If you search for "AI projects", it will only return documents containing those exact words.

**Semantic search** works differently — it understands _meaning_, not just syntax. It converts both the query and the stored text into numerical vectors (embeddings) and measures how _geometrically close_ they are in high-dimensional space.

This means:

- A query for "AI projects" can match chunks that mention "machine learning work", "deep learning experiments", or "neural network implementations" — even without shared keywords.
- Synonyms, paraphrases, and related concepts are all handled naturally.
- The search is ranked by relevance score (cosine similarity), not arbitrary keyword frequency.

This is the foundational principle behind all modern AI document search, chatbots over documents, and RAG systems.

---

## 🧬 How Embeddings Work

An **embedding** is a dense numerical representation of text in a high-dimensional vector space. The key property is that semantically similar texts produce vectors that are geometrically close to each other.

### The Embedding Process

```
Text Input
    │
    ▼
┌─────────────────────────────────────────┐
│      Xenova Transformers Model          │
│   (Xenova/all-MiniLM-L6-v2)            │
│                                         │
│  Input → Tokenization → Transformer     │
│          Encoder → Mean Pooling         │
└───────────────────┬─────────────────────┘
                    │
                    ▼
         [0.023, -0.451, 0.891, ...]
         ← 384-dimensional vector →
```

**Example:**

```typescript
import { pipeline } from "@xenova/transformers";

const extractor = await pipeline(
  "feature-extraction",
  "Xenova/all-MiniLM-L6-v2",
);

const output = await extractor("What AI projects has he built?", {
  pooling: "mean",
  normalize: true,
});

// output.data is a Float32Array of 384 numbers
const embedding = Array.from(output.data);
// → [0.023, -0.451, 0.891, 0.012, ...]
```

The same model is used for both document chunks at upload time and user queries at search time — this is critical for the similarity comparison to be meaningful.

---

## ✂️ How Chunking Works

Raw PDF text can be thousands of words long. Embedding an entire document as a single vector loses granularity — important details get averaged out. Instead, we split the text into **chunks**.

### Chunking Strategy

```
Full Document Text
────────────────────────────────────────────────────────────────
"John is a software engineer. He has built AI systems. He worked
 on NLP projects. He graduated from IIT. He knows Python deeply..."
────────────────────────────────────────────────────────────────

                        ↓ Chunk Size: 200 chars, Overlap: 50 chars

Chunk 0: "John is a software engineer. He has built AI systems. He worked
          on NLP projects."

Chunk 1: "He worked on NLP projects. He graduated from IIT. He knows
          Python deeply."

Chunk 2: "He knows Python deeply. ..."
```

**Why overlap?** Overlapping chunks ensure that sentences spanning chunk boundaries are not lost. A chunk boundary that splits a key fact in half could cause it to be missed by search. Overlap preserves context continuity.

### Chunking Code Pattern

```typescript
function chunkText(
  text: string,
  chunkSize: number = 500,
  overlap: number = 50,
): string[] {
  const chunks: string[] = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length);
    chunks.push(text.slice(start, end).trim());
    start += chunkSize - overlap;
  }

  return chunks.filter((chunk) => chunk.length > 0);
}
```

---

## 📐 Vector Similarity Search

Once all chunks are stored as vectors, a search query follows this flow:

```
User Query: "What AI projects has he built?"
              │
              ▼
        Generate Query Embedding
        [0.031, -0.442, 0.887, ...]
              │
              ▼
        pgvector Cosine Similarity Search
        ─────────────────────────────────
        SELECT content, embedding,
               1 - (embedding <=> query_vec) AS similarity
        FROM "DocumentChunk"
        WHERE "documentId" IN (
          SELECT id FROM "Document" WHERE "tenantId" = $tenantId
        )
        ORDER BY similarity DESC
        LIMIT $topK
              │
              ▼
        Return Top-K Most Relevant Chunks
```

### Cosine Similarity

Cosine similarity measures the angle between two vectors, regardless of their magnitude. A score of **1.0** means identical direction (perfect match), **0.0** means orthogonal (unrelated), and **-1.0** means opposite.

```
Cosine Similarity = (A · B) / (||A|| × ||B||)
```

The `<=>` operator in pgvector is the **cosine distance** operator. To get similarity (not distance), we compute `1 - (embedding <=> query_vector)`.

### Raw SQL for Vector Search

```typescript
const results = await prisma.$queryRaw`
  SELECT
    dc.id,
    dc.content,
    dc."chunkIndex",
    dc."documentId",
    1 - (dc.embedding <=> ${queryEmbedding}::vector) AS similarity
  FROM "DocumentChunk" dc
  JOIN "Document" d ON dc."documentId" = d.id
  WHERE d."tenantId" = ${tenantId}
  ORDER BY similarity DESC
  LIMIT ${topK}
`;
```

---

## 🏢 Multi-Tenant Architecture

Multi-tenancy means a single backend deployment serves multiple isolated clients (tenants). Each tenant's data is completely separated from others — their documents, chunks, and embeddings are never mixed or visible across boundaries.

### Tenant Isolation Strategy

This system uses **row-level isolation**: all queries are filtered by `tenantId`. When a tenant uploads a document or runs a search, only their data is accessed.

```
Tenant A (Acme Corp)             Tenant B (Beta LLC)
────────────────────             ───────────────────
Document: resume.pdf             Document: company_docs.pdf
Chunks: 18                       Chunks: 42
Search: "AI skills"              Search: "revenue targets"
    │                                │
    ▼                                ▼
Only Tenant A's chunks          Only Tenant B's chunks
are searched                    are searched
```

### Benefits

- **Data privacy** — Each tenant's documents are their own
- **Scalability** — Adding a new tenant is as simple as a POST request
- **Simplicity** — No separate databases or schema-per-tenant overhead
- **Extensibility** — Future enhancements like per-tenant rate limiting or custom models are straightforward to add

---

## 🔄 End-to-End Workflow

Here is the complete step-by-step flow for both ingestion and retrieval:

### Ingestion Flow (Upload)

```
1. Client sends POST /tenant/:tenantId/documents
   └─ with PDF file as multipart/form-data

2. Multer middleware saves the file to ./uploads/

3. pdf-parse extracts raw text from the PDF

4. chunkingService.ts splits text into overlapping chunks
   (default: 500 chars per chunk, 50 chars overlap)

5. embeddingService.ts generates a 384-dim vector for each chunk
   using Xenova/all-MiniLM-L6-v2

6. Prisma writes:
   - Document record (linked to tenantId)
   - DocumentChunk records (each with content + embedding)

7. API responds with { documentId, chunksCreated }
```

### Retrieval Flow (Search)

```
1. Client sends POST /query/:tenantId/search
   └─ with { query: "What AI projects has he built?", topK: 5 }

2. embeddingService.ts converts the query string into a vector

3. pgvector executes cosine similarity search
   └─ filtered by tenantId

4. Top-K most similar chunks are returned, ordered by score

5. API responds with ranked list of { content, similarity, chunkIndex }
```

---

## 🚧 Future Improvements

This system is built as a strong foundation for a full RAG application. The following enhancements are planned or recommended:

| Feature                            | Description                                                                                                   |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| **LLM Response Generation**        | Pass retrieved chunks as context to a local LLM (e.g., Ollama + LLaMA 3) to generate natural language answers |
| **Chat Interface**                 | Build a conversational UI with session history, allowing multi-turn Q&A over documents                        |
| **Authentication & Authorization** | Add JWT-based auth with tenant-scoped API keys for secure access control                                      |
| **Docker Support**                 | Containerize the entire stack (Node.js + PostgreSQL + pgvector) with Docker Compose for one-command setup     |
| **Streaming Responses**            | Stream LLM responses token-by-token using Server-Sent Events or WebSockets                                    |
| **Hybrid Search**                  | Combine semantic vector search with keyword-based full-text search (BM25) for higher recall                   |
| **Reranking**                      | Apply a cross-encoder reranker on top of retrieved chunks to improve precision                                |
| **HNSW Indexing**                  | Switch from IVFFlat to HNSW indexing in pgvector for better performance at scale                              |
| **Document Management**            | Add endpoints to list, delete, and re-process documents                                                       |
| **Observability**                  | Integrate structured logging (Winston/Pino) and metrics (Prometheus + Grafana)                                |
| **Rate Limiting**                  | Per-tenant request throttling using `express-rate-limit`                                                      |
| **File Type Support**              | Extend ingestion to support DOCX, TXT, Markdown, and web URLs                                                 |

---

## 📸 Screenshots

> Screenshots and demo GIFs will be added here.

```
[ Prisma Studio - DocumentChunk table with vector embeddings ]
[ Postman - PDF Upload API response ]
[ Postman - Semantic Search API response with similarity scores ]
[ pgAdmin - vector column in PostgreSQL ]
```

To contribute screenshots, run the project locally and capture:

1. A successful PDF upload response in Postman
2. A semantic search response showing similarity scores
3. The Prisma Studio view of stored chunks
4. The PostgreSQL table structure showing the `embedding` column

---

## ✅ Conclusion

The **Multi-Tenant RAG Backend** demonstrates a complete, production-aligned implementation of the Retrieval-Augmented Generation architecture — from raw PDF ingestion to semantic vector search — entirely without third-party AI API dependencies.

By combining PostgreSQL's reliability with pgvector's native vector capabilities and Xenova Transformers' local embedding generation, this system achieves a powerful and cost-efficient foundation for AI-powered document intelligence applications.

The codebase prioritizes clarity, type safety, and architectural separation of concerns — making it easy to extend with LLM generation, a chat interface, authentication, and beyond.
