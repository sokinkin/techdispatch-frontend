import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import StatsPanel from "../../components/StatsPanel";
import VisitCard from "../../components/VisitCard";
import VisitModal from "../../components/VisitModal";
import Calendar from "../../components/Calendar";
import SettingsForm from "../../components/SettingsForm";
import ChangePasswordForm from "../../components/ChangePasswordForm";
import AvailabilityManager from "../../components/AvailabilityManager";
import Pagination from "../../components/Pagination";
import { sortVisitsNewestFirst, todaysVisits } from "../../utils/visits";
import { usePagination } from "../../hooks/usePagination";
import {
  getTechnician,
  getVisitsByTechnician,
  updateVisitStatus,
  rescheduleVisit,
  updateTechnician,
} from "../../api/api";
import { getAuth } from "../../auth";
import { useTranslation } from "react-i18next";

const TechnicianDashboard = () => {
  const { t } = useTranslation();
  const auth = getAuth();
  const technicianId = auth?.technicianId;

  const NAV_ITEMS = [
    { key: "list", label: t("nav.list"), icon: "bi-list-task" },
    { key: "calendar", label: t("nav.calendar"), icon: "bi-calendar3" },
    { key: "statistics", label: t("nav.statistics"), icon: "bi-bar-chart-line" },
    { key: "availability", label: t("nav.availability"), icon: "bi-clock-history" },
    { key: "customers", label: t("nav.customers"), icon: "bi-people" },
  ];
  // Pinned to the bottom of the sidebar.
  const BOTTOM_NAV = [{ key: "settings", label: t("nav.settings"), icon: "bi-gear" }];

  const [technician, setTechnician] = useState(null);
  const [visits, setVisits] = useState([]);
  const [activeView, setActiveView] = useState("list");
  const [hideCompleted, setHideCompleted] = useState(false);
  const [editingVisit, setEditingVisit] = useState(null);

  // Load the logged-in technician (name + contact for the Settings view).
  const loadTechnician = () => {
    if (!technicianId) return;
    getTechnician(technicianId)
      .then(setTechnician)
      .catch((e) => console.log("Error loading technician: " + e));
  };
  useEffect(loadTechnician, [technicianId]);

  const loadVisits = () => {
    if (!technicianId) return;
    getVisitsByTechnician(technicianId)
      .then(setVisits)
      .catch((e) => console.log("Error loading visits: " + e));
  };

  useEffect(loadVisits, [technicianId]);

  // Called by a VisitCard button: update on the backend, then refresh the list.
  const onStatusChange = async (id, status) => {
    try {
      await updateVisitStatus(id, status);
      loadVisits();
    } catch (e) {
      console.log("Error updating status: " + e);
    }
  };

  // Persist a calendar drag-and-drop, then refresh the list. Errors (e.g. a
  // double-booking rejected by the backend) propagate so the Calendar can show
  // them and the visit stays where it was.
  const handleReschedule = async (id, newDate) => {
    await rescheduleVisit(id, newDate);
    loadVisits();
  };

  // Save profile changes from the Settings screen, then refresh the technician.
  const handleSaveTechnician = async (values) => {
    await updateTechnician(technicianId, values);
    loadTechnician();
  };

  // "My Customers": no dedicated backend endpoint yet, so we derive the unique
  // customers from the visits we already loaded.
  const myCustomers = [];
  const seen = new Set();
  for (const v of visits) {
    if (v.customerId && !seen.has(v.customerId)) {
      seen.add(v.customerId);
      myCustomers.push({ id: v.customerId, name: v.customerName });
    }
  }

  const activeLabel =
    [...NAV_ITEMS, ...BOTTOM_NAV].find((i) => i.key === activeView)?.label || "";

  const completedCount = visits.filter((v) => v.status === "COMPLETED").length;
  const shownVisits = sortVisitsNewestFirst(visits).filter(
    (v) => !hideCompleted || v.status !== "COMPLETED"
  );
  const todayVisits = todaysVisits(visits);
  const {
    pageItems: pagedVisits,
    page: listPage,
    setPage: setListPage,
    pageCount: listPageCount,
    pageSize: listPageSize,
    setPageSize: setListPageSize,
  } = usePagination(shownVisits, 10);
  const displayName =
    technician ? `${technician.firstName} ${technician.lastName}`.trim() : auth?.displayName || "—";
  const avatarInitial = displayName.charAt(0).toUpperCase();

  return (
    <div className="layout">
      <Sidebar
        title={t("workspace.technician")}
        items={NAV_ITEMS}
        bottomItems={BOTTOM_NAV}
        activeView={activeView}
        onSelect={setActiveView}
      />

      <div className="main">
        <header className="topbar">
          <div>
            <h1 className="page-title">{activeLabel}</h1>
            <p className="page-sub">{t("workspace.technician")}</p>
          </div>

          <div className="role-pick">
            <div className="avatar">{avatarInitial}</div>
            <div>
              <div className="fw-semibold" style={{ lineHeight: 1.15 }}>{displayName}</div>
              <div className="cell-muted small">{auth?.email}</div>
            </div>
          </div>
        </header>

        <div className="content">
          {activeView === "list" && (
            <div className="row g-4">
              {/* Left: today's visits */}
              <div className="col-lg-5">
                <div className="section-title mb-3">
                  <i className="bi bi-sun text-primary"></i>
                  {t("today.title")}
                  <span className="status-pill status-scheduled ms-1">{todayVisits.length}</span>
                </div>
                {todayVisits.length === 0 ? (
                  <div className="empty-state">
                    <i className="bi bi-cup-hot d-block mb-2"></i>
                    <p className="mb-0">{t("today.none")}</p>
                  </div>
                ) : (
                  todayVisits.map((v) => (
                    <VisitCard key={v.id} visit={v} onStatusChange={onStatusChange} onEdit={setEditingVisit} />
                  ))
                )}
              </div>

              {/* Right: the full list of assigned visits */}
              <div className="col-lg-7">
                <div className="list-toolbar">
                  <div className="section-title">
                    <i className="bi bi-list-task text-primary"></i>
                    {t("visitCard.assignedVisits")}
                    <span className="status-pill status-scheduled ms-1">{shownVisits.length}</span>
                  </div>
                  <div className="form-check form-switch m-0">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      role="switch"
                      id="hideDoneTech"
                      checked={hideCompleted}
                      onChange={(e) => setHideCompleted(e.target.checked)}
                    />
                    <label className="form-check-label small" htmlFor="hideDoneTech">
                      {t("visitCard.hideCompleted")}{completedCount ? ` (${completedCount})` : ""}
                    </label>
                  </div>
                </div>
                {visits.length === 0 ? (
                  <div className="empty-state">
                    <i className="bi bi-cup-hot d-block mb-2"></i>
                    <p className="mb-0">{t("visitCard.noVisits")}</p>
                  </div>
                ) : shownVisits.length === 0 ? (
                  <div className="empty-state">
                    <i className="bi bi-check2-circle d-block mb-2"></i>
                    <p className="mb-0">{t("visitCard.allCompleted")}</p>
                  </div>
                ) : (
                  <>
                    {pagedVisits.map((v) => (
                      <VisitCard key={v.id} visit={v} onStatusChange={onStatusChange} onEdit={setEditingVisit} />
                    ))}
                    <Pagination
                      page={listPage}
                      pageCount={listPageCount}
                      onPage={setListPage}
                      pageSize={listPageSize}
                      onPageSize={setListPageSize}
                    />
                  </>
                )}
              </div>
            </div>
          )}

          {activeView === "statistics" && <StatsPanel visits={visits} />}

          {activeView === "customers" && (
            <div className="panel" style={{ maxWidth: 520 }}>
              <div className="section-title">
                <i className="bi bi-people text-primary"></i>
                {t("customers.title")}
              </div>
              {myCustomers.length === 0 ? (
                <p className="cell-muted mb-0">{t("customers.none")}</p>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {myCustomers.map((c) => (
                    <div
                      key={c.id}
                      className="d-flex align-items-center gap-3 p-2 rounded-3"
                      style={{ background: "var(--surface-2)" }}
                    >
                      <div className="avatar">{c.name ? c.name.charAt(0).toUpperCase() : "?"}</div>
                      <span className="fw-semibold">{c.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeView === "calendar" && (
            <Calendar visits={visits} onReschedule={handleReschedule} onEdit={setEditingVisit} />
          )}
          {activeView === "availability" && technicianId && (
            <AvailabilityManager technicianId={technicianId} />
          )}
          {activeView === "settings" && technician && (
            <>
              <SettingsForm
                key={technician.id}
                title={t("settings.accountDetails")}
                fields={[
                  { key: "firstName", label: t("register.firstName") },
                  { key: "lastName", label: t("register.lastName") },
                  { key: "email", label: t("common.email"), type: "email" },
                  { key: "phoneNumber", label: t("common.phone") },
                ]}
                initial={{
                  firstName: technician.firstName || "",
                  lastName: technician.lastName || "",
                  email: technician.email || "",
                  phoneNumber: technician.phoneNumber || "",
                }}
                onSave={handleSaveTechnician}
              />
              <ChangePasswordForm />
            </>
          )}
        </div>
      </div>

      {editingVisit && (
        <VisitModal
          customerId={editingVisit.customerId}
          visit={editingVisit}
          onClose={() => setEditingVisit(null)}
          onSaved={loadVisits}
        />
      )}
    </div>
  );
};

export default TechnicianDashboard;
