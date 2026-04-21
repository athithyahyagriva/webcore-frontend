const branchSelect = document.getElementById("branch-select");
const branchInfo = document.getElementById("branch-info");
const slotWrap = document.getElementById("slot-grid");

const branchData = {
  chennai: { address: "Olympia Tech Park, Chennai", slots: ["10:30 AM", "12:00 PM", "3:00 PM"] },
  bengaluru: { address: "Outer Ring Road, Bengaluru", slots: ["11:00 AM", "1:30 PM", "4:00 PM"] },
  singapore: { address: "Marina Bay Financial Centre, Singapore", slots: ["9:30 AM", "2:00 PM", "5:30 PM"] },
  london: { address: "Canary Wharf, London", slots: ["10:00 AM", "1:00 PM", "6:00 PM"] }
};

const updateBranch = () => {
  const key = branchSelect?.value || "chennai";
  const data = branchData[key];
  if (!data || !branchInfo || !slotWrap) return;

  branchInfo.textContent = `Preferred Office Address: ${data.address}`;
  slotWrap.innerHTML = data.slots.map((slot) => `<span class="slot">${slot}</span>`).join("");
};

branchSelect?.addEventListener("change", updateBranch);
updateBranch();

const form = document.getElementById("enterprise-form");
const status = document.getElementById("form-status");
if (form && status) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const ticket = `ATH-${Math.floor(Math.random() * 900000 + 100000)}`;
    status.textContent = `Request submitted successfully. Tracking ID: ${ticket}`;
    form.reset();
    updateBranch();
  });
}
