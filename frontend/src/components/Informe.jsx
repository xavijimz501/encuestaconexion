import { useEffect, useState } from "react";
import {
    Table,
    Button,
    Modal,
    Form,
    Select,
    Input,
    Space,
    message
} from "antd";

import {
    getEscuelas,
    getInformes,
    createInforme,
    updateInforme
} from "../services/survey.api";

import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const { TextArea } = Input;

export default function Informe() {

    const [informes, setInformes] = useState([]);
    const [escuelas, setEscuelas] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form] = Form.useForm();
    const escuelasUsadas = informes.map(i => i.idescuela);
    useEffect(() => {
        loadInformes();
        loadEscuelas();
    }, []);

    async function loadInformes() {
        try {
            const { data } = await getInformes();
            setInformes(data.data || []);
        } catch (error) {
            message.error("Error cargando informes");
        }
    }

    async function loadEscuelas() {
        try {
            const { data } = await getEscuelas();
            setEscuelas(data.data || []);
        } catch (error) {
            message.error("Error cargando escuelas");
        }
    }

    function openModal(informe = null) {

        if (informe) {
            setEditing(informe);

            form.setFieldsValue({
                ...informe
            });

        } else {

            setEditing(null);
            form.resetFields();

        }

        setModalOpen(true);
    }

    function closeModal() {
        setModalOpen(false);
    }

    async function handleSubmit(values) {

        try {

            if (editing) {

                await updateInforme(editing.idinforme, values);
                message.success("Informe actualizado");

            } else {

                await createInforme(values);
                message.success("Informe creado");

            }

            closeModal();
            loadInformes();

        } catch (error) {

            message.error("Error guardando informe");

        }
    }

    function exportExcel() {

        const dataExport = informes.map(i => ({
            Escuela: i.nombre_instituto,
            Entidad: i.entidad,
            Nivel: i.nivel,
            Inicio: i.general,
            Estacion_1: i.estacion_1,
            Estacion_2: i.estacion_2,
            Estacion_3: i.estacion_3,
            Estacion_4: i.estacion_4,
            Estacion_5: i.estacion_5,
            Cierre_Premiacion: i.contratiempos,
            Mejoras: i.mejoras
        }));

        const ws = XLSX.utils.json_to_sheet(dataExport);

        const wb = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(wb, ws, "Informes");

        const buffer = XLSX.write(wb, {
            bookType: "xlsx",
            type: "array"
        });

        const blob = new Blob([buffer], {
            type: "application/octet-stream"
        });

        saveAs(blob, "informes_rally.xlsx");

    }
    const columns = [

        {
            title: "ID",
            dataIndex: "idinforme",
            sorter: (a, b) => a.idinforme - b.idinforme
        },

        {
            title: "Escuela",
            dataIndex: "nombre_instituto",
            sorter: (a, b) =>
                a.nombre_instituto.localeCompare(b.nombre_instituto)
        },

        {
            title: "Entidad",
            dataIndex: "entidad",
            filters: [...new Set(informes.map(i => i.entidad))].map(v => ({
                text: v,
                value: v
            })),
            onFilter: (value, record) => record.entidad === value,
            sorter: (a, b) =>
                a.entidad.localeCompare(b.entidad)
        },

        {
            title: "Nivel",
            dataIndex: "nivel",
            filters: [...new Set(informes.map(i => i.nivel))].map(v => ({
                text: v,
                value: v
            })),
            onFilter: (value, record) => record.nivel === value,
            sorter: (a, b) =>
                a.nivel.localeCompare(b.nivel)
        },



        {
            title: "Inicio",
            dataIndex: "general",
            render: (text) => (
                <div
                    style={{
                        whiteSpace: "pre-line",
                        maxWidth: 300
                    }}
                >
                    {text}
                </div>
            )
        }
        // {
        //     title: "Estación 1",
        //     dataIndex: "estacion_1",
        //     width: 200
        // },
        // {
        //     title: "Estación 2",
        //     dataIndex: "estacion_2",
        //     width: 200
        // },
        // {
        //     title: "Estación 3",
        //     dataIndex: "estacion_3",
        //     width: 200
        // },
        // {
        //     title: "Estación 4",
        //     dataIndex: "estacion_4",
        //     width: 200
        // },
        // {
        //     title: "Estación 5",
        //     dataIndex: "estacion_5",
        //     width: 200
        // },
        , {
            title: "Cierre y Premiación",
            dataIndex: "contratiempos",
            render: (text) => (
                <div
                    style={{
                        whiteSpace: "pre-line",
                        maxWidth: 300
                    }}
                >
                    {text}
                </div>
            )
        },
        // {
        //     title: "Mejoras",
        //     dataIndex: "mejoras",
        //     render: (text) => (
        //         <div
        //             style={{
        //                 whiteSpace: "pre-line",
        //                 maxWidth: 300
        //             }}
        //         >
        //             {text}
        //         </div>
        //     )
        // },

        {
            title: "Acciones",
            render: (_, record) => (
                <Button type="link" onClick={() => openModal(record)}>
                    Editar
                </Button>
            )
        }

    ];
    const mergedColumns = columns.map((col, index) => ({
        ...col,
        onHeaderCell: (column) => ({
            width: column.width,
            onResize: handleResize(index)
        })
    }));
    return (
        <div style={{ padding: 20 }}>

            <Space style={{ marginBottom: 20 }}>

                <Button
                    type="primary"
                    onClick={() => openModal()}
                >
                    Nuevo Informe
                </Button>

                <Button
                    onClick={exportExcel}
                >
                    Exportar Excel
                </Button>

            </Space>

            <Table
                rowKey="idinforme"
                columns={columns}
                dataSource={informes}
            />

            <Modal
                title={editing ? "Editar Informe" : "Nuevo Informe"}
                open={modalOpen}
                onCancel={closeModal}
                footer={null}
                width={800}
            >

                <Form
                    layout="vertical"
                    form={form}
                    onFinish={handleSubmit}
                >

                    <Form.Item
                        label="Escuela"
                        name="idescuela"
                        rules={[{ required: true }]}
                    >

                        {/* <Select
                            showSearch
                            placeholder="Seleccionar escuela"
                            optionFilterProp="label"
                            options={escuelas.map(e => ({
                                value: e.id,
                                label: `${e.entidad} - ${e.nombre_instituto} - ${e.nivel}`,
                                extra: e
                            }))}
                        /> */}
                        <Select
                            showSearch
                            placeholder="Seleccionar escuela"
                            optionFilterProp="label"
                            options={escuelas.map(e => ({
                                value: e.id,
                                label: `${e.entidad} - ${e.nombre_instituto} - ${e.nivel}`,
                                disabled: escuelasUsadas.includes(e.id)
                            }))}
                        />
                    </Form.Item>

                    <Form.Item
                        label="Inicio"
                        name="general"
                    >
                        <TextArea rows={3} />
                    </Form.Item>

                    <Form.Item
                        label="Estación 1"
                        name="estacion_1"
                    >
                        <TextArea rows={2} />
                    </Form.Item>

                    <Form.Item
                        label="Estación 2"
                        name="estacion_2"
                    >
                        <TextArea rows={2} />
                    </Form.Item>

                    <Form.Item
                        label="Estación 3"
                        name="estacion_3"
                    >
                        <TextArea rows={2} />
                    </Form.Item>

                    <Form.Item
                        label="Estación 4"
                        name="estacion_4"
                    >
                        <TextArea rows={2} />
                    </Form.Item>

                    <Form.Item
                        label="Estación 5"
                        name="estacion_5"
                    >
                        <TextArea rows={2} />
                    </Form.Item>

                    <Form.Item
                        label="Cierre y Premiación"
                        name="contratiempos"
                    >
                        <TextArea rows={2} />
                    </Form.Item>

                    <Form.Item
                        label="Mejoras"
                        name="mejoras"
                    >
                        <TextArea rows={2} />
                    </Form.Item>
                    <Form.Item>

                        <Space>

                            <Button
                                type="primary"
                                htmlType="submit"
                            >
                                Guardar
                            </Button>

                            <Button
                                onClick={closeModal}
                            >
                                Cancelar
                            </Button>

                        </Space>

                    </Form.Item>

                </Form>

            </Modal>

        </div>
    );
}