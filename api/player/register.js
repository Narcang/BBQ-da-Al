const crypto = require("crypto");
const { sendJson, readJsonBody } = require("../../lib/http");
const { getSupabase } = require("../../lib/supabase");

function sanitizeName(name) {
  return String(name || "").trim().slice(0, 60);
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { error: "Method not allowed" });
  }

  try {
    const body = await readJsonBody(req);
    const name = sanitizeName(body.name);
    if (!name || name.length < 2) {
      return sendJson(res, 400, { error: "Inserisci un nome valido (minimo 2 caratteri)." });
    }

    const token = crypto.randomBytes(18).toString("hex");
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("players")
      .insert({ token, name, infected: false, infected_at: null })
      .select("id, token, name, infected")
      .single();

    if (error) {
      return sendJson(res, 500, { error: error.message || "Errore database." });
    }

    return sendJson(res, 201, {
      playerId: data.id,
      token: data.token,
      name: data.name,
      infected: data.infected,
    });
  } catch (e) {
    return sendJson(res, 500, { error: e.message || "Errore server." });
  }
};
