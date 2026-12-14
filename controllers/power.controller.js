const wol = (mac) => require("wol").wake(mac);
const { MAC_ADDRESS, APPS } = require("../config/tv.config");
const { connect, waitForTv, request, withTv } = require("../utils/lgtv");

const fail = (res, status, msg, err) => {
  if (err) console.error(`❌ ${msg}:`, err.message || err);
  if (!res.headersSent) res.status(status).send(msg);
};

exports.powerOn = async (req, res) => {
  try {
    await wol(MAC_ADDRESS);
    res.send("Encendiendo el televisor...");
  } catch (err) {
    fail(res, 500, "Error al encender el televisor", err);
  }
};

exports.powerOff = async (req, res) => {
  try {
    await withTv((tv) => request(tv, "ssap://system/turnOff"));
    res.send("Televisor apagado correctamente");
  } catch (err) {
    fail(res, 500, "Error al apagar el televisor", err);
  }
};

const launch = (tv, app) =>
  withTv((t) => request(t, "ssap://system.launcher/launch", { id: app.id }), tv);

// Enciende con WoL, espera a que webOS responda y abre la app
const powerOnAndOpen = (app) => async (req, res) => {
  try {
    await wol(MAC_ADDRESS);
  } catch (err) {
    return fail(res, 500, "Error al encender el televisor", err);
  }
  console.log("⚡ Wake-on-LAN enviado. Esperando que inicie webOS...");

  let tv;
  try {
    tv = await waitForTv({ totalMs: 30000 });
  } catch (err) {
    return fail(res, 500, "El TV se encendió, pero no se pudo conectar vía WebSocket", err);
  }
  try {
    await launch(tv, app);
    res.send(`TV encendido y ${app.name} abierto correctamente`);
  } catch (err) {
    fail(res, 500, `El TV se encendió, pero no se pudo abrir ${app.name}`, err);
  }
};

// Si el TV ya está encendido abre la app; si no, enciende y luego la abre
const smartOpen = (app) => async (req, res) => {
  let tv;
  try {
    console.log("⚡ Verificando si el TV está encendido (3s máx)...");
    tv = await connect(3000);
    console.log("✅ El TV está encendido.");
  } catch (_) {
    console.log("🔌 El TV parece apagado. Enviando Wake-on-LAN...");
    try {
      await wol(MAC_ADDRESS);
    } catch (err) {
      return fail(res, 500, "No se pudo encender el televisor", err);
    }
    try {
      tv = await waitForTv({ totalMs: 30000 });
    } catch (err) {
      return fail(res, 500, `TV encendido, pero no se pudo conectar para abrir ${app.name}`, err);
    }
  }

  try {
    await launch(tv, app);
    res.send(`✅ ${app.name} abierto correctamente`);
  } catch (err) {
    fail(res, 500, `No se pudo abrir ${app.name}`, err);
  }
};

exports.powerOnAndOpenDisney = powerOnAndOpen(APPS.disney);
exports.powerOnAndOpenNetflix = powerOnAndOpen(APPS.netflix);
exports.powerOnAndOpenPrime = powerOnAndOpen(APPS.prime);
exports.smartOpenDisney = smartOpen(APPS.disney);
exports.smartOpenNetflix = smartOpen(APPS.netflix);
exports.smartOpenPrime = smartOpen(APPS.prime);
