import "./AdminHome.css";
import SurveyPanel from "../../components/SurveyPanel/SurveyPanel";

export default function AdminHome({ sessions, handleClose }) {

    return (
        <div className="admin-home">

            <h2 className="admin-title">Encuestas activas</h2>

            <div className="admin-survey-grid">

                <SurveyPanel
                    title="Media Superior"
                    survey={sessions?.media}
                    onClose={() => handleClose(sessions?.media?.id)}
                    state={sessions?.media?.estado}
                />

                <SurveyPanel
                    title="Superior"
                    survey={sessions?.superior}
                    onClose={() => handleClose(sessions?.superior?.id)}
                    state={sessions?.superior?.estado}
                />

            </div>

        </div>
    );
}