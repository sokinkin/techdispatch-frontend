// Helpers for the visit lists.

// Sort visits newest-first by their date string ("YYYY-MM-DD HH:mm"). The
// format is zero-padded and ISO-like, so a plain string compare matches clock
// order; visits with no date sort to the bottom.
export function sortVisitsNewestFirst(visits) {
  return [...visits].sort((a, b) => {
    const da = String(a.date || "");
    const db = String(b.date || "");
    return db < da ? -1 : db > da ? 1 : 0;
  });
}

// True if a stored visit date ("YYYY-MM-DD HH:mm") falls on the current local day.
export function isToday(rawDate) {
  if (!rawDate) return false;
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
  return String(rawDate).slice(0, 10) === today;
}

// Today's visits, earliest first (chronological is more useful for "today").
export function todaysVisits(visits) {
  return visits
    .filter((v) => isToday(v.date))
    .sort((a, b) => String(a.date || "").localeCompare(String(b.date || "")));
}
