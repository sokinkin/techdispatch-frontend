import { useState } from "react";
import { changePassword } from "../api/api";

// Change the logged-in user's password. Asks for the current password first,
// then the new one (twice). Works for both roles — the backend identifies the
// user from the JWT.
const ChangePasswordForm = () => {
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
      setError("Συμπλήρωσε τον τρέχοντα και τον νέο κωδικό.");
      return;
    }
    if (newPassword.length < 6) {
      setError("Ο νέος κωδικός πρέπει να έχει τουλάχιστον 6 χαρακτήρες.");
      return;
    }
    if (newPassword !== confirm) {
      setError("Οι νέοι κωδικοί δεν ταιριάζουν.");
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
        Αλλαγή κωδικού
      </div>

      {error && (
        <div className="alert alert-danger d-flex align-items-center gap-2">
          <i className="bi bi-exclamation-triangle-fill"></i>
          {error}
        </div>
      )}

      <form onSubmit={submit}>
        <div className="mb-3">
          <div className="field-label">Τρέχων κωδικός</div>
          <input
            type="password"
            className="form-control"
            value={oldPassword}
            onChange={onChange(setOld)}
            autoComplete="current-password"
          />
        </div>
        <div className="mb-3">
          <div className="field-label">Νέος κωδικός</div>
          <input
            type="password"
            className="form-control"
            value={newPassword}
            onChange={onChange(setNew)}
            autoComplete="new-password"
          />
        </div>
        <div className="mb-3">
          <div className="field-label">Επιβεβαίωση νέου κωδικού</div>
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
            {status === "saving" ? "Αλλαγή…" : "Αλλαγή κωδικού"}
          </button>
          {status === "saved" && (
            <span className="text-success fw-semibold">
              <i className="bi bi-check-circle me-1"></i>Ο κωδικός άλλαξε
            </span>
          )}
        </div>
      </form>
    </div>
  );
};

export default ChangePasswordForm;
