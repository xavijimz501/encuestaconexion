import { useEffect, useState } from "react";
import { socket } from "../../utils/socket";
import { useNavigate, useParams } from "react-router-dom";
import { getActiveSurvey } from "../../services/survey.api";
import { useSurvey } from "../../utils/SurveyContext";
import "./StudentHome.css";

//Imagenes
import logoconexion from "../../assets/logo-conexion.png";
import estudiantesMedia from "../../assets/estudiantes-1.png";
import estudiantesSuperior from "../../assets/estudiantes-2.png";
import plecalogos from "../../assets/pleca-logos.png";

export default function StudentHome() {
    const [showModal, setShowModal] = useState(false);
    const [accepted, setAccepted] = useState(false);
    const navigate = useNavigate();

    const [survey, setSurvey] = useState(null);
    const { nivel } = useParams();
    const [loading, setLoading] = useState(true);

    const { setSurveyContext } = useSurvey();

    useEffect(() => {
        validateSurvey();
    }, [nivel]);

    const validateSurvey = async () => {
        try {
            const { data } = await getActiveSurvey(nivel);

            if (data.success && data.data) {
                setSurvey(data.data);
                // localStorage.setItem("survey", JSON.stringify(data.data));
                setSurveyContext(data.data);
            } else {
                setSurveyContext(null);
                setSurvey(null);
            }
        } catch (error) {
            setSurvey(null);
        } finally {
            setLoading(false);
        }
    };


    const config = {
        media: {
            tituloNivel: "Media Superior",
            descripcion: `
        Este ejercicio de recopilación
        de información pública tiene
        como objetivo generar datos
        relevantes que permitan
        identificar áreas de
        oportunidad y apoyar
        la implementación de
        planes de mejora
        en las instituciones
        de educación media superior.
        `,
            imagen: estudiantesMedia
        },
        superior: {
            tituloNivel: "Superior",
            descripcion: `
        Este ejercicio de recopilación
        de información pública tiene
        como objetivo generar datos
        relevantes que permitan
        identificar áreas de
        oportunidad y apoyar
        la implementación de
        planes de mejora
        en las instituciones
        de educación superior.
        `,
            imagen: estudiantesSuperior
        }
    };
    const currentConfig = config[nivel] || config.media;

    const handleConfirm = () => {
        setShowModal(false);
        sessionStorage.setItem("surveyStarted", nivel);
        navigate(`/${nivel}/encuesta`);
    }

    return (
        <>
            {loading && (
                <div className="loading-overlay">
                    <div className="spinner"></div>
                    Cargando página
                </div>
            )}
            <div className={`home-container ${nivel}`}>
                <div className="home-content">

                    {/* COLUMNA IZQUIERDA */}
                    <div className="home-left">

                        <img
                            src={logoconexion}
                            alt="Logo"
                            className="home-logo"
                        />

                        <h1 className="home-title">
                            <span className="highlight">Encuesta</span><br />
                            Educación<br />
                            {currentConfig.tituloNivel.split(" ").map((word, index) => (
                                <span key={index}>
                                    {word}
                                    <br />
                                </span>
                            ))}
                            <span className="year">2026</span><br />
                        </h1>



                    </div>

                    {/* COLUMNA DERECHA */}
                    <div className="home-right">
                        <img
                            src={currentConfig.imagen}
                            alt="Estudiantes"
                            className="home-side-image"
                        />
                    </div>



                </div>
                <p className="home-description">
                    {currentConfig.descripcion}
                </p>

                {/* <p className="privacy-link">
                            Consultar aviso de privacidad
                        </p> */}

                <a
                    // href="/encuesta/aviso_privacidad_encuestaconexion.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="privacy-link"
                >
                    Se informa que no se tratan datos personales
                </a>

                {/* BOTÓN */}
                <div className="home-footer">
                    <button
                        className="survey-start-btn"
                        disabled={!survey || loading}
                        onClick={() => {
                            // setShowModal(true);
                            handleConfirm();
                        }}
                    >
                        {loading
                            ? "Validando..."
                            : survey
                                ? "Iniciar encuesta"
                                : "Encuesta no disponible"}
                    </button>
                    <div className="info-image-box">
                        <img src={plecalogos} alt="Información adicional" />
                    </div>

                </div>
            </div>
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal">
                        <h3>Cláusula de Aceptación y Consentimiento Informado</h3>

                        <p>Declaro bajo protesta de decir verdad que:</p>

                        <ol className="modal-list">
                            <li>
                                He leído y comprendido el Aviso de Privacidad Integral disponible en el enlace correspondiente.
                            </li>
                            <li>
                                Estoy enterado(a) de que los datos personales que proporcione serán tratados por la Secretaría Anticorrupción y Buen Gobierno para la integración y administración del sitio/plataforma Conexión Ciudadana, en términos de la Ley aplicable.
                            </li>
                            <li>
                                Reconozco que determinada información tendrá carácter público conforme a la normativa vigente y será difundida a través de los canales oficiales que determine la dependencia.
                            </li>
                            <li>
                                Autorizo el tratamiento de mis datos personales en los términos señalados en el Aviso de Privacidad y en la legislación aplicable.
                            </li>
                            <li>
                                Manifiesto que la información proporcionada es veraz, completa y actualizada.
                            </li>
                            <li>
                                Acepto que el tratamiento de datos personales realizado en cumplimiento de una obligación legal no requiere consentimiento adicional conforme a la Ley General de Protección de Datos Personales en Posesión de Sujetos Obligados.
                            </li>
                        </ol>

                        <div className="checkbox-container">
                            <input
                                type="checkbox"
                                id="acceptCheck"
                                checked={accepted}
                                onChange={(e) => setAccepted(e.target.checked)}
                            />
                            <label htmlFor="acceptCheck">
                                Declaro que he leído el Aviso de Privacidad, que mi participación es voluntaria y que acepto el tratamiento de la información proporcionada para fines estadísticos y de mejora de políticas públicas.
                            </label>
                        </div>

                        <div className="modal-buttons">
                            <button onClick={() => setShowModal(false)}>
                                Cancelar
                            </button>

                            <button
                                onClick={handleConfirm}
                                disabled={!accepted}
                                className={!accepted ? "disabled-btn" : ""}
                            >
                                Aceptar
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}