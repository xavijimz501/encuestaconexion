import { Table } from "antd";
import { useEffect, useState } from "react";
import { getFullResponsesMultiple } from "../../services/survey.api";

export default function MultipleAnswersTable({ stateId, nivel }) {

    const [data, setData] = useState([]);
    const [columns, setColumns] = useState([]);

    useEffect(() => {
        setData([]);
        setColumns([]);
        if (!stateId || !nivel) return;
        loadData();
    }, [stateId, nivel]);

    const loadData = async () => {
        try {
            const { data } = await getFullResponsesMultiple({
                stateId,
                nivel
            });

            const rows = data.data;

            if (rows.length === 0) {
                setColumns([]);
                setData([]);
                return;
            }

            // generar columnas dinámicamente
            const cols = Object.keys(rows[0]).map(key => ({
                title: key,
                dataIndex: key,
                key: key,
                width: 140
            }));

            setColumns(cols);
            setData(rows);
        } catch (error) {
            console.error("Error cargando respuestas múltiples", error);
            setData([]);
            setColumns([]);
        }



    };

    return (
        <div className="table-section">

            <h3>Respuestas múltiples</h3>

            <Table
                columns={columns}
                dataSource={data}
                rowKey="response_id"
                pagination={{ pageSize: 20 }}
                scroll={{ x: "max-content" }}
                size="small"
            />

        </div>
    );
}