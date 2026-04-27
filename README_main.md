# AI Medical Chatbot

Simple step-by-step to run the project.

## Before You Start

Install:

- Node.js 18+
- npm
- PostgreSQL 13+

Open these tools:

- VS Code terminal (for commands)
- pgAdmin Query Tool (for SQL only)

## One-Time Setup (Do Once)

### Step 1: Go to project folder (VS Code terminal)

```powershell
cd "C:\Users\moham\Desktop\Github Project\AI-chatbot-main\AI-chatbot-main"
```

### Step 2: Create env files (VS Code terminal)

```powershell
Copy-Item medical-backend/.env.example medical-backend/.env
Copy-Item medical-frontend/.env.example medical-frontend/.env
```

### Step 3: Edit env files (open files in VS Code and paste values)

`medical-backend/.env`

```env
PORT=5000
FRONTEND_URL=http://localhost:3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=medical_ai
DB_USER=postgres
DB_PASSWORD=your_postgres_password
JWT_SECRET=your_strong_secret
NODE_ENV=development
```

`medical-frontend/.env`

```env
REACT_APP_API_URL=http://localhost:5000/api
```

### Step 4: Create database (pgAdmin Query Tool)

Run this first:

```sql
CREATE DATABASE medical_ai;
```

Then connect to `medical_ai` and run:

```sql
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password TEXT NOT NULL,
  user_type VARCHAR(20) NOT NULL CHECK (user_type IN ('patient', 'doctor')),
  name VARCHAR(120) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS patients (
  id SERIAL PRIMARY KEY,
  doctor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(120) NOT NULL,
  age INTEGER NOT NULL,
  gender VARCHAR(20),
  phone VARCHAR(30),
  address TEXT,
  diagnosis TEXT NOT NULL,
  symptoms TEXT,
  allergies TEXT,
  medications TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sender VARCHAR(20) NOT NULL CHECK (sender IN ('user', 'ai')),
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS diet_recommendations (
  id SERIAL PRIMARY KEY,
  diagnosis VARCHAR(255) UNIQUE NOT NULL,
  recommended_foods TEXT[] DEFAULT '{}',
  avoid_foods TEXT[] DEFAULT '{}',
  additional_notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO diet_recommendations (diagnosis, recommended_foods, avoid_foods, additional_notes)
VALUES
  ('hypertension', ARRAY['vegetables', 'fruit', 'whole grains', 'low-fat dairy'], ARRAY['high sodium foods', 'processed foods'], 'Reduce daily sodium intake and monitor blood pressure.'),
  ('diabetes', ARRAY['high fiber foods', 'lean protein', 'non-starchy vegetables'], ARRAY['sugary drinks', 'refined carbs'], 'Control portion size and monitor blood glucose regularly.')
ON CONFLICT (diagnosis) DO NOTHING;
```

### Step 5: Install packages (VS Code terminal)

```powershell
cd medical-backend
npm install

cd ..\medical-frontend
npm install
```

## Run the Project (Every Time)

Open two terminals.

### Terminal A: Start backend

```powershell
cd "C:\Users\moham\Desktop\Github Project\AI-chatbot-main\AI-chatbot-main\medical-backend"
npm run dev
```

Backend should run on: http://localhost:5000

### Terminal B: Start frontend

```powershell
cd "C:\Users\moham\Desktop\Github Project\AI-chatbot-main\AI-chatbot-main\medical-frontend"
npm start
```

Frontend should open on: http://localhost:3000

## Quick Check

In terminal:

```powershell
curl http://localhost:5000/api/health
```

In browser:

- Open http://localhost:3000

## If It Fails

- Check PostgreSQL is running.
- Check `medical-backend/.env` database values.
- Check backend terminal for errors.
- Check frontend terminal for build errors.


How to use it now:

Do One-Time Setup only once
Steps 1 to 5:
go to project folder
create env files
paste env values
run SQL in pgAdmin
install packages
Do Run the Project every time
Use two terminals:
Terminal A starts backend
Terminal B starts frontend
Do Quick Check
run health check command
open localhost:3000 in browser
If something breaks
check the If It Fails section at the bottom