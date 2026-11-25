import { Button, Divider } from "antd";

export default function SessionManager({ startSurvey, sessions, handleClose }) {

    return (

        <div>

            <h3>Iniciar sesión</h3>

            <Button
                type="primary"
                onClick={startSurvey}
                style={{ marginBottom: 20 }}
            >
                Iniciar encuesta
            </Button>

            <Divider />

            <h3>Sesiones activas</h3>

            {sessions.media && (
                <div style={{ marginBottom: 10 }}>
                    <strong>Media:</strong>
                    <Button
                        danger
                        size="small"
                        style={{ marginLeft: 10 }}
                        onClick={() => handleClose(sessions.media.id)}
                    >
                        Cerrar
                    </Button>
                </div>
            )}

            {sessions.superior && (
                <div>
                    <strong>Superior:</strong>
                    <Button
                        danger
                        size="small"
                        style={{ marginLeft: 10 }}
                        onClick={() => handleClose(sessions.superior.id)}
                    >
                        Cerrar
                    </Button>
                </div>
            )}

            {!sessions.media && !sessions.superior && (
                <p>No hay sesiones activas</p>
            )}

        </div>

    );

}