import { useEffect, useState } from "react";
import "./ConsultaDashboard.css";

import DashboardFilters from "../../components/DashboardFilters/DashboardFilters";
import ChartSection from "../../components/ChartSection/ChartSection";
import { getCatStates } from "../../services/general.api";
import NavbarComponent from "../../components/NavbarComponent/NavbarComponent";

export default function ConsultaDashboard() {
  const [states, setStates] = useState([]);
  const [stateId, setStateId] = useState("");
  const [nivel, setNivel] = useState("media");

  useEffect(() => {
    loadStates();
  }, []);

  const loadStates = async () => {
    const { data } = await getCatStates();
    setStates(data.data);
  };

  return (
    <>
      <NavbarComponent />
      <div className="consulta-dashboard">
        <DashboardFilters
          states={states}
          stateId={stateId}
          setStateId={setStateId}
          nivel={nivel}
          setNivel={setNivel}
        />
        <br />
        <ChartSection nivel={nivel} stateId={stateId} />
      </div>
    </>
  );
}
