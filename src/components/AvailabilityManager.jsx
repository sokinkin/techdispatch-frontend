import { useState, useEffect } from "react";
import {
  getAvailabilityByTechnician,
  addAvailability,
  deleteAvailability,
} from "../api/api";

// Days in week order, with Greek labels. We store the English key on the
// backend and show the Greek label here.
const DAYS = [
  { key: "MONDAY", label: "Δευτέρα" },
  { key: "TUESDAY", label: "Τρίτη" },
  { key: "WEDNESDAY", label: "Τετάρτη" },
  { key: "THURSDAY", label: "Πέμπτη" },
  { key: "FRIDAY", label: "Παρασκευή" },
  { key: "SATURDAY", label: "Σάββατο" },
  { key: "SUNDAY", label: "Κυριακή" },
];

const labelOf = (key) => DAYS.find((d) => d.key === key)?.label || key;
const orderOf = (key) => DAYS.findIndex((d) => d.key === key);

// Working hours are limited to 08:00–20:00, in half-hour steps. A start can be
// at most 19:30 (something must come after it); an end at least 08:30.
const pad = (n) => String(n).padStart(2, "0");
const buildTimes = (from, to) => {
  const out = [];
  for (let m = from; m <= to; m += 30) out.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
  return out;
};
const START_OPTIONS = buildTimes(8 * 60, 19 * 60 + 30); // 08:00 … 19:30
const END_OPTIONS = buildTimes(8 * 60 + 30, 20 * 60); // 08:30 … 20:00

// Manages a technician's weekly availability: the existing slots live in their
// own box, with a separate box for adding new ones. Loads its own data.
const AvailabilityManager = ({ technicianId }) => {
  const [slots, setSlots] = useState([]);
  const [day, setDay] = useState("MONDAY");
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("17:00");
  const [error, setError] = useState(""); // add-form validation / save error
  const [removeError, setRemoveError] = useState(""); // a blocked deletion
  const [status, setStatus] = useState(null); // null | "saving" | "saved" | "error"

  const load = () => {
    getAvailabilityByTechnician(technicianId)
      .then(setSlots)
      .catch((e) => console.log("Error loading availability: " + e));
  };

  useEffect(() => {
    if (technicianId) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [technicianId]);

  // Sort by day order, then by start time.
  const sorted = [...slots].sort(
    (a, b) =>
      orderOf(a.dayOfWeek) - orderOf(b.dayOfWeek) ||
      (a.startTime || "").localeCompare(b.startTime || "")
  );

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!start || !end) {
      setError("Συμπλήρωσε ώρα έναρξης και λήξης.");
      return;
    }
    if (start >= end) {
      setError("Η ώρα έναρξης πρέπει να είναι πριν τη λήξη.");
      return;
    }
    setStatus("saving");
    try {
      const fresh = await addAvailability(technicianId, {
        dayOfWeek: day,
        startTime: start,
        endTime: end,
      });
      setSlots(fresh);
      setStatus("saved");
    } catch (e) {
      setStatus("error");
      setError(e.message);
    }
  };

  const remove = async (id) => {
    setRemoveError("");
    try {
      await deleteAvailability(id);
      load();
    } catch (e) {
      setRemoveError(e.message);
    }
  };

  return (
    <div style={{ maxWidth: 620 }}>
      {/* Box 1 — existing slots */}
      <div className="panel">
        <div className="section-title">
          <i className="bi bi-clock-history text-primary"></i>
          Ωράριο εργασίας
        </div>

        {removeError && (
          <div className="alert alert-danger d-flex align-items-center gap-2">
            <i className="bi bi-exclamation-triangle-fill"></i>
            {removeError}
          </div>
        )}

        {sorted.length === 0 ? (
          <p className="cell-muted mb-0">Δεν έχει οριστεί διαθεσιμότητα ακόμα.</p>
        ) : (
          <div className="d-flex flex-column gap-2">
            {sorted.map((s) => (
              <div
                key={s.id}
                className="d-flex align-items-center justify-content-between p-2 rounded-3"
                style={{ background: "var(--surface-2)" }}
              >
                <div className="d-flex align-items-center gap-3">
                  <span
                    style={{
                      background: "var(--primary-soft)",
                      color: "var(--primary-dark)",
                      fontWeight: 700,
                      padding: "4px 12px",
                      borderRadius: 999,
                      fontSize: "0.8rem",
                      minWidth: 100,
                      textAlign: "center",
                    }}
                  >
                    {labelOf(s.dayOfWeek)}
                  </span>
                  <span className="fw-semibold">
                    <i className="bi bi-clock me-1"></i>
                    {s.startTime} – {s.endTime}
                  </span>
                </div>
                <button
                  className="btn btn-sm btn-ghost"
                  onClick={() => remove(s.id)}
                  title="Διαγραφή"
                >
                  <i className="bi bi-trash"></i>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Box 2 — add a new slot */}
      <div className="panel mt-3">
        <div className="section-title">
          <i className="bi bi-plus-circle text-primary"></i>
          Νέο διάστημα
        </div>

        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2">
            <i className="bi bi-exclamation-triangle-fill"></i>
            {error}
          </div>
        )}

        <form onSubmit={submit}>
          <div className="row g-2 align-items-end">
            <div className="col-md-4">
              <div className="field-label">Ημέρα</div>
              <select
                className="form-select"
                value={day}
                onChange={(e) => { setDay(e.target.value); setStatus(null); }}
              >
                {DAYS.map((d) => (
                  <option key={d.key} value={d.key}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <div className="field-label">Από</div>
              <select
                className="form-select"
                value={start}
                onChange={(e) => { setStart(e.target.value); setStatus(null); }}
              >
                {START_OPTIONS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <div className="field-label">Έως</div>
              <select
                className="form-select"
                value={end}
                onChange={(e) => { setEnd(e.target.value); setStatus(null); }}
              >
                {END_OPTIONS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="col-md-2">
              <button type="submit" className="btn btn-primary w-100" disabled={status === "saving"}>
                <i className="bi bi-plus-lg"></i>
              </button>
            </div>
          </div>
        </form>

        {status === "saved" && (
          <span className="text-success fw-semibold d-inline-block mt-3">
            <i className="bi bi-check-circle me-1"></i>Αποθηκεύτηκε
          </span>
        )}
        {status === "error" && (
          <span className="text-danger fw-semibold d-inline-block mt-3">
            <i className="bi bi-exclamation-triangle me-1"></i>Σφάλμα αποθήκευσης
          </span>
        )}
      </div>
    </div>
  );
};

export default AvailabilityManager;
