// A friendly "this screen is not built yet" panel for views we haven't wired.
const Placeholder = ({ title, note, icon }) => (
  <div className="empty-state">
    <i className={`bi ${icon || "bi-cone-striped"} d-block mb-2`}></i>
    <h4 className="mb-1" style={{ color: "var(--text-muted)" }}>{title}</h4>
    <p className="mb-0">{note || "Coming soon."}</p>
  </div>
);

export default Placeholder;
