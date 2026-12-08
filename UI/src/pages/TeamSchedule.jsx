import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { api } from "../api.js";
import { formatDate, formatPlace, formatTime } from "../format.js";
import { EmptyState, ErrorState, Loading } from "../components/States.jsx";

export default function TeamSchedule() {
  const { teamId } = useParams();
  const teamName = useLocation().state?.teamName ?? "Team";
  const [games, setGames] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      setGames(await api.getTeamSchedule(teamId));
    } catch (err) {
      setError(err.message);
    }
  }, [teamId]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <Link className="back-link" to="/">← My Teams</Link>
      <div className="page-header">
        <div>
          <h1>{teamName} schedule</h1>
          <p className="muted">Every game this season, home and away.</p>
        </div>
        <Link className="btn btn-secondary" to={`/teams/${teamId}/results`} state={{ teamName }}>
          See results →
        </Link>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : games === null ? (
        <Loading label="Loading schedule…" />
      ) : games.length === 0 ? (
        <EmptyState>No games scheduled yet.</EmptyState>
      ) : (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th></th>
                <th>Opponent</th>
                <th>Stadium</th>
                <th className="num">Score</th>
              </tr>
            </thead>
            <tbody>
              {games.map((g) => {
                const played = g.TeamScore != null && g.OpponentScore != null;
                const outcome = !played ? "" : g.TeamScore > g.OpponentScore ? "W" : g.TeamScore < g.OpponentScore ? "L" : "T";
                return (
                  <tr key={g.GameID}>
                    <td>{formatDate(g.GameDate)}</td>
                    <td className="muted">{formatTime(g.GameTime)}</td>
                    <td><span className={`chip ${g.HomeAway === "Home" ? "chip-home" : ""}`}>{g.HomeAway === "Home" ? "vs" : "@"}</span></td>
                    <td>
                      <strong>{g.OpponentTeam}</strong>
                      <span className="muted small block">{g.OpponentUniversity}</span>
                    </td>
                    <td className="muted small">{formatPlace(g)}</td>
                    <td className="num">
                      {played ? (
                        <>
                          <span className={`result result-${outcome}`}>{outcome}</span> {g.TeamScore}–{g.OpponentScore}
                        </>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
