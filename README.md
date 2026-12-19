# Himanshu Photography 25

**Live site:** [himanshu-photography-25.vercel.app](https://himanshu-photography-25.vercel.app)

The portfolio website for Himanshu Photography 25. Visitors can browse photo galleries by category, watch reels, see services, reviews and FAQs, and send a booking enquiry straight to WhatsApp.

- **Built with:** React 19, Vite, Tailwind CSS 4, Motion (animations) and Lenis (smooth scrolling)
- **Fast media:** a script turns raw photos and videos into small, optimised versions with poster frames
- **Easy to update:** all text and content live in plain data files, so no component needs editing
- **Backend ready:** the site can switch to a content API later by setting one environment variable
- **Hosting:** static site on Vercel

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
