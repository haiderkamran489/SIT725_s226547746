const express = require("express");
const path = require("node:path");
const { Recipe, connectToDatabase, dollarsToCents } = require("./recipe");

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json({ limit: "12kb" }));
app.use("/vendor/materialize", express.static(path.join(__dirname, "node_modules/materialize-css/dist")));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/recipes", async (req, res) => {
  const filter = {};
  if (req.query.maxCost !== undefined) {
    const maxCostCents = dollarsToCents(req.query.maxCost);
    if (Number.isNaN(maxCostCents) || maxCostCents > 10000) {
      return res.status(400).json({ message: "Enter a budget from $0 to $100." });
    }
    filter.costCents = { $lte: maxCostCents };
  }

  const recipes = await Recipe.find(filter).sort({ createdAt: -1, _id: -1 }).lean();
  res.json({ statusCode: 200, data: recipes, message: "Recipes loaded." });
});

app.post("/api/recipes", async (req, res) => {
  const { mealName, prepMinutes, costPerServing, servings, ingredients, method } = req.body || {};
  const costCents = dollarsToCents(costPerServing);

  if (typeof mealName !== "string" || typeof method !== "string" ||
      !Number.isInteger(prepMinutes) || !Number.isInteger(servings) ||
      typeof ingredients !== "string" || Number.isNaN(costCents)) {
    return res.status(400).json({ message: "Enter all fields using valid text and numbers." });
  }

  const ingredientList = ingredients.split(/[,\n]/).map(item => item.trim()).filter(Boolean);
  const recipe = await Recipe.create({
    mealName, prepMinutes, costCents, servings, ingredients: ingredientList, method,
  });
  res.status(201).json({ statusCode: 201, data: recipe, message: "Recipe saved." });
});

app.use((error, req, res, next) => {
  if (error.name === "ValidationError") {
    const fields = Object.keys(error.errors).join(", ");
    return res.status(400).json({ message: "Check these fields: " + fields + "." });
  }
  if (error.status === 400 || error.status === 413) {
    return res.status(error.status).json({ message: "The request could not be read. Check the form." });
  }
  console.error("Recipe request failed:", error.name);
  res.status(500).json({ message: "The recipe database could not complete this request." });
});

connectToDatabase()
  .then(() => {
    console.log("Connected to MongoDB for Student Recipes.");
    app.listen(port, "127.0.0.1", () => {
      console.log("Open http://127.0.0.1:" + port);
    });
  })
  .catch(() => {
    console.error("MongoDB connection failed. Start MongoDB or check MONGODB_URI.");
    process.exitCode = 1;
  });
