import { useEffect, useState } from "react";
import { socket } from "../../utils/socket";
import "./AdminGeneralPage.css";
import AdminHome from "../AdminHomePage/AdminHome";
import { closeSurvey, getActiveSurveys, activateSurvey, getEscuelas } from "../../services/survey.api";
import { getStatsBySchools, getStatsBySchoolsAndGender, getCatStates } from "../../services/general.api";
import SurveyPanel from "../../components/SurveyPanel/SurveyPanel";
import DashboardFilters from "../../components/DashboardFilters/DashboardFilters";
import DashboardStats from "../../components/DashboardStats/DashboardStats";
import ChartSection from "../../components/ChartSection/ChartSection";
import ResponsesTable from "../../components/ResponsesTable/ResponsesTable";
import MultipleAnswersTable from "../../components/MultipleAnswersTable/MultipleAnswersTable";
import { Button, Modal, Tabs } from "antd";
import SessionManager from "../../components/SessionManager/SessionManager";
import Informe from "../../components/Informe";
import GenerarInformes from "../../components/DashboardInformesExcel/DashboardInformesExcel";
import AdminSchools from "../../components/AdminSchools/AdminSchools";

export default function AdminGeneralPage() {
    // --- Estados del dashboard principal ---
    const [states, setStates] = useState([]);
    const [sessions, setSessions] = useState({ media: null, superior: null });

    // --- Estados del modal ---
    const [modalStateId, setModalStateId] = useState("");
    const [modalNivel, setModalNivel] = useState("media");
    const [modalSchoolId, setModalSchoolId] = useState("");
    const [modalRonda, setModalRonda] = useState("1");
    const [schools, setSchools] = useState([]);
    const [sessionModalOpen, setSessionModalOpen] = useState(false);

    const [stateId, setStateId] = useState("");
    const [nivel, setNivel] = useState("media");

    const [stats, setStats] = useState({
        media: { goal: 0, total: 0, percentage: 0, remaining: 0, genders: {} },
        superior: { goal: 0, total: 0, percentage: 0, remaining: 0, genders: {} },
    });

    // --- Carga inicial de estados y encuestas ---
    useEffect(() => {
        loadStates();
        loadActiveSurveys();
        getEscuelas().then(({ data }) => setSchools(data.data || [])).catch(console.error);
    }, []);

    const loadStates = async () => {
        const { data } = await getCatStates();
        setStates(data.data);
    };

    const loadActiveSurveys = async () => {
        const { data } = await getActiveSurveys();
        const mapped = { media: null, superior: null };
        data.data.forEach(s => mapped[s.nivel] = s);
        setSessions(mapped);
    };

    // --- Cargar stats según modalStateId ---
    useEffect(() => {
        if (!modalStateId) return;

        const loadModalStats = async () => {
            try {
                const { data } = await getStatsBySchoolsAndGender(modalStateId);
                if (data.success) setStats(data.data);
            } catch (error) {
                console.error("Error cargando estadísticas del modal", error);
            }
        };

        loadModalStats();
    }, [modalStateId, modalNivel]);

    // La escuela debe volver a seleccionarse cuando cambia el estado o el nivel.
    useEffect(() => {
        setModalSchoolId("");
    }, [modalStateId, modalNivel]);

    // --- Funciones ---
    const handleClose = async (id) => {
        if (!id) return;
        try {
            await closeSurvey(id);
            await loadActiveSurveys();
        } catch {
            alert("Error al cerrar encuesta");
        }
    };

    const startSurvey = async () => {
        if (!modalStateId || !modalSchoolId) return alert("Selecciona estado e instituto");
        if (!Number.isInteger(Number(modalRonda)) || Number(modalRonda) < 1) return alert("Indica una ronda válida");

        try {
            const school = schools.find(s => String(s.id) === String(modalSchoolId));
            await activateSurvey(modalNivel, {
                estadoId: modalStateId,
                escuelaId: Number(modalSchoolId),
                ronda: Number(modalRonda),
                nombre: `${school?.nombre_instituto || "Encuesta"} - Ronda ${modalRonda}`
            });
            await loadActiveSurveys();
            setSessionModalOpen(false);
        } catch {
            alert("Error al activar encuesta");
        }
    };

    const onChange = (key) => {
        console.log(key);
    }

    const items = [
        {
            key: '1',
            label: 'Lanzar encuesta',
            children: <div className="tab-content-dashboard">
                <DashboardFilters
                    states={states}
                    stateId={modalStateId}
                    setStateId={setModalStateId}
                    nivel={modalNivel}
                    setNivel={setModalNivel}
                    schools={schools}
                    schoolId={modalSchoolId}
                    setSchoolId={setModalSchoolId}
                    ronda={modalRonda}
                    setRonda={setModalRonda}
                    startSurvey={startSurvey}
                    showStartButton={true}
                />
                {/* Generación de informes */}
                <div className="report-section">
                    <h3>Generar informes</h3>

                    <GenerarInformes states={states} />
                </div>

                <div className="survey-panels">
                    <SurveyPanel
                        title="Media Superior"
                        survey={sessions.media}
                        onClose={() => handleClose(sessions.media?.id)}
                        state={sessions.media?.estado}
                    />
                    <SurveyPanel
                        title="Superior"
                        survey={sessions.superior}
                        onClose={() => handleClose(sessions.superior?.id)}
                        state={sessions.superior?.estado}
                    />
                </div>

                <DashboardStats stats={stats} sessions={sessions} handleClose={handleClose} />
            </div>
        },
        {
            key: '2',
            label: 'Datos de encuestas',
            children: <>
                {/* FILTROS */}
                <DashboardFilters
                    states={states}
                    stateId={stateId}
                    setStateId={setStateId}
                    nivel={nivel}
                    setNivel={setNivel}
                />



                {/* GRAFICA */}
                <ChartSection
                    nivel={nivel}
                    stateId={stateId}
                />

                {/* TABLA RESPUESTAS */}
                <ResponsesTable
                    nivel={nivel}
                    stateId={stateId}
                />

                {/* TABLA MULTIPLE */}
                <MultipleAnswersTable
                    nivel={nivel}
                    stateId={stateId}
                />
            </>,
        },
        {
            key: '3',
            label: 'Informe Rally',
            children: <Informe />,
        },
        {
            key: '4',
            label: 'Administrar escuelas',
            children: <AdminSchools states={states} />,
        },

    ];



    return (
        <>
            <div className="dashboard-container">
                <Tabs defaultActiveKey="1" items={items} onChange={onChange} />
            </div>

        </>
    );
}
