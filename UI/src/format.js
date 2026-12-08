// "2026-09-05" -> "Sat, Sep 5, 2026"
export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

// "19:30:00" -> "7:30 PM"
export function formatTime(value) {
  if (!value) return "TBA";
  const [h, m] = String(value).split(":").map(Number);
  if (Number.isNaN(h)) return String(value);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${((h + 11) % 12) + 1}:${String(m || 0).padStart(2, "0")} ${suffix}`;
}

export function formatPlace(game) {
  return [game.StadiumName, [game.StadiumCity, game.StadiumState].filter(Boolean).join(", ")]
    .filter(Boolean)
    .join(" · ");
}
