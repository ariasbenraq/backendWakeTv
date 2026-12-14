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

// ---- Comandos pensados para voz (Siri / Atajos de iOS) ----

// Envía un comando simple; `msg` es la respuesta de éxito
const simpleCommand = (uri, okMsg, errMsg) => async (req, res) => {
  try {
    await withTv((tv) => request(tv, uri));
    res.send(okMsg);
  } catch (err) {
    fail(res, errMsg, err);
  }
};

// Cada llamada sube/baja el volumen; ?steps=N repite el paso (1-20, por defecto 1)
const volumeStep = (uri, okMsg, errMsg) => async (req, res) => {
  const steps = Math.min(Math.max(parseInt(req.query.steps, 10) || 1, 1), 20);
  try {
    await withTv(async (tv) => {
      for (let i = 0; i < steps; i++) await request(tv, uri);
    });
    res.send(`${okMsg}${steps > 1 ? ` (x${steps})` : ""}`);
  } catch (err) {
    fail(res, errMsg, err);
  }
};

exports.volumeUp = volumeStep("ssap://audio/volumeUp", "Volumen subido", "No se pudo subir el volumen");
exports.volumeDown = volumeStep("ssap://audio/volumeDown", "Volumen bajado", "No se pudo bajar el volumen");
exports.pause = simpleCommand("ssap://media.controls/pause", "Pausado", "No se pudo pausar");
exports.play = simpleCommand("ssap://media.controls/play", "Reproduciendo", "No se pudo reproducir");
