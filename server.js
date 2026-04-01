const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// Import routes
const authRoutes = require("./routes/authroutes");

// Route prefix
app.use("/api", authRoutes);

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`GEHU Backend running on http://localhost:${PORT}`);
});