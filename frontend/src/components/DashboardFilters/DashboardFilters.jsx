import "./DashboardFilters.css";

export default function DashboardFilters({
    states,
    stateId,
    setStateId,
    nivel,
    setNivel,
    schools = [],
    schoolId,
    setSchoolId,
    ronda,
    setRonda,
    startSurvey,
    showStartButton = false
}) {
    const filteredSchools = schools.filter(
        school =>
            String(school.id_entidad) === String(stateId) &&
            school.nivel === nivel
    );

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
                <select
                    value={schoolId || ""}
                    onChange={(e) => setSchoolId(e.target.value)}
                    disabled={!stateId}
                >
                    <option value="">
                        {stateId ? "Instituto o escuela" : "Primero selecciona estado"}
                    </option>
                    {filteredSchools.map(s => (
                        <option key={s.id} value={s.id}>{s.nombre_instituto}</option>
                    ))}
                </select>
            )}

            {showStartButton && (
                <input type="number" min="1" value={ronda} onChange={(e) => setRonda(e.target.value)} placeholder="Ronda" />
            )}

            {showStartButton && (
                <button onClick={startSurvey}>
                    Lanzar encuesta
                </button>
            )}

        </div>
    );
}
