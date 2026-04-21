const searchInput = document.getElementById("job-search");
const locationSelect = document.getElementById("job-location");
const jobItems = Array.from(document.querySelectorAll(".job-item"));

const filterJobs = () => {
  const term = (searchInput?.value || "").toLowerCase().trim();
  const loc = locationSelect?.value || "all";

  jobItems.forEach((item) => {
    const text = item.textContent.toLowerCase();
    const itemLoc = item.dataset.location || "";
    const show = (!term || text.includes(term)) && (loc === "all" || loc === itemLoc);
    item.style.display = show ? "block" : "none";
  });
};

searchInput?.addEventListener("input", filterJobs);
locationSelect?.addEventListener("change", filterJobs);
