import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import StatsPanel from "../../components/StatsPanel";
import VisitTable from "../../components/VisitTable";
import Calendar from "../../components/Calendar";
import VisitModal from "../../components/VisitModal";
import SettingsForm from "../../components/SettingsForm";
import ChangePasswordForm from "../../components/ChangePasswordForm";
import LocationsManager from "../../components/LocationsManager";
import {
  getCustomer,
  getVisitsByCustomer,
  rescheduleVisit,
  updateCustomer,
  updateVisitStatus,
  addLocation,
} from "../../api/api";
import { getAuth } from "../../auth";
import { useTranslation } from "react-i18next";

const CustomerDashboard = () => {
  const { t } = useTranslation();
  const auth = getAuth();
  const customerId = auth?.customerId;

  const NAV_ITEMS = [
    { key: "list", label: t("nav.list"), icon: "bi-card-list" },
    { key: "calendar", label: t("nav.calendar"), icon: "bi-calendar3" },
    { key: "statistics", label: t("nav.statistics"), icon: "bi-bar-chart-line" },
    { key: "locations", label: t("nav.locations"), icon: "bi-geo-alt" },
  ];
  // Pinned to the bottom of the sidebar.
  const BOTTOM_NAV = [{ key: "settings", label: t("nav.settings"), icon: "bi-gear" }];

  const [customer, setCustomer] = useState(null);
  const [visits, setVisits] = useState([]);
  const [activeView, setActiveView] = useState("list");
  const [showModal, setShowModal] = useState(false);
  const [editingVisit, setEditingVisit] = useState(null);

  // Load the logged-in customer (name + locations for the Settings/Locations views).
  const loadCustomer = () => {
    if (!customerId) return;
    getCustomer(customerId)
      .then(setCustomer)
      .catch((e) => console.log("Error loading customer: " + e));
  };
  useEffect(loadCustomer, [customerId]);

  // Reload this customer's visits. Reused by the modal after a create.
  const loadVisits = () => {
    if (!customerId) return;
    getVisitsByCustomer(customerId)
      .then(setVisits)
      .catch((e) => console.log("Error loading visits: " + e));
  };

  useEffect(loadVisits, [customerId]);

  // Persist a calendar drag-and-drop, then refresh the list. Errors (e.g. a
  // double-booking rejected by the backend) propagate so the Calendar can show
  // them and the visit stays where it was.
  const handleReschedule = async (id, newDate) => {
    await rescheduleVisit(id, newDate);
    loadVisits();
  };

  // Cancel a still-scheduled visit from the list, then refresh.
  const handleCancel = async (id) => {
    try {
      await updateVisitStatus(id, "CANCELLED");
      loadVisits();
    } catch (e) {
      console.log("Error cancelling visit: " + e);
    }
  };

  // Save profile changes from the Settings screen, then refresh the customer.
  const handleSaveCustomer = async (values) => {
    await updateCustomer(customerId, values);
    loadCustomer();
  };

  // Add a new location, then refresh so the customer's locations list updates.
  const handleAddLocation = async (values) => {
    await addLocation(customerId, values);
    loadCustomer();
  };

  const activeLabel =
    [...NAV_ITEMS, ...BOTTOM_NAV].find((i) => i.key === activeView)?.label || "";
  const displayName = customer?.name || auth?.displayName || "—";
  const avatarInitial = displayName.charAt(0).toUpperCase();

  return (
    <div className="layout">
      <Sidebar
        title={t("workspace.customer")}
        items={NAV_ITEMS}
        bottomItems={BOTTOM_NAV}
        activeView={activeView}
        onSelect={setActiveView}
      />

      <div className="main">
        <header className="topbar">
          <div>
            <h1 className="page-title">{activeLabel}</h1>
            <p className="page-sub">{t("workspace.customer")}</p>
          </div>

          <div className="d-flex align-items-center gap-3">
            <div className="role-pick">
              <div className="avatar">{avatarInitial}</div>
              <div>
                <div className="fw-semibold" style={{ lineHeight: 1.15 }}>{displayName}</div>
                <div className="cell-muted small">{auth?.email}</div>
              </div>
            </div>

            <button
              className="btn btn-primary"
              disabled={!customerId}
              onClick={() => setShowModal(true)}
            >
              <i className="bi bi-plus-lg me-1"></i> {t("newVisit.title")}
            </button>
          </div>
        </header>

        <div className="content">
          {activeView === "list" && (
            <VisitTable visits={visits} onEdit={setEditingVisit} onCancel={handleCancel} />
          )}
          {activeView === "statistics" && <StatsPanel visits={visits} />}
          {activeView === "calendar" && (
            <Calendar visits={visits} onReschedule={handleReschedule} onEdit={setEditingVisit} />
          )}
          {activeView === "locations" && customer && (
            <LocationsManager
              locations={customer.locations}
              onAdd={handleAddLocation}
            />
          )}
          {activeView === "settings" && customer && (
            <>
              <SettingsForm
                key={customer.id}
                title={t("settings.accountDetails")}
                fields={[
                  { key: "name", label: t("common.name") },
                  { key: "companyName", label: t("common.company") },
                  { key: "email", label: t("common.email"), type: "email" },
                  { key: "phoneNumber", label: t("common.phone") },
                ]}
                initial={{
                  name: customer.name || "",
                  companyName: customer.companyName || "",
                  email: customer.email || "",
                  phoneNumber: customer.phoneNumber || "",
                }}
                onSave={handleSaveCustomer}
              />
              <ChangePasswordForm />
            </>
          )}
        </div>
      </div>

      {(showModal || editingVisit) && (
        <VisitModal
          customerId={editingVisit ? editingVisit.customerId : customerId}
          visit={editingVisit}
          onClose={() => {
            setShowModal(false);
            setEditingVisit(null);
          }}
          onSaved={loadVisits}
        />
      )}
    </div>
  );
};

export default CustomerDashboard;
