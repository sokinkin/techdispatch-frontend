// Central place for every call to the Spring Boot backend.
import { getToken, clearAuth } from "../auth";
import i18n from "../i18n/i18n";

// Base URL of the Spring Boot backend. Read from an environment variable so the
// app can point at different backends per environment; falls back to localhost
// for local development.
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

// Every request goes through here: it attaches the JWT (if we have one) and, on
// a 401, clears the stored login and bounces the user to /login.
async function request(path, options = {}) {
  const token = getToken();
  const headers = { ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (response.status === 401) {
    clearAuth();
    if (!window.location.pathname.startsWith("/login")) {
      window.location.href = "/login";
    }
    throw new Error(i18n.t("session.expired"));
  }
  return response;
}

// GET a path and parse the JSON response.
async function getJson(path) {
  const response = await request(path);
  if (!response.ok) {
    throw new Error(`GET ${path} failed with status ${response.status}`);
  }
  return response.json();
}

// POST/PUT/DELETE with an optional JSON body.
function send(path, method, body) {
  return request(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

// ---------------------------- auth ----------------------------
export async function login(email, password) {
  const response = await send("/auth/login", "POST", { email, password });
  if (!response.ok) {
    if (response.status === 401) throw new Error(i18n.t("session.wrongCredentials"));
    throw new Error(`Login failed with status ${response.status}`);
  }
  return response.json();
}

export async function register(payload) {
  const response = await send("/auth/register", "POST", payload);
  if (!response.ok) {
    if (response.status === 409) throw new Error(i18n.t("session.emailTaken"));
    if (response.status === 400) throw new Error(i18n.t("session.fillRequired"));
    throw new Error(`Register failed with status ${response.status}`);
  }
  return response.json();
}

// Change the logged-in user's password. 403 => the current password was wrong.
export async function changePassword(oldPassword, newPassword) {
  const response = await send("/account/password", "PUT", { oldPassword, newPassword });
  if (!response.ok) {
    if (response.status === 403) throw new Error(i18n.t("session.currentPassWrong"));
    if (response.status === 400)
      throw new Error(i18n.t("session.passMinLength"));
    throw new Error(`Change password failed with status ${response.status}`);
  }
}

// ---------------------------- reads ----------------------------
export const getCustomers = () => getJson("/customer/all");
export const getCustomer = (id) => getJson(`/customer?id=${id}`);
export const getTechnicians = () => getJson("/technician/all");
export const getTechnician = (id) => getJson(`/technician?id=${id}`);
export const getVisitsByCustomer = (customerId) =>
  getJson(`/visit/by-customer?customerId=${customerId}`);
export const getVisitsByTechnician = (technicianId) =>
  getJson(`/visit/by-technician?technicianId=${technicianId}`);
export const getLocationsByCustomer = (customerId) =>
  getJson(`/location/by-customer?customerId=${customerId}`);
export const getAvailabilityByTechnician = (technicianId) =>
  getJson(`/availability/by-technician?technicianId=${technicianId}`);

// ---------------------------- writes ----------------------------
export async function updateVisitStatus(id, status) {
  const response = await send(`/visit/status?id=${id}&status=${status}`, "PUT");
  if (!response.ok) {
    throw new Error(`Updating visit status failed with status ${response.status}`);
  }
  return response.json();
}

export async function updateCustomer(id, data) {
  const response = await send(`/customer?id=${id}`, "PUT", data);
  if (!response.ok) {
    throw new Error(`Updating customer failed with status ${response.status}`);
  }
  return response.json();
}

export async function updateTechnician(id, data) {
  const response = await send(`/technician?id=${id}`, "PUT", data);
  if (!response.ok) {
    throw new Error(`Updating technician failed with status ${response.status}`);
  }
  return response.json();
}

export async function addLocation(customerId, data) {
  const response = await send(`/location/for-customer?customerId=${customerId}`, "POST", data);
  if (!response.ok) {
    throw new Error(`Adding location failed with status ${response.status}`);
  }
  return response.json();
}

export async function addAvailability(technicianId, data) {
  const response = await send(`/availability/for-technician?technicianId=${technicianId}`, "POST", data);
  if (!response.ok) {
    if (response.status === 400)
      throw new Error(i18n.t("session.availabilityHours"));
    throw new Error(`Adding availability failed with status ${response.status}`);
  }
  return response.json();
}

export async function deleteAvailability(id) {
  const response = await send(`/availability?id=${id}`, "DELETE");
  if (!response.ok) {
    if (response.status === 409)
      throw new Error(i18n.t("session.availabilityInUse"));
    throw new Error(`Deleting availability failed with status ${response.status}`);
  }
}

// Move a visit to a new date (calendar drag-and-drop). The date may contain a
// space ("2026-05-28 14:30"), so it must be URL-encoded.
export async function rescheduleVisit(id, date) {
  const response = await send(`/visit/reschedule?id=${id}&date=${encodeURIComponent(date)}`, "PUT");
  if (!response.ok) {
    if (response.status === 409) throw new Error(i18n.t("session.techBusy"));
    throw new Error(`Rescheduling visit failed with status ${response.status}`);
  }
  return response.json();
}

// Create a new visit. For related rows we send an object that only carries the
// id — Hibernate uses it as the foreign key.
export async function createVisit(visit) {
  const response = await send("/visit", "POST", visit);
  if (!response.ok) {
    if (response.status === 409) throw new Error(i18n.t("session.techBusy"));
    throw new Error(`Creating visit failed with status ${response.status}`);
  }
  return response.json();
}

// Update an existing visit's details.
export async function updateVisit(id, visit) {
  const response = await send(`/visit?id=${id}`, "PUT", visit);
  if (!response.ok) {
    if (response.status === 409) throw new Error(i18n.t("session.techBusy"));
    throw new Error(`Updating visit failed with status ${response.status}`);
  }
  return response.json();
}
