# EduTrack

EduTrack — Student & Marks management

## Overview
EduTrack is a small CRUD application:
- Backend: Node.js + Express + PostgreSQL (raw SQL using `pg`)
- Frontend: React + Bootstrap + SweetAlert
- Features: Create/Edit/Delete students, add/delete marks, pagination, Mark summary on mail, API collection (Postman)

## Prerequisites
- Node.js (v20+)
- PostgreSQL (you have it installed)

1. Open terminal:
   ```bash
   cd EduTrack/backend
   env and set PGPASSWORD and PGDATABASE (e.g., edutrack_db)
   npm install


2. Create DB and run schema:

psql -U postgres -c "CREATE DATABASE edutrack_db;"
psql -U postgres -d edutrack_db -f sql/schema.sql

3. Start server:

npm run dev

Backend runs at http://localhost:4000/api

Setup: Frontend

1.In a new terminal:

cd EduTrack/frontend
npm install
npm start


2. Open http://localhost:3000

Postman

Import postman_collection.json to test APIs.