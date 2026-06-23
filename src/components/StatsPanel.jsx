import { useTranslation } from "react-i18next";

// Counts the visits by status — pure client-side math over the visits we already
// loaded. Rendered as a row of gradient-accented stat cards.
const StatsPanel = ({ visits }) => {
  const { t } = useTranslation();
  const countByStatus = (status) =>
    visits.filter((v) => v.status === status).length;

  const cards = [
    {
      label: t("stats.total"),
      value: visits.length,
      icon: "bi-calendar-check",
      grad: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    },
    {
      label: t("stats.scheduled"),
      value: countByStatus("SCHEDULED"),
      icon: "bi-calendar-event",
      grad: "linear-gradient(135deg, #3b82f6, #60a5fa)",
    },
    {
      label: t("stats.inProgress"),
      value: countByStatus("IN_PROGRESS"),
      icon: "bi-hourglass-split",
      grad: "linear-gradient(135deg, #f59e0b, #fbbf24)",
    },
    {
      label: t("stats.completed"),
      value: countByStatus("COMPLETED"),
      icon: "bi-check2-circle",
      grad: "linear-gradient(135deg, #10b981, #34d399)",
    },
  ];

  return (
    <div className="row g-3">
      {cards.map((card, i) => (
        <div className="col-6 col-xl-3" key={card.label}>
          <div className="stat-card" style={{ animationDelay: `${i * 0.06}s` }}>
            <div className="stat-icon" style={{ background: card.grad }}>
              <i className={`bi ${card.icon}`}></i>
            </div>
            <div className="stat-value">{card.value}</div>
            <div className="stat-label">{card.label}</div>
            <i className={`bi ${card.icon} spark`}></i>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsPanel;
