import { useState } from "react";

// Shows a customer's locations (in their own box) and a separate box with a
// small form to add a new one.
//  - locations: array of LocationDto
//  - onAdd(values): async; should persist { address, city, description } and resolve
const LocationsManager = ({ locations, onAdd }) => {
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState(null); // null | "saving" | "saved" | "error"
  const [error, setError] = useState("");

  const reset = () => setStatus(null);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!address.trim()) {
      setError("Η διεύθυνση είναι υποχρεωτική.");
      return;
    }
    setStatus("saving");
    try {
      await onAdd({ address, city, description });
      setAddress("");
      setCity("");
      setDescription("");
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div style={{ maxWidth: 560 }}>
      {/* Box 1 — existing locations */}
      <div className="panel">
        <div className="section-title">
          <i className="bi bi-geo-alt text-primary"></i>
          Τοποθεσίες
        </div>

        {!locations || locations.length === 0 ? (
          <p className="cell-muted mb-0">Καμία τοποθεσία ακόμα.</p>
        ) : (
          <div className="d-flex flex-column gap-2">
            {locations.map((loc) => (
              <div
                key={loc.id}
                className="d-flex align-items-start gap-3 p-2 rounded-3"
                style={{ background: "var(--surface-2)" }}
              >
                <div className="avatar"><i className="bi bi-geo-alt-fill"></i></div>
                <div>
                  <div className="fw-semibold">
                    {loc.address}
                    {loc.city ? `, ${loc.city}` : ""}
                  </div>
                  {loc.description && <div className="cell-muted small">{loc.description}</div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Box 2 — add a new location */}
      <div className="panel mt-3">
        <div className="section-title">
          <i className="bi bi-plus-circle text-primary"></i>
          Νέα τοποθεσία
        </div>

        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2">
            <i className="bi bi-exclamation-triangle-fill"></i>
            {error}
          </div>
        )}

        <form onSubmit={submit}>
          <div className="row g-2 mb-2">
            <div className="col-md-7">
              <input
                className="form-control"
                placeholder="Διεύθυνση"
                value={address}
                onChange={(e) => { setAddress(e.target.value); reset(); }}
              />
            </div>
            <div className="col-md-5">
              <input
                className="form-control"
                placeholder="Πόλη"
                value={city}
                onChange={(e) => { setCity(e.target.value); reset(); }}
              />
            </div>
          </div>
          <input
            className="form-control mb-2"
            placeholder="Περιγραφή (προαιρετικό)"
            value={description}
            onChange={(e) => { setDescription(e.target.value); reset(); }}
          />

          <div className="d-flex align-items-center gap-3">
            <button type="submit" className="btn btn-primary" disabled={status === "saving"}>
              <i className="bi bi-plus-lg me-1"></i>
              {status === "saving" ? "Προσθήκη…" : "Προσθήκη"}
            </button>
            {status === "saved" && (
              <span className="text-success fw-semibold">
                <i className="bi bi-check-circle me-1"></i>Προστέθηκε
              </span>
            )}
            {status === "error" && (
              <span className="text-danger fw-semibold">
                <i className="bi bi-exclamation-triangle me-1"></i>Σφάλμα
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default LocationsManager;
