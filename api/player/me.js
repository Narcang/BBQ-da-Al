const { sendJson, getQuery } = require("../../lib/http");
const { getSupabase, rowToPlayer } = require("../../lib/supabase");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    return sendJson(res, 405, { error: "Method not allowed" });
  }

  try {
    const token = String(getQuery(req).get("token") || "");
    if (!token) {
      return sendJson(res, 400, { error: "Token mancante." });
    }

    const supabase = getSupabase();
    const { data, error } = await supabase.from("players").select("*").eq("token", token).maybeSingle();

    if (error) {
      return sendJson(res, 500, { error: error.message || "Errore database." });
    }
    if (!data) {
      return sendJson(res, 404, { error: "Giocatore non trovato." });
    }

    const p = rowToPlayer(data);
    return sendJson(res, 200, {
      id: p.id,
      name: p.name,
      infected: p.infected,
      infectedAt: p.infectedAt,
    });
  } catch (e) {
    return sendJson(res, 500, { error: e.message || "Errore server." });
  }
};
