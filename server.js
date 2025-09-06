const express = require("express");
const cors = require("cors");
const { spawn } = require("child_process");

const port = 3000;
const app = express();

app.use(cors());
app.use(express.json()); // allow JSON input
app.use(express.urlencoded({ extended: true }));

// Test route
app.get("/test", (req, res) => {
  res.json("Testing 1,2,3");
});

// Sentinel Hub proxy (already works)
app.post("/get-token", async (req, res) => {
  try {
    const response = await fetch("https://services.sentinel-hub.com/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: "06884164-bc26-45e2-a19a-f6016333ddfd",
        client_secret: "7PcfiItuKCTwJ3OXwkvyRkWwv6EnvpP6",
        grant_type: "client_credentials",
      }),
    });

    const data = await response.json();
    console.log("TOKEN", data);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// New route: run Python prediction
app.post("/predict", (req, res) => {
  const { lat, lon } = req.body;

  if (!lat || !lon) {
    return res.status(400).json({ error: "Missing coordinates" });
  }

  const py = spawn("python", ["predict.py"]);

  let output = "";
  py.stdout.on("data", (data) => {
    output += data.toString();
  });

  py.stderr.on("data", (data) => {
    console.error(`Python error: ${data}`);
  });

  py.on("close", (code) => {
    try {
      const result = JSON.parse(output);
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: "Failed to parse Python output" });
    }
  });

  // send lat/lon JSON to Python
  py.stdin.write(JSON.stringify({ lat, lon }));
  py.stdin.end();
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
