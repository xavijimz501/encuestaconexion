const panelService = require("../services/panel.service");
const responseApi = require("../utils/responseApi");

// 🔹 GUARDAR GENERAL
async function saveGeneralController(req, res) {
  try {
    const data = req.body;

    await panelService.saveGeneralService(data);

    return res.status(200).json(
      responseApi.responseApiData(true, "general guardado", null)
    );

  } catch (error) {
    console.error("Error saveGeneralController", error);

    return res.status(500).json(
      responseApi.responseApiData(false, "error al guardar", null)
    );
  }
}

// 🔹 OBTENER ENTIDADES
async function getEntidadesController(req, res) {
  try {
    const data = await panelService.getEntidadesService();

    res.json({
      success: true,
      data
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false });
  }
}

// 🔥 EXPORTAR TODO
module.exports = {
  saveGeneralController,
  getEntidadesController
};