const express = require("express");
const cors = require("cors");

const port = 3000;
const app = express();

app.use(cors()); // <--- FIX: allow frontend at 127.0.0.1:5500 to call backend
app.use(express.static(__dirname));
app.use(express.urlencoded({ extended: true }));

app.get("/test", (req, res) => {
  res.json("Testing 1,2,3");
});

// Sentinel Hub proxy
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
    console.log("TOKEN", data)
    res.json(data); // send token back to frontend
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
