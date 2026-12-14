const { request, withTv, sleep } = require("../utils/lgtv");
const { APPS } = require("../config/tv.config");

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

const openApp = (app) => async (req, res) => {
  try {
    await withTv((tv) => request(tv, "ssap://system.launcher/launch", { id: app.id }));
    res.send(`✅ ${app.name} abierto correctamente`);
  } catch (err) {
    fail(res, `No se pudo abrir ${app.name}`, err);
  }
};

exports.openDisneyPlus = openApp(APPS.disney);
exports.openNetflix = openApp(APPS.netflix);
exports.openPrime = openApp(APPS.prime);
