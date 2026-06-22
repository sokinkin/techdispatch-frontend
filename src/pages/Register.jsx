import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { register as apiRegister } from "../api/api";
import { setAuth, homePathFor } from "../auth";

const Register = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState("CUSTOMER");
  const [form, setForm] = useState({
    name: "",
    companyName: "",
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.email || !form.password) {
      setError("Email και κωδικός είναι υποχρεωτικά.");
      return;
    }
    if (role === "CUSTOMER" && !form.name.trim()) {
      setError("Συμπλήρωσε το όνομά σου.");
      return;
    }
    if (role === "TECHNICIAN" && (!form.firstName.trim() || !form.lastName.trim())) {
      setError("Συμπλήρωσε όνομα και επώνυμο.");
      return;
    }

    setBusy(true);
    try {
      const auth = await apiRegister({ role, ...form });
      setAuth(auth);
      navigate(homePathFor(auth.role));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="brand-mark">
            <i className="bi bi-lightning-charge-fill"></i>
          </div>
          <span style={{ fontWeight: 800, fontSize: "1.15rem" }}>TechDispatch</span>
        </div>
        <h1 className="auth-title">Δημιουργία λογαριασμού</h1>
        <p className="auth-sub">Διάλεξε τον ρόλο σου και ξεκίνα</p>

        <div className="role-toggle">
          <button
            type="button"
            className={role === "CUSTOMER" ? "active" : ""}
            onClick={() => setRole("CUSTOMER")}
          >
            <i className="bi bi-person-fill"></i> Πελάτης
          </button>
          <button
            type="button"
            className={role === "TECHNICIAN" ? "active" : ""}
            onClick={() => setRole("TECHNICIAN")}
          >
            <i className="bi bi-tools"></i> Τεχνικός
          </button>
        </div>

        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2">
            <i className="bi bi-exclamation-triangle-fill"></i>
            {error}
          </div>
        )}

        <form onSubmit={submit}>
          {role === "CUSTOMER" ? (
            <div className="row g-2 mb-2">
              <div className="col-md-6">
                <div className="field-label">Όνομα</div>
                <input className="form-control" value={form.name} onChange={set("name")} />
              </div>
              <div className="col-md-6">
                <div className="field-label">Εταιρεία (προαιρετικό)</div>
                <input className="form-control" value={form.companyName} onChange={set("companyName")} />
              </div>
            </div>
          ) : (
            <div className="row g-2 mb-2">
              <div className="col-md-6">
                <div className="field-label">Όνομα</div>
                <input className="form-control" value={form.firstName} onChange={set("firstName")} />
              </div>
              <div className="col-md-6">
                <div className="field-label">Επώνυμο</div>
                <input className="form-control" value={form.lastName} onChange={set("lastName")} />
              </div>
            </div>
          )}

          <div className="row g-2 mb-2">
            <div className="col-md-7">
              <div className="field-label">Email</div>
              <input type="email" className="form-control" value={form.email} onChange={set("email")} />
            </div>
            <div className="col-md-5">
              <div className="field-label">Τηλέφωνο</div>
              <input className="form-control" value={form.phoneNumber} onChange={set("phoneNumber")} />
            </div>
          </div>

          <div className="mb-3">
            <div className="field-label">Κωδικός</div>
            <input
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={form.password}
              onChange={set("password")}
            />
          </div>

          <button type="submit" className="btn btn-primary w-100" disabled={busy}>
            {busy ? "Δημιουργία…" : "Δημιουργία λογαριασμού"}
          </button>
        </form>

        <div className="auth-foot">
          Έχεις ήδη λογαριασμό; <Link to="/login">Σύνδεση</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
