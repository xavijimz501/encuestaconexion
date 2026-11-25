const { Server } = require("socket.io");

function initSocket(server) {

  const io = new Server(server, {
    cors: { origin: "*" },
    path: "/encuestaconexion/api/socket.io",
  });

  // ===============================
  // ESTADO POR NIVEL
  // ===============================

  const surveys = {
    media: createSurveyState(),
    superior: createSurveyState(),
  };

  function createSurveyState() {
    return {
      activeSession: null,
      connected: new Set(),
      finished: 0,
    };
  }

  // ===============================
  // EMITIR ESTADÍSTICAS
  // ===============================

  function emitStats(type) {
    const survey = surveys[type];

    const connected = survey.connected.size;
    const finished = survey.finished;
    const active = Math.max(connected - finished, 0);
    const percentage =
      connected > 0 ? Math.round((finished / connected) * 100) : 0;

    io.to(type).emit("survey:stats", {
      connected,
      finished,
      active,
      percentage,
    });
  }

  // ===============================
  // SOCKET EVENTS
  // ===============================

  io.on("connection", (socket) => {

    // Unirse a nivel
    socket.on("survey:join", (type) => {
      if (!surveys[type]) return;

      socket.join(type);
      surveys[type].connected.add(socket.id);

      emitStats(type);
    });

    // Iniciar encuesta
    socket.on("survey:start", ({ type, payload }) => {
      const survey = surveys[type];
      if (!survey) return;

      survey.activeSession = {
        sessionId: Date.now(),
        ...payload,
      };

      survey.connected.clear();
      survey.finished = 0;

      io.to(type).emit("survey:start", survey.activeSession);
      emitStats(type);
    });

    // Encuesta completada por usuario
    socket.on("survey:completed", (type) => {
      const survey = surveys[type];
      if (!survey) return;

      if (!socket.hasCompleted) {
        socket.hasCompleted = true;
        survey.finished++;

        emitStats(type);

        // Notificar al ADMIN que alguien terminó
        io.to("admin").emit("survey:refresh-dashboard", {
          type,
          stateId: survey.activeSession?.estadoId
        });
      }
    });

    // Finalizar encuesta desde admin
    socket.on("survey:end", (type) => {
      const survey = surveys[type];
      if (!survey) return;

      survey.activeSession = null;
      survey.connected.clear();
      survey.finished = 0;

      io.to(type).emit("survey:end");
      emitStats(type);

      // 🔥 Avisar al admin que terminó
      io.to("admin").emit("survey:ended", { type });
    });

    // Admin se une
    socket.on("admin:join", () => {
      socket.join("admin");
      console.log(`Admin connected: ${socket.id}`);
    });

    // Desconexión
    socket.on("disconnect", () => {
      for (const type in surveys) {
        const survey = surveys[type];

        if (survey.connected.has(socket.id)) {
          survey.connected.delete(socket.id);
          emitStats(type);
        }
      }
    });

  });

}

module.exports = { initSocket };