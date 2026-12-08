import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";
import { EmptyState, ErrorState, Loading } from "../components/States.jsx";

export default function MyTeams() {
  const { user } = useAuth();
  const [teams, setTeams] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      setTeams(await api.getFavoriteTeams(user.AppUserID));
    } catch (err) {
      setError(err.message);
    }
  }, [user.AppUserID]);

  useEffect(() => {
    load();
  }, [load]);

  const handleRemove = async (team) => {
    try {
      await api.removeFavoriteTeam(user.AppUserID, team.TeamID);
      setTeams((current) => current.filter((t) => t.TeamID !== team.TeamID));
      toast.success(`Unfollowed ${team.TeamName}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>My Teams</h1>
          <p className="muted">Hi {user.FirstName} — here are the teams you follow.</p>
        </div>
        <Link className="btn btn-primary" to="/teams">+ Follow teams</Link>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : teams === null ? (
        <Loading label="Loading your teams…" />
      ) : teams.length === 0 ? (
        <EmptyState>
          <p>You're not following any teams yet.</p>
          <Link className="btn btn-primary" to="/teams">Find teams →</Link>
        </EmptyState>
      ) : (
        <ul className="team-grid stagger">
          {teams.map((team) => (
            <li key={team.TeamID} className="card team-card">
              <div className="team-card-head">
                <div>
                  <h2>{team.TeamName}</h2>
                  <p className="muted">{team.UniversityName}</p>
                </div>
                <span className="chip">{team.ConferenceName}</span>
              </div>
              <div className="team-card-links">
                <Link className="btn btn-secondary" to={`/teams/${team.TeamID}/schedule`} state={{ teamName: team.TeamName }}>
                  Game schedule
                </Link>
                <Link className="btn btn-secondary" to={`/teams/${team.TeamID}/results`} state={{ teamName: team.TeamName }}>
                  Game results
                </Link>
              </div>
              <button className="btn btn-ghost btn-small" onClick={() => handleRemove(team)}>
                Unfollow
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
