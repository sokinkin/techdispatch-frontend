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

## Creating your first visit

A visit needs two things to exist first: a **technician** with working hours and
a **customer** with a location. Starting from an empty database:

1. **Register a technician** — on the Register page switch the role toggle to
   *Technician*, fill in a name, email and password, and create the account.
   You land on the technician dashboard.
2. **Set working hours** — open **Availability** in the sidebar and add one or
   more slots (e.g. Monday 09:00–17:00). Bookings only offer times inside these
   windows, so without this step no time slots will appear.
3. **Register a customer** — log out and register a second account, this time
   with the *Customer* role.
4. **Add a location** — open **Locations** in the sidebar and add an address.
   Every visit happens at one of the customer's locations.
5. **Book the visit** — press **New Visit** (top right), pick the location, the
   technician and a date that falls on one of the technician's working days,
   then choose one of the offered half-hour slots and create it.

The visit now appears in both dashboards, in the list and on the calendar. On
the scheduled day the technician can press **Start** and later **Done** to move
it through its lifecycle. Slots that are already booked show as *booked* in the
time dropdown, and the backend rejects double-bookings as well.

If the backend database still has its seeded demo data, you can skip the
registration steps and log in as `maria@acme.gr` (customer) or
`nikos@techdispatch.gr` (technician) — both use the password `password123`.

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
