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
