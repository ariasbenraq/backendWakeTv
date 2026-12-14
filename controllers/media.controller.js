const { request, withTv, sleep } = require("../utils/lgtv");
const { DISNEY_APP_ID } = require("../config/tv.config");

const fail = (res, msg, err) => {
  console.error(`❌ ${msg}:`, err.message || err);
  if (!res.headersSent) res.status(500).send(msg);
};

exports.togglePlayPause = async (req, res) => {
  try {
    await withTv((tv) => request(tv, "ssap://media.controls/togglePause"));
    res.send("Comando togglePause enviado correctamente");
  } catch (err) {
    fail(res, "No se pudo alternar reproducción/pausa", err);
  }
};

exports.playOrStart = async (req, res) => {
  try {
    await withTv(async (tv) => {
      await request(tv, "ssap://com.webos.service.ime/sendEnterKey", { key: "ENTER" });
      await sleep(1000);
      await request(tv, "ssap://media.controls/togglePause");
    });
    res.send("✅ Reproducción iniciada o reanudada");
  } catch (err) {
    fail(res, "Error al iniciar/reanudar la reproducción", err);
  }
};

exports.openDisneyPlus = async (req, res) => {
  try {
    await withTv((tv) => request(tv, "ssap://system.launcher/launch", { id: DISNEY_APP_ID }));
    res.send("✅ Disney+ abierto correctamente");
  } catch (err) {
    fail(res, "No se pudo abrir Disney+", err);
  }
};
