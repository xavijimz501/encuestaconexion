import { createContext, useContext, useState } from "react";

const SurveyContext = createContext();

export const SurveyProvider = ({ children }) => {
    const [survey, setSurveyContext] = useState(null);

    return (
        <SurveyContext.Provider value={{ survey, setSurveyContext }}>
            {children}
        </SurveyContext.Provider>
    );
};

// Hook para usarlo fácil
export const useSurvey = () => useContext(SurveyContext);