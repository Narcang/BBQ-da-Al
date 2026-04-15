const { sendJson, readJsonBody } = require("../../lib/http");
const { signStaffToken, buildSetCookieHeader } = require("../../lib/staffSession");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { error: "Method not allowed" });
  }

  try {
    const body = await readJsonBody(req);
    const password = String(body.password || "");
    const expected = process.env.STAFF_PASSWORD || "";
    if (!expected) {
      return sendJson(res, 500, { error: "STAFF_PASSWORD non configurata sul server." });
    }
    if (password !== expected) {
      return sendJson(res, 401, { error: "Password staff non valida." });
    }

    const token = signStaffToken();
    res.setHeader("Set-Cookie", buildSetCookieHeader(token, 7 * 24 * 60 * 60));
    return sendJson(res, 200, { ok: true });
  } catch (e) {
    return sendJson(res, 500, { error: e.message || "Errore server." });
  }
};
