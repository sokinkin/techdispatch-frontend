import { useState } from "react";
import { useTranslation } from "react-i18next";

// Shows a customer's locations (in their own box) and a separate box with a
// small form to add a new one.
//  - locations: array of LocationDto
//  - onAdd(values): async; should persist { address, city, description } and resolve
const LocationsManager = ({ locations, onAdd }) => {
  const { t } = useTranslation();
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
      setError(t("locations.errAddressRequired"));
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
          {t("locations.title")}
        </div>

        {!locations || locations.length === 0 ? (
          <p className="cell-muted mb-0">{t("locations.none")}</p>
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
          {t("locations.newTitle")}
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
                placeholder={t("locations.address")}
                value={address}
                onChange={(e) => { setAddress(e.target.value); reset(); }}
              />
            </div>
            <div className="col-md-5">
              <input
                className="form-control"
                placeholder={t("locations.city")}
                value={city}
                onChange={(e) => { setCity(e.target.value); reset(); }}
              />
            </div>
          </div>
          <input
            className="form-control mb-2"
            placeholder={t("locations.descriptionOptional")}
            value={description}
            onChange={(e) => { setDescription(e.target.value); reset(); }}
          />

          <div className="d-flex align-items-center gap-3">
            <button type="submit" className="btn btn-primary" disabled={status === "saving"}>
              <i className="bi bi-plus-lg me-1"></i>
              {status === "saving" ? t("common.adding") : t("common.add")}
            </button>
            {status === "saved" && (
              <span className="text-success fw-semibold">
                <i className="bi bi-check-circle me-1"></i>{t("common.added")}
              </span>
            )}
            {status === "error" && (
              <span className="text-danger fw-semibold">
                <i className="bi bi-exclamation-triangle me-1"></i>{t("common.error")}
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default LocationsManager;
