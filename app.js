require("dotenv").config();
const express = require("express");
const connectDB = require("./src/config/db");
const authRoutes = require("./src/routes/auth.routes");
const userRoutes = require("./src/routes/user.routes");
const projectRoutes = require("./src/routes/project.routes");
const taskRoutes = require("./src/routes/task.routes");
const errorHandler = require("./src/middlewares/errorHandler");

const path = require("path");

const app = express();
app.use(express.json());

connectDB();

app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.get("/health", (req, res) => {
  res.json({ status: "OK" });
});

app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/projects", projectRoutes);
app.use("/tasks", taskRoutes);

app.use(errorHandler);
app.use((req, res) => {
  res.status(404).json({ message: "Route Not found" });
});

module.exports = app;
