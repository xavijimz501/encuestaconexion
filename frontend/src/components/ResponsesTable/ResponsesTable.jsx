import { useEffect, useState } from "react";
import { Table } from "antd";
import { getFullResponses } from "../../services/survey.api";

export default function ResponsesTable({ stateId, nivel }) {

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
            const { data } = await getFullResponses({ stateId, nivel });

            const rows = data.data || [];

            if (rows.length === 0) {
                setColumns([]);
                setData([]);
                return;
            }

            // generar columnas dinámicamente
            const cols = Object.keys(rows[0]).map(key => ({
                title: key,
                dataIndex: key,
                key: key
            }));

            setColumns(cols);
            setData(rows);

        } catch (error) {
            console.error("Error cargando respuestas", error);
            setData([]);
            setColumns([]);
        }
    };

    return (
        <div className="table-section">

            <h3>Respuestas completas</h3>

            <Table
                columns={columns}
                dataSource={data}
                rowKey="response_id"
                scroll={{ x: "max-content" }}
                pagination={{ pageSize: 20 }}
            />

        </div>
    );
}