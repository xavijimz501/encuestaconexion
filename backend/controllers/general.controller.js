const responseApi = require("../utils/responseApi");
const generalService = require("../services/general.service");

const axios = require("axios");

const userService = require("../services/user.service");

const getCatPalabras = async (req, res) => {
  try {
    const data = await generalService.getCatPalabrasService();
    res.json({ data });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const saveCatPalabra = async (req, res) => {
  try {
    const { palabra } = req.body;

    if (!palabra) {
      return res.status(400).json({ error: "Palabra requerida" });
    }

    const id = await generalService.saveCatPalabraService(palabra);

    res.json({ success: true, id });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


const getRegistrosController = async (req, res) => {
  try {
    const params = new URLSearchParams();
    params.append("correo", "pruebas@buengobierno.gob.mx");
    params.append("password", "123");

    const login = await axios.post(
      "https://upsrc.buengobierno.gob.mx/registrofocal/api/login",
      params,
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    const token = login.data.token;

    const response = await axios.get(
      "https://upsrc.buengobierno.gob.mx/registrofocal/api/registros/excel",
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );

    res.json(response.data);
  } catch (error) {
    console.error("Error getRegistrosController:", error?.response?.data || error.message);
    res.status(500).json({ error: "Error backend" });
  }
};

const updateVideoController = async (req, res) => {
  try {
    const { id } = req.params;

    await generalService.updateVideoDataService(id, req.body);

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al actualizar video" });
  }
};

const deleteVideoController = async (req, res) => {
  try {
    const { id } = req.params;

    await generalService.deleteVideoDataService(id);

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al eliminar video" });
  }
};

const updateWordController = async (req, res) => {
  try {
    const { id } = req.params;

    await generalService.updateWordDataService(id, req.body);

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al actualizar palabra" });
  }
};

const deleteWordController = async (req, res) => {
  try {
    const { id } = req.params;

    await generalService.deleteWordDataService(id);

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al eliminar palabra" });
  }
};

const updateGeneralController = async (req, res) => {
  try {
    const { id } = req.params;

    await generalService.updateGeneralDataService(id, req.body);

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al actualizar" });
  }
};

const deleteGeneralController = async (req, res) => {
  try {
    const { id } = req.params;

    await generalService.deleteGeneralDataService(id);

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al eliminar" });
  }
};

async function getGeneralDataController(req, res) {
  const data = await generalService.getGeneralDataService();
  res.json({ success: true, data });
}

async function getWordDataController(req, res) {
  const data = await generalService.getWordDataService();
  res.json({ success: true, data });
}

async function getVideoDataController(req, res) {
  const data = await generalService.getVideoDataService();
  res.json({ success: true, data });
}

async function saveGeneralController(req, res) {
  try {
    await generalService.saveGeneralService(req.body);
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false });
  }
}

async function saveWordController(req, res) {
  try {
    await generalService.saveWordService(req.body);
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false });
  }
}

async function saveVideoController(req, res) {
  try {
    await generalService.saveVideoService(req.body);
    res.json({ success: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false });
  }
}

async function getCatRolesController(req, res) {
  try {
    const resp = await generalService.catRolesService();

    return res.status(200).json({
      success: true,
      data: resp
    });

  } catch (error) {
    console.error("Error en getCatRolesController", error);

    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

async function getCatInitiativesController(req, res) {
  try {
    const resp = await generalService.catInitiativesService();


    return res.status(200).json({
      success: true,
      data: resp
    });

  } catch (error) {
    console.error(" Error en getCatInitiativesController", error);
    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
}

async function getCatStatesController(req, res) {
  try {
    const resp = await generalService.catStatesService();

    return res.status(200).json(responseApi.responseApiData(true, "estados obtenidos", resp));
  } catch (error) {
    console.error("Error en getQuestionsController", error);
    return res.status(500).json(responseApi.responseApiData(false, "error en getQuestionsController", null));
  }
}

async function getCatMSController(req, res) {
  try {
    const resp = await generalService.catMSService();

    return res.status(200).json(responseApi.responseApiData(true, "media superior obtenidos", resp));
  } catch (error) {
    console.error("Error en getCatMSController", error);
    return res.status(500).json(responseApi.responseApiData(false, "error en getCatMSController", null));
  }
}

async function getCatTECNMController(req, res) {
  try {
    const resp = await generalService.catTECNMService();

    return res.status(200).json(responseApi.responseApiData(true, "tecnm obtenidos", resp));
  } catch (error) {
    console.error("Error en getCatTECNMController", error);
    return res.status(500).json(responseApi.responseApiData(false, "error en getCatTECNMController", null));
  }
}

async function getCatSchoolsECController(req, res) {
  try {
    const resp = await generalService.catSchoolsECService();

    return res.status(200).json(responseApi.responseApiData(true, "escuelas obtenidas", resp));
  } catch (error) {
    console.error("Error en getCatSchoolsECController", error);
    return res.status(500).json(responseApi.responseApiData(false, "error en getCatSchoolsECController", null));
  }
}

async function createSchoolController(req, res) {
  try {
    const { id_entidad, nombre_instituto, nivel } = req.body;
    if (!id_entidad || !nombre_instituto || !nivel) {
      return res.status(400).json(responseApi.responseApiData(false, "Faltan campos obligatorios (id_entidad, nombre_instituto, nivel)", null));
    }

    const resp = await generalService.createSchoolService(req.body);
    return res.status(201).json(responseApi.responseApiData(true, "Escuela registrada correctamente", resp));
  } catch (error) {
    console.error("Error en createSchoolController", error);
    return res.status(500).json(responseApi.responseApiData(false, "Error al registrar escuela", null));
  }
}

async function deleteSchoolController(req, res) {
  try {
    const { id } = req.params;
    await generalService.deleteSchoolService(id);
    return res.status(200).json(responseApi.responseApiData(true, "Escuela eliminada correctamente", null));
  } catch (error) {
    console.error("Error en deleteSchoolController", error);
    return res.status(500).json(responseApi.responseApiData(false, "Error al eliminar escuela", null));
  }
}
async function getStatsBySchoolsController(req, res) {
  try {
    const { idestado } = req.params;
    const stats = await generalService.getStatsBySchoolsService(idestado);

    return res.status(200).json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error("Error obteniendo estadísticas:", error);

    return res.status(500).json({
      success: false,
      message: "Error al obtener estadísticas"
    });
  }
}

async function getStatsBySchoolsByGenderController(req, res) {
  try {
    const { idestado } = req.params;
    const stats = await generalService.getStatsBySchoolsByGenderService(idestado);

    return res.status(200).json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error("Error obteniendo estadísticas:", error);

    return res.status(500).json({
      success: false,
      message: "Error al obtener estadísticas"
    });
  }
}

///endpint para informes excel
async function getReporteEncuestaController(req, res) {
  try {
    const { estadoId, nivel } = req.params;

    if (!/^\d+$/.test(estadoId) || Number(estadoId) <= 0) {
      return res.status(400).json({
        success: false,
        message: "El identificador del estado no es válido"
      });
    }

    if (!["media", "superior"].includes(nivel)) {
      return res.status(400).json({
        success: false,
        message: "El nivel debe ser media o superior"
      });
    }

    const registros = await generalService.getReporteEncuestaService(
      Number(estadoId),
      nivel
    );

    return res.status(200).json({
      success: true,
      data: registros
    });

  } catch (error) {
    console.error("Error generando reporte de encuesta:", error);

    return res.status(500).json({
      success: false,
      message: "Error al generar el informe"
    });
  }
}

module.exports = {
  getCatStatesController,
  getCatMSController,
  getCatTECNMController,
  getCatSchoolsECController,
  createSchoolController,
  deleteSchoolController,
  getStatsBySchoolsController,
  getStatsBySchoolsByGenderController,
  getCatInitiativesController,
  getCatRolesController,
  saveGeneralController,
  saveWordController,
  saveVideoController,
  getGeneralDataController,
  getWordDataController,
  getVideoDataController,
  updateGeneralController,
  deleteGeneralController,
  updateWordController,
  deleteWordController,
  updateVideoController,
  deleteVideoController,
  getRegistrosController,
  getCatPalabras,
  saveCatPalabra,
  getReporteEncuestaController


}