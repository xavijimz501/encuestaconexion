import "./DashboardFilters.css";

export default function DashboardFilters({
    states,
    stateId,
    setStateId,
    nivel,
    setNivel,
    startSurvey,
    showStartButton = false
}) {

    return (
        <div className="filters-card">

            <select value={stateId} onChange={(e) => setStateId(e.target.value)}>
                <option value="">Estado</option>
                {states.map(s => (
                    <option key={s.id_entidad} value={s.id_entidad}>
                        {s.entidad_federativa}
                    </option>
                ))}
            </select>

            <select value={nivel} onChange={(e) => setNivel(e.target.value)}>
                <option value="media">Media</option>
                <option value="superior">Superior</option>
            </select>

            {showStartButton && (
                <button onClick={startSurvey}>
                    Lanzar encuesta
                </button>
            )}

        </div>
    );
}