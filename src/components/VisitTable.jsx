import { useState } from "react";
import { useTranslation } from "react-i18next";
import StatusBadge from "./StatusBadge";
import Pagination from "./Pagination";
import { sortVisitsNewestFirst } from "../utils/visits";
import { usePagination } from "../hooks/usePagination";

// The customer "List" view: a table of that customer's visits, newest
// first, with an option to hide completed ones. onCancel(id) cancels a
// visit that is still scheduled.
const VisitTable = ({ visits, onEdit, onCancel }) => {
  const { t } = useTranslation();
  const [hideCompleted, setHideCompleted] = useState(false);

  const completedCount = visits.filter((v) => v.status === "COMPLETED").length;
  const shown = sortVisitsNewestFirst(visits).filter(
    (v) => !hideCompleted || v.status !== "COMPLETED"
  );
  const { pageItems, page, setPage, pageCount, pageSize, setPageSize } = usePagination(shown, 10);

  if (visits.length === 0) {
    return (
      <div className="empty-state">
        <i className="bi bi-calendar-x d-block mb-2"></i>
        <p className="mb-0">{t("visitTable.empty")}</p>
      </div>
    );
  }

  return (
    <>
      <div className="list-toolbar">
        <span className="cell-muted small">
          {t("visitTable.count", { count: shown.length })}
        </span>
        <div className="form-check form-switch m-0">
          <input
            className="form-check-input"
            type="checkbox"
            role="switch"
            id="hideDoneCustomer"
            checked={hideCompleted}
            onChange={(e) => setHideCompleted(e.target.checked)}
          />
          <label className="form-check-label small" htmlFor="hideDoneCustomer">
            {t("visitTable.hideCompleted")}{completedCount ? ` (${completedCount})` : ""}
          </label>
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="empty-state">
          <i className="bi bi-check2-circle d-block mb-2"></i>
          <p className="mb-0">{t("visitTable.allCompleted")}</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>{t("visitTable.date")}</th>
                <th>{t("visitTable.description")}</th>
                <th>{t("visitTable.technician")}</th>
                <th>{t("visitTable.location")}</th>
                <th>{t("visitTable.services")}</th>
                <th>{t("visitTable.cost")}</th>
                <th>{t("visitTable.status")}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((visit) => (
                <tr key={visit.id}>
                  <td className="cell-strong">
                    <i className="bi bi-clock text-primary me-2"></i>
                    {visit.date}
                  </td>
                  <td>{visit.description || <span className="cell-muted">—</span>}</td>
                  <td className="cell-muted">
                    <i className="bi bi-person-badge me-1"></i>
                    {visit.technicianName || "—"}
                  </td>
                  <td className="cell-muted">
                    <i className="bi bi-geo-alt me-1"></i>
                    {visit.locationAddress || "—"}
                  </td>
                  <td className="cell-muted">
                    {visit.services
                      ? visit.services
                      : visit.jobNames && visit.jobNames.length > 0
                      ? visit.jobNames.join(", ")
                      : "—"}
                  </td>
                  <td className="cell-muted">
                    {visit.cost != null ? `€${visit.cost.toFixed(2)}` : "—"}
                  </td>
                  <td>
                    <StatusBadge status={visit.status} />
                  </td>
                  <td className="text-end">
                    {onEdit && (
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        title={t("common.edit")}
                        onClick={() => onEdit(visit)}
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                    )}
                    {onCancel && visit.status === "SCHEDULED" && (
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost text-danger"
                        title={t("visitTable.cancel")}
                        onClick={() => onCancel(visit.id)}
                      >
                        <i className="bi bi-x-circle"></i>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination
            page={page}
            pageCount={pageCount}
            onPage={setPage}
            pageSize={pageSize}
            onPageSize={setPageSize}
          />
        </div>
      )}
    </>
  );
};

export default VisitTable;
