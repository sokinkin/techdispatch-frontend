import { useNavigate } from "react-router-dom";
import { getAuth, clearAuth } from "../auth";

// Reusable left navigation shared by both dashboards.
//  - title:       role name shown under the brand
//  - items:       array of { key, label, icon }  (icon = a bootstrap-icons class)
//  - bottomItems: items pinned to the bottom of the sidebar (e.g. Settings)
//  - activeView:  the currently selected key
//  - onSelect:    called with a key when an item is clicked
const Sidebar = ({ title, items, bottomItems = [], activeView, onSelect }) => {
  const navigate = useNavigate();
  const auth = getAuth();

  const logout = () => {
    clearAuth();
    navigate("/login");
  };

  const renderItem = (item) => (
    <button
      key={item.key}
      className={`nav-btn ${activeView === item.key ? "active" : ""}`}
      onClick={() => onSelect(item.key)}
    >
      <i className={`bi ${item.icon}`}></i>
      <span>{item.label}</span>
    </button>
  );

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">
          <i className="bi bi-lightning-charge-fill"></i>
        </div>
        <div>
          <div className="brand-name">TechDispatch</div>
          <div className="brand-tag">{title}</div>
        </div>
      </div>

      <div className="nav-section">Menu</div>
      <nav className="d-flex flex-column gap-1">{items.map(renderItem)}</nav>

      <div className="sidebar-bottom">
        {bottomItems.length > 0 && (
          <nav className="d-flex flex-column gap-1">{bottomItems.map(renderItem)}</nav>
        )}
        <div className="sidebar-footer">
          {auth && (
            <div className="sidebar-user">
              <div className="su-name">{auth.displayName || auth.email}</div>
              <div className="su-mail">{auth.email}</div>
            </div>
          )}
          <button
            type="button"
            onClick={logout}
            className="switch-role"
            style={{ width: "100%", background: "transparent", cursor: "pointer" }}
          >
            <i className="bi bi-box-arrow-right"></i>
            Αποσύνδεση
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
