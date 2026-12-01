const mongoose = require("mongoose");

const recipeSchema = new mongoose.Schema({
  mealName: { type: String, required: true, trim: true, maxlength: 80 },
  prepMinutes: { type: Number, required: true, min: 1, max: 180, validate: Number.isInteger },
  costCents: { type: Number, required: true, min: 0, max: 10000, validate: Number.isInteger },
  servings: { type: Number, required: true, min: 1, max: 12, validate: Number.isInteger },
  ingredients: {
    type: [{ type: String, trim: true, maxlength: 80 }],
    validate: items => items.length >= 1 && items.length <= 20 &&
      items.every(item => Boolean(item)),
  },
  method: { type: String, required: true, trim: true, maxlength: 500 },
}, { timestamps: true, versionKey: false });

function connectToDatabase() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/student_recipes_42p";
  return mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
}

// Use whole cents so storing and filtering costs use the same unit.
function dollarsToCents(value) {
  if (typeof value !== "string" || !/^\d{1,3}(?:\.\d{1,2})?$/.test(value.trim())) {
    return NaN;
  }
  const [dollars, cents = ""] = value.trim().split(".");
  return Number(dollars) * 100 + Number(cents.padEnd(2, "0"));
}

const Recipe = mongoose.model("Recipe", recipeSchema);

module.exports = { Recipe, connectToDatabase, dollarsToCents };
