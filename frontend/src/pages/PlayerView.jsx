import { socket } from "../utils/socket";
import { useState, useEffect } from "react";

export default function PlayerView() {
    const [name, setName] = useState("");
    const [question, setQuestion] = useState(null);
    const [joined, setJoined] = useState(false);

    const joinRoom = () => {
        if (!name.trim() || joined) return;
        socket.emit("join-room", {
            roomCode: "ABC123",
            name,
            role: "player",
        });

        setJoined(true);
    };

    useEffect(() => {
        socket.on("new-question", (q) => {
            setQuestion(q);
        });

        return () => socket.off("new-question");
    }, []);

    const answer = (index) => {
        socket.emit("answer-question", {
            roomCode: "ABC123",
            optionIndex: index,
        });
    };

    return (
        <div style={{ maxWidth: 400, margin: "auto", textAlign: "center" }}>
            {!question ? (
                <>
                    <h2>Únete a la encuesta</h2>

                    <input
                        placeholder="Tu nombre"
                        value={name}
                        disabled={joined}
                        onChange={(e) => setName(e.target.value)}
                        style={{ padding: 8, width: "100%", marginBottom: 10 }}
                    />
                    <button
                        onClick={joinRoom}
                        disabled={!name.trim() || joined}
                        style={{
                            padding: 10,
                            width: "100%",
                            backgroundColor: joined ? "#ccc" : "#007bff",
                            color: "white",
                            border: "none",
                            cursor: joined ? "not-allowed" : "pointer",
                        }}
                    >
                        {joined ? "Registrado ✔" : "Entrar"}
                    </button>

                    {joined && (
                        <p style={{ marginTop: 10, color: "#28a745" }}>
                            Esperando la siguiente pregunta…
                        </p>
                    )}
                </>
            ) : (
                <>
                    <h2>{question.question}</h2>

                    {question.options.map((opt, idx) => (
                        <button
                            key={idx}
                            onClick={() => answer(idx)}
                            style={{
                                display: "block",
                                width: "100%",
                                margin: "8px 0",
                                padding: 10,
                            }}
                        >
                            {opt}
                        </button>
                    ))}
                </>
            )}
        </div>
    );
}