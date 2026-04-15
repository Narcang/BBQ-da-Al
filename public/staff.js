const loginForm = document.querySelector("#staff-login");
const staffArea = document.querySelector("#staff-area");
const passwordInput = document.querySelector("#password");
const msg = document.querySelector("#staff-msg");
const playersBody = document.querySelector("#players-body");
const infectedCount = document.querySelector("#infected-count");
const totalCount = document.querySelector("#total-count");
const refreshBtn = document.querySelector("#refresh-btn");
const resetBtn = document.querySelector("#reset-btn");
const logoutBtn = document.querySelector("#logout-btn");

function setMessage(text, isError = false) {
  msg.textContent = text || "";
  msg.classList.toggle("error", Boolean(isError));
}

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  return date.toLocaleString("it-IT");
}

function renderPlayers(players) {
  const infected = players.filter((p) => p.infected).length;
  infectedCount.textContent = String(infected);
  totalCount.textContent = String(players.length);

  playersBody.innerHTML = "";
  players.forEach((player) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${player.name}</td>
      <td><span class="pill ${player.infected ? "infected" : ""}">${player.infected ? "Infetto" : "Sano"}</span></td>
      <td>${formatDate(player.infectedAt)}</td>
    `;
    playersBody.appendChild(tr);
  });
}

async function loadPlayers() {
  const res = await fetch("/api/staff/players", { credentials: "include" });
  const body = await res.json();
  if (!res.ok) {
    throw new Error(body.error || "Impossibile caricare i giocatori.");
  }
  renderPlayers(body.players);
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setMessage("");

  try {
    const res = await fetch("/api/staff/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ password: passwordInput.value }),
    });
    const body = await res.json();
    if (!res.ok) {
      throw new Error(body.error || "Login fallito.");
    }

    loginForm.classList.add("hidden");
    staffArea.classList.remove("hidden");
    setMessage("Accesso effettuato.");
    await loadPlayers();
  } catch (error) {
    setMessage(error.message, true);
  }
});

refreshBtn.addEventListener("click", async () => {
  try {
    await loadPlayers();
    setMessage("Lista aggiornata.");
  } catch (error) {
    setMessage(error.message, true);
  }
});

resetBtn.addEventListener("click", async () => {
  const confirmed = window.confirm("Confermi reset di tutti gli status? Usare solo a fine partita.");
  if (!confirmed) return;

  try {
    const res = await fetch("/api/staff/reset-all", { method: "POST", credentials: "include" });
    const body = await res.json();
    if (!res.ok) {
      throw new Error(body.error || "Reset non riuscito.");
    }
    await loadPlayers();
    setMessage("Reset completato.");
  } catch (error) {
    setMessage(error.message, true);
  }
});

logoutBtn.addEventListener("click", async () => {
  await fetch("/api/staff/logout", { method: "POST", credentials: "include" });
  staffArea.classList.add("hidden");
  loginForm.classList.remove("hidden");
  passwordInput.value = "";
  setMessage("Logout effettuato.");
});
