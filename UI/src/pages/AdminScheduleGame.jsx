import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api, getAllTeams } from "../api.js";
import { ErrorState, Loading } from "../components/States.jsx";

const EMPTY_FORM = { homeTeamId: "", awayTeamId: "", gameDate: "", gameStartTime: "", stadiumId: "" };

export default function AdminScheduleGame() {
  const [teams, setTeams] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const loadTeams = () => {
    setError("");
    getAllTeams().then(setTeams).catch((err) => setError(err.message));
  };
  useEffect(loadTeams, []);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.homeTeamId === form.awayTeamId) {
      toast.error("Home and away teams must be different.");
      return;
    }
    setSubmitting(true);
    try {
      const result = await api.scheduleGame(form);
      if (result.GameID) {
        toast.success(result.Message || `Game scheduled (Game ID ${result.GameID})`);
        setForm(EMPTY_FORM);
      } else {
        toast.error(result.Message || "The game could not be scheduled.");
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (error) return <ErrorState message={error} onRetry={loadTeams} />;
  if (teams === null) return <Loading label="Loading teams…" />;

  const teamOptions = teams.map((t) => (
    <option key={t.TeamID} value={t.TeamID}>
      {t.UniversityName} {t.TeamName}
    </option>
  ));

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Schedule a game</h1>
          <p className="muted">Admins only. Adds a new game to both teams' schedules.</p>
        </div>
      </div>

      <form className="card form-card" onSubmit={handleSubmit}>
        <div className="field-row">
          <label className="field">
            <span>Away team</span>
            <select required value={form.awayTeamId} onChange={update("awayTeamId")}>
              <option value="">Select a team…</option>
              {teamOptions}
            </select>
          </label>
          <label className="field">
            <span>Home team</span>
            <select required value={form.homeTeamId} onChange={update("homeTeamId")}>
              <option value="">Select a team…</option>
              {teamOptions}
            </select>
          </label>
        </div>
        <div className="field-row">
          <label className="field">
            <span>Date</span>
            <input type="date" required value={form.gameDate} onChange={update("gameDate")} />
          </label>
          <label className="field">
            <span>Start time</span>
            <input type="time" required value={form.gameStartTime} onChange={update("gameStartTime")} />
          </label>
          <label className="field">
            <span>Stadium ID</span>
            <input type="number" min="1" required value={form.stadiumId} onChange={update("stadiumId")} />
          </label>
        </div>
        <button className="btn btn-primary" disabled={submitting}>
          {submitting ? "Scheduling…" : "Schedule game"}
        </button>
      </form>
    </>
  );
}
