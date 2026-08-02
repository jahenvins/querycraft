# QueryCraft — AI SQL Generator

Convert plain English descriptions into clean SQL queries using  
**ASP.NET Core 8 + Semantic Kernel + Ollama (qwen2.5:3b)** backend  
and **React + TypeScript + Tailwind CSS** frontend.

---

## Project Structure

```
QueryCraft/
├── backend/
│   ├── Controllers/SqlController.cs       # POST /generate-sql
│   ├── Services/SqlGeneratorService.cs    # SK + Ollama logic
│   ├── Models/SqlModels.cs                # Request / response records
│   ├── Program.cs
│   ├── appsettings.json
│   └── QueryCraft.csproj
│
└── frontend/
    └── src/
        ├── App.tsx                        # Full UI
        └── api.ts                         # Axios service
```

---

## API

### POST /generate-sql

**Request**
```json
{
  "description": "Get all users who signed up in the last 30 days",
  "tableHint": "users, orders",
  "dialect": "SQL Server"
}
```

**Response**
```json
{
  "sql": "SELECT u.*\nFROM users u\nWHERE u.created_at >= DATEADD(DAY, -30, GETDATE());",
  "explanation": "Retrieves all columns for users whose created_at timestamp falls within the last 30 days using SQL Server's DATEADD function."
}
```

---

## Setup

### 1. Install Ollama
https://ollama.com

### 2. Pull qwen2.5:3b (fast — ~2GB)
```bash
ollama pull qwen2.5:3b
```

### 3. Start Ollama
```bash
ollama serve
# Runs at http://localhost:11434
```

### 4. Run the backend
```bash
cd backend
dotnet restore
dotnet run
# API at http://localhost:5122
# Swagger at http://localhost:5122/swagger
```

### 5. Run the frontend
```bash
cd frontend
npm install
npm install axios lucide-react
npm run dev
# UI at http://localhost:5173
```

---

## Frontend setup note (Tailwind v4)
If your Vite project uses Tailwind v4, replace `src/index.css` with:
```css
@import "tailwindcss";
```

For Tailwind v3, use:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

---

## Test with curl
```bash
curl -X POST http://localhost:5122/generate-sql \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Find top 5 customers by total spend",
    "tableHint": "customers, orders",
    "dialect": "PostgreSQL"
  }'
```
