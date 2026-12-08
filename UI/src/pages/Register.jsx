import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "", role: "User" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const result = await api.registerUser(form);
      if (!result.AppUserID) {
        setError("Registration failed. That email may already be registered.");
        return;
      }
      login({
        AppUserID: result.AppUserID,
        FirstName: form.firstName,
        LastName: form.lastName,
        AppUserEmail: form.email,
        AppUserRole: form.role,
      });
      toast.success(`Account created. Welcome, ${form.firstName}!`);
      navigate("/teams");
    } catch (err) {
      setError(err.message === "Request failed (500)" ? "Registration failed. That email may already be registered." : err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="card auth-card" onSubmit={handleSubmit}>
        <h1>Create an account</h1>

        <div className="field-row">
          <label className="field">
            <span>First name</span>
            <input required autoComplete="given-name" value={form.firstName} onChange={update("firstName")} />
          </label>
          <label className="field">
            <span>Last name</span>
            <input required autoComplete="family-name" value={form.lastName} onChange={update("lastName")} />
          </label>
        </div>
        <label className="field">
          <span>Email</span>
          <input type="email" required autoComplete="email" value={form.email} onChange={update("email")} />
        </label>
        <label className="field">
          <span>Password</span>
          <input type="password" required autoComplete="new-password" value={form.password} onChange={update("password")} />
        </label>

        <fieldset className="field">
          <span>Account type</span>
          <div className="segmented" role="radiogroup">
            {["User", "Admin"].map((role) => (
              <label key={role} className={form.role === role ? "active" : ""}>
                <input type="radio" name="role" value={role} checked={form.role === role} onChange={update("role")} />
                {role}
              </label>
            ))}
          </div>
        </fieldset>

        {error && <p className="form-error" role="alert">{error}</p>}

        <button className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? "Creating account…" : "Create account"}
        </button>
        <p className="muted center">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}
