const path = require("path");
const express = require("express");
const enquiryHandler = require("./api/enquiry.js");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

app.set("trust proxy", true);
app.use(express.json({ limit: "64kb" }));

app.all("/api/enquiry", (req, res) => {
  Promise.resolve(enquiryHandler(req, res)).catch((err) => {
    console.error("Unhandled enquiry error:", err);
    if (!res.headersSent) {
      res.status(500).json({ error: "Internal server error." });
    }
  });
});

// Serve only public frontend directories and known static pages.
app.use("/css", express.static(path.join(__dirname, "css")));
app.use("/js", express.static(path.join(__dirname, "js")));
app.use("/photos", express.static(path.join(__dirname, "photos")));

app.get("/favicon.svg", (req, res) => {
  res.sendFile(path.join(__dirname, "favicon.svg"));
});

const pages = ["index", "about", "academics", "admissions", "gallery", "enquire"];
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});
for (const page of pages) {
  app.get(`/${page}.html`, (req, res) => {
    res.sendFile(path.join(__dirname, `${page}.html`));
  });
  if (page !== "index") {
    app.get(`/${page}`, (req, res) => {
      res.sendFile(path.join(__dirname, `${page}.html`));
    });
  }
}

app.use((req, res) => {
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({ error: "Not found" });
  }
  return res.status(404).sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, HOST, () => {
  console.log(`Procon Comprehensive Academy running on http://${HOST}:${PORT}`);
});
