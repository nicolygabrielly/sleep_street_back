const budgetInput = document.getElementById("budget");
const spentInput = document.getElementById("spent");
const result = document.getElementById("result");
const year = document.getElementById("year");
const menuToggle = document.querySelector(".menu-toggle");
const menu = document.querySelector(".menu");

function formatCurrency(value) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function updateBudgetResult() {
  const budget = Number(budgetInput.value) || 0;
  const spent = Number(spentInput.value) || 0;
  const remaining = budget - spent;

  result.textContent = formatCurrency(remaining);
}

if (budgetInput && spentInput && result) {
  budgetInput.addEventListener("input", updateBudgetResult);
  spentInput.addEventListener("input", updateBudgetResult);
}

if (year) {
  year.textContent = new Date().getFullYear();
}

if (menuToggle && menu) {
  menuToggle.addEventListener("click", () => {
    menu.classList.toggle("open");
  });
}

updateBudgetResult();

updateBudgetResult();

updateBudgetResult();