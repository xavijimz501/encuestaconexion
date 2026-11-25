const { Server } = require("socket.io");

function initSocket(server) {
  const io = new Server(server, {
    cors: { origin: "*" },
    path: "/encuestaconexion/api/socket.io",
  });

  let activeSession = null;
  
  // let connectedSockets = new Set();
  // let finishedCount = 0;

  let participants = new Map();
  // key: socket.id
  // value: { completed: boolean }

  function emitStats() {
    const connected = participants.size;

    const finished = Array.from(participants.values())
      .filter(p => p.completed).length;

    const active = Math.max(connected - finished, 0);

    const percentage =
      connected > 0
        ? Math.min(Math.round((finished / connected) * 100), 100)
        : 0;

    io.emit("survey:stats", {
      connected,
      finished,
      active,
      percentage,
    });
  }

  io.on("connection", (socket) => {
    console.log("🟢 conectado:", socket.id);

    if (activeSession) {
      socket.emit("survey:active", activeSession);
    }

    socket.on("survey:start", (payload) => {
      activeSession = {
        sessionId: Date.now(),
        ...payload,
      };

      participants.clear();

      io.emit("survey:start", activeSession);
      emitStats();
    });

    socket.on("survey:end", () => {
      activeSession = null;
      participants.clear();

      io.emit("survey:end");
      emitStats();
    });

    socket.on("survey:join", () => {
      participants.set(socket.id, { completed: false });
      emitStats();
    });

    socket.on("survey:completed", () => {
      const participant = participants.get(socket.id);

      if (participant && !participant.completed) {
        participant.completed = true;
        participants.set(socket.id, participant);
        emitStats();
      }
    });

    socket.on("disconnect", () => {
      participants.delete(socket.id);
      emitStats();
      console.log("🔴 desconectado:", socket.id);
    });
  });
}

module.exports = { initSocket };
