import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { api } from "../api.js";
import { formatDate, formatPlace } from "../format.js";
import { EmptyState, ErrorState, Loading } from "../components/States.jsx";

export default function TeamResults() {
  const { teamId } = useParams();
  const teamName = useLocation().state?.teamName ?? "Team";
  const [games, setGames] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      setGames(await api.getGameResults(teamId));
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
          <h1>{teamName} results</h1>
          <p className="muted">Completed games, most recent first.</p>
        </div>
        <Link className="btn btn-secondary" to={`/teams/${teamId}/schedule`} state={{ teamName }}>
          See schedule →
        </Link>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : games === null ? (
        <Loading label="Loading results…" />
      ) : games.length === 0 ? (
        <EmptyState>No completed games yet.</EmptyState>
      ) : (
        <ul className="results stagger">
          {games.map((g) => {
            const homeWon = g.Winner === g.HomeTeam;
            const awayWon = g.Winner === g.AwayTeam;
            return (
              <li key={g.GameID} className="card result-card">
                <div className="result-meta muted small">
                  <span>{formatDate(g.GameDate)}</span>
                  <span>{formatPlace(g)}</span>
                </div>
                <div className={`score-line ${awayWon ? "winner" : ""}`}>
                  <span>{g.AwayTeam} <span className="muted small">{g.AwayUniversity}</span></span>
                  <span className="num score">{g.AwayScore}</span>
                </div>
                <div className={`score-line ${homeWon ? "winner" : ""}`}>
                  <span>{g.HomeTeam} <span className="muted small">{g.HomeUniversity}</span></span>
                  <span className="num score">{g.HomeScore}</span>
                </div>
                <p className="small result-footer">
                  {g.Winner === "Tie" ? "Tie game" : <>🏆 <strong>{g.Winner}</strong> by {g.WinningMargin}</>}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
