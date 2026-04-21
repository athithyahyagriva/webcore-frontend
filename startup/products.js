const pricingForm = document.getElementById("pricing-form");
if (pricingForm) {
  const result = document.getElementById("pricing-result");
  pricingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const users = Number(pricingForm.users.value || 0);
    const tier = pricingForm.tier.value;
    const modules = Array.from(pricingForm.querySelectorAll("input[name='module']:checked")).length;

    const base = tier === "enterprise" ? 3200 : tier === "growth" ? 1800 : 900;
    const userCost = users * (tier === "enterprise" ? 8 : tier === "growth" ? 5 : 3);
    const moduleCost = modules * 250;
    const monthly = base + userCost + moduleCost;
    const yearly = monthly * 12 * 0.88;

    if (result) {
      result.textContent = `Estimated License: USD ${monthly.toLocaleString()} / month or USD ${Math.round(yearly).toLocaleString()} / year (12% annual saving).`;
    }
  });
}
