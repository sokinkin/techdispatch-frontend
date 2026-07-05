import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import StatusBadge from "./StatusBadge";

// Left-stripe color per status, used by the day-detail panel.
const STRIPE = {
  SCHEDULED: "#3b82f6",
  IN_PROGRESS: "#f59e0b",
  COMPLETED: "#10b981",
  CANCELLED: "#ef4444",
};

// Week view business hours, in half-hour slots.
const START_HOUR = 8;
const END_HOUR = 20;
const SLOTS = (END_HOUR - START_HOUR) * 2; // 24 half-hour rows

const pad = (n) => String(n).padStart(2, "0");

// The visit "date" is a free-form String on the backend. Parse it without
// timezone surprises: handles "YYYY-MM-DD", "YYYY-MM-DD HH:mm" and ISO.
// Returns { date, hasTime } or null if it can't be understood.
function parseVisit(raw) {
  if (!raw) return null;
  const m = String(raw).match(/(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/);
  if (m) {
    const [, y, mo, d, h, mi] = m;
    return {
      date: new Date(+y, +mo - 1, +d, +(h || 0), +(mi || 0)),
      hasTime: h !== undefined,
    };
  }
  const fallback = new Date(raw);
  return isNaN(fallback.getTime()) ? null : { date: fallback, hasTime: true };
}

// Build the String the backend stores. hasTime decides whether a time is kept.
function buildDateString(year, month0, day, h, mi, hasTime) {
  const base = `${year}-${pad(month0 + 1)}-${pad(day)}`;
  return hasTime ? `${base} ${pad(h)}:${pad(mi)}` : base;
}

const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const startOfWeek = (d) => addDays(d, -((d.getDay() + 6) % 7)); // back to Monday

const sameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

// Half-hour slot helpers for the week grid.
const slotTime = (i) => {
  const h = START_HOUR + Math.floor(i / 2);
  const m = (i % 2) * 30;
  return { h, m, label: `${pad(h)}:${pad(m)}` };
};
const timeToSlot = (date) =>
  Math.max(0, Math.min(SLOTS - 1, (date.getHours() - START_HOUR) * 2 + (date.getMinutes() >= 30 ? 1 : 0)));

// A real calendar with Month and Week views. In week view the grid is split
// into half-hour slots, and drag-and-drop sets both the day and the time.
const Calendar = ({ visits, onReschedule, onEdit }) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith("el") ? "el-GR" : "en-US";
  const DOW = t("calendar.dow", { returnObjects: true });
  const timeLabel = (entry) =>
    entry.hasTime
      ? entry.date.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })
      : "";
  const today = new Date();
  const [mode, setMode] = useState("month"); // "month" | "week"
  const [cursor, setCursor] = useState(today);
  const [selectedDay, setSelectedDay] = useState(today.getDate());
  const [drag, setDrag] = useState(null); // the visit being dragged
  const [dragOver, setDragOver] = useState(null); // key of the hovered cell
  const [error, setError] = useState(""); // e.g. a rejected reschedule (double-booking)
  const jumpedRef = useRef(false);

  // Parse every visit's date once per render.
  const parsed = [];
  let unscheduled = 0;
  for (const v of visits) {
    const p = parseVisit(v.date);
    if (p) parsed.push({ visit: v, ...p });
    else unscheduled++;
  }

  // On first data load, if the current month has no visits but others do, jump
  // to the earliest visit's date so something is visible right away.
  useEffect(() => {
    if (jumpedRef.current || parsed.length === 0) return;
    const inCursorMonth = parsed.some(
      (p) =>
        p.date.getFullYear() === cursor.getFullYear() &&
        p.date.getMonth() === cursor.getMonth()
    );
    if (!inCursorMonth) {
      const earliest = parsed.reduce((a, b) => (a.date < b.date ? a : b));
      setCursor(earliest.date);
      setSelectedDay(earliest.date.getDate());
    }
    jumpedRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visits]);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  // ---- drag-and-drop helpers (shared by both views) ----
  const startDrag = (p) =>
    setDrag({ visit: p.visit, h: p.date.getHours(), mi: p.date.getMinutes(), hasTime: p.hasTime });
  const endDrag = () => {
    setDrag(null);
    setDragOver(null);
  };
  const commit = async (newDate) => {
    const moving = drag;
    setDrag(null);
    setDragOver(null);
    if (moving && onReschedule && newDate !== moving.visit.date) {
      try {
        setError("");
        await onReschedule(moving.visit.id, newDate);
      } catch (e) {
        setError(e.message || t("calendar.rescheduleFailed"));
      }
    }
  };

  // A draggable visit block, reused by both views.
  const block = (p) => (
    <div
      key={p.visit.id}
      className={`cal-chip s-${(p.visit.status || "").toLowerCase()}`}
      title={`${timeLabel(p)} ${p.visit.description || ""}`.trim()}
      draggable={!!onReschedule}
      onDragStart={(e) => {
        e.stopPropagation();
        e.dataTransfer.effectAllowed = "move";
        startDrag(p);
      }}
      onDragEnd={endDrag}
    >
      {p.hasTime && <span>{timeLabel(p)} </span>}
      {p.visit.description || p.visit.customerName || t("calendar.visit")}
    </div>
  );

  const navLabel =
    mode === "month"
      ? cursor.toLocaleDateString(locale, { month: "long", year: "numeric" })
      : "";

  const goToday = () => {
    setCursor(today);
    setSelectedDay(today.getDate());
  };
  const goPrev = () => {
    setCursor(mode === "month" ? new Date(year, month - 1, 1) : addDays(cursor, -7));
    setSelectedDay(null);
  };
  const goNext = () => {
    setCursor(mode === "month" ? new Date(year, month + 1, 1) : addDays(cursor, 7));
    setSelectedDay(null);
  };

  // ===================== MONTH VIEW data =====================
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const byDay = {};
  for (const p of parsed) {
    if (p.date.getFullYear() === year && p.date.getMonth() === month) {
      (byDay[p.date.getDate()] ||= []).push(p);
    }
  }
  Object.values(byDay).forEach((list) => list.sort((a, b) => a.date - b.date));

  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  const monthDrop = (day) => {
    if (!drag) return setDragOver(null);
    commit(buildDateString(year, month, day, drag.h, drag.mi, drag.hasTime));
  };

  // ===================== WEEK VIEW data =====================
  const weekStart = startOfWeek(cursor);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const weekTimed = {}; // `${dayIndex}-${slot}` -> [p]
  const weekAllDay = {}; // dayIndex -> [p]
  for (const p of parsed) {
    const di = weekDays.findIndex((d) => sameDay(d, p.date));
    if (di === -1) continue;
    if (p.hasTime) (weekTimed[`${di}-${timeToSlot(p.date)}`] ||= []).push(p);
    else (weekAllDay[di] ||= []).push(p);
  }

  const weekRangeLabel = `${weekDays[0].toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
  })} – ${weekDays[6].toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;

  const slotDrop = (dayDate, slot) => {
    const t = slotTime(slot);
    commit(buildDateString(dayDate.getFullYear(), dayDate.getMonth(), dayDate.getDate(), t.h, t.m, true));
  };
  const allDayDrop = (dayDate) =>
    commit(buildDateString(dayDate.getFullYear(), dayDate.getMonth(), dayDate.getDate(), 0, 0, false));

  // small drop-target prop builders
  const cellDnd = (key, onDropFn) => ({
    className: dragOver === key ? "drag-over" : "",
    onDragOver: (e) => {
      if (drag) {
        e.preventDefault();
        setDragOver(key);
      }
    },
    onDragLeave: () => setDragOver((c) => (c === key ? null : c)),
    onDrop: (e) => {
      e.preventDefault();
      onDropFn();
    },
  });

  // ===================== RENDER =====================
  const selectedVisits = selectedDay ? byDay[selectedDay] || [] : [];
  const selectedDate = selectedDay ? new Date(year, month, selectedDay) : null;

  return (
    <div className="cal-layout">
      <div className="cal-main panel">
        <div className="cal-toolbar">
          <div className="cal-month">{mode === "month" ? navLabel : weekRangeLabel}</div>
          <div className="cal-nav">
            <div className="cal-toggle">
              <button className={mode === "month" ? "active" : ""} onClick={() => setMode("month")}>
                {t("calendar.month")}
              </button>
              <button className={mode === "week" ? "active" : ""} onClick={() => setMode("week")}>
                {t("calendar.week")}
              </button>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={goToday}>
              {t("calendar.today")}
            </button>
            <button className="cal-icon-btn" onClick={goPrev} aria-label="Previous">
              <i className="bi bi-chevron-left"></i>
            </button>
            <button className="cal-icon-btn" onClick={goNext} aria-label="Next">
              <i className="bi bi-chevron-right"></i>
            </button>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger d-flex align-items-center justify-content-between">
            <span>
              <i className="bi bi-exclamation-triangle-fill me-2"></i>
              {error}
            </span>
            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              onClick={() => setError("")}
            ></button>
          </div>
        )}

        {mode === "month" ? (
          <div className="cal-grid">
            {DOW.map((d) => (
              <div className="cal-dow" key={d}>
                {d}
              </div>
            ))}

            {cells.map((day, idx) => {
              if (day === null) return <div className="cal-cell empty" key={idx}></div>;
              const dayDate = new Date(year, month, day);
              const dayVisits = byDay[day] || [];
              const dnd = cellDnd(`m${day}`, () => monthDrop(day));
              return (
                <div
                  key={idx}
                  className={`cal-cell ${sameDay(dayDate, today) ? "today" : ""} ${
                    selectedDay === day ? "selected" : ""
                  } ${dnd.className}`}
                  onClick={() => setSelectedDay(day)}
                  onDragOver={dnd.onDragOver}
                  onDragLeave={dnd.onDragLeave}
                  onDrop={dnd.onDrop}
                >
                  <div className="cal-daynum">{day}</div>
                  {dayVisits.slice(0, 3).map((p) => block(p))}
                  {dayVisits.length > 3 && (
                    <div className="cal-more">{t("calendar.more", { count: dayVisits.length - 3 })}</div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="wk">
            {/* header row */}
            <div className="wk-row wk-head">
              <div className="wk-time-label"></div>
              {weekDays.map((d, i) => (
                <div
                  key={i}
                  className={`wk-cell wk-day-head ${sameDay(d, today) ? "today" : ""}`}
                >
                  <div className="dow">{DOW[i]}</div>
                  <div className="num">{d.getDate()}</div>
                </div>
              ))}
            </div>

            {/* all-day row */}
            <div className="wk-row wk-allday">
              <div className="wk-time-label">{t("calendar.allDay")}</div>
              {weekDays.map((d, i) => {
                const dnd = cellDnd(`a${i}`, () => allDayDrop(d));
                return (
                  <div
                    key={i}
                    className={`wk-cell ${dnd.className}`}
                    onDragOver={dnd.onDragOver}
                    onDragLeave={dnd.onDragLeave}
                    onDrop={dnd.onDrop}
                  >
                    {(weekAllDay[i] || []).map((p) => block(p))}
                  </div>
                );
              })}
            </div>

            {/* half-hour time rows */}
            {Array.from({ length: SLOTS }, (_, s) => (
              <div key={s} className={`wk-row ${s % 2 ? "half" : ""}`}>
                <div className="wk-time-label">{s % 2 === 0 ? slotTime(s).label : ""}</div>
                {weekDays.map((d, i) => {
                  const dnd = cellDnd(`s${i}-${s}`, () => slotDrop(d, s));
                  return (
                    <div
                      key={i}
                      className={`wk-cell wk-slot ${dnd.className}`}
                      onDragOver={dnd.onDragOver}
                      onDragLeave={dnd.onDragLeave}
                      onDrop={dnd.onDrop}
                    >
                      {(weekTimed[`${i}-${s}`] || []).map((p) => block(p))}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        <div className="cal-legend">
          <span><span className="sw" style={{ background: "#3b82f6" }}></span> {t("status.SCHEDULED")}</span>
          <span><span className="sw" style={{ background: "#f59e0b" }}></span> {t("status.IN_PROGRESS")}</span>
          <span><span className="sw" style={{ background: "#10b981" }}></span> {t("status.COMPLETED")}</span>
          <span><span className="sw" style={{ background: "#ef4444" }}></span> {t("status.CANCELLED")}</span>
          {onReschedule && (
            <span className="text-faint">
              <i className="bi bi-arrows-move"></i>{" "}
              {mode === "week" ? t("calendar.dragWeek") : t("calendar.dragMonth")}
            </span>
          )}
          {unscheduled > 0 && (
            <span className="text-faint">
              <i className="bi bi-info-circle"></i> {t("calendar.unrecognized", { count: unscheduled })}
            </span>
          )}
        </div>
      </div>

      {mode === "month" && (
        <div className="cal-side panel">
          {selectedDate ? (
            <>
              <div className="side-day">
                {selectedDate.toLocaleDateString(locale, {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </div>
              <div className="side-sub">
                {t("calendar.visit", { count: selectedVisits.length })}
              </div>

              {selectedVisits.length === 0 ? (
                <p className="cell-muted mb-0">{t("calendar.noVisitsDay")}</p>
              ) : (
                selectedVisits.map((p) => (
                  <div
                    key={p.visit.id}
                    className="side-visit"
                    style={{ "--stripe": STRIPE[p.visit.status] || "#6366f1" }}
                  >
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="sv-time">{timeLabel(p) || "—"}</span>
                      <StatusBadge status={p.visit.status} />
                    </div>
                    {p.visit.description && <div className="mt-1">{p.visit.description}</div>}
                    <div className="sv-row"><i className="bi bi-person-circle"></i>{p.visit.customerName || "—"}</div>
                    <div className="sv-row"><i className="bi bi-geo-alt"></i>{p.visit.locationAddress || "—"}</div>
                    <div className="sv-row"><i className="bi bi-person-badge"></i>{p.visit.technicianName || "—"}</div>
                    {onEdit && (
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost mt-2"
                        onClick={() => onEdit(p.visit)}
                      >
                        <i className="bi bi-pencil me-1"></i>{t("common.edit")}
                      </button>
                    )}
                  </div>
                ))
              )}
            </>
          ) : (
            <div className="empty-state py-4">
              <i className="bi bi-calendar-day d-block mb-2"></i>
              <p className="mb-0">{t("calendar.pickDay")}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Calendar;
