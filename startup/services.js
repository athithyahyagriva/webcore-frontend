const advisorForm = document.getElementById("advisor-form");
if (advisorForm) {
  const result = document.getElementById("advisor-result");
  advisorForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const maturity = advisorForm.maturity.value;
    const goal = advisorForm.goal.value;

    let packageName = "Transformation Sprint";
    if (maturity === "advanced" && goal === "reliability") packageName = "Managed Reliability Plus";
    else if (maturity === "intermediate" && goal === "cost") packageName = "Cloud Cost Optimization Program";
    else if (goal === "security") packageName = "Security and Compliance Acceleration";

    if (result) result.textContent = `Recommended Service Package: ${packageName}`;
  });
}
