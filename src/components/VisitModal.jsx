import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  getLocationsByCustomer,
  getTechnicians,
  getAvailabilityByTechnician,
  getVisitsByTechnician,
  createVisit,
  updateVisit,
} from "../api/api";

// JS getDay() index (0 = Sunday) → the availability day key we store.
const DAY_KEYS = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

const pad = (n) => String(n).padStart(2, "0");
const toMinutes = (t) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
const fromMinutes = (mins) => `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;

// Half-hour start times within [start, end), e.g. "09:00".."16:30" for 09:00-17:00.
function halfHourRange(start, end) {
  const out = [];
  for (let m = toMinutes(start); m < toMinutes(end); m += 30) out.push(fromMinutes(m));
  return out;
}

// Split a stored visit date ("2026-05-27 14:30") into its date and time parts,
// so we can tell which half-hour slots a technician is already booked for.
function splitDate(raw) {
  const m = String(raw || "").match(/(\d{4}-\d{2}-\d{2})(?:[ T](\d{2}:\d{2}))?/);
  return m ? { date: m[1], time: m[2] || "" } : null;
}

// Today's date as "YYYY-MM-DD" in local time, for the date picker's `min`.
const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// True if the chosen "YYYY-MM-DD" + "HH:mm" is before the current moment.
function isPast(dateStr, timeStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm) < new Date();
}

// The Visit form, shown as a styled Bootstrap modal. Handles both creating a
// new visit and editing an existing one.
//  - customerId: whose locations to offer in the dropdown
//  - visit:      when provided, the modal edits this visit (pre-filled) instead
//                of creating a new one
//  - onClose():  close the modal without saving
//  - onSaved():  called after a successful create/update, so the parent refreshes
const VisitModal = ({ customerId, visit, onClose, onSaved }) => {
  const { t } = useTranslation();
  const isEdit = !!visit;
  const initial = visit ? splitDate(visit.date) : null;
  const firstRun = useRef(true);

  const [locations, setLocations] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [availability, setAvailability] = useState([]); // selected technician's slots
  const [techVisits, setTechVisits] = useState([]); // selected technician's existing visits

  const [locationId, setLocationId] = useState(visit?.locationId ? String(visit.locationId) : "");
  const [technicianId, setTechnicianId] = useState(visit?.technicianId ? String(visit.technicianId) : "");
  const [dateValue, setDateValue] = useState(initial?.date || ""); // YYYY-MM-DD from the date picker
  const [timeValue, setTimeValue] = useState(initial?.time || ""); // HH:mm from the (filtered) dropdown
  const [description, setDescription] = useState(visit?.description || "");
  const [services, setServices] = useState(visit?.services || "");
  const [cost, setCost] = useState(visit?.cost != null ? String(visit.cost) : "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Load locations + technicians when the modal opens.
  useEffect(() => {
    const load = async () => {
      try {
        const [locs, techs] = await Promise.all([
          getLocationsByCustomer(customerId),
          getTechnicians(),
        ]);
        setLocations(locs);
        setTechnicians(techs);
      } catch (e) {
        setError(t("newVisit.errLoad", { msg: e.message }));
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerId]);

  // Load the selected technician's availability + existing visits (so we can
  // both filter to working hours and grey out already-booked slots). Also reset
  // the chosen time.
  useEffect(() => {
    // Don't wipe the pre-filled time on the initial mount (matters when editing).
    if (!firstRun.current) setTimeValue("");
    if (!technicianId) {
      setAvailability([]);
      setTechVisits([]);
      return;
    }
    getAvailabilityByTechnician(technicianId)
      .then(setAvailability)
      .catch(() => setAvailability([]));
    getVisitsByTechnician(technicianId)
      .then(setTechVisits)
      .catch(() => setTechVisits([]));
  }, [technicianId]);

  // Changing the date also invalidates the chosen time (except on first mount).
  useEffect(() => {
    if (!firstRun.current) setTimeValue("");
    firstRun.current = false;
  }, [dateValue]);

  // Which weekday is the chosen date? (parsed locally to avoid timezone shift)
  let dayKey = null;
  if (dateValue) {
    const [y, m, d] = dateValue.split("-").map(Number);
    dayKey = DAY_KEYS[new Date(y, m - 1, d).getDay()];
  }

  // The technician's availability windows for that weekday, turned into
  // half-hour start times.
  const daySlots = dayKey ? availability.filter((a) => a.dayOfWeek === dayKey) : [];
  const slotTimes = [...new Set(daySlots.flatMap((s) => halfHourRange(s.startTime, s.endTime)))];
  // When editing, keep the visit's current time selectable even if it falls
  // outside the technician's current availability windows.
  if (isEdit && timeValue && !slotTimes.includes(timeValue)) slotTimes.push(timeValue);
  const timeOptions = slotTimes.sort();

  // Times the technician is already booked for on the chosen date — excluding the
  // visit being edited, so its own slot isn't shown as taken.
  const bookedTimes = new Set(
    dateValue
      ? techVisits
          .filter((v) => !isEdit || v.id !== visit.id)
          .map((v) => splitDate(v.date))
          .filter((p) => p && p.date === dateValue && p.time)
          .map((p) => p.time)
      : []
  );

  const readyForTime = technicianId && dateValue;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!locationId || !technicianId || !dateValue || !timeValue) {
      setError(t("newVisit.errFill"));
      return;
    }

    if (isPast(dateValue, timeValue)) {
      setError(t("newVisit.errPast"));
      return;
    }

    if (cost !== "" && Number(cost) < 0) {
      setError(t("newVisit.errNegativeCost"));
      return;
    }

    setSaving(true);
    const payload = {
      date: `${dateValue} ${timeValue}`,
      description,
      services,
      cost: cost === "" ? null : Number(cost),
      technician: { id: Number(technicianId) },
      location: { id: Number(locationId) },
    };
    try {
      if (isEdit) {
        await updateVisit(visit.id, payload);
      } else {
        await createVisit({ ...payload, status: "SCHEDULED", notes: "" });
      }
      onSaved();
      onClose();
    } catch (e) {
      setError(t(isEdit ? "editVisit.errSave" : "newVisit.errCreate", { msg: e.message }));
      setSaving(false);
    }
  };

  // Helper line under the Time field.
  let timeHint = null;
  if (readyForTime) {
    timeHint =
      daySlots.length === 0 ? (
        <span className="text-danger">
          <i className="bi bi-exclamation-circle me-1"></i>
          {t("newVisit.notAvailableThatDay")}
        </span>
      ) : (
        <span className="text-muted">
          <i className="bi bi-clock me-1"></i>
          {t("newVisit.available", {
            ranges: daySlots.map((s) => `${s.startTime}–${s.endTime}`).join(", "),
          })}
        </span>
      );
  }

  return (
    <>
      <div className="modal-backdrop fade show"></div>

      <div className="modal fade show" style={{ display: "block" }} tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <form onSubmit={onSubmit}>
              <div className="modal-header">
                <h5 className="modal-title">
                  <i className="bi bi-calendar-plus me-2"></i>
                  {t(isEdit ? "editVisit.title" : "newVisit.title")}
                </h5>
                <button type="button" className="btn-close" onClick={onClose}></button>
              </div>

              <div className="modal-body">
                {error && (
                  <div className="alert alert-danger d-flex align-items-center gap-2">
                    <i className="bi bi-exclamation-triangle-fill"></i>
                    {error}
                  </div>
                )}

                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <div className="field-label">{t("newVisit.location")}</div>
                    <select
                      className="form-select"
                      value={locationId}
                      onChange={(e) => setLocationId(e.target.value)}
                    >
                      <option value="">{t("newVisit.choose")}</option>
                      {locations.map((loc) => (
                        <option key={loc.id} value={loc.id}>
                          {loc.address}
                          {loc.city ? `, ${loc.city}` : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-6">
                    <div className="field-label">{t("newVisit.technician")}</div>
                    <select
                      className="form-select"
                      value={technicianId}
                      onChange={(e) => setTechnicianId(e.target.value)}
                    >
                      <option value="">{t("newVisit.choose")}</option>
                      {technicians.map((tech) => (
                        <option key={tech.id} value={tech.id}>
                          {tech.firstName} {tech.lastName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <div className="field-label">{t("newVisit.date")}</div>
                    <input
                      type="date"
                      className="form-control"
                      min={todayStr()}
                      value={dateValue}
                      onChange={(e) => setDateValue(e.target.value)}
                    />
                  </div>
                  <div className="col-md-6">
                    <div className="field-label">{t("newVisit.time")}</div>
                    <select
                      className="form-select"
                      value={timeValue}
                      onChange={(e) => setTimeValue(e.target.value)}
                      disabled={!readyForTime || timeOptions.length === 0}
                    >
                      <option value="">
                        {!readyForTime
                          ? t("newVisit.pickTechDate")
                          : timeOptions.length === 0
                          ? t("newVisit.notAvailable")
                          : t("newVisit.timePlaceholder")}
                      </option>
                      {timeOptions.map((time) => {
                        const taken = bookedTimes.has(time);
                        return (
                          <option key={time} value={time} disabled={taken}>
                            {time}
                            {taken ? ` — ${t("newVisit.booked")}` : ""}
                          </option>
                        );
                      })}
                    </select>
                    {timeHint && <div className="small mt-1">{timeHint}</div>}
                  </div>
                </div>

                <div className="mb-3">
                  <div className="field-label">{t("newVisit.description")}</div>
                  <textarea
                    className="form-control"
                    rows="2"
                    placeholder={t("newVisit.descriptionPlaceholder")}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div className="row g-3">
                  <div className="col-md-6">
                    <div className="field-label">{t("newVisit.services")}</div>
                    <input
                      className="form-control"
                      placeholder={t("newVisit.servicesPlaceholder")}
                      value={services}
                      onChange={(e) => setServices(e.target.value)}
                    />
                  </div>
                  <div className="col-md-6">
                    <div className="field-label">{t("newVisit.cost")}</div>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="form-control"
                      placeholder="0.00"
                      value={cost}
                      onChange={(e) => setCost(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={onClose}>
                  {t("newVisit.cancel")}
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving
                    ? t(isEdit ? "editVisit.saving" : "newVisit.saving")
                    : t(isEdit ? "editVisit.save" : "newVisit.save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default VisitModal;
