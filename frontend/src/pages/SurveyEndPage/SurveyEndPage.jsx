import { useEffect, useState } from "react";
import "./SurveyEndPage.css";

export default function SurveyEndPage() {
    const [showSidec, setShowSidec] = useState(false);
    const [idRegistro, setIdRegistro] = useState(null);

    useEffect(() => {
        sessionStorage.removeItem("surveyStarted");

        const flag = sessionStorage.getItem("showSidec");
        setShowSidec(flag === "true");

        const id = sessionStorage.getItem("idRegistroEncuesta");
        setIdRegistro(id);
    }, []);

    return (
        <div className="end-container">
            <div className="end-card">
                <h1 className="end-title">
                    ¡Gracias por completar la encuesta!
                </h1>

                <p className="end-text">
                    Recuerda que la encuesta es anónima y tiene como finalidad contribuir
                    a la implementación de mejoras en la calidad de los servicios de tu
                    institución.
                </p>

                <p className="end-thanks">
                    Muchas gracias por tu participación.
                </p>

                {showSidec && (
                    <>
                        <div className="end-divider"></div>

                        <div className="sidec-section">
                            <h3>¿Deseas realizar una denuncia formal?</h3>

                            <p>
                                Si deseas presentar una denuncia ciudadana, puedes hacerlo a través del
                                Sistema Integral de Denuncias Ciudadanas (SIDEC).
                            </p>

                            <a
                                href="https://sidec.buengobierno.gob.mx/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="sidec-button"
                            >
                                Ir al SIDEC
                            </a>
                        </div>
                    </>
                )}

                {idRegistro && (
                    <div className="registro-section">
                        <h3>Folio de encuesta</h3>

                        <p className="registro-id">
                            {idRegistro}
                        </p>

                        <p>
                            Conserva este folio como comprobante de participación.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}