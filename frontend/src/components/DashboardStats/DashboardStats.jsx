import "./DashboardStats.css";
export default function DashboardStats({ stats, sessions, handleClose }) {
    return (
        <div className="dashboard-stats">

            {/* MEDIA SUPERIOR */}
            <div className="level-section">
                <h2 className="level-title">Media Superior</h2>

                <div className="level-cards">
                    <StatCard
                        value={stats.media.total}
                        label="Respondidas"
                    />
                    <StatCard
                        value={stats.media.remaining}
                        label="Restantes"
                    />

                    <StatCard
                        value={stats.media.goal}
                        label="Meta"
                    />

                    <StatCard
                        value={`${stats.media.percentage}%`}
                        label="Avance"
                    />
                </div>
                <div className="gender-breakdown">
                    <h4>Desglose por sexo</h4>

                    {Object.entries(stats?.media?.genders || {}).map(([gender, value]) => (
                        <div key={gender} className="gender-row">
                            <span>{gender}</span>
                            <span>{value}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* SUPERIOR */}
            <div className="level-section">
                <h2 className="level-title">Superior</h2>

                <div className="level-cards">
                    <StatCard
                        value={stats.superior.total}
                        label="Respondidas"
                    />
                    <StatCard
                        value={stats.superior.remaining}
                        label="Restantes"
                    />

                    <StatCard
                        value={stats.superior.goal}
                        label="Meta"
                    />


                    <StatCard
                        value={`${stats.superior.percentage}%`}
                        label="Avance"
                    />
                </div>
                <div className="gender-breakdown">
                    <h4>Desglose por sexo</h4>

                    {Object.entries(stats?.superior?.genders || {}).map(([gender, value]) => (
                        <div key={gender} className="gender-row">
                            <span>{gender}</span>
                            <span>{value}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    function StatCard({ value, label }) {
        return (
            <div className="stat-card">
                <h1>{value}</h1>
                <p>{label}</p>
            </div>
        );
    }
}