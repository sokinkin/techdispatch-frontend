import { useTranslation } from "react-i18next";

// Colored pill for a visit status, with a leading dot. Class names map to the
// .status-* rules in index.css so colors stay consistent everywhere.
const StatusBadge = ({ status }) => {
  const { t } = useTranslation();
  return (
    <span className={`status-pill status-${(status || "").toLowerCase()}`}>
      <span className="dot"></span>
      {status ? t(`status.${status}`) : status}
    </span>
  );
};

export default StatusBadge;
