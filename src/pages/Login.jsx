import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { login as apiLogin } from "../api/api";
import { setAuth, homePathFor } from "../auth";

const Login = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const auth = await apiLogin(email, password);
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
        <h1 className="auth-title">{t("login.welcome")}</h1>
        <p className="auth-sub">{t("login.subtitle")}</p>

        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2">
            <i className="bi bi-exclamation-triangle-fill"></i>
            {error}
          </div>
        )}

        <form onSubmit={submit}>
          <div className="mb-3">
            <div className="field-label">{t("common.email")}</div>
            <input
              type="email"
              className="form-control"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoFocus
            />
          </div>
          <div className="mb-3">
            <div className="field-label">{t("login.password")}</div>
            <input
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary w-100" disabled={busy}>
            {busy ? t("login.signingIn") : t("login.signIn")}
          </button>
        </form>

        <div className="auth-foot">
          {t("login.noAccount")} <Link to="/register">{t("login.register")}</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
