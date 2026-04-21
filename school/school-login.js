const loginForm = document.getElementById("portal-login-form");
const loginStatus = document.getElementById("portal-login-status");
const loginTitle = document.getElementById("portal-login-title");
const loginDesc = document.getElementById("portal-login-desc");

const roleFromQuery = (() => {
  const params = new URLSearchParams(window.location.search);
  return (params.get("role") || "").toLowerCase();
})();

const roleLabelMap = {
  student: "Student",
  teacher: "Teacher",
  parent: "Parent"
};

if (loginTitle && loginDesc && roleLabelMap[roleFromQuery]) {
  const roleLabel = roleLabelMap[roleFromQuery];
  loginTitle.textContent = `${roleLabel} Portal Login`;
  loginDesc.textContent = `Enter your ${roleLabel.toLowerCase()} credentials to continue.`;
}

const readDatabase = async () => {
  try {
    const response = await fetch("portal-users.json", { cache: "no-store" });
    if (!response.ok) return { users: [] };
    const data = await response.json();
    if (!data || !Array.isArray(data.users)) return { users: [] };
    return data;
  } catch (_error) {
    return { users: [] };
  }
};

if (loginForm && loginStatus) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    await readDatabase();
    loginStatus.textContent = "Unauthorized user";
    loginStatus.style.color = "#b42349";
  });
}
