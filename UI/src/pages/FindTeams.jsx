import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { api, CONFERENCES } from "../api.js";
import { useAuth } from "../auth.jsx";
import { EmptyState, ErrorState, Loading } from "../components/States.jsx";

export default function FindTeams() {
  const { user } = useAuth();
  const [conference, setConference] = useState(CONFERENCES[0]);
  const [teams, setTeams] = useState(null);
  const [followedIds, setFollowedIds] = useState(new Set());
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setTeams(null);
    setError("");
    try {
      const [conferenceTeams, favorites] = await Promise.all([
        api.getTeamsByConference(conference),
        api.getFavoriteTeams(user.AppUserID),
      ]);
      setTeams(conferenceTeams);
      setFollowedIds(new Set(favorites.map((t) => t.TeamID)));
    } catch (err) {
      setError(err.message);
    }
  }, [conference, user.AppUserID]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleFollow = async (team) => {
    const following = followedIds.has(team.TeamID);
    setBusyId(team.TeamID);
    try {
      if (following) {
        await api.removeFavoriteTeam(user.AppUserID, team.TeamID);
        toast.success(`Unfollowed ${team.TeamName}`);
      } else {
        await api.addFavoriteTeam(user.AppUserID, team.TeamID);
        toast.success(`Following ${team.TeamName}`);
      }
      setFollowedIds((current) => {
        const next = new Set(current);
        following ? next.delete(team.TeamID) : next.add(team.TeamID);
        return next;
      });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Find Teams</h1>
          <p className="muted">Pick a conference, then follow the teams you care about.</p>
        </div>
      </div>

      <div className="tabs" role="tablist">
        {CONFERENCES.map((c) => (
          <button key={c} role="tab" aria-selected={conference === c} className={conference === c ? "tab active" : "tab"} onClick={() => setConference(c)}>
            {c}
          </button>
        ))}
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : teams === null ? (
        <Loading label={`Loading ${conference} teams…`} />
      ) : teams.length === 0 ? (
        <EmptyState>No teams found in the {conference}.</EmptyState>
      ) : (
        <ul className="list card">
          {teams.map((team) => {
            const following = followedIds.has(team.TeamID);
            return (
              <li key={team.TeamID ?? team.TeamName} className="list-row">
                <div>
                  <strong>{team.TeamName}</strong>
                  <p className="muted small">
                    {team.UniversityName}
                    {team.StadiumCity && ` · ${team.StadiumCity}, ${team.StadiumState}`}
                  </p>
                </div>
                <button
                  className={following ? "btn btn-secondary btn-following" : "btn btn-primary"}
                  disabled={busyId === team.TeamID || team.TeamID == null}
                  onClick={() => toggleFollow(team)}
                >
                  {following ? "✓ Following" : "Follow"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
