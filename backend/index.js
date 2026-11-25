require("dotenv").config({ path: __dirname + "/.env" });
const http = require("http");
const app = require("./app");
const { initSocket } = require("./sockets/socket.handler");
const db = require("./config/db");

const server = http.createServer(app);

initSocket(server);



async function start() {
  try {
    const conn = await db.getConnection();
    await conn.ping();
    conn.release();

    console.log("BD conectada correctamente");

    server.listen(5031, () => {
      console.log("API + Socket corriendo en 5031");
    });

  } catch (err) {
    console.error("❌ Error conectando a BD:", err.message);
    process.exit(1); // mata la app
  }
}

start();
