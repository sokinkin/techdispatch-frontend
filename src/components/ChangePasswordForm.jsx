import { useState } from "react";
import { useTranslation } from "react-i18next";
import { changePassword } from "../api/api";

// Change the logged-in user's password. Asks for the current password first,
// then the new one (twice). Works for both roles — the backend identifies the
// user from the JWT.
const ChangePasswordForm = () => {
  const { t } = useTranslation();
  const [oldPassword, setOld] = useState("");
  const [newPassword, setNew] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState(null); // null | "saving" | "saved"

  const onChange = (setter) => (e) => {
    setter(e.target.value);
    setStatus(null);
    setError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (!oldPassword || !newPassword) {
      setError(t("password.errFill"));
      return;
    }
    if (newPassword.length < 6) {
      setError(t("password.errMinLength"));
      return;
    }
    if (newPassword !== confirm) {
      setError(t("password.errMismatch"));
      return;
    }

    setStatus("saving");
    try {
      await changePassword(oldPassword, newPassword);
      setOld("");
      setNew("");
      setConfirm("");
      setStatus("saved");
    } catch (err) {
      setStatus(null);
      setError(err.message);
    }
  };

  return (
    <div className="panel mt-3" style={{ maxWidth: 560 }}>
      <div className="section-title">
        <i className="bi bi-shield-lock text-primary"></i>
        {t("password.title")}
      </div>

      {error && (
        <div className="alert alert-danger d-flex align-items-center gap-2">
          <i className="bi bi-exclamation-triangle-fill"></i>
          {error}
        </div>
      )}

      <form onSubmit={submit}>
        <div className="mb-3">
          <div className="field-label">{t("password.current")}</div>
          <input
            type="password"
            className="form-control"
            value={oldPassword}
            onChange={onChange(setOld)}
            autoComplete="current-password"
          />
        </div>
        <div className="mb-3">
          <div className="field-label">{t("password.new")}</div>
          <input
            type="password"
            className="form-control"
            value={newPassword}
            onChange={onChange(setNew)}
            autoComplete="new-password"
          />
        </div>
        <div className="mb-3">
          <div className="field-label">{t("password.confirm")}</div>
          <input
            type="password"
            className="form-control"
            value={confirm}
            onChange={onChange(setConfirm)}
            autoComplete="new-password"
          />
        </div>

        <div className="d-flex align-items-center gap-3 mt-4">
          <button type="submit" className="btn btn-primary" disabled={status === "saving"}>
            {status === "saving" ? t("password.changing") : t("password.change")}
          </button>
          {status === "saved" && (
            <span className="text-success fw-semibold">
              <i className="bi bi-check-circle me-1"></i>{t("password.changed")}
            </span>
          )}
        </div>
      </form>
    </div>
  );
};

export default ChangePasswordForm;
