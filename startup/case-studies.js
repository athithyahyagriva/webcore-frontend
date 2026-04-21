const buttons = Array.from(document.querySelectorAll(".filter-btn"));
const cards = Array.from(document.querySelectorAll(".case-card"));

if (buttons.length && cards.length) {
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const industry = btn.dataset.industry || "all";
      buttons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");

      cards.forEach((card) => {
        const cardIndustry = card.dataset.industry || "";
        card.style.display = industry === "all" || industry === cardIndustry ? "block" : "none";
      });
    });
  });
}
