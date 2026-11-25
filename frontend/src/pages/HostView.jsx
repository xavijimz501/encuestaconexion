
import { useEffect, useState } from "react";
import { socket } from "../utils/socket";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
export default function HostView() {
    const [players, setPlayers] = useState([]);
    const [answers, setAnswers] = useState([]);

    useEffect(() => {

        socket.emit("join-room", {
            roomCode: "ABC123",
            name: "HOST",
            role: "host",
        });

        socket.on("player-joined", (player) => {
            setPlayers((prev) => [...prev, player]);
        });


        socket.on("answers-update", (data) => {
            setAnswers(data.answersDetail);
        });

        return () => {
            socket.off("player-joined");
            socket.off("answers-update");
        };
    }, []);

    const startQuestion = () => {
        socket.emit("start-question", {
            roomCode: "ABC123",
        });
    };

    const chartData = Object.values(
        answers.reduce((acc, curr) => {
            const key = curr.option;
            if (!acc[key]) {
                acc[key] = {
                    option: `Opción ${key + 1}`,
                    total: 0,
                };
            }
            acc[key].total++;
            return acc;
        }, {})
    );

    return (
        <div style={{ maxWidth: 800, margin: "auto" }}>
            <h2>Panel del Host</h2>

            <button onClick={startQuestion} style={{ padding: 10 }}>
                Enviar pregunta
            </button>

            <h3>👥 Participantes conectados: {players.length}</h3>
            <ul>
                {players.map((p) => (
                    <li key={p.id}>{p.name}</li>
                ))}
            </ul>

            <h3>📊 Respuestas en tiempo real ({answers.length})</h3>

            <ul>
                {answers.map((a, i) => (
                    <li key={i}>
                        <strong>{a.name}</strong> → opción {a.option + 1}
                    </li>
                ))}
            </ul>

             <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData} fill="#8884d8">
                    <XAxis dataKey="option" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="total" />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}