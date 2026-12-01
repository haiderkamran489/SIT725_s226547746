# SIT725 4.2P · Student Recipes with MongoDB

Haider Kamran · s226547746

This is the database upgrade of [my Task 3.2P Student Recipes app](../3.2P). It keeps the green Materialize layout, hero image, recipe cards, Add a Recipe modal and GET /api/recipes. The original server returned a hard-coded array and the modal logged submissions. In 4.2P, Express reads, filters and saves records in MongoDB. The browser sends requests and displays the server's results.

My sample recipe is scrambled eggs on toast, a quick meal I make. The other samples are a chickpea and cucumber wrap and a teriyaki salmon rice bowl. All costs are illustrative Australian-dollar estimates per serving. The distinct document fields are mealName, prepMinutes, costCents, servings, ingredients and method.

## 1. Put the project in the previous repository

Unzip the download in Finder. Move its **4.2P** folder alongside **3.2P** in your existing **SIT725_s226547746** repository. Check the path by running:

```sh
cd ~/Desktop/f/SIT725_s226547746
git status -sb
ls
```

## 2. Start MongoDB on an Intel Mac with macOS Sequoia

Check Node.js and the Intel Homebrew path. On the 2019 Intel MacBook Pro in this setup, uname reports x86_64 and Homebrew's prefix is /usr/local.

```sh
uname -m
sw_vers -productVersion
brew --prefix
node -v
npm -v
```

Install MongoDB Community 8.0 if needed. If your local MongoDB is already running and the ping below works, you can use that instance.

```sh
brew tap mongodb/brew
brew trust mongodb/brew
brew install mongodb-community@8.0
brew services start mongodb-community@8.0
mongosh "mongodb://127.0.0.1:27017/admin" --quiet --eval 'db.runCommand({ ping: 1 })'
```

A successful ping includes **ok: 1**. If Homebrew reports missing Command Line Tools, run **xcode-select --install**, complete the macOS prompt, then rerun the MongoDB commands. [MongoDB Community 8.0 installation on macOS](https://www.mongodb.com/docs/v8.0/tutorial/install-mongodb-on-os-x/).

If the Homebrew install stalls and MongoDB is already running on port 27017, proceed to step 3 using that server. MongoDB also provides a [manual installation for Intel Macs](https://www.mongodb.com/docs/v8.0/tutorial/install-mongodb-on-os-x-tarball/).

## 3. Install the app, load sample data and start Express

```sh
cd ~/Desktop/f/SIT725_s226547746/4.2P
npm ci
npm run seed
npm start
```

Open [the running app](http://127.0.0.1:3000) in Chrome or Safari. Leave this Terminal window running. If something already uses port 3000, run **PORT=3001 npm start** and open **http://127.0.0.1:3001**. The app uses the database **student_recipes_42p** and the **recipes** collection. On a fresh database, the seed adds three recipes. Running it again preserves the existing recipes and adds zero new sample records.

## 4. Try the features and capture evidence

Use **Shift–Command–4** on macOS to capture each area. Keep the browser address or terminal command visible so the screenshots identify what ran.

1. **App and sample data.** Capture the browser with the three seeded recipes visible. Select **A$5 or less** to check the $7.20 salmon recipe disappears, then return to **Any budget**.
2. **Create a record.** Click **Add a recipe** and enter your own second recipe. For example, use **Tuna and Corn Toastie**, **10** minutes, **3.40** per serve, **1** serving, **bread, tuna, corn, cheese**, and **Mix the tuna and corn, add cheese and toast until golden.** Click **Save recipe**. Capture the new card and the **Recipe saved** message.
3. **Show the database record.** Keep the app running and open a second Terminal tab. Run the command below, changing the meal name if you used a different one. Capture the query and the returned document.
4. **Verify persistence.** In the first Terminal tab, stop Express with **Control–C** and run **npm start** again. Reload the app and check that your new card is still present. You can include a screenshot of the restarted server or the browser after reload.

```sh
mongosh "mongodb://127.0.0.1:27017/student_recipes_42p" --quiet \
  --eval 'db.recipes.findOne({ mealName: "Tuna and Corn Toastie" })'
```

If your installation includes `mongoexport` and you need another way to show the database record, use:

```sh
mongoexport --uri 'mongodb://127.0.0.1:27017/student_recipes_42p' \
  --collection recipes --query '{"mealName":"Tuna and Corn Toastie"}' --jsonArray --pretty
```

The stored example cost should be **costCents: 340**, with an **_id** supplied by MongoDB. You can also open the [raw JSON endpoint](http://127.0.0.1:3000/api/recipes) for an extra screenshot of the REST response.

## 5. How the code works

- **recipe.js** connects to MongoDB and defines the fields and validation rules. It converts an entered cost such as 3.40 into 340 cents.
- **seed.js** inserts the three sample documents. Fixed IDs prevent extra copies when you run it again.
- **server.js** serves the existing app layout. GET /api/recipes queries MongoDB. GET /api/recipes?maxCost=5 applies a MongoDB filter. POST /api/recipes accepts recipe details, validates them and saves the new document.
- **public/js/scripts.js** submits the modal and displays the returned recipe cards. The browser renders the result while the server handles validation, filtering and persistence.

## 6. Commit, push and submit

Check the GitHub instructions in your original **Task 1.3P** brief for any course-specific requirements. The commands below use the same main branch and task-folder layout as 3.2P.

```sh
cd ~/Desktop/f/SIT725_s226547746
git status -sb
git remote -v
git add -- 4.2P
git diff --cached --stat
git commit -m "4.2P: connect Student Recipes to MongoDB"
git push origin main
```

Check that **4.2P** and the commit appear in the [GitHub repository](https://github.com/haiderkamran489/SIT725_s226547746). Make one evidence document with your name, student ID, GitHub link, screenshots with brief captions, and the references below. Export it as PDF and upload it to **OnTrack**.

## References

- Deakin University. *SIT 725 Prac 4 Databases*, slides 12–22. Workshop slides supplied in class.
- [MongoDB. Install MongoDB Community Edition 8.0 on macOS](https://www.mongodb.com/docs/v8.0/tutorial/install-mongodb-on-os-x/).
- [Mongoose. Connections](https://mongoosejs.com/docs/8.x/docs/connections.html) and [Validation](https://mongoosejs.com/docs/8.x/docs/validation.html).
- [Express. Basic routing](https://expressjs.com/en/starter/basic-routing/).
- [MDN. Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch).
- [GitHub Docs. Pushing commits to a remote repository](https://docs.github.com/en/get-started/using-git/pushing-commits-to-a-remote-repository).
