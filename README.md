# TechDispatch — Frontend

React + Vite single-page app for **TechDispatch**, a platform for scheduling and
managing technician visits. This is the web client; it talks to the
[Spring Boot backend](https://github.com/sokinkin/techdispatch-backend) over a REST API.

## Features

- **JWT authentication** with login and registration
- **Role-based dashboards** — separate views for `CUSTOMER` and `TECHNICIAN`
- **Protected routes** — unauthenticated users are redirected to login, and each
  dashboard is guarded by the required role
- **Visit management** — create, view, and track the status of technician visits
- **Technician availability** management and a calendar view
- Built with **React Router**, **Bootstrap 5**, and **Bootstrap Icons**

## Tech stack

| | |
|---|---|
| Framework | React 19 |
| Build tool | Vite 6 |
| Routing | React Router 7 |
| Styling | Bootstrap 5 |
| Linting | ESLint 9 |

## Getting started

```bash
# install dependencies
npm install

# start the dev server (http://localhost:5173)
npm run dev
```

The app expects the backend to be running at `http://localhost:8080` by default.

### Configuration

The backend URL is read from the `VITE_API_BASE_URL` environment variable.
Copy `.env.example` to `.env` to override it (the default works for local dev):

```bash
cp .env.example .env
```

## Available scripts

| Script | Description |
|---|---|
| `npm run dev` | Start the Vite dev server with HMR |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint over the project |

## Project structure

```
src/
  api/         API client — every call to the Spring Boot backend
  auth.js      Auth helpers (token storage, role-based home paths)
  components/  Reusable UI (Sidebar, Calendar, VisitTable, modals, …)
  pages/       Login, Register, and the customer/technician dashboards
  utils/       Shared helpers
```
