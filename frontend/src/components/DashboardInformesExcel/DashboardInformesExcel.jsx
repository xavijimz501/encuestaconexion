import { useState } from "react";
import { Button, Card, Select, Space, Typography, message } from "antd";
import { FileExcelOutlined } from "@ant-design/icons";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { getReporteEncuesta } from "../../services/general.api";

const { Title, Text } = Typography;

export default function GenerarInformes({ states = [] }) {
    const [stateId, setStateId] = useState("");
    const [loadingNivel, setLoadingNivel] = useState(null);

    async function generarInforme(nivel) {
        if (!stateId) {
            message.warning("Selecciona un estado antes de generar el informe");
            return;
        }
        const estadoSeleccionado = states.find(
            (estado) => String(estado.id_entidad) === String(stateId)
        );

        const nombreEstado = (estadoSeleccionado?.entidad_federativa || "estado")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-zA-Z0-9_-]/g, "_");

        try {
            setLoadingNivel(nivel);

            const { data: response } = await getReporteEncuesta(
                stateId,
                nivel
            );

            const registros = response.data;

            if (!Array.isArray(registros) || registros.length === 0) {
                message.info("No hay registros para generar el informe");
                return;
            }

            const worksheet = XLSX.utils.json_to_sheet(registros);
            const workbook = XLSX.utils.book_new();

            XLSX.utils.book_append_sheet(
                workbook,
                worksheet,
                nivel === "media" ? "Media" : "Superior"
            );

            const contenido = XLSX.write(workbook, {
                bookType: "xlsx",
                type: "array"
            });

            const blob = new Blob([contenido], {
                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            });

            saveAs(
                blob,
                `informe_${nivel}_${nombreEstado}.xlsx`
            );

            message.success("Informe generado correctamente");
        } catch (error) {
            console.error("Error generando informe:", error);
            message.error("No fue posible generar el informe");
        } finally {
            setLoadingNivel(null);
        }
    }

    return (
        <Card style={{ marginTop: 16 }}>
            <Title level={4}>Generación de informes</Title>

            <Text type="secondary">
                Selecciona el estado y genera el informe correspondiente.
            </Text>

            <div style={{ marginTop: 24, maxWidth: 450 }}>
                <Select
                    showSearch
                    allowClear
                    placeholder="Seleccionar estado"
                    optionFilterProp="label"
                    value={stateId || undefined}
                    onChange={(value) => setStateId(value || "")}
                    options={states.map((estado) => ({
                        value: String(estado.id_entidad),
                        label: estado.entidad_federativa
                    }))}
                    style={{ width: "100%" }}
                />
            </div>

            <Space
                wrap
                size="middle"
                style={{ marginTop: 24 }}
            >
                <Button
                    type="primary"
                    icon={<FileExcelOutlined />}
                    loading={loadingNivel === "media"}
                    disabled={Boolean(loadingNivel)}
                    onClick={() => generarInforme("media")}
                >
                    Informe Media
                </Button>

                <Button
                    type="primary"
                    icon={<FileExcelOutlined />}
                    loading={loadingNivel === "superior"}
                    disabled={Boolean(loadingNivel)}
                    onClick={() => generarInforme("superior")}
                >
                    Informe Superior
                </Button>
            </Space>
        </Card>
    );
}