# Codomax - Day 6 & 7: Blog API + Home Page

## What's inside
- `server.js` – Advanced Blog Posts API (Express + in-memory storage, CORS enabled)
- `package.json` – Dependencies (express, cors)
- `index.html` – Home page that fetches and displays all blog posts
- `README.md` – This file

## How to run

1. Open a terminal in this folder.
2. Install dependencies:
   ```
   npm install
   ```
3. Start the server:
   ```
   npm start
   ```
   You should see: `🚀 Blog API running on http://localhost:3000`
4. Open `index.html` in your browser (double-click it, or right-click → Open with → Chrome).
   It will automatically load and display all blog posts from the API.

## Create a post (to see it on the Home page)

Using PowerShell:
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/posts" -Method Post -ContentType "application/json" -Body '{"title": "My First Post", "content": "This is the content of my first post!", "author": "Alex"}'
```

Using curl (Mac/Linux/Git Bash):
```bash
curl -X POST http://localhost:3000/posts -H "Content-Type: application/json" -d '{"title": "My First Post", "content": "This is the content of my first post!", "author": "Alex"}'
```

Then refresh `index.html` or click "🔄 Refresh Posts".

## API Endpoints
| Method | Endpoint      | Description                          |
|--------|---------------|---------------------------------------|
| POST   | /posts        | Create a new blog post                |
| GET    | /posts        | Get all posts (supports pagination, search, filter, sort) |
| GET    | /posts/:id    | Get a single post by ID               |
| PUT    | /posts/:id    | Full update of a post                 |
| PATCH  | /posts/:id    | Partial update of a post              |
| DELETE | /posts/:id    | Delete a post                         |
