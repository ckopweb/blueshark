// ---------- CONSTANTS ----------
const USERS_KEY = "blueshark_users";
const SESSION_KEY = "blueshark_session";
const API_KEY = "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"; // ⚠️ visible in frontend (fine for testing)
const API_URL = "https://openrouter.ai/api/v1/chat/completions";

// ---------- ELEMENTS ----------
const loginBtn = document.getElementById("openLogin");
const logoutBtn = document.getElementById("logoutBtn");
const loginPopup = document.getElementById("loginPopup");
const signupPopup = document.getElementById("signupPopup");
const errorMsg = document.getElementById("errorMsg");
const signupMsg = document.getElementById("signupMsg");
const closeLogin = document.getElementById("closeLogin");
const closeSignup = document.getElementById("closeSignup");
const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const newUsernameInput = document.getElementById("newUsername");
const newPasswordInput = document.getElementById("newPassword");

const homePage = document.getElementById("homePage");
const chatPage = document.getElementById("chatPage");
const initPopup = document.getElementById("initPopup");
const backToHome = document.getElementById("backToHome");

const chatBody = document.getElementById("chatBody");
const chatInput = document.getElementById("chatInput");
const sendBtn = document.getElementById("sendBtn");

// ---------- STORAGE HELPERS ----------
function loadUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    const obj = raw ? JSON.parse(raw) : {};
    if (!obj.admin) obj.admin = "pass123"; // default
    localStorage.setItem(USERS_KEY, JSON.stringify(obj));
    return obj;
  } catch {
    const fallback = { admin: "pass123" };
    localStorage.setItem(USERS_KEY, JSON.stringify(fallback));
    return fallback;
  }
}
function saveUsers(users) { localStorage.setItem(USERS_KEY, JSON.stringify(users)); }
function setSession(user) { localStorage.setItem(SESSION_KEY, user); }
function getSession() { return localStorage.getItem(SESSION_KEY); }
function clearSession() { localStorage.removeItem(SESSION_KEY); }

// ---------- STATE ----------
let users = loadUsers();

// ---------- UI HELPERS ----------
function applyLoggedInUI(user) {
  // Navbar
  loginBtn.textContent = `Welcome, ${user}`;
  loginBtn.style.background = "transparent";
  loginBtn.style.color = "#00bfff";
  loginBtn.style.cursor = "default";
  logoutBtn.style.display = "inline-block";

  // Hero button: Get Started -> Start
  const heroBtn = document.getElementById("openSignup") || document.getElementById("startBtn");
  heroBtn.textContent = "Start";
  heroBtn.id = "startBtn";
}
function applyLoggedOutUI() {
  // Navbar
  loginBtn.textContent = "Login";
  loginBtn.style.background = "#00bfff";
  loginBtn.style.color = "black";
  loginBtn.style.cursor = "pointer";
  logoutBtn.style.display = "none";

  // Hero button: Start -> Get Started
  const heroBtn = document.getElementById("startBtn") || document.getElementById("openSignup");
  heroBtn.textContent = "Get Started";
  heroBtn.id = "openSignup";
}

// ---------- SESSION RESTORE ----------
document.addEventListener("DOMContentLoaded", () => {
  const sessionUser = getSession();
  if (sessionUser && users[sessionUser]) {
    applyLoggedInUI(sessionUser);
  } else {
    applyLoggedOutUI();
  }
});

// ---------- OPEN/CLOSE POPUPS ----------
loginBtn.addEventListener("click", (e) => {
  e.preventDefault();
  if (loginBtn.textContent === "Login") {
    errorMsg.textContent = "";
    usernameInput.value = "";
    passwordInput.value = "";
    loginPopup.style.display = "flex";
    usernameInput.focus();
  }
});
closeLogin.addEventListener("click", () => {
  loginPopup.style.display = "none";
  errorMsg.textContent = "";
});
closeSignup.addEventListener("click", () => {
  signupPopup.style.display = "none";
  signupMsg.textContent = "";
});
window.addEventListener("click", (e) => {
  if (e.target === loginPopup) { loginPopup.style.display = "none"; errorMsg.textContent = ""; }
  if (e.target === signupPopup) { signupPopup.style.display = "none"; signupMsg.textContent = ""; }
});

// ---------- HERO BUTTON (delegation) ----------
document.addEventListener("click", (e) => {
  // Open signup (logged out)
  if (e.target && e.target.id === "openSignup") {
    signupMsg.textContent = "";
    newUsernameInput.value = "";
    newPasswordInput.value = "";
    signupPopup.style.display = "flex";
    newUsernameInput.focus();
  }
  // Start (logged in) -> show initializing modal, then open chat
  if (e.target && e.target.id === "startBtn") {
    if (!getSession()) return; // safety
    initPopup.style.display = "flex";
    setTimeout(() => {
      initPopup.style.display = "none";
      homePage.style.display = "none";
      chatPage.style.display = "flex";
    }, 3000);
  }
});

// ---------- BACK ----------
backToHome.addEventListener("click", () => {
  chatPage.style.display = "none";
  homePage.style.display = "block";
});

// ---------- LOGIN ----------
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const u = usernameInput.value.trim();
  const p = passwordInput.value.trim();

  if (users[u] && users[u] === p) {
    setSession(u);
    loginPopup.style.display = "none";
    errorMsg.textContent = "";
    applyLoggedInUI(u);
  } else {
    errorMsg.textContent = "Invalid username or password. Try again!";
  }
});

// ---------- LOGOUT ----------
logoutBtn.addEventListener("click", (e) => {
  e.preventDefault();
  clearSession();
  chatPage.style.display = "none";
  homePage.style.display = "block";
  applyLoggedOutUI();
});

// ---------- SIGNUP ----------
signupForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const nu = newUsernameInput.value.trim();
  const np = newPasswordInput.value.trim();

  if (!nu || !np) {
    signupMsg.style.color = "#ff4d4d";
    signupMsg.textContent = "Please enter a username and password.";
    return;
  }
  if (users[nu]) {
    signupMsg.style.color = "#ff4d4d";
    signupMsg.textContent = "⚠️ Username already exists!";
    return;
  }

  users[nu] = np;
  saveUsers(users);

  signupMsg.style.color = "#9cff9c";
  signupMsg.textContent = "✅ Account created! You can now log in.";
  setTimeout(() => { signupPopup.style.display = "none"; signupMsg.textContent = ""; }, 1200);
});

// ---------- CHAT HELPERS ----------
function appendMessage(text, sender="user") {
  const msg = document.createElement("div");
  msg.classList.add("msg", sender);
  msg.innerHTML = `
    <div class="bubble">${text}</div>
    <div class="time">${new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>`;
  chatBody.appendChild(msg);
  chatBody.scrollTop = chatBody.scrollHeight;
}

// Send handlers
sendBtn.addEventListener("click", sendMessage);
chatInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") sendMessage();
});

function sendMessage() {
  const text = chatInput.value.trim();
  if (!text) return;
  appendMessage(text, "user");
  chatInput.value = "";
  callAI(text);
}

// ---------- OpenRouter / DeepSeek call ----------
async function callAI(userMsg) {
  // temporary typing indicator
  appendMessage("...", "bot");
  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json"
        // Optionally:
        // "HTTP-Referer": location.origin,
        // "X-Title": "BlueShark"
      },
      body: JSON.stringify({
        model: "deepseek/deepseek-chat",
        messages: [{ role: "user", content: userMsg }]
      })
    });

    const data = await res.json();
    const botReply = data?.choices?.[0]?.message?.content || "⚠️ No response";

    // replace "..." with real reply
    chatBody.lastChild.remove();
    appendMessage(botReply, "bot");
  } catch (err) {
    // replace "..." with error
    chatBody.lastChild.remove();
    appendMessage("⚠️ Error contacting AI", "bot");
  }
}
