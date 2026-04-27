# Medical Frontend README v2

This file is a new guide and does not replace the existing `README.md`.

## 1. What This App Is

`medical-frontend` is a React app for the AI medical chatbot project.

It includes:

- Patient login/register and chat UI
- Doctor login/register and patient management UI
- API integration with backend routes under `/api`

Default local URL:

- Frontend: `http://localhost:3000`

## 2. Prerequisites

Make sure these are installed and running:

- Node.js 18+ and npm
- Backend service from `medical-backend` on `http://localhost:5000`

## 3. Environment Setup

Create the frontend env file.

Git Bash/macOS/Linux:

```bash
cp .env.example .env
```

PowerShell:

```powershell
Copy-Item .env.example .env
```

Set this value in `.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

## 4. Install Dependencies

From this folder (`medical-frontend`):

```bash
npm install
```

## 5. Launch Frontend

```bash
npm start
```

Expected result:

- Dev server starts and opens `http://localhost:3000`
- App can reach backend at `http://localhost:5000/api`

## 6. Basic End-to-End Test (Frontend + Backend)

1. Start backend first:

```bash
cd ../medical-backend
npm install
npm run dev
```

2. Start frontend in another terminal:

```bash
cd medical-frontend
npm start
```

3. In the browser:

- Open `http://localhost:3000`
- Register a patient account and confirm redirect to patient page
- Send at least one chat message and verify AI reply appears
- Logout
- Register or login as doctor and confirm redirect to doctor page
- Add a patient and verify it appears in the list

## 7. Run Frontend Tests

```bash
npm test
```

Notes:

- This runs React Testing Library tests in watch mode.
- Press `a` in the test terminal to run all tests.

## 8. Build for Production

```bash
npm run build
```

Output is generated in the `build/` folder.

## 9. Common Issues

- Blank page or network errors:
  - Confirm backend is running on port `5000`.
  - Confirm `.env` contains the correct `REACT_APP_API_URL`.
- CORS errors:
  - Ensure backend `FRONTEND_URL` matches `http://localhost:3000`.
- Port 3000 already in use:
  - Stop the conflicting app or allow React to use another port.
