const util = require("util");
const wol = util.promisify(require("wol").wake);
const { MAC_ADDRESS, DISNEY_APP_ID } = require("../config/tv.config");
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

exports.powerOnAndOpenDisney = async (req, res) => {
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
    await withTv((t) => request(t, "ssap://system.launcher/launch", { id: DISNEY_APP_ID }), tv);
    res.send("TV encendido y Disney+ abierto correctamente");
  } catch (err) {
    fail(res, 500, "El TV se encendió, pero no se pudo abrir Disney+", err);
  }
};

exports.smartOpenDisney = async (req, res) => {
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
      return fail(res, 500, "TV encendido, pero no se pudo conectar para abrir Disney+", err);
    }
  }

  try {
    await withTv((t) => request(t, "ssap://system.launcher/launch", { id: DISNEY_APP_ID }), tv);
    res.send("✅ Disney+ abierto correctamente");
  } catch (err) {
    fail(res, 500, "No se pudo abrir Disney+", err);
  }
};
