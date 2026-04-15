const { sendJson } = require("../../lib/http");
const { buildClearCookieHeader } = require("../../lib/staffSession");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { error: "Method not allowed" });
  }

  res.setHeader("Set-Cookie", buildClearCookieHeader());
  return sendJson(res, 200, { ok: true });
};
