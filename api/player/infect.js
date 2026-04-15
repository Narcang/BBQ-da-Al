const { sendJson, readJsonBody } = require("../../lib/http");
const { getSupabase, rowToPlayer } = require("../../lib/supabase");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { error: "Method not allowed" });
  }

  try {
    const body = await readJsonBody(req);
    const token = String(body.token || "");
    if (!token) {
      return sendJson(res, 400, { error: "Token mancante." });
    }

    const supabase = getSupabase();
    const { data: player, error: findErr } = await supabase.from("players").select("*").eq("token", token).maybeSingle();

    if (findErr) {
      return sendJson(res, 500, { error: findErr.message || "Errore database." });
    }
    if (!player) {
      return sendJson(res, 404, { error: "Giocatore non trovato." });
    }
    if (player.infected) {
      return sendJson(res, 409, { error: "Sei gia segnato come infetto." });
    }

    const infectedAt = new Date().toISOString();
    const { data: updated, error: upErr } = await supabase
      .from("players")
      .update({ infected: true, infected_at: infectedAt })
      .eq("token", token)
      .select("*")
      .single();

    if (upErr) {
      return sendJson(res, 500, { error: upErr.message || "Errore database." });
    }

    const p = rowToPlayer(updated);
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
