import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,Cell } from "recharts";
import { getQuestionStats } from "../services/survey.api";

export default function ChartSectionBar({ stateId, nivel, questionId }) {

    const [chartData, setChartData] = useState([]);
    const colores = [
  '#a11544', '#237a4e',
  '#db9b2a', '#c6b27f', '#3c6b62', '#7e3848',
  '#d5d5db', '#9d2247', '#1e5b4f', '#a57f2c',
  '#e6d194', '#002f2a', '#611232', '#98989a'
];
const sortedData = [...chartData].sort((a, b) => b.total - a.total);



    useEffect(() => {
        // console.log("Cargando gráfica", { stateId, nivel, questionId });
        if (!stateId || !questionId) return;

        loadData();

    }, [stateId, nivel, questionId]);

    const loadData = async () => {
        try {

            const { data } = await getQuestionStats({
                stateId: stateId,
                nivel,
                questionId
            });
            console.log("Stats", data.data);

            setChartData(data.data);

        } catch (error) {
            console.error("Error cargando gráfica", error);
        }
    };

    if (!questionId) return null;

    return (
        <ResponsiveContainer width="100%" height={300}>
            <BarChart data={sortedData}>

                <XAxis
                    dataKey="label"
                    tickFormatter={(value) =>
                        value.length > 20 ? value.substring(0, 20) + "..." : value
                    }
                />
                <YAxis allowDecimals={false} />
                <Tooltip />

                <Bar dataKey="total">
                {sortedData.map((entry, index) => (
                    <Cell
                    key={`cell-${index}`}
                    fill={colores[index % colores.length]}
                    />
                ))}
                </Bar>

            </BarChart>
        </ResponsiveContainer>
    );
}