// Colored pill for a visit status, with a leading dot. Class names map to the
// .status-* rules in index.css so colors stay consistent everywhere.
const LABELS = {
  SCHEDULED: "Scheduled",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
};

const StatusBadge = ({ status }) => (
  <span className={`status-pill status-${(status || "").toLowerCase()}`}>
    <span className="dot"></span>
    {LABELS[status] || status}
  </span>
);

export default StatusBadge;
