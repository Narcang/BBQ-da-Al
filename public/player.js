const registerForm = document.querySelector("#register-form");
const playerArea = document.querySelector("#player-area");
const nameInput = document.querySelector("#name");
const playerName = document.querySelector("#player-name");
const statusPill = document.querySelector("#status-pill");
const infectBtn = document.querySelector("#infect-btn");
const msg = document.querySelector("#msg");

const TOKEN_KEY = "zombie-player-token";

async function requestJson(url, options) {
  const res = await fetch(url, options);
  const raw = await res.text();
  let body = {};

  try {
    body = raw ? JSON.parse(raw) : {};
  } catch (_error) {
    body = {};
  }

  return { res, body };
}

function setMessage(text, isError = false) {
  msg.textContent = text || "";
  msg.classList.toggle("error", Boolean(isError));
}

function setStatus(infected) {
  statusPill.textContent = infected ? "Infetto" : "Sano";
  statusPill.classList.toggle("infected", infected);
  infectBtn.disabled = infected;
}

async function loadMe(token) {
  const { res, body } = await requestJson(`/api/player/me?token=${encodeURIComponent(token)}`);
  if (!res.ok) {
    throw new Error(body.error || "Token non valido. Registrati di nuovo.");
  }
  return body;
}

async function boot() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return;

  try {
    const me = await loadMe(token);
    registerForm.classList.add("hidden");
    playerArea.classList.remove("hidden");
    playerName.textContent = me.name;
    setStatus(me.infected);
  } catch (error) {
    localStorage.removeItem(TOKEN_KEY);
    setMessage(error.message, true);
  }
}

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setMessage("");

  const payload = { name: nameInput.value.trim() };
  if (!payload.name) {
    setMessage("Inserisci il nome.", true);
    return;
  }

  try {
    const { res, body } = await requestJson("/api/player/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(body.error || "Registrazione fallita.");
    }

    localStorage.setItem(TOKEN_KEY, body.token);
    registerForm.classList.add("hidden");
    playerArea.classList.remove("hidden");
    playerName.textContent = body.name;
    setStatus(body.infected);
    setMessage("Registrazione completata.");
  } catch (error) {
    setMessage(error.message, true);
  }
});

infectBtn.addEventListener("click", async () => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) {
    setMessage("Sessione non trovata. Registrati di nuovo.", true);
    return;
  }

  const confirmInfect = window.confirm("Confermi di voler segnarti come INFETTO? Non potrai annullare.");
  if (!confirmInfect) return;

  setMessage("");

  try {
    const { res, body } = await requestJson("/api/player/infect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });

    if (!res.ok) {
      if (res.status === 404) {
        localStorage.removeItem(TOKEN_KEY);
        registerForm.classList.remove("hidden");
        playerArea.classList.add("hidden");
      }
      throw new Error(body.error || "Aggiornamento fallito.");
    }

    setStatus(true);
    setMessage("Stato aggiornato: sei Infetto.");
  } catch (error) {
    setMessage(error.message, true);
  }
});

boot();
