import { useEffect, useState, useMemo } from "react";
import { getQuestions, saveResponses } from "../../services/survey.api";
import QuestionStep from "../../components/QuestionStep/QuestionStep";
import { useNavigate, useParams } from "react-router-dom";
import { socket } from "../../utils/socket";
import { useSurvey } from "../../utils/SurveyContext";
import "./SurveyPage.css";
import Swal from "sweetalert2";

export default function SurveyPage() {
    const surveyId = 2;
    const { nivel } = useParams();

    const [questions, setQuestions] = useState([]);
    const [current, setCurrent] = useState(0);
    const [answers, setAnswers] = useState([]);
    const [loading, setLoading] = useState(false);

    const { survey } = useSurvey();

    const navigate = useNavigate();

    useEffect(() => {
        load();
        socket.emit("survey:join");
    }, []);

    const load = async () => {
        const { data } = await getQuestions(nivel);
        setQuestions(data.data);
    };

    const visibleQuestions = useMemo(() => {
        return questions.filter(q => {

            if (!q.parentQuestionId) return true;

            const parentAnswer = answers.find(a =>
                Number(a.questionId) === Number(q.parentQuestionId)
            );

            if (!parentAnswer) return false;

            if (q.parentOptionId) {

                // Caso SINGLE
                if (parentAnswer.optionId) {
                    return Number(parentAnswer.optionId) === Number(q.parentOptionId);
                }

                // Caso MULTIPLE
                if (parentAnswer.responses && Array.isArray(parentAnswer.responses)) {
                    return parentAnswer.responses.some(r =>
                        Number(r.optionId) === Number(q.parentOptionId)
                    );
                }

                return false;
            }

            if (q.parentOperator && q.parentValue !== null) {

                // Buscar la pregunta padre
                const parentQuestion = questions.find(
                    question => Number(question.id) === Number(q.parentQuestionId)
                );

                if (!parentQuestion) return false;

                // Buscar la opción seleccionada
                const selectedOption = parentQuestion.options.find(
                    opt => Number(opt.id) === Number(parentAnswer.optionId)
                );

                if (!selectedOption) return false;

                const value = Number(selectedOption.text);

                const conditionValue = Number(q.parentValue);

                switch (q.parentOperator) {
                    case "<":
                        return value < conditionValue;
                    case "<=":
                        return value <= conditionValue;
                    case ">":
                        return value > conditionValue;
                    case ">=":
                        return value >= conditionValue;
                    case "==":
                        return value === conditionValue;
                    case "!=":
                        return value !== conditionValue;
                    default:
                        return false;
                }
            }

            return false;
        });
    }, [questions, answers]);


    const EDAD_QUESTION_ID = 45;
    const SIDEC_QUESTION_ID = 40;
    const OPTION_SI = 204;
    const OPTION_NO = 205;
    const OPTION_PREFIERO_NO = 206;
    const handleAnswer = (value) => {

        const question = visibleQuestions[current];

        setAnswers(prev => {

            let newAnswers = prev.filter(
                a => Number(a.questionId) !== Number(question.id)
            );

            // console.log("Answer received for question", question.id, "with value", value);
            if (value.optionIds) {

                const responses = value.optionIds.map(optionId => {

                    const option = question.options.find(o => o.id === optionId);

                    return {
                        optionId,
                        text: option?.text.toLowerCase() == "otra (especifica)"
                            ? value.valor_texto || null
                            : null
                    };
                });

                newAnswers.push({
                    questionId: question.id,
                    responses
                });
            }
            else if (value.optionId) {
                newAnswers.push({
                    questionId: question.id,
                    optionId: value.optionId
                });
            }
            else if (value.text) {
                newAnswers.push({
                    questionId: question.id,
                    text: value.text
                });
            } else if (value.number !== undefined) {
                newAnswers.push({
                    questionId: question.id,
                    number: value.number
                });
            }

            // REGLA ESPECIAL PARA EDAD EN SUPERIOR
            if (
                Number(question.id) === EDAD_QUESTION_ID &&
                nivel == "superior"
            ) {

                const edad = Number(value.number);

                if (!isNaN(edad) && edad < 18) {
                    navigate("/survey/end");
                    return newAnswers;
                }
            }

            // Eliminar respuestas invisibles (tu lógica actual)
            const validQuestionIds = questions
                .filter(q => {

                    if (!q.parentQuestionId) return true;

                    const parentAnswer = newAnswers.find(a =>
                        Number(a.questionId) === Number(q.parentQuestionId)
                    );

                    if (!parentAnswer) return false;

                    if (q.parentOptionId) {

                        // SINGLE
                        if (parentAnswer.optionId) {
                            return Number(parentAnswer.optionId) === Number(q.parentOptionId);
                        }

                        // MULTIPLE
                        if (parentAnswer.responses && Array.isArray(parentAnswer.responses)) {
                            return parentAnswer.responses.some(r =>
                                Number(r.optionId) === Number(q.parentOptionId)
                            );
                        }

                        return false;
                    }

                    return true;

                })
                .map(q => q.id);

            newAnswers = newAnswers.filter(a =>
                validQuestionIds.includes(a.questionId)
            );

            next(newAnswers);
            //REGLA PARA MOSTRAR SIDEC
            if (Number(question.id) === SIDEC_QUESTION_ID) {

                const selectedOption = value.optionId;

                if (
                    selectedOption === OPTION_NO
                ) {
                    sessionStorage.setItem("showSidec", "true");
                } else {
                    sessionStorage.removeItem("showSidec");
                }
            }
            return newAnswers;
        });
    };

    const saveOfflineResponses = (payload) => {
        localStorage.setItem("pendingSurvey", JSON.stringify(payload));
    };

    const next = async (updatedAnswers) => {
        if (current + 1 < visibleQuestions.length) {
            setCurrent(current + 1);
            return;
        }

        // const survey = JSON.parse(localStorage.getItem("survey"));
        if (!survey || survey.length === 0) {
            Swal.fire({
                icon: "error",
                title: "Error",
                text: "No se pudo recuperar la encuesta."
            });
            return;
        }
        console.log("survecontext", survey)

        const payload = {
            surveyId: 2, //provicional
            answers: updatedAnswers,
            estadoId: survey[0].estadoId,
            nivel
        };

        try {
            setLoading(true);

            // Simular retraso opcional para ver el loader
            // await new Promise(resolve => setTimeout(resolve, 2000));

            // Promise para la API
            const savePromise = saveResponses(
                payload.surveyId,
                payload.answers,
                payload.estadoId,
                payload.nivel
            );

            // Promise timeout de 10 segundos
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error("timeout")), 10000)
            );

            // Competir entre API y timeout
            const { data } = await Promise.race([savePromise, timeoutPromise]);

            if (!data || !data.success) {
                throw new Error("api_error");
            }

            console.log("Respuestas guardadas exitosamente:", data);

            localStorage.removeItem("pendingSurvey");
            if (data.success && data.data) {
                sessionStorage.setItem("idRegistroEncuesta", data.data);
            }

            socket.emit("survey:completed", nivel);
            sessionStorage.removeItem("surveyStarted");
            navigate("/survey/end");

        } catch (error) {
            console.error("Error al guardar respuestas:", error);

            saveOfflineResponses(payload);

            Swal.fire({
                icon: "warning",
                title: "Sin conexión",
                text: "Tus respuestas se guardaron. Se enviarán cuando regrese el internet."
            });

            sessionStorage.removeItem("surveyStarted");
            navigate("/survey/end");
        } finally {
            setLoading(false);
        }
    };

    const previous = () => {
        if (current === 0) return;

        const currentQuestion = visibleQuestions[current];

        setAnswers(prev =>
            prev.filter(a => Number(a.questionId) !== Number(currentQuestion.id))
        );

        setCurrent(prev => prev - 1);
    };

    if (!visibleQuestions.length) return <p>Cargando...</p>;

    return (
        <>

            {loading && (
                <div className="loading-overlay">
                    <div className="spinner"></div>
                    Guardando respuestas...
                </div>
            )}
            <QuestionStep
                question={visibleQuestions[current]}
                onAnswer={handleAnswer}
                onPrevious={previous}
                step={current + 1}
                total={visibleQuestions.length}
            />
        </>
    );
}

