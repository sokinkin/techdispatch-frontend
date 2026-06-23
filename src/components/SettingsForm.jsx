import { useState } from "react";
import { useTranslation } from "react-i18next";

// A reusable profile/settings form.
//  - title:   heading
//  - fields:  [{ key, label, type? }]
//  - initial: { key: value, ... } the starting values
//  - onSave(values): async; should persist and resolve when done
//
// The parent gives this a `key` (the entity id) so it remounts — and re-seeds
// from `initial` — whenever the selected account changes.
const SettingsForm = ({ title, fields, initial, onSave }) => {
  const { t } = useTranslation();
  const [values, setValues] = useState(initial || {});
  const [status, setStatus] = useState(null); // null | "saving" | "saved" | "error"

  const change = (key, val) => {
    setValues((v) => ({ ...v, [key]: val }));
    setStatus(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    setStatus("saving");
    try {
      await onSave(values);
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="panel" style={{ maxWidth: 560 }}>
      <div className="section-title">
        <i className="bi bi-gear text-primary"></i>
        {title}
      </div>

      <form onSubmit={submit}>
        {fields.map((f) => (
          <div className="mb-3" key={f.key}>
            <div className="field-label">{f.label}</div>
            <input
              className="form-control"
              type={f.type || "text"}
              value={values[f.key] || ""}
              onChange={(e) => change(f.key, e.target.value)}
            />
          </div>
        ))}

        <div className="d-flex align-items-center gap-3 mt-4">
          <button type="submit" className="btn btn-primary" disabled={status === "saving"}>
            {status === "saving" ? t("common.saving") : t("common.save")}
          </button>
          {status === "saved" && (
            <span className="text-success fw-semibold">
              <i className="bi bi-check-circle me-1"></i>{t("common.saved")}
            </span>
          )}
          {status === "error" && (
            <span className="text-danger fw-semibold">
              <i className="bi bi-exclamation-triangle me-1"></i>{t("common.saveError")}
            </span>
          )}
        </div>
      </form>
    </div>
  );
};

export default SettingsForm;
