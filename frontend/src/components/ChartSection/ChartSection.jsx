import { useState, useEffect } from "react";
import ChartSectionBar from "../BarChart";
import { getQuiestionsByNivel } from "../../services/survey.api";
import "./ChartSection.css";
export default function ChartSection({ stateId, nivel }) {

    const [questionId, setQuestionId] = useState();
    const [questions, setQuestions] = useState([]);

    useEffect(() => {
        if (!nivel) return;

        setQuestionId();
        loadQuestions();
    }, [nivel]);

    const loadQuestions = async () => {
        try {
            const { data } = await getQuiestionsByNivel(nivel);
            setQuestions(data.data);
            if (data.data.length > 0) {
                setQuestionId(data.data[0].id);
            }
        } catch (error) {
            console.error("Error cargando preguntas", error);
        }
    };

    return (
        <div className="chart-section">

            <h3>Resultados por pregunta</h3>

            <select
                value={questionId}
                onChange={(e) => setQuestionId(e.target.value)}
            >
                <option>Selecciona pregunta</option>
                {questions.map(q => (
                    <option key={q.id} value={q.id}>
                        {q.texto}
                    </option>
                ))}
            </select>

            <ChartSectionBar
                stateId={stateId}
                nivel={nivel}
                questionId={questionId}
            />

        </div>
    )
}