import { useEffect, useState } from "react";
import {
  Button,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  Popconfirm,
  Row,
  Select,
  Space,
  Table,
  Tag,
} from "antd";
import Swal from "sweetalert2";
import {
  createSchool,
  deleteSchool,
  getCatSchools,
} from "../../services/general.api";

export default function AdminSchools({ states = [] }) {
  const [form] = Form.useForm();
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [filterState, setFilterState] = useState(null);
  const [filterNivel, setFilterNivel] = useState(null);
  const [searchText, setSearchText] = useState("");

  const loadSchools = async () => {
    setLoading(true);
    try {
      const { data } = await getCatSchools();
      if (data?.success) {
        setSchools(data.data || []);
      }
    } catch (error) {
      console.error("Error cargando escuelas", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudieron cargar las escuelas registradas.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSchools();
  }, []);

  const handleFinish = async (values) => {
    setSubmitting(true);
    try {
      const selectedState = states.find(
        (s) => s.id_entidad === values.id_entidad
      );

      const payload = {
        ...values,
        entidad: selectedState?.entidad_federativa || null,
      };

      const { data } = await createSchool(payload);
      if (data?.success) {
        Swal.fire({
          icon: "success",
          title: "Escuela registrada",
          text: "El instituto/escuela se dio de alta correctamente.",
          timer: 1800,
          showConfirmButton: false,
        });
        form.resetFields();
        await loadSchools();
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: data?.message || "No se pudo registrar la escuela.",
        });
      }
    } catch (error) {
      console.error("Error al registrar escuela", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text:
          error?.response?.data?.message ||
          "Ocurrió un error al registrar la escuela.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const { data } = await deleteSchool(id);
      if (data?.success) {
        Swal.fire({
          icon: "success",
          title: "Eliminada",
          text: "La escuela fue eliminada correctamente.",
          timer: 1500,
          showConfirmButton: false,
        });
        await loadSchools();
      }
    } catch (error) {
      console.error("Error al eliminar escuela", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo eliminar la escuela.",
      });
    }
  };

  const filteredSchools = schools.filter((item) => {
    if (filterState && item.id_entidad !== filterState) return false;
    if (filterNivel && item.nivel !== filterNivel) return false;
    if (searchText.trim()) {
      const q = searchText.toLowerCase();
      const matchName = item.nombre_instituto?.toLowerCase().includes(q);
      const matchClave = item.clave_plantel?.toLowerCase().includes(q);
      const matchMunicipio = item.municipio?.toLowerCase().includes(q);
      if (!matchName && !matchClave && !matchMunicipio) return false;
    }
    return true;
  });

  const columns = [
    {
      title: "Entidad",
      dataIndex: "entidad",
      key: "entidad",
      sorter: (a, b) => (a.entidad || "").localeCompare(b.entidad || ""),
    },
    {
      title: "Nivel",
      dataIndex: "nivel",
      key: "nivel",
      render: (nivel) => (
        <Tag color={nivel === "media" ? "blue" : "purple"}>
          {nivel === "media" ? "Media Superior" : "Superior"}
        </Tag>
      ),
    },
    {
      title: "Instituto / Escuela",
      dataIndex: "nombre_instituto",
      key: "nombre_instituto",
    },
    {
      title: "Clave Plantel",
      dataIndex: "clave_plantel",
      key: "clave_plantel",
      render: (val) => val || "-",
    },
    {
      title: "Municipio",
      dataIndex: "municipio",
      key: "municipio",
      render: (val) => val || "-",
    },
    {
      title: "Matrícula",
      dataIndex: "total_matricula",
      key: "total_matricula",
      render: (val) => val ?? "-",
    },
    {
      title: "Meta Encuestas",
      dataIndex: "numero_encuestas",
      key: "numero_encuestas",
      render: (val) => val ?? "-",
    },
    {
      title: "Acciones",
      key: "actions",
      render: (_, record) => (
        <Popconfirm
          title="¿Eliminar esta escuela?"
          description="Esta acción no se puede deshacer."
          onConfirm={() => handleDelete(record.id)}
          okText="Sí, eliminar"
          cancelText="Cancelar"
        >
          <Button danger size="small">
            Eliminar
          </Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <div className="tab-content-dashboard">
      <Card title="Alta de Institutos y Escuelas Participantes" style={{ marginBottom: 24 }}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          initialValues={{ nivel: "media" }}
        >
          <Row gutter={16}>
            <Col xs={24} md={8}>
              <Form.Item
                label="Entidad Federativa"
                name="id_entidad"
                rules={[{ required: true, message: "Selecciona una entidad" }]}
              >
                <Select
                  showSearch
                  placeholder="Selecciona una entidad"
                  optionFilterProp="label"
                  options={states.map((s) => ({
                    value: s.id_entidad,
                    label: s.entidad_federativa,
                  }))}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={8}>
              <Form.Item
                label="Nivel Educativo"
                name="nivel"
                rules={[{ required: true, message: "Selecciona el nivel" }]}
              >
                <Select
                  options={[
                    { value: "media", label: "Media Superior" },
                    { value: "superior", label: "Superior" },
                  ]}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={8}>
              <Form.Item label="Clave del Plantel" name="clave_plantel">
                <Input placeholder="Ej. 01DCT0001A" />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item
                label="Nombre del Instituto o Escuela"
                name="nombre_instituto"
                rules={[
                  {
                    required: true,
                    message: "Ingresa el nombre del instituto o escuela",
                  },
                ]}
              >
                <Input placeholder="Ej. Instituto Tecnológico de..." />
              </Form.Item>
            </Col>

            <Col xs={24} md={12}>
              <Form.Item label="Municipio" name="municipio">
                <Input placeholder="Ej. Aguascalientes" />
              </Form.Item>
            </Col>

            <Col xs={12} md={6}>
              <Form.Item label="Total Matrícula" name="total_matricula">
                <InputNumber min={0} style={{ width: "100%" }} placeholder="0" />
              </Form.Item>
            </Col>

            <Col xs={12} md={6}>
              <Form.Item label="Meta de Encuestas" name="numero_encuestas">
                <InputNumber min={0} style={{ width: "100%" }} placeholder="300" />
              </Form.Item>
            </Col>

            <Col xs={12} md={6}>
              <Form.Item label="Hombres" name="hombres">
                <InputNumber min={0} style={{ width: "100%" }} placeholder="0" />
              </Form.Item>
            </Col>

            <Col xs={12} md={6}>
              <Form.Item label="Mujeres" name="mujeres">
                <InputNumber min={0} style={{ width: "100%" }} placeholder="0" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item style={{ marginBottom: 0 }}>
            <Button type="primary" htmlType="submit" loading={submitting}>
              Registrar Escuela
            </Button>
          </Form.Item>
        </Form>
      </Card>

      <Card title={`Escuelas Registradas (${filteredSchools.length})`}>
        <Space wrap style={{ marginBottom: 16 }}>
          <Input.Search
            placeholder="Buscar por nombre, clave o municipio"
            allowClear
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 280 }}
          />
          <Select
            allowClear
            showSearch
            placeholder="Filtrar por entidad"
            optionFilterProp="label"
            style={{ width: 220 }}
            onChange={(val) => setFilterState(val || null)}
            options={states.map((s) => ({
              value: s.id_entidad,
              label: s.entidad_federativa,
            }))}
          />
          <Select
            allowClear
            placeholder="Filtrar por nivel"
            style={{ width: 180 }}
            onChange={(val) => setFilterNivel(val || null)}
            options={[
              { value: "media", label: "Media Superior" },
              { value: "superior", label: "Superior" },
            ]}
          />
        </Space>

        <Table
          rowKey="id"
          columns={columns}
          dataSource={filteredSchools}
          loading={loading}
          pagination={{ pageSize: 10 }}
          scroll={{ x: true }}
        />
      </Card>
    </div>
  );
}
