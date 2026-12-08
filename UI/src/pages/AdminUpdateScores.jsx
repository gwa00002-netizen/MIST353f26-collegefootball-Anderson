import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api, getAllTeams } from "../api.js";
import { formatDate } from "../format.js";
import { EmptyState, ErrorState, Loading } from "../components/States.jsx";

// Pick a team -> see its games -> type the scores for a game -> save
export default function AdminUpdateScores() {
  const [teams, setTeams] = useState(null);
  const [teamId, setTeamId] = useState("");
  const [games, setGames] = useState(null);
  const [scores, setScores] = useState({}); // { [GameID]: { team: "", opponent: "" } }
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getAllTeams().then(setTeams).catch((err) => setError(err.message));
  }, []);

  const loadSchedule = async (id) => {
    setTeamId(id);
    setGames(null);
    if (!id) return;
    try {
      const schedule = await api.getTeamSchedule(id);
      setGames(schedule);
      setScores(
        Object.fromEntries(
          schedule.map((g) => [g.GameID, { team: g.TeamScore ?? "", opponent: g.OpponentScore ?? "" }])
        )
      );
    } catch (err) {
      toast.error(err.message);
      setGames([]);
    }
  };

  const setScore = (gameId, side, value) =>
    setScores((current) => ({ ...current, [gameId]: { ...current[gameId], [side]: value } }));

  const save = async (game) => {
    const { team, opponent } = scores[game.GameID];
    if (team === "" || opponent === "") {
      toast.error("Enter both scores first.");
      return;
    }
    // The API wants home/away scores; the schedule is from the selected team's side
    const isHome = game.HomeAway === "Home";
    const homeScore = isHome ? team : opponent;
    const awayScore = isHome ? opponent : team;

    setSavingId(game.GameID);
    try {
      const result = await api.updateGameScores(game.GameID, homeScore, awayScore);
      if (result.status_message?.startsWith("Error")) {
        toast.error(result.status_message);
      } else {
        toast.success(`Saved: ${selectedTeam?.TeamName} ${team}, ${game.OpponentTeam} ${opponent}`);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingId(null);
    }
  };

  if (error) return <ErrorState message={error} />;
  if (teams === null) return <Loading label="Loading teams…" />;

  const selectedTeam = teams.find((t) => String(t.TeamID) === String(teamId));

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Update game scores</h1>
          <p className="muted">Admins only. Pick a team, then enter final scores.</p>
        </div>
      </div>

      <label className="field field-inline">
        <span>Team</span>
        <select value={teamId} onChange={(e) => loadSchedule(e.target.value)}>
          <option value="">Select a team…</option>
          {teams.map((t) => (
            <option key={t.TeamID} value={t.TeamID}>
              {t.UniversityName} {t.TeamName}
            </option>
          ))}
        </select>
      </label>

      {!teamId ? null : games === null ? (
        <Loading label="Loading games…" />
      ) : games.length === 0 ? (
        <EmptyState>This team has no games scheduled.</EmptyState>
      ) : (
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>Game</th>
                <th>Date</th>
                <th>Matchup</th>
                <th className="num">{selectedTeam?.TeamName}</th>
                <th className="num">Opponent</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {games.map((g) => (
                <tr key={g.GameID}>
                  <td className="muted num">#{g.GameID}</td>
                  <td>{formatDate(g.GameDate)}</td>
                  <td>
                    {g.HomeAway === "Home" ? "vs" : "@"} <strong>{g.OpponentTeam}</strong>
                  </td>
                  <td className="num">
                    <input className="score-input" type="number" min="0" aria-label={`${selectedTeam?.TeamName} score`}
                      value={scores[g.GameID]?.team ?? ""} onChange={(e) => setScore(g.GameID, "team", e.target.value)} />
                  </td>
                  <td className="num">
                    <input className="score-input" type="number" min="0" aria-label={`${g.OpponentTeam} score`}
                      value={scores[g.GameID]?.opponent ?? ""} onChange={(e) => setScore(g.GameID, "opponent", e.target.value)} />
                  </td>
                  <td>
                    <button className="btn btn-primary btn-small" disabled={savingId === g.GameID} onClick={() => save(g)}>
                      {savingId === g.GameID ? "Saving…" : "Save"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
