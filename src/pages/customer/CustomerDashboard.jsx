import { useEffect, useState } from "react";
import Sidebar from "../../components/Sidebar";
import StatsPanel from "../../components/StatsPanel";
import VisitTable from "../../components/VisitTable";
import Calendar from "../../components/Calendar";
import NewVisitModal from "../../components/NewVisitModal";
import SettingsForm from "../../components/SettingsForm";
import ChangePasswordForm from "../../components/ChangePasswordForm";
import LocationsManager from "../../components/LocationsManager";
import {
  getCustomer,
  getVisitsByCustomer,
  rescheduleVisit,
  updateCustomer,
  addLocation,
} from "../../api/api";
import { getAuth } from "../../auth";

const NAV_ITEMS = [
  { key: "list", label: "Λίστα", icon: "bi-card-list" },
  { key: "calendar", label: "Ημερολόγιο", icon: "bi-calendar3" },
  { key: "statistics", label: "Στατιστικά", icon: "bi-bar-chart-line" },
  { key: "locations", label: "Τοποθεσίες", icon: "bi-geo-alt" },
];

// Pinned to the bottom of the sidebar.
const BOTTOM_NAV = [{ key: "settings", label: "Ρυθμίσεις", icon: "bi-gear" }];

const CustomerDashboard = () => {
  const auth = getAuth();
  const customerId = auth?.customerId;

  const [customer, setCustomer] = useState(null);
  const [visits, setVisits] = useState([]);
  const [activeView, setActiveView] = useState("list");
  const [showModal, setShowModal] = useState(false);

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
        title="Customer workspace"
        items={NAV_ITEMS}
        bottomItems={BOTTOM_NAV}
        activeView={activeView}
        onSelect={setActiveView}
      />

      <div className="main">
        <header className="topbar">
          <div>
            <h1 className="page-title">{activeLabel}</h1>
            <p className="page-sub">Customer workspace</p>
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
              <i className="bi bi-plus-lg me-1"></i> Νέο
            </button>
          </div>
        </header>

        <div className="content">
          {activeView === "list" && <VisitTable visits={visits} />}
          {activeView === "statistics" && <StatsPanel visits={visits} />}
          {activeView === "calendar" && (
            <Calendar visits={visits} onReschedule={handleReschedule} />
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
                title="Στοιχεία λογαριασμού"
                fields={[
                  { key: "name", label: "Όνομα" },
                  { key: "companyName", label: "Εταιρεία" },
                  { key: "email", label: "Email", type: "email" },
                  { key: "phoneNumber", label: "Τηλέφωνο" },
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

      {showModal && (
        <NewVisitModal
          customerId={customerId}
          onClose={() => setShowModal(false)}
          onCreated={loadVisits}
        />
      )}
    </div>
  );
};

export default CustomerDashboard;
