// Tiny auth store backed by localStorage. Holds the AuthResponse we get from
// /auth/login or /auth/register: { token, role, email, customerId,
// technicianId, displayName }.
const KEY = "techdispatch-auth";

export function getAuth() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function setAuth(auth) {
  localStorage.setItem(KEY, JSON.stringify(auth));
}

export function clearAuth() {
  localStorage.removeItem(KEY);
}

export function getToken() {
  return getAuth()?.token || null;
}

// Where this user's dashboard lives.
export function homePathFor(role) {
  return role === "TECHNICIAN" ? "/technician" : "/customer";
}
