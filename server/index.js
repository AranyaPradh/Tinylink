require("dotenv").config();
const express = require("express");
const path = require("path");
const linksRouter = require("./routes/links");
const { getAllLinks, getLinkByCode, incrementClicks } = require("./models/linkModel");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "../public")));

// API routes
app.use("/api/links", linksRouter);

// Dashboard Route (THIS WAS MISSING)
app.get("/", async (req, res) => {
  try {
    const links = await getAllLinks();
    res.render("index", {
      links,
      baseUrl: process.env.BASE_URL
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// Health check
app.get("/healthz", (req, res) => {
  res.json({ ok: true, version: "1.0" });
});

// Stats page
app.get("/code/:code", async (req, res) => {
  const code = req.params.code;
  const link = await getLinkByCode(code);

  if (!link) return res.status(404).send("Not found");

  res.render("code", {
    link,
    baseUrl: process.env.BASE_URL,
  });
});

// Redirect
app.get("/:code", async (req, res) => {
  const code = req.params.code;
  const link = await getLinkByCode(code);

  if (!link) return res.status(404).send("Not found");

  await incrementClicks(code);

  return res.redirect(302, link.url);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`TinyLink running on port ${PORT}`));
