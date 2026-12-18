# Himanshu Photography 25

| Folder      | What it is                                                                 |
| ----------- | -------------------------------------------------------------------------- |
| `frontend/` | The website: React + Vite + Tailwind. Deployed on Vercel. See `frontend/README.md`. |
| `backend/`  | Not built yet. Will serve the content API and save enquiries.              |

Each folder has its own `package.json` and `node_modules`, so dependencies never overlap.

```bash
cd frontend && npm install && npm run dev
```

When the backend is ready, set `VITE_API_URL` for the frontend (in Vercel or `frontend/.env.local`).
The API the frontend expects is described in `frontend/README.md` → "Adding a backend later".
