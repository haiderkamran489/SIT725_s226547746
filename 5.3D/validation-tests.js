
const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const API_BASE = "/api/books";
// INTERNAL STATE (DO NOT MODIFY)
const results = [];

const coverageTracker = {
  CREATE_FAIL: 0,
  UPDATE_FAIL: 0,
  TYPE: 0,
  REQUIRED: 0,
  BOUNDARY: 0,
  LENGTH: 0,
  TEMPORAL: 0,
  UNKNOWN_CREATE: 0,
  UNKNOWN_UPDATE: 0,
  IMMUTABLE: 0,
};


// OUTPUTS FORMAT 
function logHeader(uniqueId) {
  console.log("SIT725_VALIDATION_TESTS");
  console.log(`BASE_URL=${BASE_URL}`);
  console.log(`API_BASE=${API_BASE}`);
  console.log(`INFO|Generated uniqueId=${uniqueId}`);
}

function logResult(r) {
  console.log(
    `TEST|${r.id}|${r.name}|${r.method}|${r.path}|expected=${r.expected}|actual=${r.actual}|pass=${r.pass ? "Y" : "N"}`
  );
}

function logSummary() {
  const failed = results.filter(r => !r.pass).length;
  console.log(
    `SUMMARY|pass=${failed === 0 ? "Y" : "N"}|failed=${failed}|total=${results.length}`
  );
  return failed === 0;
}

function logCoverage() {
  console.log(
    `COVERAGE|CREATE_FAIL=${coverageTracker.CREATE_FAIL}` +
    `|UPDATE_FAIL=${coverageTracker.UPDATE_FAIL}` +
    `|TYPE=${coverageTracker.TYPE}` +
    `|REQUIRED=${coverageTracker.REQUIRED}` +
    `|BOUNDARY=${coverageTracker.BOUNDARY}` +
    `|LENGTH=${coverageTracker.LENGTH}` +
    `|TEMPORAL=${coverageTracker.TEMPORAL}` +
    `|UNKNOWN_CREATE=${coverageTracker.UNKNOWN_CREATE}` +
    `|UNKNOWN_UPDATE=${coverageTracker.UNKNOWN_UPDATE}` +
    `|IMMUTABLE=${coverageTracker.IMMUTABLE}`
  );
}

// HTTP HELPER

async function http(method, path, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  return { status: res.status, text };
}

// TEST REGISTRATION FUNCTION

async function test({ id, name, method, path, expected, body, tags }) {

  const { status } = await http(method, path, body);
  const pass = status === expected;

  const result = { id, name, method, path, expected, actual: status, pass };
  results.push(result);
  logResult(result);

  // treat missing or invalid tags as []
  const safeTags = Array.isArray(tags) ? tags : [];

  safeTags.forEach(tag => {
    if (Object.prototype.hasOwnProperty.call(coverageTracker, tag)) {
      coverageTracker[tag]++;
    }
  });
}

function makeValidBook(id) {
  return {
    id,
    title: "Workshop Reading Copy",
    author: "Sam Lee",
    year: 2020,
    genre: "Fiction",
    summary: "A short record used to test the create endpoint.",
    price: "9.99"
  };
}

function makeValidUpdate() {
  return {
    title: "Workshop Reading Copy Revised",
    author: "Sam Lee",
    year: 2021,
    genre: "Fiction",
    summary: "A revised record used to test the update endpoint.",
    price: "10.50"
  };
}


// REQUIRED BASE TESTS 

async function run() {

  const uniqueId = `b${Date.now()}`;
  logHeader(uniqueId);

  const createPath = API_BASE;
  const updatePath = (id) => `${API_BASE}/${id}`;

  // ---- T01 Valid CREATE ----
  await test({
    id: "T01",
    name: "Valid create",
    method: "POST",
    path: createPath,
    expected: 201,
    body: makeValidBook(uniqueId),
    tags: []
  });

  // ---- T02 Duplicate ID ----
  await test({
    id: "T02",
    name: "Duplicate ID",
    method: "POST",
    path: createPath,
    expected: 409,
    body: makeValidBook(uniqueId),
    tags: ["CREATE_FAIL"]
  });

  // ---- T03 Immutable ID ----
  await test({
    id: "T03",
    name: "Immutable ID on update",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { ...makeValidUpdate(), id: "b999" },
    tags: ["UPDATE_FAIL", "IMMUTABLE"]
  });

  // ---- T04 Unknown field CREATE ----
  await test({
    id: "T04",
    name: "Unknown field CREATE",
    method: "POST",
    path: createPath,
    expected: 400,
    body: { ...makeValidBook(`b${Date.now()+1}`), hack: true },
    tags: ["CREATE_FAIL", "UNKNOWN_CREATE"]
  });

  // ---- T05 Unknown field UPDATE ----
  await test({
    id: "T05",
    name: "Unknown field UPDATE",
    method: "PUT",
    path: updatePath(uniqueId),
    expected: 400,
    body: { ...makeValidUpdate(), hack: true },
    tags: ["UPDATE_FAIL", "UNKNOWN_UPDATE"]
  });
    let testNumber = 6;

  async function extra(name, method, path, expected, body, tags = []) {
    const id = `T${String(testNumber++).padStart(2, "0")}`;
    await test({ id, name, method, path, expected, body, tags });
  }

  const mutable = ["title", "author", "year", "genre", "summary", "price"];
  const required = ["id", ...mutable];
  const candidate = () => makeValidBook(`${uniqueId}${testNumber}`);
  const target = updatePath(uniqueId);
  const currentYear = new Date().getUTCFullYear();

  await extra("Valid update", "PUT", target, 200, makeValidUpdate());

  await extra("Missing target", "PUT", updatePath(`${uniqueId}000`),
    404, makeValidUpdate(), ["UPDATE_FAIL"]);

  await extra("Zero price and current year", "PUT", target, 200,
    { ...makeValidUpdate(), year: currentYear, price: "0.00" },
    ["BOUNDARY", "TEMPORAL"]);

  await extra("Same id still cannot be sent on PUT", "PUT", target, 400,
    { ...makeValidUpdate(), id: uniqueId }, ["UPDATE_FAIL", "IMMUTABLE"]);

  for (const field of required) {
    const book = candidate();
    delete book[field];
    await extra(`Missing ${field} on create`, "POST", createPath, 400,
      book, ["CREATE_FAIL", "REQUIRED"]);

    if (field !== "id") {
      const update = makeValidUpdate();
      delete update[field];
      await extra(`Missing ${field} on update`, "PUT", target, 400,
        update, ["UPDATE_FAIL", "REQUIRED"]);
    }
  }

  const invalid = [
    ["id", 123, "ID must be text", ["TYPE"]],
    ["id", "book-42", "ID format", ["BOUNDARY"]],
    ["id", "b0", "ID must be positive", ["BOUNDARY"]],
    ["title", 123, "Title must be text", ["TYPE"]],
    ["author", 123, "Author must be text", ["TYPE"]],
    ["year", "2020", "Year must be numeric", ["TYPE"]],
    ["genre", 123, "Genre must be text", ["TYPE"]],
    ["summary", 123, "Summary must be text", ["TYPE"]],
    ["price", 9.99, "Price input must be text", ["TYPE"]],
    ["year", 0, "Year below minimum", ["BOUNDARY"]],
    ["year", 2000.5, "Non-integer year", ["BOUNDARY"]],
    ["year", currentYear + 1, "Future publication year", ["BOUNDARY", "TEMPORAL"]],
    ["price", "-0.01", "Negative price", ["BOUNDARY"]],
    ["price", "10.001", "More than two decimal places", ["BOUNDARY"]],
    ["price", "1e2", "Price in scientific notation", ["BOUNDARY"]],
  ];

  for (const [field, maximum] of [
    ["title", 200], ["author", 120], ["genre", 80], ["summary", 2000],
  ]) {
    invalid.push([field, "   ", `Blank ${field}`, ["REQUIRED"]]);
    invalid.push([field, "x".repeat(maximum + 1), `Overlong ${field}`, ["LENGTH"]]);
  }

  for (const [field, value, name, tags] of invalid) {
    await extra(`Create: ${name}`, "POST", createPath, 400,
      { ...candidate(), [field]: value }, ["CREATE_FAIL", ...tags]);

    if (field !== "id") {
      await extra(`Update: ${name}`, "PUT", target, 400,
        { ...makeValidUpdate(), [field]: value }, ["UPDATE_FAIL", ...tags]);
    }
  }

  const pass = logSummary();
  logCoverage();

  process.exit(pass ? 0 : 1);
}

run().catch(err => {
  console.error("ERROR", err);
  process.exit(2);
});
