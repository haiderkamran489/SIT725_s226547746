const cards = document.querySelector("#card-section");
const template = document.querySelector("#recipe-card");
const budget = document.querySelector("#recipe-budget");
const statusLine = document.querySelector("#recipe-status");
const form = document.querySelector("#recipe-form");
const formError = document.querySelector("#form-error");
const saveButton = form.querySelector("button[type=submit]");
const modalElement = document.querySelector("#recipe-modal");
const currency = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" });
let activeLoad = 0;

async function requestRecipes(url, options) {
  const response = await fetch(url, options);
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || "The recipe request failed.");
  }
  return result.data;
}

function renderCard(recipe) {
  const card = template.content.cloneNode(true);
  card.querySelector(".card-title").textContent = recipe.mealName;
  const cost = currency.format(recipe.costCents / 100);
  card.querySelector(".recipe-meta").textContent =
    recipe.prepMinutes + " min · " + cost + " per serve · Serves " + recipe.servings;
  for (const ingredient of recipe.ingredients) {
    const item = document.createElement("li");
    item.textContent = ingredient;
    card.querySelector(".ingredients").append(item);
  }
  card.querySelector(".method").textContent = recipe.method;
  return card;
}

async function loadRecipes(notice = "") {
  const loadNumber = ++activeLoad;
  const query = budget.value ? "?maxCost=" + encodeURIComponent(budget.value) : "";
  budget.disabled = true;
  statusLine.textContent = "Loading recipes…";
  try {
    const recipes = await requestRecipes("/api/recipes" + query);
    if (loadNumber !== activeLoad) return;
    cards.replaceChildren(...recipes.map(renderCard));
    const count = recipes.length === 1 ? "1 recipe" : recipes.length + " recipes";
    statusLine.textContent = notice + (recipes.length ? count + " shown." : "No recipes found.");
  } catch (error) {
    if (loadNumber !== activeLoad) return;
    cards.replaceChildren();
    statusLine.textContent = notice + "Could not load recipes. Refresh to try again.";
  } finally {
    if (loadNumber === activeLoad) budget.disabled = false;
  }
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const fields = Object.fromEntries(new FormData(form));
  fields.prepMinutes = Number(fields.prepMinutes);
  fields.servings = Number(fields.servings);

  saveButton.disabled = true;
  formError.textContent = "";
  try {
    await requestRecipes("/api/recipes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fields),
    });
    form.reset();
    M.Modal.getInstance(modalElement).close();
    budget.value = "";
    await loadRecipes("Recipe saved. ");
  } catch (error) {
    formError.textContent = error.message;
  } finally {
    saveButton.disabled = false;
  }
});

M.Modal.init(modalElement);
budget.addEventListener("change", () => loadRecipes());
loadRecipes();
