import { useTranslation } from "react-i18next";
import StatusBadge from "./StatusBadge";
import { isToday } from "../utils/visits";

// Left stripe color per status, set as a CSS variable on the card.
const STRIPE = {
  SCHEDULED: "#3b82f6",
  IN_PROGRESS: "#f59e0b",
  COMPLETED: "#10b981",
  CANCELLED: "#ef4444",
};

// One visit as seen by the technician, with buttons to move it through its
// lifecycle. onStatusChange(id, newStatus) is called when a button is pressed.
const VisitCard = ({ visit, onStatusChange, onEdit }) => {
  const { t } = useTranslation();
  // A visit can only be started on the day it is scheduled for.
  const canStart = visit.status === "SCHEDULED" && isToday(visit.date);

  return (
    <div className="visit-card" style={{ "--stripe": STRIPE[visit.status] || "#6366f1" }}>
      <div className="d-flex justify-content-between align-items-start mb-1">
        <div className="visit-time">
          <i className="bi bi-clock-history text-primary"></i>
          {visit.date}
        </div>
        <StatusBadge status={visit.status} />
      </div>

      <div className="visit-meta mb-1">
        <i className="bi bi-person-circle"></i>
        {visit.customerName}
        <span className="text-faint">•</span>
        <i className="bi bi-geo-alt"></i>
        {visit.locationAddress}
      </div>

      {visit.description && <p className="mb-2">{visit.description}</p>}

      {(visit.services || (visit.jobNames && visit.jobNames.length > 0)) && (
        <p className="small mb-2 cell-muted">
          <i className="bi bi-tools me-1"></i>
          <strong>{t("visitCard.services")}:</strong>{" "}
          {visit.services || visit.jobNames.join(", ")}
        </p>
      )}

      {visit.cost != null && (
        <p className="small mb-2 cell-muted">
          <i className="bi bi-cash-coin me-1"></i>
          <strong>{t("visitCard.cost")}:</strong> €{visit.cost.toFixed(2)}
        </p>
      )}

      {/* Notes panel. Read-only for now: the backend can only update
          status (there's no "save notes" endpoint yet). */}
      <div className="notes-box mb-3">
        <label className="mb-1 d-block">
          <i className="bi bi-chat-left-text me-1"></i> {t("visitCard.notes")}
        </label>
        <textarea
          className="form-control"
          rows="2"
          defaultValue={visit.notes || ""}
          placeholder={t("visitCard.noNotes")}
        />
      </div>

      <div className="d-flex gap-2">
        <button
          className="btn btn-sm btn-outline-warning"
          disabled={!canStart}
          title={
            visit.status === "SCHEDULED" && !isToday(visit.date)
              ? t("visitCard.startNotToday")
              : undefined
          }
          onClick={() => onStatusChange(visit.id, "IN_PROGRESS")}
        >
          <i className="bi bi-play-fill me-1"></i> {t("visitCard.start")}
        </button>
        <button
          className="btn btn-sm btn-success"
          disabled={visit.status === "COMPLETED" || visit.status === "CANCELLED"}
          onClick={() => onStatusChange(visit.id, "COMPLETED")}
        >
          <i className="bi bi-check-lg me-1"></i> {t("visitCard.done")}
        </button>
        <button
          className="btn btn-sm btn-outline-danger"
          disabled={visit.status === "COMPLETED" || visit.status === "CANCELLED"}
          onClick={() => onStatusChange(visit.id, "CANCELLED")}
        >
          <i className="bi bi-x-lg me-1"></i> {t("visitCard.cancel")}
        </button>
        {onEdit && (
          <button
            className="btn btn-sm btn-ghost ms-auto"
            title={t("common.edit")}
            onClick={() => onEdit(visit)}
          >
            <i className="bi bi-pencil"></i>
          </button>
        )}
      </div>
    </div>
  );
};

export default VisitCard;
