const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const surveyRoutes = require("./routes/survey.routes");
const generalRoutes = require("./routes/general.routes");
const userRoutes = require("./routes/user.routes");
const panelRoutes = require("./routes/panel.routes");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: { origin: "*" },
    path: "/encuestaconexion/api/socket.io",
});

app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
    req.io = io;
    next();
});

app.use(surveyRoutes);
app.use(generalRoutes);
app.use(userRoutes);
app.use("/encuestaconexion/api", panelRoutes);

app.get("/ping", (req, res) => {
  res.send("pong");
});
module.exports = app;
