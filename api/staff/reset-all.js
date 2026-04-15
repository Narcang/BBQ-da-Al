const { sendJson } = require("../../lib/http");
const { getSupabase } = require("../../lib/supabase");
const { getStaffCookieFromReq, verifyStaffCookieValue } = require("../../lib/staffSession");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { error: "Method not allowed" });
  }

  try {
    const cookieVal = getStaffCookieFromReq(req);
    if (!verifyStaffCookieValue(cookieVal)) {
      return sendJson(res, 401, { error: "Accesso staff richiesto." });
    }

    const supabase = getSupabase();
    const { error } = await supabase.from("players").update({ infected: false, infected_at: null }).neq("token", "");

    if (error) {
      return sendJson(res, 500, { error: error.message || "Errore database." });
    }

    return sendJson(res, 200, { ok: true, message: "Stato di tutti i giocatori resettato." });
  } catch (e) {
    return sendJson(res, 500, { error: e.message || "Errore server." });
  }
};
