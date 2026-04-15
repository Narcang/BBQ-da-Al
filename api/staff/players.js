const { sendJson } = require("../../lib/http");
const { getSupabase, rowToPlayer } = require("../../lib/supabase");
const { getStaffCookieFromReq, verifyStaffCookieValue } = require("../../lib/staffSession");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    return sendJson(res, 405, { error: "Method not allowed" });
  }

  try {
    const cookieVal = getStaffCookieFromReq(req);
    if (!verifyStaffCookieValue(cookieVal)) {
      return sendJson(res, 401, { error: "Accesso staff richiesto." });
    }

    const supabase = getSupabase();
    const { data, error } = await supabase.from("players").select("*").order("name", { ascending: true });

    if (error) {
      return sendJson(res, 500, { error: error.message || "Errore database." });
    }

    const players = (data || []).map((row) => {
      const p = rowToPlayer(row);
      return {
        id: p.id,
        name: p.name,
        infected: p.infected,
        infectedAt: p.infectedAt,
        createdAt: p.createdAt,
      };
    });

    return sendJson(res, 200, { players });
  } catch (e) {
    return sendJson(res, 500, { error: e.message || "Errore server." });
  }
};
