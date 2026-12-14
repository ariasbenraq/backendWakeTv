const createLgtv = require("lgtv2");
const { TV_IP } = require("../config/tv.config");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const safeDisconnect = (lgtv) => {
  try {
    lgtv.disconnect();
  } catch (_) {
    /* ya cerrado */
  }
};

/**
 * Abre una conexión al TV. Resuelve con el cliente conectado, o rechaza
 * (cerrando el cliente) si hay error o se supera el timeout.
 */
const connect = (timeoutMs = 5000) =>
  new Promise((resolve, reject) => {
    const lgtv = createLgtv({ url: `ws://${TV_IP}:3000`, reconnect: false });
    let settled = false;

    const finish = (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (err) {
        safeDisconnect(lgtv);
        reject(err);
      } else {
        resolve(lgtv);
      }
    };

    const timer = setTimeout(() => finish(new Error("timeout de conexión")), timeoutMs);
    // Listener permanente: un 'error' sin listener tumbaría el proceso.
    lgtv.on("error", (e) => finish(e instanceof Error ? e : new Error(String(e))));
    lgtv.on("connect", () => finish());
  });

/** Reintenta conectar hasta `totalMs` (útil tras Wake-on-LAN). */
const waitForTv = async ({ totalMs = 30000, attemptMs = 3000, intervalMs = 1500 } = {}) => {
  const deadline = Date.now() + totalMs;
  let lastErr;
  while (Date.now() < deadline) {
    try {
      return await connect(attemptMs);
    } catch (e) {
      lastErr = e;
      await sleep(intervalMs);
    }
  }
  throw lastErr || new Error("el TV no respondió");
};

/** request() con promesa y timeout. */
const request = (lgtv, uri, payload = {}, timeoutMs = 5000) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`timeout en ${uri}`)), timeoutMs);
    lgtv.request(uri, payload, (err, res) => {
      clearTimeout(timer);
      err ? reject(err) : resolve(res);
    });
  });

/** Conecta, ejecuta fn(lgtv) y SIEMPRE desconecta. */
const withTv = async (fn, connection) => {
  const lgtv = connection || (await connect());
  try {
    return await fn(lgtv);
  } finally {
    safeDisconnect(lgtv);
  }
};

module.exports = { connect, waitForTv, request, withTv, sleep };
