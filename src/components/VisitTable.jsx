import { useState } from "react";
import StatusBadge from "./StatusBadge";
import { sortVisitsNewestFirst } from "../utils/visits";

// The customer "Λίστα (List)" view: a table of that customer's visits, newest
// first, with an option to hide completed ones.
const VisitTable = ({ visits }) => {
  const [hideCompleted, setHideCompleted] = useState(false);

  if (visits.length === 0) {
    return (
      <div className="empty-state">
        <i className="bi bi-calendar-x d-block mb-2"></i>
        <p className="mb-0">No visits yet for this customer.</p>
      </div>
    );
  }

  const completedCount = visits.filter((v) => v.status === "COMPLETED").length;
  const shown = sortVisitsNewestFirst(visits).filter(
    (v) => !hideCompleted || v.status !== "COMPLETED"
  );

  return (
    <>
      <div className="list-toolbar">
        <span className="cell-muted small">
          {shown.length} {shown.length === 1 ? "επίσκεψη" : "επισκέψεις"}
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
            Απόκρυψη ολοκληρωμένων{completedCount ? ` (${completedCount})` : ""}
          </label>
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="empty-state">
          <i className="bi bi-check2-circle d-block mb-2"></i>
          <p className="mb-0">Όλες οι επισκέψεις είναι ολοκληρωμένες.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Technician</th>
                <th>Location</th>
                <th>Services</th>
                <th>Cost</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((visit) => (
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
};

export default VisitTable;
