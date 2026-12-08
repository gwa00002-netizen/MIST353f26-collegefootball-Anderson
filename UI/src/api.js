// All API calls go to the FastAPI backend on localhost:8000.
// Every endpoint takes its inputs as query-string parameters (GET and POST alike).
const API_BASE_URL = "http://localhost:8000";

async function callApi(method, path, params = {}) {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== "")
  ).toString();

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}${query ? `?${query}` : ""}`, { method });
  } catch {
    throw new Error("Can't reach the API. Is the backend running on localhost:8000?");
  }

  if (!response.ok) {
    let detail = "";
    try {
      const body = await response.json();
      detail = typeof body.detail === "string" ? body.detail : "";
    } catch {
      /* response wasn't JSON */
    }
    throw new Error(detail || `Request failed (${response.status})`);
  }
  return response.json();
}

export const CONFERENCES = ["SEC", "Big Ten", "Big 12", "ACC"];

export const api = {
  getTeamsByConference: (conference) =>
    callApi("GET", "/get_all_teams_by_conference", { conference }),

  registerUser: ({ firstName, lastName, email, password, role }) =>
    callApi("POST", "/register_user", {
      first_name: firstName,
      last_name: lastName,
      app_user_email: email,
      app_user_password: password,
      app_user_role: role,
    }),

  authenticateUser: (email, password) =>
    callApi("POST", "/authenticate_user", { app_user_email: email, app_user_password: password }),

  addFavoriteTeam: (appUserId, teamId) =>
    callApi("POST", "/add_favorite_team", { app_user_id: appUserId, team_id: teamId }),

  removeFavoriteTeam: (appUserId, teamId) =>
    callApi("POST", "/remove_favorite_team", { app_user_id: appUserId, team_id: teamId }),

  getFavoriteTeams: (appUserId) => callApi("GET", "/get_favorite_teams", { app_user_id: appUserId }),

  scheduleGame: ({ homeTeamId, awayTeamId, gameDate, gameStartTime, stadiumId }) =>
    callApi("POST", "/schedule_game", {
      home_team_id: homeTeamId,
      away_team_id: awayTeamId,
      game_date: gameDate,
      game_start_time: gameStartTime,
      stadium_id: stadiumId,
    }),

  updateGameScores: (gameId, homeScore, awayScore) =>
    callApi("POST", "/update_game_scores", {
      game_id: gameId,
      home_team_score: homeScore,
      away_team_score: awayScore,
    }),

  getGameResults: (teamId) => callApi("GET", "/get_game_results", { team_id: teamId }),

  getTeamSchedule: (teamId) => callApi("GET", "/get_team_schedule", { team_id: teamId }),
};

// Loads every team in every conference (used by the admin dropdowns)
export async function getAllTeams() {
  const lists = await Promise.all(CONFERENCES.map((c) => api.getTeamsByConference(c)));
  return lists.flat().sort((a, b) => a.UniversityName.localeCompare(b.UniversityName));
}
