import * as XLSX from "xlsx";          // NUEVO PARA EXCEL 
import { saveAs } from "file-saver";   // NUEVO PARA EXCEL
import { closeSurvey, getActiveSurveys, activateSurvey } from "../../services/survey.api";
import { updateGeneral , deleteGeneral ,  updateWord, deleteWord , updateVideo, deleteVideo} from "../../services/general.api";
import { getStatsBySchools, getStatsBySchoolsAndGender, getCatStates, getCatInitiatives,getCatRoles,
saveGeneral,saveWord,saveVideo,getGeneralData,getWordData,getVideoData,getCatPalabras,
saveCatPalabra
   } from "../../services/general.api";
import { useState, useEffect } from "react";
import logo from "./images/Buen_gobierno.svg";
import img1 from "./images/Imagen1.PNG";
import img2 from "./images/Imagen2.PNG";
import img3 from "./images/Imagen3.PNG";

import { APIurl } from "../../utils/conexion";

// ============================
// FUNCIÓN EXPORTAR A EXCEL
// ============================
const exportToExcel = (data, fileName = "reporte") => {
  if (!data || data.length === 0) {
    alert("No hay datos para exportar");
    return;
  }

  // convertir JSON a hoja
  const worksheet = XLSX.utils.json_to_sheet(data);

  // crear libro
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Datos");

  // generar archivo
  const excelBuffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "array"
  });

  // descargar
  const blob = new Blob([excelBuffer], {
    type: "application/octet-stream"
  });

  saveAs(blob, `${fileName}.xlsx`);
};

export default function DGTCInternalPage() {
  const [activeTab, setActiveTab] = useState("general");
  const [entidades, setEntidades] = useState([]);
const [editId, setEditId] = useState(null);
  const [roles, setRoles] = useState([]);
const [generalList, setGeneralList] = useState([]);
const [wordList, setWordList] = useState([]);
const [videoList, setVideoList] = useState([]);
const [editWordId, setEditWordId] = useState(null);
const [editVideoId, setEditVideoId] = useState(null);
const [showGeneralForm, setShowGeneralForm] = useState(false);
const [showWordForm, setShowWordForm] = useState(false);
const [showVideoForm, setShowVideoForm] = useState(false);
const [registros, setRegistros] = useState([]);
const [loadingRegistros, setLoadingRegistros] = useState(false);
const [currentPage, setCurrentPage] = useState(1);
const [rowsPerPage, setRowsPerPage] = useState(10);
const [filtroEntidad, setFiltroEntidad] = useState("");
const [catPalabras, setCatPalabras] = useState([]);
const [currentPageGeneral, setCurrentPageGeneral] = useState(1);
const [rowsPerPageGeneral, setRowsPerPageGeneral] = useState(10);

const loadCatPalabras = async () => {
  const res = await getCatPalabras();
  setCatPalabras(res.data.data);
};

const datosFiltrados = generalList.filter(item => {
  return filtroEntidad
    ? item.estado_id == filtroEntidad
    : true;
});

const indexOfLastRowGeneral =
  rowsPerPageGeneral === "all"
    ? datosFiltrados.length
    : currentPageGeneral * rowsPerPageGeneral;

const indexOfFirstRowGeneral =
  rowsPerPageGeneral === "all"
    ? 0
    : indexOfLastRowGeneral - rowsPerPageGeneral;

const currentRowsGeneral =
  rowsPerPageGeneral === "all"
    ? datosFiltrados
    : datosFiltrados.slice(indexOfFirstRowGeneral, indexOfLastRowGeneral);

const totalPagesGeneral =
  rowsPerPageGeneral === "all"
    ? 1
    : Math.ceil(datosFiltrados.length / rowsPerPageGeneral);

   useEffect(() => {
  setCurrentPageGeneral(1);
}, [filtroEntidad]); 
const cargarRegistros = async () => {
  try {
    setLoadingRegistros(true);

    const res = await fetch(`${APIurl}/registros`); // 👈 AQUÍ

    if (!res.ok) {
      throw new Error("Error en la API");
    }

    const data = await res.json();

    console.log("DATA:", data);

    setRegistros(data.data);

  } catch (error) {
    console.error("Error cargando registros:", error);
  } finally {
    setLoadingRegistros(false);
  }
};

const handleEditVideo = (item) => {

  if (editVideoId === item.id) {
    setEditVideoId(null);

    setVideoForm({
      entidad: "",
      rol: "",
      r1: "",
      r2: "",
      r3: "",
      r4: ""
    });

    return;
  }

  setVideoForm({
    entidad: item.estado_id,
    rol: item.rol_id,
    r1: item.respuesta1,
    r2: item.respuesta2,
    r3: item.respuesta3,
    r4: item.respuesta4
  });

  setEditVideoId(item.id);
};

const handleSaveVideo = async () => {

  if (editVideoId) {
    await updateVideo(editVideoId, videoForm);

    alert("Actualizado ✅");

    setEditVideoId(null);
  } else {
    await saveVideo(videoForm);

    alert("Guardado ✅");
  }

  setVideoForm({
    entidad: "",
    rol: "",
    r1: "",
    r2: "",
    r3: "",
    r4: ""
  });

  await loadTables();
  setShowVideoForm(false); // 👈 AQUÍ
};

const handleDeleteVideo = async (id) => {
  if (!confirm("¿Eliminar registro?")) return;

  await deleteVideo(id);
  await loadTables();
};
const handleEditWord = (item) => {

  if (editWordId === item.id) {
    setEditWordId(null);

    setWordForm({
      entidad: "",
      rol: "",
      palabra: ""
    });

    return;
  }

  setWordForm({
    entidad: item.estado_id,
    rol: item.rol_id,
    palabra: item.palabra
  });

  setEditWordId(item.id);
};


const handleSaveWord = async () => {
  try {
    const palabra = wordForm.palabra.trim().toLowerCase();

    if (!palabra) {
      alert("Ingresa una palabra");
      return;
    }

    const existe = (catPalabras || []).some(
      p => p.palabra.toLowerCase() === palabra
    );

    if (!existe) {
      await saveCatPalabra(palabra);

      const res = await getCatPalabras();
      setCatPalabras(res?.data?.data || []);
    }

    const dataToSave = {
      ...wordForm,
      palabra
    };

    let mensaje = "";

    if (editWordId) {
      await updateWord(editWordId, dataToSave);
      setEditWordId(null);
      mensaje = "✔ Actualizado correctamente";
    } else {
      await saveWord(dataToSave);
      mensaje = "✔ Palabra guardada correctamente";
    }

    // recargar tabla
    await loadTables();

    // forzar render
    setWordList(prev => [...prev]);

    // 🔥 ALERT PRIMERO
    alert(mensaje);

    // limpiar form
    setWordForm({
      entidad: "",
      rol: "",
      palabra: ""
    });

    setIsFromCatalog(false);

    // 🔥 AHORA sí cerrar
    setShowWordForm(false);

  } catch (error) {
    console.error("Error real:", error);
  }
};

const handleDeleteWord = async (id) => {
  if (!confirm("¿Eliminar palabra?")) return;

  await deleteWord(id);
  await loadTables();
};

const loadTables = async () => {
  const g = await getGeneralData();
  const w = await getWordData();
  const v = await getVideoData();

  setGeneralList(g.data.data);
  setWordList(w.data.data);
  setVideoList(v.data.data);
};
const handleSaveGeneral = async () => {

  if (editId) {
    await updateGeneral(editId, formGeneral);

    alert("Actualizado ✅");

    setEditId(null);
  } else {
    await saveGeneral(formGeneral);

    alert("Guardado ✅");
  }

  // limpiar
  setFormGeneral({
    entidad: "",
    iniciativa: "",
    rol: "",
    asistentes: ""
  });

  await loadTables();
  setShowGeneralForm(false); // 👈 AQUÍ
};

const handleEdit = (item) => {

  // 👉 SI YA ESTÁS EDITANDO EL MISMO → CANCELA
  if (editId === item.id) {
    setEditId(null);

    setFormGeneral({
      entidad: "",
      iniciativa: "",
      rol: "",
      asistentes: ""
    });

    return;
  }

  // 👉 SI NO → ACTIVA EDICIÓN
  setFormGeneral({
    entidad: item.estado_id,
    iniciativa: item.iniciativa_id,
    rol: item.rol_id,
    asistentes: item.asistentes
  });

  setEditId(item.id);
};

const handleDelete = async (id) => {
  if (!confirm("¿Seguro que quieres eliminar?")) return;

  await deleteGeneral(id); // 👈 luego lo creamos
  await loadTables();
};
const [wordForm, setWordForm] = useState({
  entidad: "",
  rol: "",
  palabra: ""
});



const [videoForm, setVideoForm] = useState({
  entidad: "",
  rol: "",
  r1: "",
  r2: "",
  r3: "",
  r4: ""
});


const loadRoles = async () => {
  const res = await getCatRoles();
  setRoles(res.data.data);
};
    // 👇 AGREGA ESTO AQUÍ
  const [formGeneral, setFormGeneral] = useState({
    entidad: "",
    iniciativa: "",
    rol: "",
    asistentes: ""
  });

  const handleChange = (e) => {
    setFormGeneral({
      ...formGeneral,
      [e.target.name]: e.target.value
    });
  };
  
  const [states, setStates] = useState([]);

    // --- Carga inicial de estados y encuestas ---
    useEffect(() => {
        loadStates();
         loadInitiatives(); // 👈 ESTE ES EL NUEVO
         loadRoles(); // 👈 nuevo
         loadTables(); // 👈 NUEVO
         loadCatPalabras();
    }, []);

    useEffect(() => {
  if (activeTab === "survey") {
    cargarRegistros();
  }
}, [activeTab]);

    const [initiatives, setInitiatives] = useState([]);

    const loadInitiatives = async () => {
  try {
    const res = await getCatInitiatives();

    console.log("INIT ARRAY:", res.data.data); // 👈 debug

    setInitiatives(res.data.data);

  } catch (error) {
    console.error("Error iniciativas:", error);
  }
};
const loadStates = async () => {
    try {
        const res = await getCatStates();

        console.log("RESPUESTA COMPLETA:", res);       // 👈 TODO axios
        console.log("SOLO DATA:", res.data);           // 👈 importante
        console.log("ARRAY:", res.data.data);          // 👈 el bueno

        setStates(res.data.data);

    } catch (error) {
        console.error("Error:", error);
    }
};

  const tabs = [
{ id: "general", label: "Datos Generales" },
{ id: "wordcloud", label: "Nube de Palabras" },
{ id: "videos", label: "Cuestionario de Video" },
{ id: "survey", label: "Datos de Encuesta" } // 👈 NUEVA
  ];

  const renderContent = () => {
    switch (activeTab) {
      case "general":
        return (
<div>
  <div className="table-container">

    {/* FILTROS */}
    <div className="filtros-container">
      <select
        className="filtro-select"
        value={filtroEntidad}
        onChange={(e) => setFiltroEntidad(e.target.value)}
      >
        <option value="">Todas las entidades</option>
        {states.map((s) => (
          <option key={s.id_entidad} value={s.id_entidad}>
            {s.entidad_federativa}
          </option>
        ))}
      </select>

      <button
        className="btn-limpiar"
        onClick={() => setFiltroEntidad("")}
      >
        Limpiar
      </button>
    </div>

    {/* 🔥 EXCEL ARRIBA SOLO */}
    <div className="acciones-excel">
      <button
        className="btn-excel"
        onClick={() => {
          const dataFormateada = datosFiltrados.map(item => ({
            // ID: item.id,
            Estado: states.find(s => s.id_entidad == item.estado_id)?.entidad_federativa || "-",
            Iniciativa: initiatives.find(i => i.id == item.iniciativa_id)?.nombre || "-",
            Rol: roles.find(r => r.id == item.rol_id)?.nombre || "-",
            Asistentes: item.asistentes
          }));

          exportToExcel(dataFormateada, "general_data");
        }}
      >
        Descargar Excel
      </button>
    </div>

    {/* 🔥 BOTÓN NUEVO REGISTRO */}
    <div className="acciones-top">
      <button
        className="btn-primary"
        onClick={() => setShowGeneralForm(!showGeneralForm)}
      >
        {showGeneralForm ? "Ocultar formulario" : "Nuevo registro"}
      </button>
    </div>

    {/* 🔥 FORMULARIO */}
    {(showGeneralForm || editId) && (
      <div className="form-grid">

        <FormField label="Entidad">
          <select
            className="input"
            name="entidad"
            value={formGeneral.entidad}
            onChange={handleChange}
          >
            <option value="">Seleccionar...</option>
            {states.map((state) => (
              <option key={state.id_entidad} value={state.id_entidad}>
                {state.entidad_federativa}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Iniciativa">
          <select
            className="input"
            name="iniciativa"
            value={formGeneral.iniciativa}
            onChange={handleChange}
          >
            <option value="">Seleccionar...</option>
            {initiatives.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nombre}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Rol">
          <select
            className="input"
            name="rol"
            value={formGeneral.rol}
            onChange={handleChange}
          >
            <option value="">Seleccionar...</option>
            {roles.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nombre}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="No. de asistentes">
          <input
            type="text"
            inputMode="numeric"
            className="input"
            name="asistentes"
            value={formGeneral.asistentes}
            onChange={(e) => {
              const value = e.target.value;

              if (/^\d{0,5}$/.test(value)) {
                setFormGeneral({
                  ...formGeneral,
                  asistentes: value
                });
              }
            }}
          />
        </FormField>

        <div className="full-width">
          <button
            onClick={handleSaveGeneral}
            className={`btn-primary ${editId ? "btn-edit-mode" : ""}`}
          >
            {editId ? "Guardar edición" : "Guardar información"}
          </button>
        </div>

      </div>
    )}

    {/* TABLA */}
    <table className="table">
      <thead>
        <tr>
         {/* <th>ID</th>*/}
          <th>Estado</th>
          <th>Iniciativa</th>
          <th>Rol</th>
          <th>Asistentes</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        {currentRowsGeneral.map((item) => (
          <tr key={item.id}>
            {/*<td>{item.id}</td>*/}

            <td>
              {states.find(s => s.id_entidad == item.estado_id)?.entidad_federativa || "—"}
            </td>

            <td>
              {initiatives.find(i => i.id == item.iniciativa_id)?.nombre || "—"}
            </td>

            <td>
              {roles.find(r => r.id == item.rol_id)?.nombre || "—"}
            </td>

            <td>{item.asistentes}</td>

            <td>
              <button 
                className={`btn-edit ${editId === item.id ? "btn-cancel" : ""}`}
                onClick={() => handleEdit(item)}
              >
                {editId === item.id ? "Cancelar" : "Editar"}
              </button>

              <button 
                className="btn-delete"
                onClick={() => handleDelete(item.id)}
              >
                Eliminar
              </button>
            </td>

          </tr>
        ))}
      </tbody>
    </table>
    <div style={{
  marginTop: "15px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center"
}}>

  <div>
    Mostrar:
    <select
      value={rowsPerPageGeneral}
      onChange={(e) => {
        const value = e.target.value === "all" ? "all" : Number(e.target.value);
        setRowsPerPageGeneral(value);
        setCurrentPageGeneral(1);
      }}
      className="input"
      style={{ width: "100px", marginLeft: "10px" }}
    >
      <option value={10}>10</option>
      <option value={20}>20</option>
      <option value={50}>50</option>
      <option value="all">ALL</option>
    </select>
  </div>

  {rowsPerPageGeneral !== "all" && (
    <div style={{ display: "flex", gap: "10px" }}>
      <button
        className="pagination-btn"
        disabled={currentPageGeneral === 1}
        onClick={() => setCurrentPageGeneral(prev => prev - 1)}
      >
        ◀
      </button>

      <span>Página {currentPageGeneral} de {totalPagesGeneral}</span>

      <button
        className="pagination-btn"
        disabled={currentPageGeneral === totalPagesGeneral}
        onClick={() => setCurrentPageGeneral(prev => prev + 1)}
      >
        ▶
      </button>
    </div>
  )}

</div>

  </div>
</div>
        );

case "wordcloud":
  return (
<WordCloudSection 
  states={states} 
  roles={roles} 
  wordList={wordList}
  onSave={handleSaveWord}
  onEdit={handleEditWord}
  onDelete={handleDeleteWord}
  wordForm={wordForm}
  setWordForm={setWordForm}
  editWordId={editWordId}
  showWordForm={showWordForm}            // 👈 NUEVO
  setShowWordForm={setShowWordForm}      // 👈 NUEVO
   catPalabras={catPalabras} 
   setCatPalabras={setCatPalabras}
/>
  );

case "videos":
  return (
<VideoSection
  states={states}
  roles={roles}
  videoList={videoList}
  onSave={handleSaveVideo}
  onEdit={handleEditVideo}
  onDelete={handleDeleteVideo}
  videoForm={videoForm}
  setVideoForm={setVideoForm}
  editVideoId={editVideoId}
  showVideoForm={showVideoForm}
  setShowVideoForm={setShowVideoForm}
/>
  );

case "survey":
  return (
    <SurveySection
      registros={registros}
      cargarRegistros={cargarRegistros}
      loading={loadingRegistros}
    />
  );

      default:
        return null;
    }
  };

  return (
    <div className="page">
      <div className="card">
        <Banner />
        <Header />

        <div className="tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`tab ${activeTab === tab.id ? "active" : ""}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="content">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}

function Banner() {
  return (
    <div className="banner">
      <img
        src={logo}
        alt="banner"
      />
    </div>
  );
}

function Header() {
  return (
    <div className="header">
      <h1>Panel Interno DVFC</h1>
      <p>Sistema interno de captura y análisis de información</p>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div className="form-field">
      <label>{label}</label>
      {children}
    </div>
  );
}

function Section({ title, description }) {
  return (
    <div>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}

function WordCloudSection({ 
  states, 
  roles, 
  wordList, 
  onSave, 
  onEdit, 
  onDelete, 
  wordForm, 
  setWordForm,
  editWordId,
  showWordForm,          // 👈 NUEVO
  setShowWordForm,   // 👈 NUEVO
  catPalabras,
  setCatPalabras
}) {
  // =========================
  // FILTRO
  // =========================
  const catalogoPalabras = catPalabras.map(p => p.palabra.toLowerCase());
  const [isFromCatalog, setIsFromCatalog] = useState(false);
  const [filtroEntidad, setFiltroEntidad] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
const [rowsPerPage, setRowsPerPage] = useState(10);
  const [suggestions, setSuggestions] = useState([]);
const [showSuggestions, setShowSuggestions] = useState(false);
const datosFiltrados = wordList.filter(item => {
  return filtroEntidad
    ? item.estado_id === Number(filtroEntidad)
    : true;
});
const indexOfLastRow =
  rowsPerPage === "all"
    ? datosFiltrados.length
    : currentPage * rowsPerPage;

const indexOfFirstRow =
  rowsPerPage === "all"
    ? 0
    : indexOfLastRow - rowsPerPage;

const currentRows =
  rowsPerPage === "all"
    ? datosFiltrados
    : datosFiltrados.slice(indexOfFirstRow, indexOfLastRow);

const totalPages =
  rowsPerPage === "all"
    ? 1
    : Math.ceil(datosFiltrados.length / rowsPerPage);

  return (
    
<div>
  <div className="table-container">

    {/* FILTROS */}
    <div className="filtros-container">
      <select
        className="filtro-select"
        value={filtroEntidad}
        onChange={(e) => setFiltroEntidad(e.target.value)}
      >
        <option value="">Todas las entidades</option>
        {states.map((s) => (
          <option key={s.id_entidad} value={s.id_entidad}>
            {s.entidad_federativa}
          </option>
        ))}
      </select>

      <button
        className="btn-limpiar"
        onClick={() => setFiltroEntidad("")}
      >
        Limpiar
      </button>
    </div>

    {/* 🔥 EXCEL ARRIBA */}
    <div className="acciones-excel">
      <button
        className="btn-excel"
        onClick={() => {
          const dataFormateada = datosFiltrados.map(item => ({
            //ID: item.id,
            Estado: states.find(s => s.id_entidad == item.estado_id)?.entidad_federativa || "-",
            Rol: roles.find(r => r.id == item.rol_id)?.nombre || "-",
            Palabra: item.palabra
          }));

          exportToExcel(dataFormateada, "wordcloud_data");
        }}
      >
        Descargar Excel
      </button>
    </div>

    {/* 🔥 BOTÓN NUEVA PALABRA */}
    <div className="acciones-top">
      <button
        className="btn-primary"
        onClick={() => setShowWordForm(!showWordForm)}
      >
        {showWordForm ? "Ocultar formulario" : "Nueva palabra"}
      </button>
    </div>

    {/* 🔥 FORMULARIO */}
    {(showWordForm || editWordId) && (
      <div className="ecmodf-form-grid">

        {/* ENTIDAD */}
        <div className="ecmodf-field">
          <label>Entidad federativa</label>
          <select
            className="input"
            value={wordForm.entidad}
            onChange={(e) =>
              setWordForm({ ...wordForm, entidad: e.target.value })
            }
          >
            <option value="">Seleccionar...</option>
            {states.map((state) => (
              <option key={state.id_entidad} value={state.id_entidad}>
                {state.entidad_federativa}
              </option>
            ))}
          </select>
        </div>

        {/* ROL */}
        <div className="ecmodf-field">
          <label>Rol</label>
          <select
            className="input"
            value={wordForm.rol}
            onChange={(e) =>
              setWordForm({ ...wordForm, rol: e.target.value })
            }
          >
            <option value="">Seleccionar...</option>
            {roles
              .filter(r => ["Docentes", "Alumnos"].includes(r.nombre))
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nombre}
                </option>
            ))}
          </select>
        </div>

        {/* PALABRA */}
        <div className="ecmodf-field ecmodf-span-2">
          <label>Palabra</label>

          {/* SELECT */}
         {/*  <select
            className="input"
            value={isFromCatalog ? wordForm.palabra : ""}
            onChange={(e) => {
              const value = e.target.value;

              setWordForm({
                ...wordForm,
                palabra: value
              });

              setIsFromCatalog(!!value);
              setShowSuggestions(false);
            }}
          >
            <option value="">Seleccionar del catálogo...</option>
            {(catPalabras || []).map((p) => (
              <option key={p.id} value={p.palabra}>
                {p.palabra}
              </option>
            ))}
          </select>*/}

          {/* INPUT AUTOCOMPLETE */}
          <input
            className="input"
            placeholder={
              isFromCatalog
                ? "Seleccionada del catálogo"
                : "Escribe una palabra"
            }
            value={isFromCatalog ? "" : wordForm.palabra}
            disabled={isFromCatalog}
            onChange={(e) => {
              const value = e.target.value;

              if (/^[a-zA-ZáéíóúÁÉÍÓÚñÑ]*$/.test(value)) {
                setWordForm({ ...wordForm, palabra: value });
                setIsFromCatalog(false);

                if (value.length > 0) {
                  const filtradas = (catPalabras || []).filter(p =>
                    p.palabra.toLowerCase().includes(value.toLowerCase())
                  );

                  setSuggestions(filtradas);
                  setShowSuggestions(true);
                } else {
                  setShowSuggestions(false);
                }
              }
            }}
            onFocus={() => {
              if (wordForm.palabra) setShowSuggestions(true);
            }}
            onBlur={() => {
              setTimeout(() => setShowSuggestions(false), 150);
            }}
          />

          {/* SUGERENCIAS */}
          {showSuggestions && suggestions.length > 0 && (
            <ul className="ecmodf-suggestions">
              {suggestions.map((item) => (
                <li
                  key={item.id}
                  onClick={() => {
                    setWordForm({ ...wordForm, palabra: item.palabra });
                    setShowSuggestions(false);
                  }}
                >
                  {item.palabra}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* BOTÓN */}
        <div className="ecmodf-full">
          <button
            onClick={onSave}
            className={`btn-primary ${editWordId ? "btn-edit-mode" : ""}`}
          >
            {editWordId ? "Guardar edición" : "Agregar palabra"}
          </button>
        </div>

      </div>
    )}

    {/* TABLA */}
    <table className="table">
      <thead>
        <tr>
          {/*  <th>ID</th> */}
          <th>Estado</th>
          <th>Rol</th>
          <th>Palabra</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        {currentRows.map((item) => (
          <tr key={item.id}>
           {/*  <td>{item.id}</td>*/}

            <td>
              {states.find(s => s.id_entidad == item.estado_id)?.entidad_federativa}
            </td>

            <td>
              {roles.find(r => r.id == item.rol_id)?.nombre}
            </td>

            <td>{item.palabra}</td>

            <td>
              <button
                className={`btn-edit ${editWordId === item.id ? "btn-cancel" : ""}`}
                onClick={() => onEdit(item)}
              >
                {editWordId === item.id ? "Cancelar" : "Editar"}
              </button>

              <button
                className="btn-delete"
                onClick={() => onDelete(item.id)}
              >
                Eliminar
              </button>
            </td>

          </tr>
        ))}
      </tbody>
    </table>
    <div style={{
  marginTop: "15px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center"
}}>

  <div>
    Mostrar:
    <select
      value={rowsPerPage}
      onChange={(e) => {
        const value = e.target.value === "all" ? "all" : Number(e.target.value);
        setRowsPerPage(value);
        setCurrentPage(1);
      }}
      className="input"
      style={{ width: "100px", marginLeft: "10px" }}
    >
      <option value={10}>10</option>
      <option value={20}>20</option>
      <option value={50}>50</option>
      <option value="all">ALL</option>
    </select>
  </div>

  {rowsPerPage !== "all" && (
    <div style={{ display: "flex", gap: "10px" }}>
      <button
        className="pagination-btn"
        disabled={currentPage === 1}
        onClick={() => setCurrentPage(prev => prev - 1)}
      >
        ◀
      </button>

      <span>Página {currentPage} de {totalPages}</span>

      <button
        className="pagination-btn"
        disabled={currentPage === totalPages}
        onClick={() => setCurrentPage(prev => prev + 1)}
      >
        ▶
      </button>
    </div>
  )}

</div>

  </div>
</div>
  );
}

function VideoSection({
  states,
  roles,
  videoList,
  onSave,
  onEdit,
  onDelete,
  videoForm,
  setVideoForm,
  editVideoId,
  showVideoForm,        // 👈 NUEVO
  setShowVideoForm      // 👈 NUEVO
}) {
  const [filtroEntidad, setFiltroEntidad] = useState("");
  const [suggestions, setSuggestions] = useState([]);
const [currentPage, setCurrentPage] = useState(1);
const [rowsPerPage, setRowsPerPage] = useState(10);
useEffect(() => {
  setCurrentPage(1);
}, [filtroEntidad]);

const datosFiltrados = videoList.filter(item => {
  return filtroEntidad
    ? item.estado_id === Number(filtroEntidad)
    : true;
});
const indexOfLastRow =
  rowsPerPage === "all"
    ? datosFiltrados.length
    : currentPage * rowsPerPage;

const indexOfFirstRow =
  rowsPerPage === "all"
    ? 0
    : indexOfLastRow - rowsPerPage;

const currentRows =
  rowsPerPage === "all"
    ? datosFiltrados
    : datosFiltrados.slice(indexOfFirstRow, indexOfLastRow);

const totalPages =
  rowsPerPage === "all"
    ? 1
    : Math.ceil(datosFiltrados.length / rowsPerPage);

  return (
<div>
  <div className="table-container">

    {/* FILTROS */}
    <div className="filtros-container">
      <select
        className="filtro-select"
        value={filtroEntidad}
        onChange={(e) => setFiltroEntidad(e.target.value)}
      >
        <option value="">Todas las entidades</option>
        {states.map((s) => (
          <option key={s.id_entidad} value={s.id_entidad}>
            {s.entidad_federativa}
          </option>
        ))}
      </select>

      <button
        className="btn-limpiar"
        onClick={() => setFiltroEntidad("")}
      >
        Limpiar
      </button>
    </div>

    {/* 🔥 EXCEL ARRIBA */}
    <div className="acciones-excel">
      <button
        className="btn-excel"
        onClick={() => {
          const dataFormateada = datosFiltrados.map(item => ({
           // ID: item.id,
            Estado: states.find(s => s.id_entidad == item.estado_id)?.entidad_federativa || "-",
            Rol: roles.find(r => r.id == item.rol_id)?.nombre || "-",
            "¿Qué sentiste al ver los videos?": item.respuesta1,
            "¿Has presenciado alguna situación similar?": item.respuesta2,
            "¿Cambiaría si denunciaran?": item.respuesta3,
            "¿Por qué?": item.respuesta4
          }));

          exportToExcel(dataFormateada, "video_data");
        }}
      >
        Descargar Excel
      </button>
    </div>

    {/* 🔥 BOTÓN NUEVO */}
    <div className="acciones-top">
      <button
        className="btn-primary"
        onClick={() => setShowVideoForm(!showVideoForm)}
      >
        {showVideoForm ? "Ocultar formulario" : "Nuevo registro"}
      </button>
    </div>

    {/* 🔥 FORMULARIO ARRIBA */}
    {(showVideoForm || editVideoId) && (
      <div className="video-form">

        {/* FILA 1 */}
        <div className="row">
          <div className="field">
            <label>Entidad federativa</label>
            <select
              className="input"
              value={videoForm.entidad}
              onChange={(e) =>
                setVideoForm({ ...videoForm, entidad: e.target.value })
              }
            >
              <option value="">Seleccionar...</option>
              {states.map((state) => (
                <option key={state.id_entidad} value={state.id_entidad}>
                  {state.entidad_federativa}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>Rol</label>
            <select
              className="input"
              value={videoForm.rol}
              onChange={(e) =>
                setVideoForm({ ...videoForm, rol: e.target.value })
              }
            >
              <option value="">Seleccionar...</option>
              {roles
                .filter(r => ["Docentes", "Alumnos"].includes(r.nombre))
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nombre}
                  </option>
              ))}
            </select>
          </div>
        </div>

        {/* PREGUNTAS */}
        <div className="field full">
          <label>¿Qué sentiste al ver los videos?</label>
          <textarea
            className="textarea"
            value={videoForm.r1}
            onChange={(e) =>
              setVideoForm({ ...videoForm, r1: e.target.value })
            }
          />
        </div>

        <div className="field full">
          <label>¿Has presenciado alguna situación similar?</label>
          <textarea
            className="textarea"
            value={videoForm.r2}
            onChange={(e) =>
              setVideoForm({ ...videoForm, r2: e.target.value })
            }
          />
        </div>

        <div className="field full">
          <label>¿Cambiaría si denunciaran?</label>

          <div className="radio-group">
            <label className="radio-option">
              <input
                type="radio"
                name="r3"
                value="Sí"
                checked={videoForm.r3 === "Sí"}
                onChange={(e) =>
                  setVideoForm({ ...videoForm, r3: e.target.value })
                }
              />
              <span>Sí</span>
            </label>

            <label className="radio-option">
              <input
                type="radio"
                name="r3"
                value="No"
                checked={videoForm.r3 === "No"}
                onChange={(e) =>
                  setVideoForm({ ...videoForm, r3: e.target.value })
                }
              />
              <span>No</span>
            </label>
          </div>
        </div>

        <div className="field full">
          <label>¿Por qué?</label>
          <textarea
            className="textarea"
            value={videoForm.r4}
            onChange={(e) =>
              setVideoForm({ ...videoForm, r4: e.target.value })
            }
          />
        </div>

        {/* BOTÓN */}
        <div className="full">
          <button
            onClick={onSave}
            className={`btn-primary ${editVideoId ? "btn-edit-mode" : ""}`}
          >
            {editVideoId ? "Guardar edición" : "Guardar respuestas"}
          </button>
        </div>

      </div>
    )}

    {/* 🔥 TABLA AL FINAL */}
    <table className="table">
      <thead>
        <tr>
         {/* <th>ID</th> */}
          <th>Estado</th>
          <th>Rol</th>
          <th>¿Qué sentiste?</th>
          <th>¿Has presenciado?</th>
          <th>¿Cambiaría?</th>
          <th>¿Por qué?</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        {currentRows.map((item) => (
          <tr key={item.id}>
           {/* <td>{item.id}</td>*/}

            <td>
              {states.find(s => s.id_entidad == item.estado_id)?.entidad_federativa || "—"}
            </td>

            <td>
              {roles.find(r => r.id == item.rol_id)?.nombre || "—"}
            </td>

            <td>{item.respuesta1}</td>
            <td>{item.respuesta2}</td>
            <td>{item.respuesta3}</td>
            <td>{item.respuesta4}</td>

            <td>
              <button
                className={`btn-edit ${editVideoId === item.id ? "btn-cancel" : ""}`}
                onClick={() => onEdit(item)}
              >
                {editVideoId === item.id ? "Cancelar" : "Editar"}
              </button>

              <button
                className="btn-delete"
                onClick={() => onDelete(item.id)}
              >
                Eliminar
              </button>
            </td>

          </tr>
        ))}
      </tbody>
    </table>
    <div style={{
  marginTop: "15px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center"
}}>

  <div>
    Mostrar:
    <select
      value={rowsPerPage}
      onChange={(e) => {
        const value = e.target.value === "all" ? "all" : Number(e.target.value);
        setRowsPerPage(value);
        setCurrentPage(1);
      }}
      className="input"
      style={{ width: "100px", marginLeft: "10px" }}
    >
      <option value={10}>10</option>
      <option value={20}>20</option>
      <option value={50}>50</option>
      <option value="all">ALL</option>
    </select>
  </div>

  {rowsPerPage !== "all" && (
    <div style={{ display: "flex", gap: "10px" }}>
      <button
        className="pagination-btn"
        disabled={currentPage === 1}
        onClick={() => setCurrentPage(prev => prev - 1)}
      >
        ◀
      </button>

      <span>Página {currentPage} de {totalPages}</span>

      <button
        className="pagination-btn"
        disabled={currentPage === totalPages}
        onClick={() => setCurrentPage(prev => prev + 1)}
      >
        ▶
      </button>
    </div>
  )}

</div>

  </div>
</div>
  );
}

function SurveySection({ registros, loading }) {

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // =========================
  // FILTRO
  // =========================
  const [filtroEntidad, setFiltroEntidad] = useState("");

  const datosFiltrados = registros.filter(item => {
    return filtroEntidad
      ? item.Pregunta_12_Texto === filtroEntidad
      : true;
  });

  // =========================
  // ORDEN DE COLUMNAS (FIJO)
  // =========================
  const columnasOrdenadas = [
    "Pregunta_12_Texto", // Entidad
    //"Nombre",
    //"Telefono",
    //"Correo",
    //"Sexo",
    "Rol",
    "Edad",
    "Pregunta_1_Texto",
    "Pregunta_2_Texto",
    "Pregunta_3_Texto",
    "Pregunta_4_Texto",
    "Pregunta_5_Texto",
    "Pregunta_6_Texto",
    "Pregunta_7_Texto",
    "Pregunta_8_Texto",
    "Pregunta_9_Texto",
    "Pregunta_10_Texto",
    "Pregunta_11_Texto"
  ];

  // =========================
  // PAGINACIÓN SOBRE FILTRADOS
  // =========================
  const indexOfLast = currentPage * rowsPerPage;
  const indexOfFirst = indexOfLast - rowsPerPage;

  const currentRows =
    rowsPerPage === "all"
      ? datosFiltrados
      : datosFiltrados.slice(indexOfFirst, indexOfLast);

  const totalPages =
    rowsPerPage === "all"
      ? 1
      : Math.ceil(datosFiltrados.length / rowsPerPage);

  // =========================
  // LABELS BONITOS
  // =========================
  const preguntasMap = {
    Pregunta_12_Texto: "Entidad federativa",
    Nombre: "Nombre",
    Telefono: "Teléfono",
    Correo: "Correo electrónico",
    Sexo: "Sexo",
    Rol: "Rol",
    Edad: "Edad",
    Pregunta_1_Texto: 'Cuando escuchas "denuncia", ¿qué sientes primero?',
    Pregunta_2_Texto: "¿Conoces los medios de denuncia?",
    Pregunta_3_Texto: "¿Cuáles?",
    Pregunta_4_Texto: "¿Por qué crees que las personas no denuncian?",
    Pregunta_5_Texto: "¿En qué medios te gustaría informarte acerca de las denuncias?",
    Pregunta_6_Texto: "¿Qué formato te llamaría más la atención?",
    Pregunta_7_Texto: "Califica la imagen 1",
    Pregunta_8_Texto: "Califica la imagen 2",
    Pregunta_9_Texto: "Califica la imagen 3",
    Pregunta_10_Texto: "¿Cómo evalúas esta plática?",
    Pregunta_11_Texto: "¿El espacio permitió un intercambio abierto?"
  };

  // =========================
  // ENTIDADES ÚNICAS PARA SELECT
  // =========================
  const entidadesUnicas = [...new Set(registros.map(r => r.Pregunta_12_Texto))];

  return (
    <div>

      <h2>📊 Registros</h2>

      {/* =========================
          🔽 FILTRO
      ========================= */}
      <div className="filtros-container">

        <select
          className="filtro-select"
          value={filtroEntidad}
          onChange={(e) => setFiltroEntidad(e.target.value)}
        >
          <option value="">Todas las entidades</option>
          {entidadesUnicas.map((ent, i) => (
            <option key={i} value={ent}>
              {ent}
            </option>
          ))}
        </select>

        <button
          className="btn-limpiar"
          onClick={() => setFiltroEntidad("")}
        >
          Limpiar
        </button>

      </div>

      {/* =========================
          🔽 EXCEL FILTRADO
      ========================= */}
      <button
        className="btn-excel"
        onClick={() => {
          const dataFormateada = datosFiltrados.map(row => {
            const obj = {};
            columnasOrdenadas.forEach(col => {
              obj[preguntasMap[col]] = row[col] || "-";
            });
            return obj;
          });

          exportToExcel(dataFormateada, "survey_data");
        }}
      >
        Descargar Excel
      </button>

      {loading && <p>Cargando...</p>}

      <div style={{
        marginTop: "20px",
        overflowX: "auto",
        border: "1px solid #e2e8f0",
        borderRadius: "10px"
      }}>

        <table className="table">

          {/* HEADER */}
          <thead>
            <tr>
              {columnasOrdenadas.map((col) => (
                <th key={col}>
                  {preguntasMap[col]}
                </th>
              ))}
            </tr>
          </thead>

          {/* BODY */}
          <tbody>
            {currentRows.length === 0 ? (
              <tr>
                <td colSpan="100%">Sin datos</td>
              </tr>
            ) : (
              currentRows.map((row, i) => (
                <tr key={i}>
                  {columnasOrdenadas.map((col) => (
                    <td key={col}>
                      {row[col] ? String(row[col]) : "-"}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>

        </table>
      </div>

      {/* PAGINACIÓN */}
      <div style={{
        marginTop: "15px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}>

        <div>
          Mostrar:
          <select
            value={rowsPerPage}
            onChange={(e) => {
              const value = e.target.value === "all" ? "all" : Number(e.target.value);
              setRowsPerPage(value);
              setCurrentPage(1);
            }}
            className="input"
            style={{ width: "100px", marginLeft: "10px" }}
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
            <option value="all">ALL</option>
          </select>
        </div>

        {rowsPerPage !== "all" && (
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              className="pagination-btn"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => prev - 1)}
            >
              ◀
            </button>

            <span>Página {currentPage} de {totalPages}</span>

            <button
              className="pagination-btn"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => prev + 1)}
            >
              ▶
            </button>
          </div>
        )}

      </div>

    </div>
  );
}
// CSS institucional AZUL + banner
const style = document.createElement("style");
style.innerHTML = `

body {
  margin: 0;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: #f1f5f9;
}

.page {
  min-height: 100vh;
  padding: 20px;
}

.card {
  width: 100%;
  max-width: 1400px;
  margin: auto;
  background: #ffffff;
  border-radius: 16px;
  padding: 0 35px 35px 35px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.08);
  border: 1px solid #e2e8f0;
  overflow: hidden;
}

.banner {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 25px 0;
  background: #ffffff;
  border-bottom: 3px solid #1e3a8a;
  
}

.banner img {
  width: 300px;   /* 👈 aquí controlas tamaño */
  height: auto;   /* 👈 mantiene proporción */
  object-fit: contain;
}

.header {
  padding-top: 20px;
}

.header h1 {
  margin: 0;
  font-size: 30px;
  color: #1e3a8a;
}

.header p {
  margin-top: 5px;
  color: #64748b;
  font-size: 14px;
}

.tabs {
  display: flex;
  gap: 10px;
  margin: 25px 0;
  border-bottom: 2px solid #e2e8f0;
  padding-bottom: 10px;
}

.tab {
  padding: 10px 20px;
  border-radius: 8px;
  border: none;
  background: #e2e8f0;
  cursor: pointer;
  font-weight: 600;
  color: #334155;
  transition: all 0.2s ease;
}

.tab:hover {
  background: #c7d2fe;
}

.tab.active {
  background: #1e3a8a;
  color: white;
}

.content {
  background: #f8fafc;
  padding: 30px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 25px;
}

.full-width {
  grid-column: span 2;
}

.form-field label {
  font-size: 13px;
  font-weight: 600;
  color: #475569;
}

.input {
  width: 100%;
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  margin-top: 6px;
  font-size: 14px;
  transition: all 0.2s ease;
}

.input:focus {
  outline: none;
  border-color: #1e3a8a;
  box-shadow: 0 0 0 2px rgba(30,58,138,0.15);
}

.btn-primary {
  background: #1e3a8a;
  color: white;
  padding: 14px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  width: 100%;
  transition: 0.2s;
}

.btn-primary:hover {
  background: #172554;
}

.video-form {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* fila de selects */
.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

/* campo general */
.field {
  display: flex;
  flex-direction: column;
}

/* campos completos */
.full {
  width: 100%;
}

/* textarea bonito */
.textarea {
  width: 100%;
  min-height: 90px;
  padding: 12px;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  margin-top: 6px;
  font-size: 14px;
  resize: vertical;
  transition: 0.2s;
}

.textarea:focus {
  outline: none;
  border-color: #1e3a8a;
  box-shadow: 0 0 0 2px rgba(30,58,138,0.15);
}

.survey-form {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.field {
  display: flex;
  flex-direction: column;
}

.full {
  width: 100%;
}

.image-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-top: 10px;
}

.image-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: #f8fafc;
  padding: 15px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
  align-items: center;
}

.image-card img {
  width: 100%;
  max-width: 180px;
  height: auto;
  border-radius: 8px;
  object-fit: cover;
}

/* 📱 TABLET */
@media (max-width: 1024px) {
  .card {
    max-width: 95%;
    padding: 20px;
  }

  .image-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* 📱 MÓVIL */
@media (max-width: 768px) {

  /* Layout general */
  .card {
    padding: 15px;
  }

  .content {
    padding: 20px;
  }

  /* Tabs */
  .tabs {
    flex-wrap: wrap;
  }

  .tab {
    flex: 1;
    text-align: center;
    padding: 10px;
    font-size: 14px;
  }

  /* Formularios */
  .form-grid,
  .row {
    grid-template-columns: 1fr; /* 👈 todo en una columna */
  }

  .full-width {
    grid-column: span 1;
  }

  /* Banner */
  .banner img {
    width: 200px;
  }

  /* Inputs */
  .input,
  .textarea {
    font-size: 13px;
    padding: 10px;
  }

  /* Imágenes */
  .image-grid {
    grid-template-columns: 1fr; /* 👈 una sola columna */
  }

  .image-card img {
    max-width: 100%;
  }

  /* Botón */
  .btn-primary {
    padding: 12px;
    font-size: 14px;
  }
}

.table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 25px;
  font-size: 14px;
  background: #ffffff;
  border-radius: 10px;
  overflow: hidden;
}

/* HEADER */
.table thead {
  background: #1e3a8a;
  color: white;
}

.table th {
  padding: 12px;
  text-align: left;
  font-weight: 600;
}

/* FILAS */
.table td {
  padding: 10px;
  border-bottom: 1px solid #e2e8f0;
  color: #334155;
}

/* EFECTO HOVER */
.table tbody tr:hover {
  background: #f1f5f9;
  transition: 0.2s;
}

/* FILAS ALTERNADAS */
.table tbody tr:nth-child(even) {
  background: #f8fafc;
}
  .table-container {
  width: 100%;
  overflow-x: auto;
}

.table {
  min-width: 700px; /* 👈 clave */
}
  .btn-edit {
  background: #2563eb;
  color: white;
  border: none;
  padding: 6px 10px;
  border-radius: 6px;
  margin-right: 5px;
  cursor: pointer;
}

.btn-delete {
  background: #dc2626;
  color: white;
  border: none;
  padding: 6px 10px;
  border-radius: 6px;
  cursor: pointer;
}

.btn-edit-mode {
  background: #dc2626;
}

.btn-edit-mode:hover {
  background: #991b1b;
}

.btn-cancel {
  background: #758502; /* rojo */
}

.btn-cancel:hover {
  background: #998a1b;
}
.table {
  border-collapse: collapse;
  width: 100%;
  font-size: 12px;
  white-space: nowrap; /* 👈 CLAVE */
}

.table th {
  background: #1e3a8a;
  color: white;
  padding: 8px;
  position: sticky;
  top: 0;
  z-index: 2;
}

.table td {
  padding: 6px;
  border: 1px solid #e2e8f0;
}

/* scroll horizontal bonito */
.table-container {
  overflow-x: auto;
}

.pagination-controls {
  font-size: 12px;
  gap: 8px;
}

.pagination-controls button {
  padding: 6px 10px;
  font-size: 12px;
  width: auto;
}

.pagination-controls select {
  padding: 4px 8px;
  font-size: 12px;
  width: 70px;
}

.pagination-info {
  font-size: 12px;
}

.pagination-btn {
  background: #1e3a8a;
  color: white;
  border: none;
  padding: 6px 10px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  width: auto; /* 🔥 importante */
  min-width: 35px;
}

.pagination-btn:hover {
  background: #172554;
}

.table th {
  max-width: 200px;
  white-space: normal;
  font-size: 11px;
}

/* =========================
   BOTÓN EXCEL
========================= */
.btn-excel {
  background: #16a34a; /* verde */
  color: white;
  border: none;
  padding: 8px 14px;   /* más compacto */
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;     /* más pequeño */
  font-weight: 600;
  width: auto;         /* importante (no ancho completo) */
  margin-bottom: 10px;
  transition: all 0.2s ease;
}

/* hover */
.btn-excel:hover {
  background: #15803d;
}

/* activo (click) */
.btn-excel:active {
  transform: scale(0.97);
}

/* opcional: iconito */
.btn-excel::before {
  content: "📥 ";
}
  /* =========================
   CONTENEDOR FILTROS
========================= */
.filtros-container {
  display: flex;
  gap: 12px;
  margin-bottom: 15px;
  align-items: center;
}

/* =========================
   SELECT (FILTRO)
========================= */
.filtro-select {
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid #d1d5db;
  font-size: 14px;
  background-color: #f9fafb;
  color: #1f2937;
  outline: none;
  min-width: 220px;
  transition: all 0.2s ease;
}

/* hover */
.filtro-select:hover {
  border-color: #9ca3af;
}

/* focus */
.filtro-select:focus {
  border-color: #2563eb;
  background-color: #ffffff;
  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.2);
}

/* =========================
   BOTÓN LIMPIAR
========================= */
.btn-limpiar {
  background: #2563eb; /* azul elegante */
  color: white;
  border: none;
  padding: 8px 14px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  transition: all 0.2s ease;
}

/* hover */
.btn-limpiar:hover {
  background: #1d4ed8;
}

/* click */
.btn-limpiar:active {
  transform: scale(0.96);
}

/* iconito */
.btn-limpiar::before {
  content: "🧹 ";
}
  .radio-group {
  display: flex;
  gap: 20px;
  margin-top: 8px;
}

.radio-option {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-weight: 500;
}

.radio-option input[type="radio"] {
  accent-color: #4f46e5; /* color moderno */
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.campo-palabra {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.campo-palabra select,
.campo-palabra input {
  width: 100%;
}

.campo-palabra input:disabled {
  background-color: #f1f5f9;
  cursor: not-allowed;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr; /* 2 columnas */
  gap: 12px;
  margin-top: 10px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

/* inputs */
.input {
  width: 100%;
  height: 38px;
  padding: 6px 10px;
  border-radius: 8px;
}

/* input disabled */
.input:disabled {
  background-color: #f1f5f9;
  cursor: not-allowed;
}

/* botón ocupa todo */
.full-width {
  grid-column: span 2;
}

/* GRID PRINCIPAL */
.wc-form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 10px;
}

/* CADA CAMPO */
.wc-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

/* INPUTS Y SELECT */
.wc-input {
  width: 100%;
  height: 36px;
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid #cbd5e1;
  box-sizing: border-box;
}

/* INPUT DESHABILITADO */
.wc-input:disabled {
  background-color: #f1f5f9;
  cursor: not-allowed;
}

/* BOTÓN FULL */
.wc-full {
  grid-column: span 2;
}
  /* GRID */
.wc-form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 10px;
}

/* CAMPOS */
.wc-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

/* PALABRA FULL WIDTH */
.wc-span-2 {
  grid-column: span 2;
}

/* BOTÓN FULL */
.wc-full {
  grid-column: span 2;
}
  /* GRID */
.ecmodf-form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 10px;
}

/* CAMPOS */
.ecmodf-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

/* PALABRA FULL WIDTH */
.ecmodf-span-2 {
  grid-column: span 2;
}

/* BOTÓN FULL */
.ecmodf-full {
  grid-column: span 2;
}
  /* contenedor relativo */
.ecmodf-field {
  position: relative;
}

/* lista sugerencias */
.ecmodf-suggestions {
  position: absolute;
  top: 100%;
  left: 0;
  width: 100%;
  background: white;
  border: 1px solid #ccc;
  border-radius: 6px;
  max-height: 160px;
  overflow-y: auto;
  z-index: 20;
  margin-top: 4px;
  padding: 0;
  list-style: none;
}

/* items */
.ecmodf-suggestions li {
  padding: 8px 10px;
  cursor: pointer;
}

/* hover */
.ecmodf-suggestions li:hover {
  background-color: #f1f5f9;
}
  .acciones-top {
  display: flex;
  gap: 10px;
  margin: 10px 0;
}

.form-grid {
  margin-bottom: 15px;
}
  .acciones-excel {
  margin-bottom: 8px;
}

.acciones-top {
  margin-bottom: 12px;
}

.form-grid {
  margin-bottom: 15px;
}
  /* separación botón arriba de la tabla */
.acciones-top {
  margin-bottom: 12px;
}

/* separación del formulario */
.ecmodf-form-grid {
  margin-bottom: 15px;
}
  .video-form {
  margin-bottom: 20px;
}
`;
document.head.appendChild(style);