import { io } from "socket.io-client";

export const socket = io("http://localhost:5031", {
  path: "/encuestaconexion/api/socket.io",
  transports: ["websocket", "polling"],
});

// export const socket = io("http://172.25.30.64", {
//   path: "/encuestaconexion/api/socket.io",
//   transports: ["websocket", "polling"],
// });

// export const socket = io("https://upsrc.buengobierno.gob.mx", {
//   path: "/encuestaconexion/api/socket.io",
//   transports: ["websocket", "polling"],
// });