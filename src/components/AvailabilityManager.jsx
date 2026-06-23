import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  getAvailabilityByTechnician,
  addAvailability,
  deleteAvailability,
} from "../api/api";

// Days in week order. We store the English key on the backend and translate the
// label for display (see the `days.*` keys in the locale files).
const DAY_KEYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];

const orderOf = (key) => DAY_KEYS.indexOf(key);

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
  const { t } = useTranslation();
  const dayLabel = (key) => t(`days.${key}`);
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
      setError(t("availability.errFill"));
      return;
    }
    if (start >= end) {
      setError(t("availability.errOrder"));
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
          {t("availability.title")}
        </div>

        {removeError && (
          <div className="alert alert-danger d-flex align-items-center gap-2">
            <i className="bi bi-exclamation-triangle-fill"></i>
            {removeError}
          </div>
        )}

        {sorted.length === 0 ? (
          <p className="cell-muted mb-0">{t("availability.none")}</p>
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
                    {dayLabel(s.dayOfWeek)}
                  </span>
                  <span className="fw-semibold">
                    <i className="bi bi-clock me-1"></i>
                    {s.startTime} – {s.endTime}
                  </span>
                </div>
                <button
                  className="btn btn-sm btn-ghost"
                  onClick={() => remove(s.id)}
                  title={t("common.delete")}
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
          {t("availability.newTitle")}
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
              <div className="field-label">{t("availability.day")}</div>
              <select
                className="form-select"
                value={day}
                onChange={(e) => { setDay(e.target.value); setStatus(null); }}
              >
                {DAY_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {dayLabel(key)}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-3">
              <div className="field-label">{t("availability.from")}</div>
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
              <div className="field-label">{t("availability.to")}</div>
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
            <i className="bi bi-check-circle me-1"></i>{t("common.saved")}
          </span>
        )}
        {status === "error" && (
          <span className="text-danger fw-semibold d-inline-block mt-3">
            <i className="bi bi-exclamation-triangle me-1"></i>{t("common.saveError")}
          </span>
        )}
      </div>
    </div>
  );
};

export default AvailabilityManager;
