const express = require("express");
const cors = require("cors");
const { getRegistros } = require("./services/registros.service");

const app = express();
app.use(cors());

// 👉 endpoint que usa React
app.get("/api/registros", async (req, res) => {
  try {
    const data = await getRegistros();
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error backend" });
  }
});

app.listen(5031, () => {
  console.log("🚀 Backend corriendo en http://localhost:5031");
});