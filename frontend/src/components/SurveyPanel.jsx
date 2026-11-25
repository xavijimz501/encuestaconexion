export default function SurveyPanel({ title, survey, onClose }) {
    return (
        <div className="survey-panel">
            <h2>{title}</h2>

            {survey ? (
                <>
                    <p>Activa</p>
                    <button onClick={onClose}>
                        Cerrar encuesta
                    </button>
                </>
            ) : (
                <p>No activa</p>
            )}
        </div>
    );
}
