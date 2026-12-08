import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import Nav from "./components/Nav.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import MyTeams from "./pages/MyTeams.jsx";
import FindTeams from "./pages/FindTeams.jsx";
import TeamSchedule from "./pages/TeamSchedule.jsx";
import TeamResults from "./pages/TeamResults.jsx";
import AdminScheduleGame from "./pages/AdminScheduleGame.jsx";
import AdminUpdateScores from "./pages/AdminUpdateScores.jsx";

function RequireUser({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function RequireAdmin({ children }) {
  const { user, isAdmin } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return isAdmin ? children : <Navigate to="/" replace />;
}

export default function App() {
  const { user } = useAuth();

  return (
    <>
      {user && <Nav />}
      <main className="page">
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
          <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register />} />
          <Route path="/" element={<RequireUser><MyTeams /></RequireUser>} />
          <Route path="/teams" element={<RequireUser><FindTeams /></RequireUser>} />
          <Route path="/teams/:teamId/schedule" element={<RequireUser><TeamSchedule /></RequireUser>} />
          <Route path="/teams/:teamId/results" element={<RequireUser><TeamResults /></RequireUser>} />
          <Route path="/admin/schedule" element={<RequireAdmin><AdminScheduleGame /></RequireAdmin>} />
          <Route path="/admin/scores" element={<RequireAdmin><AdminUpdateScores /></RequireAdmin>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
