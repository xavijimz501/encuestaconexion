import { useState, useEffect } from "react";
import "./QuestionStep.css";

export default function QuestionStep({
  question,
  onAnswer,
  onPrevious,
  step,
  total,
}) {
  const [text, setText] = useState("");
  const [number, setNumber] = useState(0);
  const [selected, setSelected] = useState([]);
  const [selectedValueState, setSelectedValueState] = useState(0);
  const [otherText, setOtherText] = useState("");

  useEffect(() => {
    setText("");
    setSelected([]);
    setSelectedValueState(0);
    setOtherText("");
  }, [question.id]);
  const otherOption = question.options.find(
    (o) => o.text.toLowerCase() === "otra (especifica)",
  );

  const isOtherSelected = otherOption
    ? selected.includes(otherOption.id)
    : false;

  const toggle = (option) => {
    setSelected((prev) => {
      const isSelected = prev.includes(option.id);

      const isExclusive = Boolean(option.is_exclusive);

      if (isExclusive) {
        if (isSelected) return [];

        return [option.id];
      }

      // Quitar cualquier exclusiva que estuviera seleccionada
      const withoutExclusive = prev.filter((id) => {
        const opt = question.options.find((o) => o.id === id);
        return !opt?.is_exclusive;
      });

      if (withoutExclusive.includes(option.id)) {
        return withoutExclusive.filter((id) => id !== option.id);
      }

      return [...withoutExclusive, option.id];
    });
  };
  const percentage = Math.round((step / total) * 100);

  const formattedQuestion = question.text.replace(
    /(\(selecciona.*?\))/gi,
    '<span class="highlight-question">$1</span>',
  );

  return (
    <div className="question-container">
      <div className="question-card">
        <h3 className="step" key={percentage}>
          Avance {percentage}%
        </h3>

        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${percentage}%` }} />
        </div>

        <h2
          className="question-title"
          style={{ whiteSpace: "pre-line" }}
          dangerouslySetInnerHTML={{ __html: formattedQuestion }}
        />

        {question.type === "single" &&
          question.options.map((opt) => (
            <button
              key={opt.id}
              className="option-btn"
              onClick={() => onAnswer({ optionId: opt.id })}
            >
              {opt.text}
            </button>
          ))}

        {question.type === "text" && (
          <>
            <input
              className="text-input"
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />

            <button className="primary-btn" onClick={() => onAnswer({ text })}>
              Enviar
            </button>
          </>
        )}

        {question.type === "number" && (
          <>
            <input
              className="text-input"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={number}
              onChange={(e) => {
                const value = e.target.value;

                // Solo números y máximo 2 caracteres
                if (/^\d{0,2}$/.test(value)) {
                  setNumber(value);
                }
              }}
            />

            <button
              className="primary-btn"
              onClick={() => onAnswer({ number: Number(number) })}
            >
              Enviar
            </button>
          </>
        )}

        {question.type === "multiple" && (
          <>
            <div className="checkbox-group">
              {question.options.map((o) => {
                const isSelected = selected.includes(o.id);

                return (
                  <label
                    key={o.id}
                    className={`checkbox-item ${isSelected ? "checked" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      disabled={
                        // Si esta opción NO es exclusiva
                        !o.is_exclusive &&
                        // Y hay una exclusiva seleccionada
                        selected.some(
                          (id) =>
                            question.options.find((opt) => opt.id === id)
                              ?.is_exclusive,
                        )
                      }
                      onChange={() => toggle(o)}
                    />
                    <span>{o.text}</span>
                  </label>
                );
              })}
            </div>
            {isOtherSelected && (
              <input
                className="text-input"
                type="text"
                placeholder="Especifica..."
                value={otherText}
                onChange={(e) => setOtherText(e.target.value)}
              />
            )}

            <button
              className="primary-btn"
              disabled={
                selected.length === 0 || (isOtherSelected && !otherText.trim())
              }
              onClick={() =>
                onAnswer({
                  optionIds: selected,
                  valor_texto: isOtherSelected ? otherText : null,
                })
              }
            >
              Continuar
            </button>
          </>
        )}

        {question.type === "info" && (
          <button
            className="primary-btn"
            onClick={() => onAnswer({ info: true })}
          >
            Continuar
          </button>
        )}

        {question.type === "stars" && (
          <>
            <div className="stars-container">
              {[...question.options]
                .sort((a, b) => Number(a.text) - Number(b.text))
                .map((opt, index) => {
                  const value = Number(opt.text);
                  const selectedValue = selectedValueState; // nuevo estado

                  return (
                    <span
                      key={opt.id}
                      className={`star ${
                        selectedValue >= value ? "active" : ""
                      }`}
                      onClick={() => setSelectedValueState(value)}
                    >
                      ★
                    </span>
                  );
                })}
            </div>

            {selectedValueState > 0 && (
              <p className="stars-feedback">
                Has seleccionado {selectedValueState} de 5 estrellas
              </p>
            )}

            <button
              className="primary-btn"
              disabled={!selectedValueState}
              onClick={() =>
                onAnswer({
                  optionId: question.options.find(
                    (o) => Number(o.text) === selectedValueState,
                  )?.id,
                })
              }
            >
              Continuar
            </button>
          </>
        )}

        {question.type === "select" && (
          <>
            <select
              className="select-input"
              value={selectedValueState}
              onChange={(e) => setSelectedValueState(Number(e.target.value))}
            >
              <option value={0}>Selecciona una opción</option>

              {question.options.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.text}
                </option>
              ))}
            </select>

            <button
              className="primary-btn"
              disabled={!selectedValueState}
              onClick={() => onAnswer({ optionId: selectedValueState })}
            >
              Continuar
            </button>
          </>
        )}

        {onPrevious && step > 1 && (
          <button className="secondary-btn" onClick={onPrevious}>
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
