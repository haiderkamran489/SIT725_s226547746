const mongoose = require("mongoose");
const { Recipe, connectToDatabase } = require("./recipe");

const samples = [
  {
    _id: "662500000000000000000003",
    mealName: "Scrambled Eggs on Toast",
    prepMinutes: 8,
    costCents: 250,
    servings: 1,
    ingredients: ["2 eggs", "2 slices of toast", "1 tsp butter", "Black pepper"],
    method: "Beat the eggs. Stir them in a buttered pan over low heat until just set. Serve on toast with pepper.",
  },
  {
    _id: "662500000000000000000002",
    mealName: "Chickpea and Cucumber Wrap",
    prepMinutes: 12,
    costCents: 380,
    servings: 1,
    ingredients: ["1 flatbread", "Half a tin of chickpeas", "Cucumber", "Plain yoghurt"],
    method: "Mash the drained chickpeas with yoghurt, add sliced cucumber and roll in the flatbread.",
  },
  {
    _id: "662500000000000000000001",
    mealName: "Teriyaki Salmon Rice Bowl",
    prepMinutes: 20,
    costCents: 720,
    servings: 1,
    ingredients: ["1 salmon fillet", "Cooked rice", "Broccoli", "Teriyaki sauce"],
    method: "Cook the salmon through, heat the rice and steam the broccoli. Finish with teriyaki sauce.",
  },
];

async function seed() {
  await connectToDatabase();
  try {
    let inserted = 0;
    const now = new Date();
    for (const { _id, ...recipe } of samples) {
      // A fixed ID lets us run the seed again without adding duplicates.
      const result = await Recipe.updateOne(
        { _id },
        { $setOnInsert: { ...recipe, createdAt: now, updatedAt: now } },
        { upsert: true, timestamps: false }
      );
      inserted += result.upsertedCount;
    }
    console.log("Added " + inserted + " sample recipes. Existing recipes were kept.");
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch(error => {
  console.error("Seeding failed:", error.name);
  process.exitCode = 1;
});
