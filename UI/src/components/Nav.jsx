import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";

export default function Nav() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="nav">
      <div className="nav-inner">
        <span className="brand">🏈 CFB Tracker</span>
        <nav className="nav-links">
          <NavLink to="/" end>My Teams</NavLink>
          <NavLink to="/teams">Find Teams</NavLink>
          {isAdmin && <NavLink to="/admin/schedule">Schedule Game</NavLink>}
          {isAdmin && <NavLink to="/admin/scores">Update Scores</NavLink>}
        </nav>
        <div className="nav-user">
          <span className="muted">
            {user.FirstName}
            {isAdmin && <span className="badge">Admin</span>}
          </span>
          <button className="btn btn-ghost" onClick={handleLogout}>Log out</button>
        </div>
      </div>
    </header>
  );
}
