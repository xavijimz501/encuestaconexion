import "./SurveyPanel.css";
export default function SurveyPanel({ title, survey, onClose, state }) {
    return (
        <div className="survey-panel">
            <h2>{title} - {state}</h2>

            {survey ? (
                <>
                    <span className="survey-status-active">
                        Activa
                    </span>

                    <button
                        className="survey-close-btn"
                        onClick={onClose}
                    >
                        Cerrar encuesta
                    </button>
                </>
            ) : (
                <span className="survey-status-inactive">
                    No activa
                </span>
            )}
        </div>
    );
}
